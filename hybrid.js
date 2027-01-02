const degrees = {
  SD: "Primary School",
  SMP: "Junior High School",
  SMA: "High School Diploma",
  SMK: "Vocational High School Diploma",
  MA: "Islamic High School Diploma",
  D1: "Diploma I (D1)",
  D2: "Diploma II (D2)",
  D3: "Diploma III (D3)",
  D4: "Applied Bachelor’s Degree (D4)",
  S1: "Bachelor’s Degree",
  S2: "Master’s Degree",
  S3: "Doctoral Degree",
  Profesi: "Professional Degree",
  Sertifikat: "Certificate",
  Lainnya: "Other",
};
const places = {
  "kalimantan barat": "West Kalimantan",
  "kalimantan tengah": "Central Kalimantan",
  "kalimantan utara": "North Kalimantan",
  "kalimantan selatan": "South Kalimantan",
  "sulawesi barat": "West Sulawesi",
  "sulawesi tengah": "Central Sulawesi",
  "sulawesi tenggara": "Southeast Sulawesi",
  "sulawesi utara": "North Sulawesi",
  "nusa tenggara timur": "East Nusa Tenggara",
  "nusa tenggara barat": "West Nusa Tenggara",
  "kepulauan riau": "Riau Islands",
  "kepulauan bangka belitung": "Bangka Belitung Islands",
  "maluku utara": "North Maluku",
  "papua barat": "West Papua",
  "papua barat daya": "Southwest Papua",
  "papua selatan": "South Papua",
  "papua tengah": "Central Papua",
  "papua pegunungan": "Highland Papua",
  "jawa barat": "West Java",
  "jawa timur": "East Java",
  "jawa tengah": "Central Java",
  "jakarta selatan": "South Jakarta",
  "jakarta pusat": "Central Jakarta",
  "jakarta utara": "North Jakarta",
  "jakarta timur": "East Jakarta",
  "jakarta barat": "West Jakarta",
  "sumatera utara": "North Sumatra",
  "sumatera barat": "West Sumatra",
  "sumatera selatan": "South Sumatra",
  "sulawesi selatan": "South Sulawesi",
  "kalimantan timur": "East Kalimantan",
  "tangerang selatan": "South Tangerang",
  kabupaten: "Regency",
};
function place(s) {
  return (s || "")
    .split(",")
    .map(
      (a) =>
        places[a.trim().toLowerCase()] ||
        a.trim().replace(/^Kabupaten (.+)$/i, "$1 Regency"),
    )
    .join(", ");
}
function englishNumber(s) {
  return String(s).replace(/\d+(?:[.,]\d+)*/g, (n) =>
    n.includes(",") || /^\d{1,3}(?:\.\d{3})+$/.test(n)
      ? n.replace(/\./g, "_").replace(",", ".").replace(/_/g, ",")
      : n,
  );
}
async function scanCV(){
 const file=$('#uploadCV').files[0],msg=$('#msg'),raw=$('#raw')
 if(!file||!/(pdf|png|jpe?g)$/i.test(file.name)||file.size>5000000){msg.textContent='Pilih PDF, PNG atau JPG maksimal 5 MB terlebih dahulu.';return}
 if(file===direct20B&&!await confirmC5('PDF ini sudah memiliki teks. Pemindaian bisa mengacaukan urutan atau angka. Tetap pindai sebagai alternatif?'))return
 if(!window.Tesseract||location.protocol==='file:'){msg.textContent='Buka situs V2 melalui HTTPS untuk memakai OCR lokal.';return}
 const scan=$('#scan'),input=$('#uploadCV')
 scan.disabled=input.disabled=true
 let worker,pdf
 try{
  const base=new URL('./ocr/',location.href).href
  msg.textContent='Memuat OCR di perangkat…'
  worker=await Tesseract.createWorker(['ind','eng'],1,{workerPath:base+'worker.min.js',corePath:base+'tesseract-core-lstm.wasm.js',langPath:base.slice(0,-1),workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}})
  if(/\.pdf$/i.test(file.name)){
   const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
   pdf=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
   if(pdf.numPages>6)throw Error()
  }
  const results=[],n=pdf?.numPages||1
  for(let i=1;i<=n;i++){
   msg.textContent='Membaca halaman '+i+' dari '+n+'…'
   const canvas=document.createElement('canvas'),page=pdf?await pdf.getPage(i):await createImageBitmap(file)
   const size=pdf?page.getViewport({scale:1}):page,scale=Math.min(3,2200/Math.max(size.width,size.height))
   canvas.width=size.width*scale;canvas.height=size.height*scale
   const ctx=canvas.getContext('2d')
   if(pdf)await page.render({canvasContext:ctx,viewport:page.getViewport({scale})}).promise
   else{ctx.drawImage(page,0,0,canvas.width,canvas.height);page.close()}
   results.push((await worker.recognize(canvas)).data.text)
  }
  if(!results.join('').trim())throw Error()
  const scanned=results.join('\n')
  if(raw.value.trim()&&!await confirmC5('Ganti teks yang sedang ditinjau dengan hasil pemindaian? Pilih Batal untuk mempertahankan teks saat ini.')){msg.textContent='Teks awal dipertahankan.';return}
  raw.value=scanned;inspectImport()
  $('#source20').open=false;msg.textContent='OCR selesai. Periksa kembali nama, nomor, tahun, dan urutan kolom.'
 }catch{msg.textContent='OCR belum berhasil. Gunakan gambar jelas atau PDF maksimal 6 halaman. Teks sebelumnya tetap tersedia.'}
 finally{scan.disabled=input.disabled=false;worker?.terminate();pdf?.destroy()}
}
let reviewAI=null
function prepareImportAI(){
 const raw=$('#raw').value.trim()
 if(!raw)return show('Belum ada teks',note('Unggah CV atau tempel teks terlebih dahulu.'))
 if(raw.startsWith('Nama: ')&&raw.includes('Kerja: '))return show('Kolom sudah dipisahkan',note('Pemetaan lokal sudah menata bagian CV ini. Periksa hasilnya secara gratis.'))
 if(!auth||!cfg.ai)return show('Impor AI belum aktif',note('Gunakan impor gratis atau masuk ke akun dengan layanan AI aktif sebelum mengunggah CV. Salin teks sebelum login.'))
 const lines=raw.split(/\r?\n/)
 const list=[]
 lines.forEach((line,i)=>{
  const s=line.trim()
  if(i<1||!s||s.length>110||/[\d@:/]|^[-•]|www\.|\b(jalan|alamat|street|jl\.)/i.test(s))return
  list.push({id:i,label:s})
 })
 if(!list.length||list.length>150||JSON.stringify(list).length>9000)return show('Periksa format',note('Pilih impor lokal atau sederhanakan judul bagian.'))
 reviewAI={raw,lines,list}
 show('Kenali bagian CV dengan AI',note('AI hanya menerima baris yang dicentang untuk mengenali judul bagian. Hapus centang pada nama dan data pribadi. File, nomor telepon, serta baris bertanggal tetap di perangkat. Hasil valid memakai kredit sesuai tarif meski diabaikan.')+
 '<div style="max-height:36vh;overflow:auto">'+list.map((x,i)=>'<label class="tick"><input type="checkbox" data-line="'+i+'" '+(/summary|experience|employment|skill|education|profile|training|karier|pengalaman|keahlian|pendidikan|pelatihan|certif|profil|riwayat|tentang|kompetensi/i.test(x.label)?'checked':'')+'>'+esc(x.label)+'</label>').join('')+'</div>'+btn('Setuju dan kirim · cek tarif','classifyCV()'))
}
async function classifyCV(){
 if(inFlight)return
 const ctx=reviewAI,items=all('[data-line]:checked').map(e=>ctx.list[+e.dataset.line])
 if(!items.length)return
 const req={id:crypto.randomUUID(),action:'sections',consent:true,text:JSON.stringify(items)}
 inFlight=req
 show('Mengenali bagian',btn('Batalkan','cancelAI()'))
 try{
  const res=await api('/ai',req)
  if(inFlight!==req)return
  const labels=JSON.parse(res.text)
  show('Tinjau judul bagian',note((res.cost??1)+' kredit digunakan. Judul membantu pemetaan di perangkat. Isi CV tetap menggunakan teks asli.')+
   labels.map(([i,k])=>'<label class="tick"><input type=checkbox checked data-map="'+i+'">'+esc(ctx.lines[i])+' → '+esc(k)+'</label>').join('')+
   row(btn('Abaikan','d.close()','')+btn('Tinjau hasil impor','acceptHeadings()')))
  window.acceptHeadings=()=>{
   if($('#raw')?.value.trim()!==ctx.raw)return show('Teks berubah',note('Gunakan hasil hanya untuk dokumen asal.'))
   const selected=all('[data-map]:checked').map(x=>+x.dataset.map),lines=ctx.lines.slice()
   for(const [i,k] of labels)if(selected.includes(i))lines[i]=k
   $('#raw').value=lines.join('\n');d.close();inspectImport()
  }
 }catch(e){if(inFlight===req)e.message==='402'?emptyCredits():show('Pemetaan belum selesai',note(e.message==='declined'?'Pengiriman dibatalkan. Kredit tetap utuh.':e.message==='424'?'Tidak ada hasil valid. Kredit dikembalikan.':e.message==='402'?'Kredit habis.':'Periksa saldo dan koneksi. Teks asli tetap tersedia.'))}
 finally{if(inFlight===req)inFlight=null;balance()}
}
let paying=false
const paymentNames={pending:'Menunggu pembayaran',paid:'Lunas · menyiapkan PDF',ready:'PDF siap',expired:'Kedaluwarsa',refunded:'Dana dikembalikan',review:'Perlu pemeriksaan'}
function checkoutPage(){
 deal=null;applied11=null
 if(auth&&passError)return panel(note('Status paket belum terbaca. Muat ulang akun sebelum membayar.')+linkTo('akun','Akun'))
 if(covered11())return panel(action11()+linkTo('editor','Kembali ke editor'))
 if(siteFull5.closeBuy==='1')return panel(note('Pembelian sementara ditutup. Paket aktif tetap dapat digunakan.')+linkTo('akun','Akun'))
 if(!plan||disabledPlans.has(plan)||off.has(idx))return panel(linkTo('paket','Pilih paket dan template aktif'))
 const total='Rp'+amount[plan]
 const user=esc(model.profile.nama?.trim()||'Diisi saat unduhan pertama')
 const recap=`<div class="co29"><div class="line"><h3>Ringkasan pesanan</h3>${linkTo('paket','Ubah')}</div>
 <div class="line"><b>${esc(plans[plan])}</b><b>${total}</b></div>
 <div class="line">Nama<strong>${user}</strong></div>
 <div class="line">Template<strong>${esc(titles[idx])}</strong></div>
 <div class="line">Akses unduh<strong id=access29>${esc(rights[plan].split(' · ').pop())}</strong></div>
 <div class="line">Kredit AI<strong id=extra29>${credit[plan]} kredit</strong></div>
 <p>${plan===1?'CV':'CV dan surat lamaran'} tanpa watermark</p>
 ${pdfPicker29()}<p>Memilih bahasa tidak menerjemahkan dokumen.</p></div>`
 const pay=`<div class="co29"><h3>Pembayaran QRIS</h3>
 <p class="sandbox29">Pembayaran simulasi. Jangan gunakan uang asli.</p>
 ${!auth?btn('Masuk untuk melanjutkan',"login('checkout')"):!canPay7()?note('Pembayaran belum tersedia. Coba muat ulang halaman.'):
 discount11()+'<details><summary>Punya kode voucher?</summary><label>Kode voucher<input id="promoCV" oninput="resetQuote27()" autocomplete="off"></label><button class="btn" onclick="quoteCV()">Cek voucher</button><p>Minimum Rp1.000. Tidak dapat digabung dengan potongan upgrade.</p></details><div id="cut29"></div><div id="promoResult" aria-live="polite">Total akhir '+total+'</div><p>Sekali bayar, tanpa perpanjangan otomatis.</p><label class="tick"><input id="terms" type="checkbox"><span>Saya menyetujui '+linkTo('syarat','syarat dan ketentuan')+' dan penyimpanan draf. '+(model.profile.nama?.trim()?'Nama dikunci saat pembayaran.':'Nama dikunci saat unduhan pertama.')+' Nama dapat direvisi satu kali per CV.</span></label>'+btn('Buat QRIS simulasi','makeOrder()')}
 <div id="qrArea" aria-live="polite"></div></div>`
 return split(panel(recap),panel(pay+row(linkTo('refund','Pengembalian dana')+linkTo('kontak','Kontak')+linkTo('privasi','Privasi'))))
}
function cut29(value){
 const line=document.getElementById('cut29')
 if(line)line.textContent=value>0?'Potongan −'+money11(value):''
}
function qrImage(url){
 const img=new Image()
 img.style.width='min(100%,300px)';img.alt='QRIS simulasi';img.referrerPolicy='no-referrer'
 img.onerror=()=>img.replaceWith(document.createTextNode('MID_IMAGE · Gambar tidak termuat. Periksa status di Riwayat.'))
 img.src=url
 return img
}
async function makeOrder(){
 if(!canPay7())return noticeC5('Pembayaran belum tersedia.')
 const area=$('#qrArea')
 if(paying||!area)return
 if(!$('#terms')?.checked){area.textContent='Setujui syarat dan ketentuan terlebih dahulu.';return}
 const promo=$('#promoCV')?.value.trim().toUpperCase()||''
 if(promo&&(!deal||deal.code!==codes[plan]||deal.voucher!==promo)){area.textContent='Cek voucher terlebih dahulu.';return}
 const upgrade=applied11?.id
 if(upgrade&&offer11()?.id!==upgrade){area.textContent='Promo berakhir. Buka kembali Paket untuk melihat harga.';return}
 const total=promo?deal.price:Number(amount[plan].replaceAll('.',''))-(applied11?.discount||0)
 paying=true
 const pdf29=plan<3?selected29():undefined
 const controls=[...area.parentElement.querySelectorAll('input,button')].filter(e=>!e.disabled)
 if(document.getElementById('pdfChoice29'))controls.push(document.getElementById('pdfChoice29'))
 controls.forEach(e=>e.disabled=true)
 const id=crypto.randomUUID(),choice=plan
 area.textContent='Menyimpan versi CV…'
 try{
  sync()
  if(pdf29&&!(await api('/health')).singlePdf29)throw Error('VERSION29')
  await afterLogin('snapshot',pdf29)
  if(!area.isConnected||choice!==plan)return
  const v=await api('/checkout',{id,pdf29,confirmedName:model.profile.nama,code:['','express-v1','basic-v1','complete-v1','pejuang-v1'][choice],amount:total,upgrade,voucher:promo,version:active.version_id,terms:'sandbox-1'})
  await loadPasses11();const ref=v.id||id
  const reason=v.issue==='RECENT'?'Ada pesanan dengan paket dan nominal sama dalam 5 menit terakhir. Periksa pesanan lama, termasuk versi CV dan voucher. Tidak dibuat pesanan baru.':v.qr?'':'Kode QR belum tersedia. Periksa pesanan di Riwayat sebelum mencoba lagi.'
  area.innerHTML='<h3>'+money11(total)+' · '+plans[choice]+'</h3><p>Pesanan CV2-'+esc(ref)+'</p>'+note(esc(reason||'Pindai QRIS dengan simulator Midtrans.'))+btn('Periksa status',"checkPayment('"+ref+"')")+linkTo('riwayat','Riwayat')
  if(v.qr)area.prepend(qrImage(v.qr))
  const button=area.parentElement.querySelector('[onclick="makeOrder()"]')
  if(button)button.disabled=true
 }catch(e){controls.forEach(el=>el.disabled=false);if(['cancel29','pending29'].includes(e.message)){area.textContent=e.message==='cancel29'?'Penggantian dibatalkan.':'Periksa pesanan sebelumnya di Riwayat.';return}if(['409','422'].includes(e.message)){await loadPasses11();area.innerHTML=note(e.message==='409'?'Status CV berubah. Periksa CV dan paket di Akun.':'Periksa harga terbaru, promo yang sudah dipakai, atau kelengkapan CV.')+linkTo('akun','Akun');return}area.innerHTML=note('Proses belum terkonfirmasi ('+(/^\d{3}$/.test(e.message)?e.message:'koneksi')+'). Buka Riwayat sebelum mengulang.')+linkTo('riwayat','Riwayat')
 const b=area.parentElement.querySelector('[onclick="makeOrder()"]');if(b)b.disabled=true}
 finally{paying=false}
}
async function checkPayment(id,download=false){
 if(paying)return
 paying=true
 try{
  const res=await api(download?'/document':'/status',{id,kind:download||undefined})
  if(download){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(res.pdf),x=>x.charCodeAt(0))],{type:'application/pdf'}))
   a.download=res.filename||'CV-Pro-'+download+'-'+id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
  }else if(res.status==='ready'){await loadPasses11();go('riwayat');balance()}
  else if(res.status==='pending'&&res.qr){show('QRIS simulasi',note('CV2-'+esc(id)+' · Gunakan simulator Midtrans. Jangan gunakan uang asli.'));content.append(qrImage(res.qr))}
  else show('Status pesanan',note(esc(paymentNames[res.status]||'Belum dikonfirmasi')))
 }catch{show('Pesanan belum tersedia',note('Periksa koneksi, status pembayaran dan masa akses. Jangan membayar dua kali.'))}
 finally{paying=false}
}
async function orderList(admin=false){
 const el=$('#records')
 if(!el)return
 try{
  if(admin)return Ops.load()
  const info=await syncOrders27(el);if(!el.isConnected)return
  if(admin){el.innerHTML='<h3>Ringkasan hingga 500 pesanan terakhir</h3>'+list('Pesanan',info.total)+list('Menunggu',info.pending)+list('Siap',info.ready)+list('Refund',info.refund)+list('Lunas dan siap','Rp'+info.amount.toLocaleString('id-ID'));return}
  el.innerHTML=(info.admin?linkTo('admin','Dasbor admin','btn'):'')+(info.orders.length?info.orders.map(o=>{
   const expired=o.expires_at&&Date.parse(o.expires_at)<=Date.now()
   const tier=codes.indexOf(o.package_code)
   const deleted=o.deletedG6===true&&o.package_code!=='ai50-v1'
   const again=!deleted&&drafts.some(x=>x.id===o.cv)&&expired&&o.status==='ready'&&tier>0&&/^[a-f0-9-]{36}$/i.test(o.cv)&&!current11().some(p=>p.cv===o.cv)
    ?btn('Beli ulang '+plans[tier]+' · Rp'+amount[tier],"reopen29('"+o.cv+"',"+tier+",'"+(o.pdf29==='en'?'en':o.pdf29==='id'?'id':'')+"')"):''
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(tier>0?plans[tier]:o.package_code==='ai50-v1'?'Isi ulang '+(o.credits==null?'':esc(String(o.credits))+' ')+'kredit AI':o.package_code)+' · Rp'+o.amount.toLocaleString('id-ID')+'</b><p>CV2-'+esc(o.id)+'</p>'+note(deleted?'CV telah dihapus · '+(o.status==='ready'?'Unduhan tidak tersedia':esc(paymentNames[o.status]||o.status)):o.package_code==='ai50-v1'&&o.status==='ready'?'Kredit masuk':expired&&o.status==='ready'?'Masa unduh berakhir':esc(paymentNames[o.status]||o.status))+(!deleted&&o.expires_at?'<p>Batas unduh '+new Date(o.expires_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB</p>':'')+(!deleted&&['pending','paid','ready'].includes(o.status)?btn('Periksa status',"checkPayment('"+o.id+"')",''):'')+(!deleted&&o.pdf29?'<p>Bahasa PDF · '+(o.pdf29==='en'?'Inggris':'Indonesia')+'</p>':'')+(!deleted&&o.package_code!=='ai50-v1'&&o.status==='ready'&&!expired?downloadsFor(o):'')+again+'</div>'
  }).join(''):note('Belum ada transaksi.'))
 }catch{el.textContent='Tidak dapat membuka data. Periksa akses akun.'}
}
function records(admin=false){
 if(!auth)return panel(btn('Masuk dengan Google',admin?"login('profil')":"login('riwayat')"))
 setTimeout(()=>orderList(admin),0)
 return panel('<div id=records aria-live=polite>Memuat…</div>')
}
function setEn(i,v,auto=false){
 if(model.fields18?.[i]){
  if(!v.trim()){for(const r of rows18(i))for(const k of keys18[i])if(r.en18)delete r.en18[k]}
  else delete model.fields18[i]
 }
 model.manual17??={};model.manual17[i]=!auto&&!!v.trim();model.english??={};model.english[i]=v;sync()}
function downloadsFor(o){
 const labels={cv:'Unduh CV Indonesia (PDF)',cv_id:'Unduh CV Indonesia (PDF)',cv_en:'Unduh CV Inggris (PDF)',letter_id:'Unduh Surat Indonesia (PDF)',letter_en:'Unduh Surat Inggris (PDF)'}
 return btn('Buka paket & dokumen terbaru',"go('akun')")+note('Salinan awal hanya tersedia jika sudah diisi saat membeli.')+(['complete-v1','pejuang-v1'].includes(o.package_code)?['cv_id','cv_en','letter_id','letter_en']:[o.pdf29==='en'?'cv_en':'cv']).map(k=>btn(labels[k],"checkPayment('"+o.id+"','"+k+"')")).join('')
}

function protect14(text,extras=[]){
 const values=[],token=s=>'__CV'+(values.push(s)-1)+'__'
 if(/__CV\d+__/i.test(text))throw Error('TOKEN')
 const terms=[...extras,model.profile.nama,model.profile.city,...Object.values(model.rows).flat().flatMap(r=>[r.company,r.school,r.issuer,r.project,r.city]),'Google Workspace','Google Apps Script','Google Sheets','Microsoft Excel','VLOOKUP','PPh','PPN','BPJS','PSAK','BNSP','OJK','Kemenkes','UMKM']
 const names=[...new Set(terms.filter(t=>typeof t==='string'&&t.trim().length>1).map(t=>t.trim()))].sort((a,b)=>b.length-a.length)

 const expr=names.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')
 const protectedText=text.replace(new RegExp('(?<![\\p{L}\\d])(?:'+expr+'|[SD]-?[1-4])(?![\\p{L}\\d])','gu'),m=>token(names.includes(m)?m:degrees[m.replace('-','')]||m))
 return {values,text:protectedText}
}

// Only trust the server's verified status. Never activate from client input.
const checks27=new Map()
async function syncOrders27(el){
 const info=await api('/orders')
 const open=info.orders.filter(o=>['pending','paid'].includes(o.status)).slice(0,3)
 if(!open.length||!el.isConnected)return info
 el.textContent='Memeriksa pembayaran dengan Midtrans…'
 const settled=await Promise.allSettled(open.map(o=>{
  if(!checks27.has(o.id))checks27.set(o.id,api('/status',{id:o.id}).finally(()=>checks27.delete(o.id)))
  return checks27.get(o.id)
 }))
 if(settled.some(x=>x.status==='fulfilled'&&x.value.status!=='pending')){
  await Promise.all([loadPasses11(),balance()])
  return api('/orders')
 }
 return info
}
async function accountSync27(){
 const el=$('#currentPasses')
 if(!el||!auth)return
 el.textContent='Memeriksa paket aktif…'
 let msg=''
 try{
  const info=await syncOrders27(el)
  if(info.orders.some(o=>['pending','paid'].includes(o.status)))msg=note('Ada pesanan yang belum terkonfirmasi. Jika sudah membayar, jangan bayar ulang. Cek Riwayat pesanan.')
 }catch{msg=note('Sinkronisasi pembayaran belum tersedia. Periksa Riwayat pesanan.')}
 if(!el.isConnected)return
 await Promise.all([loadPasses11(),balance()])
 try{
  const fresh=await api('/cvs')
  if(!el.isConnected||!auth)return
  drafts=fresh
  el.innerHTML=msg+passList11()
 }catch{if(el.isConnected)el.innerHTML=note('CV belum terbaca. Coba muat ulang halaman.')}
}
