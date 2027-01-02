function experience17(rows,now=new Date()){
 const monthNo=v=>/^\d{4}-(0[1-9]|1[0-2])$/.test(v)?Number(v.slice(0,4))*12+Number(v.slice(5))-1:NaN
 const end=now.getUTCFullYear()*12+now.getUTCMonth(),used=new Set()
 for(const r of rows){
  const a=monthNo(r.from),b=r.current?end:monthNo(r.to)
  if(!r.position||!Number.isFinite(a+b)||a<1900*12||b>end||a>=b)continue
  for(let m=a;m<b;m++)used.add(m)
 }
 const years=Math.floor(used.size/12)
 return years?'Total pengalaman lintas peran dari periode lengkap: '+years+' tahun (dibulatkan ke bawah)':''
}
function evidence17(m){
 const jobs=m.rows[3]
 const terms=new Set((m.vacancy||'').toLowerCase().match(/[\p{L}]{4,}/gu)||[])
 const lines=[]
 function add(text,base){
  for(const v of String(text||'').split(/\n|(?<=[.!?])\s+/)){
   const t=v.trim().replace(/(\d)%(?:[ \t]*%)+/g,'$1%')
   if(!t||lines.some(x=>x.t===t))continue
   const score=base+(/\d\s*(?:%|tahun|unit|bulan|jam)|ISO\s*\d/i.test(t)?6:0)+Math.min(5,[...terms].filter(w=>t.toLowerCase().includes(w)).length)
   lines.push({t,score})
  }
 }
 add(experience17(jobs),30)
 add(m.summary,5)
 for(const j of jobs){
  add(j.position,9)
  const jobLabel=j.position?j.position+' · ':''
  for(const [data,priority] of [[j.result,7],[j.note,4]])for(const line of (data||'').split(/\n|(?<=[.!?])\s+/))if(line.trim())add(jobLabel+line,priority)
 }
 for(const x of m.rows[4])add(x.skill,3)
 for(const x of m.rows[2])add(x.major,5)
 for(const x of m.rows[5])add(x.note,3)
 let result=''
 for(const {t} of lines.sort((a,b)=>b.score-a.score)){
  if(result.length+t.length+1<=1400)result+=(result?'\n':'')+t
 }
 return result||lines[0]?.t.slice(0,1400).replace(/\s+\S*$/,'')||''
}
function evidenceNote7(evidence,proposal){
 const metrics=t=>String(t).match(/\bISO\s+\d+(?::\d+)?|\b\d+(?:[.,]\d+)*\s*(?:%|tahun|bulan|unit|jam)(?![a-z])|\bnol kecelakaan\b/gi)||[]
 const existing=metrics(proposal).map(x=>x.toLowerCase())
 const missing=[...new Set(metrics(evidence).filter(x=>!existing.includes(x.toLowerCase())))]
 return missing.length?note('Bukti yang belum disebut persis dalam usulan · '+esc(missing.slice(0,8).join(', '))+'. Pertahankan yang relevan setelah mencocokkan konteksnya dengan CV.'):''
}
let wallet=null,inFlight=null,proposalContext
async function balance(){
 if(!auth)return
 try{wallet=await api('/credits')}catch{wallet=null}
 const el=document.getElementById('balance')
 if(el)el.textContent=balanceLabel()
}
function balanceLabel(){return wallet?(wallet.blocked?'Saldo dalam peninjauan':wallet.unlimited?'∞ Kredit AI admin · kuota penyedia tetap berlaku':wallet.balance+' kredit AI tersedia'):'Saldo belum tersedia'}
// The consent form shows exactly which text and context may leave the browser.
function redact23A(s){
 return s.replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,'[disamarkan]')
}
function validTarget23A(ctx){
 return location.hash==='#editor'&&model===ctx.model&&tab===ctx.tab&&lang===ctx.lang&&at(ctx.i)===ctx.target&&
  (ctx.target[ctx.key]||'')===ctx.original&&ctx.kind===ctx.target.kind&&ctx.category===ctx.target.category&&
  (!ctx.tailor||model.vacancy===ctx.vacancy)
}
function changed23A(){
 show('Draf berubah',note('Isi terbaru tetap dipertahankan. Buka kembali saran dari kolom yang ingin diubah.'))
}
const levels7a=new WeakMap()
function level7a(target){
 const chosen=levels7a.get(target)||''
 const options=[['','Otomatis · ikuti konteks'],['graduate','Fresh Graduate'],['junior','Junior'],['experienced','Berpengalaman'],['senior','Senior'],['manager','Manajerial'],['switch','Alih karier']]
 return '<label>Level karier<select id="career7a">'+options.map(([v,t])=>'<option value="'+v+'" '+(chosen===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
}
function assist(i,key,tailor=false,ideas=false){
 if(inFlight)return
 if(tailor&&!model.vacancy?.trim())return noticeC5('Isi lowongan tujuan terlebih dahulu.')
 const target=at(i),original=target[key]||''
 if(tab===4&&!['project','organization'].includes(target.kind))return noticeC5('Pilih Organisasi atau Proyek dahulu.')
 if(!ideas&&!tailor&&!original.trim())return show('Isi teks awal',note(key==='summary'?'Tulis profil singkat dahulu atau gunakan Sesuaikan CV dengan Lowongan.':'Penulisan ulang memerlukan teks awal. Saran Ide bisa dipakai saat kolom masih kosong.')+mini('Kembali','d.close()'))
 const action=key==='summary'?'summary':key==='skill'?'skill':key==='result'?'result':tab===2?'bullet':'rewrite'
 const context=tailor?'vacancy':key==='summary'?'profile':key==='skill'?target.category||'tech':key==='result'?'achievement':tab===2?'responsibility':tab===4?target.kind:'education'
 const heading=tailor?'Sesuaikan CV dengan Lowongan':ideas?'Saran Ide':'Rekomendasi Penulisan Ulang'
 const section=({education:'Pendidikan',responsibility:'Deskripsi pekerjaan dan pencapaian',achievement:'Pencapaian terukur',project:'Proyek',organization:'Organisasi',vacancy:'Profil singkat',profile:'Profil singkat'})[context]||'Keahlian'
 const pref=model.pref21||{}
 const role=tab===2?target.position:tailor?'':model.profile.roleidn
 const parts=[role&&'Jabatan: '+role,tab===1&&[target.degree,target.major].filter(Boolean).join(' '),
  tab===4&&target.position&&'Peran: '+target.position,
  tab===4&&ideas&&target.project&&(context==='organization'?'Kegiatan: ':'Proyek: ')+target.project,
  tab===2&&target.team&&'Divisi: '+target.team,
  pref.industry&&pref.industry!=='Lainnya'&&'Industri: '+pref.industry,

  ideas&&key==='result'&&target.note&&'Tugas: '+target.note.slice(0,260),
  ideas&&key==='skill'&&model.rows[3].find(x=>x.position&&x.position!==role)?.position]
 const focus=redact23A(parts.filter(Boolean).join('\n')).slice(0,650)
 let text=original
 if(key==='skill')text=model.rows[4].map(r=>r.skill).filter(Boolean).join('\n').slice(0,2400)
 if(tailor){
  const evidence=evidence17(model).slice(0,1400)
  if(!evidence.trim())return noticeC5('Isi pengalaman, pendidikan atau keahlian lebih dahulu.')
  text=evidence+'\nLOWONGAN:\n'+model.vacancy.slice(0,900)
 }
 text=redact23A(text)
 const english=englishSource28()||/\b(the|with|for|and|of|using|managed|created|developed|designed|supported|prepared|maintained|improved)\b/i.test(text)&&!/\b(dan|dengan|untuk|dari|yang|di|pada)\b/i.test(text)
 proposalContext={target,original,key,action,i,tab,model,lang,kind:target.kind,category:target.category,ideas,tailor,context,heading,section,vacancy:model.vacancy}
 const local=tailor||ideas?'':btn('Saran lokal · Gratis',"d.close();localAssist("+i+",'"+key+"')",'')
 const online=auth&&cfg.ai
 const category=key==='skill'?'<label>Kelompok ide<select id="aiCategory23">'+[['tech','Teknis'],['soft','Profesional'],['language','Bahasa']].map(([k,t])=>'<option value="'+k+'" '+(context===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label>':''
 const label=ideas?'Isi yang sudah ada (opsional)':tailor?'Bukti CV dan lowongan':'Teks yang ditulis ulang'
 const tip=tailor?'Pertahankan baris LOWONGAN: dan periksa masa kerja. Tinjau kutipan CV dan lowongan yang akan dikirim.':ideas?'Pilih ide yang sesuai pengalaman Anda. Tanda + hanya memilih ide.':'Anda dapat menyunting hasil sebelum mengganti isi kolom.'
 show(heading,'<div class="writing23a">'+(online?
  '<b>'+section+'</b> · <span id="balance" aria-live="polite">'+balanceLabel()+'</span><p>'+tip+'</p>'+
  level7a(target)+'<label>Konteks untuk AI · bisa diedit<textarea id="aiFocus23" maxlength="650" placeholder="Jabatan, bidang atau peran">'+esc(focus)+'</textarea></label>'+
  category+'<label>'+label+'<textarea id="aiInput" maxlength="2400">'+esc(text)+'</textarea></label>'+
  '<label>Bahasa hasil<select id="aiLang23"><option value="id">Indonesia</option><option value="en" '+(english?'selected':'')+'>English</option></select></label><small>Hasil diterapkan ke kolom ini. Untuk versi terpisah, gunakan Terjemahkan CV.</small>'+
  note('Konteks dan teks di atas dikirim setelah Anda menyetujui biaya. Hapus data pribadi. Satu hasil valid dikenai tarif meski diabaikan.'+(ideas?' Memilih beberapa ide tidak menambah biaya.':''))+
  row(local+btn('Setuju dan kirim · cek tarif','requestAI()')):
  note(!client?'Layanan AI belum tersedia. Coba lagi nanti.':!auth?'Masuk untuk menggunakan kredit AI.':'Layanan AI belum diaktifkan.')+row(local+(client&&!auth?btn('Masuk',"d.close();login('profil')"):''))
 )+'</div>')
 if(online)balance()
}
function skillKey23A(t){
 return t.normalize('NFKC').toLowerCase().replace(/^\s*[-•*]\s*/,'').replace(/[.\s]+$/,'').replace(/\s+/g,' ').trim()
}
function reviewIdeas23A(ctx,res){
 const skills=ctx.key==='skill'
 const existing=()=>new Set((skills?model.rows[4].map(x=>x.skill||''):ctx.original.split('\n')).map(skillKey23A))
 const seen=existing()
 const items=res.text.split(/\r?\n/).map(s=>s.replace(/^\s*[-•*]\s*/,'').trim()).filter(s=>{
  const k=skillKey23A(s)
  if(!k||seen.has(k))return false
  seen.add(k);return true
 })
 const title=res.local?'<div class="writing23a"><b>Referensi lokal · Gratis</b><p>'+esc(res.local)+'</p>':'<div class="writing23a"><b>'+ctx.section+'</b> · '+Number(res.cost??1)+' kredit digunakan.'
 if(!items.length)return show(ctx.heading,title+note('Semua ide sudah tercantum. Isi lama tetap dipertahankan.')+'</div>')
 const intro=skills?'Setiap pilihan menjadi satu entri keahlian. Periksa dan isi tingkat penguasaan sendiri.':'Poin terpilih ditambahkan setelah isi lama.'
 show(ctx.heading,title+'<p>Ketuk + untuk memilih ide yang benar-benar Anda lakukan. '+intro+'</p>'+
  '<div class="choices23a">'+items.map(s=>'<button type="button" aria-pressed="false"><span aria-hidden="true">+</span><span>'+esc(s)+'</span></button>').join('')+'</div>'+
  '<div class="actions23a">'+mini('Batal','d.close()')+'<button class="btn blue" id="addIdeas23" disabled>Tambahkan (0)</button></div></div>')
 const choices=all('.choices23a button'),add=$('#addIdeas23')
 const picked=()=>items.filter((s,i)=>choices[i].getAttribute('aria-pressed')==='true')
 for(const b of choices)b.onclick=()=>{
  const on=b.getAttribute('aria-pressed')!=='true'
  b.setAttribute('aria-pressed',String(on));b.firstChild.textContent=on?'✓':'+'
  const n=picked().length
  add.disabled=!n;add.textContent='Tambahkan ('+n+')'
 }
 add.onclick=()=>{
  if(!validTarget23A(ctx))return changed23A()
  const before=existing(),list=picked().filter(x=>!before.has(skillKey23A(x)))
  if(!list.length)return changed23A()
  if(skills){
   const rows=model.rows[4],r=ctx.target
   if(!r.skill?.trim()&&!r.level&&(!r.category||r.category===ctx.context)){
    r.category=ctx.context;r.skill=list.shift()
   }
   rows.splice(ctx.i+1,0,...list.map(skill=>({category:ctx.context,skill,level:''})))
  }else ctx.target[ctx.key]=[ctx.original.trimEnd(),...list].filter(Boolean).join('\n')
  d.close();sync();redraw()
 }
}
function reviewRewrite23A(ctx,res){
 show(ctx.heading,'<div class="writing23a"><b>'+ctx.section+'</b> · '+Number(res.cost??1)+' kredit digunakan.'+
  '<p>Periksa fakta dan angka. Tombol + mengganti seluruh isi '+(ctx.key==='summary'?'profil singkat':'kolom ini')+'.</p>'+
  (ctx.tailor?evidenceNote7(ctx.evidence7,res.text):'')+
  (ctx.original?'<details><summary>Lihat teks awal</summary><p style="white-space:pre-wrap">'+esc(ctx.original)+'</p></details>':'')+
  '<label>Rekomendasi AI · bisa diedit<textarea id="suggestion">'+esc(res.text)+'</textarea></label>'+
  '<div class="actions23a">'+mini('Abaikan','d.close()')+btn('＋ Terapkan','acceptAI()')+'</div></div>')
 window.acceptAI=()=>{
  if(!validTarget23A(ctx))return changed23A()
  const value=$('#suggestion').value.trim()
  if(value){ctx.target[ctx.key]=value;d.close();sync();redraw()}
 }
}
async function requestAI(){
 if(inFlight)return
 const ctx=proposalContext,input=$('#aiInput'),focusInput=$('#aiFocus23')
 if(!input||!focusInput||!ctx||!validTarget23A(ctx))return changed23A()
 const text=input.value.trim(),focus=focusInput.value.trim()
 const sensitive=/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i
 focusInput.setCustomValidity(sensitive.test(focus)||focus.length>650?'Gunakan maksimal 650 karakter tanpa kontak atau tautan.':ctx.ideas&&focus.replace(/^Level:.*$/gm,'').trim().length<2&&text.length<3?'Tambahkan jabatan, jurusan atau konteks lain.':'')
 input.setCustomValidity(!ctx.ideas&&text.length<3||text.length>2400||sensitive.test(text)?'Gunakan maksimal 2.400 karakter tanpa kontak atau tautan. Isi minimal 3 karakter untuk penulisan ulang.':'')
 if(!focusInput.reportValidity()||!input.reportValidity())return
 if(ctx.tailor&&(!text.includes('\nLOWONGAN:')||!text.split('\nLOWONGAN:')[1]?.trim()))return noticeC5('Pertahankan penanda LOWONGAN: dan isi deskripsi posisi.')
 if(ctx.key==='skill')ctx.context=$('#aiCategory23').value
 if(ctx.tailor)ctx.evidence7=text.split('\nLOWONGAN:')[0]
 const career=$('#career7a').value
 levels7a.set(ctx.target,career)
 const period=ctx.tab!==2?'':ctx.target.current?'current':ctx.target.to?'past':''
 const payload={career7a:career,period7a:period,context:ctx.context,action:ctx.action,intent:ctx.ideas?'ideas':ctx.tailor?'tailor':'rewrite',language:$('#aiLang23').value,focus,id:crypto.randomUUID(),text,consent:true}
 inFlight=payload
 show('Menyiapkan saran',note('Draf Anda tetap utuh.')+btn('Batalkan','cancelAI()'))
 try{
  const res=await api('/ai',payload)
  if(inFlight!==payload)return
  if(!validTarget23A(ctx))return changed23A()
  if(ctx.ideas)reviewIdeas23A(ctx,res)
  else reviewRewrite23A(ctx,res)
 }catch(e){
  if(e.message==='declined')return
  if(e.message==='IDEA_LANGUAGE')return show('Bahasa saran belum sesuai',note('Saran tidak diterapkan. Kredit dikembalikan. Periksa bahasa hasil sebelum mencoba lagi.')+btn('Tutup','d.close()'))
  if(inFlight===payload&&!validTarget23A(ctx))return changed23A()
  if(inFlight===payload&&ctx.ideas&&ctx.context==='tech'&&/^(?:HTTP_\d{3}|UPSTREAM|RATE|LIMIT|NETWORK|PARAM|MODEL|PROVIDER|IDEAS|FORMAT|503)$/.test(e.message)){
   const options=localSkills23B(focus,text)
   const message='AI belum tersedia. '+(e.message==='503'?'Tidak ada kredit terpakai.':'Kredit dikembalikan.') 
   if(options.length)return reviewIdeas23A(ctx,{local:message+' Pilihan berikut berasal dari daftar lokal. Pilih hanya yang Anda kuasai.',text:options.join('\n')})
  }
  if(inFlight===payload&&ctx.tailor&&['NUMBERS','STYLE','LENGTH','RELEVANCE','SAME','FORMAT'].includes(e.message))return localProfile19(ctx)
  if(inFlight===payload&&!ctx.ideas&&ctx.action==='bullet'&&e.message==='SAME'){
   const items=text.replace(/\bberkoordinasi dengan (.+?) untuk penyelesaian ([^.,;\n]+)/gi,'menyelesaikan $2 bersama $1').replace(/\bmembuat dan menerapkan SOP\b/gi,'menyusun dan menerapkan SOP').replace(/(^|\n)([•* -]*)bertugas untuk (me\w+)/gi,(_,nl,p,v)=>nl+p+v[0].toUpperCase()+v.slice(1)).split(/\n+|(?<=\.)\s+(?=[A-Z])/).filter(x=>x.trim()).map(x=>'• '+x.replace(/^\s*[-•*]\s*/,'').trim()).join('\n')
   if(items.replace(/[^a-z0-9]/gi,'')===text.replace(/[^a-z0-9]/gi,''))return show('Belum ada perbaikan',note('Hasil AI mengulang teks awal. Kredit dikembalikan. Tambahkan cakupan, metode atau tujuan yang benar-benar Anda tangani.'))
   show('Format butir lokal',note('AI tidak menghasilkan perubahan berarti. Kredit dikembalikan. Alternatif lokal gratis. Periksa kembali arti dan cakupan tugas sebelum menerapkan.')+'<textarea id=suggestion style="width:100%;height:200px">'+esc(items)+'</textarea>'+btn('Terapkan format','applyBullet15()'))
   window.applyBullet15=()=>{if(validTarget23A(ctx)){ctx.target[ctx.key]=$('#suggestion').value;sync();redraw()}d.close()}
   return
  }
  if(inFlight===payload)e.message==='402'?emptyCredits():show('Saran belum tersedia',note(({VERSION23:'Fitur ini sementara belum tersedia. Kredit tidak terpakai.',IDEAS:'Belum ada cukup ide berbeda yang bisa digunakan. Kredit dikembalikan. Tambahkan konteks peran atau jurusan.',LENGTH:'Profil terlalu pendek atau panjang. Target 3 kalimat, 40–65 kata. Kredit dikembalikan.',STYLE:'Profil masih memuat kata ganti atau klise. Kredit dikembalikan.',RELEVANCE:'Belum ditemukan kecocokan dengan bukti di CV. Periksa keahlian dan lowongan. Kredit dikembalikan.',SAME:'Hasil terlalu mirip dengan teks awal. Kredit dikembalikan.',FORMAT:'Format hasil tidak lengkap. Kredit dikembalikan.',NUMBERS:ctx.action==='summary'?'Ada angka atau satuan yang tidak cocok dengan bukti CV. Periksa durasi kerja dan angka sebelum LOWONGAN. Kredit dikembalikan.':'Angka atau persentase berubah. Kredit dikembalikan.',PROVIDER:'Tidak ada hasil valid dari model yang disetujui. Kredit dikembalikan.',declined:'Pengiriman dibatalkan. Kredit tetap utuh.',402:'Kredit habis.',403:'Akses dibatasi.',424:'Respons gagal atau tidak valid. Kredit sudah dikembalikan.',422:'Periksa panjang teks dan hapus data kontak.',503:'Penyedia belum aktif.'})[e.message]||aiMessage15(e.message)))
 }finally{if(inFlight===payload)inFlight=null;balance()}
}
async function cancelAI(){
 const req=inFlight
 if(!req)return
 inFlight=null
 show('Membatalkan',note('Menunggu konfirmasi saldo.'))
 let msg='Periksa saldo di Akun. Kredit yang masih tertahan dipulihkan saat saldo diperiksa setelah 10 menit.'
 try{
  const v=await api('/ai',{id:req.id,action:req.action,cancel:true})
  msg=v.state==='released'?'Kredit dikembalikan.':'Hasil sudah diproses. Periksa saldo.'
 }catch{}
 if(d.open&&d.textContent.includes('Membatalkan'))show('Permintaan dihentikan',note(msg))
 balance()
}

function careerAI(action){
 if(!auth||!cfg.ai)return show('Asisten AI',note('Masuk dan aktifkan layanan AI terlebih dahulu.'))
 if(['letter','email'].includes(action)&&(!role.trim()||!org.trim()))return noticeC5('Isi posisi dan perusahaan di menu Surat & Email.')
 const title={ats:'Ulasan ATS',match:'Cocokkan lowongan',letter:'Surat lamaran',email:'Email lamaran'}[action]
 const checking=['ats','match'].includes(action)
 if(checking&&!$('#source').value.trim())return noticeC5('Isi teks CV terlebih dahulu.')
 if(action==='match'&&!$('#keys').value.trim())return noticeC5('Isi kata kunci lowongan terlebih dahulu.')
 const value=checking?((action==='match'?'Lowongan · '+$('#keys').value+'\n':'')+'CV · '+$('#source').value.split('\n').filter(line=>!private24(line)).join('\n')).slice(0,2300):applicationEvidence27()
 show(title,(checking?note('Maksimal 2.300 karakter awal. Baris yang diduga sensitif disaring. Periksa ulang nama dan data pribadi.'):'')+note((checking?'':'Tulis syarat lowongan di atas “Bukti dari CV”. Cantumkan hanya pengalaman nyata di bawahnya. ')+ 'Hapus nama dan data kontak. Hanya teks dalam kotak ini yang dikirim.')+'<textarea id="careerInput" style="height:220px;width:100%" maxlength="2400">'+esc(redact23A(value))+'</textarea>'+btn('Tinjau biaya',"runCareer('"+action+"')"))
}
async function runCareer(action){
 const text=$('#careerInput').value.trim()
 if(['ats','match'].includes(action)&&private24(text))return noticeC5('Hapus NIK, tanggal lahir dan alamat rinci terlebih dahulu.')
 if(inFlight||text.length<3||text.length>2400||/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(text))return noticeC5('Gunakan 3–2.400 karakter tanpa kontak atau tautan.')
 if(['letter','email'].includes(action)&&(!text.includes('Bukti dari CV:')||!text.split('Bukti dari CV:').at(-1).trim()))return noticeC5('Tambahkan pengalaman, pendidikan, atau keahlian setelah “Bukti dari CV:”.')
 const req={id:crypto.randomUUID(),text,action,consent:true,...(englishSource28()?{output28:'en'}:{})}
 inFlight=req
 show('Memeriksa permintaan',btn('Batalkan','cancelAI()'))
 try{
  const r=await api('/ai',req)
  if(inFlight!==req)return
  show('Tinjau hasil',note((r.cost??1)+' kredit. Periksa semua fakta sebelum menggunakan hasilnya.')+'<textarea id="careerOut" style="height:260px;width:100%">'+esc(r.text)+'</textarea>'+($('#letterText')?btn('Gunakan sebagai draf',"compose("+(action==='email'?1:0)+",document.getElementById('careerOut').value);d.close()"):btn('Tutup','d.close()')))
 }catch(e){if(e.message==='declined')return;if(inFlight===req)e.message==='402'?emptyCredits():show('Permintaan dihentikan',note(aiMessage15(e.message))+(['letter','email'].includes(action)?btn('Buat draf lokal gratis','d.close();compose('+(action==='email'?1:0)+')') :''))}
 finally{if(inFlight===req)inFlight=null;balance()}
}

function emptyCredits(q){show('Kredit AI tidak cukup',note(q?'Perlu '+q.cost+' kredit. Saldo Anda '+q.balance+' kredit.':'Periksa saldo atau tambah kredit untuk melanjutkan.')+row(btn('Tambah kredit','topup14()')+btn('Nanti','d.close()','')))}
async function topup14(){
 if(!auth){d.close();return login('profil')}
 await loadPasses11()
 if(passError)return noticeC5('Status paket belum terbaca. Silakan coba lagi.')
 if(!current11().length)return show('Isi ulang kredit AI',note('Isi ulang tersedia selama paket berbayar Anda aktif.')+btn('Pilih paket',"d.close();go('paket')"))
 if(!canPay7()||!top6.enabled)return noticeC5('Isi ulang sedang tidak tersedia.')
 const rupiah='Rp'+top6.price.toLocaleString('id-ID')
 show('Isi ulang '+top6.credits+' kredit AI',note(rupiah+' · Berlaku '+top6.access_days+' hari sejak pembelian, termasuk setelah paket berakhir. Masa aktif paket tidak berubah. Simulasi QRIS. Jangan gunakan uang asli.')+linkTo('syarat','Ketentuan')+'<label class=tick><input type=checkbox id=agree14>Saya menyetujui ketentuan uji.</label>'+btn('Buat QRIS · '+rupiah,'buy14(this)')+'<div id=pay14></div>')
}
async function buy14(b){
 if(paying||!$('#agree14').checked)return noticeC5('Setujui ketentuan dan tunggu proses sebelumnya selesai.')
 const area=$('#pay14');paying=true;b.disabled=true
 try{
 const id=crypto.randomUUID(),r=await api('/checkout',{id,code:'ai50-v1',credits:top6.credits,days:top6.access_days,terms:'sandbox-1',amount:top6.price})
 area.innerHTML=note('CV2-'+esc(r.id||id)+' · '+(r.issue?'Kode QR belum tersedia. Periksa status pesanan.':'QRIS simulasi'))+btn('Periksa status',"d.close();checkPayment('"+(r.id||id)+"')")
 if(r.qr)area.prepend(qrImage(r.qr))
 if(['#tes','#gaji'].includes(location.hash)&&area.isConnected)watchEnglishPayment(area,r.id||id)
 }catch{area.textContent='Status belum pasti. Periksa Riwayat sebelum memesan kembali.'}finally{paying=false}
}
let english15=false,source15=''
function aiMessage15(code){
 if(code==='declined')return 'Pengiriman dibatalkan.'
 if(code==='402')return 'Kredit tidak cukup.'
 if(code==='422')return 'Periksa panjang teks dan hapus data kontak.'
 if(code==='503'||code==='429')return 'Layanan belum tersedia. Coba lagi nanti.'
 if(/^(HTTP_\d{3}|KEY|RATE|LIMIT|MODEL|NETWORK|PARAM|UPSTREAM|PROVIDER|TRUNCATED|FIELDS|FORMAT|NUMBERS)$/.test(code))return (['FIELDS','FORMAT','NUMBERS','TRUNCATED'].includes(code)?'Hasil belum sesuai. Periksa teks lalu coba lagi.':'Layanan sedang terganggu. Coba lagi nanti.')+' Kredit dikembalikan.'
 return 'Hasil belum dapat dipastikan. Periksa saldo dan riwayat sebelum mencoba lagi.'
}

function back15(){switchDoc18(isMail,false)}
function preview15(){
 if(isMail||!letter.trim())return noticeC5('Buat surat lamaran terlebih dahulu.')
 const tier=codes.indexOf(right11()?.code)
 if(tier<letterTier29(english15))return show('Pratinjau surat',note('Surat satu bahasa tersedia di Basic. Pilih Complete untuk dua bahasa.')+CVP.letterPages(letter,english15?'en':'id',theme23()).map(pg=>'<div class="folio">'+sheetSVG([...pg,{s:"CV Pro | Preview",x:430,y:810,z:10,color:"#66738A"}])+'</div>').join(''))
 const pdf=CVP.pdf({previewLetter:letter,theme:theme23()},english15?'en':'id')
 const url=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}))
 show('Preview PDF surat','<iframe title="PDF" style="width:100%;height:60vh" src="'+url+'"></iframe><a target="_blank" rel="noopener" href="'+url+'">Buka PDF di tab baru</a>')
 d.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
}

// Offline recovery uses only source CV details and the target role. Never copy qualifications.
function localProfile19(ctx){
 const m=ctx.model,job=(m.vacancy||'').trim(),lower=job.toLowerCase()
 const target=job.match(/^(?:posisi|jabatan|job title)\s*[:–-]\s*([^\n.;]+)/im)?.[1]?.trim()||''
 const score=s=>(s.toLowerCase().match(/[\p{L}]{4,}/gu)||[]).filter(w=>lower.includes(w)).length
 const rank=arr=>arr.filter(Boolean).sort((a,b)=>score(b)-score(a))
 const skills=rank(m.rows[4].map(x=>x.skill?.trim())).slice(0,3)
 const experience=rank(m.rows[3].map(x=>x.position?.trim()))[0]
 const major=m.rows[2].find(x=>x.major)?.major
 const examples=rank([...m.rows[3],...m.rows[5]].flatMap(r=>[r.result,r.note]).filter(Boolean).flatMap(s=>s.split(/\n+/)).map(s=>s.trim().replace(/^[-•*]\s*/,'').replace(/[.!?]+$/,'')).filter(s=>s.length<220&&!/\b(saya|aku|kami)\b/i.test(s)))
 const proof=examples.find(s=>/\d%/.test(s))||examples[0]
 if(!proof&&!skills.length&&!major&&!experience)return show('Lengkapi bukti CV',note('Tambahkan satu keahlian, pengalaman atau jurusan untuk membuat draf di perangkat.'))
 const list=new Intl.ListFormat('id',{type:'conjunction'}).format(skills)
 const opener=(target?'Kandidat '+target:'Kandidat')+(experience?' dengan pengalaman sebagai '+experience:major?' berlatar pendidikan '+major:' dengan keahlian dalam '+list)
 const closing=skills.length&&(experience||major)?'Siap memanfaatkan '+list+' untuk mendukung pelaksanaan tugas dan pencapaian target tim'+(target?' pada posisi '+target:''):'Siap menerapkan pengalaman tersebut untuk mendukung prioritas tim dan menjaga kualitas hasil kerja'
 const draft=[opener,proof,closing].filter(Boolean).join('. ')+'.'
 show('Draf lokal · Tanpa biaya',note('Hasil AI tidak lolos pemeriksaan. Kredit dikembalikan. Draf ini dirangkai di perangkat dari CV. Periksa jabatan, bukti dan kesesuaian dengan lowongan.')+evidenceNote7(ctx.evidence7,draft)+'<textarea id=suggestion style="width:100%;height:230px">'+esc(draft)+'</textarea>'+row(btn('Abaikan','d.close()','')+btn('Terapkan draf','acceptAI()')))
 window.acceptAI=()=>{
  if(!validTarget23A(ctx))return show('Draf berubah',note('Buka kembali profil terbaru.'))
  const text=$('#suggestion').value.trim()
  if(text){m.summary=text;sync();d.close();redraw()}
 }
}

function localSkills23B(focus,text){
 const groups=[
 [/finance|accounting|akuntan|keuangan|pajak|tax|audit/i,['Cash Flow Management','Budgeting','SAP FI/CO','e-Faktur','Ortax','Financial Modeling','Variance Analysis','Treasury Management','Coretax DJP','SAP S/4HANA']],
 [/data analyst|analis data|business intelligence/i,['SQL','Power BI','Tableau','Python','Data Cleaning']],
 [/developer|programmer|software engineer/i,['Git','JavaScript','SQL','REST API','Unit Testing']],
 [/marketing|pemasaran/i,['Google Analytics','SEO','Google Ads','Meta Ads Manager']],
 [/desain|designer/i,['Figma','Adobe Illustrator','Adobe Photoshop','Typography']],
 [/human resources|rekrutmen|hrd/i,['HRIS','Payroll','Talent Acquisition','Workforce Planning']]
 ]
 const role=focus.split('\n')[0]
 const pool=(groups.find(([re])=>re.test(role))||groups.find(([re])=>re.test(focus)))?.[1]||[]
 const known=new Set([text,...model.rows[4].map(r=>r.skill||'')].flatMap(x=>x.split(/\n|[;•()]|\s+&\s+/)).map(skillKey23A))
 return pool.filter(x=>!known.has(skillKey23A(x))).slice(0,6)
}

function watchEnglishPayment(area,id){
 const check=area.querySelector('button')
 const message=document.createElement('p')
 message.setAttribute('role','status')
 area.append(message)
 let timer,attempt=0,running=false
 const active=()=>area.isConnected&&['#tes','#gaji'].includes(location.hash)&&auth
 async function poll(){
  if(!active()||running)return
  clearTimeout(timer)
  running=true
  check.disabled=true
  try{
   const res=await api('/status',{id})
   if(!active())return
   if(res.status==='ready'){
    if(d.open)d.close()
    await (location.hash==='#gaji'?career26:english26).init()
    return
   }
   if(['expired','cancelled','canceled','failed','refund','deny'].includes(res.status)){
    message.textContent='Pembayaran tidak selesai. Lihat detail di Riwayat.'
    return
   }
   message.textContent='Menunggu konfirmasi pembayaran…'
  }catch{message.textContent='Status belum terbaca. Jangan membayar ulang.'}
  finally{running=false;check.disabled=false}
  if(++attempt<40)timer=setTimeout(poll,7500)
  else message.textContent='Gunakan Periksa status atau buka Riwayat untuk melihat konfirmasi.'
 }
 check.onclick=poll
 message.textContent='Saldo akan diperbarui otomatis setelah pembayaran terkonfirmasi.'
 timer=setTimeout(poll,5000)
}
