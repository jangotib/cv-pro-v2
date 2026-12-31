function sourceButton286(i,n,k){
 return '<button type="button" class="mini" id="src286-'+i+'-'+n+'-'+k+'" onclick="editSource286('+i+','+n+',\''+k+'\')">Edit teks Indonesia</button>'
}
function editSource286(i,n,k){
 const draft=model,r=rows18(i)[n],old=r[k]||'',id='src286-'+i+'-'+n+'-'+k
 const opened=[...document.querySelectorAll('.english23')].map(el=>el.open)
 show('Edit teks Indonesia',note('Perubahan disimpan di CV Indonesia. Terjemahan otomatis untuk baris yang berubah perlu diperbarui. Suntingan Inggris manual tetap disimpan.')+
 '<label>'+esc(titles18[i]+' · '+names18[k])+'<textarea id="source286" style="width:100%;min-height:200px">'+esc(old)+'</textarea></label><p id="sourceHint286" role="alert"></p>'+row(btn('Simpan perubahan','saveSource286()')+btn('Batal','d.close()','')))
 $('#source286').focus()
 window.saveSource286=()=>{
  const value=$('#source286').value.trim()
  if(!value||/__CV\d+__/i.test(value))return $('#sourceHint286').textContent='Isi teks tanpa kode penanda terjemahan.'
  if(inFlight||draft!==model||rows18(i)[n]!==r||(r[k]||'')!==old)return noticeC5('Draf berubah. Buka kembali kolom ini.')
  if(value!==old.trim()){
   r[k]=value
   if(model.translated285)delete model.translated285.cv_en
   sync()
  }
  d.close();renderPage()
  document.querySelectorAll('.english23').forEach((el,j)=>el.open=opened[j])
  document.getElementById(id)?.focus()
 }
}
// Local display labels, independent of the AI provider. Keep names like Java and Go intact.
const lang282=new Map(Object.entries({
 indonesia:'Indonesian',inggris:'English',jepang:'Japanese',korea:'Korean',mandarin:'Mandarin',tionghoa:'Chinese',cina:'Chinese',arab:'Arabic',jerman:'German',prancis:'French',perancis:'French',spanyol:'Spanish',italia:'Italian',portugis:'Portuguese',belanda:'Dutch',rusia:'Russian',melayu:'Malay',jawa:'Javanese',sunda:'Sundanese',bali:'Balinese',madura:'Madurese',minang:'Minangkabau',turki:'Turkish',thailand:'Thai',thai:'Thai',vietnam:'Vietnamese',hindi:'Hindi',kanton:'Cantonese'
}))
function label282(s,language=true){
 const levels={'pemula':'Beginner','dasar':language?'Elementary':'Basic','menengah':'Intermediate','menengah atas':'Upper-intermediate','mahir':'Advanced','fasih':'Fluent','penutur asli':'Native','bahasa ibu':'Native','ahli':'Expert','terampil':'Skilled','sangat mahir':'Highly skilled','profesional tertulis':'Professional writing','lisan dan tulisan':'spoken and written','aktif':'Regular use','pasif':'Passive'}
 return s.replace(/\b(menengah atas|sangat mahir|penutur asli|bahasa ibu|profesional tertulis|lisan dan tulisan|pemula|dasar|menengah|mahir|fasih|ahli|terampil|aktif|pasif)\b/gi,w=>levels[w.toLowerCase()])
}
function language282(text,explicit=false){
 return text.replace(/\b(?:Bahasa Indonesia|Indonesian)\s*[·–—:-]\s*(?:aktif|active use|regular use)(?=\s*(?:$|[,;\n]))/gi,'Indonesian').replace(/([·:–—(]\s*)(aktif|menengah atas|menengah|pemula|dasar|mahir|penutur asli|fasih|pasif)(?=\s*(?:\(|\)|$|[,;\n]))/gi,(_,sep,l)=>sep+label282(l)).split(/(\n|[,;])/).map(v=>{
  const m=v.match(/^(\s*(?:[•*-]\s*)?)(?:(bahasa)\s+)?([a-z]+)(\s*(?:[(:·—–/-].*)?)$/i)
  if(!m)return v
  const name=lang282.get(m[3].toLowerCase())
  if(!name||(!m[2]&&!explicit&&!/^(?:inggris|jepang|jerman|prancis|perancis|spanyol|arab|belanda|korea)$/i.test(m[3])))return v
  return m[1]+name+label282(m[4])
 }).join('')
}
// English entries travel with the source row, including when rows move.
const titles18=['Professional Title','Professional summary','Education','Work experience','Skills','Organizations & Projects','Certifications']
const keys18=[['roleidn'],['summary'],['major','note'],['position','team','note','result'],['skill'],['position','note'],['cert']]
const names18={roleidn:'Professional Title',summary:'Professional summary',major:'Field of study',position:'Position',team:'Department',skill:'Skill',cert:'Certificate',result:'Achievements',note:'Description'}
function rows18(i){return i===0?[model.profile]:i===1?[model]:model.rows[i]}
function legacy18(i){return model.english?.[i]?.trim()&&!model.fields18?.[i]}
function field18(r,k){
 const src=String(r[k]||'').trim(),cell=r.en18?.[k]
 const local=v=>k==='skill'?language282(v,r.category==='language'):v
 if(englishSource28())return {src,text:local(src)}
 if(cell?.manual)return {src,text:local(cell.text),changed:cell.src!==src}
 const lines=src.split(/\n+/).filter(Boolean).map(s=>s.trim())
 const text=lines.map((s,j)=>cell?.lines?.[j]?.[0]===s?local(cell.lines[j][1]):local(s)!==s?local(s):'')
 return {src,lines,text:text.join('\n'),unresolved:lines.filter((_,j)=>!text[j]),values:text}
}
function cells18(i){
 return rows18(i).flatMap((r,n)=>keys18[i].map(k=>({r,n,k,...field18(r,k)})))
}
function build18(i){
 const rows=rows18(i).map(r=>{
  const t={...r}
  for(const k of keys18[i])t[k]=field18(r,k).text
  if(t.degree)t.degree=t.degree.replace(/^([DS])-([1-4])$/,'$1$2')
  if(t.level){
   t.level=label282(t.level,t.category==='language').replace(/^Active use$/i,'Regular use')
   if(i===4&&/^Indonesian$/i.test(t.skill?.trim())&&/^Regular use$/i.test(t.level.trim()))t.level=''
   if(i===4&&t.skill?.toLowerCase().endsWith(' · '+t.level.toLowerCase()))t.level=''
  }
  return t
 })
 return i<2?rows[0][keys18[i][0]]:rows.map(r=>formatRecord(r,i,'en')).filter(Boolean).join('\n\n')
}
// Convert only the active draft. Keep the importer schema and opaque legacy sections intact.
function mergeJobsC4(m){
 const join=items=>items.filter(Boolean).join('\n')
 for(const r of m?.rows?.[3]||[]){
  if(!r.result&&!r.id28?.result&&!r.en18?.result)continue
  const src=[r.note||'',r.result||'']
  if(r.en18?.note||r.en18?.result){
   const cells=[r.en18.note,r.en18.result]
   const parts=src.map((v,i)=>v.trim().split(/\n+/).filter(Boolean).map(s=>s.trim()))
   const pairs=parts.map((lines,i)=>lines.map((line,n)=>{
    const old=cells[i]?.lines?.[n]
    return old?.[0]===line?old:[line,'']
   }))
   if(cells.some(c=>c?.manual)){
    const text=join(cells.map((c,i)=>c?.manual?c.text:pairs[i].map(p=>p[1]).join('\n')))
    const partial=cells.some((c,i)=>c?.manual?src[i].trim()&&!c.text?.trim():pairs[i].some(p=>!p[1]))
    const stale=cells.some((c,i)=>c?.manual?c.src!==src[i].trim():pairs[i].some(p=>!p[1]))
    r.en18.note={manual:true,text,partial,src:stale?null:join(src).trim()}
   }else r.en18.note={lines:pairs.flat()}
   delete r.en18.result
  }
  if(m.source28==='en'&&src.some((s,i)=>s.trim()&&!r.id28?.[['note','result'][i]]?.trim())&&(r.id28?.note||r.id28?.result))r.reviewIDC4=true
  if(r.id28?.result){
   r.id28.note=join([r.id28.note,r.id28.result])
   delete r.id28.result
  }
  r.note=join(src)
  delete r.result
 }
}
function sync18(){
 mergeJobsC4(model)
 if(englishSource28())titles18.forEach((_,i)=>activate18(i))
 if(model?.english?.[4]&&legacy18(4))model.english[4]=language282(model.english[4])
 if(!model?.fields18?.[4]&&!legacy18(4)&&model?.rows?.[4]?.some(r=>r.skill)&&model.rows[4].every(r=>!r.skill||field18(r,'skill').text.trim()))activate18(4)
 if(!model?.fields18)return
 model.english??={}
 const pending=[]
 titles18.forEach((name,i)=>{
  if(!model.fields18[i])return
  model.english[i]=build18(i)
  if(cells18(i).some(c=>c.unresolved?.length||c.r.en18?.[c.k]?.partial&&!englishSource28()))pending.push(name)
 })
 model.pending18=pending
}
function activate18(i){model.fields18??={};model.fields18[i]=true}
function write18(i,n,k,value){
 const r=rows18(i)[n];activate18(i);r.en18??={}
 if(value.trim())r.en18[k]={manual:true,text:value,src:String(r[k]||'').trim()}
 else delete r.en18[k]
 refresh()
}
function indonesia19(){lang=0;sync();renderPage()}
function open18(requestAI=false){
 lang=1
 if(englishSource28()){sync();renderPage();return}
 titles18.forEach((_,i)=>{if(!legacy18(i))activate18(i)})
 sync();renderPage()
 if(requestAI===true&&model.pending18?.length)askTranslation()
}
function editor18(){
 const controls=titles18.map((name,i)=>{
  const old=legacy18(i)
  const fields=old?'<label>'+name+' · Saved text<textarea style="width:100%" oninput="setEn('+i+',this.value);refresh()">'+esc(model.english[i])+'</textarea></label>':rows18(i).map((r,n)=>{
   const fixed=i<2?'':[r.school,r.company,r.project,r.issuer,r.city,r.from,r.current?'Present':r.to,r.number,r.grade,r.url].filter(Boolean).join(' · ')
   return (fixed?'<p><b>'+esc(fixed)+'</b></p>':'')+keys18[i].map(k=>{
    const c=field18(r,k)
    if(!c.src&&!c.text&&i>=2)return ''
    return '<label style="display:block;margin:12px 0">'+(i===3&&k==='note'?'Job description and achievements':names18[k])+(r.en18?.[k]?.partial?' · Partial translation — complete this field':c.changed?' · Source changed':c.unresolved?.length?' · Pending':r.en18?.[k]?.manual?' · Manual':'')+'<small style="display:block;white-space:pre-line">'+esc(c.src)+'</small><textarea style="width:100%;min-height:65px" oninput="write18('+i+','+n+',\''+k+'\',this.value)">'+esc(c.text)+'</textarea></label>'+sourceButton286(i,n,k)
   }).join('')
  }).join('')
  return '<details '+(manual23||i===0?'open':'')+' class="item english23"><summary><b>'+name+(model===reviewedG&&i===2&&flagsG(model)[1]?' ⚠ Institution missing':'')+'</b></summary>'+fields+mini(old?'Replace saved text with translated fields':'Translate section','askTranslation('+i+')')+'</details>'
 }).join('')
 return split(panel('<h3>Edit English CV</h3>'+note('Type your English version for free or translate unfinished lines with AI. Review the cost before sending.')+row(btn('Translate pending lines','askTranslation()')+btn('Bahasa Indonesia','indonesia19()',''))+controls+btn('Save draft',"login('akun')")+englishNav23()),preview())
}
function guard18(text,extras=[]){
 // Keep standard editions and alphanumeric identifiers intact. Without this,
 // 5R/5S becomes two unrelated numbers and ISO editions become a ratio.
 const identifiers=text.match(/\b(?:(?:ISO(?:\/(?:IEC|TS))?|IATF|OHSAS|IEC|SNI(?:\s+ISO)?)\s+\d{3,6}(?:-\d+)?(?::\d{4})?|5[RS](?:[ \t]*\/[ \t]*5[RS])?|K3(?:LH)?|SMK3|P3K|B2[BC]|HTML5|CSS3|ISO\d{4}(?::\d{4})?)\b/gi)||[]
 // Keep contact-like strings, dates of birth and long identifiers local.
 const sensitive=text.match(/(?:\+?\d[ .()-]*){7,}\d|\b\d{1,2}[-/]\d{1,2}[-/]\d{4}\b/g)||[]
 const profile=model.profile
 const part=protect14(text,[...extras,...identifiers,...sensitive,profile.hp,profile.email,profile.web,profile.link]),raw=part.values.slice()
 part.text=part.text.replace(/__CV\d+__|\bGoogle Analytics 4\b|\b(?:IDR|Rp\.?)\s*\d+(?:[.,]\d+)*(?:\s*(?:juta|miliar|milyar|ribu|triliun|million|billion|thousand))?\b|\d+(?:[.,]\d+)*%?/gi,(s,at,input)=>{
  if(/^__CV/.test(s))return s
  // Expose only short professional quantities with contextual evidence.
  const left=input.slice(0,at),right=input.slice(at+s.length)
  if(s.replace(/\D/g,"").length<8&&!/[\w@/-]$/.test(left)&&!/^\w/.test(right)&&!/(?:nik|id|hp|telepon|nip|lahir|dob|ktp|rekening|nomor)\s*[:#-]?\s*$/i.test(left)&&
    (/%$/.test(s)||/^(?:Rp|IDR)/i.test(s)||/^\s*(?:%|persen|percent|tahun|years?|months?|bulan|days?|hari|hours?|jam|orang|people|employees?|karyawan|anggota|members?|units?|projects?|proyek|clients?|klien|tim|teams?|juta|million|ribu|thousand|miliar|billion|kali|times?)\b/i.test(right)||/^\s*%/.test(right)))return s
  const value=englishNumber(s).replace(/^(?:rp\.?|idr)\s*/i,'IDR ').replace(/\s*(juta|miliar|milyar|ribu|triliun)$/i,(_,m)=>' '+({juta:'million',miliar:'billion',milyar:'billion',ribu:'thousand',triliun:'trillion'}[m.toLowerCase()]))
  raw.push(s)
  return '__CV'+(part.values.push(value)-1)+'__'
 })
 // Give the model consecutive codes in reading order, including mixed terms and numbers.
 const values=[],originals=[]
 part.text=part.text.replace(/__CV(\d+)__/g,(_,i)=>{
  originals.push(raw[i])
  return '__CV'+(values.push(part.values[i])-1)+'__'
 })
 return {text:part.text,values,originals}
}
function tokenHints28A(text,p){
 return text.split('\n').map(line=>[...line.matchAll(/__CV(\d+)__/g)].map(m=>{
  const v=p.originals[m[1]]
  return /^\d+(?:[.,]\d+)*%$/.test(v)?'P':/^\d+(?:[.,]\d+)*$/.test(v)?'N':
   /^(?:Rp\.?|IDR)\s*\d/i.test(v)?'M':/^(?:ISO|IATF|IEC|OHSAS|SNI)\b/i.test(v)?'S':
   /^(?:5[RS]|K3|P3K|SMK3|B2[BC]|HTML5|CSS3)/i.test(v)?'C':'X'
 }).join(''))
}
function term28(value,line){
 // Only expand unambiguous, standalone skill labels. Names and prose remain intact.
 if(!/^__CV\d+__$/.test(line.trim()))return value
 return new Map([['K3','Occupational Health and Safety (K3)'],['5R','5R (5S Workplace Organization)'],['PPN','Value-Added Tax (PPN)'],['PPh','Income Tax (PPh)']]).get(value)||value
}
const restore18=(s,p,skill=false)=>s.replace(/__CV(\d+)__/g,(_,i)=>skill?term28(p.values[i],s):p.values[i]).replace(/(\d)%(?:[ \t]*%|[ \t]+percent\b)+/gi,'$1%')
// Identical text can require different verb forms in different roles.
function context27(section,field,row){
 if(section===3||section===5){
  const area=section===3?'employment':'activity'
  if(field==='note')return area+(row.current?'-current':row.to?'-past':'-undated')
  if(field==='position')return area+'-title'
 }
 return ({roleidn:'job-title',summary:'summary',major:'major',note:'education',team:'department',result:'achievement',skill:'skill',cert:'certificate'})[field]
}
const lineKey27=(c,s)=>JSON.stringify([c.entry,c.type,s])
function translationMessage27(code){
 const hints={
  TR_SYMBOL:'Jawaban AI berisi karakter yang tidak terbaca.',
  TR_TOKENS:'AI menghilangkan, menambah, atau menukar urutan penanda angka, nama, atau kode teknis.',
  TR_NUMBERS:'Angka atau jumlah yang ditulis dengan kata dalam terjemahan tidak cocok dengan sumber.',
  TR_SCOPE:'Periksa kembali makna, tanggung jawab, dan status pendidikan atau magang.',
  TR_LANGUAGE:'Masih ada kata yang belum diterjemahkan atau bentuk bahasa Inggris yang tidak sesuai.',
  TR_LINES:'Jumlah atau susunan baris berbeda dari teks sumber.',
  TR_FORMAT:'Format jawaban AI tidak dapat dibaca.',
  TR_CONTENT:'Ada baris kosong, terlalu panjang, atau mengandung kontak yang tidak diizinkan.',
  TRUNCATED:'Jawaban AI terpotong sebelum seluruh teks diterima.'
 }
 return Object.hasOwn(hints,code)?hints[code]:aiMessage15(code)
}
async function askTranslation(index){
 if(englishSource28())return reverse28()
 if(!auth||!cfg.ai)return show('Terjemahan',note('Masuk dan aktifkan AI dahulu.'))
 if(inFlight)return
 const draft=model,parts=[],seen=new Set(),cache=new Map(),snapshot=JSON.stringify(model)
 try{
 for(let i=0;i<7;i++){
  if(index!==undefined&&index!==i||index===undefined&&legacy18(i))continue
  const items=cells18(i)
  if(index!==undefined&&items.some(c=>c.src&&c.r.en18?.[c.k]?.manual)&&await confirmC5('Sertakan kolom yang disunting manual atau melalui Periksa Bahasa? Hanya hasil yang disetujui akan menggantikannya. Pilih Batal untuk tetap melindungi kolom manual.')){
   for(const c of items)if(c.src&&c.r.en18?.[c.k]?.manual){
    c.lines=c.src.split(/\n+/).map(v=>v.trim()).filter(Boolean)
    c.values=c.text.split(/\n+/)
    c.keepManual=true
   }
  }
  const fields=items.filter(c=>c.lines?.length)
  const unique=[],types=[],keys=[],entries=[],locations=[]
  for(const c of fields){c.type=context27(i,c.k,c.r);c.entry=entry27(i,c.n,c.r)}
  for(const c of fields)for(const s of (index===undefined?c.unresolved:c.lines)){
   const label=i<2?titles18[i]:titles18[i]+' · Entri '+(c.n+1)+' · '+names18[c.k]
   if(sourceCheck27(label,c.r[c.k],value=>{
    if(model!==draft||snapshot!==JSON.stringify(model))return noticeC5('Draf berubah. Buka kembali terjemahan.')
    c.r[c.k]=value;sync();d.close();renderPage();askTranslation(index)
   }))return
   const key=lineKey27(c,s)
   if(!seen.has(key)){seen.add(key);locations.push(label+' · Baris '+(String(c.r[c.k]).split('\n').findIndex(v=>v.trim()===s)+1));unique.push(s);types.push(c.type);entries.push(c.entry);keys.push(key)}
  }
  if(!fields.length||!fields.some(c=>index!==undefined||c.unresolved?.length))continue
  const part=guard18(unique.join('\n'))
  parts.push({...part,i,unique,fields,types,keys,entries,locations})
 }
 if(!parts.length)return show('Terjemahan',note('Tidak ada baris otomatis yang tertunda. Gunakan Translate section untuk versi lama atau kosongkan kolom Inggris yang ingin diterjemahkan kembali.'))
 if(index!==undefined&&legacy18(index)&&!await confirmC5('Ganti teks Inggris lama untuk bagian ini setelah semua baris berhasil?'))return
 const quote=await api('/selection',{action:'translate',context:'cv18'}),{labels}=quote
 if(!quote.unlimited&&quote.balance<quote.cost)return emptyCredits(quote)
 if(!labels?.length)throw Error('503')
 if(model!==draft||inFlight)return
 const style27=writingContext27(true),entries27=parts.flatMap(p=>p.entries)
 show('Terjemahkan CV',note('Terjemahan ke Bahasa Inggris · '+quoteF(quote)+' Teks, angka dan periode kerja akan dikirim ke AI. Periksa data pribadi dan pertahankan urutan serta penanda.')+detailsC5(quote)+parts.map(p=>p.unique.length?'<label>'+titles18[p.i]+'<textarea style="width:100%;min-height:95px" id=tr'+p.i+'>'+esc(p.text)+'</textarea></label>':'').join('')+btn('Setuju dan terjemahkan','send14(this)')+'<p id=progress14 aria-live=polite></p>')
 window.send14=async button=>{
  if(inFlight||draft!==model||button.disabled)return
  for(const p of parts){
   p.source=$('#tr'+p.i)?.value.trim()||''
   if(p.unique.length&&!reviewCheck27($('#tr'+p.i),p,titles18[p.i]))return
  }
  const warning=parts.map(p=>targetWarning6(p.source.replace(/__CV(\d+)__/g,(_,i)=>p.originals[i]))).find(Boolean)
  if(warning&&!await confirmC5(warning+'\n\nLanjutkan sesuai teks saat ini? Pilih Batal untuk memperbaiki sumber.'))return
  button.disabled=true
  const progress=$('#progress14')
  progress.setAttribute('role','status')
  progress.scrollIntoView({block:'center'})
  const flagged28=new Set(),failed=[],issues=new Map(),details=new Map();let cost=0,received=false
  const batch=parts.filter(p=>p.unique.length)
  const req={action:'translate',context:'cv18',style27,entries27,types27:batch.flatMap(p=>p.types),hints28:batch.flatMap(p=>tokenHints28A(p.source,p)),text:batch.map(p=>p.source).join('\n'),id:crypto.randomUUID(),approved:labels,consent:true,cost:quote.cost}
  inFlight=req
  progress.textContent='Menerjemahkan CV…'
  try{
   const res=req.text.length<3?{text:req.text,cost:0}:await api('/ai',req)
   if(inFlight!==req)return
   const answers=res.partial||res.text.split('\n')
   cost=res.cost;received=true
   let n=0
   for(const p of batch)for(const line of p.keys){
    const a=answers[n++]
    if(a){
     if(res.review28?.[n-1])flagged28.add(line)
     const value=restore18(a,p,p.i===4)
     const j=p.keys.indexOf(line),type=p.types[j]
     const code=type==='employment-current'?7:type==='activity-current'?9:type==='achievement'?11:type==='employment-past'?3:type==='education'?2:[1,4,6].includes(p.i)?p.i:0
     cache.set(line,english281(code===4?language282(value):value,code,p.source.split('\n')[j].replace(/__CV(\d+)__/g,(_,k)=>p.originals[k])))
    }
    else {issues.set(line,res.issues?.[n-1]||'FIELDS');details.set(line,res.details?.[n-1])}
   }
  }catch(e){
   failed.push(e.message)
   batch.flatMap(p=>p.keys).forEach((key,n)=>{
    issues.set(key,e.issues?.[n]||e.message)
    details.set(key,e.details?.[n])
   })
  }
  finally{if(inFlight===req)inFlight=null}
  balance()
  if(!d.open||!$('#progress14'))return
  const ok=parts.filter(p=>p.fields.some(c=>c.lines.some(s=>cache.has(lineKey27(c,s)))))
  const missing=[...seen].filter(s=>!cache.has(s)).length
  const rows=[]
  window.retryCV27=()=>askTranslation(index)
  const common=failed[0]
  if(common&&seen.size>1&&!/^TR_/.test(common)&&[...issues.values()].every(code=>code===common)){
   return show('Periksa terjemahan',note(esc(translationMessage27(common)))+
    '<p>'+esc(batch.map(p=>titles18[p.i]).join(', '))+' · '+missing+' baris tertunda. Penyebab pada teks belum dapat dipastikan. Draf tetap utuh.</p>'+
    (common==='402'?btn('Tambah kredit','topup14()'):btn('Tinjau ulang','retryCV27()')))
  }
  const pending=batch.map(p=>p.keys.map((key,i)=>{
   if(cache.has(key))return ''
   const id=rows.length
   rows.push({id,key,p})
   return card27(id,p.locations[i],issues.get(key)||'FIELDS',details.get(key),p,p.source.split('\n')[i])
  }).join('')).join('')
  const next=missing?(ok.length?'Terapkan hasil yang tersedia dahulu. Kemudian ulangi hanya baris yang tertunda.':'Teks sumber tetap utuh. Isi terjemahan manual di bawah atau coba lagi dari editor Inggris.'):''
  const summary=(received||failed.some(e=>/^TR_|^TRUNCATED$/.test(e))?cost+' kredit digunakan · ':'Periksa saldo sebelum mencoba lagi. ')+(missing?missing+' baris tertunda. '+next:'Terjemahan siap ditinjau.')
  const shown28=new Set()
  const results=ok.map(p=>'<h3>'+titles18[p.i]+'</h3>'+p.fields.map(c=>c.lines.map(s=>cache.has(lineKey27(c,s))&&!shown28.has(lineKey27(c,s))&&shown28.add(lineKey27(c,s))?'<p>'+esc(s)+'<br>'+(flagged28.has(lineKey27(c,s))?'<label style="color:#904500">Periksa batas, satuan atau arah perubahan. Sesuaikan jika perlu.<textarea id="metric28-'+[...flagged28].indexOf(lineKey27(c,s))+'">'+esc(cache.get(lineKey27(c,s)))+'</textarea></label>':'<b>'+esc(cache.get(lineKey27(c,s)))+'</b>')+'</p>':'').join('')).join('')).join('')
  const manual=missing?btn('Gunakan isian manual dan hasil valid','manualCV27()'):''
  show('Periksa terjemahan',note(summary)+pending+manual+results+(ok.length?btn(missing?'Terapkan bagian yang berhasil':'Terapkan terjemahan','apply14()'):missing&&!failed.includes('402')?btn('Coba lagi','retryCV27()'):'')+(failed.includes('402')?btn('Tambah kredit','topup14()'):''))
  window.manualCV27=()=>useManual27(rows,values=>{
   for(const [row,v] of values)cache.set(row.key,v)
   apply14(true)
  })
  window.apply14=(manual=false)=>{
   if(draft!==model||snapshot!==JSON.stringify(model))return noticeC5('Draf berubah. Hasil tidak ditimpa.')
   for(const [i,key] of [...flagged28].entries()){
    const edited=$('#metric28-'+i)?.value.trim()
    if(!edited||/[\r\n]/.test(edited))return noticeC5('Lengkapi angka dan terjemahan pada satu baris.')
    if(cache.get(key)!==edited)manual=true
    cache.set(key,edited)
   }
   if(!manual&&rows.some(row=>$('#manual27-'+row.id)?.value.trim()))return window.manualCV27()
   const ready=parts.filter(p=>p.keys.some(k=>cache.has(k)))
   if(ready.some(p=>legacy18(p.i)&&p.keys.some(k=>!cache.has(k))))return noticeC5('Lengkapi semua baris manual untuk mengganti terjemahan versi lama.')
   for(const p of ready){
    if(legacy18(p.i)&&p.fields.some(c=>c.lines.some(s=>!cache.has(lineKey27(c,s)))))continue
    activate18(p.i)
    for(const c of p.fields){
     if(c.keepManual&&c.lines.some(s=>!cache.has(lineKey27(c,s))))continue
     c.r.en18??={}
     c.r.en18[c.k]={lines:c.lines.map((s,j)=>[s,cache.get(lineKey27(c,s))||c.values[j]||''])}
    }
   }
   lang=1;sync18()
   mark285('cv_en',!manual&&!missing&&received&&titles18.every((_,i)=>!legacy18(i)&&cells18(i).every(c=>!c.src||!c.r.en18?.[c.k]?.manual)))
   sync();d.close();go('editor')
  }
 }
 }catch(e){show('Terjemahan belum siap',note(aiMessage15(e.message)))}
}

let owner18=null
const docKey18=(mail,en)=>(mail?'email_':'letter_')+(en?'en':'id')
function loadLetter18(){
 if(owner18!==model){
  if(owner18){org=role=sourceJob=recipient=addr=infoDate=subjectLine=birth=durationJob=homeAddr='';attach='CV'}
  setFields23(info23());owner18=model;isMail=false;english15=englishSource28();source15='';letter=read18(false,english15)
 }
}
function remember18(){
 if(owner18!==model)return
 if(isMail)letter=mailBody27(letter)
 model.writing18??={}
 model.writing18[docKey18(isMail,english15)]=letter
}
function read18(mail,en){
 const key=docKey18(mail,en)
 const value=model.writing18?.[key]??model[key]??''
 return mail?mailBody27(value):value
}
function switchDoc18(mail,en){
 remember18()
 isMail=!!mail;english15=!!en;letter=read18(isMail,english15);source15=read18(isMail,false)
 sync();renderPage()
}
function docTabs18(){
 return '<div class="tabs5b"><div role="group" aria-label="Jenis dokumen"><button aria-pressed="'+!isMail+'" onclick="switchDoc18(false,english15)">Surat Lamaran</button><button aria-pressed="'+isMail+'" onclick="switchDoc18(true,english15)">Email Lamaran</button></div><label>Bahasa dokumen<select id="language5b" onchange="switchDoc18(isMail,this.value===&quot;en&quot;)"><option value="id">Indonesia</option><option value="en" '+(english15?'selected':'')+'>English</option></select></label></div>'
}
function translateLetter15(){
 if(englishSource28())return reverse28(true)
 if(!auth||!cfg.ai)return noticeC5('Masuk dan aktifkan AI terlebih dahulu.')
 remember18()
 const mail=isMail,draft=model,p=model.profile,original=read18(mail,false),before=read18(mail,true)
 if(!original.trim())return noticeC5('Buat atau isi draf Indonesia dahulu.')
 const raw=original.split(/\r?\n/),key=docKey18(mail,true)
 const style27=writingContext27(false)
 const target=JSON.stringify([role,org,recipient,addr,p.nama,style27,'028B4']),prior=model.retry18?.[key]
 const retry284=prior?.src===original&&prior.target===target
 let job=retry284?prior.job:job284(),department=retry284?prior.department:receiver27().address
 const done=retry284?prior.lines.slice():raw.map((s,i)=>fixedLine27(s.trim(),mail,i))
 const positions=raw.map((s,i)=>s.trim()&&!done[i]?i:-1).filter(i=>i>=0)
 if(sourceCheck27(mail?'Email':'Surat lamaran',original,value=>{
  if(model!==draft||mail!==isMail||read18(mail,false)!==original)return noticeC5('Draf berubah. Buka kembali terjemahan.')
  english15=false;letter=value;remember18();d.close();renderPage();translateLetter15()
 }))return
 const part=guard18(positions.map(i=>raw[i].trim()).join('\n'),[org,recipient,addr,homeAddr,birth,p.hp,p.link,p.email,p.web,role,sourceJob])
 const warnings28=prior?.src===original&&prior.target===target?[...(prior.warnings28||[])]:[]
 function preview27(manual=false){
   show('Tinjau versi Inggris',warnings28.map(i=>note('Periksa batas, satuan atau arah perubahan di baris '+(i+1)+'. Sumber · '+esc(raw[i]))).join('')+'<textarea id=en15 style="width:100%;height:300px">'+esc(done.map(v=>v||'').join('\n'))+'</textarea>'+btn('Terapkan terjemahan','applyLetter15()'))
   window.applyLetter15=async()=>{
    if(model!==draft||mail!==isMail||target!==JSON.stringify([role,org,recipient,addr,p.nama,writingContext27(false),'028B4'])||read18(mail,false)!==original||read18(mail,true)!==before)return noticeC5('Draf berubah. Terjemahan belum diterapkan.')
    if(before&&!await confirmC5('Ganti versi Inggris yang sudah ada?'))return
    if(model.retry18)delete model.retry18[key]
    if(job)info23().job284={key:JSON.stringify(subjectTarget27()),value:job}
    english15=true;source15=original;letter=$('#en15').value;remember18();mark285(key,!manual&&letter===done.map(v=>v||'').join('\n'),letter);sync();d.close();renderPage();pageHint();scrollDraft5b()
   }
 }
 function pending27(result,text,partial){
  if(!partial&&positions.length>1&&!/^TR_/.test(result.message)&&!result.issues?.some(code=>code!==result.message)){
   return show('Terjemahan tertunda',note(esc(translationMessage27(result.message)))+
    '<p>Bagian yang bermasalah belum dapat dipastikan. Draf tetap utuh.</p>'+btn('Tinjau ulang','translateLetter15()'))
  }
  const rows=[]
  const cards=positions.map((pos,i)=>{
   if(done[pos])return ''
   const label=(mail?'Email':'Surat lamaran')+' · Baris '+(pos+1)
   rows.push({id:i,pos})
   return card27(i,label,result.issues?.[i]||result.message||'FIELDS',result.details?.[i],part,text.split('\n')[i])
  }).join('')
  show(partial?'Terjemahan sebagian':'Terjemahan tertunda',note((partial?'Baris valid tersimpan. Kredit dikembalikan. ':'')+'Lengkapi terjemahan manual atau ulangi baris tertunda.')+cards+
    btn('Tinjau isian manual','manualDoc27()')+btn('Ulangi baris tertunda','translateLetter15()'))
  window.manualDoc27=()=>useManual27(rows,values=>{
   if(values.length!==rows.length)return noticeC5('Lengkapi semua baris tertunda untuk meninjau hasil manual.')
   for(const [row,value] of values)done[row.pos]=value
   preview27(true)
  })
 }
 if(!positions.length)return preview27()
 show('Terjemahkan '+(mail?'email':'surat'),note('Draf Indonesia tetap tersimpan. Angka profesional, nominal yang terlihat dan jenis penanda juga dikirim. Pertahankan urutan baris dan kode. Hapus data sensitif. Maksimal 2.400 karakter. '+(before?'Versi Inggris baru menggantikan versi lama hanya jika Anda setujui.':''))+(retry284?'':'<label>Posisi dalam bahasa Inggris<input id="job284" maxlength="180" value="'+esc(job)+'"></label>'+(!mail&&recipient.trim()?'<label>Tujuan surat dalam bahasa Inggris<input id="dept284" maxlength="180" value="'+esc(department)+'"></label>':''))+'<textarea id=trans15 style="width:100%;height:240px">'+esc(part.text)+'</textarea>'+btn('Tinjau biaya','sendLetter15()'))
 window.sendLetter15=async()=>{
  const text=$('#trans15').value.trim()
  if(inFlight)return
  job=clean27($('#job284')?.value)||job
  department=clean27($('#dept284')?.value)||department
  localFields284(part,job,department)
  if(!retry284)raw.forEach((line,i)=>{if(done[i])done[i]=fixedLine27(line.trim(),mail,i,job,department)})
  if(!reviewCheck27($('#trans15'),part,mail?'Email':'Surat lamaran',3))return
  const warning=targetWarning6(text.replace(/__CV(\d+)__/g,(_,i)=>part.originals[i]))
  if(warning&&!await confirmC5(warning+'\n\nLanjutkan sesuai teks saat ini? Pilih Batal untuk memperbaiki sumber.'))return
  const req={id:crypto.randomUUID(),action:'translate',context:mail?'email18':'letter18',style27,hints28:tokenHints28A(text,part),text,consent:true}
  inFlight=req
  try{
   const r=await api('/ai',req)
   if(inFlight!==req||model!==draft||isMail!==mail||!$('#trans15'))return
   const out=r.partial||r.text.split('\n')
   positions.forEach((i,j)=>{if(r.review28?.[j])warnings28.push(i);if(out[j])done[i]=restore18(out[j],part)})
   model.retry18??={}
   if(r.partial){
    model.retry18[key]={src:original,target,job,department,lines:done.slice(),warnings28}
    return pending27(r,text,true)
   }
   delete model.retry18[key]
   preview27()
  }catch(e){
   if(inFlight!==req||model!==draft||isMail!==mail||!$('#trans15'))return
   if(e.message==='402')emptyCredits()
   else if(e.message!=='declined')pending27(e,text,false)
  }
  finally{if(inFlight===req)inFlight=null;balance()}
 }
}

// 028B. The primary editor stores the original text. Translations belong to the same row.
function englishSource28(){return model?.source28==='en'}
function sourceBar28(){
 return '<label>Bahasa penulisan CV<select id="writing28" onchange="d.close();source28(this.value)"><option value="id">Bahasa Indonesia</option><option value="en" '+(englishSource28()?'selected':'')+'>English</option></select></label><small>Pilih bahasa teks asli. Untuk melihat versi lain gunakan tombol bahasa di pratinjau. Nama, institusi, tanggal dan susunan entri digunakan bersama.</small>'
}
async function source28(next){
 if(inFlight||titles18.some((_,i)=>legacy18(i))){renderPage();return noticeC5('Selesaikan proses atau simpan salinan versi lama sebelum mengganti bahasa sumber.')}
 const cells=titles18.flatMap((_,i)=>cells18(i))
 if(!englishSource28()&&cells.some(c=>c.r.en18?.[c.k]?.lines&&c.unresolved?.length))return renderPage(),noticeC5('Lengkapi terjemahan yang tertunda sebelum menukar bahasa.')
 const dual=cells.some(c=>englishSource28()?c.r.id28?.[c.k]:c.text)
 if(cells.some(c=>c.src||c.text)&&!await confirmC5(dual?'Tukar bahasa penulisan dan versi kedua? Kedua teks tetap disimpan.':'Tandai isi saat ini sebagai '+(next==='en'?'bahasa Inggris':'bahasa Indonesia')+' tanpa menerjemahkannya?'))return renderPage()
 for(const {r,k,text} of cells){
  const original=r[k]||''
  if(next==='en'){
   if(dual){r.id28??={};r.id28[k]=original;r[k]=text||''}
   if(r.en18)delete r.en18[k]
  }else{
   if(dual){r[k]=r.id28?.[k]||'';r.en18??={};if(original)r.en18[k]={manual:true,text:original,src:r[k]};else delete r.en18[k]}
   if(r.id28)delete r.id28[k]
  }
 }
 model.source28=next;lang=+(next==='en')
 model.english={};model.fields18={}
 if(dual||lang)titles18.forEach((_,i)=>activate18(i))
 owner18=null;sync();renderPage()
}
function idPreview28(m){
 const field=(r,k)=>r.id28?.[k]||''
 return [field(m,'summary'),...[2,3,4,5,6].map(i=>m.rows[i].map(r=>formatRecord({...r,...Object.fromEntries(keys18[i].map(k=>[k,field(r,k)]))},i,'idn')).filter(Boolean).join('\n\n'))]
}
function missing28(){
 return englishSource28()&&titles18.some((_,i)=>cells18(i).some(c=>c.src&&(!c.r.id28?.[c.k]?.trim()||c.k==='note'&&c.r.reviewIDC4)))
}
function changeID28(i,n,k,s){
 const r=rows18(i)[n];r.id28??={};r.id28[k]=s;if(k==='note')delete r.reviewIDC4;refresh()
}
function idEditor28(){
 const inputs=titles18.map((label,i)=>cells18(i).filter(c=>c.src||c.r.id28?.[c.k]).map(({r,k,n,src})=>
 '<label>'+esc(i===3&&k==='note'?'Deskripsi pekerjaan dan pencapaian':names18[k])+(k==='note'&&r.reviewIDC4?' · Lengkapi terjemahan sebagian':'')+' · '+(n+1) +mini('Edit teks Inggris',"editEN2("+i+","+n+",'"+k+"')")+'<small style="display:block;white-space:pre-wrap">'+esc(src)+'</small><textarea style="width:100%" oninput="changeID28('+i+','+n+',\''+k+'\',this.value)">'+esc(r.id28?.[k]||'')+'</textarea></label>').join('')).join('')
 return split(panel('<h3>CV Bahasa Indonesia</h3>'+note('Isi sendiri secara gratis atau gunakan AI untuk bagian kosong. Biaya ditampilkan sebelum pengiriman. Periksa kembali terjemahan setelah mengubah sumber.')+row(btn('Terjemahkan bagian kosong','reverse28()')+btn('Kembali ke English','open18()',''))+inputs+btn('Simpan draf',"login('akun')")),preview())
}
function idValue28(v){
 return v.replace(/\b\d+(?:[.,]\d+)+\b/g,n=>/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d+\.\d+$/.test(n)?n.replace(/[.,]/g,c=>c==='.'?',':'.'):n)
}
function reverse28(doc=false){
 if(!auth||!cfg.ai)return noticeC5('Masuk dan aktifkan AI terlebih dahulu.')
 if(inFlight)return
 if(doc)remember18()
 const mail=isMail,original=model,groups=[],keep=[org,recipient,role,addr,sourceJob,birth,homeAddr,model.profile.hp,model.profile.email,model.profile.link,model.profile.web]
 let mixed285=false
 const add=(raw,apply)=>{
  const parts=raw.split(/(\r?\n)/),idx=[]
  parts.forEach((v,i)=>{if(v.trim()&&!keep.includes(v.trim())&&v.trim()!==model.profile.nama)idx.push(i)})
  const part=guard18(idx.map(i=>parts[i].trim()).join('\n'),keep)
  groups.push({parts,idx,part,apply,original:raw})
 }
 if(doc){
  if(!read18(mail,true).trim())return noticeC5('Isi draf Inggris dahulu.')
  add(read18(mail,true),s=>{english15=false;letter=mail?mailBody27(s):s;remember18()})
 }else titles18.forEach((_,i)=>cells18(i).forEach(({r,k,src})=>{
  if(src&&r.id28?.[k]?.trim())mixed285=true
  if(src&&!r.id28?.[k]?.trim())add(src,s=>{r.id28??={};r.id28[k]=s;if(k==='note')delete r.reviewIDC4})
 }))
 const lines=groups.flatMap(g=>g.idx.length?g.part.text.split('\n'):[])
 if(!lines.length)return noticeC5('Tidak ada teks yang perlu diterjemahkan. Untuk menerjemahkan ulang, kosongkan kolom tujuan terlebih dahulu.')
 const text=lines.join('\n'),snapshot=JSON.stringify(model)
 if(/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(text))return noticeC5('Hapus kontak dari teks bebas sebelum menerjemahkan.')
 if(text.length>(doc?2400:15000)||lines.length>(doc?55:385))return noticeC5('Teks terlalu panjang. Lengkapi sebagian kolom tujuan secara manual.')
 show('Terjemahkan ke Indonesia',note('Periksa teks yang akan dikirim dan hapus data pribadi di editor. Angka profesional dan nominal yang terlihat akan dikirim. Nama yang dikenali diganti penanda. Tarif ditampilkan sebelum pengiriman.')+'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(text)+'</p>'+btn('Tinjau biaya','send28()'))
 const fresh=()=>original===model&&JSON.stringify(model)===snapshot&&(!doc||mail===isMail)
 window.send28=async()=>{
  if(inFlight||!fresh())return
  const req={action:'translate',context:doc?(mail?'email18':'letter18'):'cv18',direction28:'id',text,id:crypto.randomUUID(),consent:true}
  inFlight=req
  try{
   const q=await api('/selection',{action:'translate',context:req.context})
   if(!q.reverse28)return noticeC5('Terjemahan sementara belum tersedia.')
   if(!q.unlimited&&q.balance<q.cost)return emptyCredits(q)
   if(!q.labels?.length)return noticeC5('Terjemahan sementara belum tersedia.')
   if(!fresh()||!d.open||!(await askC(q,'Terjemahkan ke Bahasa Indonesia?'))||!fresh()||!d.open)return
   req.cost=q.cost;req.approved=q.labels
   show('Menerjemahkan',note('Draf Inggris tetap tersimpan.'))
   const res=await api('/ai',req)
   if(!fresh()||!d.open)return
   const out=res.partial||res.text?.split('\n')
   if(!out||out.length!==lines.length||out.some((v,i)=>v!==null&&(!v.trim()||String(v.match(/__CV\d+__/g))!==String(lines[i].match(/__CV\d+__/g)))))return show('Terjemahan tertunda',note('Sebagian baris belum valid. Draf asli tetap utuh. Periksa riwayat kredit.'))
   let n=0
   for(const g of groups){
    const values=g.part.originals.map(v=>/^\d[\d.,]*%?$/.test(v)?idValue28(v):v)
    for(const index of g.idx){
     const val=out[n]
     if(!val||res.review28?.[n])g.review=true
     g.parts[index]=val?restore18(val,{values}):''
     n++
    }
    g.result=g.parts.join('')
   }
   show('Tinjau terjemahan Indonesia',note(res.cost+' kredit · Periksa fakta dan istilah sebelum menerapkan.')+lines.map((line,i)=>res.review28?.[i]?note('Periksa satuan, batas dan arah perubahan · '+esc(line)+' → '+esc(out[i])):'').join('')+groups.map((g,i)=>g.review?'<label>Periksa atau lengkapi terjemahan baris yang kosong. Teks sumber</label><p style="white-space:pre-wrap">'+esc(g.original)+'</p><textarea aria-label="Terjemahan Indonesia" id="reverseMetric'+i+'">'+esc(g.result)+'</textarea>':'<p style="white-space:pre-wrap">'+esc(g.result)+'</p>').join('')+btn('Terapkan terjemahan','accept28()'))
   window.accept28=async()=>{
    if(!fresh())return noticeC5('Draf telah berubah.')
    for(const [i,g] of groups.entries())if(g.review){
     const value=$('#reverseMetric'+i).value
     const parts=value.split(/(\r?\n)/)
     if(parts.length!==g.parts.length||g.idx.some(j=>!parts[j]?.trim()))return noticeC5('Lengkapi terjemahan setiap baris atau kembali ke editor untuk mencoba lagi.')
     g.result=value
    }
    if(doc&&read18(mail,false)&&!await confirmC5('Ganti draf Indonesia yang ada?'))return
    groups.forEach(g=>g.apply(g.result))
    mark285(doc?docKey18(mail,false):'cv_id',!mixed285&&!res.partial&&groups.every(g=>g.result===g.parts.join('')),doc?letter:undefined)
    if(!doc)lang=0
    sync();d.close();renderPage();if(doc)scrollDraft5b()
   }
  }catch(e){show('Terjemahan tertunda',note(esc(aiMessage15(e.message))))}finally{if(inFlight===req)inFlight=null}
 }
}
async function application28(email,body){
 remember18()
 const [job,name,company]=subjectTarget27(),p=model.profile
 if(!job||!name||!company)return noticeC5('Lengkapi nama, posisi dan perusahaan.')
 if(read18(!!email,true)&&!await confirmC5('Ganti draf Inggris yang ada?'))return
 const docs=info23().docs.map(x=>fixedLine27('1. '+x,false,1)?.slice(3)||x)
 const skills=model.rows[4].map(r=>r.skill).filter(Boolean).slice(0,2)
 const intro='I am applying for the '+job284()+' position at '+company+'.'
 const date=new Date().toLocaleDateString('en-US',{dateStyle:'long',timeZone:'Asia/Jakarta'})
 const content=mailBody27(body).trim()||(skills.length?'My skills include '+skills.join(' and ').replace(/[.]+$/,'')+'.':'')
 english15=true;isMail=!!email
 letter=[email?'':[date,company,place(addr)].filter(Boolean).join('\n'),'Dear '+receiver27().en+',',intro,content,docs.length?'Attachments: '+docs.join(', '):'','Thank you for your time and consideration.',['Sincerely,',name,p.hp,p.email].filter(Boolean).join('\n')].filter(Boolean).join('\n\n')
 remember18();sync();renderPage();pageHint();scrollDraft5b()
}
