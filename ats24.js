function atsView(){
 return split(panel('<h3>Sumber pemeriksaan</h3>'+note('Gratis tanpa login. PDF diproses di perangkat ini. Hasil ini tidak menjamin lolos ATS.')+
 row(btn('Baca PDF dari editor','read24()')+mini('Teks editor','renderPage()'))+
 '<label>Atau pilih PDF lain · maks. 10 MB<input type=file accept=".pdf" onchange="if(this.files[0])read24(this.files[0])"></label><p id=status24 role=status>Teks editor · pilih Baca PDF untuk melihat urutan teks sebenarnya.</p>'+
 '<label>Urutan teks · bisa dikoreksi<textarea id=source style="height:260px" maxlength=80000 oninput="this.dataset.mode=\'manual\';document.getElementById(&quot;status24&quot;).textContent=\'Teks percobaan · editor tidak berubah.\';audit()">'+esc([...data.slice(0,3),model.profile.hp,model.profile.link,model.profile.web,...data.slice(3,10)].filter(Boolean).join('\n'))+'</textarea></label>'+
 '<label>Kata kunci dari lowongan (opsional)<input id=keys maxlength=500 placeholder="Excel, arus kas, PPh 23" oninput="audit()"></label>'+
 note('Pisahkan dengan koma. AI opsional memerlukan login dan persetujuan. Periksa teks sebelum dikirim.')+
 row(btn('Ulasan AI',"careerAI('ats')")+btn('Cocokkan dengan AI',"careerAI('match')"))),panel('<h3>Pemeriksaan akhir</h3><div id=result24 style="overflow-wrap:anywhere"></div>'))
}
function pdf24(){
 const m=model,f=[4,6,5,7,8,9].map(n=>data[n])
 const c={...m.profile,template:'T'+idx,photo:m.photo,idn:f,en:f.map((_,k)=>m.english?.[k+1]||''),roleen:m.english?.[0]||'',pref21:m.pref21,seq:[[0,1,2,4,3,5],[0,2,3,1,5,4],[0,3,4,2,1,5]][m.k]}
 if(englishSource28()&&!lang){c.idn=idPreview28(m);c.roleidn=m.profile.id28?.roleidn||''}
 return Uint8Array.from(CVP.pdf(c,lang?'en':'id'),x=>x.charCodeAt(0))
}
async function read24(file){
 const box=$('#source'),status=$('#status24')
 if(box.disabled)return
 box.disabled=true;box.value='';box.dataset.mode=file?'external':'pdf'
 status.textContent='Membaca urutan teks PDF…'
 $('#result24').textContent=''
 let job
 try{
  if(file?.size>10000000)throw Error()
  const lib=await import('./pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
  job=lib.getDocument({data:file?new Uint8Array(await file.arrayBuffer()):pdf24(),isEvalSupported:false})
  const doc=await job.promise, pages=[]
  if(doc.numPages>20)throw Error()
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n),content=await page.getTextContent()
   pages.push(content.items.map(i=>(i.str||'')+(i.hasEOL?'\n':' ')).join('').trim())
  }
  if(!box.isConnected)return
  box.value=pages.join('\n\n').slice(0,80000)
  status.textContent=(file?'PDF pilihan':'PDF editor')+' · '+pages.length+' halaman. '+(pages.some(p=>!p)?'Ada halaman tanpa teks. Coba OCR di Unggah CV. ':'')+(pages.join('\n\n').length>80000?'Hanya 80.000 karakter awal. ':'')+'Periksa apakah kolom dan judul terbaca berurutan.'
  audit()
 }catch(e){status.textContent='PDF gagal dibaca. Gunakan PDF tanpa sandi, maksimal 10 MB dan 20 halaman, atau tempel teks.'}
 finally{box.disabled=false;await job?.destroy()}
}
function private24(v){
 return /\b(?:NIK\b|nomor induk kependudukan|TTL|tanggal lahir|tempat.{0,6}tanggal lahir|date of birth|DOB|lahir di|jalan|jl\.|jln\.|RT\s*\d|RW\s*\d|dusun|blok\s+\w)|(?:\d[ -]?){16}|\b\d+\s+[\w ]+\s(?:street|road|avenue)\b/i.test(v)
}
function edit24(n,key,i=0){
 lang=+englishSource28();manual23=true;tab=n
 window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{
 const field=document.getElementById('input23-'+n+'-'+i+'-'+key)||document.getElementById('step23')
 field?.closest('details')?.setAttribute('open','')
 field?.focus();field?.scrollIntoView({block:'center'})
 }),{once:true})
 go('editor')
}
function audit(){
 const box=$('#source'),v=box.value.trim(),local=!['manual','external'].includes(box.dataset.mode),out=$('#result24')
 if(!v){out.textContent='Belum ada teks untuk diperiksa.';return}
 let html=''
 function check(label,ok,msg,n,key,i=0){
 html+='<div class=item><b>'+(ok?'✓ ':'Periksa · ')+label+'</b><p>'+esc(msg)+'</p>'+(!ok&&local&&n!=null?mini('Buka editor','edit24('+n+',&quot;'+key+'&quot;,'+i+')'):'')+'</div>'
 }
 const edu=/pendidikan|education|universitas|university|politeknik|SMK |SMA /i.test(v),exp=/pengalaman|experience|internship|magang|\bPT\.?\s|freelance/i.test(v)
 const years=[...v.matchAll(/\b((?:19|20)\d\d)\s*[-–—]\s*(?:[a-z]+\s+)?((?:19|20)\d\d|present|sekarang|saat ini)/gi)]
 const structure=v.split(/\n/).filter(x=>x.trim()).length>=5&&v.split(/\s+/).length>=30&&edu&&exp
 check('Struktur',structure,structure?'Bagian pendidikan dan pengalaman terdeteksi.':'Gunakan judul bagian yang jelas. Magang juga bisa dicantumkan.',6,'summary')
 if(local)check('Template',ats21(idx),ats21(idx)?'Kategori ATS Friendly.':(two(idx)?'Dua kolom. ':'Template kreatif. ')+'Cek urutan baca PDF atau pilih template ATS.',7,'')
 const mail=/\S+@\S+\.\w+/.test(v),hp=/(?:^|\s)\+?\d[ ()\d.-]{7,}\d(?:\s|$|\|)/m.test(v.replace(/\b\d{4}\s*[-–—]\s*\d{4}\b/g,''))
 check('Kontak',mail&&hp,[mail?'Email terbaca':'Email belum terbaca',hp?'telepon terbaca':'telepon belum terbaca'].join(', '),0,mail?'hp':'email')
 check('Pengalaman',exp&&years.length,exp?'Pastikan jabatan, perusahaan dan periode berdekatan.':'Tambahkan pengalaman relevan jika ada.',2,'position')
 check('Pendidikan',edu,edu?'Periksa institusi dan program studi.':'Institusi atau judul pendidikan belum terbaca.',1,'school')
 const bad=years.find(m=>+m[1]>+m[2])
 check('Tanggal',years.length&&!bad,bad?'Urutan terbalik pada '+bad[0]:years.length?'Rentang tahun terbaca. Periksa kembali bulan.':'Gunakan periode seperti Jan 2022 – Sekarang.',2,'from')
 const metric=/(?:meningkat|menekan|memangkas|mempercepat|menghemat|menurunkan|mengurangi|reduced|increased|saved|improved|boosted)[^\n]{0,180}(?:\d+[.,]?\d*\s*(?:%|hari|jam|days|hours|juta|miliar)|Rp\s*\d)/i.test(v)
 check('Pencapaian',metric,metric?'Indikasi dampak terukur ditemukan.':'Jika ada, tuliskan tindakan, metode dan hasil nyata.',2,'result')
 function locate(hit,n,key){
  if(hit&&local){
   for(const section of [2,3,4,5,6]){
    for(const [i,r] of model.rows[section].entries()){
     for(const [field,val] of Object.entries(r))if(typeof val==='string'&&val.includes(hit))return [section-1,field,i]
    }
   }
  }
  return [n,key,0]
 }
 const issues=[
 ['Ejaan',/\b(?:aktifitas|analisa|resiko|tanggungjawab|kerjasama|ijin|karir)\b/i,'Periksa ejaan'],
 ['Rupiah',/\bRp(?:\s+\d+|\.\s*\d+|\d+,\d{3}\b)/i,'Contoh format Rp1.000.000'],
 ['Klise',/pekerja keras|cepat belajar|mudah beradaptasi|hardworking|fast learner/i,'Ganti dengan bukti konkret'],
 ['Data pribadi',private24(v)?/[\s\S]/:null,'Hapus NIK, tanggal lahir atau alamat rinci sebelum memakai AI']]
 for(const [label,re,msg] of issues){
 const hit=re&&v.match(re)
 check(label,!hit,hit?msg+(label==='Data pribadi'?'':' · '+hit[0]):'Tidak ada indikasi dalam pola yang diperiksa.',...locate(label==='Data pribadi'?null:hit?.[0],label==='Data pribadi'?0:6,label==='Data pribadi'?'city':'summary'))
 }
 const mixed=/pengalaman|pendidikan|sekarang|mengelola/i.test(v)&&/experience|education|present|managed|designed/i.test(v)
 check('Bahasa',!mixed,mixed?'Periksa konsistensi istilah Indonesia dan Inggris.':'Tidak terdeteksi campuran istilah umum.',2,'note')
 const keys=[...new Set($('#keys').value.toLowerCase().split(',').map(x=>x.trim()).filter(Boolean))]
 if(keys.length){
 const missing=keys.filter(k=>!(' '+v.toLowerCase().replace(/[^\p{L}\d+#]+/gu,' ')+' ').includes(' '+k.replace(/[^\p{L}\d+#]+/gu,' ')+' '))
 check('Kata kunci lowongan',!missing.length,missing.length?'Belum terbaca · '+missing.join(', ')+'. Tambahkan hanya jika dikuasai.':'Semua istilah ditemukan.',3,'skill')
 }
 out.innerHTML=html
}
