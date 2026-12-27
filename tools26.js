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
 return panel(`<h3>Gabung atau perkecil PDF</h3><p>Pilih sesuai urutan pengiriman. Maksimal 20 MB dan 30 halaman. Kirim dokumen bertanda tangan digital atau bermeterai secara terpisah.</p>
 <form onsubmit="event.preventDefault();pdf26(this)" onchange="this.querySelector('output').replaceChildren()">
 <input name="files26" required type="file" accept=".pdf" multiple onchange="this.nextElementSibling.textContent=Array.from(this.files,f=>f.name).join(' → ')"><p style="overflow-wrap:anywhere"></p>
 <label>Mode<select name="quality"><option value="0">Pertahankan teks dan tata letak</option><option value="0.85">Kompres hasil pindai · kualitas tinggi</option><option value="0.64">Kompres hasil pindai · ukuran kecil</option></select></label>
 <p>Kompresi pindai mengubah halaman menjadi gambar. Teks ATS dan tautan akan hilang. Gunakan mode pertama untuk CV.</p>
 <label><input type="checkbox" required style="width:auto"> Saya memastikan semua PDF bebas tanda tangan digital dan meterai.</label>
 <button class="btn blue">Proses PDF</button><output style="display:block" role="status"></output></form>`)
}
const mb26=n=>n<10000?Math.ceil(n/1024)+' KB':(n/1e6).toFixed(2)+' MB'
function download26(out,b,name){
 const a=document.createElement('button')
 a.type='button';a.className='btn blue';a.textContent='Unduh '+name+' · '+Math.ceil(b.size/1024)+' KB'
 a.onclick=()=>save26(b,name);out.append(a)
}
async function pdf26(f){
 const out=f.querySelector('output'),files=Array.from(f.files26.files),q=+f.quality.value,total=files.reduce((n,v)=>n+v.size,0)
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
 const view=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(2,2200/Math.max(view.width,view.height))})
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
 out.textContent=count+' halaman · '+mb26(total)+' → '+mb26(bytes.length)+(bytes.length>=total?' · Ukuran tidak berkurang. ':' · ')+'Periksa urutan dan keterbacaan sebelum mengunduh.'
 out.append(preview)
 download26(out,new Blob([bytes],{type:'application/pdf'}),'Lampiran.pdf')
 }catch(e){out.textContent=/^(Batas|PDF dengan|Kirim|Maksimal|Jumlah)/.test(e.message)?e.message:'PDF gagal dibaca. Periksa sandi, format dan ukuran berkas.'}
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
