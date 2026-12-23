function importer(){return split(panel('<h3>Impor CV</h3><input type=file accept=".pdf,.docx" onchange="extractCV(this.files[0])"><p id=msg>PDF teks atau DOCX hingga 5 MB. Dokumen dibaca di perangkat ini tanpa OCR.</p>'),panel('<label>Periksa teks atau tempel CV<textarea style="min-height:300px" id=raw></textarea></label>'+btn('Isi editor dari teks','applyText()')+note('Periksa nama, tanggal, dan pembagian entri di editor. Format dua kolom dapat terbaca tidak berurutan.')))}
async function extractCV(file){
 if(!file)return
 const msg=$('#msg'),raw=$('#raw')
 msg.textContent='Membaca…';raw.value=''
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
 raw.value+=(pdf.numPages===1&&columnText(items))||items.map(t=>t.str+(t.hasEOL?'\n':' ')).join('')+'\n'
 }}finally{await pdf.destroy()}
 }
 if(!raw.value.trim())throw Error()
 msg.textContent='Teks tersedia. Periksa email, jabatan, alamat dan periode sebelum lanjut.'
 }catch{raw.value='';msg.textContent='Tidak dapat membaca berkas. Gunakan PDF teks hingga 20 halaman, DOCX, atau tempel teks.'}
}
function parseCV(text){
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
 m.summary=parts[0].concat(parts[1]).join('\n')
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
  if(!next.profile.nama&&!next.profile.email&&!next.summary&&!Object.values(next.rows).flat().some(row=>Object.keys(row).length))return show('Teks belum dikenali',note('Tambahkan nama dan informasi CV, lalu coba lagi.'))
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
