const degrees = {
  SD: "Primary School",
  SMP: "Junior High School",
  SMA: "High School Diploma",
  SMK: "Vocational High School Diploma",
  MA: "Islamic High School Diploma",
  D1: "One-Year Diploma",
  D2: "Two-Year Diploma",
  D3: "Associate Degree",
  D4: "Applied Bachelor’s Degree",
  S1: "Bachelor’s Degree",
  S2: "Master’s Degree",
  S3: "Doctoral Degree",
  Profesi: "Professional Degree",
  Sertifikat: "Certificate",
  Lainnya: "Other",
};
const places = {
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
function fields17(i,source){
 if(i<2)return {...protect14(source),render:s=>s}
 const rows=structuredClone(model.rows[i]),lines=[],slots=[]
 for(const r of rows){
  if(r.level)r.level=r.level.replace(/^[^(]+/,v=>({Pemula:'Beginner',Dasar:r.category==='language'?'Elementary':'Basic',Menengah:'Intermediate','Menengah atas':'Upper intermediate',Mahir:'Advanced',Fasih:'Proficient','Penutur asli':'Native',Ahli:'Expert',Terampil:'Skilled','Sangat mahir':'Highly skilled'}[v.trim()]||v.trim())+(v.endsWith(' ')?' ':''))
  if(r.degree)r.degree=r.degree.replace(/^([DS])-([1-4])$/,'$1$2')
  for(const k of ['major','position','team','note','result','skill','cert']){
   if(!r[k]?.trim())continue
   const values=r[k].split(/\n+/).map(s=>s.trim()).filter(Boolean)
   slots.push({r,k,start:lines.length,len:values.length})
   lines.push(...values)
  }
 }
 const part=protect14(lines.join('\n'))
 return {...part,structured:true,render:s=>{
  const vals=s.split('\n')
  for(const {r,k,start,len} of slots)r[k]=vals.slice(start,start+len).join('\n')
  return rows.map(r=>formatRecord(r,i,'en')).filter(Boolean).join('\n\n')
 }}
}
async function scanCV(){
 const file=$('#uploadCV').files[0],msg=$('#msg'),raw=$('#raw')
 if(!file||!/(pdf|png|jpe?g)$/i.test(file.name)||file.size>5000000){msg.textContent='Pilih PDF, PNG atau JPG maksimal 5 MB terlebih dahulu.';return}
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
  raw.value=results.join('\n');inspectImport()
  msg.textContent='OCR selesai. Periksa kembali nama, nomor, tahun, dan urutan kolom.'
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
 show('Kenali bagian CV dengan AI',note('AI hanya menerima baris yang dicentang untuk mengenali judul bagian. Hapus centang pada nama dan data pribadi. File, nomor telepon, serta baris bertanggal tetap di perangkat. Satu hasil valid memakai 1 kredit meski diabaikan.')+
 '<div style="max-height:36vh;overflow:auto">'+list.map((x,i)=>'<label class="tick"><input type="checkbox" data-line="'+i+'" '+(/summary|experience|employment|skill|education|profile|training|karier|pengalaman|keahlian|pendidikan|pelatihan|certif|profil|riwayat|tentang|kompetensi/i.test(x.label)?'checked':'')+'>'+esc(x.label)+'</label>').join('')+'</div>'+btn('Setuju dan kirim · 1 kredit','classifyCV()'))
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
  show('Tinjau judul bagian',note('1 kredit digunakan. Judul membantu pemetaan di perangkat. Isi CV tetap menggunakan teks asli.')+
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
function checkoutPage(){deal=null;applied11=null;if(auth&&passError)return panel(note('Status paket belum terbaca. Muat ulang akun sebelum membayar.')+linkTo('akun','Akun'));if(covered11())return panel(action11()+linkTo('editor','Kembali ke editor'));if(disabledPlans.has(plan)||off.has(idx))return panel('Pilihan tidak aktif. Pilih kembali paket dan template.')
 return split(panel('<h3>Pesanan uji</h3>'+summary()+note('Sandbox Midtrans • QRIS simulasi. Jangan membayar dengan uang asli. Boleh membeli dengan draf kosong. Masa aktif dimulai saat pembayaran. Lengkapi dokumen di editor sebelum mengunduh.')) ,panel('<h3>Bayar di CV Pro</h3>'+row(linkTo('syarat','Ketentuan')+linkTo('refund','Pengembalian dana')+linkTo('kontak','Kontak')+linkTo('privasi','Privasi'))+
 (!auth?btn('Masuk untuk melanjutkan',"login('profil')"):!cfg.sandbox?note('QRIS sandbox belum diaktifkan.'):!plan?linkTo('paket','Pilih paket'):''+discount11()+'<label>Voucher opsional<input id=promoCV oninput="deal=null;document.getElementById(&quot;promoResult&quot;).textContent=&quot;&quot;"></label><button type=button class=btn onclick="quoteCV()">Cek voucher</button><p id=promoResult></p><label class=tick><input id=terms type=checkbox>Saya menyetujui ketentuan uji dan penyimpanan draf. '+(model.profile.nama?.trim()?'Nama terkunci saat pembayaran: '+esc(model.profile.nama):'Nama akan dikunci saat unduhan pertama dari editor.')+' Nama lengkap bisa diganti satu kali per CV.</label>'+btn('Buat QRIS sandbox','makeOrder()'))+'<div id=qrArea aria-live=polite></div>'))
}
function qrImage(url){
 const img=new Image()
 img.style.width='min(100%,300px)';img.alt='QRIS Sandbox';img.referrerPolicy='no-referrer'
 img.onerror=()=>img.replaceWith(document.createTextNode('MID_IMAGE · Gambar tidak termuat. Periksa status di Riwayat.'))
 img.src=url
 return img
}
async function makeOrder(){
 const area=$('#qrArea')
 if(paying||!area)return
 if(!$('#terms')?.checked){area.textContent='Setujui ketentuan uji.';return}
 const promo=$('#promoCV')?.value.trim().toUpperCase()||''
 if(promo&&(!deal||deal.code!==codes[plan]||deal.voucher!==promo)){area.textContent='Cek voucher terlebih dahulu.';return}
 const upgrade=applied11?.id
 if(upgrade&&Date.parse(applied11.until)<=Date.now()){area.textContent='Promo berakhir. Buka kembali Paket untuk melihat harga.';return}
 const total=promo?deal.price:Number(amount[plan].replaceAll('.',''))-(applied11?.discount||0)
 paying=true
 const id=crypto.randomUUID(),choice=plan
 area.textContent='Menyimpan versi CV…'
 try{
  sync()
  await afterLogin('snapshot')
  const v=await api('/checkout',{id,confirmedName:model.profile.nama,code:['','express-v1','basic-v1','complete-v1','pejuang-v1'][choice],amount:total,upgrade,voucher:promo,version:active.version_id,terms:'sandbox-1'})
  await loadPasses11();const ref=v.id||id
  const reason=v.issue==='RECENT'?'Ada pesanan dengan paket dan nominal sama dalam 5 menit terakhir. Periksa pesanan lama, termasuk versi CV dan voucher. Tidak dibuat pesanan baru.':v.qr?'':'QR belum tersedia. Periksa transaksi di Sandbox sebelum mencoba lagi.'
  area.innerHTML='<p>Pesanan CV2-'+esc(ref)+'</p>'+note(esc([v.issue,reason].filter(Boolean).join(' · ')))+btn('Periksa status',"checkPayment('"+ref+"')")+linkTo('riwayat','Riwayat')
  if(v.qr)area.prepend(qrImage(v.qr))
  const button=area.parentElement.querySelector('[onclick="makeOrder()"]')
  if(button)button.disabled=true
 }catch(e){if(['409','422'].includes(e.message)){await loadPasses11();area.innerHTML=note(e.message==='409'?'CV ini sudah dilindungi paket aktif. Buka Akun.':'Periksa harga terbaru, promo yang sudah dipakai, atau kelengkapan CV.')+linkTo('akun','Akun');return}area.innerHTML=note('Proses belum terkonfirmasi ('+(/^\d{3}$/.test(e.message)?e.message:'koneksi')+'). Buka Riwayat sebelum mengulang.')+linkTo('riwayat','Riwayat')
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
   a.download='CV-Pro-'+download+'-'+id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
  }else if(res.status==='ready'){await loadPasses11();go('riwayat');balance()}
  else if(res.status==='pending'&&res.qr){show('QRIS Sandbox',note('CV2-'+esc(id)+' · Simulator saja'));content.append(qrImage(res.qr))}
  else show('Status pesanan',note(esc(paymentNames[res.status]||'Belum dikonfirmasi')))
 }catch{show('Pesanan belum tersedia',note('Periksa koneksi, status pembayaran dan masa akses. Jangan membayar dua kali.'))}
 finally{paying=false}
}
async function orderList(admin=false){
 const el=$('#records')
 if(!el)return
 try{
  if(admin)return Ops.load()
  const info=await api(admin?'/admin':'/orders')
  if(admin){el.innerHTML='<h3>Ringkasan hingga 500 pesanan terakhir</h3>'+list('Pesanan',info.total)+list('Menunggu',info.pending)+list('Siap',info.ready)+list('Refund',info.refund)+list('Lunas dan siap','Rp'+info.amount.toLocaleString('id-ID'));return}
  el.innerHTML=(info.admin?linkTo('admin','Dasbor admin','btn'):'')+(info.orders.length?info.orders.map(o=>{
   const expired=o.expires_at&&Date.parse(o.expires_at)<=Date.now()
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(o.package_code==='ai50-v1'?'Isi ulang 50 kredit AI':o.package_code)+' · Rp'+o.amount.toLocaleString('id-ID')+'</b><p>CV2-'+esc(o.id)+'</p>'+note(o.package_code==='ai50-v1'&&o.status==='ready'?'Kredit masuk':expired&&o.status==='ready'?'Masa unduh berakhir':esc(paymentNames[o.status]||o.status))+(o.expires_at?'<p>Batas unduh '+new Date(o.expires_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB</p>':'')+(['pending','paid','ready'].includes(o.status)?btn('Periksa status',"checkPayment('"+o.id+"')",''):'')+(o.package_code!=='ai50-v1'&&o.status==='ready'&&!expired?downloadsFor(o):'')+'</div>'
  }).join(''):note('Belum ada pesanan daring.'))
 }catch{el.textContent='Tidak dapat membuka data. Periksa akses akun.'}
}
function records(admin=false){
 if(!auth)return panel(btn('Masuk dengan Google',"login('profil')"))
 setTimeout(()=>orderList(admin),0)
 return panel('<div id=records aria-live=polite>Memuat…</div>')
}
function bilingual(){
 const names=['Jabatan','Profil','Pendidikan','Pengalaman','Keahlian','Proyek','Pelatihan']
 const src=[1,4,6,5,7,8,9].map(i=>data[i]||'')
 return '<details open><summary>Dokumen dwibahasa</summary>'+note('Gunakan bahasa Indonesia di editor. Setelah terjemahan diterapkan, editor menampilkan versi Inggris. Periksa kembali setelah mengubah CV. Setiap permintaan terjemahan yang berhasil memakai 1 kredit.')+
 btn('Terjemahkan semua bagian CV','askTranslation()')+note('Satu persetujuan untuk semua bagian CV yang terisi. Surat terpisah. Nama terstruktur dilindungi dengan kode sementara.')+
 src.map((s,i)=>!s?'':'<label>'+names[i]+' · EN<textarea style="min-height:100px;width:100%" id="en'+i+'" oninput="setEn('+i+',this.value)" placeholder="'+esc(s)+'">'+esc(model.english?.[i]||'')+'</textarea></label>'+mini('Lihat sumber dan terjemahkan','askTranslation('+i+')')).join('')+
 ['id','en'].map(k=>'<label>Surat lamaran · '+k.toUpperCase()+'<textarea style="min-height:150px;width:100%" oninput="model.letter_'+k+'=this.value">'+esc(model['letter_'+k]||'')+'</textarea></label>').join('')+'</details>'
}
function setEn(i,v,auto=false){model.manual17??={};model.manual17[i]=!auto&&!!v.trim();model.english??={};model.english[i]=v;sync()}
function downloadsFor(o){
 const labels={cv:'Unduh PDF',cv_id:'CV ID',cv_en:'CV EN',letter_id:'Surat ID',letter_en:'Surat EN'}
 return btn('Buka paket & dokumen terbaru',"go('akun')")+note('Salinan awal hanya tersedia jika sudah diisi saat membeli.')+(['complete-v1','pejuang-v1'].includes(o.package_code)?['cv_id','cv_en','letter_id','letter_en']:['cv']).map(k=>btn(labels[k],"checkPayment('"+o.id+"','"+k+"')")).join('')
}

function protect14(text,extras=[]){
 const values=[],token=s=>'__CV'+(values.push(s)-1)+'__'
 if(/__CV\d+__/i.test(text))throw Error('TOKEN')
 const terms=[...extras,model.profile.nama,model.profile.city,...Object.values(model.rows).flat().flatMap(r=>[r.company,r.school,r.issuer,r.project,r.city]),'Google Workspace','Google Apps Script','Google Sheets','Microsoft Excel','VLOOKUP','PPh','PPN','BPJS']
 const names=[...new Set(terms.filter(t=>typeof t==='string'&&t.trim().length>1).map(t=>t.trim()))].sort((a,b)=>b.length-a.length)
 const degrees={S1:"Bachelor’s Degree",S2:"Master’s Degree",S3:"Doctoral Degree",D3:'Associate Degree',D4:'Applied Bachelor’s Degree'}
 const expr=names.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')
 const protectedText=text.replace(new RegExp('(?<![\\p{L}\\d])(?:'+expr+'|[SD]-?[1-4])(?![\\p{L}\\d])','gu'),m=>token(names.includes(m)?m:degrees[m.replace('-','')]||m))
 return {values,text:protectedText}
}
async function askTranslation(index,missing=false){
 if(!auth||!cfg.ai)return show('Terjemahan',note('Masuk dan aktifkan layanan AI terlebih dahulu.'))
 if(inFlight)return
 sync()
 const titles=['Jabatan','Profil','Pendidikan','Pengalaman','Keahlian','Proyek','Pelatihan']
 const draft=model,parts=[]
 try{
 for(const [i,j] of [1,4,6,5,7,8,9].entries()){
  if(index!==undefined&&index!==i||!data[j]?.trim())continue
  if(index===undefined&&model.english?.[i]?.trim()&&(missing||model.manual17?.[i]!==false))continue
  const part=fields17(i,data[j])
  parts.push({...part,i,title:titles[i]})
 }
 if(!parts.length&&missing)return alert('Semua bagian yang terisi sudah memiliki versi Inggris.')
 if(!parts.length&&index===undefined&&Object.values(model.english||{}).some(x=>x?.trim())){lang=1;d.close();go('editor');return alert('Teks Inggris lama dipertahankan. Pilih Translate section untuk menerjemahkan ulang satu bagian.')}
 if(!parts.length)return alert('Isi CV dahulu atau gunakan Translate section untuk memperbarui satu bagian yang telah diedit.')
 if(index!==undefined&&model.english?.[index]?.trim()&&!confirm('Terjemahkan ulang bagian ini? Saat diterapkan, teks Inggris bagian ini akan diganti.'))return
 const {labels}=parts.some(p=>p.text.length>=3)?await api('/selection',{action:'translate'}):{labels:['Lokal']}
 if(!labels?.length)return alert('Aktifkan model Terjemahan di Manajemen AI.')
 show('Terjemahkan CV ke Inggris',note(esc(labels.join(' → '))+' · Maksimal '+parts.filter(p=>p.text.length>=3).length+' kredit, 1 per bagian berhasil. Bagian hasil edit manual dilewati saat terjemahan massal. Data tetap disusun di perangkat. Pertahankan urutan dan jumlah baris, hapus data pribadi dan pertahankan kode __CV…__. Bagian yang terlalu panjang perlu diringkas.')+parts.map(p=>'<label>'+p.title+'<textarea id="tr'+p.i+'" style="width:100%;min-height:95px">'+esc(p.text)+'</textarea></label>').join('')+btn('Setuju dan terjemahkan','send14(this)')+'<p id=progress14></p>')
 window.send14=async button=>{
 if(inFlight||draft!==model)return
 for(const p of parts){
  const t=$('#tr'+p.i).value.trim()
  if(p.text.length<3){p.local=true;p.source=p.text;continue}
  if(p.structured&&(t.split('\n').length!==p.text.split('\n').length||t.split('\n').some(l=>!l.trim())))return alert('Pertahankan jumlah baris dan jangan sisakan baris kosong.')
  if(t.length<3||t.length>2400||/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(t)||JSON.stringify(t.match(/__CV\d+__/g)||[])!==JSON.stringify(p.text.match(/__CV\d+__/g)||[]))return alert(p.title+': gunakan 3–2.400 karakter tanpa kontak. Pertahankan kode nama.')
  p.source=t
 }
 button.disabled=true
 let ok=[],failed=[]
 for(const p of parts){
 if(p.local){p.output=p.render(p.source);ok.push(p);continue}
 const req={context:p.structured?'fields17':'prose17',action:'translate',text:p.source,id:crypto.randomUUID(),approved:labels,consent:true}
 inFlight=req
 $('#progress14').textContent='Memproses '+p.title+'…'
 try{
 const r=await api('/ai',req)
 if(inFlight!==req)return
 p.output=p.render(r.text.trim().replace(/__CV(\d+)__/g,(_,i)=>p.values[i]))
 ok.push(p)
 }catch(e){if(inFlight!==req)return;failed.push(p.title+' ('+(e.message==='LANGUAGE'?'masih ada teks Indonesia':e.message==='FIELDS'?'urutan, baris atau angka berubah':e.message)+')');if(e.message==='402'||!navigator.onLine)break}
 finally{if(inFlight===req)inFlight=null}
 }
 balance()
 const pending=parts.filter(p=>!ok.includes(p)).map(p=>p.title)
 show('Periksa terjemahan',note(ok.length+' bagian berhasil. '+(pending.length?'Belum diterapkan: '+pending.join(', ')+'. '+esc(failed.join(', ')):'')+' Periksa kembali nama dan gelar sebelum menerapkan.')+ok.map(p=>'<label>'+p.title+'<textarea id="out'+p.i+'" style="width:100%;min-height:130px">'+esc(p.output)+'</textarea></label>').join('')+(ok.length?btn('Terapkan terjemahan','apply14()'):'')+(failed.some(t=>t.includes('402'))?btn('Tambah kredit','topup14()'):''))
 window.apply14=()=>{if(model!==draft)return;for(const p of ok){const v=$('#out'+p.i).value;setEn(p.i,v,v===p.output)}lang=1;sync();d.close();if(location.hash==='#editor')renderPage();else go('editor')}
 }
 }catch{show('Terjemahan belum siap',note('Periksa data CV, penyedia dan koneksi.'))}
}
