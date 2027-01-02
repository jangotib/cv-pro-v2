function noticeC5(message){
 const box=document.createElement('dialog')
 box.className='askC'
 box.setAttribute('aria-label','Informasi')
 box.innerHTML='<form method="dialog"><p style="white-space:pre-line">'+esc(String(message))+'</p><button class="btn blue" autofocus>Tutup</button></form>'
 box.onclose=()=>box.remove()
 document.body.append(box);box.showModal()
}
// Shared by import, translation, proofreading and AI consent. Keep routing out of customer dialogs.
function detailsC5(){return ""}
function confirmC5(info,ok='Lanjutkan',title='Konfirmasi',q=null,name=null){
 return new Promise(resolve=>{
 const el=document.createElement('dialog')
 el.className='askC'
 el.setAttribute('aria-label',title)
 el.innerHTML='<form method="dialog"><h3>'+esc(title)+'</h3><p style="white-space:pre-line">'+esc(info)+'</p>'+(name!==null?'<label>Nama lengkap<input name="fullname" maxlength="120" value="'+esc(name)+'"></label>':'')+(q?'<p>'+esc(quoteF(q))+'</p>'+detailsC5(q):'')+'<div class="buttonsC5"><button type="submit" class="mini" value="cancel" autofocus>Batal</button><button class="btn blue" value="ok">'+esc(ok)+'</button></div></form>'
 el.onclose=()=>{const value=el.returnValue==='ok';resolve(name===null?value:value?el.querySelector('input').value:'');el.remove()}
 document.body.append(el);el.showModal()
 })
}
function askC(q,title='Gunakan bantuan AI?',info='Teks yang Anda pilih dan konteks terkait akan dikirim ke layanan AI. Periksa kembali data pribadi sebelum melanjutkan.'){
 return confirmC5(info,q.unlimited?'Lanjutkan':'Gunakan '+q.cost+' kredit',title,q)
}
const cfg=window.cvSettings,baseURL=location.origin+location.pathname
let client=null
let payment7='unknown'
function applyPayment7(p){
 payment7=p?.mode==='sandbox'&&p.live===false&&typeof p.enabled==='boolean'?(p.enabled?'sandbox':'disabled'):p?.mode==='locked'?'locked':'unknown'
}
function paymentWarning7(){return canPay7()?'Pembayaran simulasi. Gunakan hanya simulator Midtrans. Jangan gunakan uang asli.':'Pembayaran belum tersedia.'}
function canPay7(){return payment7==='sandbox'}
let configPending7=true
async function initAuth(){
 applyPayment7(null)
 if(location.protocol==='https:'&&location.origin==='https://cvpro.ai.id'){
  try{
   const response=await (typeof cvConfigStart7!=="undefined" && cvConfigStart7 || fetch(cfg.api+'/config',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)}))
   if(response.ok){
    const settings=await response.json()
    if(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(settings.url)){
     Object.assign(cfg,{url:settings.url,key:settings.key,ai:settings.ai})
     applyPayment7(settings.payment)
     catalogUpdate(settings.catalog)
    }
   }
  }catch{}
 }
 client=/^sb_publishable_[\w-]+$/.test(cfg.key)?new AuthClient({url:cfg.url+'/auth/v1',headers:{apikey:cfg.key},flowType:'pkce',storage:sessionStorage,storageKey:'cvpro-v2',detectSessionInUrl:false}):null
 configPending7=false
 await resumeSession()
 if(d.open && document.getElementById("waitingForLogin7")){d.close();if(!busy)login(waitLogin7)}
}
let drafts=[],active=null,pending=null,busy=false
async function run(task){
 if(busy)return
 busy=true
 try{await task()}catch(e){if(e.message==='cancel29')return;show('Proses belum selesai',note(({pending29:'Periksa pembayaran draf sebelumnya di Riwayat.', '409':'Versi draf berubah. Salin perubahan sebelum membuka versi terbaru.','401':'Sesi habis. Keluar lalu masuk kembali.','413':'Ukuran draf terlalu besar.','422':'Periksa isian CV.','login':'Login gagal. Coba kembali di tab ini.'})[e.message]||'Periksa koneksi dan konfigurasi layanan.'))}finally{busy=false}
}
function quoteF({cost,balance,unlimited}){
 return unlimited?'Admin · 0 kredit · saldo tanpa batas':cost+' kredit jika berhasil, meski hasil tidak dipakai. Saldo '+balance+' → '+(balance>=cost?balance-cost:'tidak cukup')
}
async function api(path,body){
 if(path==='/checkout'&&!canPay7())throw Error('503')
 if(path==='/ai'&&body?.consent&&!body.cancel&&!body.approved){
  const quote=await api('/selection',{action:body.action,context:body.context,intent:body.intent}),{labels}=quote;if(body.intent&&quote.writing!=='023A')throw Error('VERSION23')
  body.cost=quote.cost;if(!quote.unlimited&&quote.balance<quote.cost){emptyCredits(quote);throw Error('declined')}
  if(!labels?.length){noticeC5('Fitur ini sementara belum tersedia.');throw Error('503')}
  if(inFlight!==body)throw Error('declined')
  if(!await askC(quote)){
   if(inFlight===body&&!['letter18','email18'].includes(body.context))show('Pengiriman dibatalkan',note('Teks tidak dikirim. Kredit tidak digunakan.')+btn('Tutup','d.close()'))
   throw Error('declined')
  }
  if(inFlight!==body)throw Error('declined')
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
 if(res.status===423){
  const issue=await res.json()
  noticeC5(({join:'Pendaftaran sementara ditutup. Akun lama tetap bisa masuk.',buy:'Pembelian paket dan kredit sementara ditutup.',pause:'Layanan sedang dalam pemeliharaan.'})[issue.closed]||'Layanan sementara ditutup.')
  throw Error('cancel29')
 }
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
let waitLogin7
function login(next){
 if(configPending7){
  waitLogin7=next
  return show('Menyiapkan login','<p role="status" id="waitingForLogin7">Menghubungkan ke layanan masuk…</p>'+btn('Batal','d.close()'))
 }
 if(location.hash==='#admin')next='admin'
 sync()
 if(!client)return show('Layanan masuk belum tersedia',note('Coba lagi nanti. Impor, edit dan unduh ATS Klasik tersedia di perangkat ini.')+btn('Kembali','d.close()'))
 if(auth)return run(()=>afterLogin(next))
 show('Masuk dengan Google',note('Draf sementara disimpan di tab ini selama login.'+(next==='akun'?' Setelah masuk, isi CV dan foto disimpan ke akun Anda.':''))+btn('Lanjut dengan Google',"redirectLogin('"+next+"')"))
}
function redirectLogin(next){run(async()=>{
 sessionStorage.setItem('cv-return',JSON.stringify({model,idx,plan,next,choice:selected29(),...draft23.loginState()}))
 const {error}=await client.signInWithOAuth({provider:'google',options:{redirectTo:baseURL}})
 if(error)throw Error('login')
})}
async function afterLogin(next,pdf29){
 if(next==='akun'||next==='snapshot'){
 const original29=JSON.stringify(model)
 const payload={base:active?.revision||0,title:(model.profile.nama||'CV baru').trim().slice(0,120)||'CV baru',template_no:idx+1,palette_no:model.colors?.[idx]||0,lang:englishSource28()?'en':'id',career:['fresh','experienced','switch'][model.k],body:structuredClone(model)}
 delete payload.body.pdf29
 if(pdf29)payload.body.pdf29=pdf29
 const signature=JSON.stringify(payload)
 if(pending?.signature!==signature)pending={signature,cv_id:active?.cv_id||crypto.randomUUID(),request_id:crypto.randomUUID()}
 const request=pending
 let replace29=null
 if(!payload.base){
  const stored=await api('/cvs')
  const free=stored.find(x=>!x.paid&&!x.legacy)
  if(free&&!stored.some(x=>x.id===request.cv_id)){
   if(free.busy)throw Error('pending29')
   if(!free.latest)throw Error('409')
   if(!await confirmC5('Draf gratis “'+free.title+'” akan diganti saat CV baru disimpan. CV berbayar tetap tersimpan.','Ganti draf','Ganti draf gratis?'))throw Error('cancel29')
   replace29=free.latest
  }
 }
 if(request!==pending||JSON.stringify(model)!==original29)throw Error('409')
 const savedVersion=await api('/cvs',{...payload,replace29,cv_id:pending.cv_id,request_id:pending.request_id})
 active=savedVersion;pending=null;draft23.remember();if(next==='snapshot')return
 }
 drafts=await api('/cvs');go(next==='profil'?'akun':next)
}
function account(){
 if(auth&&client)client.getSession().then(({data})=>{const el=$('#email5b');if(el&&auth)el.textContent=data.session?.user?.email||''}).catch(()=>{})
 if(!auth)return panel(btn('Masuk dengan Google',"login('profil')"))
 return '<div class="acGrid"><section class="acWide acRow"><div><h3 id="profile5b">Profil saya</h3><div id="email5b"></div></div>'+btn('Keluar','logout()','')+'</section>'+
 '<section class=acWide><h3>Total kredit AI akun</h3><div class="acRow"><strong id="balance" aria-live="polite">'+esc(balanceLabel())+'</strong>'+btn('Isi ulang','topup14()','')+'</div><small>Kredit dapat digunakan untuk semua CV. Kredit yang paling cepat kedaluwarsa dipakai lebih dulu. Isi ulang dan bonus dihitung terpisah dari paket.</small></section>'+
 '<section class="acWide" id="currentPasses"><span id="drafts5b"></span>'+passList11()+'</section>'+
 '<section class="acWide acRow"><h3>Riwayat transaksi</h3>'+linkTo('riwayat','Lihat pesanan →')+'</section><section class="acWide"><details><summary>Pengaturan akun</summary><p>Hapus semua CV dan tutup akun CV Pro secara permanen.</p>'+btn('Hapus akun CV Pro','eraseDialogG6(null)','')+'</details></section></div>'
}
async function readDraft(i){if(await confirmC5('Ganti isi editor dengan draf tersimpan?'))run(async()=>{
 const v=await api('/cvs/'+drafts[i].id)
 if(!v.body.rows||!Number.isInteger(v.body.k)||!paths[v.body.k]||v.body.photo&&!/^[A-Za-z0-9+/]+=*$/.test(v.body.photo))throw Error('422')
 model=v.body;lang=+englishSource28();active=v;if(right11()?.lockedName)model.profile.nama=right11().lockedName;pending=null;idx=v.template_no-1;plan=codes.indexOf(right11()?.code)>0?codes.indexOf(right11().code):idx?1:0;tab=0;sync();go('editor')
})}
async function logout(){try{await client.signOut({scope:'local'})}finally{draft23.clear();for(const k of Object.keys(sessionStorage))if(k.startsWith('cvpro-v2')||k==='cv-return')sessionStorage.removeItem(k);location.replace(baseURL)}}
function resumeSession(){if(client)return run(async()=>{
 const q=new URLSearchParams(location.search),code=q.get('code')
 if(code||q.has('error')){
 history.replaceState({},'',baseURL)
 const back=JSON.parse(sessionStorage.getItem('cv-return')||'null')
 sessionStorage.removeItem('cv-return')
 if(back){model=back.model;if(['en','id'].includes(back.choice))choice29.set(model,back.choice);idx=back.idx;plan=back.plan;draft23.reconnect(back);sync();go('editor')}
 if(!code||!back||(await client.exchangeCodeForSession(code)).error)throw Error('login')
 await api('/me',{});auth=true;await loadPasses11();await afterLogin(back.next);return
 }
 if((await client.getSession()).data.session){await api('/me',{});const [saved]=await Promise.all([api('/cvs'),loadPasses11()]);drafts=saved;auth=true;renderPage()}
})}
const choice29=new WeakMap()
function selected29(){return choice29.get(model)||(englishSource28()?'en':'id')}
function pdfPicker29(){
 if(plan>=3)return list('Bahasa PDF','Indonesia dan Inggris')
 const fixed=!plan&&model.free29
 const l=fixed||selected29()
 return '<label>Bahasa PDF<select id="pdfChoice29" '+(fixed?'disabled':'')+' onchange="choice29.set(model,this.value);if(location.hash===&quot;#gratis&quot;){lang=+(this.value===&quot;en&quot;);redraw()};if(document.getElementById(&quot;terms&quot;))document.getElementById(&quot;terms&quot;).checked=false"><option value="id" '+(l==='id'?'selected':'')+'>Bahasa Indonesia</option><option value="en" '+(l==='en'?'selected':'')+'>Bahasa Inggris</option></select></label><small>'+(plan?'Bahasa berlaku untuk pesanan ini dan tidak dapat diganti setelah QRIS dibuat.':'Satu bahasa per draf gratis, dikunci saat unduhan pertama.')+'</small>'
}
function letterTier29(en){
 const p=right11()
 return p?.code==='basic-v1'&&(p.pdf29==='en')!==!!en?3:2
}
function freePDF(approved=false,chosen=model.free29||selected29()){
 const lang=chosen==='en'
 if(model.free29&&model.free29!==chosen)return

 sync()
 if(!data[0]?.trim())return show('Isi nama terlebih dahulu',linkTo('editor','Buka editor'))
 if(!lang&&missing28())return noticeC5('Lengkapi versi Indonesia dahulu.')
 if(lang&&(!Object.values(model.english||{}).some(x=>x?.trim())||model.pending18?.length))return noticeC5('Lengkapi versi Inggris dahulu.')
 if(!approved)return proof24(lang?'cv_en':'cv_id',()=>freePDF(true,chosen))
 const m=model,c={...m.profile,template:'T0',photo:'',idn:[4,6,5,7,8,9].map(n=>data[n]),pref21:m.pref21,seq:[[0,1,2,4,3,5],[0,2,3,1,5,4],[0,3,4,2,1,5]][m.k]}
 try{
 if(englishSource28()){c.idn=idPreview28(m);c.roleidn=m.profile.id28?.roleidn||''}
 c.en=c.idn.map((_,i)=>m.english?.[i+1]||'');c.roleen=m.english?.[0]||''
 const pdf=CVP.pdf(c,lang?'en':'id'),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));a.download=file21(m,lang?'cv_en':'cv');a.click();m.free29=chosen;sync();draft23.remember();if(location.hash==='#gratis')renderPage();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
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
function eligible29(p){
 return p&&p.allocation!=null&&Date.parse(p.until)>Date.now()&&Number.isFinite(Date.parse(p.paid29))
}
function offer11(){
 const p=right11()
 return eligible29(p)&&plan>codes.indexOf(p.code)&&credit[plan]>p.allocation&&Number(amount[plan].replaceAll('.',''))-p.discount>=1000?p:null
}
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
 if(passError)return note('Status paket belum terbaca. Coba muat ulang halaman.')
 const rows=current11()
 const cards=drafts.map((v,i)=>{
  const list=rows.filter(p=>p.cv===v.id).sort((a,b)=>codes.indexOf(b.code)-codes.indexOf(a.code))
  const p=list[0], tier=codes.indexOf(v.code)
  const state=p?'Aktif':v.busy?'Menunggu pembayaran':v.paid?'Paket berakhir':v.legacy?'Draf lama':'Gratis'
  const actions=p?btn('Buka CV',"openPass11('"+p.id+"')"):btn('Buka CV','readDraft('+i+')')
  const more=v.busy?linkTo('riwayat','Cek pesanan'):p?(eligible29(p)?btn('Upgrade paket',"openPass11('"+p.id+"',true)",''):''):btn(v.paid?'Beli ulang':'Pilih paket',"reopen29('"+v.id+"',"+(tier>0?tier:1)+",'"+(v.pdf==='en'?'en':v.pdf==='id'?'id':'')+"')",'')
  const packages=list.map(x=>'<p>'+esc(plans[codes.indexOf(x.code)])+' · '+(codes.indexOf(x.code)>2?'Dua bahasa':x.pdf29==='en'?'Inggris':'Indonesia')+'<br>Unduh hingga '+date11(x.expires)+'</p>'+(Number.isSafeInteger(x.remaining29)?'<div class="creditD2">Sisa kredit AI paket <b>'+x.remaining29.toLocaleString('id-ID')+'</b></div>':'<div class="creditD2">Sisa kredit AI paket · '+(x.remaining29===null?'Belum terinci':'Rincian belum tersedia')+'</div>'))
  return '<article><div class="acRow"><strong>'+esc(p?.title||v.title||'CV tanpa nama')+'</strong><span class="acStatus" data-state="'+(p?1:v.paid?2:3)+'">'+state+'</span></div>'+(packages[0]||(tier>0?'<p>'+esc(plans[tier])+'</p>':''))+(packages.length>1?'<details><summary>Paket lain</summary>'+packages.slice(1).join('')+'</details>':'')+(v.deadline&&!v.busy?'<p>Tersimpan hingga '+date11(v.deadline)+'</p>':'')+'<div class="acRow">'+actions+more+'<details><summary aria-label="Opsi CV" style="cursor:pointer;padding:12px">•••</summary>'+btn('Hapus CV',"eraseDialogG6('"+v.id+"')",'')+'</details></div>'+(eligible29(p)?'<small>Potongan '+money11(p.discount)+' hingga '+date11(p.until)+'</small>':'')+'</article>'
 })
 return '<h3>CV dan paket saya</h3>'+(cards.join('')||'<p>Belum ada CV tersimpan.</p>'+linkTo('editor','Buka editor →'))+'<small>Draf gratis tersimpan 7 hari, CV berbayar 3 bulan sejak penyimpanan atau pembayaran terakhir. Draf lama tambahan hanya tersedia sampai tanggal yang tertera. Setelah batas penyimpanan, draf tidak bisa dibuka lagi. Masa unduh dan kredit mengikuti ketentuan paket.</small>'
}
async function openPass11(id,upgrade=false){
 const p=current11().find(x=>x.id===id)
 if(!p)return noticeC5('Paket tidak tersedia. Muat ulang akun.')
 const next=codes.findIndex((c,i)=>i>codes.indexOf(p.code)&&!disabledPlans.has(i))
 if(upgrade&&(!eligible29(p)||next<0))return noticeC5('Upgrade tidak tersedia.')
 return reopen29(p.cv,upgrade?next:codes.indexOf(p.code),p.pdf29,upgrade,false)
}
async function reopen29(cv,target,pdf,packagesOnly=true,repeat=true){
 const same=active?.cv_id===cv
 if(!same&&!await confirmC5('Buka CV tersimpan? Isi editor akan diganti. Simpan dahulu perubahan Anda.'))return
 return run(async()=>{
  await loadPasses11()
  if(passError)return noticeC5('Paket belum terbaca. Coba lagi.')
  if(repeat&&current11().some(p=>p.cv===cv))return noticeC5('CV ini masih memiliki paket aktif. Buka melalui Akun.')
  if(active?.cv_id!==cv){
   const v=await api('/cvs/'+cv)
   if(v.cv_id!==cv)throw Error('CV')
   model=v.body;active=v;lang=+englishSource28();pending=null;idx=v.template_no-1
   if(right11()?.lockedName)model.profile.nama=right11().lockedName
  }
  if(pdf==='en'||pdf==='id')choice29.set(model,pdf)
  plan=target;tab=7;sync();go(packagesOnly?'paket':'editor')
 })
}
function resultsC5(){
 if(location.hash==='#editor'){move23(7);return}
 tab=7;go('editor')
}
function action11(full=false){
 const p=right11()
 if(!p)return current11().length?note('Paket aktif terhubung ke CV lain. '+linkTo('akun','Buka CV dari Akun →')):''
 if(!full)return btn("Buka Hasil untuk mengunduh","resultsC5()")
 const i=codes.indexOf(p.code)
 const en=p.pdf29==='en', l=en?'Inggris':'Indonesia'
 const cv=[en?'cv_en':'cv','Unduh CV '+l+' (PDF)']
 const buttons=(i===1?[cv]:i===2?[cv,[en?'letter_en':'letter_id','Unduh Surat '+l+' (PDF)']]:[['cv_id','Unduh CV Indonesia (PDF)'],['cv_en','Unduh CV Inggris (PDF)'],['letter_id','Unduh Surat Indonesia (PDF)'],['letter_en','Unduh Surat Inggris (PDF)']]).map(([k,t])=>btn(t,"export11('"+k+"')")).join('')
 return '<div class="item resultsC5"><b>'+plans[i]+' aktif · '+duration11(p)+'</b>'+note('Unduhan menyimpan revisi tanpa biaya tambahan. Bahasa PDF · '+(i<3?l:'Indonesia dan Inggris')+'')+row(buttons)+'</div>'
}
async function export11(kind,approved=false){
 const p=right11()
 if(!p||busy||paying)return
 sync()
 if(['cv_id','cv'].includes(kind)&&missing28())return noticeC5('Lengkapi versi Indonesia dahulu.')
 if(kind==='cv_en'&&model.pending18?.length)return noticeC5('Lengkapi dahulu: '+model.pending18.join(', '))
 if(off.has(idx))return noticeC5('Pilih template aktif.')
 if(!model.profile.nama?.trim())return noticeC5('Isi nama di editor.')
 if(kind.startsWith('letter_')&&!model[kind]?.trim())return noticeC5('Simpan surat di menu Surat & Email dahulu.')
 if(codes.indexOf(p.code)<3&&kind.endsWith('_en')!==(p.pdf29==='en'))return noticeC5('Bahasa ini tidak termasuk dalam pesanan Anda.')
 const need=kind.startsWith('letter_')?2:1
 if(codes.indexOf(p.code)<need)return noticeC5('Periksa hak unduh paket.')
 if(!approved)return proof24(kind==='cv'?'cv_id':kind,()=>export11(kind,true))
 if(!p.lockedName&&!await confirmC5('Kunci nama '+model.profile.nama+' saat unduhan pertama? Setelah itu nama hanya dapat direvisi satu kali.'))return
 if(kind==='letter_id'&&CVP.formalPages(model.letter_id||'').length>1)return noticeC5('Ringkas surat hingga satu halaman.')
 busy=paying=true
 const args={bindName:p.lockedName?undefined:model.profile.nama,id:p.id,kind,restyle:true,template:idx+1,palette:model.colors?.[idx]||0}
 try{
 sync();await afterLogin('snapshot');args.version=active.version_id
 const r=await api('/document',args);if(!p.lockedName){await loadPasses11();renderPage()}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.pdf),x=>x.charCodeAt(0))],{type:'application/pdf'}))
 a.download=r.filename||file21(model,kind);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){noticeC5(({403:'Periksa masa akses dan CV asal di Akun.',409:'Versi atau status berubah. Buka kembali draf dari Akun.',422:'Periksa isian CV, bahasa, surat dan template.'})[e.message]||'Unduhan tertunda. Cek koneksi dan Riwayat. Jangan bayar lagi.')}
 finally{busy=paying=false}
}
function benefits11(i,days){
 return [ 'ATS Klasik · cap air','1 CV satu bahasa · edit, ganti template & unduh ulang','CV dan surat satu bahasa · edit, ganti template & unduh ulang','1 CV + surat ID/EN · edit, ganti template & unduh ulang','1 CV + surat ID/EN · edit, ganti template & unduh ulang'][i]+(i?' · '+(days===1?'24 jam':days+' hari'):'')
}
function updatePrices11(){
 document.querySelectorAll('#harga .price small').forEach((e,i)=>e.textContent=rights[i]+' · '+credit[i]+' kredit AI')
}
function covered11(){return plan>0&&codes.indexOf(right11()?.code)>=plan}
let applied11=null
function toggle11(el){
 const offer=offer11(),box=$('#promoCV')
 applied11=el.checked&&offer?offer:null
 $('#terms').checked=false
 $('#access29').textContent=applied11?'Sampai '+date11(Date.parse(offer.paid29)+(plan===4?30:7)*86400000):rights[plan].split(' · ').pop()
 $('#extra29').textContent=applied11?'+'+(credit[plan]-offer.allocation)+' kredit tambahan':credit[plan]+' kredit'
 cut29(applied11?.discount);if(!applied11)el.checked=false
 deal=null;box.value='';box.disabled=!!applied11;box.parentElement.nextElementSibling.disabled=!!applied11
 $('#terms').checked=false
 $('#promoResult').textContent='Total akhir '+money11(Number(amount[plan].replaceAll('.',''))-(applied11?.discount||0))
}
function discount11(){
 const p=offer11()
 return p?'<label class=tick><input type=checkbox onchange="toggle11(this)">Gunakan potongan upgrade dari '+plans[codes.indexOf(p.code)]+' sebesar '+money11(p.discount)+' sebelum '+date11(p.until)+'</label>'+note('Berlaku sekali tanpa voucher. Masa aktif dihitung dari pembayaran pertama. Sisa kredit paket yang masih berlaku ditambah '+(credit[plan]-p.allocation)+' kredit. Tanpa potongan, harga penuh berlaku.'):''
}

async function correctName13(){
 const p=right11()
 if(p?.used)return noticeC5('Nama lengkap sudah pernah direvisi. Kesempatan revisi kedua tidak tersedia untuk CV ini.')
 if(!p||busy||paying)return
 const name=(await confirmC5('Nama hanya bisa direvisi satu kali. Periksa ejaannya sebelum menyimpan.','Tinjau','Revisi nama',null,p.lockedName)).trim()
 if(!name||name===p.lockedName||!await confirmC5('Apakah nama baru sudah benar?\n\nNama lama: '+p.lockedName+'\nNama baru: '+name+'\n\nPeriksa kembali ejaan dan kelengkapan nama. Setelah berhasil disimpan, nama tidak bisa diubah lagi. PDF lama di Riwayat tetap sama.\n\nPilih Lanjutkan untuk menyimpan atau Batal untuk memeriksa ulang tanpa menggunakan kesempatan revisi.'))return
 busy=true
 try{
 const result=await api('/correct-name',{id:p.id,name})
 await loadPasses11()
 if(active?.cv_id===p.cv){model.profile.nama=result.name;sync();renderPage()}
 noticeC5('Nama dikoreksi. Sesuaikan nama pada teks surat dan profil bila perlu, lalu unduh ulang dari editor.')
 }catch(e){noticeC5(e.message==='422'?'Gunakan nama berbeda, 2–120 karakter, tanpa angka.':'Koreksi belum dikonfirmasi. Muat ulang Akun sebelum mencoba lagi.')}
 finally{busy=false}
}

function file21(m,kind){
 if(kind.startsWith('letter_'))return 'Surat_Lamaran_'+[m.profile.nama||'Nama',m.application23?.position||m.application23?.role||'Posisi',kind.endsWith('en')?'EN':'ID'].map(x=>String(x).replace(/[^\p{L}\p{N}]+/gu,'_').slice(0,70)).join('_')+'.pdf'
 return 'CV_'+[m.profile.nama||'Nama',kind==='cv_en'&&m.english?.[0]||m.profile.roleidn||'Posisi'].map(x=>String(x).replace(/[^\p{L}\p{N}]+/gu,'_').slice(0,70)).join('_')+'.pdf'
}

function feature29(test,q){
 const title=test?'Seberapa baik bahasa Inggris Anda?':'Siapkan langkah karier berikutnya'
 const intro=test?'Perkirakan tingkat bahasa Inggris untuk CV dan dapatkan koreksi tulisan Anda.':'Temukan keterampilan yang perlu Anda perkuat untuk posisi tujuan dan susun rencana 90 hari.'
 const example=test?`<section class="sample29">
<strong>Menengah · Intermediate</strong>
<table aria-label="Contoh nilai tes"><tbody>
<tr><th>Grammar</th><td>8/10</td></tr>
<tr><th>Vocabulary</th><td>7/10</td></tr>
<tr><th>Reading</th><td>8/10</td></tr>
<tr><th>Listening</th><td>5/10</td></tr>
<tr><th>Writing</th><td>13/20</td></tr>
</tbody><tfoot><tr><th>Total</th><td>41/60</td></tr></tfoot></table>
<b>Evaluasi AI</b>
<p>Anda memahami teks kerja sehari-hari dan mampu menulis pesan yang jelas. Untuk melatih kemampuan menyimak, dengarkan rekaman rapat singkat dan catat keputusan pentingnya.</p>
<b>Rekomendasi untuk CV</b>
<p lang="en">English — Intermediate</p>
<button class="btn" type="button" disabled>Terapkan ke CV</button>
<small>Tombol ini tersedia setelah Anda menyelesaikan tes dan mendapat rekomendasi tingkat bahasa.</small>
</section>`:'<b>Rencana 90 hari</b><p>Hari 1–30 · Pelajari cara membaca laporan penjualan.</p><p>Hari 31–60 · Buat laporan mingguan dari data latihan.</p>Hari 61–90 · Presentasikan temuan dan usulkan satu perbaikan.'
 return '<div class="feature29"><h3>'+title+'</h3><p>'+intro+'</p>'+
 (q?'<div class="cost29"><b>'+(q.unlimited?'0':Number(q.cost))+' kredit AI '+(test?'per tes':'per laporan')+'</b><span>Saldo '+(q.unlimited?'∞':Number(q.balance))+' kredit</span></div>':'')+
 '<details><summary>Contoh hasil</summary><div>'+example+'</div></details><small>'+
 (test?'30 menit · 40 soal pilihan ganda dan 2 tugas menulis. Hasil hanya perkiraan untuk CV. Kemampuan berbicara tidak diuji dan Anda tidak mendapat sertifikat.':'Rekomendasi didasarkan pada riwayat yang Anda berikan. Waktu pengembangan karier dapat berbeda untuk setiap orang.')+'</small></div>'
}
function short29(q){
 return note('Anda perlu '+(q.cost-q.balance)+' kredit lagi.')+btn('Isi ulang kredit AI','topup14()')
}

async function eraseDialogG6(cv){
 const all=cv===null, item=drafts.find(x=>x.id===cv)
 if(!all&&!item)return
 const label=all?'Hapus akun':'Hapus CV', phrase=label.toUpperCase()
 const warning=all?'Semua CV, akses paket, hasil tes tersimpan dan seluruh saldo kredit akan hilang. Akun Google Anda tetap ada.':'Isi CV, foto, surat dan email yang tersimpan di CV ini akan dihapus. Hak unduh dan sisa kredit paket CV ini hangus. Saldo isi ulang bersama dan paket CV lain tetap ada.'
 if(item?.busy)return show(label,note('Tunggu hingga pesanan selesai.')+linkTo('riwayat','Lihat pesanan'))
 const user=(await client.getSession()).data.session?.user
 if(!user)return
 show(label+' secara permanen?', '<p><strong>'+esc(all?user.email:item.title||'CV tanpa nama')+'</strong></p><p>'+warning+'</p><p>Riwayat transaksi tetap disimpan. Tindakan ini tidak dapat dibatalkan.</p><label>Ketik <strong>'+phrase+'</strong> untuk melanjutkan<input id="confirmG6" autocomplete="off" spellcheck="false"></label><p role="status" id="resultG6"></p><div class="row"><button class="btn" id="backG6">Batal</button><button class="btn" style="color:white;background:#ac2036" disabled id="goG6">'+label+'</button></div>')
 const field=$('#confirmG6'), go=$('#goG6'), back=$('#backG6'), result=$('#resultG6')
 back.onclick=()=>d.close()
 field.oninput=()=>go.disabled=field.value!==phrase
 go.onclick=async()=>{
  if(go.disabled||field.value!==phrase)return
  field.disabled=go.disabled=back.disabled=true
  const wait=e=>e.preventDefault()
  d.addEventListener('cancel',wait)
  result.textContent='Memproses penghapusan…'
  try{
   const r=await api('/erase-g6',{user:user.id,cv,confirm:phrase})
   if(!r?.ok)throw Error()
   if(all){await logout().catch(()=>{});return}
   if(active?.cv_id===cv||pending?.cv_id===cv||JSON.parse(sessionStorage.getItem('cvpro:023:tab')||'null')?.ref?.cv_id===cv)draft23.clear()
   sessionStorage.removeItem('cv-return')
   location.reload()
  }catch(e){
   result.textContent=e.message==='409'?'Tunggu hingga transaksi atau proses AI selesai.':e.message==='403'?'Penghapusan akun ini dibatasi. Hubungi admin.':'Status penghapusan belum dapat dipastikan. Muat ulang halaman untuk memeriksa akun.'
   back.disabled=false
  }finally{d.removeEventListener('cancel',wait)}
 }
}
