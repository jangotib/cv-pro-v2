let direct20B=null
function importer(){return (importC2?note('Bahasa CV yang dipilih · '+(importC2==='en'?'English':'Indonesia')):'')+split(panel('<h3>Impor CV</h3><input type=file id=uploadCV accept=".pdf,.docx,.jpg,.jpeg,.png" onchange="extractCV(this.files[0])"><p id=msg>PDF, DOCX, JPG atau PNG hingga 5 MB. Untuk hasil pindai gunakan OCR lokal.</p><button class="btn" id=scan onclick="scanCV()">Baca dengan OCR · Gratis</button>'+resumeTools()),panel('<details open id=source20><summary>Tempel atau koreksi sumber CV</summary><label>Teks sumber<textarea style="min-height:88px" id=raw oninput="inspectImport()"></textarea></label></details><div id=importReview aria-live=polite></div>'+row(btn('Isi editor dari teks · Gratis','applyText()')+btn('Kenali bagian dengan AI · cek tarif','prepareImportAI()','')+btn('Perbaiki manual',"document.getElementById('source20').open=true;document.getElementById('raw').focus()",''))+note('Periksa nama, tanggal, dan pembagian entri di editor. Format dua kolom dapat terbaca tidak berurutan.')))}
async function extractCV(file){
 if(!file)return
 direct20B=null
 $('#uploadCV').origin24=null
 const msg=$('#msg'),raw=$('#raw')
 $('#uploadCV').validPDF=null;$('#uploadCV').photoCV=null;$('#resumeStatus').textContent=''
 $('#scan').disabled=false
 if(/\.(jpe?g|png)$/i.test(file.name)){
  const picker=$('#uploadCV'),scan=$('#scan')
  raw.value='';inspectImport();picker.disabled=scan.disabled=true
  msg.textContent='Menyiapkan gambar…'
  let image
  try{
   if(file.size>5000000)throw Error()
   image=await createImageBitmap(file,{imageOrientation:'from-image'})
   const c=document.createElement('canvas'),scale=Math.min(1,2600/Math.max(image.width,image.height))
   c.width=Math.round(image.width*scale);c.height=Math.round(image.height*scale)
   const ctx=c.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
   ctx.drawImage(image,0,0,c.width,c.height)
   const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',0.93))
   if(!blob||blob.size>5000000||blob.type!=='image/jpeg')throw Error()
   picker.photoCV={file,blob}
   msg.textContent='Gambar siap. Klik “Pilih sumber untuk AI” agar tata letak terbaca langsung, atau coba OCR gratis.'
  }catch{msg.textContent='Tidak dapat menyiapkan gambar. Gunakan JPG atau PNG yang jelas hingga 5 MB.'}
  finally{image?.close();picker.disabled=scan.disabled=false}
  return
 }
 const picker=$('#uploadCV'),scanner=$('#scan')
 picker.disabled=scanner.disabled=true
 msg.textContent='Membaca…';raw.value='';inspectImport()
 try{
 if(file.size>5000000)throw Error()
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(/\.docx$/i.test(file.name)){
 let size=0,files=0
 const z=unpack(bytes,{filter:e=>{
  size+=e.originalSize
  if(++files>1200||size>25000000||e.name==='word/document.xml'&&e.originalSize>5000000)throw Error()
  return e.name==='word/document.xml'
 }})
 if(!z['word/document.xml'])throw Error()
 try{
  await import('./mammoth.browser.min.js')
  const result=await window.mammoth.extractRawText({arrayBuffer:bytes.buffer})
  raw.value=result.value.replace(/\t+/g,' ').replace(/\n{2,}/g,'\n').trim()
  if(!raw.value)throw Error()
 }catch{
  // Compatibility for incomplete DOCX archives or a missing local library.
  const xml=new DOMParser().parseFromString(new TextDecoder().decode(z['word/document.xml']),'application/xml')
  raw.value=[...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.querySelectorAll('*')].map(t=>t.localName==='t'?t.textContent:t.localName==='tab'?' ':t.localName==='br'?'\n':'').join('')).join('\n')
 }
 }else{
 const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const pdf=await lib.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true}).promise
 try{if(pdf.numPages>20)throw Error()
 picker.validPDF=file
 picker.links24={}
 const pages=[];for(let i=1;i<=pdf.numPages;i++){
 const {items}=await (await pdf.getPage(i)).getTextContent()
 if(i===1)try{picker.links24=await headerLinks24(await pdf.getPage(1),items)}catch{}
 pages.push(unique20B(items))
 }
 raw.value=((pages.length===1&&columnText(pages[0]))||pages20B(pages)).replace(/\uf0b7/g,'•').replace(/^.{1,65}[-–—]\s*Resume\s*$/gim,'').trim()
 picker.origin24=raw.value.trim()
 }finally{await pdf.destroy()}
 }
 if(!raw.value.trim()&&picker.validPDF){msg.textContent='PDF tanpa teks. Pilih OCR lokal atau kirim PDF asli dengan persetujuan.';return}
 if(!raw.value.trim())throw Error()
 if(/\.pdf$/i.test(file.name)&&raw.value.match(/\p{L}/gu)?.length>=100)direct20B=file
 inspectImport();$('#source20').open=false;msg.textContent=direct20B?'Teks PDF terbaca langsung. OCR tidak diperlukan. Periksa hasil sebelum mengisi editor.':'Teks tersedia. Periksa email, jabatan, alamat dan periode sebelum lanjut.'
 }catch{raw.value='';inspectImport();msg.textContent='Tidak dapat membaca berkas. Coba OCR untuk PDF hasil pindai atau tempel teks.'}finally{picker.disabled=scanner.disabled=false}
}
function parseSource20A(text){
 const auto=structuredCV(text);if(auto)return auto
 if(text.startsWith('Nama: ')&&text.includes('Kerja: '))return readColumns(text)
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/\|\s*professional cv\s*[•·-]\s*page\s*\d+(?:\s*of\s*\d+)?$/i.test(x)),m=createModel(0,false),p=m.profile
 p.email=text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0]||''
 p.hp=text.match(/(?:\+62|08)[\d ()-]{7,17}/)?.[0]||''
 const heads=[/^(tentang saya|profil( singkat)?|ringkasan|summary|about me|profile)$/i,/^(pendidikan( formal)?|education)$/i,/^(pengalaman( kerja| profesional| magang)?|work experience|experience|employment history)$/i,/^(keahlian( utama)?|keterampilan|skills?|kompetensi)$/i,/^(proyek( dan organisasi)?|projects?|organisasi)$/i,/^(sertifikasi|certifications?(?: & (?:training|awards))?|pelatihan)$/i]
 let section=0,parts=Array.from({length:7},()=>[])
 for(const line of lines){
 const h=heads.findIndex(r=>r.test(line.replace(/:$/,'')))
 if(h>=0){section=h+1;continue}
 if(/^CV Pro\s*\|\s*Gratis$/i.test(line))continue
 if(!section&&((p.email&&line.includes(p.email))||(p.hp&&line.includes(p.hp))))continue
 parts[section].push(line)
 }
 p.nama=parts[0].shift()||'';p.roleidn=parts[0].shift()||''
 m.summary=parts[1].join('\n')
 for(const n of [2,3,5,6]){
 const key={2:'school',3:'position',5:'project',6:'cert'}[n]
 if(parts[n].length){
 const [title,...rest]=parts[n],fields=title.split(/\s+[|–—-]\s+/)
 m.rows[n]=n===6?parts[n].map(cert=>({cert})):[{[key]:fields[0],[n===3?'company':n===2?'major':'position']:fields.slice(1).join(' · '),note:rest.join('\n')}]
 }}
 if(parts[3].length){
 const groups=[]
 for(const line of parts[3]){
 const prev=groups.at(-1)
 if(!prev||(/^[-•]/.test(prev.at(-1))&&!/^[-•]/.test(line)))groups.push([line])
 else prev.push(line)
 }
 m.rows[3]=groups.map(([title,...rest])=>{
 const [position,...org]=title.split(/\s+[|–—-]\s+/)
 const company=org.join(' · ')||((rest.length&&!/^[-•]/.test(rest[0]))?rest.shift():'')
 return {position,company,note:rest.join('\n')}
 })
 }
 const skills=sourceGroups24(parts[4]).map(x=>x.trim()).filter(Boolean)
 if(skills.length)m.rows[4]=skills.map(skill=>({skill,category:'tech'}))
 m.k=parts[3].length?1:0;return m
}
function applyText(){
 if(inFlight)return
 const text=$('#raw').value.trim()
 if(!text||text.length>60000)return show('Periksa teks',note('Gunakan 1–60.000 karakter.'))
 const filled=active||model.photo||model.summary||model.vacancy||Object.values(model.profile).some(Boolean)||Object.values(model.rows).flat().some(row=>Object.values(row).some(Boolean))
 if(filled)return show('Ganti isi editor?',note('Perubahan yang belum disimpan akan hilang. Draf tersimpan tetap ada.')+row(btn('Batal','d.close()','')+btn('Ganti draf','d.close();useImport()')))
 useImport()
}
function useImport(){
 try{
  const next=parseCV($('#raw').value.trim())
  if(!next.profile.nama&&!next.profile.email&&!next.profile.hp&&!next.summary&&!Object.values(next.rows).flat().some(row=>Object.keys(row).length))return show('Teks belum dikenali',note($('#uploadCV')?.photoCV?'OCR belum mengenali isi CV. Pilih sumber untuk AI lalu kirim gambar langsung.':'Tambahkan nama dan informasi CV, lalu coba lagi.'))
  commitResume21(next)
 }catch{show('Impor belum selesai',note('Periksa baris teks dan coba kembali.'))}
}
function columnText(items){
 const all=items.filter(i=>i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],s:i.str.trim()})).sort((a,b)=>b.y-a.y)
 const find=r=>all.find(i=>r.test(i.s)),about=find(/^(about me|tentang saya)$/i),work=find(/^(work experience|pengalaman kerja)$/i),edu=find(/^(education|pendidikan)$/i),skills=find(/^(skills|keahlian)$/i)
 if(!about||!work||!edu||!skills||work.x-about.x<80||!(about.y>edu.y&&edu.y>skills.y))return ''
 function lines(arr){
  const groups=[]
  for(const a of arr){if(!groups.length||Math.abs(groups.at(-1)[0].y-a.y)>2)groups.push([])
   groups.at(-1).push(a)}
  return groups.map(g=>g.sort((a,b)=>a.x-b.x).map(a=>a.s).join(' ').replace(/\s+([.,;:])/g,'$1'))
 }
 const left=all.filter(i=>i.x<work.x-8),jobs=all.filter(i=>i.x>=work.x-8&&i.y<work.y-4)
 const bullet=jobs.find(i=>/^[•●]/.test(i.s))
 if(!bullet||bullet.x-work.x<50)return ''
 const meta=jobs.filter(i=>i.x<bullet.x-5),right=jobs.filter(i=>i.x>=bullet.x-5)
 const dates=meta.filter(i=>/\d{4}\s*[-–—]/.test(i.s))
 const header=all.filter(i=>i.y>Math.max(work.y,about.y)+4),names=lines(header.filter(i=>Math.abs(i.x-work.x)<10))
 if(!dates.length||names.length<2)return ''
 const contact=lines(header.filter(i=>i.x>work.x+12))
 const out=['Nama: '+names.slice(0,-1).join(' '),'Jabatan: '+names.at(-1),'Kontak: '+contact.join(' | '),'Profil: '+lines(left.filter(i=>i.y<about.y&&i.y>edu.y)).join(' ')]
 let top=Infinity
 for(let n=0;n<dates.length;n++){
  const dt=dates[n],info=lines(meta.filter(i=>i.y<top&&i.y>dt.y+2))
  if(info.length<2)return ''
  const city=info.pop(),bottom=meta.find(i=>i.y<dt.y-3)?.y??-Infinity
  const body=lines(right.filter(i=>i.y<top+3&&i.y>bottom+3))
  const title=body.shift()
  if(!title)return ''
  const period=lines(meta.filter(i=>Math.abs(i.y-dt.y)<2))[0]
  out.push('Kerja: '+[title,info.join(' '),city,period].join(' | '))
  const notes=[]
  for(const line of body){
   if(!notes.length||/^[•●]/.test(line))notes.push(line)
   else notes[notes.length-1]+=' '+line
  }
  out.push(...notes);top=bottom+0.1
 }
 const school=lines(left.filter(i=>i.y<edu.y&&i.y>skills.y)).map(x=>x.replace(/\s*\/$/,''))
 if(school.length<4)return ''
 out.push('Studi: '+[...school.slice(0,4),school.slice(4).join(' ')].join(' | '),'Keahlian: '+lines(left.filter(i=>i.y<skills.y)).join(' | '))
 return out.join('\n')
}
function readColumns(text){
 const m=createModel(1,false),p=m.profile,rows=[]
 const date=s=>{const a=s.match(/([a-z]+)\s+(\d{4})/i);if(!a)return ''
 const i='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(a[1].slice(0,3).toLowerCase())
 return i<0?'':a[2]+'-'+String(i+1).padStart(2,'0')}
 for(const line of text.split('\n')){
 const [tag,...rest]=line.split(': '),v=rest.join(': '),fields=v.split(' | ')
 if(tag==='Nama')p.nama=v
 else if(tag==='Jabatan')p.roleidn=v
 else if(tag==='Kontak'){
 p.hp=fields.find(x=>/^\+?[\d ()-]{8,}$/.test(x))||''
 p.email=v.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0]||''
 p.city=fields.filter(x=>x!==p.hp&&!x.includes('@')&&!/email protected/i.test(x)).join(' ').replace(/\s+,/g,',')
 }else if(tag==='Profil')m.summary=v
 else if(tag==='Kerja'){
 const [position,company,city,period='']=fields,[start,end='']=period.split(/[-–—]/)
 rows.push({position,company,city,from:date(start),to:date(end),current:/now|present|sekarang/i.test(end),note:''})
 }else if(tag==='Studi'){
 const [degree,school,city,year,note='']=fields
 m.rows[2]=[{school,city,degree:/bachelor/i.test(degree)?'S1':'Lainnya',major:note.match(/Bachelor of ([A-Za-z ]+?) from/i)?.[1]||'',note:year+' · '+note}]
 }else if(tag==='Keahlian')m.rows[4]=fields.map(skill=>({skill,category:'tech'}))
 else if(rows.length&&line.trim()){const r=rows.at(-1);if(!r.note&&!/^[•●]/.test(line))r.position=line;else r.note+=(r.note?'\n':'')+line.replace(/^[•●]\s*/,'')}
 }
 if(rows.length)m.rows[3]=rows
 return m
}
function orderedText(items){
 const rows=[]
 for(const a of items.filter(t=>t.str.trim()).sort((a,b)=>b.transform[5]-a.transform[5])){
  const row=rows.at(-1)
  if(!row||Math.abs(row[0].transform[5]-a.transform[5])>1.8)rows.push([a])
  else row.push(a)
 }
 return rows.map(row=>{
  let end=null,text=''
  for(const a of row.sort((a,b)=>a.transform[4]-b.transform[4])){
   const x=a.transform[4],gap=x-end
   if(end!==null&&gap>Math.max(1.4,a.height*.17))text+=gap>22?'\n':' '
   text+=a.str;end=x+a.width
  }
  return text.trim().replace(/[ \t]+/g,' ')
 }).filter(s=>!/^(.{1,90}\|\s*)?(professional cv|curriculum vitae|page\s*\d+|halaman\s*\d+)(\s*(of|dari|\/)\s*\d+)?$/i.test(s)).join('\n')
}
function structuredCV(text){
 const sections={intro:[]},patterns={
 summary:/^(professional summary|profile|summary|career objective|about me|ringkasan( profesional)?|profil( singkat)?|tentang saya)$/i,
 skills:/^(core competencies|core skills|technical skills|skills|keahlian( utama)?|kompetensi( inti)?|keterampilan)$/i,
 work:/^((professional |work |employment |relevant |career )?(experience|history)|pengalaman( kerja| profesional)?|riwayat pekerjaan)$/i,
 edu:/^(education(al background)?|pendidikan( formal)?|riwayat pendidikan)$/i,
 training:/^(training( & professional development)?|courses|certifications?|pelatihan( dan sertifikasi)?|sertifikasi)$/i,
 tools:/^(systems, tools & languages|languages?|bahasa|tools|software)$/i,
 projects:/^(projects?|proyek|organisasi)$/i}
 let section='intro'
 for(const s of text.split('\n').map(l=>l.trim()).filter(Boolean)){
  const h=Object.keys(patterns).find(k=>patterns[k].test(s.replace(/:$/,'')))
  if(h){section=h;sections[h]??=[]}
  else sections[section].push(s)
 }
 const period=/((?:(?:jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|may|mei|jun[ei]?|jul[yi]?|aug(?:ust)?|agu(?:stus)?|sept?(?:ember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\.?\s+)?(?:19|20)\d{2})\s*(?:[-–—]|to|sampai)\s*((?:(?:jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|may|mei|jun[ei]?|jul[yi]?|aug(?:ust)?|agu(?:stus)?|sept?(?:ember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\.?\s+)?(?:19|20)\d{2}|present|now|current|sekarang|saat ini)\)?$/i
 const fresh=!sections.work?.length&&sections.edu?.length&&(sections.skills||sections.projects)
 if(!fresh&&!sections.work?.some(x=>period.test(x)&&!/^[-•]/.test(x)))return null
 if(fresh)sections.work=[]
 for(let i=1;i<sections.work.length;i++){
  const match=sections.work[i].match(period)
  if(match&&match.index===0&&!/^[•*-]/.test(sections.work[i-1])&&!period.test(sections.work[i-1])){
   sections.work[i-1]+=' | '+sections.work.splice(i,1)[0];i--
  }
 }
 const m=createModel(1,false),p=m.profile
 const date=s=>{
  const year=s.match(/\d{4}/)?.[0]||'',prefix=s.slice(0,3).toLowerCase()
  const i='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(({mei:'may',agu:'aug',okt:'oct',des:'dec'})[prefix]||prefix)
  return year&&i>=0?year+'-'+String(i+1).padStart(2,'0'):year
 }
 const intro=sections.intro.filter(x=>!/^curriculum vitae$|^resume$/i.test(x))
 p.nama=intro.shift()||''
 for(const part of intro.flatMap(l=>l.split('|')).map(x=>x.trim())){
  if(/@/.test(part))p.email=part
  else if(/^\+?[\d ()-]{8,}$/.test(part))p.hp=part
  else if(/linkedin\.com/i.test(part))p.link=part
  else if(!p.roleidn)p.roleidn=part
  else p.city=[p.city,part].filter(Boolean).join(' · ')
 }
 m.summary=(sections.summary||[]).join(' ')
 const jobs=[],bullet=/^[•●▪◦*-]\s*/,clean=s=>s.replace(bullet,'').trim()
 for(const line of sections.work){
  const match=line.match(period)
  if(match&&!bullet.test(line)){
   const title=line.slice(0,match.index).replace(/[\s|(–—-]+$/,'').trim()
   const fields=title.split(/\s*[|—]\s*/)
   jobs.push({position:fields[0],company:fields[1]||'',city:fields.slice(2).join(', '),from:date(match[1]),to:date(match[2]),current:!date(match[2]),note:''})
   continue
  }
  const r=jobs.at(-1)
  if(!r){continue}
  if(!r.company&&!bullet.test(line)&&!r.note){
   const [company,...place]=line.split(/\s*[—|]\s*|\s+–\s+/)
   r.company=company;r.city=place.join(', ')
  }else r.note+=(r.note?(bullet.test(line)?'\n':' '):'')+clean(line)
 }
 if(jobs.length)m.rows[3]=jobs;else m.k=0
 function dates(line){
  const d=line.match(/\(((?:19|20)\d\d)(?:\s*[-–—]\s*((?:19|20)\d\d))?\)$/)
  return d?[line.slice(0,d.index).trim(),{from:d[2]?d[1]:'',to:d[2]||d[1]}]:[line,{}]
 }
 if(sections.edu?.length)m.rows[2]=sections.edu.map(l=>{
  const [s,time]=dates(clean(l)),[program,place]=s.split(/\s*[—|]\s*|\s+–\s+/)
  if(!place)return {school:s,...time}
  const [school,...city]=place.split(', ')
  return {school,city:city.join(', '),degree:/^bachelor|^S1\b/i.test(program)?'S1':/^Diploma III|^D3\b/i.test(program)?'D3':'',major:program,...time}
 })
 if(sections.training?.length)m.rows[6]=sections.training.map(l=>{
  const [s,time]=dates(clean(l)),[cert,...issuer]=s.split(/\s+[–—]\s+/)
  return {cert,issuer:issuer.join(' – '),...time}
 })
 const skills=(sections.skills||[]).flatMap(l=>l.split(/[•|;]/)).map(clean).filter(Boolean).map(skill=>({skill,category:'tech'}))
 for(const l of sections.tools||[])for(const x of l.split('|'))skills.push({skill:clean(x.trim()),category:/native|fluent|bahasa|english/i.test(x)?'language':'tech'})
 if(skills.length)m.rows[4]=skills
 if(sections.projects?.length)m.rows[5]=sections.projects.map(project=>({project:clean(project)}))

 return m
}
function inspectImport(){
 const raw=document.getElementById('raw'),el=document.getElementById('importReview')
 if(!el)return
 el.textContent=''
 if(!raw.value.trim())return
 if(raw.value.length>60000){el.textContent="Teks terlalu panjang. Maksimal 60.000 karakter.";return}
 try{
 const m=cleanG(parseCV(raw.value.trim())),jobs=m.rows[3].filter(r=>r.position||r.company),count=n=>m.rows[n].filter(r=>Object.values(r).some(Boolean)).length
 const warnings=flagsG(m).filter(Boolean)
 if(!raw.value.startsWith('Nama: ')&&!structuredCV(raw.value.trim()))warnings.push('Pola dokumen belum dikenali sepenuhnya. Periksa setiap bagian sebelum melanjutkan.')
 if(!m.profile.email)warnings.push('Email belum terbaca.')
 if((!jobs.length&&m.k===1)||jobs.some(j=>!j.company||!j.position||!j.from))warnings.push('Jabatan, perusahaan atau periode belum lengkap.')
 if(!count(2))warnings.push('Pendidikan belum terdeteksi.')
 if(!m.summary||/\b(EXPERIENCE|COMPETENCIES|EDUCATION)\b/.test(m.summary))warnings.push('Periksa batas profil singkat.')
 el.innerHTML='<h3>Tinjau hasil impor</h3>'+languageG(m,'localLangG')+note(esc(warnings.join(' ')||'Cocokkan dengan CV asli. Hasil otomatis bisa keliru.'))+'<p>'+esc([m.profile.nama,m.profile.roleidn].filter(Boolean).join(' · '))+'</p><b>'+jobs.length+' pekerjaan · '+count(2)+' pendidikan · '+count(4)+' keahlian · '+count(6)+' pelatihan</b><details><summary>Profil, pendidikan, keahlian dan pelatihan</summary><p>'+esc([m.profile.email,m.profile.hp,m.profile.city,m.summary].filter(Boolean).join(' · '))+'</p>'+[2,4,5,6].flatMap(n=>m.rows[n].map(r=>'<p>'+esc(Object.values(r).filter(Boolean).join(' · '))+'</p>')).join('')+'</details>'+jobs.map(r=>'<p>'+esc([r.position,r.company,r.from,r.current?'Sekarang':r.to].filter(Boolean).join(' · '))+'<br>'+((r.note||'').split('\n').filter(Boolean).length)+' butir tugas</p><details><summary>Lihat tugas</summary><p style="white-space:pre-wrap">'+esc(r.note||'Belum terisi')+'</p></details>').join('')+'<small>Bagian yang meragukan dikosongkan. Perbaiki teks di atas atau sesuaikan isian di editor. Draf lama tetap ada hingga Anda mengonfirmasi penggantian.</small>'
 }catch{el.textContent='Teks belum bisa dipetakan. Periksa pemisah antarbagian.'}
}

// 020A. Use one conservative projection for both review and commit.
function filtered20B(input){
 const text=input.normalize('NFC').replace(/\r/g,'').replace(/[ \t]+/g,' ').trim()
 const m=parseSource20A(text),p=m.profile
 // Discard invalid periods without losing an independently readable job title.
 for(const r of m.rows[3]||[]){
  if(r.position&&/\s(?:19|20)\d{2}\s*[-–—]/.test(r.position))r.position=r.position.replace(/\s(?:19|20)\d{2}\s*[-–—].*$/,'').trim()
 }
 const normal=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase()
 const source=normal(text)
 const bad=s=>/[�\u0000-\u0008\u200b-\u200f]|[?_=#*]{2,}|(.)\1{6}|\b(?:undefined|null|lorem ipsum|n\/a)\b/i.test(s)
 const valid=(s,max=130)=>s&&s.length<=max&&!bad(s)&&/\p{L}/u.test(s)&&source.includes(normal(s))
 const heading=/^(?:cv|curriculum vitae|resume|profile|summary|profil|pendidikan|pengalaman kerja|education|skills|contact|kontak|keahlian|work experience|sertifikasi|references)$/i
 const company=/^(?:PT\.?|CV\.?|UD|PT Persero|Yayasan|Koperasi|Bank)\s+/i
 const school=/\b(?:universitas|university|institut[e]?|sekolah|politeknik|college|academy|akademi|kampus|sm[akpn]\w*|school|polytechnic|pesantren|stie|stmik)\b/i
 const role=/\b(?:analis|analyst|manager|manajer|supervisor|direktur|director|staff?|staf|akuntan|accountant|finance|developer|engineer|officer|admin\w*|operator|intern|magang|designer|desainer|sales|marketing|programmer|head|lead|specialist|spesialis|guru|dokter|perawat|konsultan|teknisi|auditor|assistant|asisten|koordinator|coordinator|kasir|hrd|clerk|associate)\b/i
 const clean=s=>valid(s)&&!heading.test(s)&&!/[|@]|https?:|\b(?:19|20)\d\d\b/i.test(s)
 const first=text.split('\n').map(s=>s.trim()).filter(Boolean)
 const names=first.filter(s=>/^nama(?: lengkap)?\s*:/i.test(s))
 if(names.length)p.nama=names.length===1?names[0].split(':')[1].trim():''
 if(!clean(p.nama)||!/^\p{L}[\p{L} .’'-]{1,79}$/u.test(p.nama)||company.test(p.nama)||school.test(p.nama)||role.test(p.nama)||/^(?:resume|curriculum vitae|biodata|data pribadi|daftar riwayat hidup|professional cv|about me|riwayat hidup|nama lengkap)\b/i.test(p.nama))delete p.nama
 const emails=[...new Set(text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi)||[])]
 if(emails.length===1&&!emails[0].includes('..'))p.email=emails[0];else delete p.email
 const phones=[...new Set(text.match(/(?:\+?628|08)(?:[ ()-]*\d){7,11}(?!\d)/g)||[])]
 if(phones.length===1)p.hp=phones[0]
 if(phones.length!==1||!/^(?:\+?628|08)\d{7,11}$/.test((p.hp||'').replace(/[ ()-]/g,'')))delete p.hp
 if(!clean(p.roleidn)||!role.test(p.roleidn)||company.test(p.roleidn))delete p.roleidn
 if(!clean(p.city)||!/^\p{L}[\p{L} ,.\-]{1,60}$/u.test(p.city)||role.test(p.city)||company.test(p.city)||school.test(p.city))delete p.city
 if(!/^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w%-]+\/?$/i.test(p.link))delete p.link
 const prose=s=>valid(s,2500)&&!/@|https?:|\b(?:19|20)\d{2}\s*[-–—]|(?:\d[ .-]*){12}|\|/.test(s)
 if(!prose(m.summary)||/\b(?:work experience|pengalaman kerja|riwayat pendidikan|references|referensi|curriculum vitae)\b\s*:/i.test(m.summary))m.summary=''
 for(const n of [2,3,4,5,6]){
  const out=[],seen=new Set()
  for(const row of m.rows[n]||[]){
   const r={...row}
   for(const k of Object.keys(r)){
    if(k==='note'){r.note=[...new Set(r.note.split('\n').map(x=>x.trim()).filter(x=>prose(x)&&!heading.test(x)&&!company.test(x)&&!school.test(x)))].join('\n');if(!r.note)delete r.note}
    else if(k==='from'||k==='to'){if(!/^(19|20)\d\d(-(?:0[1-9]|1[0-2]))?$/.test(r[k]))delete r[k]}
    else if(k==='skill'&&valid(r[k],500)&&!/@|https?:/i.test(r[k]))continue
    else if(!['category','current'].includes(k)&&!clean(r[k]))delete r[k]
   }
   if(r.from&&r.to&&r.from.slice(0,Math.min(r.from.length,r.to.length))>r.to){delete r.from;delete r.to}
   if(n===3){
    if(company.test(r.position)&&role.test(r.company||''))[r.position,r.company]=[r.company,r.position]
    if(!r.position||company.test(r.position)||school.test(r.position)||(!role.test(r.position)&&!company.test(r.company||'')))delete r.position
    if(!r.company||heading.test(r.company)||(!company.test(r.company)&&(!r.position||role.test(r.company)||r.company.split(' ').length>8||/^(meng|mem|meny|meran|bertugas|managed|responsible)/i.test(r.company))))delete r.company
    if(!r.company&&!r.position)continue
    if(!r.position||!r.company)delete r.city
   }
   if(n===2){
    if(!school.test(r.school||'')&&school.test(r.major||''))[r.major,r.school]=[r.school,r.major]
    if(!school.test(r.school||''))continue
   }
   if(n===4&&(!r.skill||r.skill.length>500||school.test(r.skill)||company.test(r.skill)))continue
   if(n===5&&!r.project||n===6&&!r.cert)continue
   const key=normal(JSON.stringify(r))
   if(!seen.has(key)){seen.add(key);out.push(r)}
  }
  m.rows[n]=out.length?out:[{}]
 }
 return m
}

function unique20B(items){
 const seen=new Map()
 return items.filter(t=>{
  if(!t.str.trim())return false
  const [x,y]=t.transform.slice(4),k=t.str.trim()+'|'+Math.round(y)
  const xs=seen.get(k)||[]
  if(xs.some(a=>Math.abs(a-x)<.8))return false
  xs.push(x);seen.set(k,xs);return true
 })
}
function pages20B(pages){
 const first=pages[0],x=t=>t.transform[4],y=t=>t.transform[5]
 const contact=first.find(t=>/^kontak$/i.test(t.str.trim()))
 const work=first.find(t=>/^pengalaman kerja$/i.test(t.str.trim()))
 if(contact&&work&&x(work)-x(contact)>110){
  const edge=x(work)-25
  if(!first.some(t=>t.str.trim()&&x(t)<edge&&x(t)+t.width>edge+5))
   return [true,false].map(right=>orderedText(first.filter(t=>(x(t)>=edge)===right))).concat(pages.slice(1).map(orderedText)).join('\n')
 }
 const a=first.find(t=>/^(summary|ringkasan|profil singkat|about me)$/i.test(t.str.trim()))
 const b=first.find(t=>/^(experience|pengalaman|work experience|pengalaman kerja)$/i.test(t.str.trim()))
 if(a&&b&&Math.abs(x(a)-x(b))>110&&Math.abs(y(a)-y(b))<25){
  const edge=Math.max(x(a),x(b))-6,top=Math.max(y(a),y(b))+5
  const body=pages.map((page,i)=>page.filter(t=>i||y(t)<top))
  if(body.flat().filter(t=>x(t)<edge&&x(t)+t.width>edge+9).length===0){
   const side=left=>body.map(pg=>orderedText(pg.filter(t=>(x(t)<edge)===left))).join('\n')
   return [orderedText(first.filter(t=>y(t)>=top)),side(true),side(false)].join('\n')
  }
 }
 return pages.map(pg=>orderedText(pg)).join('\n')
}

// Recognise section boundaries before the legacy fallback. Preserve year-only dates.
function parseCV(input){
 const result=restoreGroups24(parseSections20C(input),input)
 if(/^(ringkasan profil|professional summary|your name|nama lengkap|tentang saya|pengalaman kerja|pendidikan)$/i.test(result.profile.nama||''))delete result.profile.nama
 return result
}
function parseSections20C(input){
 const lines=input.normalize('NFC').replace(/\r/g,'').replace(/CERTIFICATIONS &\s*\nAWARDS/gi,'CERTIFICATIONS & AWARDS').split('\n').map(s=>s.trim()).filter(Boolean)
 const headings={work:/^(work experience|experience|pengalaman( kerja)?|professional experience|employment history|riwayat pekerjaan)$/i,edu:/^(education|pendidikan)$/i,train:/^training$/i,award:/^(sertifikasi & prestasi|certifications & (?:awards|training))$/i,projects:/^(organisasi & proyek|projects & volunteering|organizations & projects)$/i,skills:/^(skills?|skill \(.+\)|keahlian)$/i,summary:/^(summary|ringkasan|profil singkat|professional summary)$/i}
 let section='intro',groups={intro:[]},out=[]
 const year=/^(?:19|20)\d{2}(?:\s*[-–—]\s*(?:\d{4}|present|sekarang))?$/i
 const period=/^((?:[a-z]{3,9}\.? )?\d{4})\s*[-–—]\s*((?:[a-z]{3,9}\.? )?\d{4}|present|sekarang)$/i
 const date=v=>{
  if(/^\d{4}$/.test(v))return v
  const x=v.slice(0,3).toLowerCase(),i='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(({mei:'may',agu:'aug',okt:'oct',des:'dec'})[x]||x)
  return i<0?'':v.slice(-4)+'-'+String(i+1).padStart(2,'0')
 }
 const dated=datedSections(lines,period,date)
 if(dated)return dated
 const safe=s=>!!s&&!/[�]|[?_=]{2,}|@|(?:\d[ -]*){12}/.test(s)
 for(const line of lines){
  const key=Object.keys(headings).find(k=>headings[k].test(line.replace(/:$/,'')))
  if(key){section=key;groups[key]??=[];out.push(({award:'Sertifikasi',projects:'Proyek',skills:'Skills'})[key]||line);continue}
  groups[section].push(line);out.push(line)
 }
 if(!groups.work&&!groups.award)return filtered20B(input)
 const work=groups.work||[]
 for(let i=0;i<work.length-2;i++){
  if(period.test(work[i])&&year.test(work[i])&&safe(work[i+1])&&!/^•/.test(work[i+1])&&/^(PT\.?|CV\.?|Bank|Yayasan)\s/i.test(work[i+2])){
   let j=out.indexOf(work[i],out.findIndex(s=>headings.work.test(s))+1)
   if(j>=0&&out[j+1]===work[i+1])out.splice(j,2,work[i+1]+' | '+work[i])
  }
 }

 const m=filtered20B(out.join('\n'))
 if(groups.award)m.rows[6]=[{}]
 if(groups.projects&&groups.projects.length>1)m.rows[5]=[{}]
 const city=groups.intro.findIndex(x=>/^(alamat|domisili|location)$/i.test(x))
 if(city>=0&&/^[\p{L} ,.]{3,60}$/u.test(groups.intro[city+1]||'')&&!/^(email|telepon)$/i.test(groups.intro[city+1]))m.profile.city=groups.intro[city+1]
 if(/^\+?[\d ()-]+$/.test(m.profile.roleidn||'')||/^Jl\./i.test(m.profile.city||''))delete m.profile.city
 for(const r of m.rows[3]){
  if(r.position?.includes(' · '))[r.position,r.team]=r.position.split(' · ')
  if(r.company?.includes('–')&&!r.city)[r.company,r.city]=r.company.split(/\s*–\s*/)
  if(r.company?.includes(' · ')){
   const [org,...tags]=r.company.split(' · ')
   ;[r.company,r.city]=org.split(', ')
   if(tags.includes('Full-time'))r.contract='Penuh waktu'
   if(tags.includes('On-site'))r.mode='Di kantor'
  }
 }
 const ed=groups.edu||[],schools=[]
 for(let i=0;i<ed.length;i++){
  const d=ed[i].match(period)
  if(!d||!date(d[1])||!date(d[2])||date(d[1])>date(d[2]))continue
  const before=i===0||year.test(ed[0]),j=before?i+2:i+1
  if(!/universit|politeknik|institut|akademi|college|school|sekolah/i.test(ed[j]||''))continue
  const [school,city]=ed[j].split(/\s*[–—]\s*|,\s*/).map(x=>x.replace(/\s*·$/,''))
  const program=before?ed[i+1]:ed.slice(Math.max(0,i-2),i).join(' ')
  const degree=/bachelor|\bS1\b/i.test(program)?'S1':/diploma iii|\bD3\b/i.test(program)?'D3':''
  const major=before?(ed[j+1]||'').replace(/\s*\.$/,''):program.split('·').pop().trim().replace(/^(S1|D3)\s+/i,'')
  const grade=ed[j+1]?.match(/^(?:grade|nilai|GPA)\s+([\d.,]+)$/i)?.[1]
  if(safe(school))schools.push({school,city:safe(city)?city:'',degree,major:safe(major)&&!year.test(major)&&!/^•/.test(major)?major:'',from:date(d[1]),to:date(d[2]),grade:grade||''})
 }
 if(schools.length)m.rows[2]=schools
 const certs=[],a=groups.award||[],tr=groups.train||[]
 for(let i=0;i<tr.length;i++){
  if(!year.test(tr[i]))continue
  let parts=[],j=i+1
  while(j<tr.length&&!year.test(tr[j]))parts.push(tr[j++])
  const cert=parts.join(' '),[from,to]=tr[i].split(/\s*[-–—]\s*/)
  if(safe(cert))certs.push({cert,from,to:to||''})
 }
 let title=[]
 for(let i=0;i<a.length;i++){
  const match=a[i].match(/^(?:(.+?)\s*\|\s*)?((?:[a-z]{3} )?\d{4})$/i)
  if(!match){title.push(a[i]);continue}
  if(match[1])title.push(match[1])
  const cert=title.join(' '),issuer=a[++i]
  if(safe(cert)&&safe(issuer))certs.push({cert,issuer,from:date(match[2])})
  title=[]
 }
 if(certs.length)m.rows[6]=certs
 const pr=groups.projects||[],at=pr.findIndex(x=>period.test(x))
 if(at>0&&at<=3&&pr.slice(0,at).every(safe)&&pr.filter(x=>period.test(x)).length===1){
  const [project,position]=pr.slice(0,at).join(' ').split(' · '),[,start,end]=pr[at].match(period)
  const notes=pr.slice(at+1),city=notes.length&&!/^•/.test(notes[0])?notes.shift():''
  const note=notes.join(' ').replace(/^•\s*/,'').replace(/\s*•\s*/g,'\n')
  m.rows[5]=[{project,position:position||'',city:safe(city)?city:'',from:date(start),to:date(end),current:/present|sekarang/i.test(end),note:safe(note)?note:''}]
 }
 if(groups.skills?.some(x=>/^•/.test(x))){
  const skills=[]
  for(const s of groups.skills){
   if(/^•/.test(s)&&(!skills.length||! /\([^)]*$/.test(skills.at(-1))))skills.push(s.slice(1).trim())
   else if(skills.length)skills[skills.length-1]+=s.replace(/^•\s*/,', ').replace(/^(?!,)/,' ')
  }
  const valid=[...new Set(skills)].filter(s=>safe(s)&&s.length<=500).map(s=>{const [skill,level]=s.split(' · ');return {skill,level:level||'',category:/english|bahasa/i.test(skill)?'language':'tech'}})
  if(valid.length)m.rows[4]=valid
 }
 return m
}

// Dated entries with a standalone period or a DOCX tab after the institution.
function datedSections(lines,period,date){
 const sections={intro:[]}
 let key='intro'
 const labels={summary:/^(ringkasan profil|professional summary)$/i,work:/^(pengalaman kerja|work experience)$/i,edu:/^(pendidikan|education)$/i,skills:/^(skills|keahlian|keterampilan)$/i,lang:/^(bahasa|languages)$/i,cert:/^(sertifikasi( & pelatihan)?|certifications(?: & (?:training|awards))?)$/i,org:/^pengalaman organisasi.*$/i,project:/^proyek( kuliah)?$/i,mix:/^proyek pilihan & sertifikasi$/i,contact:/^(kontak|contact)$/i}
 const separated=lines.flatMap(s=>{
  const joined=s.match(/^(.+?) ((?:(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)[a-z]* )?\d{4}\s*[–—-]\s*(?:[a-z]+ \d{4}|\d{4}|sekarang|present))$/i)
  return joined&&!period.test(s)&&!s.includes(' — ')?joined.slice(1):[s]
 })
 for(const s of separated){
  const k=Object.keys(labels).find(k=>labels[k].test(s))
  if(k){key=k;sections[key]??=[]}else sections[key].push(s)
 }
 const {intro,summary,work=[],edu=[],contact=[],skills=[],lang=[],cert=[],org=[],project=[],mix=[]}=sections
 if(!summary?.length||!edu.length||!lines.some(l=>l.includes(' — '))||![...work,...org].some(s=>period.test(s)||/ — .*\d{4} – (?:Sekarang|Present)$/i.test(s)))return
 const rows={2:[],3:[],4:[],5:[],6:[]},profile={}
 if(/^[\p{L} .'-]{3,65}$/u.test(intro[0]||'')&&!/your name/i.test(intro[0]))profile.nama=intro[0]
 if(contact.length&&intro.length===2&&!intro[1].includes('@'))profile.roleidn=intro[1]
 const fields=[...intro,...contact].flatMap(l=>l.split('|').map(s=>s.trim()))
 for(const s of fields){
  if(/^[^@\s]+@[^@\s]+\.\w+$/.test(s))profile.email=s
  if(/^\+?[\d ()-]+$/.test(s)&&/^\d{9,15}$/.test(s.replace(/\D/g,'')))profile.hp=s
  if(/^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w-]+$/i.test(s))profile.link=s
  if(/^[\p{L} .]+, [\p{L} .]+$/u.test(s)&&s.length<65)profile.city=s
 }
 const timing=d=>date(d[1])&&(/^(sekarang|present)$/i.test(d[2])?{from:date(d[1]),current:true}:date(d[2])>=date(d[1])&&{from:date(d[1]),to:date(d[2])})
 const inline=/^(.+? — .+?)\s*((?:(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)[a-z]* )?\d{4} – (?:Sekarang|Present|(?:(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)[a-z]* )?\d{4}))$/
 for(const [kind,block] of Object.entries({work,org,project})){
  let row
  for(let i=0;i<block.length;i++){
   const a=block[i].match(inline),d=(a?.[2]||block[i+1]||'').match(period)
   if(d){
    row=null
    const title=a?block[i+1]:block[i],place=a?a[1]:block[i+2]
    i+=a?1:2
    if(!title||!place?.includes(' — ')||!timing(d)||title.length>110)continue
    const [company,city]=place.split(' — ')
    row={...timing(d),note:''}
    if(kind==='work')rows[3].push(Object.assign(row,{company,city,position:title}))
    else rows[5].push(Object.assign(row,kind==='org'?{kind:'organization',project:place,position:title}:{kind,project:title,note:place}))
   }else if(row)row.note+=(row.note?(/^[•▪«]/.test(block[i])||/[.!?]$/.test(row.note)?'\n':' '):'')+block[i].replace(/^[•▪«]\s*/,'')
  }
 }
 for(let j=0;j<edu.length;j++){
  const a=edu[j].match(inline),d=(a?.[2]||edu[j].split('|')[0].trim()).match(period)
  if(!d||!timing(d))continue
  const side=edu[j].includes('|'),institution=a?a[1]:side?edu[j-1]:edu[j+1]
  if(!/^(Institut|Universitas|University|Politeknik|Sekolah|SMA|SMK)\b/i.test(institution||''))continue
  const course=a?edu[j+1]:side?edu.slice(0,j-1).join(' '):edu[j-1]
  if(!course||course.length>110)continue
  const grade=(a?course:side?edu[j]:institution).match(/(?:IPK|GPA):?\s*([0-4][.,]\d{1,2})/i)
  const program=course.split(/ — | \| /)[0]
  rows[2].push({school:institution.split(/ — | \| /)[0],degree:/^(S1|Sarjana|Bachelor)/i.test(program)?'S1':'',major:program.replace(/^(?:S1|Sarjana(?: \(S1\))?|Bachelor of Science in) /i,''),grade:grade?.[1].replace(',','.')||'',...timing(d)})
 }
 const add=(skill,category)=>{if(skill&&skill.length<=500)rows[4].push({skill,category})}
 for(const [list,cat] of [[skills,'tech'],[lang,'language']]){
  const text=list.join(' ')
  if(text.includes('▪'))text.split('▪').forEach(s=>add(s.trim(),cat))
  else for(const part of text.split(/(?=(?:Keterampilan (?:Teknis|Nonteknis)|Keahlian (?:Teknis & Akuntansi|Nonteknis)|Perangkat Lunak & Alat|Technical Skills|Soft Skills|Languages|Bahasa):)/i)){
   const [label,body]=part.split(': ')
   if(body&&!/bahasa|languages/i.test(label))add(part.trim(),/nonteknis|soft/i.test(label)?'soft':cat)
   else if(body)body.replace(/\.$/,'').split(/,\s*(?![^()]*\))/).forEach(s=>add(s,/bahasa|languages/i.test(label)?'language':/nonteknis|soft/i.test(label)?'soft':cat))
  }
 }
 for(const s of [...cert,...mix.filter(l=>/certificate|sertifikat/i.test(l))]){
  const c=s.match(/^(.+?) — (.+?)\s*\(?(20\d\d)(?:, [^)]*)?\)?$/)
  if(c)rows[6].push({cert:c[1],issuer:c[2],from:c[3]})
  else if(mix.includes(s)&&s.includes(' — ')){const [cert,issuer]=s.split(' — ');rows[6].push({cert,issuer})}
 }
 for(const s of mix)if(/^(studi kasus|case study)\b/i.test(s))rows[5].push({kind:'project',project:s})
 const k=rows[3].length?1:0
 for(const list of Object.values(rows))if(!list.length)list.push({})
 return {profile,summary:summary.join(' '),rows,k,vacancy:'',photo:''}
}

// 020D: only send the source selected in the consent dialog. Never auto-upload.
function resumeTools(){
 return '<hr><h3>Ekstrak isi CV dengan AI</h3><p>Untuk JPG, PNG atau PDF, pilih gambar atau PDF langsung tanpa OCR. Untuk DOCX, gunakan teks yang sudah diperiksa.</p>'+
 '<div id="resumeActions">'+row(btn('Pilih sumber untuk AI','prepareResume21()'))+'</div>'+
 '<div id="resumeStatus" role="status" aria-live="polite"></div><p>Impor lokal tetap gratis. AI memerlukan login dan persetujuan pengiriman.</p>'
}
function resumeEditor21(input){
 if(!input?.profile||!input.rows||typeof input.profile!=='object'||Array.isArray(input.profile))throw Error('shape')
 const m=createModel(input.k===1?1:0,false)
 const clean=s=>typeof s==='string'?s.trim():''
 for(const [key] of profileFields())m.profile[key]=clean(input.profile[key])
 m.summary=clean(input.summary)
 let count=0
 for(const g of [2,3,4,5,6]){
  const keys=schema(g).map(f=>f[0])
  if(g===5)keys.push('kind')
  const list=input.rows[g]??[]
  if(!Array.isArray(list)||list.length>250)throw Error('shape')
  const rows=[]
  for(const entry of list){
   if(!entry||typeof entry!=='object'||Array.isArray(entry))continue
   const item=Object.fromEntries(keys.map(k=>[k,clean(entry[k])]))
   if([2,3,5].includes(g)){
    item.current=entry.current===true
    if(item.current)item.to=''
   }
   for(const k of ['from','to'])if(item[k]&&!(g===6&&k==='to'&&item[k]==='lifetime')&&!/^(?:19|20)\d\d(?:-(?:0[1-9]|1[0-2]))?$/.test(item[k]))throw Error('shape')
   if([item.school,item.major,item.company,item.position,item.skill,item.project,item.cert].some(Boolean)){
    rows.push(item);count++
   }
  }
  m.rows[g]=rows.length?rows:[{}]
 }
 if(!count&&!(m.profile.nama&&(m.summary||m.profile.email||m.profile.hp)))throw Error('shape')
 return m
}
let reviewedG
function commitResume21(next,english=document.getElementById('localLangG')?document.getElementById('localLangG').value==='en':(importC2?importC2==='en':detectSource28(next)),approved=false){
 if(!approved&&english!==detectSource28(next)){window.acceptLangC2=()=>{d.close();commitResume21(next,english,true)};return show('Periksa bahasa CV',note('Hasil deteksi berbeda. Tetap gunakan '+(english?'English':'Bahasa Indonesia')+' tanpa menerjemahkan isi?')+row(mini('Kembali','d.close()')+btn('Gunakan pilihan saya','acceptLangC2()')))}
 importC2='';cleanG(next)
 reviewedG=next
 const result=flatten(next)
 model=next;data=result;active=pending=null;tab=0;review=false;lang=0
 if(english){model.source28='en';lang=1;sync()}
 go('editor')
}
function resumeError21(status,error){
 const messages={
  401:'Masuk kembali untuk memakai AI.',403:'Akses akun dibatasi.',409:'Permintaan sudah diproses. Periksa saldo.',
  413:'Berkas terlalu besar.',422:'Periksa sumber atau pilih kembali model yang tersedia.',
  503:'Impor AI belum aktif atau model Gemini tidak tersedia. Periksa pengaturan Worker dan urutan Impor CV di admin.',
  404:'Worker belum mendukung impor AI.',shape:'Hasil belum bisa dimasukkan. Periksa saldo.',
  QUOTA:'Kuota Gemini habis. Kredit dikembalikan.',LIMIT:'Batas harian tercapai. Kredit dikembalikan.',
  FORMAT:'Jawaban tidak lengkap atau tidak valid. Kredit dikembalikan.',
  SCHEMA:'Model menolak dokumen atau skema. Kredit dikembalikan.',
  KEY:'Periksa akses kunci Gemini. Kredit dikembalikan.',MODEL:'Model tidak ditemukan. Kredit dikembalikan.',
  PROVIDER:'Penyedia tidak merespons dengan baik. Kredit dikembalikan.'
 }
 status.textContent=(messages[error.message]||'Koneksi terganggu. Periksa saldo sebelum mencoba lagi.')+' Sumber tetap tersedia untuk impor lokal.'
 if(error.message==='402'){status.textContent='Kredit habis. Impor lokal tetap tersedia.';emptyCredits()}
}
async function prepareResume21(){
 const raw=$('#raw'),picker=$('#uploadCV'),status=$('#resumeStatus'),button=$('#resumeActions button')
 if(inFlight||button.disabled||picker.disabled)return
 const file=picker.files[0],text=raw.value.trim()
 const pdf=file&&picker.validPDF===file,photo=file&&picker.photoCV?.file===file?picker.photoCV.blob:null
 const usable=text.length>=10&&text.length<=60000
 if(!pdf&&!photo&&!usable){status.textContent='Pilih JPG/PNG hingga 5 MB, PDF yang dapat dibuka (maks. 20 halaman, 5 MB) atau siapkan teks 10–60.000 karakter. ';return}
 if(!auth||!cfg.ai){status.textContent='Masuk dan aktifkan AI untuk memakai ekstraksi lengkap. Simpan salinan teks sebelum berpindah halaman.';return}
 button.disabled=true;status.textContent='Memeriksa model dan biaya…'
 try{
  const quote=await api('/parse-resume')
  if(!raw.isConnected||file!==picker.files[0]||text!==raw.value.trim())return
  status.textContent=''
  const {label,cost}=quote
  if(!quote.unlimited&&quote.balance<cost)throw Error('402')
  if(typeof label!=='string'||!Number.isInteger(cost))throw Error('503')
  show('Pilih data yang dikirim',note('CV Pro akan meneruskan sumber pilihan Anda melalui Worker ke '+esc(label)+'. Data pribadi dapat diproses sesuai kebijakan Google. Gunakan hanya dokumen yang Anda berhak bagikan. '+quoteF(quote))+
   (photo?'<p>Seluruh gambar CV termasuk foto dan kontak akan dikirim sebagai JPEG. Koreksi teks OCR tidak mengubah gambar.</p><button class="btn blue" id="sendImage">Setuju dan kirim gambar</button>':'')+
   (pdf?'<p><b>PDF asli</b> mencakup semua halaman, foto dan kontak. Koreksi di kotak teks tidak mengubah PDF.</p><button type="button" class="btn blue" id="sendPdf21">Setuju dan kirim PDF asli</button>':'')+
   (usable?'<p><b>Teks saja</b> mengirim isi di bawah tanpa berkas. Kembali untuk menghapus informasi sensitif.</p><textarea readonly style="width:100%;min-height:120px">'+esc(text)+'</textarea><button type="button" class="btn blue" id="sendText21">Setuju dan kirim teks</button>':'')+
   row(btn('Kembali tanpa mengirim','d.close()','')))
  async function sendSource(asPDF){
   if(inFlight||!raw.isConnected||file!==picker.files[0]||text!==raw.value.trim())return
   const req={id:crypto.randomUUID(),consent:true,approved:label,cost}
   const busy={resume21:true};inFlight=busy;d.close()
   picker.disabled=button.disabled=$('#scan').disabled=raw.disabled=true
   status.innerHTML='<progress aria-label="Memproses CV"></progress><p>AI sedang membaca CV. Biasanya 5–12 detik, dokumen panjang bisa lebih lama. Tetap di halaman ini.</p>'
   try{
    if(asPDF){
     const bytes=new Uint8Array(await (photo||file).arrayBuffer())
     let data=''
     for(let i=0;i<bytes.length;i+=24576)data+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
     req[photo?'jpeg':'pdf']=data
    }else req.text=text
    if(!raw.isConnected)return
    const response=await api('/parse-resume',req)
    if(!raw.isConnected||inFlight!==busy||raw.value.trim()!==text)return
    const next=cleanG(restoreGroups24(resumeEditor21(response.model),asPDF&&!photo?picker.origin24||'':text))
    const counts=[2,3,4,5,6].map(g=>recordTitle(g)+' · '+next.rows[g].filter(r=>Object.keys(r).length).length)
    status.textContent='Hasil siap diperiksa. '+cost+' kredit digunakan.'
    const apply=english=>{if(raw.isConnected&&picker.files[0]===file&&raw.value.trim()===text)commitResume21(next,english)}
    const filled=active||model.photo||model.summary||model.vacancy||Object.values(model.profile).some(Boolean)||Object.values(model.rows).flat().some(row=>Object.values(row).some(Boolean))
    const sections=[2,3,4,5,6].map((g,i)=>'<details><summary>'+counts[i]+'</summary>'+next.rows[g].map(r=>'<p style="white-space:pre-line">'+esc(Object.values(r).filter(x=>typeof x==='string'&&x).join(' · ')||'Tidak ditemukan')+'</p>').join('')+'</details>').join('')
    show('Tinjau hasil ekstraksi',note(esc(next.profile.nama||'Nama belum terbaca')+' · '+cost+' kredit digunakan.')+
     languageG(next,'reviewLangG')+'<div class="reviewG">'+flagsG(next).filter(Boolean).map(t=>note('⚠ '+t)).join('')+
     '<p>'+esc(Object.values(next.profile).filter(Boolean).join(' · '))+'</p>'+sections+'<details><summary>Profil singkat</summary>'+esc(next.summary||'Tidak ditemukan')+'</details></div>'+
     (filled?'<p>Jika dilanjutkan, perubahan draf yang belum disimpan akan hilang.</p>':'')+row(btn('Batal','d.close()','')+'<button class="btn blue" id="applyResume21">'+(filled?'Ganti dan tinjau':'Lanjutkan ke editor')+'</button>'))
    $('#applyResume21').onclick=()=>{const english=$('#reviewLangG').value==='en';d.close();apply(english)}
   }catch(e){if(status.isConnected)resumeError21(status,e)}
   finally{
    if(inFlight===busy)inFlight=null
    if(raw.isConnected)picker.disabled=button.disabled=$('#scan').disabled=raw.disabled=false
    balance()
   }
  }
  if(photo)$('#sendImage').onclick=()=>sendSource(true)
  if(pdf)$('#sendPdf21').onclick=()=>sendSource(true)
  if(usable)$('#sendText21').onclick=()=>sendSource(false)
 }catch(e){if(status.isConnected)resumeError21(status,e)}
 finally{button.disabled=false}
}

function cleanG(m){
 const title=t=>t&&t===t.toUpperCase()?t.replace(/[A-Z]+/g,w=>/^(AI|UI|UX|IT|HRD?|SEO|SEM|SQL|CEO|CFO|CTO|COO|VP|QA|QC|PR|ERP|SAP|R|BI|B2B|PPC|IOS|PHP|API|CRM|K3|PT|CV)$/.test(w)?w:w[0]+w.slice(1).toLowerCase()):t
 const city=s=>s?.trim().replace(/\s*,\s*/g,', ').replace(/\s+\d{5}(?:-\d{4})?$/,'')
 const p=m.profile
 if(p.roleidn)p.roleidn=title(p.roleidn)
 if(p.city)p.city=city(p.city)
 for(const g of [2,3,5,6]){
  for(const r of m.rows[g]){
   if(r.position)r.position=title(r.position)
   if(r.city)r.city=city(r.city)
   if(g===2&&r.school&&/^(?:bachelor|master|doctor) (?:of|in) |^(?:sarjana|S[123])\s/i.test(r.school)&&!/(university|universitas|college|institut)/i.test(r.school)){
    if(!r.major)r.major=r.school.replace(/^.*?\bin\s+|^(sarjana|S[123])\s+/i,'')
    r.school=''
   }
  }
  const date=r=>r.current?'9999':(g===6?r.from||r.to:r.to||r.from)||''
  m.rows[g].sort((a,b)=>date(b).localeCompare(date(a))||(b.from||'').localeCompare(a.from||''))
 }
 return m
}
function flagsG(m){
 return [!m.profile.nama||!m.profile.email?'Periksa nama dan email.':'',
 m.rows[2].some(r=>(r.major||r.degree||r.from)&&!r.school)?'Nama institusi belum ditemukan. Isi jika tersedia.':'',
 m.rows[3].some(r=>(r.company||r.position)&&(!r.company||!r.position||!r.from))?'Periksa jabatan, perusahaan dan periode.':'']
}
function detectSource28(m){
 const s=[m.summary,m.profile.roleidn,...m.rows[3].flatMap(r=>[r.note,r.result,r.position]),...m.rows[4].map(r=>r.skill)].join(' ')
 const en=(s.match(/\b(the|and|with|for|of|as|in|at|to|designed|created|managed|developed|experience|drawing|editing|graphic|designer)\b/gi)||[]).length
 const indo=(s.match(/\b(dan|di|yang|untuk|dari|sebagai|dengan|mengelola|membuat|menyusun|pengalaman|berpengalaman)\b/gi)||[]).length
 return en>=2&&en>indo*2
}
function languageG(m,id){
 const detected=detectSource28(m)?'en':'id'
 const selected=importC2||detected
 const conflict=selected!==detected
 return (conflict?note('Bahasa terdeteksi mungkin berbeda ('+(detected==='en'?'Inggris':'Indonesia atau campuran')+'). Periksa pilihan sebelum melanjutkan.'):'')+'<label>Bahasa asli CV<select id="'+id+'" onchange="importC2=this.value"><option value="id">Indonesia / campuran</option><option value="en" '+(selected==='en'?'selected':'')+'>English</option></select></label><small>Pilihan ini mengatur editor tanpa menerjemahkan isi.</small>'
}
// Only reconstruct a group when all its contents match a source line in order.
function sourceGroups24(lines){
 const groups=[]
 for(const raw of lines){
  for(const part of raw.split(/[•▪●‣]/)){
   const s=part.trim()
   if(!s)continue
   if(groups.length&&(/,$/.test(groups.at(-1))||/\([^)]*$/.test(groups.at(-1)))&&!/^[^:]{1,65}:/.test(s)&&!raw.trim().startsWith('•'))groups[groups.length-1]+=' '+s
   else groups.push(s)
  }
 }
 return groups
}
function restoreGroups24(m,text){
 const norm=s=>s.toLowerCase().replace(/\s*,\s*/g,',').replace(/\s+/g,' ').trim()
 const rows=m.rows[4]
 const lines=sourceGroups24(text.split(/\r?\n/))
 // A PDF can wrap even in the middle of a multiword skill.
 const wrapped=[]
 for(let i=0;i<lines.length;i++){
  if(!lines[i].includes(',')&&!lines[i].includes(':'))continue
  let combined=lines[i]
  for(let j=i+1;j<Math.min(i+6,lines.length)&&combined.length<500;j++){
   if(lines[j].includes(':'))break
   combined+=' '+lines[j]
   wrapped.unshift(combined)
  }
 }
 lines.unshift(...wrapped)
 for(const line of lines){
  if(!line.includes(',')||line.length>500||/[@<>]|https?:/i.test(line))continue
  const label=line.match(/^([^:]{1,65}):\s*(.+)$/)
  const target=norm(label?label[2]:line).replace(/\.$/,'')
  if(!target.includes(','))continue
  for(let i=0;i<rows.length;i++){
   const first=rows[i]
   if(!first.skill||first.category==='language'||first.level)continue
   let joined=''
   for(let j=i;j<rows.length;j++){
    const r=rows[j]
    if(!r.skill||r.category!==first.category||r.level)break
    joined+=(joined?',':'')+norm(r.skill)
    if(joined.replace(/\.$/,'')===target||joined===norm(line)){
     rows.splice(i,j-i+1,{...first,skill:line})
     break
    }
    if(!target.startsWith(joined+',')&&!norm(line).startsWith(joined+','))break
   }
  }
 }
 // Restore bullet boundaries only when the entire paragraph matches the source.
 const bullets=text.split(/\s*[•▪●‣]\s*/).slice(1).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean)
 for(const r of [...m.rows[3],...m.rows[5]])for(const key of ['note','result']){
  const s=r[key]
  if(!s||s.includes('\n'))continue
  let rest=s,found=[]
  for(const b of bullets)if(rest.startsWith(b+' ')){found.push(b);rest=rest.slice(b.length).trimStart()}
  if(found.length&&bullets.some(b=>b===rest||b.startsWith(rest+' ')))r[key]=[...found,rest].join('\n')
 }
 return structuredGroups24(m,text)
}

// Read only labeled, visible header links. Never follow a PDF action.
async function headerLinks24(page,items){
 const result={}
 for(const a of await page.getAnnotations()){
  if(a.subtype!=='Link'||!a.url||a.url.length>300||!a.rect)continue
  let url
  try{url=new URL(a.url)}catch{continue}
  if(!/^https?:$/.test(url.protocol)||url.username||url.password)continue
  const [x,y,x2,y2]=a.rect
  const label=items.filter(t=>t.transform[4]<x2&&t.transform[4]+t.width>x&&t.transform[5]>=y-4&&t.transform[5]<=y2+4).map(t=>t.str).join('').replace(/\s/g,'')
  if(/linkedin/i.test(label)&&/(^|\.)linkedin\.com$/i.test(url.hostname))result.link=a.url
  else if(/port[o]?folio|website/i.test(label))result.web=a.url
 }
 return result
}
function structuredGroups24(m,source){
 const text=source.replace(/\r/g,'').replace(/(\p{L}-)\n(?=\p{Ll})/gu,'$1').replace(/,\s*\n(?=[^•\n|]+\n[^|\n]+\|)/g,', ')
 const section=/^(keahlian(?: utama)?|keterampilan|(?:technical )?skills|pengalaman (?:magang|kerja|organisasi|proyek)|pengalaman|work experience|internships?|experience|pendidikan|education|sertifikasi(?: & prestasi)?|certifications?|bahasa|languages|proyek|organisasi(?: & proyek)?|projects|awards|pelatihan|kontak|referensi|minat|profil singkat|ringkasan|summary)\s*:?\s*$/gim
 const heads=[...text.matchAll(section)]
 const normal=s=>s.replace(/\s+/g,' ').replace(/\s+,/g,',').trim()
 const key=s=>normal(s||'').toLowerCase().replace(/[^\p{L}\d+#]/gu,'')
 const date=s=>{
  const g=s.trim().match(/^(?:([a-z]+)\.?\s+)?((?:19|20)\d\d)$/i)
  if(!g)return ''
  if(!g[1])return g[2]
  const n='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(g[1].slice(0,3).toLowerCase().replace(/mei|agu|ags|okt|des/,q=>({mei:'may',agu:'aug',ags:'aug',okt:'oct',des:'dec'})[q]))
  return n<0?'':g[2]+'-'+String(n+1).padStart(2,'0')
 }
 const picker=typeof document==='undefined'?null:document.querySelector('#uploadCV')
 if(picker&&picker.origin24===source.trim())Object.assign(m.profile,picker.links24)
 const intro=text.slice(0,heads[0]?.index||0).trim().split('\n')
 const contact=intro[2]?.split('|').map(normal)
 if(/^(keahlian|keterampilan|skills)$/i.test(heads[0]?.[1])&&contact?.length>=4&&contact[0].includes('@')&&/^[+\d -]{8,20}$/.test(contact[1])&&/linkedin/i.test(contact[2])){
  if(!m.profile.nama&&/^[\p{L} .'-]{3,80}$/u.test(intro[0]))m.profile.nama=intro[0]
  if(!m.profile.roleidn&&intro[1].length<100)m.profile.roleidn=intro[1]
  m.profile.hp=contact[1];m.profile.email=contact[0]
  if(contact[3].includes(','))m.profile.city=contact[3]
  if(intro.length>3&&intro.length<25&&!intro.slice(3).some(l=>/[•|@]/.test(l)))m.summary=normal(intro.slice(3).join(' '))
 }
 for(const [i,h] of heads.entries()){
  const label=h[1].toLowerCase(),body=text.slice(h.index+h[0].length,heads[i+1]?.index).trim()
  const bullets=body.split(/^\s*[•▪●‣]\s*/m).map(normal).filter(Boolean)
  if(/^(keahlian|keterampilan|(?:technical )?skills)/.test(label)&&/^[•▪●‣]/.test(body)&&bullets.length&&bullets.every(s=>/^[^:]{2,70}:\s*\S/.test(s)&&s.length<=500&&!/[|@]/.test(s))){
   const groups=bullets.map(skill=>({skill,category:/soft skill|interpersonal|nonteknis/i.test(skill.split(':')[0])?'soft':'tech'}))
   const all=key(body),outside=key(text.slice(heads[i+1]?.index??text.length))
   if(!bullets.some(s=>/^(bahasa(?! pemrograman)|languages?)\s*:/i.test(s)))m.rows[4]=groups.concat(m.rows[4].filter(r=>r.skill&&!all.includes(key(r.skill))&&(r.category==='language'||(outside.includes(key(r.skill))&&!/^(?:pengalaman|education|pendidikan|sertifikasi|work experience)/i.test(r.skill)&&!/[|@]|(?:19|20)\d{2}/.test(r.skill)&&r.skill.length<65&&r.level))))
  }
  if(/^(pendidikan|education)$/.test(label)){
   const entries=[],lines=body.split('\n')
   for(let j=1;j<lines.length;j++){
    const head=lines[j-1].split('|').map(normal)
    if(head.length!==2||!head[0]||!head[1])continue
    const grade=lines[j].match(/^([SD][1-4])\s+([^|]+)\|\s*(?:IPK|GPA)\s*([\d.,/ ]+)\s*\|\s*([^|]+?)\s+[–—-]\s+(Sekarang|Present)(?:\s*\(([^)]+)\))?$/i)
    const grad=lines[j].match(/^([^|]+)\|\s*(?:Lulus Tahun|Graduated)\s+(\d{4})$/i)
    if(!grade&&!grad)continue
    const old=m.rows[2].find(r=>key(r.school)===key(head[0]))
    const item={...old,school:head[0],city:head[1]}
    if(grade&&date(grade[4]))Object.assign(item,{degree:grade[1].toUpperCase(),major:normal(grade[2]),grade:grade[3].trim(),from:date(grade[4]),to:'',current:true,note:grade[6]||old?.note||''})
    else if(grad)Object.assign(item,{degree:/^SMAN?\b/i.test(head[0])?'SMA':old?.degree||'',major:normal(grad[1]),from:'',to:grad[2],current:false})
    else continue
    entries.push(item)
   }
   if(entries.length)m.rows[2]=entries.concat(m.rows[2].filter(r=>(r.school||r.major)&&!entries.some(s=>key(s.school)===key(r.school))))
  }
  if(/^(sertifikasi|certifications?)$/.test(label)&&bullets.length&&bullets.every(b=>/^.{2,180} by [^|]{2,100}$/i.test(b)&&!/(?:19|20)\d\d/.test(b))){
   const certs=bullets.map(b=>{
    const [,cert,issuer]=b.match(/^(.+) by (.+)$/i)
    const old=m.rows[6].find(r=>key(r.cert)===key(cert))
    return {...old,cert,issuer}
   })
   m.rows[6]=certs.concat(m.rows[6].filter(r=>r.cert&&!certs.some(c=>key(c.cert)===key(r.cert)||key(c.cert+' by '+c.issuer)===key(r.cert))))
  }
  if(!/^(pengalaman|work experience|experience|internship|organisasi)/.test(label))continue
  const g=label.includes('organisasi')?5:3
  const name=g===5?'project':'company'
  const lines=body.split('\n')
  const list=[]
  for(let j=1;j<lines.length;j++){
   const place=lines[j-1].split('|').map(normal),role=lines[j].split('|').map(normal)
   if(place.length!==2||role.length!==2||!place[0]||!role[0]||place[0].startsWith('•'))continue
   const period=role[1].split(/\s+[–—-]\s+/)
   if(period.length!==2)continue
   const from=date(period[0]),to=date(period[1]),current=/^(sekarang|present)$/i.test(period[1])
   if(!from||(!current&&!to)||to&&from>to)continue
   const points=[]
   for(let n=j+1;n<lines.length&&!lines[n].includes('|');n++){
    const s=lines[n].trim()
    if(/^[•▪●‣]/.test(s))points.push(s.slice(1).trim())
    else if(points.length&&s)points[points.length-1]+=' '+s
   }
   if(!points.length)continue
   const old=m.rows[g].find(r=>key(r[name])===key(place[0])&&(!r.from||from.startsWith(r.from)))
   const entry={...old,[name]:place[0],city:place[1],position:role[0],from,to,current,note:points.join('\n')}
   if(g===5)entry.kind='organization'
   else{
    if(/magang|\bintern\b/i.test(label+' '+role[0]))entry.contract='Magang'
    if(entry.team&&key(entry.position).endsWith(key(entry.team)))entry.team=''
    if(entry.result&&key(entry.note).includes(key(entry.result)))entry.result=''
   }
   list.push(entry)
  }
  if(list.length){
   const unmatched=m.rows[g].filter(r=>r[name]&&!list.some(l=>key(l[name])===key(r[name])&&(!r.from||l.from.startsWith(r.from))))
   m.rows[g]=[...list,...unmatched]
   if(g===3)m.k=1
  }
 }
 return m
}
