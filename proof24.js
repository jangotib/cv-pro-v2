// Build 024A. No text leaves the browser until the user chooses AI.
const proofCache24=new WeakMap()
function collectProof24(kind){
 const en=kind.endsWith('_en'),cv=kind.startsWith('cv'),mail=kind.startsWith('email')
 const a=model.application23||{},p=model.profile,fields=[],rows=[],refs=[],warnings=[]
 const hidden=[p.nama,p.hp,p.email,p.city,p.link,p.web,a.org,a.recipient,a.addr,a.homeAddr,a.birth,a.role,a.subjectLine,...(a.docs||[]),...Object.values(model.rows).flat().flatMap(r=>[r.school,r.company,r.project,r.issuer,r.city]),'Google Sheets','Google Workspace','Microsoft Excel','Accurate Online','Coretax','e-Faktur','Ortax','PPh','PPN','SAP']
 const names=hidden.filter(x=>typeof x==='string'&&x.trim().length>1).sort((a,b)=>b.length-a.length).map(x=>x.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
 const locked=new RegExp('(?<![\\p{L}\\d])(?:'+names.join('|')+')(?![\\p{L}\\d])','giu')
 function mask(s){
  const hide=x=>'■'.repeat(x.length)
  if(/\b(?:Jl\.|Jln\.|RT\s*\d|RW\s*\d|KTP\s*[:#])/i.test(s)||/^(?:subjek|subject|lampiran|perihal|nama|alamat|domisili|telepon|email|pendidikan|tempat|yth\.|dear |kepada|attachments?|enclosures?)\s*[:., ]|^\d+[.)]\s|\b(?:nik|ttl|tanggal lahir|jalan|jl\.|dob)\b/i.test(s.trim()))return hide(s)
  return s.replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,hide).replace(locked,hide).replace(/\b[A-Z]{2,}\b|\b(?:Rp|IDR|USD)\s*[\d.,]+|\d+(?:[.,]\d+)*%?|[%$€£]/g,hide)
 }
 function add(label,code,text,set){
  if(typeof text!=='string'||!text.trim())return
  const f={text,set,label};fields.push(f)
  for(const m of text.matchAll(/[^\r\n]+/g)){
   const s=mask(m[0])
   if(!/\p{L}/u.test(s))continue
   rows.push([code,s]);refs.push({f,offset:m.index})
  }
 }
 if(cv){
  titles18.forEach((title,i)=>{
   const label=en?title:['Jabatan','Profil singkat','Pendidikan','Pengalaman','Keahlian','Organisasi & proyek','Sertifikasi'][i]
   if(en&&legacy18(i))return add(label,i,model.english[i],x=>setEn(i,x))
   if(en&&!model.fields18?.[i])return
   for(const {r,n,k,text} of cells18(i)){
    add(label+(i>1?' · '+(n+1):''),i===3&&r.current?7:i,en?text:r[k],v=>{
     if(en){r.en18??={};r.en18[k]={manual:true,text:v,src:String(r[k]||'').trim()}}
     else{
      if(model.fields18?.[i]&&text?.trim()&&!field18(r,k).unresolved?.length&&!r.en18?.[k]?.manual){
       r.en18??={};r.en18[k]={manual:true,text,src:String(r[k]||'').trim()}
      }
      r[k]=v
     }
    })
   }
  })
 }else{
  const text=mail?read18(true,en):model[kind]||''
  if(a.recipient&&!text.toLowerCase().includes(a.recipient.toLowerCase()))warnings.push('Periksa penerima surat atau email.')
  if(a.org&&!text.toLowerCase().includes(a.org.toLowerCase()))warnings.push('Periksa nama perusahaan.')
  if(a.role&&!text.toLowerCase().includes(a.role.toLowerCase()))warnings.push('Periksa posisi yang dilamar.')
  if(mail&&!text.split('\n')[0].toLowerCase().includes((a.subjectLine||a.role||'').toLowerCase()))warnings.push('Periksa subjek email.')
  const n=text.match(/(?:lampiran|attachments?|enclosures?)\s*:\s*(\d+)/i)
  if(n&&a.docs&&+n[1]!==a.docs.length)warnings.push('Jumlah lampiran berbeda dengan checklist.')
  add(mail?'Email':'Surat lamaran',8,text,v=>{
   model[kind]=v;model.writing18??={};model.writing18[kind]=v
   if(owner18===model&&isMail===mail&&!!english15===en){letter=v;if($('#letterText'))$('#letterText').value=v}
  })
 }
 return {fields,rows,refs,warnings,key:JSON.stringify([kind,fields.map(f=>f.text),rows,cv?null:a])}
}
async function fingerprint24(key){
 try{
  if(!auth||!client)return ''
  const uid=(await client.getSession()).data.session.user.id
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([uid,key])))
  return 'cvp-proof24-'+Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
 }catch{return ''}
}
async function proof24(kind,next){
 const draft=model,route=location.hash,mail=kind.startsWith('email'),cv=kind.startsWith('cv'),en=kind.endsWith('_en')
 const context='proof24_'+kind
 const cache=proofCache24.get(model)||new Map()
 proofCache24.set(model,cache)
 const src=collectProof24(kind),text=JSON.stringify(src.rows)
 if(cache.get(kind)===src.key)return next()
 let expected=src.key,changes=[],cost=0,quote,done=false
 const current=()=>model===draft&&route===location.hash&&collectProof24(kind).key===expected
 function remember(key){
  cache.set(kind,key)
  fingerprint24(key).then(id=>{try{if(id)localStorage.setItem(id,'1')}catch{}})
 }
 const id=await fingerprint24(expected)
 if(!current()||inFlight)return
 let checked=false
 try{checked=id&&localStorage.getItem(id)==='1'}catch{}
 if(checked){cache.set(kind,expected);return next()}
 const title=(cv?'CV':mail?'Email':'Surat lamaran')+' · '+(en?'English':'Bahasa Indonesia')
 const end=mail?'Salin Email':'Lanjut Unduh PDF'
 function proceed(){
  if(done)return
  if(!current())return show('Dokumen berubah',note('Buka kembali dokumen terbaru.'))
  done=true;d.close();next()
 }
 const skip=()=>btn(mail?'Lewati & Langsung Salin':'Lewati & Langsung Unduh','finishProof24()','')
 window.finishProof24=proceed
 show(mail?'Periksa sebelum menyalin?':'Periksa sebelum mengunduh?',
 '<div style="overflow-wrap:anywhere"><b>'+title+'</b><p>AI memeriksa ejaan, tata bahasa, konsistensi dan gaya profesional. Anda memilih koreksi yang diterapkan.</p>'+
 src.warnings.map(note).join('')+
 '<div id=quote24 role=status>Memeriksa saldo…</div><details><summary>Tinjau teks untuk AI</summary><p style="white-space:pre-wrap">'+esc(src.rows.map(r=>r[1]).join('\n'))+'</p></details>'+
 '<p>Dengan memilih Periksa, Anda menyetujui pengiriman teks di atas ke penyedia yang tertera. Data bertanda ■ dan baris identitas dikecualikan. Periksa kembali data pribadi. Hasil valid tanpa temuan tetap dikenai tarif.</p>'+row('<span id=check24></span>'+skip())+'</div>')
 const status=$('#quote24'),button=$('#check24')
 if(!auth||!cfg.ai){status.textContent='AI memerlukan akun aktif. Anda tetap bisa melanjutkan.';return}
 if(!src.rows.length||src.rows.length>450||text.length>(cv?20000:8000)){status.textContent='Teks kosong atau melampaui batas pemeriksaan. Silakan lanjut tanpa AI.';return}
 api('/selection',{action:'ats',context}).then(q=>{
  if(!status.isConnected||done)return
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
  const req={id:crypto.randomUUID(),action:'ats',context,text,consent:true,cost:quote.cost,approved:quote.labels}
  inFlight=req
  show('Memeriksa bahasa',note(title+' · Mohon tunggu. Dokumen belum diubah.')+'<div id=waiting24></div>')
  const waiting=$('#waiting24')
  try{
   const res=await api('/ai',req)
   if(!waiting.isConnected||!d.open){if(current())remember(expected);return}
   if(!current())return show('Dokumen berubah',note('Hasil tidak diterapkan.'))
   cost=res.cost
   changes=JSON.parse(res.text).map(x=>{
    const ref=src.refs[x.i],start=ref.offset+x.start,end=ref.offset+x.end
    if(ref.f.text.slice(start,end)!==x.before||x.before.includes('■'))throw Error()
    return {...x,f:ref.f,start,end}
   })
   remember(expected)
   review()
  }catch(e){
   const code=e.message
   const detail=({FORMAT:'AI tidak mengirim koreksi yang dapat dicocokkan dengan aman.',TRUNCATED:'Jawaban AI terpotong.',RATE:'Batas permintaan penyedia tercapai.',LIMIT:'Kuota model atau anggaran harian tercapai.',KEY:'Penyedia menolak kunci atau akses API.',MODEL:'Model tidak tersedia.',NETWORK:'Koneksi Worker ke penyedia gagal atau melewati batas waktu.',PROVIDER:'Penyedia tidak memberi hasil.',UPSTREAM:'Penyedia mengalami gangguan.',HTTP_400:'Model menolak format permintaan.',HTTP_422:'Model menolak parameter pemeriksaan.'})[code]||(/^HTTP_\d{3}$/.test(code)?'Kesalahan layanan penyedia.':'')
   const msg=detail?detail+' ('+code+') '+(quote.unlimited?'Saldo admin tidak dipotong.':'Kredit dikembalikan.'):({'402':'Saldo tidak cukup.','409':'Tarif atau status berubah. Buka kembali pemeriksaan.','422':'Permintaan ditolak. Periksa isi atau pengaturan model.','503':'Tidak ada model aktif untuk pemeriksaan ini.'})[code]||'Koneksi terputus atau hasil tidak dapat dibaca. Periksa saldo dan riwayat.'
   if(waiting.isConnected&&d.open)show('Pemeriksaan tertunda',note(esc(msg))+skip())
  }finally{if(inFlight===req)inFlight=null}
 }
 function review(){
  const pending=changes.filter(x=>!x.state)
  const card=x=>{
   const i=changes.indexOf(x)
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(x.category)+' · '+esc(x.f.label)+'</b><p><del>'+esc(x.before)+'</del> → <strong>'+esc(x.after)+'</strong></p><p>'+esc(x.reason)+'</p>'+row(btn('Terapkan','decide24('+i+',true)')+mini('Abaikan','decide24('+i+',false)'))+'</div>'
  }
  show('Hasil pemeriksaan',note(title+' · '+cost+' kredit · '+(changes.length?pending.length+' saran tersisa':'AI tidak menemukan koreksi pada teks yang diperiksa.'))+
   src.warnings.map(note).join('')+pending.map(card).join('')+row((pending.length?btn('Terapkan Semua','decide24(-1,true)'):'')+btn(end,'finishProof24()','')))
 }
 window.decide24=(i,apply)=>{
  if(done||!current())return show('Dokumen berubah',note('Koreksi tidak diterapkan.'))
  const chosen=changes.filter((x,j)=>!x.state&&(i===-1||i===j))
  if(apply){
   const edits=new Map()
   for(const f of new Set(chosen.map(x=>x.f))){
    let value=f.text
    for(const x of changes.filter(x=>x.f===f&&(x.state==='yes'||chosen.includes(x))).sort((a,b)=>b.start-a.start))value=value.slice(0,x.start)+x.after+value.slice(x.end)
    if(!cv&&!mail&&(value.length>5000||CVP.letterPages(value).length>1))return alert('Surat melebihi satu halaman. Pilih koreksi lain.')
    edits.set(f,value)
   }
   for(const [f,value] of edits)f.set(value)
   sync();renderPage()
   expected=collectProof24(kind).key;remember(expected)
  }
  chosen.forEach(x=>x.state=apply?'yes':'no')
  review()
 }
}
