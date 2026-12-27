const career26=(()=>{
 const sections=[
 ['Profil profesional','profil'],['Kesiapan untuk posisi target','kesiapan'],['Kekuatan profesional','kekuatan'],
 ['Kompetensi yang perlu diperkuat','kesenjangan'],['Pilihan posisi lain','alternatif'],['Jalur karier dan estimasi waktu','jalur'],
 ['Pelatihan dan sertifikasi','pelatihan'],['Rencana 90 hari','hari30','hari60','hari90'],['Cara mempercepat perkembangan','percepatan'],['Rekomendasi utama','kesimpulan']]
 const action='career26',button=(text,cmd)=>btn(text,'career26.'+cmd)
 const warning='Estimasi waktu bersifat indikatif. Promosi bergantung pada hasil kerja dan peluang yang tersedia.'
 let draft,box,q,rows=[],busy=false,owner
 const session=async()=> (await client.getSession()).data.session?.user.id
 const put=h=>{if(box?.isConnected)box.innerHTML=h}
 function page(){
  setTimeout(init,0)
  return panel('<section id="career26" style="max-width:760px;margin:auto;overflow-wrap:anywhere">Memuat profil…</section>')
 }
 let sequence=0
 function extract(m){
  const history=[m.summary,...[3,2,4,5,6].map(s=>(m.rows[s]||[]).map(r=>formatRecord({...r,number:'',city:'',url:''},s,'idn')).filter(Boolean).join('\n'))].filter(Boolean).join('\n\n').trim()
  const jobs=(m.rows[3]||[]).filter(r=>r.position?.trim()).sort((a,b)=>Number(!!b.current)-Number(!!a.current)||String(b.to||b.from||'').localeCompare(String(a.to||a.from||'')))
  const target=m.profile?.roleidn?.trim()||m.profile?.roleen?.trim()||jobs[0]?.position||''
  return {target:target.slice(0,100),industry:m.pref21?.industry||'',cv:history}
 }
 async function init(selected){
  const ticket=++sequence
  const node=document.getElementById('career26')
  if(!node)return
  box=node
  if(!auth)return put('<p>Gunakan CV Anda untuk menyusun jalur karier dan rencana 90 hari.</p>'+btn('Masuk dengan Google',"login('gaji')"))
  if(busy)return put(note('Analisis sedang berlangsung…'))
  try{
   const [user,quote,h]=await Promise.all([session(),api('/selection',{action}),api('/career',{op:'history'})])
   if(!node.isConnected||busy||ticket!==sequence)return
   if(user!==owner)draft=null
   owner=user;q=quote;rows=h.rows
   const local=extract(model)
   const available=Array.isArray(drafts)?drafts:[]
   const options=[{id:'editor',title:'Draf editor aktif'},...available.map((d,i)=>({id:d.id,title:(i+1)+' · '+d.title+' · '+new Date(d.created_at).toLocaleDateString('id-ID')}))]
   if(draft)options.unshift({id:'retry',title:'Analisis yang belum selesai'})
   const id=selected||(!local.cv&&available.length?available[0].id:'editor')
   let source=local,info=''
   if(id==='retry')source=draft
   else if(id!=='editor'){
    put('<p role="status">Mengambil riwayat dari CV tersimpan…</p>')
    try{
     const saved=await api('/cvs/'+id)
     if(saved.cv_id!==id)throw Error()
     source=extract(saved.body)
    }catch{
     source={target:'',industry:'',cv:''}
     info=note('CV tersimpan gagal dimuat. Pilih sumber lain atau coba lagi.')+button('Coba lagi','reload()')
    }
   }
   if(!node.isConnected||ticket!==sequence||busy)return
   const {cv,target,industry}=source
   put('<h3>Seberapa siap Anda untuk posisi impian?</h3><p>Temukan pilihan jabatan, keterampilan yang perlu diasah, dan rencana 90 hari berdasarkan CV Anda.</p>'+
    '<label>Sumber CV<select id="pick26" onchange="career26.reload()">'+options.map(o=>'<option value="'+esc(o.id)+'" '+(o.id===id?'selected':'')+'>'+esc(o.title)+'</option>').join('')+'</select></label>'+
    (info||(!cv?note('Riwayat CV kosong. Lengkapi di editor atau tempel riwayat di bawah.')+linkTo('editor','Buka editor CV'):''))+
    '<label>Posisi target<input id="goal26" maxlength="100" placeholder="Contoh, Finance Manager" value="'+esc(target)+'"></label>'+
    '<label>Industri (opsional)<input placeholder="Isi jika belum tercantum di CV" id="sector26" maxlength="100" value="'+esc(industry)+'"></label>'+
    '<label>Ringkasan dan riwayat dari CV<textarea id="source26" style="height:200px">'+esc(cv)+'</textarea></label>'+
    '<p>Periksa jabatan, tanggal, dan pencapaian. Hapus data pribadi atau rahasia. Perubahan di sini hanya berlaku untuk analisis ini.</p>'+
    note(q.unlimited?'Admin unlimited · 0 kredit':('Saldo '+q.balance+' kredit · '+q.cost+' kredit per laporan baru, termasuk analisis ulang.'))+
    (!q.unlimited&&q.balance<q.cost?note('Kurang '+(q.cost-q.balance)+' kredit.')+btn('Beli Kredit AI','topup14()'):q.labels.length?button('Analisis Karier Saya · '+q.cost+' kredit','generate()'):note('Model belum tersedia.'))+
    '<h3>Riwayat laporan</h3><p>Buka atau unduh kembali tanpa biaya.</p>'+
    (rows.map((r,i)=>'<p>'+button(esc(r.target)+' · '+new Date(r.date).toLocaleString('id-ID'),'view('+i+')')+'</p>').join('')||'Belum ada laporan.'))
  }catch{if(node.isConnected)put(note('Profil belum dapat dimuat. Periksa koneksi dan instalasi 026D.')+button('Coba lagi','init()'))}
 }
 async function generate(){
  if(busy)return
  const val=id=>box.querySelector('#'+id).value.trim()
  const cv=val('source26'),target=val('goal26'),industry=val('sector26')
  if(target.length<2||cv.length<40||cv.length>14000)return alert('Isi posisi target dan tinjau riwayat CV sepanjang 40 hingga 14.000 karakter.')
  if(!confirm('Kirim posisi, industri dan teks yang ditinjau ke '+q.labels.join(' → ')+' sesuai urutan bila diperlukan? Laporan tersimpan di akun. Biaya '+q.cost+' kredit jika berhasil.'))return
  draft={target,industry,cv};busy=true
  const node=box
  put(note('Menganalisis pengalaman dan menyusun rencana 90 hari…'))
  try{
   if(await session()!==owner)throw Error()
   const {report}=await api('/career',{op:'generate',cv,target,industry,id:crypto.randomUUID(),cost:q.cost,labels:q.labels,consent:true})
   draft=null
   if(node.isConnected&&await session()===owner){rows.unshift(report);view(0)}
   else await refresh()
  }catch(e){
   put(note(e.message==='424'?'Hasil AI belum valid atau layanan tidak tersedia. Reservasi kredit dilepas.':e.message==='402'?'Saldo tidak cukup. Buka kembali untuk membeli kredit.':'Periksa riwayat dan saldo sebelum mencoba kembali. Tarif, sesi, atau koneksi mungkin berubah.')+button('Tinjau kembali','init(&quot;retry&quot;)'))
  }finally{busy=false}
 }
 async function refresh(){busy=false;await init()}
 const body=(r,keys)=>keys.map((k,i)=>(keys.length>1?'Hari '+[1,31,61][i]+'–'+[30,60,90][i]+' · ':'')+r[k]).join('\n\n')
 function view(i){
  const r=rows[i]
  put(button('← Riwayat','init()')+' '+button('Unduh PDF','pdf('+i+')')+'<h3>'+esc(r.target)+'</h3><p>'+esc(r.industry)+' · '+new Date(r.date).toLocaleDateString('id-ID')+'</p>'+note(warning)+
   sections.map(([title,...keys],j)=>'<article style="border-bottom:1px solid #dae4ff;padding:12px 0"><h4 style="color:#163ec1">'+(j+1)+'. '+title+'</h4><p style="white-space:pre-line">'+esc(body(r,keys))+'</p></article>').join('')+button('Unduh PDF','pdf('+i+')'))
  box.scrollIntoView()
 }
 async function pdf(i){
  const r=rows[i]
  try{
   await lib26('pdf-lib.min.js','PDFLib')
   const doc=await PDFLib.PDFDocument.create(),font=await doc.embedFont('Helvetica'),bold=await doc.embedFont('Helvetica-Bold')
   const navy=PDFLib.rgb(.06,.14,.28),blue=PDFLib.rgb(.08,.25,.79)
   let p,y
   function next(){
    p=doc.addPage([595,842]);y=755
    p.drawText('CV Pro     /     KONSULTAN KARIER AI',{font:bold,color:blue,x:44,y:794,size:11})
    p.drawText(new Date(r.date).toLocaleDateString('id-ID')+'     /     '+doc.getPageCount(),{font,x:44,y:32,size:9})
   }
   function text(value,size=11,f=font,color=navy){
    for(const line of value.replace(/→/g,' ke ').split('\n')){
     let s=''
     const flush=()=>{if(y<60)next();p.drawText(s,{x:44,y,font:f,size,color});y-=size+6;s=''}
     for(const word of line.split(/\s+/)){
      if(s&&f.widthOfTextAtSize(s+' '+word,size)>505)flush()
      if(s)s+=' '
      for(const ch of word){if(f.widthOfTextAtSize(s+ch,size)>505)flush();s+=ch}
     }
     flush()
    }
    y-=9
   }
   next();text(r.target,20,bold);if(r.industry)text(r.industry);text(warning,10)
   sections.forEach(([title,...keys],j)=>{if(y<135)next();text((j+1)+'. '+title,14,bold,blue);text(body(r,keys))})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
   a.download='CV-Pro-Karier-'+r.target.replace(/[^a-z0-9]+/gi,'-')+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch{alert('PDF belum dapat dibuat. Periksa koneksi atau karakter khusus di laporan.')}
 }
 function reload(){init(box.querySelector('#pick26').value)}
 return {page,init,generate,view,pdf,reload}
})()
