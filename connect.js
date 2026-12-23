const cfg=window.cvSettings,baseURL=location.origin+location.pathname
let client=null
async function initAuth(){
 if(location.protocol==='https:'&&location.origin==='https://jangotib.github.io'){
  try{
   const response=await fetch(cfg.api+'/config',{redirect:'error'})
   if(response.ok){
    const settings=await response.json();catalogUpdate(settings.catalog)
    if(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(settings.url))Object.assign(cfg,{url:settings.url,key:settings.key,ai:settings.ai,sandbox:settings.sandbox})
   }
  }catch{}
 }
 client=/^sb_publishable_[\w-]+$/.test(cfg.key)?new AuthClient({url:cfg.url+'/auth/v1',headers:{apikey:cfg.key},flowType:'pkce',storage:sessionStorage,storageKey:'cvpro-v2',detectSessionInUrl:false}):null
 resumeSession()
}
let drafts=[],active=null,pending=null,busy=false
async function run(task){
 if(busy)return
 busy=true
 try{await task()}catch(e){show('Proses belum selesai',note(({'409':'Versi draf berubah. Salin perubahan sebelum membuka versi terbaru.','401':'Sesi habis. Keluar lalu masuk kembali.','413':'Ukuran draf terlalu besar.','422':'Periksa isian CV.','login':'Login gagal. Coba kembali di tab ini.'})[e.message]||'Periksa koneksi dan konfigurasi layanan.'))}finally{busy=false}
}
async function api(path,body){
 if(path==='/ai'&&body?.consent&&!body.cancel){
  const {labels}=await api('/selection',{action:body.action})
  if(!labels?.length){alert('Tidak ada model aktif untuk fitur dan paket ini.');throw Error('503')}
  if(inFlight!==body||!confirm('Izinkan pengiriman teks terpilih ke penyedia berikut secara berurutan jika diperlukan?\n'+labels.join(' → ')+'\nMaksimal 1 kredit untuk hasil valid. Batalkan bila teks memuat data pribadi.'))throw Error('declined')
  body.approved=labels
 }
 const {data:{session}}=await client.getSession()
 if(!session)throw Error('401')
 const res=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'error'})
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
function login(next){
 sync()
 if(!client)return show('Mode lokal',note('Login perlu kunci publik Supabase. Impor, edit dan unduh ATS Klasik tersedia di perangkat ini.')+btn('Kembali','d.close()'))
 if(auth)return run(()=>afterLogin(next))
 show('Masuk dengan Google',note('Draf sementara disimpan di tab ini selama login.'+(next==='akun'?' Setelah masuk, isi CV dan foto disimpan ke akun Anda.':''))+btn('Lanjut dengan Google',"redirectLogin('"+next+"')"))
}
function redirectLogin(next){run(async()=>{
 sessionStorage.setItem('cv-return',JSON.stringify({model,idx,plan,next}))
 const {error}=await client.signInWithOAuth({provider:'google',options:{redirectTo:baseURL}})
 if(error)throw Error('login')
})}
async function afterLogin(next){
 if(next==='akun'||next==='snapshot'){
 const payload={base:active?.revision||0,title:(model.profile.nama||'CV baru').trim().slice(0,120)||'CV baru',template_no:idx+1,palette_no:model.colors?.[idx]||0,lang:'id',career:['fresh','experienced','switch'][model.k],body:structuredClone(model)}
 const signature=JSON.stringify(payload)
 if(pending?.signature!==signature)pending={signature,cv_id:active?.cv_id||crypto.randomUUID(),request_id:crypto.randomUUID()}
 const savedVersion=await api('/cvs',{...payload,cv_id:pending.cv_id,request_id:pending.request_id})
 active=savedVersion;pending=null;if(next==='snapshot')return
 }
 drafts=await api('/cvs');go(next==='profil'?'akun':next)
}
function account(){return panel(!auth?btn('Masuk dengan Google',"login('profil')"):linkTo('riwayat','Riwayat pesanan','btn')+'<h3>Akun saya</h3><p id="balance" aria-live="polite">'+balanceLabel()+'</p><h3>Draf saya</h3>'+drafts.map((v,i)=>row('<b>'+esc(v.title)+'</b>'+btn('Buka','readDraft('+i+')'))).join('')+btn('Keluar','logout()',''))}
function readDraft(i){if(confirm('Ganti isi editor dengan draf tersimpan?'))run(async()=>{
 const v=await api('/cvs/'+drafts[i].id)
 if(!v.body.rows||!Number.isInteger(v.body.k)||!paths[v.body.k]||v.body.photo&&!/^[A-Za-z0-9+/]+=*$/.test(v.body.photo))throw Error('422')
 model=v.body;active=v;pending=null;idx=v.template_no-1;plan=idx?1:0;tab=0;sync();go('editor')
})}
async function logout(){try{await client.signOut({scope:'local'})}finally{for(const k of Object.keys(sessionStorage))if(k.startsWith('cvpro-v2')||k==='cv-return')sessionStorage.removeItem(k);location.replace(baseURL)}}
function resumeSession(){if(client)run(async()=>{
 const q=new URLSearchParams(location.search),code=q.get('code')
 if(code||q.has('error')){
 history.replaceState({},'',baseURL)
 const back=JSON.parse(sessionStorage.getItem('cv-return')||'null')
 sessionStorage.removeItem('cv-return')
 if(back){model=back.model;idx=back.idx;plan=back.plan;sync();go('editor')}
 if(!code||!back||(await client.exchangeCodeForSession(code)).error)throw Error('login')
 await api('/me',{});auth=true;await afterLogin(back.next);return
 }
 if((await client.getSession()).data.session){await api('/me',{});drafts=await api('/cvs');auth=true;renderPage()}
})}
function freePDF(){
 sync()
 if(!data[0]?.trim())return show('Isi nama terlebih dahulu',linkTo('editor','Buka editor'))
 const m=model,c={...m.profile,template:'T0',photo:'',idn:[4,6,5,7,8,9].map(n=>data[n]),seq:[[0,1,2,4,3,5],[0,2,3,1,5,4],[0,3,4,2,1,5]][m.k]}
 try{
 const pdf=CVP.pdf(c,'id'),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));a.download='CV-ATS-Klasik.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){show('PDF belum siap',note(esc(e.message)))}
}
