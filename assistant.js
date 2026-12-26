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
 const parts=[experience17(jobs),m.rows[4].map(x=>x.skill).filter(Boolean).join(', ').slice(0,270),
 ...jobs.slice(0,4).map(x=>[x.position,x.result?.slice(0,220),x.note?.slice(0,210)].filter(Boolean).join(' • ')),
 ...m.rows[2].map(x=>x.major),...m.rows[5].map(x=>x.note),m.summary?.slice(0,300)]
 return parts.filter(Boolean).join('\n')
}
let wallet=null,inFlight=null,proposalContext
async function balance(){
 if(!auth)return
 try{wallet=await api('/credits')}catch{wallet=null}
 const el=document.getElementById('balance')
 if(el)el.textContent=balanceLabel()
}
function balanceLabel(){return wallet?(wallet.blocked?'Saldo dalam peninjauan':wallet.unlimited?'∞ Kredit AI admin · kuota penyedia tetap berlaku':wallet.balance+' kredit AI tersedia'):'Saldo belum tersedia'}
function assist(i,key,tailor=false){
 if(tailor&&!model.vacancy?.trim())return alert('Isi lowongan tujuan terlebih dahulu.')
 if(inFlight)return
 const target=at(i),original=target[key]||''
 if(tab===4&&!target.kind)return alert('Pilih Organisasi atau Proyek dahulu.')
 const action=key==='summary'?'summary':key==='skill'?'skill':key==='result'?'result':tab===2?'bullet':'rewrite'
 let text=original
 if(action==='summary')text=evidence17(model)
 if(action==='skill'&&!text)text=model.rows[3].map(x=>x.note).filter(Boolean).join('\n')
 if(action==='summary'){
  text=text.slice(0,tailor?1400:2300)
  if(!text.trim())return alert('Isi pengalaman, pendidikan atau keahlian lebih dahulu.')
  if(tailor)text+='\nLOWONGAN:\n'+model.vacancy.slice(0,900)
 }
 text=text.replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,'[disamarkan]')
 proposalContext={target,original,key,action,i,tab,model}
 const local=tailor?'':btn('Saran lokal · Gratis','d.close();localAssist('+i+',\''+key+'\')','')
 const online=auth&&cfg.ai
 show(tailor?'Sesuaikan profil dengan lowongan':action==='bullet'?'Perbaiki Tanggung Jawab':'Asisten CV',online?
 (tailor?note('Jika angka tidak cocok, AI dapat mencoba ulang tanpa angka. Tarif ditampilkan sebelum pengiriman. Periksa pengalaman dan keahlian. Hapus masa kerja yang tidak relevan dan pertahankan baris LOWONGAN. Sasaran 3 kalimat, 40–65 kata.'):'')+'<strong id="balance" aria-live="polite">'+balanceLabel()+'</strong><label>Teks yang akan dikirim ke AI<textarea id="aiInput" maxlength="2400" style="width:100%;height:150px">'+esc(text)+'</textarea></label>'+note('Hapus nama dan data pribadi. Hanya teks di atas yang dikirim ke AI. Kredit sesuai tarif per hasil valid meski tidak diterapkan. Admin tanpa batas memakai 0 kredit.')+row(local+btn('Setuju dan kirim · cek tarif','requestAI()')):
 note(!client?'Mode lokal. Saran dasar dibuat di perangkat tanpa mengirim data.':!auth?'Masuk untuk menggunakan kredit AI.':'Layanan AI belum diaktifkan.')+row(local+(client&&!auth?btn('Masuk',"d.close();login('profil')" ):'')))
 if(online)balance()
}
async function requestAI(){
 if(inFlight)return
 const ctx=proposalContext,input=document.getElementById('aiInput'),text=input.value.trim()
 input.setCustomValidity(text.length<3||text.length>2400||/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(text)?'Gunakan 3–2.400 karakter tanpa kontak atau tautan.':'')
 if(!input.reportValidity())return
 if(ctx.action==='summary'&&(!text.includes('\nLOWONGAN:')||!text.split('\nLOWONGAN:')[1]?.trim()))return alert('Pertahankan penanda LOWONGAN: dan isi deskripsi posisi.')
 const payload={context:ctx.tab===4?ctx.target.kind:undefined,action:ctx.action,id:crypto.randomUUID(),text,consent:true}
 inFlight=payload
 show('Menyiapkan saran',note('Draf Anda tetap utuh.')+btn('Batalkan','cancelAI()'))
 try{
  const res=await api('/ai',payload)
  if(inFlight!==payload)return
  show('Tinjau saran',note((res.cost??1)+' kredit digunakan. Pastikan jabatan, angka, dan fakta sesuai.')+'<p style="white-space:pre-wrap">'+esc(text)+'</p><label>Saran AI<textarea id="suggestion" style="width:100%;height:170px">'+esc(res.text)+'</textarea></label>'+row(btn('Abaikan','d.close()','')+btn('Terapkan','acceptAI()')))
  window.acceptAI=()=>{
   if(model!==ctx.model||tab!==ctx.tab||at(ctx.i)!==ctx.target||(ctx.target[ctx.key]||'')!==ctx.original)return show('Draf berubah',note('Ulangi permintaan dari isian terbaru.'))
   const value=document.getElementById('suggestion').value.trim()
   if(value){ctx.target[ctx.key]=value;d.close();sync();redraw()}
  }
 }catch(e){
  if(inFlight===payload&&ctx.action==='summary'&&['NUMBERS','STYLE','LENGTH','RELEVANCE','SAME','FORMAT'].includes(e.message))return localProfile19(ctx)
  if(inFlight===payload&&ctx.action==='bullet'&&e.message==='SAME'){
   const items=text.replace(/\bberkoordinasi dengan (.+?) untuk penyelesaian ([^.,;\n]+)/gi,'menyelesaikan $2 bersama $1').replace(/\bmembuat dan menerapkan SOP\b/gi,'menyusun dan menerapkan SOP').replace(/(^|\n)([•* -]*)bertugas untuk (me\w+)/gi,(_,nl,p,v)=>nl+p+v[0].toUpperCase()+v.slice(1)).split(/\n+|(?<=\.)\s+(?=[A-Z])/).filter(x=>x.trim()).map(x=>'• '+x.replace(/^\s*[-•*]\s*/,'').trim()).join('\n')
   if(items.replace(/[^a-z0-9]/gi,'')===text.replace(/[^a-z0-9]/gi,''))return show('Belum ada perbaikan',note('Hasil AI mengulang teks awal. Kredit dikembalikan. Tambahkan cakupan, metode atau tujuan yang benar-benar Anda tangani.'))
   show('Format butir lokal',note('AI tidak menghasilkan perubahan berarti. Kredit dikembalikan. Alternatif lokal gratis. Periksa kembali arti dan cakupan tugas sebelum menerapkan.')+'<textarea id=suggestion style="width:100%;height:200px">'+esc(items)+'</textarea>'+btn('Terapkan format','applyBullet15()'))
   window.applyBullet15=()=>{if(model===ctx.model&&ctx.target[ctx.key]===ctx.original){ctx.target[ctx.key]=$('#suggestion').value;sync();redraw()}d.close()}
   return
  }
  if(inFlight===payload)e.message==='402'?emptyCredits():show('Saran belum tersedia',note(({LENGTH:'Profil terlalu pendek atau panjang. Target 3 kalimat, 40–65 kata. Kredit dikembalikan.',STYLE:'Profil masih memuat kata ganti atau klise. Kredit dikembalikan.',RELEVANCE:'Belum ditemukan kecocokan dengan bukti di CV. Periksa keahlian dan lowongan. Kredit dikembalikan.',SAME:'Hasil terlalu mirip dengan teks awal. Kredit dikembalikan.',FORMAT:'Format hasil tidak lengkap. Kredit dikembalikan.',NUMBERS:ctx.action==='summary'?'Ada angka atau satuan yang tidak cocok dengan bukti CV. Periksa durasi kerja dan angka sebelum LOWONGAN. Kredit dikembalikan.':'Angka atau persentase berubah. Kredit dikembalikan.',PROVIDER:'Tidak ada hasil valid dari model yang disetujui. Kredit dikembalikan.',declined:'Pengiriman dibatalkan. Kredit tetap utuh.',402:'Kredit habis.',403:'Akses dibatasi.',424:'Respons gagal atau tidak valid. Kredit sudah dikembalikan.',422:'Periksa panjang teks dan hapus data kontak.',503:'Penyedia belum aktif.'})[e.message]||'Periksa saldo di Akun sebelum mencoba lagi.'))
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
 const title={ats:'Ulasan ATS',match:'Cocokkan lowongan',letter:'Surat lamaran',email:'Email lamaran'}[action]
 const context=['ats','match'].includes(action)?$('#keys').value:[role||data[1],org].filter(Boolean).join(' · ')
 const value=[context,data[4],...(['letter','email'].includes(action)?[data[5],data[6],data[7]]:[])].filter(Boolean).join('\n').slice(0,2300).replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,'[disamarkan]')
 show(title,note('Tambahkan pengalaman relevan dan persyaratan lowongan. Hapus nama dan data kontak. Hanya isi kotak ini yang akan dikirim.')+'<textarea id="careerInput" style="height:220px;width:100%" maxlength="2400">'+esc(value)+'</textarea>'+btn('Pilih dan tinjau penyedia',"runCareer('"+action+"')"))
}
async function runCareer(action){
 const text=$('#careerInput').value.trim()
 if(inFlight||text.length<3||text.length>2400||/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(text))return alert('Gunakan 3–2.400 karakter tanpa kontak atau tautan.')
 const req={id:crypto.randomUUID(),text,action,consent:true}
 inFlight=req
 show('Memeriksa permintaan',btn('Batalkan','cancelAI()'))
 try{
  const r=await api('/ai',req)
  if(inFlight!==req)return
  show('Tinjau hasil',note((r.cost??1)+' kredit · '+esc(r.provider)+'. Periksa semua fakta sebelum menggunakan hasilnya.')+'<textarea id="careerOut" style="height:260px;width:100%">'+esc(r.text)+'</textarea>'+($('#letterText')?btn('Gunakan sebagai draf',"compose("+(action==='email'?1:0)+",document.getElementById('careerOut').value);d.close()"):btn('Tutup','d.close()')))
 }catch(e){if(inFlight===req)e.message==='402'?emptyCredits():show('Permintaan dihentikan',note(aiMessage15(e.message))+(['letter','email'].includes(action)?btn('Buat draf lokal gratis','d.close();compose('+(action==='email'?1:0)+')') :''))}
 finally{if(inFlight===req)inFlight=null;balance()}
}

function emptyCredits(){show('Kredit AI tidak cukup',note('50 kredit AI · Rp5.000. Paket CV dan masa aktif tetap.')+row(btn('Tambah kredit','topup14()')+btn('Nanti','d.close()','')))}
function topup14(){
 if(!auth){d.close();return login('profil')}
 show('Isi ulang 50 kredit AI',note('Rp5.000 · Sekali bayar. Tidak membeli CV, menambah masa aktif atau mengganti paket. QRIS Sandbox untuk simulasi saja.')+linkTo('syarat','Ketentuan')+'<label class=tick><input type=checkbox id=agree14>Saya menyetujui ketentuan uji.</label>'+btn('Buat QRIS · Rp5.000','buy14(this)')+'<div id=pay14></div>')
}
async function buy14(b){
 if(paying||!$('#agree14').checked)return alert('Setujui ketentuan dan tunggu proses sebelumnya selesai.')
 const area=$('#pay14');paying=true;b.disabled=true
 try{
 const id=crypto.randomUUID(),r=await api('/checkout',{id,code:'ai50-v1',terms:'sandbox-1',amount:5000})
 area.innerHTML=note('CV2-'+esc(r.id||id)+' · '+esc(r.issue||'QRIS Sandbox'))+btn('Periksa status',"d.close();checkPayment('"+(r.id||id)+"')")
 if(r.qr)area.prepend(qrImage(r.qr))
 }catch{area.textContent='Status belum pasti. Periksa Riwayat sebelum memesan kembali.'}finally{paying=false}
}
let english15=false,source15=''
function aiMessage15(code){
 const cause20={KEY:'Akses penyedia ditolak. Periksa kunci dan izin model.',RATE:'Penyedia membatasi permintaan. Tunggu atau pilih cadangan.',LIMIT:'Batas alokasi atau kuota aplikasi tercapai. Periksa Manajemen AI.',MODEL:'Model atau alamat API tidak ditemukan.',NETWORK:'Penyedia tidak terjangkau atau melewati batas waktu.',PARAM:'Penyedia menolak parameter permintaan.',UPSTREAM:'Penyedia mengembalikan kesalahan layanan.',TRUNCATED:'Jawaban terpotong. Ringkas teks.',FIELDS:'Jumlah baris, angka, bahasa atau kode pelindung tidak sesuai.',FORMAT:'Format jawaban tidak terbaca.'}
 if(Object.hasOwn(cause20,code))return cause20[code]+' Kredit dikembalikan. ('+code+')'

 return ({declined:'Pengiriman dibatalkan.',422:'Periksa panjang teks, kontak dan pilihan penyedia.',503:'Model belum aktif untuk fitur ini.',NUMBERS:'Angka baru terdeteksi. Kredit dikembalikan.',FORMAT:'Format respons tidak lengkap atau kode nama berubah. Kredit dikembalikan.',PROVIDER:'Penyedia belum memberikan respons valid. Periksa riwayat model. Kredit dikembalikan.',429:'Batas layanan tercapai. Coba lagi nanti.'})[code]||'Periksa koneksi dan saldo. Kode '+esc(code)
}
function back15(){switchDoc18(isMail,false)}
function preview15(){
 if(isMail||!letter.trim())return alert('Buat surat lamaran terlebih dahulu.')
 const tier=codes.indexOf(right11()?.code)
 if(tier<(english15?3:2))return show('Pratinjau surat',note('Unduh PDF '+(english15?'Inggris mulai Complete':'Indonesia mulai Basic')+'.')+CVP.letterPages(letter,english15?'en':'id').map(pg=>'<div class="folio">'+sheetSVG([...pg,{s:"CV Pro | Preview",x:430,y:810,z:10,color:"#66738A"}])+'</div>').join(''))
 const pdf=CVP.pdf({previewLetter:letter},english15?'en':'id')
 const url=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}))
 show('Preview PDF surat','<iframe title="PDF" style="width:100%;height:60vh" src="'+url+'"></iframe><a target="_blank" rel="noopener" href="'+url+'">Buka PDF di tab baru</a>')
 d.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true})
}

// Offline recovery uses only source CV details and the target role. Never copy qualifications.
function localProfile19(ctx){
 const m=ctx.model,job=(m.vacancy||'').trim(),lower=job.toLowerCase()
 const target=job.match(/^(?:posisi|jabatan|job title)\s*[:–-]\s*([^\n.;]+)/im)?.[1]?.trim()||m.profile.roleidn?.trim()
 const score=s=>(s.toLowerCase().match(/[\p{L}]{4,}/gu)||[]).filter(w=>lower.includes(w)).length
 const rank=arr=>arr.filter(Boolean).sort((a,b)=>score(b)-score(a))
 const skills=rank(m.rows[4].map(x=>x.skill?.trim())).slice(0,3)
 const experience=rank(m.rows[3].map(x=>x.position?.trim()))[0]
 const major=m.rows[2].find(x=>x.major)?.major
 const examples=rank([...m.rows[3],...m.rows[5]].flatMap(r=>[r.result,r.note]).filter(Boolean).flatMap(s=>s.split(/\n+/)).map(s=>s.trim().replace(/^[-•*]\s*/,'').replace(/[.!?]+$/,'')).filter(s=>s.length<220&&!/\b(saya|aku|kami)\b/i.test(s)))
 const proof=examples[0]
 if(!proof&&!skills.length&&!major&&!experience)return show('Lengkapi bukti CV',note('Tambahkan satu keahlian, pengalaman atau jurusan untuk membuat draf di perangkat.'))
 const list=new Intl.ListFormat('id',{type:'conjunction'}).format(skills)
 const opener=(target?'Kandidat '+target:'Kandidat')+(experience?' dengan pengalaman sebagai '+experience:major?' berlatar pendidikan '+major:' dengan keahlian dalam '+list)
 const closing=skills.length&&(experience||major)?'Siap memanfaatkan '+list+' untuk mendukung pelaksanaan tugas dan pencapaian target tim'+(target?' pada posisi '+target:''):'Siap menerapkan pengalaman tersebut untuk mendukung prioritas tim dan menjaga kualitas hasil kerja'
 const draft=[opener,proof,closing].filter(Boolean).join('. ')+'.'
 show('Draf lokal · Tanpa biaya',note('Hasil AI tidak lolos pemeriksaan. Kredit dikembalikan. Draf ini dirangkai di perangkat dari CV. Periksa jabatan, bukti dan kesesuaian dengan lowongan.')+'<textarea id=suggestion style="width:100%;height:230px">'+esc(draft)+'</textarea>'+row(btn('Abaikan','d.close()','')+btn('Terapkan draf','acceptAI()')))
 window.acceptAI=()=>{
  if(model!==m||m.summary!==ctx.original||tab!==ctx.tab)return show('Draf berubah',note('Buka kembali profil terbaru.'))
  const text=$('#suggestion').value.trim()
  if(text){m.summary=text;sync();d.close();redraw()}
 }
}
