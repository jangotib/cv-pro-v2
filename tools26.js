function lib26(src,key){
 if(window[key])return Promise.resolve()
 return new Promise((ok,no)=>{
  const s=document.createElement('script')
  s.src=src;s.onload=()=>window[key]?ok():no();s.onerror=no;document.head.append(s)
 })
}
function save26(blob,name){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function tools26(){
 function form(merge){
 return `<form ${merge?'':'hidden'} onsubmit="event.preventDefault();pdf26(this)" oninput="this.querySelector('output').replaceChildren()">
 <h3>${merge?'Gabungkan dokumen lamaran':'Kompres PDF hasil pindai'}</h3>
 <p>${merge?'Tambahkan PDF, JPG, JPEG atau PNG satu per satu atau sekaligus. Teks PDF tetap dapat dipilih jika tersedia pada sumber.':'Pilih satu PDF. Halaman akan menjadi gambar dan kehilangan teks ATS serta tautan. Hindari mode ini untuk CV.'}</p>
 <input hidden type=file name="files26" ${merge?'multiple accept=".pdf,.jpg,.jpeg,.png"':'accept=".pdf"'} onchange="add26(this)">
 <button type=button class="btn" onclick="this.form.files26.click()">${merge?'+ Tambah Dokumen':'Pilih PDF'}</button>
 <div data-list></div><p role=status></p>
 ${merge?'':'<label>Kualitas<select name="quality"><option value=".9">Kualitas tinggi</option><option selected value=".75">Seimbang</option><option value=".55">Ukuran terkecil</option></select></label>'}
 <label>Nama file tanpa ekstensi<input name="filename" maxlength="90" required value="${merge?'Lamaran Kerja':'Hasil Kompresi'}"></label>
 <label><input type=checkbox required style="width:auto"> Semua dokumen bebas tanda tangan digital dan meterai.</label>
 <button class="btn blue">${merge?'Gabungkan & Unduh PDF':'Kompres & Pratinjau'}</button>
 <output style="display:block;overflow-wrap:anywhere" role=status></output></form>`
 }
 return panel(`<div class="row">${['Gabungkan PDF','Kompres PDF'].map((s,i)=>`<button class="btn ${i?'':'blue'}" aria-pressed="${!i}" onclick="mode26(this,${i})">${s}</button>`).join('')}</div>
 <p>Gratis tanpa login. Berkas diproses di perangkat Anda dan tidak dikirim ke server CV Pro. Maksimal 20 MB dan 30 halaman.</p>
 <div data-tools>${form(true)+form(false)}</div>`)
}
function mode26(btn,i){
 btn.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('blue',b===btn);b.setAttribute('aria-pressed',b===btn)})
 document.querySelectorAll('[data-tools] form').forEach((f,j)=>f.hidden=i!==j)
}
function add26(el){
 const f=el.form,files=Array.from(el.files),list=f.queue||=[]
 el.value=''
 if(!files.length)return
 const next=el.multiple?list.concat(files):files
 if(next.length>30||next.reduce((n,v)=>n+v.size,0)>20000000||files.some(v=>!(el.multiple?/\.(pdf|jpe?g|png)$/i:/\.pdf$/i).test(v.name))){
 f.querySelector('[role=status]').textContent='Pilihan baru belum ditambahkan. Periksa format dan batas 20 MB atau 30 halaman.';return
 }
 f.queue=next;list26(f)
}
function list26(f){
 const box=f.querySelector('[data-list]'),a=f.queue
 f.querySelector('output').replaceChildren();f.querySelector('[type=checkbox]').checked=false
 box.replaceChildren()
 a.forEach((file,i)=>{
 const line=document.createElement('div'),name=document.createElement('span')
 line.className='row item';line.style.flexWrap='wrap'
 name.style='flex:1 1 160px;overflow-wrap:anywhere'
 name.textContent=(i+1)+'. '+file.name+' · '+mb26(file.size);line.append(name)
 for(const [delta,label,icon] of [[-1,'Naik','↑'],[1,'Turun','↓'],[0,'Hapus','Hapus']]){
 if(delta&&!a[i+delta])continue
 const b=document.createElement('button')
 b.className='btn';b.type='button';b.textContent=icon;b.setAttribute('aria-label',label+' '+file.name)
 b.onclick=()=>{a.splice(i,1);if(delta)a.splice(i+delta,0,file);list26(f)}
 line.append(b)
 }
 box.append(line)
 })
 f.querySelector('[role=status]').textContent=a.length+' dokumen · '+mb26(a.reduce((n,v)=>n+v.size,0))
}
async function imagePage26(result,file){
 const img=await createImageBitmap(file)
 const c=document.createElement('canvas')
 try{
 const s=Math.min(1,2400/Math.max(img.width,img.height))
 c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s))
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 const pic=await result.embedJpg(c.toDataURL('image/jpeg',.92)),page=result.addPage([595,842])
 const scale=Math.min(535/c.width,782/c.height),width=c.width*scale,height=c.height*scale
 page.drawImage(pic,{x:(595-width)/2,y:(842-height)/2,width,height})
 }finally{img.close();c.width=0}
}
const mb26=n=>n<10000?Math.ceil(n/1024)+' KB':(n/1e6).toFixed(2)+' MB'
function download26(out,b,name){
 const a=document.createElement('button')
 a.type='button';a.className='btn blue';a.textContent='Unduh '+name+' · '+Math.ceil(b.size/1024)+' KB'
 a.onclick=()=>save26(b,name);out.append(a)
}
async function pdf26(f){
 const out=f.querySelector('output'),files=f.queue||[],q=Number(f.quality?.value||0),total=files.reduce((n,v)=>n+v.size,0)
 if(files.length<(q?1:2)){out.textContent=q?'Pilih satu PDF.':'Tambahkan minimal dua dokumen.';return}
 const name=(f.filename.value.trim().replace(/\.pdf$/i,'').replace(/[\\/:*?"<>|]/g,'-')||'Dokumen')+'.pdf'
 const docs=[]
 out.textContent='Memeriksa berkas…'
 Array.from(f.elements).forEach(v=>v.disabled=true)
 try{
 if(total>20000000||files.length>30)throw Error('Batas 20 MB atau 30 halaman terlampaui.')
 await lib26('pdf-lib.min.js','PDFLib')
 const js=await import('./pdf.min.mjs')
 js.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 async function read(data){
 const doc=await js.getDocument({data:data.slice(),isEvalSupported:false}).promise
 docs.push(doc);return doc
 }
 const result=await PDFLib.PDFDocument.create()
 let count=0
 for(const file of files){
 if(!q&&!/\.pdf$/i.test(file.name)){
 if(++count>30)throw Error('Maksimal 30 halaman.')
 await imagePage26(result,file);continue
 }
 const data=new Uint8Array(await file.arrayBuffer()),src=await PDFLib.PDFDocument.load(data)
 count+=src.getPageCount()
 if(count>30)throw Error('Maksimal 30 halaman.')
 const raw=new TextDecoder('latin1').decode(data)
 if(/\/ByteRange\s*\[|\/FT\s*\/Sig\b|\/Type\s*\/Sig\b|e[- ]?meterai/i.test(raw)||src.catalog.has(PDFLib.PDFName.of('AcroForm')))throw Error('PDF dengan formulir, tanda tangan atau meterai perlu dikirim terpisah.')
 const doc=await read(data)
 for(let i=1;i<=doc.numPages;i++){
 const page=await doc.getPage(i)
 if(/\b(?:e[- ]?)?met[e]?rai\b/i.test((await page.getTextContent()).items.map(v=>v.str).join(' '))||(await page.getAnnotations()).some(v=>v.fieldType==='Sig'))throw Error('Kirim berkas bermeterai atau bertanda tangan secara terpisah.')
 if(q){
 const view=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(2,(q>.8?2400:q>.6?1750:1250)/Math.max(view.width,view.height))})
 const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height
 await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise
 const img=await result.embedJpg(c.toDataURL('image/jpeg',q))
 result.addPage([view.width,view.height]).drawImage(img,{width:view.width,height:view.height})
 c.width=0
 }
 }
 if(!q)for(const p of await result.copyPages(src,src.getPageIndices()))result.addPage(p)
 }
 const bytes=await result.save(),check=await read(bytes)
 if(!count||count!==check.numPages)throw Error('Jumlah halaman tidak sesuai.')
 const preview=document.createElement('div')
 preview.style='max-height:420px;overflow:auto;background:#eef2fa;padding:8px'
 for(let i=1;i<=count;i++){
 const pg=await check.getPage(i),c=document.createElement('canvas'),v=pg.getViewport({scale:1}),vp=pg.getViewport({scale:900/Math.max(v.width,v.height)})
 c.width=vp.width;c.height=vp.height;c.style='display:block;max-width:100%;margin:8px auto'
 await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise
 preview.append('Halaman '+i,c)
 }
 out.textContent=count+' halaman · '+mb26(total)+' → '+mb26(bytes.length)+(q&&bytes.length>=total?' · Ukuran tidak berkurang. ':' · ')+'Periksa urutan dan keterbacaan sebelum mengunduh.'
 out.append(preview)
 const blob=new Blob([bytes],{type:'application/pdf'})
 download26(out,blob,name)
 if(!q&&f.isConnected)save26(blob,name)
 }catch(e){out.textContent=/^(Batas|PDF dengan|Kirim|Maksimal|Jumlah)/.test(e.message)?e.message:'Dokumen gagal dibaca. Periksa sandi, format dan ukuran berkas.'}
 finally{Array.from(f.elements).forEach(v=>v.disabled=false);docs.forEach(d=>d.destroy())}
}
async function photo(el){
 const file=el.files[0],owner=model
 if(!file)return
 el.value=''
 let im
 try{im=await createImageBitmap(file)}
 catch{return show('Foto tidak terbaca','Coba berkas JPG, PNG atau WebP.')}
 if(!el.isConnected||owner!==model){im.close();return}
 const d=document.createElement('dialog')
 d.style='width:min(400px,92vw);max-height:90dvh;overflow:auto;border:0;border-radius:20px;padding:22px;color:#101d45'
 d.setAttribute('aria-labelledby','foto26')
 d.innerHTML=`<h3 id="foto26">Atur foto CV</h3>
 <canvas width="320" height="320" style="display:block;width:min(100%,32vh);margin:auto"></canvas>
 <p>Geser foto atau gunakan pengaturan berikut. Foto akan dikompres otomatis.</p>
 ${['Perbesar','Geser horizontal','Geser vertikal'].map((v,i)=>'<label>'+v+'<input style="padding:0;width:100%" type="range" min="'+(i?0:100)+'" max="'+(i?100:300)+'" value="'+(i?50:100)+'"></label>').join('')}
 <div class="row"><button type="button" class="btn">Batal</button><button type="button" class="btn blue">Terapkan foto</button></div>`
 const [zoom,x,y]=d.querySelectorAll('input'),c=d.querySelector('canvas')
 const side=()=>Math.min(im.width,im.height)*100/zoom.value
 function draw(canvas=c){
  const n=side(),ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(im,(im.width-n)*x.value/100,(im.height-n)*y.value/100,n,n,0,0,canvas.width,canvas.height)
 }
 c.style.touchAction='none'
 c.onpointerdown=e=>{
  c.setPointerCapture(e.pointerId)
  const startX=+x.value,startY=+y.value,n=side(),scale=n*100/c.clientWidth
  c.onpointermove=p=>{
   if(!c.hasPointerCapture(p.pointerId))return
   if(im.width>n)x.value=startX-(p.clientX-e.clientX)*scale/(im.width-n)
   if(im.height>n)y.value=startY-(p.clientY-e.clientY)*scale/(im.height-n)
   draw()
  }
 }
 d.oninput=()=>draw()
 d.onclose=()=>{im.close();d.remove()}
 const [cancel,apply]=d.querySelectorAll('button')
 cancel.onclick=()=>d.close()
 apply.onclick=()=>{
  if(owner!==model||!el.isConnected)return d.close()
  const out=document.createElement('canvas')
  out.width=out.height=128
  draw(out)
  for(const quality of [.9,.8,.65,.5,.35,.2]){
   const jpg=out.toDataURL('image/jpeg',quality).split(',')[1]
   if(jpg.length<=16000){
    model.photo=jpg;d.close();sync();redraw();return
   }
  }
  d.close();show('Foto terlalu besar','Pilih berkas lain.')
 }
 document.body.append(d);draw();d.showModal()
}
