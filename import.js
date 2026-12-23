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
 raw.value+=items.map(t=>t.str+(t.hasEOL?'\n':' ')).join('')+'\n'
 }}finally{await pdf.destroy()}
 }
 if(!raw.value.trim())throw Error()
 msg.textContent='Teks tersedia. Periksa sebelum lanjut.'
 }catch{raw.value='';msg.textContent='Tidak dapat membaca berkas. Gunakan PDF teks hingga 20 halaman, DOCX, atau tempel teks.'}
}
function parseCV(text){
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
