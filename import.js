function importer(){return split(panel('<h3>Impor CV</h3><input type=file id=uploadCV accept=".pdf,.docx,.jpg,.jpeg,.png" onchange="extractCV(this.files[0])"><p id=msg>PDF, DOCX, JPG atau PNG hingga 5 MB. Untuk hasil pindai gunakan OCR lokal.</p><button class="btn" id=scan onclick="scanCV()">Baca dengan OCR · Gratis</button>'),panel('<details open id=source20><summary>Tempel atau koreksi sumber CV</summary><label>Teks sumber<textarea style="min-height:88px" id=raw oninput="inspectImport()"></textarea></label></details><div id=importReview aria-live=polite></div>'+row(btn('Isi editor dari teks · Gratis','applyText()')+btn('Kenali bagian dengan AI · 1 kredit','prepareImportAI()','')+btn('Perbaiki manual',"document.getElementById('source20').open=true;document.getElementById('raw').focus()",''))+note('Periksa nama, tanggal, dan pembagian entri di editor. Format dua kolom dapat terbaca tidak berurutan.')))}
async function extractCV(file){
 if(!file)return
 const msg=$('#msg'),raw=$('#raw')
 if(/\.(jpe?g|png)$/i.test(file.name)){raw.value='';inspectImport();msg.textContent='Klik Baca dengan OCR.';return}
 msg.textContent='Membaca…';raw.value='';inspectImport()
 try{
 if(file.size>5000000)throw Error()
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(/\.docx$/i.test(file.name)){
 const z=unpack(bytes,{filter:e=>e.name==='word/document.xml'&&e.originalSize<5000000})
 if(!z['word/document.xml'])throw Error()
 const xml=new DOMParser().parseFromString(new TextDecoder().decode(z['word/document.xml']),'application/xml')
 raw.value=[...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).join('\n')
 }else{
 const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const pdf=await lib.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true}).promise
 try{if(pdf.numPages>20)throw Error()
 for(let i=1;i<=pdf.numPages;i++){
 const {items}=await (await pdf.getPage(i)).getTextContent()
 raw.value+=(pdf.numPages===1&&columnText(items))||orderedText(items)+'\n'
 }}finally{await pdf.destroy()}
 }
 if(!raw.value.trim())throw Error()
 inspectImport();$('#source20').open=false;msg.textContent='Teks tersedia. Periksa email, jabatan, alamat dan periode sebelum lanjut.'
 }catch{raw.value='';inspectImport();msg.textContent='Tidak dapat membaca berkas. Coba OCR untuk PDF hasil pindai atau tempel teks.'}
}
function parseSource20A(text){
 const auto=structuredCV(text);if(auto)return auto
 if(text.startsWith('Nama: ')&&text.includes('Kerja: '))return readColumns(text)
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/\|\s*professional cv\s*[•·-]\s*page\s*\d+(?:\s*of\s*\d+)?$/i.test(x)),m=createModel(0,false),p=m.profile
 p.email=text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0]||''
 p.hp=text.match(/(?:\+62|08)[\d ()-]{7,17}/)?.[0]||''
 const heads=[/^(tentang saya|profil( singkat)?|ringkasan|summary|about me|profile)$/i,/^(pendidikan( formal)?|education)$/i,/^(pengalaman( kerja| profesional| magang)?|work experience|experience|employment history)$/i,/^(keahlian( utama)?|keterampilan|skills?|kompetensi)$/i,/^(proyek( dan organisasi)?|projects?|organisasi)$/i,/^(sertifikasi|certifications?|pelatihan)$/i]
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
 const skills=parts[4].join(',').split(/[,;•|]/).map(x=>x.trim()).filter(Boolean)
 if(skills.length)m.rows[4]=skills.map(skill=>({skill,category:'tech'}))
 m.k=parts[3].length?1:0;return m
}
function applyText(){
 const text=$('#raw').value.trim()
 if(!text||text.length>60000)return show('Periksa teks',note('Gunakan 1–60.000 karakter.'))
 const filled=active||model.photo||model.summary||model.vacancy||Object.values(model.profile).some(Boolean)||Object.values(model.rows).flat().some(row=>Object.values(row).some(Boolean))
 if(filled)return show('Ganti isi editor?',note('Perubahan yang belum disimpan akan hilang. Draf tersimpan tetap ada.')+row(btn('Batal','d.close()','')+btn('Ganti draf','d.close();useImport()')))
 useImport()
}
function useImport(){
 try{
  const next=parseCV($('#raw').value.trim())
  if(!next.profile.nama&&!next.profile.email&&!next.profile.hp&&!next.summary&&!Object.values(next.rows).flat().some(row=>Object.keys(row).length))return show('Teks belum dikenali',note('Tambahkan nama dan informasi CV, lalu coba lagi.'))
  const result=flatten(next)
  model=next;data=result;active=pending=null;tab=0;review=false;go('editor')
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
 const m=parseCV(raw.value.trim()),jobs=m.rows[3].filter(r=>r.position||r.company),count=n=>m.rows[n].filter(r=>Object.values(r).some(Boolean)).length
 const warnings=[]
 if(!raw.value.startsWith('Nama: ')&&!structuredCV(raw.value.trim()))warnings.push('Pola dokumen belum dikenali sepenuhnya. Periksa setiap bagian sebelum melanjutkan.')
 if(!m.profile.email)warnings.push('Email belum terbaca.')
 if((!jobs.length&&m.k===1)||jobs.some(j=>!j.company||!j.position||!j.from))warnings.push('Jabatan, perusahaan atau periode belum lengkap.')
 if(!count(2))warnings.push('Pendidikan belum terdeteksi.')
 if(!m.summary||/\b(EXPERIENCE|COMPETENCIES|EDUCATION)\b/.test(m.summary))warnings.push('Periksa batas profil singkat.')
 el.innerHTML='<h3>Tinjau hasil impor</h3>'+note(esc(warnings.join(' ')||'Cocokkan dengan CV asli. Hasil otomatis bisa keliru.'))+'<p>'+esc([m.profile.nama,m.profile.roleidn].filter(Boolean).join(' · '))+'</p><b>'+jobs.length+' pekerjaan · '+count(2)+' pendidikan · '+count(4)+' keahlian · '+count(6)+' pelatihan</b><details><summary>Profil, pendidikan, keahlian dan pelatihan</summary><p>'+esc([m.profile.email,m.profile.hp,m.profile.city,m.summary].filter(Boolean).join(' · '))+'</p>'+[2,4,5,6].flatMap(n=>m.rows[n].map(r=>'<p>'+esc(Object.values(r).filter(Boolean).join(' · '))+'</p>')).join('')+'</details>'+jobs.map(r=>'<p>'+esc([r.position,r.company,r.from,r.current?'Sekarang':r.to].filter(Boolean).join(' · '))+'<br>'+((r.note||'').split('\n').filter(Boolean).length)+' butir tugas</p><details><summary>Lihat tugas</summary><p style="white-space:pre-wrap">'+esc(r.note||'Belum terisi')+'</p></details>').join('')+'<small>Bagian yang meragukan dikosongkan. Perbaiki teks di atas atau sesuaikan isian di editor. Draf lama tetap ada hingga Anda mengonfirmasi penggantian.</small>'
 }catch{el.textContent='Teks belum bisa dipetakan. Periksa pemisah antarbagian.'}
}

// 020A. Use one conservative projection for both review and commit.
function parseCV(input){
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
   if(n===4&&(!r.skill||r.skill.length>70||school.test(r.skill)||company.test(r.skill)))continue
   if(n===5&&!r.project||n===6&&!r.cert)continue
   const key=normal(JSON.stringify(r))
   if(!seen.has(key)){seen.add(key);out.push(r)}
  }
  m.rows[n]=out.length?out:[{}]
 }
 return m
}
