function job284(){
 const job=clean27(role)
 const saved=model.application23?.job284
 if(saved?.key===JSON.stringify(subjectTarget27())&&saved.value)return saved.value
 const known=new Map([['perawat senior icu','Senior ICU Nurse'],['perawat icu senior','Senior ICU Nurse'],['perawat icu','ICU Nurse'],['perawat','Nurse'],['operator produksi','Production Operator'],['staf keuangan','Finance Staff'],['staf administrasi','Administrative Staff']])
 if(known.has(job.toLowerCase()))return known.get(job.toLowerCase())
 if(!englishSource28()&&job&&clean27(model.profile.roleidn).toLowerCase()===job.toLowerCase()){
  const cv=field18(model.profile,'roleidn')
  if(!cv.changed&&cv.text.trim())return clean27(cv.text)
 }
 return job
}
function department284(name){
 return new Map([['departemen sdm & keperawatan','HR & Nursing Department'],['departemen sdm dan keperawatan','HR & Nursing Department'],['departemen sdm','HR Department'],['departemen keperawatan','Nursing Department'],['bagian sdm','HR Department'],['divisi sdm','HR Division'],['tim rekrutmen','Recruitment Team']]).get(clean27(name).toLowerCase())||name
}
function localFields284(part,job,department){
 const p=model.profile
 part.values=part.originals.map((value,i)=>{
  if([org,p.nama,p.hp,p.email,p.link,p.web].includes(value))return value
  if(value===role)return job
  if(value===recipient)return department
  if([p.city,homeAddr,addr].includes(value))return place(value)
  return part.values[i]
 })
}
// The subject is local metadata, shared by both languages. Never trust legacy subjectLine.
function clean27(value){return String(value||'').replace(/\s+/g,' ').trim()}
function subjectTarget27(){
 return [role,model.profile.nama,org].map(clean27)
}
function customSubject27(){
 const pref=info23().subject27
 return pref?.forTarget===JSON.stringify(subjectTarget27())?pref:null
}
function mailSubject27(){
 const [job,name]=subjectTarget27(),special=customSubject27()
 if(special)return clean27(special.value)
 return job&&name?(english15?job284():job)+' – '+name:''
}
function mailBody27(text){
 // Migrate only a leading header. Leave quoted threads and the rest of the body intact.
 return String(text||'').replace(/^\s*(?:(?:subjek|subject)[ \t]*:[^\r\n]*(?:\r?\n|$)[ \t\r\n]*)+/i,'')
}
function editBody27(el){
 const value=isMail?mailBody27(el.value):el.value
 if(value!==el.value){
  const caret=Math.max(0,el.selectionStart-el.value.length+value.length)
  el.value=value;el.setSelectionRange(caret,caret)
 }
 letter=value;remember18();sync();pageHint()
}
function subjectUI27(){
 const special=customSubject27()
 return '<section style="margin:16px 0"><label for="mailSubject27">Subjek email</label>'+
 '<textarea id="mailSubject27" rows="2" maxlength="255" style="display:block;width:100%;min-height:4.75em;field-sizing:content;resize:vertical;line-height:1.45;overflow-wrap:anywhere" '+(special?'':'readonly')+' placeholder="'+(special?'Masukkan format dari perusahaan':'Lengkapi posisi dan nama di CV')+'" oninput="editSubject27(this)">'+esc(mailSubject27())+'</textarea>'+
 '<label class="tick" style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" style="width:auto;margin:0" onchange="toggleSubject27(this.checked)" '+(special?'checked':'')+'>Gunakan format khusus perusahaan</label>'+
 row(btn('Salin subjek','copySubject27()','')+'<small id="subjectStatus27" role="status"></small>')+
 '</section><label for="letterText">Badan email</label>'
}
function refreshSubject27(){
 const el=$('#mailSubject27')
 if(!el)return
 el.readOnly=!customSubject27();el.value=mailSubject27()
 el.placeholder=el.readOnly?'Lengkapi posisi dan nama di CV':'Masukkan format dari perusahaan'
 el.closest('section').querySelector('input[type=checkbox]').checked=!el.readOnly
 $('#subjectStatus27').textContent=''
}
function toggleSubject27(on){
 if(on)info23().subject27={forTarget:JSON.stringify(subjectTarget27()),value:''}
 else delete info23().subject27
 refreshSubject27();sync()
 if(on)$('#mailSubject27').focus()
}
function editSubject27(el){
 if(/[\r\n]/.test(el.value))el.value=el.value.replace(/[\r\n]+/g,' ')
 const value=el.value
 const pref=customSubject27()
 if(pref){pref.value=value;$('#subjectStatus27').textContent='';sync()}
}
async function copySubject27(){
 const value=mailSubject27(),msg=$('#subjectStatus27')
 if(!value){msg.textContent=customSubject27()?'Isi subjek khusus.':'Lengkapi posisi dan nama.';return}
 try{await navigator.clipboard.writeText(value)}
 catch{
  $('#mailSubject27').select()
  if(!document.execCommand?.('copy')){msg.textContent='Pilih Salin atau tekan Ctrl+C.';return}
 }
 msg.textContent='Subjek disalin.'
}
function date27(input,en=false){
 const id='Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
 const us='January February March April May June July August September October November December'.split(' ')
 return input.replace(/\b(\d{1,2})\s+([a-z]+)\s+(\d{4})\b/gi,(all,d,m,y)=>{
  const i=id.findIndex((s,i)=>[s.toLowerCase(),us[i].toLowerCase()].includes(m.toLowerCase()))
  return i<0?all:d+' '+(en?us:id)[i]+' '+y
 })
}
function receiver27(){
 const name=clean27(recipient).replace(/^(?:yth\.?|kepada yth\.?)\s+/i,'').replace(/,+$/,'')
 const title=name.match(/^(ibu|bapak|pak|bu)\s+(.+)/i)
 const ibu=title&&/^i?bu$/i.test(title[1])
 const english=title?(ibu?'Ms. ':'Mr. ')+title[2]:/^(hrd|tim (?:hrd|rekrutmen)|bapak\/ibu hrd)?$/i.test(name)?'Hiring Manager':name
 return {id:name||'Tim Rekrutmen',en:/^(?:departemen|divisi|bagian|tim|HR\b|.*\bdepartment\b)/i.test(name)?'Hiring Manager':english,address:title?english:department284(name)||'Hiring Manager',thanks:title?(ibu?'Ibu':'Bapak'):'Bapak/Ibu'}
}
function list27(items){
 return items.length<2?items.join(''):items.slice(0,-1).join(', ')+(items.length>2?', dan ':' dan ')+items.at(-1)
}
async function compose(email,body=''){
 if(englishSource28())return application28(email,body)
 remember18()
 const p=model.profile,[job,name,company]=subjectTarget27(),to=receiver27()
 if(!job||!name||!company)return noticeC5('Lengkapi nama di editor, posisi dan perusahaan.')
 const edu=model.rows[2].find(r=>r.major)
 const education=[edu?.degree,edu?.major,edu?.school].filter(Boolean).join(' ')
 const date=[p.city?.split(',')[0].trim(),new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'})].filter(Boolean).join(', ')
 const source=clean27(sourceJob),posted=date27(clean27(infoDate))
 const intro='Saya melamar posisi '+job+' di '+company+(source?' berdasarkan informasi lowongan di '+source+(posted?' pada '+posted:''):'')+'.'
 const docs=info23().docs
 const content=mailBody27(body).trim()||localEvidence27(job,email,education)
 const bio=[['Nama',name],['Tempat, tanggal lahir',birth],['Pendidikan',education],['Domisili',homeAddr||p.city],['Telepon',p.hp],['Email',p.email]].filter(x=>x[1]).map(x=>x.join(': ')).join('\n')
 const signature=['Hormat saya,',name,p.hp,p.link||p.web].filter(Boolean).join('\n')
 const closing=(email?'Terima kasih atas waktu dan perhatian ':'Saya berharap dapat membahas kontribusi saya dalam wawancara. Terima kasih atas waktu dan perhatian ')+to.thanks+'.'
 if(read18(!!email,false)&&!await confirmC5('Ganti draf Indonesia yang ada?'))return
 english15=false;source15='';isMail=!!email
 if(!email)info23().position=job
 const parts=email?['Yth. '+to.id+',',intro,content,docs.length?'Sebagai bahan pertimbangan, saya lampirkan '+list27(docs)+'.':'',closing,signature]:
 [date,'Perihal: Lamaran Pekerjaan – '+job+(docs.length?'\nLampiran: '+docs.length+' berkas':''),['Yth. '+to.id,company,addr.trim()].filter(Boolean).join('\n'),'Dengan hormat,',intro,content,'Data diri saya sebagai berikut.\n'+bio,docs.length?'Dokumen yang saya lampirkan:\n'+docs.map((x,i)=>(i+1)+'. '+x).join('\n'):'',closing,'Hormat saya,\n'+name]
 letter=parts.filter(Boolean).join('\n\n')
 remember18();sync();renderPage();pageHint();scrollDraft5b()
}
// Translate only recognized template lines here. Send free prose through the existing review flow.
function fixedLine27(line,mail,i,job=job284(),department=receiver27().address){
 const to=receiver27(),p=model.profile,company=clean27(org)
 if(!line)return null
 if(line===addr&&line!==company)return place(line)
 if(/^Pendidikan:\s*Profesi Ners\b/i.test(line)){
  const school=line.replace(/^Pendidikan:\s*Profesi Ners\b[, ]*/i,'')
  return 'Education: Professional Degree in Nursing (Ners)'+(school?', '+school:'')
 }
 if([company,addr,p.nama,p.hp,p.email,p.link,p.web].includes(line))return line
 if(i===0&&!mail&&/^(?:[^,\n]+, )?\d{1,2} [a-z]+ \d{4}$/i.test(line))return date27(line,true)
 if([to.id,recipient.trim()||'Bapak/Ibu HRD'].some(n=>[n,n+' '+company].includes(line.replace(/^Yth\. /,'').replace(/,$/,'')))&&line.startsWith('Yth. ')){
  return mail?'Dear '+to.en+',':department+(company&&line.endsWith(' '+company)?'\n'+company:'')
 }
 if(line==='Terima kasih atas waktu dan perhatian '+to.thanks+'.')return 'Thank you for your time and consideration.'
 if(line==='Dengan hormat,')return 'Dear '+to.en+','
 if(line==='Hormat saya,')return 'Sincerely,'
 if(line==='Data diri saya sebagai berikut.')return 'Candidate Details:'
 if(line==='Dokumen yang saya lampirkan:')return 'Attachments:'
 if(line==='Saya berharap dapat membahas kontribusi saya dalam wawancara. Terima kasih atas waktu dan perhatian '+to.thanks+'.')return 'I would welcome the opportunity to discuss how I can contribute to your team. Thank you for your time and consideration.'
 if(line==='Perihal: Lamaran Pekerjaan – '+clean27(role))return 'Subject: Application for '+job
 const count=line.match(/^Lampiran: (\d+) berkas$/)
 if(count)return 'Attachments: '+count[1]+(+count[1]===1?' document':' documents')
 const tag=line.match(/^(Nama|Domisili|Telepon|Email|Tempat, tanggal lahir): (.+)$/)
 if(tag)return ({Nama:'Name',Domisili:'Location',Telepon:'Phone',Email:'Email','Tempat, tanggal lahir':'Place and date of birth'})[tag[1]]+': '+(tag[1]==='Domisili'?place(tag[2]):date27(tag[2],true))
 const doc=line.match(/^(\d+\. )(.+)$/)
 if(doc&&commonDocs.includes(doc[2]))return doc[1]+['CV','Copy of diploma','Academic transcript','Competency Certificate','Certificate of Employment','Portfolio','Passport photo','Copy of national ID card','Police clearance certificate (SKCK)','Health certificate'][commonDocs.indexOf(doc[2])]
 return null
}
