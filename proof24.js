function targetWarning6(text){
 const m=String(text).match(/\b(?:melampaui|melebihi|exceed(?:s|ed|ing)?|surpass(?:es|ed|ing)?)\b[^.!?\n%]{0,65}\b(?:targets?|kuota|quota)\b[^.!?\n%]{0,35}?\b(\d{3}(?:[.,]\d+)?)\s*%/i)
 if(!m)return ''
 const n=Number(m[1].replace(',','.'))
 return 'Periksa angka '+m[1]+'%. “Melampaui target sebesar '+m[1]+'%” berarti mencapai '+Number((100+n).toFixed(6))+'% dari target. Jika angka itu adalah realisasi, tulis “mencapai '+m[1]+'% dari target” atau “achieved '+n+'% of the target”. Cocokkan dengan rincian pengalaman.'
}
// Build 027D3. No text leaves the browser until the user chooses AI.
const proofCache24=new WeakMap()
function collectProof24(kind){
 const en=kind.endsWith('_en'),cv=kind.startsWith('cv'),mail=kind.startsWith('email')
 const a=model.application23||{},p=model.profile,fields=[],rows=[],refs=[],warnings=[]
 const style27=writingContext27(cv),entries27=[]
 const hidden=[p.nama,p.hp,p.email,p.city,p.link,p.web,a.org,a.recipient,a.addr,a.homeAddr,a.birth,a.role,a.recipient?.replace(/^(ibu|bapak|pak|bu)\s+/i,''),...(a.docs||[]),...Object.values(model.rows).flat().flatMap(r=>[r.school,r.company,r.project,r.issuer,r.city]),'Google Sheets','Google Workspace','Microsoft Excel','Accurate Online','Coretax','e-Faktur','Ortax','PPh','PPN','SAP']
 const names=hidden.filter(x=>typeof x==='string'&&x.trim().length>1).sort((a,b)=>b.length-a.length).map(x=>x.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
 const locked=new RegExp('(?<![\\p{L}\\d])(?:'+names.join('|')+')(?![\\p{L}\\d])','giu')
 function mask(s){
  const hide=x=>'■'.repeat(x.length)
  if(/^(?:location|phone|education|name|address|residence|place and date of birth|tempat, tanggal lahir)\s*:/i.test(s.trim())||/\b(?:Jl\.|Jln\.|RT\s*\d|RW\s*\d|KTP\s*[:#])/i.test(s)||/^(?:subjek|subject|lampiran|perihal|nama|alamat|domisili|telepon|email|pendidikan|tempat|yth\.|dear |kepada|attachments?|enclosures?)\s*[:., ]|^\d+[.)]\s|\b(?:nik|ttl|tanggal lahir|jalan|jl\.|dob)\b/i.test(s.trim()))return hide(s)
  return s.replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,hide).replace(locked,hide).replace(/\b[A-Z]{2,}\b|\b(?:Rp|IDR|USD)\s*[\d.,]+|\d+(?:[.,]\d+)*%?|[%$€£]/g,hide)
 }
 function add(label,code,text,set,original='',stale=false,entry='0-0/Umum'){
  if(typeof text!=='string'||!text.trim())return
  const f={text,set,label,index:fields.length};fields.push(f)
  const lines=[...text.matchAll(/[^\r\n]+/g)].filter(m=>m[0].trim())
  const source=String(original||'').split(/\r?\n/).filter(s=>s.trim())
  const paired=!stale&&source.length===lines.length
  if(en&&(original||stale)&&!paired)warnings.push(label+(stale?' · Sumber berubah.':' · Jumlah baris berbeda.')+' Periksa kesesuaian makna secara manual.')
  for(const [j,m] of lines.entries()){
   const s=mask(m[0])
   if(!/\p{L}/u.test(s))continue
   const ref=paired?mask(source[j].trim()):''
   const row=[code,s]
   if(/\p{L}/u.test(ref)&&ref!==s)row.push(ref)
   rows.push(row);entries27.push(entry);refs.push({f,offset:m.index})
  }
 }
 if(cv){
  titles18.forEach((title,i)=>{
   const label=en?title:['Jabatan','Profil singkat','Pendidikan','Pengalaman','Keahlian','Organisasi & proyek','Sertifikasi'][i]
   if(en&&legacy18(i)){
    warnings.push(label+' · Teks lama diperiksa tanpa pembanding. Periksa kembali makna dan periode.')
    return add(label,[3,5].includes(i)?10:i,model.english[i],x=>setEn(i,x))
   }
   if(en&&!model.fields18?.[i])return
   for(const {r,n,k,text,changed} of cells18(i)){
    let code=i
    if(i===3||i===5){
     if(k==='note')code=r.current?(i===3?7:9):r.to?i:10
     else code=k==='result'?11:k==='position'?12:13
    }
    add(label+(i>1?' · '+(n+1):''),code,en?text:r[k],v=>{
     if(en){
      const src=changed?r.en18?.[k]?.src:String(r[k]||'').trim()
      r.en18??={};r.en18[k]={manual:true,text:v,src}
     }
     else{
      if(model.fields18?.[i]&&text?.trim()&&!field18(r,k).unresolved?.length&&!r.en18?.[k]?.manual){
       r.en18??={};r.en18[k]={manual:true,text,src:String(r[k]||'').trim()}
      }
      r[k]=v
     }
    },en?r[k]:'',changed,entry27(i,n,r))
   }
  })
 }else{
  const text=mail?read18(true,en):model[kind]||''
  if(a.recipient&&!text.toLowerCase().includes(a.recipient.replace(/^(ibu|bapak|pak|bu)\s+/i,'').toLowerCase()))warnings.push('Periksa penerima surat atau email.')
  if(a.org&&!text.toLowerCase().includes(a.org.toLowerCase()))warnings.push('Periksa nama perusahaan.')
  if(a.role&&!text.toLowerCase().includes(a.role.toLowerCase()))warnings.push('Periksa posisi yang dilamar.')
  if(en&&/\b(?:Dear (?:Ibu|Bapak)|an? Accounting (?:&|and) Tax Staff|Sir\/Madam)\b/i.test(text))warnings.push('Tinjau sapaan dan jabatan dalam bahasa Inggris. Draf lama dapat diterjemahkan kembali dari versi Indonesia.')
  if(!en&&/\d+\s+(?:January|February|March|May|June|July|August|October|December)\s+\d{4}/i.test(text))warnings.push('Periksa nama bulan dalam bahasa Indonesia.')
  const n=text.match(/(?:lampiran|attachments?|enclosures?)\s*:\s*(\d+)/i)
  if(n&&a.docs&&+n[1]!==a.docs.length)warnings.push('Jumlah lampiran berbeda dengan checklist.')
  const reference=en?(mail?read18(true,false):model.letter_id||''):''
  add(mail?'Badan email':'Surat lamaran',8,text,v=>{
   model[kind]=v;model.writing18??={};model.writing18[kind]=v
   if(owner18===model&&isMail===mail&&!!english15===en){letter=v;if($('#letterText'))$('#letterText').value=v}
  },reference)
  if(reference&&JSON.stringify(rows).length>8000&&rows.some(r=>r.length===3)){
   for(const row of rows)row.length=2
   warnings.push('Dokumen panjang. Pemeriksaan berjalan tanpa pembanding Indonesia.')
  }
 }
 for(const {text,label} of fields){
  if(/\b\d+(?:[.,]\d+)?%\s+(?:per (?:shift|day|sif|hari)|setiap sif)/i.test(text))warnings.push(label+' · Persentase per periode belum menjelaskan acuannya. Jika sesuai fakta, tambahkan “dari target produksi” atau “of the production target”.')
  if(/\b(?:hingga|sampai)\s+\d+(?:[.,]\d+)?%/i.test(text)||/\b(?:reduc\w*|decreas\w*|lower\w*)\b[^.!?]{0,55}\bto \d+(?:[.,]\d+)?%/i.test(text))warnings.push(label+' · Pastikan arti persentase. “Menjadi” (to) menyatakan hasil akhir, “sebesar” (by) menyatakan perubahan, dan “hingga sebesar” (by up to) menyatakan batas perubahan.')
  if(/\b([\p{L}]{3,})[ \t]+\1\b/iu.test(text))warnings.push(label+' · Periksa kemungkinan kata berulang.')
  if(/[ \t]{3,}|[,;]{2,}|\uFFFD/.test(text))warnings.push(label+' · Periksa spasi, tanda baca berulang atau karakter rusak.')
  if(en&&/\b\d{1,2},\d{1,2}%/.test(text)||!en&&/\b\d{1,2}\.\d{1,2}%/.test(text))warnings.push(label+' · Periksa tanda desimal pada persentase sesuai bahasa dokumen.')
  const warning=targetWarning6(text)
  if(warning)warnings.push(label+' · '+warning)
  if(/\b([a-z]{4,})\b[^().,!?\n]{0,35}\(\1\)/i.test(text))warnings.push(label+' · Ada istilah yang berulang dalam kurung. Pertahankan padanan teknis bila diperlukan.')
  if(en&&/,\s*(?:achieve|lower|reduce)\s+(?:an?|the|machine|reject)\b/i.test(text))warnings.push(label+' · Jika bagian setelah koma menunjukkan hasil, gunakan achieving, lowering atau reducing.')
  if(en&&/accelerated (?:mold )?changeover time/i.test(text))warnings.push(label+' · Jika durasi berkurang, gunakan “reduced changeover time”.')

  if(/\d%\s*%/.test(text))warnings.push(label+' · Ada tanda persen ganda. Cocokkan angka dengan sumber.')
  if(/(?<!\b(?:rp\.?|idr|usd|\$)\s*)\b\d+(?:[.,]\d+)?\s+(?:miliar|milyar|billion|juta|million)\b(?!\s*(?:rp|idr|usd|rupiah|dollars?))/i.test(text)&&/transaksi|transactions?|revenue|omzet|sales|anggaran|budget/i.test(text))warnings.push(label+' · Periksa satuan atau mata uang nominal transaksi.')
  if(/\b(?:pekerja keras|sangat berdedikasi|siap bekerja di bawah tekanan|results[- ]driven|highly motivated|go[- ]getter|proven track record)\b/i.test(text))warnings.push(label+' · Pertimbangkan mengganti klaim umum dengan contoh tindakan atau hasil yang dapat dibuktikan.')
  if(en&&/\b(?:berpengalaman|laporan keuangan|tutup buku|perpajakan|menengah|rekonsiliasi|dengan|sebagai)\b/i.test(text))warnings.push(label+' · Periksa kemungkinan teks Indonesia yang belum diterjemahkan.')
 }
 if(cv)for(const [i,r] of model.rows[3].entries()){
  const topics=[/changeover|pergantian cetakan/i,/downtime|waktu henti/i,/tingkat reject|reject rate|defect rate/i,/audit 5R|5R audit/i,/tutup buku|month.end clos/i,/spt masa|pelaporan pajak|tax (?:return|filing)/i]
  const similar=(a,b)=>{
   const x=terms27(a),y=terms27(b),common=[...x].filter(w=>y.has(w)).length
   return common>=3&&common>=Math.min(x.size,y.size)*0.7
  }
  const duplicate=(r.note||'').split(/\n|[.!?]\s+/).some(x=>(r.result||'').split(/\n|[.!?]\s+/).some(y=>similar(x,y)))
  if(duplicate||topics.some(re=>re.test(r.note)&&re.test(r.result)))warnings.push('Pengalaman '+(i+1)+' · Tanggung jawab dan pencapaian membahas topik serupa. Periksa apakah ada pengulangan.')
 }
 if(en&&cv){
  // Keep the existing input budget. Remove reference text first, never truncate the CV.
  if(JSON.stringify(rows).length>20000&&rows.some(r=>r.length===3)){
   for(const row of rows)row.length=2
   warnings.push('CV panjang. Pemeriksaan bahasa Inggris berjalan tanpa pembanding Indonesia.')
  }
  for(const [i,[,line,id]] of rows.entries()){
   const label=refs[i].f.label
   if(id&&/\bmahasiswa\s+(?:tingkat|tahun|semester)\s+akhir\b/i.test(id)&&!/\b(final[\s\u2010-\u2014-]+(?:year|semester)|senior|last (?:year|semester))\b/i.test(line))
    warnings.push(label+' · Pastikan status mahasiswa tingkat akhir tetap disebutkan.')
   if(id&&/\bthesis defen[cs]e\b/i.test(line)&&!/\b(skripsi|tesis|thesis|disertasi|tugas akhir)\b/i.test(id))
    warnings.push(label+' · Periksa istilah “thesis defense”. Apakah sumber menyebut sidang skripsi atau tesis?')
  }
 }
 return {fields,rows,refs,style27,entries27,warnings:[...new Set(warnings)],key:JSON.stringify(['027D7',kind,style27,entries27,fields.map(f=>f.text),rows,warnings,cv?null:[a.org,a.role,a.recipient,a.docs,a.addr,a.birth,a.homeAddr]])}
}
async function fingerprint24(key){
 try{
  if(!auth||!client)return ''
  const uid=(await client.getSession()).data.session.user.id
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([uid,key])))
  return 'cvp-proof27d3-'+Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
 }catch{return ''}
}
async function proof24(kind,next){
 const draft=model,route=location.hash,mail=kind.startsWith('email'),cv=kind.startsWith('cv'),en=kind.endsWith('_en')
 const context='proof24_'+kind
 const cache=proofCache24.get(model)||new Map()
 proofCache24.set(model,cache)
 let src=collectProof24(kind)
 let repaired=false
 for(const field of src.fields){
  const fixed=field.text.replace(/(\d)%(?:[ \t]*%)+/g,'$1%')
  if(fixed!==field.text){field.set(fixed);repaired=true}
 }
 if(repaired){sync();renderPage();src=collectProof24(kind)}
 const text=JSON.stringify(src.rows)
 const paired=src.rows.some(r=>r[2])
 const previewRows=src.rows.map(([,line,id])=>id?'ID · '+id+'\nEN · '+line:line).join('\n')
 const guidance=(repaired?'Tanda persen ganda setelah angka telah dirapikan tanpa kredit. ':'')+languageNote27(src.style27,cv?src.entries27:[])+(paired?'AI membandingkan baris Inggris dengan teks Indonesia yang tersedia. Periksa saran makna satu per satu. ':'')
 if(cache.get(kind)===src.key)return next()
 let expected=src.key,changes=[],cost=0,quote,done=false
 const current=()=>model===draft&&route===location.hash&&collectProof24(kind).key===expected
 function remember(key){
  cache.set(kind,key)
  fingerprint24(key).then(id=>{try{if(id)localStorage.setItem(id,'1')}catch{}})
 }
 const saved=cache.get(kind)
 const id=await fingerprint24(expected)
 if(!current()||inFlight)return
 let checked=false
 try{checked=id&&localStorage.getItem(id)==='1'}catch{}
 if(checked){cache.set(kind,expected);return next()}
 const title=(cv?'CV':mail?'Email':'Surat lamaran')+' · '+(en?'English':'Bahasa Indonesia')
 const end=mail?'Salin badan email':'Lanjut Unduh PDF'
 function proceed(){
  if(done)return
  if(!current())return show('Dokumen berubah',note('Buka kembali dokumen terbaru.'))
  if(cache.get(kind)?.key===expected)remember(expected)
  done=true;d.close();next()
 }
 const skip=()=>btn(mail?'Lewati & Langsung Salin':'Lewati & Langsung Unduh','finishProof24()','')
 window.finishProof24=proceed
 show(mail?'Periksa sebelum menyalin?':'Periksa sebelum mengunduh?',
 '<div style="overflow-wrap:anywhere"><b>'+title+'</b><p>'+guidance+'AI memeriksa ejaan, tata bahasa, konsistensi dan gaya profesional. Anda memilih koreksi yang diterapkan.</p>'+
 src.warnings.map(note).join('')+
 '<div id=quote24 role=status>Memeriksa saldo…</div><details><summary>Tinjau teks untuk AI</summary><p style="white-space:pre-wrap">'+esc(previewRows)+'</p></details>'+
 '<p>Dengan memilih Periksa, Anda menyetujui pengiriman teks di atas ke penyedia yang tertera. Jenis bagian dan status periode dapat disertakan. Tanda ■ menyamarkan data. Periksa kembali data pribadi. Hasil valid tanpa temuan tetap dikenai tarif.</p>'+row('<span id=check24></span>'+skip())+'</div>')
 const status=$('#quote24'),button=$('#check24')
 if(!auth||!cfg.ai){status.textContent='AI memerlukan akun aktif. Anda tetap bisa melanjutkan.';return}
 if(!src.rows.length||src.rows.length>450||text.length>(cv?20000:8000)){status.textContent='Teks kosong atau melampaui batas pemeriksaan. Silakan lanjut tanpa AI.';return}
 if(saved?.key!==expected)api('/selection',{action:'ats',context}).then(q=>{
  if(!status.isConnected||done)return
  if((paired&&!cv&&!q.pairedDocs27)||(q.context27!==true&&(paired||src.rows.some(r=>r[0]>8)))){status.textContent='Perbarui Worker ke 027D3 untuk pemeriksaan ini. Anda tetap bisa melanjutkan.';return}
  if(q.proof24&&!q.labels?.length){status.textContent='Tidak ada model tersedia. Periksa urutan fitur, kunci dan kuota di Manajemen AI.';return}
  if(!q.proof24||!(q.unlimited?q.cost===0:Number.isInteger(q.cost)&&q.cost>=1&&q.cost<=250))throw Error()
  const price=q.cost
  quote=q
  status.textContent=(q.unlimited?'Saldo admin ∞':'Saldo '+q.balance+' kredit')+' · '+q.labels.join(' → ')
  if(!q.unlimited&&q.balance<price){status.textContent+=' · Kredit tidak cukup.';return}
  button.innerHTML=btn('Periksa dengan AI · '+(q.unlimited?'Admin':price+' kredit'),'runProof24()')
 }).catch(()=>status.textContent='Pemeriksaan belum tersedia. Silakan lanjut tanpa AI.')
 window.runProof24=async()=>{
  if(done||!quote||inFlight||!status.isConnected)return
  if(!current())return show('Dokumen berubah',note('Buka kembali dokumen terbaru.'))
  const req={id:crypto.randomUUID(),action:'ats',context,text,style27:src.style27,...(cv?{entries27:src.entries27}:{}),consent:true,cost:quote.cost,approved:quote.labels}
  inFlight=req
  show('Memeriksa bahasa',note(title+' · Mohon tunggu. Dokumen belum diubah.')+'<div id=waiting24></div>')
  const waiting=$('#waiting24')
  try{
   const res=await api('/ai',req)
   if(!current()){
    if(waiting.isConnected&&d.open)show('Dokumen berubah',note('Hasil tidak diterapkan.'))
    return
   }
   cost=res.cost
   changes=JSON.parse(res.text).map(x=>{
    const ref=src.refs[x.i],start=ref.offset+x.start,end=ref.offset+x.end
    if(ref.f.text.slice(start,end)!==x.before||x.before.includes('■'))throw Error()
    return {...x,f:ref.f,start,end,source:src.rows[x.i][2]}
   })
   if(!waiting.isConnected||!d.open){
    cache.set(kind,{key:expected,changes,cost})
    return
   }
   review()
  }catch(e){
   const code=e.message
   const detail=({FORMAT:'AI tidak mengirim koreksi yang dapat dicocokkan dengan aman.',TRUNCATED:'Jawaban AI terpotong.',RATE:'Batas permintaan penyedia tercapai.',LIMIT:'Kuota model atau anggaran harian tercapai.',KEY:'Penyedia menolak kunci atau akses API.',MODEL:'Model tidak tersedia.',NETWORK:'Koneksi Worker ke penyedia gagal atau melewati batas waktu.',PROVIDER:'Penyedia tidak memberi hasil.',UPSTREAM:'Penyedia mengalami gangguan.',HTTP_400:'Model menolak format permintaan.',HTTP_422:'Model menolak parameter pemeriksaan.'})[code]||(/^HTTP_\d{3}$/.test(code)?'Kesalahan layanan penyedia.':'')
   const msg=detail?detail+' ('+code+') '+(quote.unlimited?'Saldo admin tidak dipotong.':'Kredit dikembalikan.'):({'402':'Saldo tidak cukup.','409':'Tarif atau status berubah. Buka kembali pemeriksaan.','422':'Permintaan ditolak. Periksa isi atau pengaturan model.','503':'Tidak ada model aktif untuk pemeriksaan ini.'})[code]||'Koneksi terputus atau hasil tidak dapat dibaca. Periksa saldo dan riwayat.'
   if(waiting.isConnected&&d.open)show('Pemeriksaan tertunda',note(esc(msg))+skip())
  }finally{if(inFlight===req)inFlight=null}
 }
 const bulk=x=>x.category==='Ejaan'&&
   /^\p{L}+$/u.test(x.before)&&/^\p{L}+$/u.test(x.after)
 function review(){
  cache.set(kind,{key:expected,changes,cost})
  const pending=changes.filter(x=>!x.state)
  const individual=pending.some(x=>!bulk(x))
  const card=x=>{
   const i=changes.indexOf(x)
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(x.category)+' · '+esc(x.f.label)+'</b>'+(x.source?'<p><small>Sumber Indonesia · '+esc(x.source)+'</small></p>':'')+'<p><del>'+esc(x.before)+'</del> → <strong>'+esc(x.after)+'</strong></p><p>'+esc(x.reason)+'</p>'+row(btn('Terapkan','decide24('+i+',true)')+mini('Abaikan','decide24('+i+',false)'))+'</div>'
  }
  show('Hasil pemeriksaan',note(title+' · '+cost+' kredit · '+(changes.length?pending.length+' saran tersisa':'AI tidak menemukan koreksi pada teks yang diperiksa.'))+
   collectProof24(kind).warnings.map(note).join('')+(individual?note('Tinjau saran satu per satu. Hanya koreksi ejaan satu kata yang dapat diterapkan sekaligus.'):'')+pending.map(card).join('')+row((pending.some(bulk)?btn(individual?'Terapkan semua ejaan':'Terapkan Semua','decide24(-1,true)'):'')+btn(end,'finishProof24()','')))
 }
 window.decide24=(i,apply)=>{
  if(done||!current())return show('Dokumen berubah',note('Koreksi tidak diterapkan.'))
  const chosen=changes.filter((x,j)=>!x.state&&(i===-1?bulk(x):i===j))
  if(apply){
   const edits=new Map()
   for(const f of new Set(chosen.map(x=>x.f))){
    let value=f.text
    for(const x of changes.filter(x=>x.f===f&&(x.state==='yes'||chosen.includes(x))).sort((a,b)=>b.start-a.start))value=value.slice(0,x.start)+x.after+value.slice(x.end)
    if(mail&&mailBody27(value)!==value)return alert('Subjek harus tetap terpisah dari badan email.')
    if(!cv&&!mail&&(value.length>5000||CVP.letterPages(value).length>1))return alert('Surat melebihi satu halaman. Pilih koreksi lain.')
    edits.set(f,value)
   }
   for(const [f,value] of edits)f.set(value)
   sync();renderPage()
   expected=collectProof24(kind).key
  }
  chosen.forEach(x=>x.state=apply?'yes':'no')
  review()
 }
 if(saved?.key===expected){
  // Rebind setters to the active rows while keeping offsets in the original text.
  for(const x of saved.changes)x.f.set=src.fields[x.f.index].set
  changes=saved.changes;cost=saved.cost
  review()
 }
}
