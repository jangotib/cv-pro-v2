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
 let exporting=false
 async function pdf(i){
  if(exporting)return
  const r=rows[i],buttons=[...box.querySelectorAll('button')].filter(b=>b.textContent==='Unduh PDF')
  exporting=true
  buttons.forEach(b=>{b.disabled=true;b.textContent='Menyiapkan PDF…'})
  try{
   await lib26('pdf-lib.min.js','PDFLib')
   const doc=await PDFLib.PDFDocument.create(),regular=await doc.embedFont('Helvetica'),bold=await doc.embedFont('Helvetica-Bold')
   const navy='#112950',blue='#194CCA',gray='#455975',mint='#007969'
   const rgb=h=>PDFLib.rgb(...h.slice(1).match(/../g).map(x=>parseInt(x,16)/255))
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   const date=new Date(r.date).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})
   let p,y
   function rect(x,t,w,h,col){p.drawRectangle({x,y:842-t-h,width:w,height:h,color:rgb(col)})}
   function label(s,x,t,size,col,f=bold){p.drawText(s,{x,y:842-t,size,font:f,color:rgb(col)})}
   function next(){
    p=doc.addPage([595,842]);y=93
    rect(0,0,595,5,blue)
    label('CV Pro',44,44,17,navy)
    label('KONSULTAN KARIER AI',130,43,10,blue)
    label(date,442,43,9,gray,regular)
    rect(44,61,507,1,'#DBE4F0')
   }
   function wrap(value,size,f,width){
    const lines=[]
    for(const line of String(value||'').normalize().replace(/[‑‐]/g,'-').replace(/[\u200b\u00ad]/g,'').split(/\n+/)){
     if(!line.trim())continue
     let raster=false
     try{f.encodeText(line)}catch{raster=true}
     const style=(f===bold?'bold ':'')+size*3+'px Arial, sans-serif'
     ctx.font=style
     const measure=s=>raster?ctx.measureText(s).width/3:f.widthOfTextAtSize(s,size)
     let s=''
     function flush(){lines.push({s,raster,style});s=''}
     for(const word of line.trim().split(/\s+/)){
      if(s&&measure(s+' '+word)>width)flush()
      if(s)s+=' '
      for(const ch of word){if(measure(s+ch)>width)flush();s+=ch}
     }
     flush()
    }
    return lines
   }
   async function draw(lines,x,size,col,f,step){
    for(const {s,raster,style} of lines){
     if(y>765)next()
     if(!raster)label(s,x,y,size,col,f)
     else{
      canvas.width=(595-x)*3;canvas.height=size*6
      ctx.font=style;ctx.fillStyle=col;ctx.fillText(s,0,size*4)
      const img=await doc.embedPng(canvas.toDataURL())
      p.drawImage(img,{x,y:842-y-size*2/3,width:canvas.width/3,height:size*2})
     }
     y+=step
    }
   }
   next()
   const title=wrap(r.target,22,bold,465),industry=wrap(r.industry,11,regular,465)
   const height=67+title.length*28+industry.length*16
   rect(44,80,507,height,navy);rect(44,80,4,height,'#24C1AA')
   label('POSISI TARGET',64,105,9,'#84E6D7')
   y=135
   await draw(title,64,22,'#FFFFFF',bold,28)
   await draw(industry,64,11,'#D3E3FF',regular,16)
   y=height+102
   await draw(wrap(warning,9,regular,507),44,9,gray,regular,14)
   y+=24
   for(const [j,[heading,...keys]] of sections.entries()){
    const blocks=keys.map(k=>wrap(r[k],11,regular,465))
    const length=blocks.reduce((n,l)=>n+l.length*17+8,26)+(keys.length>1?69:0)
    if(y>678||(length<640&&y+length>785))next()
    rect(44,y-16,29,23,'#E8F0FF')
    label(String(j+1).padStart(2,'0'),52,y,11,blue)
    label(heading,84,y,14,navy);y+=24
    for(const [n,lines] of blocks.entries()){
     if(keys.length>1){
      if(y>713)next()
      label(['Hari 1–30','Hari 31–60','Hari 61–90'][n],84,y,11,mint);y+=20
     }
     await draw(lines,84,11,gray,regular,17);y+=8
    }
    y+=16
   }
   for(const [n,page] of doc.getPages().entries()){
    p=page;rect(44,791,507,1,'#DBE4F0')
    label('Laporan pribadi   /   Konsultan Karier AI',44,812,9,gray,regular)
    label((n+1)+'   /   '+doc.getPageCount(),510,812,10,blue)
   }
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
   a.download='CV-Pro-Karier-'+r.target.replace(/[^a-z0-9]+/gi,'-')+'.pdf'
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }catch(e){
   console.error('Ekspor laporan',e)
   alert(window.PDFLib?'Ekspor gagal. Buka kembali laporan dari riwayat dan coba lagi.':'Pustaka PDF gagal dimuat. Periksa koneksi dan pemasangan pdf-lib.min.js.')
  }finally{exporting=false;buttons.forEach(b=>{b.disabled=false;b.textContent='Unduh PDF'})}
 }
 function reload(){init(box.querySelector('#pick26').value)}
 return {page,init,generate,view,pdf,reload}
})()
