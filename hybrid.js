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
 return split(panel('<h3>Pesanan uji</h3>'+summary()+note('Sandbox Midtrans • QRIS simulasi. Jangan membayar dengan uang asli. PDF mengikuti draf saat pemesanan.')) ,panel('<h3>Bayar di CV Pro</h3>'+row(linkTo('syarat','Ketentuan')+linkTo('refund','Pengembalian dana')+linkTo('kontak','Kontak')+linkTo('privasi','Privasi'))+
 (!auth?btn('Masuk untuk melanjutkan',"login('profil')"):!cfg.sandbox?note('QRIS sandbox belum diaktifkan.'):!plan?linkTo('paket','Pilih paket'):(plan>2?bilingual():'')+discount11()+'<label>Voucher opsional<input id=promoCV oninput="deal=null;document.getElementById(&quot;promoResult&quot;).textContent=&quot;&quot;"></label><button type=button class=btn onclick="quoteCV()">Cek voucher</button><p id=promoResult></p><label class=tick><input id=terms type=checkbox>Saya mengonfirmasi nama '+esc(model.profile.nama||'—')+' dan menyetujui ketentuan uji serta penyimpanan draf. Nama dikunci setelah pembayaran. Koreksi satu huruf hanya sekali per CV.</label>'+btn('Buat QRIS sandbox','makeOrder()'))+'<div id=qrArea aria-live=polite></div>'))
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
 if(!$('#terms')?.checked||!model.profile.nama?.trim()){area.textContent='Lengkapi nama dan setujui ketentuan uji.';return}
 if(plan>2&&([1,4,6,5,7,8,9].some((j,i)=>data[j]?.trim()&&!model.english?.[i]?.trim())||['id','en'].some(k=>!(model['letter_'+k]?.trim().length>=20&&model['letter_'+k].length<=5000)))){area.textContent='Lengkapi seluruh bagian Inggris dan kedua surat (20–5.000 karakter per surat).';return}
 if(plan>2&&/\nPerihal:/.test(model.letter_id)&&CVP.formalPages(model.letter_id).length>1){area.textContent='Ringkas surat ID hingga satu halaman.';return}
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
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(o.package_code)+' · Rp'+o.amount.toLocaleString('id-ID')+'</b><p>CV2-'+esc(o.id)+'</p>'+note(expired&&o.status==='ready'?'Masa unduh berakhir':esc(paymentNames[o.status]||o.status))+(o.expires_at?'<p>Batas unduh '+new Date(o.expires_at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB</p>':'')+(['pending','paid','ready'].includes(o.status)?btn('Periksa status',"checkPayment('"+o.id+"')",''):'')+(o.status==='ready'&&!expired?downloadsFor(o):'')+'</div>'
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
 return '<details open><summary>Dokumen dwibahasa</summary>'+note('Gunakan bahasa Indonesia di editor. Lengkapi bagian Inggris dan dua surat di sini. Periksa kembali setelah mengubah CV. Setiap permintaan terjemahan yang berhasil memakai 1 kredit.')+
 src.map((s,i)=>!s?'':'<label>'+names[i]+' · EN<textarea style="min-height:100px;width:100%" id="en'+i+'" oninput="setEn('+i+',this.value)" placeholder="'+esc(s)+'">'+esc(model.english?.[i]||'')+'</textarea></label>'+mini('Lihat sumber dan terjemahkan','askTranslation('+i+')')).join('')+
 ['id','en'].map(k=>'<label>Surat lamaran · '+k.toUpperCase()+'<textarea style="min-height:150px;width:100%" oninput="model.letter_'+k+'=this.value">'+esc(model['letter_'+k]||'')+'</textarea></label>').join('')+'</details>'
}
function setEn(i,v){model.english??={};model.english[i]=v}
function askTranslation(i){
 const source=data[[1,4,6,5,7,8,9][i]]
 show('Terjemahkan ke Inggris',note('Periksa dan hapus data pribadi sebelum mengirim ke AI. Maksimal 2.400 karakter per bagian. Anda juga bisa mengisi manual.')+'<textarea id=translation style="width:100%;min-height:210px">'+esc(source)+'</textarea>'+(cfg.ai&&auth?btn('Setuju dan kirim · 1 kredit','translateSection('+i+')'):note('Masuk dan aktifkan AI untuk menggunakan AI.')))
}
async function translateSection(i){
 if(inFlight)return
 const req={id:crypto.randomUUID(),action:'translate',text:$('#translation').value,consent:true}
 if(req.text.length>2400||req.text.length<3){$('#translation').setCustomValidity('Gunakan 3–2.400 karakter.');$('#translation').reportValidity();return}
 inFlight=req
 show('Menerjemahkan',btn('Batalkan','cancelAI()'))
 try{
  const r=await api('/ai',req)
  if(inFlight!==req)return
  show('Periksa terjemahan','<textarea id=enProposal style="width:100%;min-height:220px">'+esc(r.text)+'</textarea>'+btn('Terapkan','useEnglish()'))
  window.useEnglish=()=>{const v=$('#enProposal').value;setEn(i,v);if($('#en'+i))$('#en'+i).value=v;d.close()}
 }catch(e){if(inFlight===req)e.message==='402'?emptyCredits():show('Belum berhasil',note(e.message==='declined'?'Pengiriman dibatalkan. Kredit tetap utuh.':'Periksa koneksi, teks dan saldo akun.'))}
 finally{if(inFlight===req)inFlight=null;balance()}
}
function downloadsFor(o){
 const labels={cv:'Unduh PDF',cv_id:'CV ID',cv_en:'CV EN',letter_id:'Surat ID',letter_en:'Surat EN'}
 return (['complete-v1','pejuang-v1'].includes(o.package_code)?['cv_id','cv_en','letter_id','letter_en']:['cv']).map(k=>btn(labels[k],"checkPayment('"+o.id+"','"+k+"')")).join('')
}
