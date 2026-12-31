function askC(q,title='Gunakan bantuan AI?',info='Teks yang Anda pilih dan konteks terkait akan dikirim ke layanan AI. Periksa kembali data pribadi sebelum melanjutkan.'){
 return new Promise(resolve=>{
 const el=document.createElement('dialog')
 el.className='askC'
 el.setAttribute('aria-label',title)
 el.innerHTML='<h3>'+esc(title)+'</h3><p>'+esc(info)+'</p><p>'+esc(quoteF(q))+'</p><details><summary>Detail pemrosesan data</summary><p>'+esc(q.labels.join(' → '))+'</p></details><form method="dialog"><button class="mini" value="cancel" autofocus>Batal</button><button class="btn blue" value="ok">Gunakan '+(q.unlimited?0:q.cost)+' kredit</button></form>'
 el.onclose=()=>{el.remove();resolve(el.returnValue==='ok')}
 document.body.append(el);el.showModal()
 })
}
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
function quoteF({cost,balance,unlimited}){
 return unlimited?'Admin · 0 kredit · saldo tanpa batas':cost+' kredit jika berhasil, meski hasil tidak dipakai. Saldo '+balance+' → '+(balance>=cost?balance-cost:'tidak cukup')
}
async function api(path,body){
 if(path==='/ai'&&body?.consent&&!body.cancel&&!body.approved){
  const quote=await api('/selection',{action:body.action,context:body.context}),{labels}=quote;if(body.intent&&quote.writing!=='023A')throw Error('VERSION23')
  body.cost=quote.cost;if(!quote.unlimited&&quote.balance<quote.cost)throw Error('402')
  if(!labels?.length){alert('Fitur ini sementara belum tersedia.');throw Error('503')}
  if(inFlight!==body||!(await askC(quote))||inFlight!==body)throw Error('declined')
  body.approved=labels
 }
 const {data:{session}}=await client.getSession()
 if(!session)throw Error('401')
 const res=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'error'})
 if((path==='/ai'||path==='/parse-resume')&&res.status===424){
  const problem=await res.json(),error=Error(problem.reason||'424')
  if(body?.action==='translate'){
   error.issues=problem.issues
   error.details=problem.details
  }
  throw error
 }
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
 sessionStorage.setItem('cv-return',JSON.stringify({model,idx,plan,next,...draft23.loginState()}))
 const {error}=await client.signInWithOAuth({provider:'google',options:{redirectTo:baseURL}})
 if(error)throw Error('login')
})}
async function afterLogin(next){
 if(next==='akun'||next==='snapshot'){
 const payload={base:active?.revision||0,title:(model.profile.nama||'CV baru').trim().slice(0,120)||'CV baru',template_no:idx+1,palette_no:model.colors?.[idx]||0,lang:englishSource28()?'en':'id',career:['fresh','experienced','switch'][model.k],body:structuredClone(model)}
 const signature=JSON.stringify(payload)
 if(pending?.signature!==signature)pending={signature,cv_id:active?.cv_id||crypto.randomUUID(),request_id:crypto.randomUUID()}
 const savedVersion=await api('/cvs',{...payload,cv_id:pending.cv_id,request_id:pending.request_id})
 active=savedVersion;pending=null;draft23.remember();if(next==='snapshot')return
 }
 drafts=await api('/cvs');go(next==='profil'?'akun':next)
}
function account(){return panel(!auth?btn('Masuk dengan Google',"login('profil')"):linkTo('riwayat','Riwayat pesanan','btn')+btn('Tambah kredit AI','topup14()')+'<h3>Akun saya</h3><p id="balance" aria-live="polite">'+balanceLabel()+'</p>'+'<div id=currentPasses>'+passList11()+'</div><h3>Draf saya</h3>'+drafts.map((v,i)=>row('<b>'+esc(v.title)+'</b>'+btn('Buka','readDraft('+i+')'))).join('')+btn('Keluar','logout()',''))}
function readDraft(i){if(confirm('Ganti isi editor dengan draf tersimpan?'))run(async()=>{
 const v=await api('/cvs/'+drafts[i].id)
 if(!v.body.rows||!Number.isInteger(v.body.k)||!paths[v.body.k]||v.body.photo&&!/^[A-Za-z0-9+/]+=*$/.test(v.body.photo))throw Error('422')
 model=v.body;lang=+englishSource28();active=v;if(right11()?.lockedName)model.profile.nama=right11().lockedName;pending=null;idx=v.template_no-1;plan=codes.indexOf(right11()?.code)>0?codes.indexOf(right11().code):idx?1:0;tab=0;sync();go('editor')
})}
async function logout(){try{await client.signOut({scope:'local'})}finally{draft23.clear();for(const k of Object.keys(sessionStorage))if(k.startsWith('cvpro-v2')||k==='cv-return')sessionStorage.removeItem(k);location.replace(baseURL)}}
function resumeSession(){if(client)run(async()=>{
 const q=new URLSearchParams(location.search),code=q.get('code')
 if(code||q.has('error')){
 history.replaceState({},'',baseURL)
 const back=JSON.parse(sessionStorage.getItem('cv-return')||'null')
 sessionStorage.removeItem('cv-return')
 if(back){model=back.model;idx=back.idx;plan=back.plan;draft23.reconnect(back);sync();go('editor')}
 if(!code||!back||(await client.exchangeCodeForSession(code)).error)throw Error('login')
 await api('/me',{});auth=true;await loadPasses11();await afterLogin(back.next);return
 }
 if((await client.getSession()).data.session){await api('/me',{});drafts=await api('/cvs');auth=true;await loadPasses11();renderPage()}
})}
function freePDF(approved=false){
 sync()
 if(!data[0]?.trim())return show('Isi nama terlebih dahulu',linkTo('editor','Buka editor'))
 if(!lang&&missing28())return alert('Lengkapi versi Indonesia dahulu.')
 if(lang&&(!Object.values(model.english||{}).some(x=>x?.trim())||model.pending18?.length))return alert('Lengkapi versi Inggris dahulu.')
 if(!approved)return proof24(lang?'cv_en':'cv_id',()=>freePDF(true))
 const m=model,c={...m.profile,template:'T0',photo:'',idn:[4,6,5,7,8,9].map(n=>data[n]),pref21:m.pref21,seq:[[0,1,2,4,3,5],[0,2,3,1,5,4],[0,3,4,2,1,5]][m.k]}
 try{
 if(englishSource28()){c.idn=idPreview28(m);c.roleidn=m.profile.id28?.roleidn||''}
 c.en=c.idn.map((_,i)=>m.english?.[i+1]||'');c.roleen=m.english?.[0]||''
 const pdf=CVP.pdf(c,lang?'en':'id'),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));a.download=file21(m,'cv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){show('PDF belum siap',note(esc(e.message)))}
}

// Build 011. Only the server can grant downloads and validate discounts.
let passes11=[],passError=false,passSeq=0
const money11=n=>'Rp'+n.toLocaleString('id-ID')
const date11=v=>new Date(v).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'medium',timeStyle:'short'})+' WIB'
const current11=()=>passes11.filter(p=>Date.parse(p.expires)>Date.now())
function right11(){
 return current11().filter(p=>p.cv===active?.cv_id).sort((a,b)=>codes.indexOf(b.code)-codes.indexOf(a.code))[0]
}
function offer11(){return current11().filter(p=>p.until&&Date.parse(p.until)>Date.now()).sort((a,b)=>b.discount-a.discount)[0]}
function duration11(p){
 const mins=Math.max(1,Math.ceil((Date.parse(p.expires)-Date.now())/60000))
 return (mins>=1440?Math.floor(mins/1440)+' hari ':'')+(mins>=60?Math.floor(mins%1440/60)+' jam':mins+' menit')+' · sampai '+date11(p.expires)
}
async function loadPasses11(){
 const seq=++passSeq
 try{const rows=await api('/passes');if(seq!==passSeq)return;if(!Array.isArray(rows))throw Error()
 passes11=rows;passError=false
 }catch{if(seq===passSeq){passError=true;passes11=[]}}
}
function passList11(){
 if(passError)return note('Paket tidak terbaca. Muat ulang sebelum membeli atau periksa SQL 011.')
 const offer=offer11()
 return '<h3>Paket aktif</h3>'+ (current11().map(p=>'<div class="item"><b>'+plans[codes.indexOf(p.code)]+' · '+esc(p.title||'CV tanpa nama')+'</b><p>Sisa '+duration11(p)+'</p>'+btn('Buka CV & ganti template',"openPass11('"+p.id+"')")+'</div>').join('')||note('Tidak ada paket aktif. Lihat Riwayat untuk pesanan sebelumnya.'))+(offer?note('Potongan upgrade '+money11(offer.discount)+' sampai '+date11(offer.until)+'. Satu kali, tanpa voucher. ' +linkTo('paket','Lihat paket →')):'')+note('Masa akses PDF terpisah dari saldo AI. Kredit terpakai saat menggunakan AI.')
}
function openPass11(id){
 const p=current11().find(x=>x.id===id)
 if(!p)return alert('Paket tidak tersedia. Muat ulang akun.')
 if(!confirm('Buka CV yang terhubung dengan paket ini? Simpan dulu perubahan lain di editor.'))return
 run(async()=>{const v=await api('/cvs/'+p.cv);model=v.body;lang=+englishSource28();active=v;if(right11()?.lockedName)model.profile.nama=right11().lockedName;pending=null;idx=v.template_no-1;plan=codes.indexOf(p.code);tab=7;sync();go('editor')})
}
function action11(){
 const p=right11()
 if(!p)return current11().length?note('Paket aktif terhubung ke CV lain. '+linkTo('akun','Buka CV dari Akun →')):''
 const i=codes.indexOf(p.code)
 const buttons=(i===1?[['cv','Unduh CV Indonesia (PDF)']]:i===2?[['cv','Unduh CV Indonesia (PDF)'],['letter_id','Unduh Surat Indonesia (PDF)']]:[['cv_id','Unduh CV Indonesia (PDF)'],['cv_en','Unduh CV Inggris (PDF)'],['letter_id','Unduh Surat Indonesia (PDF)'],['letter_en','Unduh Surat Inggris (PDF)']]).map(([k,t])=>btn(t,"export11('"+k+"')")).join('')
 return '<div class="item"><b>'+plans[i]+' aktif · '+duration11(p)+'</b>'+note('Edit isi dan ganti template untuk CV ini. Unduh PDF menyimpan revisi tanpa bayar lagi. Terjemahan dan pratinjau Inggris tersedia. Unduh Inggris mulai Complete.')+row(buttons)+'</div>'
}
async function export11(kind,approved=false){
 const p=right11()
 if(!p||busy||paying)return
 sync()
 if(['cv_id','cv'].includes(kind)&&missing28())return alert('Lengkapi versi Indonesia dahulu. Unduh Inggris tersedia mulai paket Complete.')
 if(kind==='cv_en'&&model.pending18?.length)return alert('Lengkapi dahulu: '+model.pending18.join(', '))
 if(off.has(idx))return alert('Pilih template aktif.')
 if(!model.profile.nama?.trim())return alert('Isi nama di editor.')
 if(kind.startsWith('letter_')&&!model[kind]?.trim())return alert('Simpan surat di menu Surat & Email dahulu.')
 const need=kind.endsWith('_en')?3:kind==='letter_id'?2:1
 if(codes.indexOf(p.code)<need)return alert('Periksa hak unduh paket.')
 if(!approved)return proof24(kind==='cv'?'cv_id':kind,()=>export11(kind,true))
 if(!p.lockedName&&!confirm('Kunci nama '+model.profile.nama+' saat unduhan pertama? Setelah itu nama hanya dapat direvisi satu kali.'))return
 if(kind==='letter_id'&&CVP.formalPages(model.letter_id||'').length>1)return alert('Ringkas surat hingga satu halaman.')
 busy=paying=true
 const args={bindName:p.lockedName?undefined:model.profile.nama,id:p.id,kind,restyle:true,template:idx+1,palette:model.colors?.[idx]||0}
 try{
 sync();await afterLogin('snapshot');args.version=active.version_id
 const r=await api('/document',args);if(!p.lockedName){await loadPasses11();renderPage()}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.pdf),x=>x.charCodeAt(0))],{type:'application/pdf'}))
 a.download=r.filename||file21(model,kind);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){alert(({403:'Periksa masa akses dan CV asal di Akun.',409:'Versi atau status berubah. Buka kembali draf dari Akun.',422:'Periksa isian CV, bahasa, surat dan template.'})[e.message]||'Unduhan tertunda. Cek koneksi dan Riwayat. Jangan bayar lagi.')}
 finally{busy=paying=false}
}
function benefits11(i,days){
 return [ 'ATS Klasik · cap air','1 CV Indonesia · edit, ganti template & unduh ulang','1 CV + surat Indonesia · edit, ganti template & unduh ulang','1 CV + surat ID/EN · edit, ganti template & unduh ulang','1 CV + surat ID/EN · edit, ganti template & unduh ulang'][i]+(i?' · '+(days===1?'24 jam':days+' hari'):'')
}
function updatePrices11(){
 document.querySelectorAll('#harga .price small').forEach((e,i)=>e.textContent=rights[i]+' · '+credit[i]+' kredit AI')
}
function covered11(){return plan>0&&codes.indexOf(right11()?.code)>=plan}
let applied11=null
function toggle11(el){
 const offer=offer11(),box=$('#promoCV')
 applied11=el.checked&&offer?offer:null
 if(!applied11)el.checked=false
 deal=null;box.value='';box.disabled=!!applied11;box.parentElement.nextElementSibling.disabled=!!applied11
 $('#terms').checked=false
 $('#promoResult').textContent='Total akhir '+money11(Number(amount[plan].replaceAll('.',''))-(applied11?.discount||0))
}
function discount11(){
 const p=offer11()
 return plan>1&&p&&Number(amount[plan].replaceAll('.',''))-p.discount>=1000?'<label class=tick><input type=checkbox onchange="toggle11(this)">Gunakan potongan Express '+money11(p.discount)+' sebelum '+date11(p.until)+' · sekali, tanpa voucher</label>':''
}

async function correctName13(){
 const p=right11()
 if(p?.used)return alert('Nama lengkap sudah pernah direvisi. Kesempatan revisi kedua tidak tersedia untuk CV ini.')
 if(!p||busy||paying)return
 const name=prompt('Perhatian! Nama lengkap hanya bisa direvisi satu kali untuk CV ini.\n\nMasukkan nama lengkap yang benar. Anda masih bisa membatalkan sebelum menyimpan.',p.lockedName)?.trim()
 if(!name||name===p.lockedName||!confirm('Apakah nama baru sudah benar?\n\nNama lama: '+p.lockedName+'\nNama baru: '+name+'\n\nPeriksa kembali ejaan dan kelengkapan nama. Setelah berhasil disimpan, nama tidak bisa diubah lagi. PDF lama di Riwayat tetap sama.\n\nPilih OK untuk menyimpan atau Batal untuk memeriksa ulang tanpa menggunakan kesempatan revisi.'))return
 busy=true
 try{
 const result=await api('/correct-name',{id:p.id,name})
 await loadPasses11()
 if(active?.cv_id===p.cv){model.profile.nama=result.name;sync();renderPage()}
 alert('Nama dikoreksi. Sesuaikan nama pada teks surat dan profil bila perlu, lalu unduh ulang dari editor.')
 }catch(e){alert(e.message==='422'?'Gunakan nama berbeda, 2–120 karakter, tanpa angka.':'Koreksi belum dikonfirmasi. Muat ulang Akun sebelum mencoba lagi.')}
 finally{busy=false}
}

function file21(m,kind){
 if(kind.startsWith('letter_'))return 'Surat_Lamaran_'+[m.profile.nama||'Nama',m.application23?.position||m.application23?.role||'Posisi',kind.endsWith('en')?'EN':'ID'].map(x=>String(x).replace(/[^\p{L}\p{N}]+/gu,'_').slice(0,70)).join('_')+'.pdf'
 return 'CV_'+[m.profile.nama||'Nama',kind==='cv_en'&&m.english?.[0]||m.profile.roleidn||'Posisi'].map(x=>String(x).replace(/[^\p{L}\p{N}]+/gu,'_').slice(0,70)).join('_')+'.pdf'
}
