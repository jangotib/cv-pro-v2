// Only explicitly labeled financial amounts are exempt from phone-like digit filtering.
function amount287(s,replace){
 return s.replace(/\b(?:Rp\.?|IDR|USD|EUR|GBP)[ \t]*[1-9]\d{0,2}(?:[.,]\d{3}){2,4}(?:[.,]\d{1,2})?(?![\d.,]\d|\w)/gi,replace)
}
function spelling285(text,en){
 const map=en?{experiance:'experience',managment:'management',recieve:'receive',responsiblities:'responsibilities',succesful:'successful',proffesional:'professional',maintainance:'maintenance',seperate:'separate',acheived:'achieved',teh:'the',acommodate:'accommodate',enviroment:'environment',developement:'development',sucessfully:'successfully'}:{portoflio:'portofolio',portofollio:'portofolio',restrukturiasi:'restrukturisasi',komersil:'komersial',debiturrr:'debitur',kualtas:'kualitas',menejemen:'manajemen',pengelolaanan:'pengelolaan',aktifitas:'aktivitas',analisa:'analisis',karir:'karier',resiko:'risiko',praktek:'praktik',ijin:'izin',mengoprasikan:'mengoperasikan',tanggungjawab:'tanggung jawab',kerjasama:'kerja sama',dikantor:'di kantor',dirumah:'di rumah',diperusahaan:'di perusahaan',kwalitas:'kualitas',efektifitas:'efektivitas',apotik:'apotek',sistim:'sistem',profesionalismee:'profesionalisme'}
 let result=text.replace(/(?<![\p{L}\d_-])\p{L}+(?![\p{L}\d_-])/gu,w=>{
  const k=w.toLowerCase()
  if(!Object.hasOwn(map,k)||w===w.toUpperCase())return w
  return w[0]===w[0].toUpperCase()?map[k][0].toUpperCase()+map[k].slice(1):map[k]
 })
 if(!en)result=result.replace(/\b([Dd]i) (lakukan|kelola|gunakan|peroleh|susun|terapkan|buat|berikan|kembangkan)\b/g,'$1$2')
 return result.replace(/\b(the|and|of|to|dan|di|dari|atas|yang|untuk) +\1\b/gi,'$1').replace(/(\p{L}) {2,}(?=\p{L})/gu,'$1 ').replace(/(\p{L}),+(?=\p{L})/gu,'$1, ').replace(/(\p{L}),{2,} /gu,'$1, ')
}
// New, close spelling candidates always require individual confirmation.
function near286(a,b,en){
 if(typeof a!=='string'||typeof b!=='string'||!/^[A-Z]?[a-z]{4,31}$/.test(a)||!/^[A-Z]?[a-z]{4,31}$/.test(b)||a===b||a[0]!==b[0])return false
 if(en&&/^(?:s|ed|d|ing|es)$/.test(b.startsWith(a)?b.slice(a.length):a.startsWith(b)?a.slice(b.length):''))return false
 if(en&&a.replace(/(?:e|ed|ing|s)$/,'')===b.replace(/(?:e|ed|ing|s)$/,''))return false
 if(!en&&a.replace(/(?:an|kan|i|nya)$/,'')===b.replace(/(?:an|kan|i|nya)$/,''))return false
 let i=0
 while(a[i]===b[i])i++
 if(a.length!==b.length)return a.slice(i+1)===b.slice(i)||b.slice(i+1)===a.slice(i)
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function safe285(x,en,line){
 if(/\b(?:[A-Z]{2,}|[a-z]+[A-Z]\w*)\b/.test(x.before+' '+x.after)||/\b(?:monitoring|cross-selling|payroll|trade finance|cash management|relationship manager|kaizen|troubleshooting|management|marketing|sales|accounting|finance|million|billion|juta|miliar|ribu|persen|percent)\b/i.test(x.before))return false
 if(x.category!=='Ejaan'||!x.before||!x.after||/[\d■@<>\[\]_%]/.test(x.before+x.after))return false
 if(/[\p{L}\d_-]/u.test(line[x.start-1]||'')||/[\p{L}\d_-]/u.test(line[x.end]||''))return false
 const pairs=en?{accomodate:'accommodate',sucess:'success',responsibilites:'responsibilities',liason:'liaison',achievment:'achievement',proficent:'proficient',speeling:'spelling',commited:'committed',knowlege:'knowledge',langauge:'language',hospitl:'hospital',mangement:'management',prodcution:'production',reponsible:'responsible'}:{kariernyaa:'kariernya',sekedar:'sekadar',standarisasi:'standardisasi',kreatifitas:'kreativitas',ketrampilan:'keterampilan',terimakasih:'terima kasih',kerjasamanya:'kerja samanya',profesionil:'profesional',kwalifikasi:'kualifikasi',kordinasi:'koordinasi'}
 return near286(x.before,x.after,en)||x.before!==x.after&&(spelling285(x.before,en)===x.after||Object.hasOwn(pairs,x.before)&&pairs[x.before]===x.after)
}
// Compact change detector for UI only. Billing and PDF rights remain server-side.
function stamp285(kind,body){
 const en=kind.endsWith('_en')
 if(kind.startsWith('cv')){
  if(en===englishSource28()||en&&model.pending18?.length)return ''
  body=JSON.stringify(titles18.map((_,i)=>cells18(i).map(c=>[c.k,en?c.text:c.r.id28?.[c.k]||'',c.r.current,c.r.to,c.r.level])))
 }else body=body??(kind.startsWith('email')?read18(true,en):model[kind])
 if(!body)return ''
 let a=1,b=7
 for(let i=0;i<body.length;i++){const n=body.charCodeAt(i);a=Math.imul(a^n,16777619);b=Math.imul(b+n,31)}
 return [body.length,a,b].join('-')
}
function mark285(kind,ok,body){
 model.translated285??={}
 if(ok)model.translated285[kind]=stamp285(kind,body)
 else delete model.translated285[kind]
}
function check285(doc){
 const kind=doc?docKey18(isMail,english15):lang?'cv_en':'cv_id'
 if(doc){remember18();if(!isMail&&model[kind]!==letter)return noticeC5('Simpan surat terlebih dahulu agar teks yang diperiksa sesuai draf.')}
 return proof24(kind,()=>d.close(),true)
}
function targetWarning6(text){
 const m=String(text).match(/\b(?:melampaui|melebihi|exceed(?:s|ed|ing)?|surpass(?:es|ed|ing)?)\b[^.!?\n%]{0,65}\b(?:targets?|kuota|quota)\b[^.!?\n%]{0,35}?\b(\d{3}(?:[.,]\d+)?)\s*%/i)
 if(!m)return ''
 const n=Number(m[1].replace(',','.'))
 return 'Periksa angka '+m[1]+'%. “Melampaui target sebesar '+m[1]+'%” berarti mencapai '+Number((100+n).toFixed(6))+'% dari target. Jika angka itu adalah realisasi, tulis “mencapai '+m[1]+'% dari target” atau “achieved '+n+'% of the target”. Cocokkan dengan rincian pengalaman.'
}
// Build 027D3. No text leaves the browser until the user chooses AI.
const proofCache24=new WeakMap()
// Typed placeholders are local to one line. No original value accompanies an AI request.
const marker28A=/\[\[(?:NUM|PCT|MONEY|STD|CODE)_[A-Z]+\]\]/g
function protect28A(text,values){
 if(text.includes('[[')||text.includes(']]'))return text.replace(/[\[\]\d%$€£]/g,'■')
 const pattern=/\b(?:ISO(?:\/(?:IEC|TS))?|IATF|OHSAS|IEC|SNI)\s*\d{3,6}(?:-\d+)?(?::\d{4})?\b|\b(?:5[RS](?:\s*\/\s*5[RS])?|K3(?:LH)?|SMK3|P3K|B2[BC]|HTML5|CSS3)\b|(?:\b(?:Rp\.?|IDR|USD|EUR|GBP)\s*|[$€£]\s*)\d+(?:[.,]\d+)*|\d+(?:[.,]\d+)*(?:[ \t]*%)?/gi
 return text.replace(pattern,(v,index)=>{
  if(/[\p{L}\d_]/u.test(text[index-1]||'')||/[\p{L}\d_]/u.test(text[index+v.length]||''))return '■'.repeat(v.length)
  const type=/%$/.test(v)?'PCT':/^(?:Rp|IDR|USD|EUR|GBP|[$€£])/i.test(v)?'MONEY':/^(?:ISO|IATF|OHSAS|IEC|SNI)/i.test(v)?'STD':/[a-z]/i.test(v)?'CODE':'NUM'
  let id='',n=values.size
  do{id=String.fromCharCode(65+n%26)+id;n=Math.floor(n/26)-1}while(n>=0)
  const key='[['+type+'_'+id+']]'
  values.set(key,v)
  return key
 })
}
function materialize28A(x,src){
 const ref=src.refs[x.i],line=src.rows[x.i]?.[1]
 if(!ref||!Number.isInteger(x.start)||!Number.isInteger(x.end)||x.start<0||x.end>line.length||x.start>=x.end||line.slice(x.start,x.end)!==x.before)throw Error('FORMAT')
 const tokens=t=>t.match(marker28A)||[]
 const clear=t=>t.replace(marker28A,'')
 const invalid=t=>/[\[\]■\p{N}%$€£]/u.test(clear(t))
 if(invalid(x.before)||invalid(x.after)||tokens(x.before).join()!==tokens(x.after).join())throw Error('FORMAT')
 for(const m of line.matchAll(marker28A)){
  if([x.start,x.end].some(pos=>pos>m.index&&pos<m.index+m[0].length))throw Error('FORMAT')
 }
 const expand=t=>t.replace(marker28A,k=>{if(!ref.values.has(k))throw Error('FORMAT');return ref.values.get(k)})
 const start=ref.offset+expand(line.slice(0,x.start)).length,before=expand(x.before),after=expand(x.after),end=start+before.length
 if(ref.f.text.slice(start,end)!==before)throw Error('FORMAT')
 return {...x,before,after,f:ref.f,start,end,source:src.rows[x.i][2]?.replace(marker28A,'■')}
}
// Only offer precise, reversible repairs. Never infer a quantity, denominator or credential.
function polish28A(text,code){
 let value=text
 if(code===1)value=value.replace(/^(?:Experienced\s+)?([A-Z][a-zA-Z&/-]*(?:\s+(?:[A-Z][a-zA-Z&/-]*|of|and)){0,7})\s+((?:(?:over|more than|nearly|at least) )?\d{1,2}\+? years?) (?:of experience )?(in|as|working|managing|supporting)\b/,
 (all,role,duration,prep)=>/\b(?:With|For|Of|Over|Nearly|Has|Spent|During|Last|Past|Since|After|Within|In|Than|The|Every)\b/i.test(role)?all:role+' with '+duration+' of experience '+prep)
 if(code===2)value=value.replace(/^Field[ -]?work Internship\b/i,'Internship')
 if([1,3,7,10,11].includes(code)){
  value=value.replace(/\b(reduc(?:e|ing|ed|es)|lower(?:ed|ing|s)?) (defect|reject|rejection|error|turnover) rate (?=(?:from|to|below|by|under)\b)/gi,'$1 the $2 rate ')
   .replace(/\b(Operated|Operate) ((?:[a-z-]+ ){0,4}assembly line)(?=,|\.|$)/g,(all,verb,obj)=>/^(?:a|an|the|our|one|each|this|their)\b/.test(obj)?all:verb+(/^[aeiou]/.test(obj)?' an ':' a ')+obj)
   .replace(/\broutine audit scores of (5[RS]) (above|over) (\d+(?:\.\d+)?%)/g,'scores $2 $3 on routine $1 audits')
 }
 return value
}
function compare28A(rows,refs,warnings){
 const limits=t=>[...t.matchAll(/\b(\d+(?:[.,]\d+)?)\s*%/g)].map(m=>{
  const s=t.slice(0,m.index).split(/[.!?;\n]/).pop().slice(-95).toLowerCase()
  const topic=(s.match(/\b(downtime|waktu henti|defect|cacat|reject|rejection|sales|penjualan|revenue|pendapatan|turnover|biaya|costs?|changeover|productivity|produktivitas|latency|latensi|efficiency|efisiensi|target|output|conversion|konversi)\b/g)||[]).pop()
  const bound=/\b(?:up to|as much as|hingga|maksimal|sampai|at most)\s*$/.test(s)
  return {n:Number(m[1].replace(',','.')),topic,bound}
 })
 const read=i=>limits(refs[i].f.text.slice(refs[i].offset).split(/[\r\n]/)[0])
 const work=rows.flatMap(([code],i)=>[3,7,10,11].includes(code)?read(i):[])
 for(const [i,[code]] of rows.entries()){
  if(code!==1)continue
  for(const x of read(i)){
   if(x.topic&&!x.bound&&work.some(y=>y.topic===x.topic&&y.n===x.n&&y.bound))
    warnings.push('Ringkasan · '+x.topic+' '+x.n+'% ditulis sebagai angka pasti. Di pengalaman ada batas maksimum. Jika merujuk hasil yang sama, pertahankan “hingga” atau “up to” di ringkasan.')
  }
 }
}
function collectProof24(kind){
 const en=kind.endsWith('_en'),cv=kind.startsWith('cv'),mail=kind.startsWith('email')
 const a=model.application23||{},p=model.profile,fields=[],rows=[],refs=[],warnings=[]
 const style27=writingContext27(cv),entries27=[]
 const hidden=[p.nama,p.hp,p.email,p.city,p.link,p.web,p.birth,p.address,a.recipient,a.addr,a.homeAddr,a.birth,a.recipient?.replace(/^(ibu|bapak|pak|bu)\s+/i,''),...Object.values(model.rows).flat().flatMap(r=>[r.number,r.url])]
 const literal287=x=>x.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const matcher287=xs=>new RegExp('(?<![\\p{L}\\d])(?:'+(xs.filter(x=>typeof x==='string'&&x.trim().length>1).sort((a,b)=>b.length-a.length).map(literal287).join('|')||'(?!)')+')(?![\\p{L}\\d])','giu')
 const locked=matcher287(hidden)
 const official=matcher287([a.org,...Object.values(model.rows).flat().flatMap(r=>[r.school,r.company,r.issuer,r.project]),'Google Sheets','Microsoft Excel','Coretax','Cross-Selling','Monitoring','Cash Management','Payroll','Trade Finance','Relationship Manager'])
 function mask(s){
  const hide=x=>'■'.repeat(x.length)
  if(/^(?:location|phone|name|address|residence|place and date of birth|tempat, tanggal lahir|nama|alamat|domisili|telepon|email|subjek|subject|dear|yth\.|kepada)\s*[:., ]|\b(?:nik|npwp|ktp|ttl|tanggal lahir|dob|paspor|passport|nomor rekening|no\.? rekening|rekening(?=\s*[:\d])|password|kata sandi|rahasia|confidential|jalan|jl\.|jln\.|rt\s*\d|rw\s*\d)\s*[:.\d -]/i.test(s.trim()))return hide(s)
  const clean=s.replace(locked,hide).replace(/\b(?:lahir|born|birth date|birthdate|tanggal lahir|tanggal kelahiran)\b.*$/gi,hide).replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|\b\d{1,2}[/-]\d{1,2}[/-]\d{4}\b|\[\[.*?\]\]/gi,hide)
  const check=amount287(clean,x=>' '.repeat(x.length).replace(/ /g,'~'))
  return check.replace(/(?:\+?\d[ .()-]*){8,}/g,hide).replace(/~+/g,(v,i)=>clean.slice(i,i+v.length))
 }
 function editable287(s){
  const hide=x=>'■'.repeat(x.length)
  return s.replace(official,hide).replace(/\b(?:[A-Z]{2,}[A-Z\d/-]*|\w*\d\w*)\b|\b[a-z]+[A-Z]\w*\b|\b\w+(?:[-/]\w+)+\b/g,hide)
 }
 function add(label,code,text,set,original='',stale=false,entry='0-0/Umum'){
  if(typeof text!=='string'||!text.trim())return
  const f={text,set,label,index:fields.length};fields.push(f)
  const lines=[...text.matchAll(/[^\r\n]+/g)].filter(m=>m[0].trim())
  const source=String(original||'').split(/\r?\n/).filter(s=>s.trim())
  const paired=!stale&&source.length===lines.length
  if(en&&(original||stale)&&!paired)warnings.push(label+(stale?' · Sumber berubah.':' · Jumlah baris berbeda.')+' Periksa kesesuaian makna secara manual.')
  for(const [j,m] of lines.entries()){
   const values=new Map(),s=mask(m[0],values)
   if(!/\p{L}/u.test(s.replace(marker28A,'')))continue
   const ref=paired?mask(source[j].trim()):''
   const row=[code,s]
   if(/\p{L}/u.test(ref)&&ref!==s)row.push(ref)
   rows.push(row);entries27.push(entry);refs.push({visible:editable287(s),f,offset:m.index,values,raw:m[0],original:paired?source[j].trim():''})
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
    if(englishSource28()){
     add(label+(i>1?' · '+(n+1):''),code,en?r[k]:r.id28?.[k],v=>{
      if(en)r[k]=v
      else{r.id28??={};r.id28[k]=v}
     },'',false,entry27(i,n,r))
     continue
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
  const reference=en&&!englishSource28()?(mail?read18(true,false):model.letter_id||''):''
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
  if(/\b\d+(?:[.,]\d+)?%\s+(?:per (?:shift|day|sif|hari)|setiap sif)/i.test(text.replace(/\b(?:by(?: up to)?|sebesar|hingga|under|below|di bawah)\s+\d+(?:[.,]\d+)?%/gi,'')))warnings.push(label+' · Persentase per periode belum menjelaskan acuannya. Jika sesuai fakta, tambahkan “dari target produksi” atau “of the production target”.')
  if(/\b(?:hingga|sampai)\s+\d+(?:[.,]\d+)?%/i.test(text)||/\b(?:reduc\w*|decreas\w*|lower\w*)\b[^.!?]{0,55}\bto \d+(?:[.,]\d+)?%/i.test(text))warnings.push(label+' · Pastikan arti persentase. “Menjadi” (to) menyatakan hasil akhir, “sebesar” (by) menyatakan perubahan, dan “hingga sebesar” (by up to) menyatakan batas perubahan.')
  if(/\b([\p{L}]{3,})[ \t]+\1\b/iu.test(text))warnings.push(label+' · Periksa kemungkinan kata berulang.')
  if(/[ \t]{3,}|[,;]{2,}|\uFFFD/.test(text))warnings.push(label+' · Periksa spasi, tanda baca berulang atau karakter rusak.')
  if(en&&/\b\d{1,2},\d{1,2}%/.test(text)||!en&&/\b\d{1,2}\.\d{1,2}%/.test(text))warnings.push(label+' · Periksa tanda desimal pada persentase sesuai bahasa dokumen.')
  if(en&&/\bSOPs?\s+ISO\s*\d/i.test(text))warnings.push(label+' · Periksa hubungan SOP dengan standar ISO. Bila keduanya berlaku, gunakan “in accordance with standard operating procedures and ISO … requirements”.')
  if(en&&/\b(?:daily|weekly|monthly)\s+output[^.!?\n]{0,45}\bper shift\b/i.test(text))warnings.push(label+' · Periksa periode output. Gunakan “per shift” untuk per sif atau “daily” untuk per hari sesuai sumber.')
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
 if(cv)compare28A(rows,refs,warnings)
 if(en&&cv){
  // Keep the existing input budget. Remove reference text first, never truncate the CV.
  if(JSON.stringify(rows).length>20000&&rows.some(r=>r.length===3)){
   for(const row of rows)row.length=2
   warnings.push('CV panjang. Pemeriksaan bahasa Inggris berjalan tanpa pembanding Indonesia.')
  }
  for(const [i,[,line,id]] of rows.entries()){
   const label=refs[i].f.label
   if(refs[i].original){
    const years=refs[i].original.match(/\b(?:lebih dari|lebih dr\.?|di atas)\s+(\d{1,2})\s+tahun\b/i)
    if(years&&new RegExp('\\b'+years[1]+' years?\\b','i').test(refs[i].raw)&&!new RegExp('(?:more than|over)\\s+'+years[1]+' years?\\b','i').test(refs[i].raw))
     warnings.push(label+' · Sumber menyebut “lebih dari '+years[1]+' tahun”. Periksa apakah perlu “over '+years[1]+' years” agar durasinya tetap sesuai.')
   }
   if(id&&/\bmahasiswa\s+(?:tingkat|tahun|semester)\s+akhir\b/i.test(id)&&!/\b(final[\s\u2010-\u2014-]+(?:year|semester)|senior|last (?:year|semester))\b/i.test(line))
    warnings.push(label+' · Pastikan status mahasiswa tingkat akhir tetap disebutkan.')
   if(id&&/\bthesis defen[cs]e\b/i.test(line)&&!/\b(skripsi|tesis|thesis|disertasi|tugas akhir)\b/i.test(id))
    warnings.push(label+' · Periksa istilah “thesis defense”. Apakah sumber menyebut sidang skripsi atau tesis?')
  }
 }
 const context287=[]
 if(cv)for(const i of [2,3,5,6])model.rows[i].forEach((r,n)=>{
  const label=mask([r.company||r.school||r.issuer||r.project,r.from,r.current?'Present':r.to].filter(Boolean).join(' · ').replace(/\s+/g,' '))
  if(label&&/\p{L}/u.test(label))context287.push({line:label,entry:entry27(i,n,r)})
 })
 return {context287,fields,rows,refs,style27,entries27,warnings:[...new Set(warnings)],key:JSON.stringify(['028B7',context287,kind,style27,entries27,fields.map(f=>f.text),rows,warnings,cv?null:[a.org,a.role,a.recipient,a.docs,a.addr,a.birth,a.homeAddr]])}
}
async function fingerprint24(key){
 try{
  if(!auth||!client)return ''
  const uid=(await client.getSession()).data.session.user.id
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([uid,key])))
  return 'cvp-proof27d3-'+Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
 }catch{return ''}
}
async function proof24(kind,next,force=false){
 const hint=!force&&kind.startsWith('cv')?hintG2(englishSource28()):''
 function directG2(){
  if(hint){
   const box=document.createElement('div')
   box.setAttribute('role','status');box.textContent=hint
   box.style.cssText='position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;padding:12px;border-radius:12px;background:#152e68;color:white;z-index:10000;pointer-events:none'
   document.body.append(box);setTimeout(()=>box.remove(),4500)
  }
  return next()
 }
 if(!force&&model.translated285?.[kind]&&model.translated285[kind]===stamp285(kind))return directG2()
 const draft=model,route=location.hash,mail=kind.startsWith('email'),cv=kind.startsWith('cv'),en=kind.endsWith('_en')
 const context='proof24_'+kind
 const cache=proofCache24.get(model)||new Map()
 proofCache24.set(model,cache)
 let src=collectProof24(kind)
 for(const r of src.rows)r.length=2

 const paired=src.rows.some(r=>r[2])
 const offered=src.rows.map((row,i)=>({row,i,entry:src.entries27[i]})).concat(src.context287.map(c=>({row:[14,c.line],i:-1,entry:c.entry})))
 const previewRows=offered.map(({row,i},n)=>'<label style="display:flex;align-items:flex-start;gap:10px;padding:8px 0"><input type="checkbox" style="width:auto" checked id="send287-'+n+'"><span>'+(i<0?'<b>Konteks saja · </b>':'')+esc(row[1])+'</span></label>').join('')
 const guidance=en?'Spelling dan typo saja. ':'Mengacu pada EYD V dan kata baku KBBI. '
 if(!force&&cache.get(kind)===src.key)return directG2()
  let partial287=false,expected=src.key,changes=[],cost=0,quote,done=false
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
 if(!force&&checked){cache.set(kind,expected);return directG2()}
 const fixes=[]
 if(saved?.key!==expected)for(const [i,[code]] of src.rows.entries()){
  const {f,offset}=src.refs[i],raw=f.text.slice(offset).split(/[\r\n]/)[0]
  // Check visible fragments. Restore private spans from the original, never from AI.
  const visible=src.refs[i].visible
  if(visible.length!==raw.length)continue
  const fixed=visible.replace(/■+|[^■]+/g,(v,pos)=>v.startsWith('■')?raw.slice(pos,pos+v.length):spelling285(v,en))
  if(raw!==fixed)fixes.push({f,offset,raw,fixed})
 }
 window.fix28A=i=>{
  if(done||!current()||inFlight||!fixes[i])return
  const {f,offset,raw,fixed}=fixes[i]
  done=true
  f.set(f.text.slice(0,offset)+fixed+f.text.slice(offset+raw.length))
  sync();renderPage();d.close()
  return proof24(kind,next,force)
 }
 const title=(cv?'CV':mail?'Email':'Surat lamaran')+' · '+(en?'English':'Bahasa Indonesia')
 const end=force?'Selesai':mail?'Salin badan email':'Lanjut Unduh PDF'
 function proceed(){
  if(done)return
  if(!current())return show('Dokumen berubah',note('Buka kembali dokumen terbaru.'))
  if(cache.get(kind)?.key===expected&&!partial287)remember(expected)
  done=true;d.close();next()
 }
 const skip=()=>btn(force?'Tutup':mail?'Lewati & Langsung Salin':'Lewati & Langsung Unduh','finishProof24()','')
 window.finishProof24=proceed
 show(en?'Periksa Ejaan & Typo':'Periksa Ejaan & Kata Baku',
 '<div style="overflow-wrap:anywhere"><b>'+title+'</b>'+(hint?note(esc(hint)):'')+'<p>'+guidance+'Periksa ejaan, spasi dan tanda baca tanpa menulis ulang kalimat. Anda memilih koreksi yang diterapkan.</p>'+
 src.warnings.filter(w=>/spasi|kata berulang|tanda baca/i.test(w)).map(note).join('')+
 (fixes.length?'<h3>Saran ejaan tanpa kredit</h3><p>Pilih perbaikan sebelum pemeriksaan AI. Bagian yang disamarkan tetap dipertahankan. Teks asli tetap dipakai jika Anda melewati saran.</p>'+fixes.map(({f,raw,fixed},i)=>'<div class=item><b>'+esc(f.label)+'</b><p><del>'+esc(raw)+'</del></p><p>'+esc(fixed)+'</p>'+mini('Terapkan saran','fix28A('+i+')')+'</div>').join(''):'')+
 '<div id=quote24 role=status>Memeriksa saldo…</div><details open><summary>Tinjau data untuk AI</summary><p>Hapus centang baris berisi data pribadi atau rahasia. Baris yang tidak dicentang tetap ada di dokumen.</p><div style="max-height:32vh;overflow:auto">'+previewRows+'</div></details>'+
 '<p>AI menerima teks terpilih termasuk angka, nominal, istilah teknis, konteks industri dan jenis bagian. Tanda ■ menyamarkan data yang dikenali. Periksa kembali sebelum mengirim. Hasil valid tanpa temuan tetap dikenai tarif.</p>'+row('<span id=check24></span>'+skip())+'</div>')
 const status=$('#quote24'),button=$('#check24')
 if(!auth||!cfg.ai){status.textContent='AI memerlukan akun aktif. Anda tetap bisa melanjutkan.';return}
 if(!src.rows.length){status.textContent='Teks kosong atau melampaui batas pemeriksaan. Silakan lanjut tanpa AI.';return}
 if(saved?.key!==expected)api('/selection',{action:'ats',context}).then(q=>{
  if(!status.isConnected||done)return
  if(!q.proof287){status.textContent='Pemeriksaan belum tersedia. Anda bisa melanjutkan tanpa AI.';return}
  if((paired&&!cv&&!q.pairedDocs27)||(q.context27!==true&&(paired||src.rows.some(r=>r[0]>8)))){status.textContent='Pemeriksaan belum tersedia. Anda bisa melanjutkan tanpa AI.';return}
  if(q.proof24&&!q.labels?.length){status.textContent='Pemeriksaan belum tersedia. Anda bisa melanjutkan tanpa AI.';return}
  if(!q.proof24||!(q.unlimited?q.cost===0:Number.isInteger(q.cost)&&q.cost>=1&&q.cost<=250))throw Error()
  const price=q.cost
  quote=q
  status.textContent=(q.unlimited?'Saldo admin ∞':'Saldo '+q.balance+' kredit')
  if(!q.unlimited&&q.balance<price){status.textContent+=' · Kredit tidak cukup.';return}
  button.innerHTML=detailsC5(q)+btn('Periksa dengan AI · '+(q.unlimited?'Admin':price+' kredit'),'runProof24()')
 }).catch(()=>status.textContent='Pemeriksaan belum tersedia. Silakan lanjut tanpa AI.')
 window.runProof24=async()=>{
  if(done||!quote||inFlight||!status.isConnected)return
  if(!current())return show('Dokumen berubah',note('Buka kembali dokumen terbaru.'))
  const selected=offered.filter((o,n)=>$('#send287-'+n)?.checked)
  if(!selected.some(o=>o.i>=0))return noticeC5('Pilih minimal satu baris teks untuk diperiksa.')
  partial287=selected.length!==offered.length
  const payload=JSON.stringify(selected.map(o=>o.row))
  if(selected.length>450||payload.length>(cv?20000:8000))return noticeC5('Kurangi jumlah baris yang dipilih.')
  const req={id:crypto.randomUUID(),action:'ats',context,text:payload,style27:src.style27,...(cv?{entries27:selected.map(o=>o.entry)}:{}),consent:true,cost:quote.cost,approved:quote.labels}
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
   changes=JSON.parse(res.text).map(x=>({...x,i:selected[x.i]?.i})).filter(x=>src.rows[x.i]&&!src.refs[x.i].visible.slice(x.start,x.end).includes('■')&&safe285(x,en,src.rows[x.i][1])).map(x=>materialize28A(x,src))
   if(changes.some((x,i)=>changes.slice(0,i).some(y=>y.f===x.f&&x.start<y.end&&x.end>y.start)))throw Error('FORMAT')
   if(!waiting.isConnected||!d.open){
    if(!partial287)cache.set(kind,{key:expected,changes,cost})
    return
   }
   review()
  }catch(e){
   const code=e.message
   if(code==='FILTERED'){
    if(waiting.isConnected&&d.open)show('Tidak ada saran yang bisa diterapkan',note('AI mengirim saran yang tidak dapat diterapkan dengan aman. Teks tidak berubah. Kredit dikembalikan.')+row(btn('Kembali ke pemeriksaan','retry286()')+skip()))
    window.retry286=()=>{d.close();proof24(kind,next,true)}
    return
   }
   const detail=({FORMAT:'Format jawaban AI tidak dapat dibaca. Teks asli tetap tersimpan.',TRUNCATED:'Jawaban AI terpotong.',RATE:'Batas permintaan penyedia tercapai.',LIMIT:'Kuota model atau anggaran harian tercapai.',KEY:'Penyedia menolak kunci atau akses API.',MODEL:'Model tidak tersedia.',NETWORK:'Koneksi Worker ke penyedia gagal atau melewati batas waktu.',PROVIDER:'Penyedia tidak memberi hasil.',UPSTREAM:'Penyedia mengalami gangguan.',HTTP_400:'Model menolak format permintaan.',HTTP_422:'Model menolak parameter pemeriksaan.'})[code]||(/^HTTP_\d{3}$/.test(code)?'Kesalahan layanan penyedia.':'')
   const msg=detail?(code==='RATE'?'Layanan sedang ramai. Coba lagi nanti. ':code==='FORMAT'?'Koreksi belum dapat diterapkan. Teks asli tetap tersimpan. ':'Pemeriksaan belum berhasil. Coba lagi nanti. ')+(quote.unlimited?'Saldo admin tidak dipotong.':'Kredit dikembalikan.'):({'402':'Saldo tidak cukup.','409':'Tarif atau status berubah. Buka kembali pemeriksaan.','422':'Periksa kembali teks yang dipilih.','503':'Pemeriksaan sementara belum tersedia.'})[code]||'Koneksi terputus atau hasil tidak dapat dibaca. Periksa saldo dan riwayat.'
   window.retryC5=()=>{d.close();proof24(kind,next,force)};if(waiting.isConnected&&d.open)show('Pemeriksaan tertunda',note(esc(msg))+row(btn('Coba lagi','retryC5()')+skip()))
  }finally{if(inFlight===req)inFlight=null}
 }
 const bulk=x=>x.category==='Ejaan'&&spelling285(x.before,en)===x.after&&
   /^\p{L}+$/u.test(x.before)&&/^\p{L}+$/u.test(x.after)
 function review(){
  if(!partial287)cache.set(kind,{key:expected,changes,cost})
  const pending=changes.filter(x=>!x.state)
  const individual=pending.some(x=>!bulk(x))
  const card=x=>{
   const i=changes.indexOf(x)
   const from=x.f.text.lastIndexOf('\n',x.start-1)+1,to=x.f.text.indexOf('\n',x.end)
   let context=x.f.text.slice(from,to===-1?undefined:to)
   for(const edit of changes.filter(y=>y.f===x.f&&(x===y||y.state==='yes')&&y.start>=from&&y.end<=from+context.length).sort((a,b)=>b.start-a.start))
    context=context.slice(0,edit.start-from)+edit.after+context.slice(edit.end-from)
   return '<div class=item style="overflow-wrap:anywhere"><b>'+esc(x.category)+' · '+esc(x.f.label)+'</b>'+(x.source?'<p><small>Sumber Indonesia · '+esc(x.source)+'</small></p>':'')+'<p><del>'+esc(x.before)+'</del> → <strong>'+esc(x.after)+'</strong></p><p>'+esc(x.reason)+'</p><details><summary>Lihat dalam kalimat</summary><p>'+esc(context)+'</p></details>'+row(btn('Terapkan','decide24('+i+',true)')+mini('Abaikan','decide24('+i+',false)'))+'</div>'
  }
  show('Hasil pemeriksaan',note(title+' · '+cost+' kredit · '+(changes.length?pending.length+' saran tersisa':'Tidak ada koreksi ejaan yang disarankan.'))+
   collectProof24(kind).warnings.filter(w=>/spasi|kata berulang|tanda baca/i.test(w)).map(note).join('')+(individual?note('Tinjau saran satu per satu. Hanya koreksi ejaan satu kata yang dapat diterapkan sekaligus.'):'')+pending.map(card).join('')+row((pending.some(bulk)?btn(individual?'Terapkan semua ejaan':'Terapkan Semua','decide24(-1,true)'):'')+btn(end,'finishProof24()','')))
 }
 window.decide24=(i,apply)=>{
  if(done||!current())return show('Dokumen berubah',note('Koreksi tidak diterapkan.'))
  const chosen=changes.filter((x,j)=>!x.state&&(i===-1?bulk(x):i===j))
  if(apply){
   const edits=new Map()
   for(const f of new Set(chosen.map(x=>x.f))){
    let value=f.text
    for(const x of changes.filter(x=>x.f===f&&(x.state==='yes'||chosen.includes(x))).sort((a,b)=>b.start-a.start))value=value.slice(0,x.start)+x.after+value.slice(x.end)
    if(mail&&mailBody27(value)!==value)return noticeC5('Subjek harus tetap terpisah dari badan email.')
    if(!cv&&!mail&&(value.length>5000||CVP.letterPages(value).length>1))return noticeC5('Surat melebihi satu halaman. Pilih koreksi lain.')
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
// Shared by translation preview and optional local review. Never mutate the source.
function english281(text,code,source=''){
 let s=polish28A(text,code)
 if(code===2&&/^(?:Praktik Kerja Lapangan|PKL|Magang)\b/i.test(source.trim())&&!/\b(?:SMK|SMA|industri)\b/i.test(source))
  s=s.replace(/,\s*(?:SMK|SMA)\s+[a-z &-]+,\s*[a-z &-]+ industry\.?$/i,'')
 if(code===3||code===5){
  const past={Perform:'Performed',Conduct:'Conducted',Prepare:'Prepared',Assist:'Assisted',Ensure:'Ensured',Contribute:'Contributed',Manage:'Managed',Monitor:'Monitored',Provide:'Provided',Operate:'Operated',Record:'Recorded',Document:'Documented',Coordinate:'Coordinated',Assess:'Assessed',Administer:'Administered'}
  s=s.replace(/^([•*-]?\s*)([A-Z][a-z]+)\b(?! and | or )/,(_,p,w)=>p+(Object.hasOwn(past,w)?past[w]:w))
 }
 if([1,3,7,11].includes(code)){
  s=s.replace(/\bpost-major surgery care\b/gi,'postoperative care following major surgery')
   .replace(/\b(Record|Recorded) patient condition progress accurately and timely\b/g,(_,v)=>(v==='Record'?'Document':'Documented')+' patient progress accurately and on time')
 }
 if(code===7||code===9){
  // Only routine duties. Do not convert a dated milestone or a completed result.
  const routine=/^(?:[•*-]\s*)?(?:mengoperasikan|melakukan|menjalankan|menyusun|membimbing|mengelola|memantau|menangani|memeriksa|melayani|menyiapkan|mengawasi|mengajar|menganalisis|memelihara|mengkoordinasikan|mengoordinasikan)\b/i.test(source.trim())
  const completed=/\b(?:berhasil|telah|selesai|completed|successfully|once|previously|formerly|(?:in|pada|tahun|by) (?:19|20)\d\d|last year|tahun lalu)\b/i.test(source+' '+s)
  if(routine&&!completed){
   const verbs=new Map(('Operated:Operate Conducted:Conduct Performed:Perform Prepared:Prepare Trained:Train Coached:Coach Managed:Manage Supervised:Supervise Maintained:Maintain Monitored:Monitor Handled:Handle Reviewed:Review Inspected:Inspect Assisted:Assist Led:Lead Served:Serve Coordinated:Coordinate Analyzed:Analyze Taught:Teach Processed:Process Provided:Provide Developed:Develop Oversaw:Oversee Compiled:Compile').split(' ').map(t=>t.split(':')))
   s=s.replace(/^([•*-]?\s*(?:[A-Za-z &/-]{2,45}:\s*)?)([A-Z][a-z]+)\b(?: and ([a-z]+)\b)?/,(all,p,a,b)=>{
    if(!verbs.has(a))return all
    const next=b&&verbs.get(b[0].toUpperCase()+b.slice(1))
    if(b&&!next)return all
    const first=a==='Trained'&&/membimbing/i.test(source)?'Coach':verbs.get(a)
    return p+first+(next?' and '+next.toLowerCase():'')
   })
  }
 }
 if([1,3,7,10,11].includes(code)){
  s=s.replace(/\broutine audit scores (?:of )?(5[RS](?:\/5[RS])?) (above|over) (\d+(?:\.\d+)?%)/gi,'routine $1 audit scores $2 $3')
   .replace(/\bsafety-procedure standards \(K3\)/gi,'occupational health and safety procedures (K3)')
   .replace(/\bmachine-issue logs\b/gi,'machine issue logs')
   .replace(/\braw-material verification\b/gi,'raw material verification')
   .replace(/\bstandard (ISO \d{4,5}:\d{4})\b/g,'$1 standards')
  if(/troubleshooting|pemecahan masalah/i.test(source)&&/mesin|machine|equipment/i.test(source+' '+s))s=s.replace(/\bbasic problem-solving\b/g,'basic troubleshooting')
 }
 if(code===4){
  s=s.replace(/\bIndustr(?:y|ial) K3 Procedures\b/g,'Industrial Health and Safety Procedures (K3)')
    .replace(/\bUse of PPE\b/g,'Proper Use of Personal Protective Equipment (PPE)')
    .replace(/\bOEE Recording\b/g,'OEE Tracking')
 }
 if(code===6){
  s=s.replace(/\bBasic Industry Safety (?:&|and) Health Training \(K3\)/gi,'Basic Industrial Safety and Health Training (K3)')
   .replace(/^Implementation (5R\/5S|5S|5R) (&|and) (.+) Certificate$/,'Certificate in $1 Implementation $2 $3')
 }
 return s
}
