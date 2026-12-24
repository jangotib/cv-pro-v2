let wallet=null,inFlight=null,proposalContext
async function balance(){
 if(!auth)return
 try{wallet=await api('/credits')}catch{wallet=null}
 const el=document.getElementById('balance')
 if(el)el.textContent=balanceLabel()
}
function balanceLabel(){return wallet?(wallet.blocked?'Saldo dalam peninjauan':wallet.balance+' kredit AI tersedia'):'Saldo belum tersedia'}
function assist(i,key,tailor=false){
 if(tailor&&!model.vacancy?.trim())return alert('Isi lowongan tujuan terlebih dahulu.')
 if(inFlight)return
 const target=at(i),original=target[key]||''
 const action=key==='summary'?'summary':key==='skill'?'skill':key==='result'?'result':tab===2?'bullet':'rewrite'
 let text=original
 if(action==='summary')text=[model.profile.roleidn,original.slice(0,400),...model.rows[3].map(x=>[x.position,x.note,x.result].filter(Boolean).join(' • ')),...model.rows[2].map(x=>x.major),...model.rows[4].map(x=>x.skill)].filter(Boolean).join('\n')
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
 show(tailor?'Sesuaikan profil dengan lowongan':action==='bullet'?'AI Bullet Enhancer':'Asisten CV',online?
 '<strong id="balance" aria-live="polite">'+balanceLabel()+'</strong><label>Teks yang akan dikirim ke AI<textarea id="aiInput" maxlength="2400" style="width:100%;height:150px">'+esc(text)+'</textarea></label>'+note('Hapus nama dan data pribadi. Hanya teks di atas yang dikirim ke AI. Hasil valid menggunakan 1 kredit meski tidak diterapkan.')+row(local+btn('Setuju dan kirim · 1 kredit','requestAI()')):
 note(!client?'Mode lokal. Saran dasar dibuat di perangkat tanpa mengirim data.':!auth?'Masuk untuk menggunakan kredit AI.':'Layanan AI belum diaktifkan.')+row(local+(client&&!auth?btn('Masuk',"d.close();login('profil')" ):'')))
 if(online)balance()
}
async function requestAI(){
 if(inFlight)return
 const ctx=proposalContext,input=document.getElementById('aiInput'),text=input.value.trim()
 input.setCustomValidity(text.length<3||text.length>2400||/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.test(text)?'Gunakan 3–2.400 karakter tanpa kontak atau tautan.':'')
 if(!input.reportValidity())return
 const payload={action:ctx.action,id:crypto.randomUUID(),text,consent:true}
 inFlight=payload
 show('Menyiapkan saran',note('Draf Anda tetap utuh.')+btn('Batalkan','cancelAI()'))
 try{
  const res=await api('/ai',payload)
  if(inFlight!==payload)return
  show('Tinjau saran',note('1 kredit digunakan. Pastikan jabatan, angka, dan fakta sesuai.')+'<p style="white-space:pre-wrap">'+esc(text)+'</p><label>Saran AI<textarea id="suggestion" style="width:100%;height:170px">'+esc(res.text)+'</textarea></label>'+row(btn('Abaikan','d.close()','')+btn('Terapkan','acceptAI()')))
  window.acceptAI=()=>{
   if(model!==ctx.model||tab!==ctx.tab||at(ctx.i)!==ctx.target||(ctx.target[ctx.key]||'')!==ctx.original)return show('Draf berubah',note('Ulangi permintaan dari isian terbaru.'))
   const value=document.getElementById('suggestion').value.trim()
   if(value){ctx.target[ctx.key]=value;d.close();sync();redraw()}
  }
 }catch(e){
  if(inFlight===payload)e.message==='402'?emptyCredits():show('Saran belum tersedia',note(({SAME:'Hasil terlalu mirip dengan teks awal. Kredit dikembalikan.',FORMAT:'Format hasil tidak lengkap. Kredit dikembalikan.',NUMBERS:'Angka atau persentase berubah. Kredit dikembalikan.',PROVIDER:'Tidak ada hasil valid dari model yang disetujui. Kredit dikembalikan.',declined:'Pengiriman dibatalkan. Kredit tetap utuh.',402:'Kredit habis.',403:'Akses dibatasi.',424:'Respons gagal atau tidak valid. Kredit sudah dikembalikan.',422:'Periksa panjang teks dan hapus data kontak.',503:'Penyedia belum aktif.'})[e.message]||'Periksa saldo di Akun sebelum mencoba lagi.'))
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
  msg=v.state==='released'?'Kredit dikembalikan.':'Hasil sudah diproses. Satu kredit digunakan.'
 }catch{}
 if(d.open&&d.textContent.includes('Membatalkan'))show('Permintaan dihentikan',note(msg))
 balance()
}

function careerAI(action){
 if(!auth||!cfg.ai)return show('Asisten AI',note('Masuk dan aktifkan layanan AI terlebih dahulu.'))
 const title={ats:'Ulasan ATS',match:'Cocokkan lowongan',letter:'Surat lamaran',email:'Email lamaran'}[action]
 const context=['ats','match'].includes(action)?$('#keys').value:[role||data[1],org].filter(Boolean).join(' · ')
 const value=[context,data[4],...(['letter','email'].includes(action)?[data[5],data[6],data[7]]:[])].filter(Boolean).join('\n').slice(0,2300).replace(/\S+@\S+|(?:https?:\/\/|www\.)\S+|(?:\+?\d[ .()-]*){8,}/gi,'[disamarkan]')
 show(title,note('Tambahkan pengalaman relevan dan persyaratan lowongan. Hapus nama dan data kontak. Hanya isi kotak ini yang akan dikirim.')+'<textarea id="careerInput" style="height:220px;width:100%" maxlength="2400">'+esc(value)+'</textarea>'+btn('Pilih dan tinjau penyedia · 1 kredit',"runCareer('"+action+"')"))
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
  show('Tinjau hasil',note('1 kredit · '+esc(r.provider)+'. Periksa semua fakta sebelum menggunakan hasilnya.')+'<textarea id="careerOut" style="height:260px;width:100%">'+esc(r.text)+'</textarea>'+($('#letterText')?btn('Gunakan sebagai draf',"compose("+(action==='email'?1:0)+",document.getElementById('careerOut').value);d.close()"):btn('Tutup','d.close()')))
 }catch(e){if(inFlight===req)e.message==='402'?emptyCredits():show('Permintaan dihentikan',note(e.message==='declined'?'Tidak ada teks yang dikirim ke penyedia.':'Periksa isian, penyedia dan saldo sebelum mengulang.'))}
 finally{if(inFlight===req)inFlight=null;balance()}
}

function emptyCredits(){show('Kredit AI habis',note('50 kredit AI · Rp5.000. Paket CV dan masa aktif tetap.')+row(btn('Tambah kredit','topup14()')+btn('Nanti','d.close()','')))}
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
