// Context labels are hints, never evidence. Only fixed labels and entry numbers
// accompany the text shown for consent. Free-form titles stay in the editor.
const domains27=[
 ['TI',/\b(?:it|ti|informatika|devops|developer|programmer|software|web|frontend|backend|data (?:engineer|analyst|scientist)|analis data|sistem informasi|jaringan komputer|cybersecurity)\b/i],
 ['Kesehatan',/\b(?:perawat|keperawatan|nurse|bidan|dokter|farmasi|apoteker|klinis|medical|radiografer|fisioterapis|gizi)\b/i],
 ['HR',/\b(?:hr|hrd|hris|hrbp|sdm|human resources?|rekrutmen|recruiter|recruitment|talent acquisition|personalia)\b/i],
 ['Perbankan',/\b(?:teller|perbankan|banking|kredit|loan officer|credit analyst)\b/i],
 ['Keuangan',/\b(?:akuntan(?:si)?|accountant|accounting|keuangan|finance|pajak|tax|treasury|auditor)\b/i],
 ['Logistik',/\b(?:purchasing|procurement|supply chain|gudang|warehouse|logistik|logistics|pengadaan|inventory|ekspedisi)\b/i],
 ['Pendidikan',/\b(?:guru|pengajar|teacher|dosen|lecturer|tutor|pendidik|pendidikan|instruktur)\b/i],
 ['Hukum',/\b(?:hukum|legal|lawyer|advokat|paralegal|notaris)\b/i],
 ['Perhotelan',/\b(?:hotel|hospitality|housekeeping|concierge|front office|chef|koki|barista|restoran)\b/i],
 ['Layanan pelanggan',/\b(?:customer (?:care|service|support|success)|layanan pelanggan|call center|layanan konsumen)\b/i],
 ['Penjualan',/\b(?:sales|penjualan|pramuniaga|retail|ritel|kasir|account executive|business development)\b/i],
 ['Pemasaran',/\b(?:marketing|pemasaran|seo|brand|media sosial|social media|humas|public relations)\b/i],
 ['Kreatif',/\b(?:desain(?:er)?|designer|ilustrator|videografer|copywriter|editor|fotografer|animator)\b/i],
 ['Konstruksi',/\b(?:sipil|arsitek|konstruksi|construction|civil engineer|surveyor)\b/i],
 ['Manufaktur',/\b(?:teknisi|produksi|production operator|manufacturing|manufaktur|perakitan|mesin|cnc|maintenance|pengendalian mutu|quality control)\b/i],
 ['Pertanian',/\b(?:pertanian|agronomi|perkebunan|agriculture|agronomist|peternakan)\b/i],
 ['Administrasi',/\b(?:administrasi|administrative|sekretaris|secretary|document control)\b/i]
]
function domain27(title){
 const hits=domains27.filter(([,re])=>re.test(title||''))
 return hits.length===1?hits[0][0]:'Umum'
}
function writingContext27(cv){
 const pref=model.pref21||{},industry=sectors21.includes(pref.industry)?pref.industry:'Lainnya'
 const goal=cv?model.profile.roleidn:model.application23?.role
 return {industry,track:pref.manager?'Manajerial':paths[model.k]||'Umum',target:domain27(goal)}
}
function languageNote27(style,groups=[]){
 const labels=[style.track,style.industry,style.target,...groups.map(g=>g.split('/')[1])]
 const shown=[...new Set(labels.filter(v=>v&&v!=='Umum'&&v!=='Lainnya'))]
 return 'Konteks bahasa'+(shown.length?' · '+shown.join(' · '):' mengikuti teks')+'. '+(groups.length?'Nomor entri menghubungkan baris dari pengalaman yang sama. ':'')+(groups.some(g=>g.endsWith('/magang'))?'Status magang disertakan. ':'')+'Pastikan istilah dan tanggung jawab sesuai dengan pengalaman Anda. '
}
function entry27(i,n,r){
 const title=i===2?r.major:i===3||i===5?r.position:i===4?r.skill:i===6?r.cert:''
 return i+'-'+n+'/'+domain27(title)+(i===3&&r.contract==='Magang'?'/magang':'')
}
// Rank actual evidence. Do not promote an application target to a past title.
function terms27(s){
 return new Set((String(s||'').toLowerCase().match(/[\p{L}\p{N}+#]+/gu)||[]).filter(t=>t.length>2&&!/^(dan|yang|untuk|pada|dengan|dari|sebagai|the|and|for|staf|staff|senior|junior|manager|manajer|supervisor|officer|intern|magang|assistant|asisten|kepala|specialist|spesialis)$/.test(t)))
}
function rankEvidence27(job){
 const wanted=terms27(job),domain=domain27(job)
 const overlap=v=>[...terms27(v)].filter(w=>wanted.has(w)).length
 const records=[3,5].flatMap(section=>model.rows[section].filter(r=>r.position?.trim()).map(r=>{
  const match=domain!=='Umum'&&domain===domain27(r.position)
  const snippets=[r.note,r.result].flatMap(x=>(x||'').split(/\r?\n/)).map(x=>x.trim().replace(/^[-•]\s*/,'')).filter(x=>x&&!private24(x)&&!/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(x))
  const score=overlap(r.position)*6+(match?5:0)+Math.min(3,overlap(snippets.join(' ')))+(section===3?1:0)
  const quality=t=>overlap(t)*5+(/\d/.test(t)?2:0)+(t.length>=24?1:0)
  snippets.sort((a,b)=>quality(b)-quality(a))
  return {r,section,score,snippets}
 })).sort((a,b)=>b.score-a.score)
 const skills=model.rows[4].map(r=>r.skill?.trim()).filter(Boolean).sort((a,b)=>overlap(b)-overlap(a))
 return {records,skills}
}
function applicationEvidence27(){
 const {records,skills}=rankEvidence27(role)
 const intro=['Posisi tujuan (bukan riwayat kerja): '+clean27(role),'Perusahaan tujuan: '+clean27(org),'Bukti dari CV:']
 const lines=[...intro]
 const add=(label,value,limit)=>{
  if(!value)return
  const s=clean27(value)
  if(!private24(s)&&s.length<=limit&&lines.join('\n').length+s.length+label.length<2298)lines.push(label+s)
 }
 // Keep at least one distinct achievement or task from each relevant entry.
 const block=(x,i)=>{
  const label=(x.section===3?'Pekerjaan ':'Proyek atau organisasi ')+(i+1)+' · '
  add(label,[x.r.position,x.section===3?x.r.team:'',x.section===3?x.r.contract:'',x.r.current?'masih aktif':x.r.to?'selesai':''].filter(Boolean).join(' · '),240)
  add(label+'Bukti: ',x.snippets.find(v=>v.length<=370),370)
 }
 if(records.length)block(records[0],0)
 add('Pendidikan: ',model.rows[2].map(x=>[x.degree,x.major].filter(Boolean).join(' ')).filter(Boolean).join(', '),250)
 add('Keahlian: ',skills.slice(0,7).join(', '),320)
 add('Sertifikasi: ',model.rows[6].map(x=>x.cert).filter(Boolean).slice(0,3).join(', '),220)
 records.slice(1,4).forEach((x,i)=>block(x,i+1))
 add('Profil: ',model.summary,500)
 return redact23A(lines.join('\n'))
}
function experienceProse27(text){
 const s=text.replace(/\bmenstandarisasi\b/gi,'membakukan').replace(/\btemplate\b/g,'templat').replace(/[.!?]+$/,'').trim()
 if(!s)return ''
 if(/^(saya|kami|tim|selama|sebagai|dalam|melalui|dengan|sejak|berkat|hasilnya)\b/i.test(s))return s.charAt(0).toUpperCase()+s.slice(1)+'.'
 // Inflect only recognizable Indonesian action statements. Leave unclear fragments out.
 if(/^(?:me(?:m|n|r|l|w)[a-z]{2,}|ber(?:tugas|tanggung|kontribusi|peran|partisipasi|koordinasi|kolaborasi|hasil|interaksi|komunikasi|fokus|kerja)|terlibat|ikut|turut|aktif|bekerja)\s/i.test(s)&&
    !/^(?:mentor|member|menu|merek|memori|mental|mentoring|memiliki pengalaman kerja sebagai)\b/i.test(s))
  return 'Saya '+s[0].toLowerCase()+s.slice(1)+'.'
 if(/^(?:pengelolaan|penyusunan|penanganan|pemeriksaan|pembuatan|pemantauan|perencanaan|pelaksanaan|analisis|koordinasi|pengembangan|pemeliharaan|pelayanan|pengawasan|pengujian|pencatatan|perawatan)\b/i.test(s))
  return 'Pengalaman saya mencakup '+s[0].toLowerCase()+s.slice(1)+'.'
 return ''
}
function localEvidence27(job,email,education){
 const {records,skills}=rankEvidence27(job),chosen=records[0]
 const parts=[]
 if(chosen){
  const {section,r,snippets}=chosen
  const place=section===3?r.company?' di '+r.company:'':r.project?' dalam kegiatan '+r.project:''
  const duration=section===3&&durationJob&&records.filter(x=>x.section===3).length===1?' selama '+durationJob:''
  const intern=section===3&&r.contract==='Magang'
  const start=section===5?'Saya berperan':intern?(r.current?'Saya sedang magang':'Saya menjalani magang'):r.current?'Saya bekerja':r.to?'Saya pernah bekerja':'Saya memiliki pengalaman'
  const position=intern?r.position.replace(/^(?:magang|intern)\s+|\s+(?:magang|intern)$/gi,'').trim():r.position
  parts.push(start+(position&&!/^(?:magang|intern)$/i.test(position)?' sebagai '+position:'')+place+duration+'.')
  const line=snippets.filter(x=>x.length<=240).map(experienceProse27).find(Boolean)
  if(line)parts.push(line)
 }else if(education)parts.push('Latar belakang pendidikan saya adalah '+education+'.')
 if(skills.length&&(!email||parts.length<2))parts.push('Keahlian saya mencakup '+list27(skills.slice(0,3))+'.')
 return parts.join(' ')
}
