// English entries travel with the source row, including when rows move.
const titles18=['Job title','Professional summary','Education','Work experience','Skills','Organizations & Projects','Certifications']
const keys18=[['roleidn'],['summary'],['major','note'],['position','team','note','result'],['skill'],['position','note'],['cert']]
const names18={roleidn:'Job title',summary:'Professional summary',major:'Field of study',position:'Position',team:'Department',skill:'Skill',cert:'Certificate',result:'Achievements',note:'Description'}
function rows18(i){return i===0?[model.profile]:i===1?[model]:model.rows[i]}
function legacy18(i){return model.english?.[i]?.trim()&&!model.fields18?.[i]}
function field18(r,k){
 const cell=r.en18?.[k],src=String(r[k]||'').trim()
 if(cell?.manual)return {src,text:cell.text,changed:cell.src!==src}
 const lines=src.split(/\n+/).filter(Boolean).map(s=>s.trim())
 const text=lines.map((s,j)=>cell?.lines?.[j]?.[0]===s?cell.lines[j][1]:'')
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
  if(t.level)t.level=t.level.replace(/\s*[—–-]\s*Profesional Tertulis$/i,' — Professional writing')
  if(t.level)t.level=t.level.replace(/^[^(—–]+/,v=>({Pemula:'Beginner',Dasar:t.category==='language'?'Elementary':'Basic',Menengah:'Intermediate','Menengah atas':'Upper-intermediate',Mahir:'Advanced',Fasih:'Proficient','Penutur asli':'Native',Ahli:'Expert',Terampil:'Skilled','Sangat mahir':'Highly skilled'}[v.trim()]||v.trim())+(v.endsWith(' ')?' ':''))
  return t
 })
 return i<2?rows[0][keys18[i][0]]:rows.map(r=>formatRecord(r,i,'en')).filter(Boolean).join('\n\n')
}
function sync18(){
 if(!model?.fields18)return
 model.english??={}
 const pending=[]
 titles18.forEach((name,i)=>{
  if(!model.fields18[i])return
  model.english[i]=build18(i)
  if(cells18(i).some(c=>c.unresolved?.length))pending.push(name)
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
function open18(){
 lang=1
 titles18.forEach((_,i)=>{if(!legacy18(i))activate18(i)})
 sync();renderPage()
 if(auth&&cfg.ai&&model.pending18?.length)askTranslation()
}
function editor18(){
 const controls=titles18.map((name,i)=>{
  const old=legacy18(i)
  const fields=old?'<label>'+name+' · Saved text<textarea style="width:100%" oninput="setEn('+i+',this.value);refresh()">'+esc(model.english[i])+'</textarea></label>':rows18(i).map((r,n)=>{
   const fixed=i<2?'':[r.school,r.company,r.project,r.issuer,r.city,r.from,r.current?'Present':r.to,r.number,r.grade,r.url].filter(Boolean).join(' · ')
   return (fixed?'<p><b>'+esc(fixed)+'</b></p>':'')+keys18[i].map(k=>{
    const c=field18(r,k)
    if(!c.src&&!c.text&&i>=2)return ''
    return '<label style="display:block;margin:12px 0">'+names18[k]+(c.changed?' · Source changed':c.unresolved?.length?' · Pending':r.en18?.[k]?.manual?' · Manual':'')+'<small style="display:block;white-space:pre-line">'+esc(c.src)+'</small><textarea style="width:100%;min-height:65px" oninput="write18('+i+','+n+',\''+k+'\',this.value)">'+esc(c.text)+'</textarea></label>'
   }).join('')
  }).join('')
  return '<details '+(manual23||i===0?'open':'')+' class="item english23"><summary><b>'+name+(model===reviewedG&&i===2&&flagsG(model)[1]?' ⚠ Institution missing':'')+'</b></summary>'+fields+mini(old?'Replace saved text with translated fields':'Translate section','askTranslation('+i+')')+'</details>'
 }).join('')
 return split(panel('<h3>Edit English CV</h3>'+note('Edit shared details and dates in the Indonesian version. Manual edits are preserved. Clear a field to allow automatic translation again.')+row(btn('Retry pending lines','askTranslation()')+btn('Bahasa Indonesia','indonesia19()',''))+controls+btn('Save draft',"login('akun')")+englishNav23()),preview())
}
function guard18(text,extras=[]){
 // Keep standard editions and alphanumeric identifiers intact. Without this,
 // 5R/5S becomes two unrelated numbers and ISO editions become a ratio.
 const identifiers=text.match(/\b(?:(?:ISO(?:\/(?:IEC|TS))?|IATF|OHSAS|IEC|SNI(?:\s+ISO)?)\s+\d{3,6}(?:-\d+)?(?::\d{4})?|5[RS](?:[ \t]*\/[ \t]*5[RS])?|K3(?:LH)?|SMK3|P3K|B2[BC]|HTML5|CSS3|ISO\d{4}(?::\d{4})?)\b/gi)||[]
 const part=protect14(text,[...extras,...identifiers]),raw=part.values.slice()
 part.text=part.text.replace(/__CV\d+__|\bGoogle Analytics 4\b|\b(?:IDR|Rp\.?)\s*\d+(?:[.,]\d+)*(?:\s*(?:juta|miliar|milyar|ribu|triliun))?\b|\d+(?:[.,]\d+)*%?/gi,s=>{
  if(/^__CV/.test(s))return s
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
 return Object.hasOwn(hints,code)?hints[code]+' ('+code+')':aiMessage15(code)
}
async function askTranslation(index){
 if(!auth||!cfg.ai)return show('Terjemahan',note('Masuk dan aktifkan AI dahulu.'))
 if(inFlight)return
 const draft=model,parts=[],seen=new Set(),cache=new Map(),snapshot=JSON.stringify(model)
 try{
 for(let i=0;i<7;i++){
  if(index!==undefined&&index!==i||index===undefined&&legacy18(i))continue
  const fields=cells18(i).filter(c=>c.lines?.length)
  const unique=[],types=[],keys=[],entries=[],locations=[]
  for(const c of fields){c.type=context27(i,c.k,c.r);c.entry=entry27(i,c.n,c.r)}
  for(const c of fields)for(const s of (index===undefined?c.unresolved:c.lines)){
   const label=i<2?titles18[i]:titles18[i]+' · Entri '+(c.n+1)+' · '+names18[c.k]
   if(sourceCheck27(label,c.r[c.k],value=>{
    if(model!==draft||snapshot!==JSON.stringify(model))return alert('Draf berubah. Buka kembali terjemahan.')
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
 if(index!==undefined&&legacy18(index)&&!confirm('Ganti teks Inggris lama untuk bagian ini setelah semua baris berhasil?'))return
 const quote=await api('/selection',{action:'translate',context:'cv18'}),{labels}=quote
 if(!quote.unlimited&&quote.balance<quote.cost)return emptyCredits()
 if(!labels?.length)throw Error('503')
 if(model!==draft||inFlight)return
 const style27=writingContext27(true),entries27=parts.flatMap(p=>p.entries)
 show('Terjemahkan CV',note(languageNote27(style27,entries27)+esc(labels.join(' → '))+' · '+quoteF(quote)+' Pengulangan internal tanpa biaya kredit tambahan. Jenis penanda, kolom dan status periode juga dikirim agar bentuk kata kerja sesuai. Periksa data sensitif. Pertahankan kode dan urutan baris.')+parts.map(p=>p.unique.length?'<label>'+titles18[p.i]+'<textarea style="width:100%;min-height:95px" id=tr'+p.i+'>'+esc(p.text)+'</textarea></label>':'').join('')+btn('Setuju dan terjemahkan','send14(this)')+'<p id=progress14 aria-live=polite></p>')
 window.send14=async button=>{
  if(inFlight||draft!==model||button.disabled)return
  for(const p of parts){
   p.source=$('#tr'+p.i)?.value.trim()||''
   if(p.unique.length&&!reviewCheck27($('#tr'+p.i),p,titles18[p.i]))return
  }
  const warning=parts.map(p=>targetWarning6(p.source.replace(/__CV(\d+)__/g,(_,i)=>p.originals[i]))).find(Boolean)
  if(warning&&!confirm(warning+'\n\nLanjutkan sesuai teks saat ini? Pilih Batal untuk memperbaiki sumber.'))return
  button.disabled=true
  const progress=$('#progress14')
  progress.setAttribute('role','status')
  progress.scrollIntoView({block:'center'})
  const failed=[],issues=new Map(),details=new Map();let cost=0,received=false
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
     const value=restore18(a,p,p.i===4)
     cache.set(line,p.i===1||p.i===2?polish28A(value,p.i):value)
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
  const next=missing?(ok.length?'Terapkan hasil yang tersedia, lalu pilih Retry pending lines untuk sisa baris.':'Teks sumber tetap utuh. Isi terjemahan manual di bawah atau coba lagi dari editor Inggris.'):''
  const summary=(received||failed.some(e=>/^TR_|^TRUNCATED$/.test(e))?cost+' kredit digunakan · ':'')+missing+' baris tertunda. '+next
  const results=ok.map(p=>'<h3>'+titles18[p.i]+'</h3>'+p.fields.map(c=>c.lines.map(s=>cache.has(lineKey27(c,s))?'<p>'+esc(s)+'<br><b>'+esc(cache.get(lineKey27(c,s)))+'</b></p>':'').join('')).join('')).join('')
  const manual=missing?btn('Gunakan isian manual dan hasil valid','manualCV27()'):''
  show('Periksa terjemahan',note(summary)+pending+manual+results+(ok.length?btn('Terapkan terjemahan','apply14()'):'')+(failed.includes('402')?btn('Tambah kredit','topup14()'):''))
  window.manualCV27=()=>useManual27(rows,values=>{
   for(const [row,v] of values)cache.set(row.key,v)
   apply14(true)
  })
  window.apply14=(manual=false)=>{
   if(draft!==model||snapshot!==JSON.stringify(model))return alert('Draf berubah. Hasil tidak ditimpa.')
   if(!manual&&rows.some(row=>$('#manual27-'+row.id)?.value.trim()))return window.manualCV27()
   const ready=parts.filter(p=>p.keys.some(k=>cache.has(k)))
   if(ready.some(p=>legacy18(p.i)&&p.keys.some(k=>!cache.has(k))))return alert('Lengkapi semua baris manual untuk mengganti terjemahan versi lama.')
   for(const p of ready){
    if(legacy18(p.i)&&p.fields.some(c=>c.lines.some(s=>!cache.has(lineKey27(c,s)))))continue
    activate18(p.i)
    for(const c of p.fields){
     c.r.en18??={}
     c.r.en18[c.k]={lines:c.lines.map((s,j)=>[s,cache.get(lineKey27(c,s))||c.values[j]||''])}
    }
   }
   lang=1;sync();d.close();go('editor')
  }
 }
 }catch(e){show('Terjemahan belum siap',note(aiMessage15(e.message)))}
}

let owner18=null
const docKey18=(mail,en)=>(mail?'email_':'letter_')+(en?'en':'id')
function loadLetter18(){
 if(owner18!==model){
  if(owner18){org=role=sourceJob=recipient=addr=infoDate=subjectLine=birth=durationJob=homeAddr='';attach='CV'}
  setFields23(info23());owner18=model;isMail=false;english15=false;source15='';letter=read18(false,false)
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
 renderPage();pageHint()
 if(en&&!letter.trim()&&source15.trim()&&auth&&cfg.ai)translateLetter15()
}
function docTabs18(){
 return row(btn('Surat','switchDoc18(false,english15)',isMail?'':'blue')+btn('Email','switchDoc18(true,english15)',isMail?'blue':''))+
 row(btn('Indonesia','switchDoc18(isMail,false)',english15?'':'blue')+btn('English','switchDoc18(isMail,true)',english15?'blue':''))+
 note((isMail?'Email':'Surat')+(english15?' · English':' · Indonesia')+' · Tombol pembuatan menghasilkan draf Indonesia. Terjemahkan setelah meninjau isinya.')
}
function translateLetter15(){
 if(!auth||!cfg.ai)return alert('Masuk dan aktifkan AI terlebih dahulu.')
 remember18()
 const mail=isMail,draft=model,p=model.profile,original=read18(mail,false),before=read18(mail,true)
 if(!original.trim())return alert('Buat atau isi draf Indonesia dahulu.')
 const raw=original.split(/\r?\n/),key=docKey18(mail,true)
 const style27=writingContext27(false)
 const target=JSON.stringify([role,org,recipient,addr,p.nama,style27]),prior=model.retry18?.[key]
 const done=prior?.src===original&&prior.target===target?prior.lines.slice():raw.map((s,i)=>fixedLine27(s.trim(),mail,i))
 const positions=raw.map((s,i)=>s.trim()&&!done[i]?i:-1).filter(i=>i>=0)
 if(sourceCheck27(mail?'Email':'Surat lamaran',original,value=>{
  if(model!==draft||mail!==isMail||read18(mail,false)!==original)return alert('Draf berubah. Buka kembali terjemahan.')
  english15=false;letter=value;remember18();d.close();renderPage();translateLetter15()
 }))return
 const part=guard18(positions.map(i=>raw[i].trim()).join('\n'),[org,recipient,addr,homeAddr,birth,p.hp,p.link,p.email,p.web,role,sourceJob])
 function preview27(){
   show('Tinjau versi Inggris','<textarea id=en15 style="width:100%;height:300px">'+esc(done.map(v=>v||'').join('\n'))+'</textarea>'+btn('Terapkan terjemahan','applyLetter15()'))
   window.applyLetter15=()=>{
    if(model!==draft||mail!==isMail||target!==JSON.stringify([role,org,recipient,addr,p.nama,writingContext27(false)])||read18(mail,false)!==original||read18(mail,true)!==before)return alert('Draf berubah. Terjemahan belum diterapkan.')
    if(before&&!confirm('Ganti versi Inggris yang sudah ada?'))return
    if(model.retry18)delete model.retry18[key]
    english15=true;source15=original;letter=$('#en15').value;remember18();d.close();renderPage();pageHint()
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
   if(values.length!==rows.length)return alert('Lengkapi semua baris tertunda untuk meninjau hasil manual.')
   for(const [row,value] of values)done[row.pos]=value
   preview27()
  })
 }
 if(!positions.length)return preview27()
 show('Terjemahkan '+(mail?'email':'surat'),note(languageNote27(style27)+'Draf Indonesia tetap tersimpan. Jenis penanda juga dikirim. Pertahankan urutan baris dan kode. Hapus data sensitif. Maksimal 2.400 karakter. '+(before?'Versi Inggris baru menggantikan versi lama hanya jika Anda setujui.':''))+'<textarea id=trans15 style="width:100%;height:240px">'+esc(part.text)+'</textarea>'+btn('Tinjau penyedia · cek tarif','sendLetter15()'))
 window.sendLetter15=async()=>{
  const text=$('#trans15').value.trim()
  if(inFlight)return
  if(!reviewCheck27($('#trans15'),part,mail?'Email':'Surat lamaran',3))return
  const warning=targetWarning6(text.replace(/__CV(\d+)__/g,(_,i)=>part.originals[i]))
  if(warning&&!confirm(warning+'\n\nLanjutkan sesuai teks saat ini? Pilih Batal untuk memperbaiki sumber.'))return
  const req={id:crypto.randomUUID(),action:'translate',context:mail?'email18':'letter18',style27,hints28:tokenHints28A(text,part),text,consent:true}
  inFlight=req
  try{
   const r=await api('/ai',req)
   if(inFlight!==req||model!==draft||isMail!==mail||!$('#trans15'))return
   const out=r.partial||r.text.split('\n')
   positions.forEach((i,j)=>{if(out[j])done[i]=restore18(out[j],part)})
   model.retry18??={}
   if(r.partial){
    model.retry18[key]={src:original,target,lines:done.slice()}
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
