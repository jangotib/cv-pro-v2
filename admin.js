let siteFull5={},defaultsFull5,clockFull5
function gate5(){
 const s=siteFull5
 const closed=s.maintenance==='1'&&location.hash!=='#admin'
 document.body.classList.toggle('maintenance5',closed)
 const now=Date.now()
 const bar=document.getElementById('noticeFull5')
 if(bar)bar.hidden=!(s.announce==='1'&&s.message&&(!s.startAt||Date.parse(s.startAt+':00+07:00')<=now)&&(!s.endAt||Date.parse(s.endAt+':00+07:00')>now))
}
window.addEventListener('hashchange',gate5)
function publish5(s){
 siteFull5=s
 const q=x=>document.querySelector(x),title=q('#mulai h1'),desc=q('#mulai .copy p'),pic=q('#mulai .portrait'),faq=q('#faq'),logo=q('a.logo'),foot=q('footer')
 if(!defaultsFull5){
  defaultsFull5=[title.innerHTML,desc.textContent,pic.src,faq.innerHTML,logo.innerHTML,foot.innerHTML]
  document.body.insertAdjacentHTML('afterbegin',`<style>#noticeFull5{text-align:center;background:#153cba;color:white;padding:12px;overflow-wrap:anywhere;white-space:pre-wrap}body.maintenance5>:is(header,footer,.hero,.strip,.block,#workspace,#noticeFull5){display:none!important}body:not(.maintenance5) #pauseFull5{display:none}#pauseFull5{margin:12vh auto;max-width:560px;padding:25px;background:white;border-radius:20px;overflow-wrap:anywhere}#mulai h1.custom5{font:800 clamp(32px,5vw,68px)/1.13 J,sans-serif;white-space:normal;overflow-wrap:anywhere}#faq,#mulai .copy p,footer{overflow-wrap:anywhere}</style><div id="noticeFull5" hidden></div><div id="pauseFull5"><h2>Website sedang dalam pemeliharaan</h2><p></p><a href="#admin">Masuk admin</a></div>`)
 }
 const [h,d,p,f,l,b]=defaultsFull5
 logo.innerHTML=l;foot.innerHTML=b
 q('#noticeFull5').textContent=s.message||''
 q('#pauseFull5 p').textContent=s.offline||'Silakan kembali beberapa saat lagi.'
 gate5();clearInterval(clockFull5);if(s.announce==='1')clockFull5=setInterval(gate5,10000)
 title.classList.toggle('custom5',!!s.headline)
 if(s.headline)title.textContent=s.headline;else title.innerHTML=h
 desc.textContent=s.intro||d
 pic.onerror=()=>{pic.onerror=null;pic.src=p}
 pic.referrerPolicy='no-referrer';pic.src=/^https:\/\//i.test(s.photo)?s.photo:p
 faq.innerHTML=f
 if(s.questions?.trim()){
  faq.innerHTML='<h2>Pertanyaan umum</h2>'
  for(const line of s.questions.split('\n').filter(x=>x.trim())){
   const [question,...answer]=line.split('|')
   const details=document.createElement('details'),summary=document.createElement('summary')
   summary.textContent=question.trim();details.append(summary,answer.join('|').trim());faq.append(details)
  }
 }
 if(s.copyright)foot.querySelector('#copy7').textContent=s.copyright
 for(const k of ['Instagram','Facebook','LinkedIn','TikTok']){
  const url=s[k.toLowerCase()]
  if(/^https:\/\//i.test(url)){
   const a=document.createElement('a');a.href=url;a.textContent=k;a.target='_blank';a.rel='noopener noreferrer';foot.querySelector('.links').append(a)
  }
 }
 document.title=s.seo||(s.name&&s.name!=='CV Pro'?s.name:'CV Pro – Buat CV Profesional Dua Bahasa')
 for(const [attr,k,value] of [['name','description',s.description],['property','og:title',document.title],['property','og:description',s.description],['property','og:image',s.share]]){
  const m=q('meta['+attr+'="'+k+'"]')||document.createElement('meta')
  m.setAttribute(attr,k);m.content=value||'';document.head.append(m)
 }
 q('#iconFull5')?.remove()
 if(/^https:\/\//i.test(s.icon)){const x=document.createElement('link');x.id='iconFull5';x.rel='icon';x.href=s.icon;document.head.append(x)}
}
const codes=['free-v1','express-v1','basic-v1','complete-v1','pejuang-v1']
const off=new Set,disabledPlans=new Set
let top6={credits:30,price:5000,access_days:30,enabled:true},texts6=[]
function default6(i){return ['ATS Klasik dengan watermark','CV 1 bahasa','CV dan surat 1 bahasa','Untuk satu nama dan satu CV','CV dan surat 2 bahasa'][i]||'Khusus paket berbayar aktif.'}
function catalogUpdate(c){
 if(!c)return
 off.clear();disabledPlans.clear()
 for(const p of c.packages){
 if(p.code==='ai50-v1'){top6=p;continue}
 const i=codes.indexOf(p.code);if(i<0)continue
 texts6[i]=p.description6||''
 if(!i){credit[0]=p.welcome6||5;const gift=document.querySelector('.gift h3');if(gift)gift.textContent=credit[0]+' kredit AI gratis untuk pengguna baru';continue}
 amount[i]=p.price.toLocaleString('id-ID');credit[i]=p.credits
 rights[i]=benefits11(i,p.access_days)
 if(!p.enabled)disabledPlans.add(i)
 }
 for(const t of c.templates){
 const i=t.id-1;if(!t.enabled)off.add(i)
 ;['fresh','experienced','switch'].forEach((k,j)=>{sets[j]=sets[j].filter(x=>x!==i);if(t.enabled&&(t.audience.includes(k)||t.audience.includes('all')))sets[j].push(i)})
 }
 const site=c.site||{}
 publish5(site)
 updateSite(site)
 const logo=document.querySelector('a.logo')
 if(logo&&site.name)logo.setAttribute('title',site.name)
 if(logo&&site.name){const img=logo.querySelector('img');logo.replaceChildren(...(img?[img]:[]),document.createTextNode(site.name))}
 if(/^https:\/\//.test(site.logo)&&logo?.querySelector('img')){logo.firstElementChild.referrerPolicy='no-referrer';logo.firstElementChild.src=site.logo}
 paint29()
 if(!location.hash||location.hash==='#home')$('#template .catalog').innerHTML=[0,10,14,16].map(tile).join('')
}
let deal=null
let voucherSeq27=0
function resetQuote27(){
 cut29(0)
 voucherSeq27++
 deal=null
 $('#terms').checked=false
 $('#promoResult').textContent=$('#promoCV').value.trim()?'Cek voucher untuk melihat total akhir.':'Total akhir Rp'+amount[plan]
}
async function quoteCV(){
 const field=$('#promoCV')
 if(!field||field.disabled||paying)return
 resetQuote27()
 const ticket=voucherSeq27,code=codes[plan],voucher=field.value.trim().toUpperCase()
 if(!voucher)return
 const valid=()=>field.isConnected&&!field.disabled&&!applied11&&ticket===voucherSeq27&&codes[plan]===code&&field.value.trim().toUpperCase()===voucher
 $('#promoResult').textContent='Memeriksa voucher…'
 try{
  const {price}=await api('/quote',{code,voucher})
  if(!valid())return
  if(!Number.isInteger(price)||price<1000)throw Error()
  deal={code,voucher,price};cut29(Number(amount[plan].replaceAll('.',''))-price)
  $('#terms').checked=false
  $('#promoResult').textContent='Total akhir '+money11(price)
 }catch{if(valid())$('#promoResult').textContent='Voucher gagal diverifikasi. Periksa kode atau hapus untuk membayar harga normal.'}
}
const Ops=(()=>{
const menus=['Ikhtisar','Pelanggan','Transaksi','Paket & harga','Template','Manajemen AI','Voucher','Laporan','Website','Aktivitas','Sistem']
let data,tab=0,page=0,rows=[],filtered=[],query='',filter='',period=10
const money=n=>'Rp'+Number(n).toLocaleString('id-ID'),safe=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const date=s=>s?new Date(s).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'}):'—'
const opbtn=(s,act)=>'<button type="button" onclick="Ops.'+act+'">'+safe(s)+'</button>'
const settings=(kind,k='main')=>data.settings.find(x=>x.kind===kind&&x.k===k)?.v||{}
const field=(k,title,v='',type='text')=>'<label>'+safe(title)+(type==='area'?'<textarea name="'+k+'">'+safe(v)+'</textarea>':type==='check'?'<input type=checkbox name="'+k+'" '+(v?'checked':'')+'>':'<input name="'+k+'" type="'+type+'" value="'+safe(v)+'">')+'</label>'
const form=(op,id,body)=>'<form data-op="'+op+'" data-id="'+safe(id)+'" onsubmit="event.preventDefault();Ops.save(this)">'+body+'<button>Simpan</button></form>'
async function load(){
 const e=$('#records');if(!e)return
 try{data=await api('/manage');for(const k of ['users','orders','events','settings','usage','templatesUsed'])data[k]??=[]
 catalogUpdate(data);draw()}catch{e.textContent='Data admin tidak tersedia. Periksa akses admin, SQL 008 dan versi Worker.'}
}
let from28='',until28='',cost28=''
const day28=s=>new Date(s).toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'})
function range28(s){
 const d=day28(s)
 return (!from28||d>=from28)&&(!until28||d<=until28)
}
function recovery28(history){
 const all=new Map()
 for(const x of [...history].sort((a,b)=>Date.parse(a.started)-Date.parse(b.started))){
  const t=Date.parse(x.started)
  if(!Number.isFinite(t)||!range28(t))continue
  if(!all.has(x.provider))all.set(x.provider,{success:0,fail:0,open:0,since:null,last:null})
  const g=all.get(x.provider)
  if(x.status==='started'){g.open++;continue}
  if(x.status==='ok'){
   g.success++
   if(g.since!==null){g.last=Math.round((t-g.since)/1000);g.since=null}
  }else{g.fail++;g.since??=t}
 }
 return [...all].map(([provider,g])=>list(safe(provider),g.success+' berhasil · '+g.fail+' gagal · '+g.open+' belum selesai · '+(g.since!==null?'Belum ada keberhasilan berikutnya':g.last===null?'Tidak ada jeda terukur':'Jeda terakhir '+g.last+' detik'))).join('')
}
function summary28(orders,total){
 const report=recovery28(data.report?.history||[])
 const count=orders.filter(o=>o.status==='refunded').length
 return '<p>'+count+' pesanan dikembalikan · '+orders.filter(o=>o.voucher).length+' memakai voucher</p>'+
 '<label>Total biaya periode ini (Rp)<input id="expenses28" type="number" min="0" step="1" value="'+safe(cost28)+'" placeholder="Masukkan total biaya aktual"></label><p id="net28" aria-live="polite" data-total="'+total+'"></p>'+
 '<small>Biaya hanya untuk simulasi di layar. CSV memuat rekap pesanan.</small>'+
 '<h3>Keandalan AI</h3><p>Dari maksimal 200 panggilan terakhir dalam rentang pilihan. Jeda dihitung dari awal kegagalan pertama hingga awal panggilan berhasil berikutnya di penyedia yang sama. Jeda mencakup waktu tanpa permintaan.</p>'+(report||'<p>Belum ada aktivitas AI dalam periode ini.</p>')+
 '<p><a href="./demo.html" target="_blank" rel="noopener noreferrer">Buka Mode Demo TikTok ↗</a> · Profil fiktif, tanpa akses akun. Untuk siaran, buka demo.html di profil peramban terpisah.</p>'
}
function filters28(){
 return '<form id="range28" style="display:flex;gap:10px;align-items:end;flex-wrap:wrap"><label>Dari (WIB)<input type="date" name="since" value="'+from28+'"></label><label>Sampai (WIB)<input type="date" name="until" value="'+until28+'"></label><button>Terapkan</button><button type="reset">Semua tanggal</button></form>'
}
function bind28(el){
 const f=el.querySelector('#range28')
 f.onsubmit=e=>{
  e.preventDefault()
  const a=f.elements.since.value,b=f.elements.until.value
  if(a&&b&&a>b)return alert('Tanggal awal harus sama dengan atau sebelum tanggal akhir.')
  if(a!==from28||b!==until28)cost28=''
  from28=a;until28=b;page=0;query=filter='';draw()
 }
 f.onreset=e=>{e.preventDefault();from28=until28=cost28='';page=0;query=filter='';draw()}
 const input=el.querySelector('#expenses28'),out=el.querySelector('#net28'),total=Number(out.dataset.total)
 input.oninput=()=>{
  cost28=input.value
  const net=total-Number(cost28)
  out.textContent=!input.validity.valid?'Gunakan rupiah bulat minimal 0.':cost28===''?'Isi biaya untuk melihat margin.':'Selisih '+money(net)+' · Margin '+(total?(net/total*100).toLocaleString('id-ID',{maximumFractionDigits:1})+'%':'tidak tersedia')
 }
 input.oninput()
}
function stats(){
 const orders=data.orders.filter(o=>range28(o.created_at)),paid=orders.filter(x=>['paid','ready'].includes(x.status))
 const groups={}
 for(const x of orders){let k=new Date(x.created_at).toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'}).slice(0,period)
 const g=groups[k]??={periode:k,pesanan:0,lunas:0,refund:0,rupiah:0};g.pesanan++;if(paid.includes(x)){g.lunas++;g.rupiah+=x.amount}if(x.status==='refunded')g.refund++}
 rows=Object.values(groups).sort((a,b)=>b.periode.localeCompare(a.periode))
 const max=Math.max(1,...rows.map(x=>x.rupiah))
 return filters28()+'<div class="opsCards">'+[['Pendaftar',data.users.filter(u=>range28(u.created_at)).length],['Pesanan',orders.length],['Menunggu',orders.filter(o=>o.status==='pending').length],['Lunas · diproses',paid.filter(o=>o.status==='paid').length],['Siap',paid.filter(o=>o.status==='ready').length],['Nilai lunas',money(paid.reduce((s,x)=>s+x.amount,0))]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</div><h3>Nilai pesanan lunas</h3>'+opbtn('Harian','period(10)')+opbtn('Bulanan','period(7)')+(rows.length?rows.slice(0,10).reverse().map(r=>'<div class="opsBar" title="'+r.lunas+' lunas dari '+r.pesanan+' pesanan">'+r.periode+'<meter value="'+r.rupiah+'" max="'+max+'"></meter>'+money(r.rupiah)+'</div>').join(''):'<p>Belum ada transaksi.</p>')+summary28(orders,paid.reduce((s,x)=>s+Number(x.amount),0))
}
function simulateF4(root,history,names){
 const key=x=>JSON.stringify([x.provider,x.model])
 const models=[...new Map(history.map(x=>[key(x),x])).values()]
 const storage='cvpro.simF4b:'+location.pathname
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(storage))||{}}catch{}
 const configured=data.routing?.models||[]
 const number=v=>typeof v==='number'?v:/^\d+([.,]\d+)?$/.test(String(v).trim())?Number(String(v).trim().replace(',','.')):NaN
 const valid=v=>Number.isFinite(number(v))&&number(v)>0&&number(v)<=1e12
 const fmt=v=>v.toLocaleString('id-ID',{maximumFractionDigits:4})
 const rp=v=>v>0&&v<0.0001?'Di bawah Rp0,0001':'Rp'+fmt(v)
 const input=(id,title,v)=>'<label>'+title+'<input id="'+id+'" inputmode="decimal" placeholder="Belum diisi" value="'+(valid(v)?number(v):'')+'"></label>'
 root.insertAdjacentHTML('beforeend',`<style>#simF4{margin:20px 0;padding:16px;border:1px solid #ccdcff;border-radius:16px}#simF4 summary{color:#153db4;cursor:pointer;font-weight:700}#simF4 .rowF4{margin-bottom:12px}#simF4 input,#simF4 select{width:100%;min-width:0}#simF4 [aria-invalid=true]{border-color:#c43341}#simF4 button{background:#173fc7;color:white;border-radius:10px;padding:10px 14px;border:0;margin:6px 0}</style>
 <details id="simF4"><summary>Simulasi biaya API berbayar</summary>
 <p>Gunakan jumlah token yang tercatat untuk memperkirakan biaya jika Anda beralih ke API berbayar. Simulasi ini tidak mengaktifkan pembayaran atau memotong kredit.</p>
 <div id="costF4" aria-live="polite"></div>
 <h3>Tarif per 1 juta token</h3>
 <p>Salin harga Input dan Output dari halaman harga resmi penyedia. Untuk dolar, isi kurs rupiah tanpa pemisah ribuan. Contoh penulisan kurs 16000 dan tarif 0,15.</p>
 ${input('fxF4','Kurs rupiah per US$1',saved.fx)}
 ${models.map((x,i)=>{
  const m=configured.find(y=>key(y)===key(x)&&valid(y.ri)&&valid(y.ro))
  const row=saved.rates?.[key(x)]||m||{}
  return '<div class="rowF4"><b>'+safe([x.provider,x.model].join(' / '))+'</b><p>'+(row===m?'Tarif awal dari Pengaturan AI.':row.unit?'Tarif tersimpan di perangkat ini.':'Masukkan tarif resmi model ini.')+'</p><div class="gridF4"><label>Mata uang<select id="unitF'+i+'"><option>IDR</option><option '+(row.unit==='USD'?'selected':'')+'>USD</option></select></label>'+input('inF'+i,'Masuk (Input)',row.ri)+input('outF'+i,'Keluar (Output)',row.ro)+'</div></div>'
 }).join('')}
 <button type="button" id="saveF4">Simpan simulasi di perangkat ini</button><p id="noticeF4" role="status"></p>
 <div id="breakF4"></div>
 <p>Hanya token masuk dan keluar yang tercatat. Diskon, tarif khusus, pajak dan biaya tambahan belum dihitung. Panggilan cadangan dihitung jika tercatat. Satu panggilan belum tentu sama dengan satu penggunaan fitur.</p></details>`)
 const get=id=>root.querySelector('#'+id)
 function calculate(calls,save=false){
  const rates={...saved.rates},fx=get('fxF4').value
  let bad=false
  get('simF4').querySelectorAll('input').forEach(e=>{
   const invalid=e.value!==''&&!valid(e.value)
   e.setAttribute('aria-invalid',String(invalid))
   bad||=invalid
  })
  models.forEach((x,i)=>{
   rates[key(x)]={unit:get('unitF'+i).value,ri:get('inF'+i).value,ro:get('outF'+i).value}
  })
  get('noticeF4').textContent=bad?'Isi angka positif tanpa pemisah ribuan atau kosongkan kolom.':''
  if(save&&!bad){
   try{localStorage.setItem(storage,JSON.stringify({fx,rates}));get('noticeF4').textContent='Tersimpan di browser ini. Pengaturan AI tetap sama.'}
   catch{get('noticeF4').textContent='Browser tidak mengizinkan penyimpanan.'}
  }
  let total=0,count=0,missing=0,exchange=0
  const groups=new Map()
  for(const x of calls){
   const a=number(x.input_tokens),b=number(x.output_tokens),r=rates[key(x)]
   if(x.status==='started'||![a,b].every(n=>Number.isSafeInteger(n)&&n>=0)||a+b===0){missing++;continue}
   if(!valid(r.ri)||!valid(r.ro))continue
   if(r.unit==='USD'&&!valid(fx)){exchange++;continue}
   const amount=(a*number(r.ri)+b*number(r.ro))*(r.unit==='USD'?number(fx):1)/1e6
   total+=amount;count++
   const title=Object.hasOwn(names,x.feature)?names[x.feature]:x.feature||'Lainnya'
   const g=groups.get(title)||{n:0,sum:0}
   g.n++;g.sum+=amount;groups.set(title,g)
  }
  get('costF4').innerHTML='<div class="gridF4"><div>Estimasi sesuai periode<strong>'+(count?rp(total):'Belum dihitung')+'</strong>'+count+' dari '+calls.length+' panggilan</div></div><p>'+(missing?missing+' belum selesai atau token tidak lengkap. ':'')+(exchange?exchange+' perlu kurs. ':'')+(calls.length-count-missing-exchange? (calls.length-count-missing-exchange)+' perlu tarif lengkap.':'')+'</p>'
  get('breakF4').innerHTML=count?'<h3>Estimasi per fitur</h3>'+[...groups].sort((a,b)=>b[1].sum-a[1].sum).map(([title,g])=>'<div class="rowF4"><b>'+safe(title)+' · '+rp(g.sum)+'</b><br>'+g.n+' panggilan · Rata-rata '+rp(g.sum/g.n)+'</div>').join(''):''
 }
 let current=history
 get('simF4').oninput=()=>calculate(current)
 get('saveF4').onclick=()=>calculate(current,true)
 return calls=>{current=calls;calculate(calls)}
}
function monitoringF4(el){
 const root=el.querySelector('#monitorF4')
 const history=data.report?.history
 const names=featureNamesF4(data.routing||{rules:{}})
 const fmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:2})
 const panes=[root,el.querySelector('#settingsF4'),el.querySelector('.opsTools'),el.querySelector('#opsTable')]
 const buttons=el.querySelectorAll('#navF4 button')
 function openPane(i){
  panes.forEach((p,j)=>p.style.display=(Math.min(j,2)===i?'':'none'))
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 buttons.forEach((b,i)=>b.onclick=()=>openPane(i))
 openPane(0)
 if(!Array.isArray(history)){root.textContent='Riwayat AI belum tersedia.';return}
 root.innerHTML=`<div class="gridF4"><label>Periode pemantauan<select id="periodF4"><option value="0">Semua data terbaru</option><option value="1">Hari ini</option><option value="7">7 hari terakhir</option><option value="30">30 hari terakhir</option></select></label>
 <label>Kelompokkan menurut<select id="groupF4"><option value="feature">Fitur</option><option value="provider">Penyedia</option><option value="model">Model</option></select></label></div>
 <p>Filter hanya berlaku di Monitoring. Maksimal 200 panggilan terbaru (WIB). Satu permintaan bisa memanggil beberapa model.</p><div id="statsF4"></div>`
 const simulate=simulateF4(root,history,names)
 root.querySelector('#statsF4').before(root.querySelector('#simF4'))
 const period=root.querySelector('#periodF4'),group=root.querySelector('#groupF4')
 function render(){
  const now=Date.now(),start=day28(now-(Number(period.value)-1)*86400000)
  const calls=history.filter(x=>!+period.value||day28(x.started)>=start&&day28(x.started)<=day28(now))
  simulate(calls)
  const out=root.querySelector('#statsF4')
  if(!calls.length){out.textContent='Tidak ada panggilan dalam periode ini.';return}
  const done=calls.filter(x=>x.status!=='started'),failed=done.filter(x=>x.status!=='ok')
  const times=done.filter(x=>x.ms!=null&&Number.isFinite(+x.ms))
  function total(arr,key){
   const known=arr.filter(x=>x[key]!=null&&Number.isFinite(+x[key]))
   if(!known.length)return '—'
   const amount=known.reduce((s,x)=>s+Number(x[key]),0)
   return (key==='estimate_idr'?'Rp':'')+fmt(amount)+(known.length<arr.length?' *':'')
  }
  const rate=a=>a.length?fmt(100*a.filter(x=>x.status==='ok').length/a.length)+'%':'—'
  const groups=new Map()
  for(const x of calls){
   const key=group.value==='model'?[x.provider,x.model].join(' / '):group.value==='feature'&&Object.hasOwn(names,x.feature)?names[x.feature]:x[group.value]||'Lainnya'
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(x)
  }
  const card=(a,b)=>'<div>'+a+'<strong>'+b+'</strong></div>'
  out.innerHTML='<div class="gridF4">'+card('Panggilan',calls.length)+card('Berhasil dari yang selesai',rate(done))+card('Rata-rata respons',times.length?fmt(times.reduce((s,x)=>s+Number(x.ms),0)/times.length/1000)+' dtk':'—')+card('Estimasi dari riwayat',total(calls,'estimate_idr'))+card('Token masuk',total(calls,'input_tokens'))+card('Token keluar',total(calls,'output_tokens'))+'</div>'+
  '<p>'+failed.length+' gagal · '+(calls.length-done.length)+' belum selesai. Rata-rata memakai '+times.length+' catatan waktu. * Data sebagian. — Data tidak tersedia.</p><h3>Rincian pemakaian</h3>'+
  [...groups].sort((a,b)=>b[1].length-a[1].length).map(([key,a])=>{
   const finished=a.filter(x=>x.status!=='started')
   return '<div class="rowF4"><b>'+safe(key)+'</b><progress max="'+calls.length+'" value="'+a.length+'" aria-label="Porsi panggilan"></progress>'+a.length+' panggilan · Berhasil '+rate(finished)+' · '+total(a,'estimate_idr')+'</div>'
  }).join('')+'<h3>Kendala terbaru</h3>'+ (failed.slice(0,5).map(x=>'<div class="rowF4"><b>'+safe(reason(x.status))+'</b><br>'+safe([date(x.started),x.provider,x.model,x.feature].join(' · '))+'</div>').join('')||'<p>Tidak ada kegagalan tercatat.</p>')
 }
 period.onchange=group.onchange=render
 render()
}
function panelF4(){
 return `<style>#navF4{display:flex;gap:6px;flex-wrap:wrap;margin:16px 0}#navF4 button{padding:10px;border:1px solid #cad7ff;border-radius:12px;color:#18399e;background:white;font-size:14px}#navF4 button[aria-pressed=true]{background:#173fc7;color:white}
 .gridF4{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px}.gridF4>div{padding:16px;border-radius:14px;background:#eff4ff;color:#40537d}.gridF4 strong{display:block;color:#143bbe;font-size:24px}.rowF4{padding:12px 0;border-bottom:1px solid #dde6ff;overflow-wrap:anywhere}.rowF4 progress{display:block;width:100%;height:12px;accent-color:#1947cf;margin:6px 0}#monitorF4{overflow-wrap:anywhere}#monitorF4 p{font-size:14px;margin:16px 0}#monitorF4 h3{margin-top:24px}</style>
 <div id="navF4"><button>Monitoring</button><button>Pengaturan AI</button><button>Riwayat</button></div><div id="monitorF4"></div><div id="settingsF4">${aiPanel()}</div>`
}
function featureNamesF4(r){return {career26:"Konsultan Karier AI",english_assessment:"Tes Bahasa Inggris",...(r.rules.proof_cv?{proof_cv:'Cek CV · Ejaan & Bahasa',proof_letter:'Cek Surat Lamaran · Ejaan & Bahasa',proof_email:'Cek Email · Ejaan & Bahasa'}:{}),ats:'Ulasan ATS',match:'Kecocokan lowongan',letter:'Surat lamaran',email:'Email lamaran',sections:'Impor CV · judul dan isi (Gemini)',bullet:'Butir pengalaman',summary:'Ringkasan dan penyesuaian profil',result:'Pencapaian',skill:'Keahlian',translate:'Terjemahan',rewrite:'Penyuntingan'}}
function aiPanel(){
 const r=data.routing
 if(!r)return '<p>Perbarui Worker ke 007.</p>'
 const features=featureNamesF4(r)
 const daily=(data.report.daily||[]).map(x=>list(safe(x.provider),x.calls+' panggilan · '+(x.input??'—')+' / '+(x.output??'—')+' token · '+(x.estimated==null?'—':money(x.estimated))+' · '+x.unknown_cost+' biaya tak diketahui')).join('')
 return hub(r,features,daily)
}
const vendors={
 Groq:['Groq','https://console.groq.com/keys','https://console.groq.com/settings/limits','https://groq.com/pricing'],
 Gemini:['Google AI Studio','https://aistudio.google.com/apikey','https://aistudio.google.com/usage','https://ai.google.dev/gemini-api/docs/pricing'],
 ZAI:['Z.AI','https://z.ai/manage-apikey/apikey-list','https://z.ai/manage-apikey','https://docs.z.ai/guides/overview/pricing'],
 Mistral:['Mistral','https://console.mistral.ai/api-keys','https://console.mistral.ai/','https://mistral.ai/pricing'],
 OpenRouter:['OpenRouter','https://openrouter.ai/settings/keys','https://openrouter.ai/activity','https://openrouter.ai/openrouter/free']
}
// Rekomendasi teks ditinjau 23 Desember 2026. Katalog akun diperiksa langsung melalui Worker.
const presets=[['openai/gpt-oss-20b','openai/gpt-oss-120b'],['gemma-4-31b-it','gemini-3.1-flash-lite'],['glm-4.7-flash'],['mistral-small-latest'],['openai/gpt-oss-120b','openai/gpt-oss-20b'],['gemini-3.1-flash-lite','gemini-2.5-flash-lite','gemini-2.5-flash'],['openrouter/free']]
const aiForm=()=>document.querySelector('.ops form[data-op=ai]')
const control=k=>aiForm().elements.namedItem(k)
const tips=(title,body)=>'<details class="aHelp"><summary>'+safe(title)+'</summary>'+body+'</details>'
const external=(url,s)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+s+' ↗</a>'
let library={}
function hub(r,features,daily){
 const css=`<style>
 .ops form[data-op=ai]{display:block;border:0;padding:0;margin:14px 0;max-width:100%}
 .aBox,.aHelp,.aRow{min-width:0;overflow-wrap:anywhere}
 .aBox{background:#fff;border:1px solid #d6e1f9;border-radius:18px;padding:18px;margin:14px 0}
 .aBox h4{font-size:19px;margin:0}.aBox p,.aHelp p{margin:8px 0 14px;line-height:1.55}
 .aBox summary,.aHelp summary{cursor:pointer;font-size:15px;font-weight:650;line-height:1.6}
 .aHelp{border-top:1px solid #e6ebf7;padding:12px 0}.aHelp label,.aBox label{font-size:14px;display:block;margin:10px 0;min-width:0}
 .aBox small,.aHelp small{font-size:13px;letter-spacing:normal;text-transform:none;color:#476080}
 .aTag{display:inline-block;border-radius:30px;background:#eef2fa;color:#42526d;font-size:13px;padding:5px 10px}
 .aTag.ok{background:#d8f6ec;color:#026151}
 .aRow{display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap}.aRow>*{min-width:0}.aRow a{font-size:14px;color:#144ece;text-decoration:underline}
 .aBox .aRow label:has([type=checkbox]){display:flex;align-items:center;gap:9px;flex:auto}
 .aBox .aRow input[type=checkbox]{flex:none}.aBox input:not([type=checkbox]),.aBox select{min-width:0;max-width:100%;box-sizing:border-box}
 .ops .aMain,.ops form[data-op=ai]>button:last-child{background:#1049ce;color:white}.aSlot{margin-top:15px;padding:12px 0 0;border-top:1px solid #dae4f8}
 .aBox output{display:block;margin-top:8px;color:#154399;font-size:14px}
 .aBox select:disabled{opacity:.75}.aBox .aHelp:last-child{padding-bottom:0}
 @media(max-width:620px){.aBox{padding:12px}.ops form[data-op=ai] button{font-size:14px}.aRow label{flex-basis:100%}}
 </style>`
 const options=['Gratis','Hybrid','Premium'].map(x=>'<option '+(x===r.mode?'selected ':'')+(x!=='Gratis'&&!data.paidSwitch?'disabled':'')+'>'+x+'</option>').join('')
 const general='<div class="aBox" style="background:#f2f6ff"><h4>Mulai dari satu model</h4><p>Groq lama tetap tersedia. Untuk mencoba penyedia baru, pasang kunci, periksa paket akun, lalu aktifkan satu model. Tambahkan ke urutan fitur setelah uji berhasil.</p><label>Mode penggunaan<select name="mode">'+options+'</select></label><p>Gratis hanya memakai model yang Anda tandai gratis. '+(data.paidSwitch?'Hybrid membatasi biaya pada paket aktif. Premium mengizinkan biaya untuk semua akun.':'Mode berbayar dikunci oleh Worker.')+'</p>'+(!data.vaultReady?'<p><b>Kunci dasbor belum disiapkan.</b> Ikuti langkah AI_VAULT_KEY di panduan. Kunci Cloudflare lama tetap berfungsi.</p>':'')+tips('Anggaran lanjutan',field('budget','Batas alokasi bersama per hari (Rp)',r.budget,'number')+'<p>Biarkan 0 untuk Gratis. Ini batas perhitungan internal. Atur batas tagihan langsung di penyedia.</p>')+tips('Pemakaian hari ini · WIB',daily||'<p>Belum ada panggilan.</p>')+'</div>'
 const cards=Object.entries(vendors).map(([k,[name,url,quota,price]])=>{
 const info=data.keyInfo?.[k]||{},has=data.configured.includes(k),locked=data.locked?.includes(k)
 const label=locked?'Gagal membuka kunci':has?(info.stored?'Kunci dasbor':'Kunci Cloudflare')+' '+(info.mask||''):'Belum ada kunci'
 const used=data.report.daily?.find(x=>x.provider===k)?.calls||0
 const pause=data.paused?.[k]
 const header='<div class="aBox"><div class="aRow"><h4>'+name+'</h4><span class="aTag '+(has?'ok':'')+'">'+safe(label)+'</span></div><p>'+used+' panggilan hari ini · '+(pause?'Jeda kuota sampai '+date(pause)+' WIB':has?'Kunci terdeteksi. Lihat hasil uji per model.':'Tambahkan satu kunci untuk semua model di kartu ini.')+'</p><div class="aRow">'+external(url,'Dapatkan API Key')+external(quota,'Kuota akun')+external(price,'Tarif')+'</div><br>'+
 (data.vaultReady&&!locked?opbtn(has?'Ubah kunci':'Pasang kunci',"key(\'"+k+"\')"):'')+(info.stored?opbtn('Hapus kunci dasbor',"remove(\'"+k+"\')"):'')+(has&&k!=='OpenRouter'?opbtn('Muat daftar model',"catalog(\'"+k+"\',false)")+opbtn('Segarkan',"catalog(\'"+k+"\',true)"):'')+
 '<output id="cat'+k+'" aria-live="polite"></output>'+tips('Cara mendapatkan dan memeriksa kunci','<p>Buka Dapatkan API Key, masuk ke proyek yang benar, pilih Create API Key atau Buat kunci, lalu salin sekali ke Pasang kunci. Kunci dasbor menggantikan pemakaian kunci Cloudflare untuk penyedia ini. Untuk mencabut kunci, gunakan situs penyedia.</p><p>Periksa harga model dan status penagihan akun. Jika ada risiko tagihan, biarkan nonaktif. Uji berhasil hanya membuktikan akses, bukan tarif.</p>')
 return header+r.models.map((m,i)=>{
 if(m.provider!==k)return ''
 const f=(key,title,type='number')=>field(key+i,title,m[key]??'',type)
 const last=data.report.history?.find(x=>x.feature==='test'&&x.provider===k&&x.model===m.model)
 const list=[...new Set([m.model,...presets[i]])].map(v=>'<option value="'+safe(v)+'">'+safe(v)+'</option>').join('')
 return '<div class="aSlot"><div class="aRow"><b>Model '+(i+1)+'</b><span class="aTag '+(has&&m.enabled?'ok':'')+'">'+(m.enabled?'Aktif':'Nonaktif')+'</span><small>'+(last?'Uji terakhir · '+(last.status==='ok'?'Berhasil':safe(last.status))+' · '+date(last.started):'Belum ada hasil uji terbaru')+'</small></div>'+
 (i===6?'<p>Khusus uji kalimat fiktif. Tidak menerima CV.</p>':'<label>Cari model<input type="search" placeholder="Muat daftar atau cari rekomendasi" oninput="Ops.find('+i+',this.value)"></label>')+
 '<label>Pilih model<select id="pick'+i+'" onchange="Ops.pickModel('+i+',this.value)">'+list+(i!==6?'<option value="">Ketik ID model lain…</option>':'')+'</select></label><label id="manual'+i+'" hidden style="display:none">ID resmi model<input name="model'+i+'" value="'+safe(m.model)+'" maxlength="100"></label>'+
 '<div class="aRow">'+f('enabled','Aktif','check')+f('free','Saya sudah memastikan model ini gratis','check')+'</div><small>Centang manual. '+(m.free?'Tanda lama dapat berasal dari pengaturan awal Build 007. ':'')+'Periksa ulang jika mengganti model. Jangan centang hanya agar uji lolos.</small>'+
 tips('Batas, tarif dan biaya',f('limit','Batas panggilan harian untuk semua pengguna')+'<p>Termasuk uji. Batas terendah di antara model aktif penyedia ini berlaku bersama. Kuota asli bisa lebih kecil.</p>'+f('ri','Rp per juta token teks masuk')+f('ro','Rp per juta token jawaban')+'<p>Kosongkan jika tarif belum diketahui. Token adalah potongan teks yang dihitung penyedia.</p>'+f('allocated','Alokasi per panggilan (Rp)')+'<p>Isi 0 untuk gratis. Untuk berbayar, isi estimasi positif yang dihitung terhadap anggaran harian.</p>')+
 '<button type="button" class="aMain" onclick="Ops.tryModel('+i+',this)">Uji & simpan model</button><output aria-live="polite" id="bench'+i+'"></output></div>'
 }).join('')+'</div>'
 }).join('')
 function readiness(k,t){
 const candidates=r.rules[k][t].split(',').map(x=>r.models[+x-1]).filter(m=>m?.enabled&&m.provider!=='OpenRouter'&&data.configured?.includes(m.provider)&&!data.paused?.[m.provider]&&!data.modelPaused?.[m.provider+'/'+m.model]&&(m.free||data.paidSwitch&&r.budget>0&&r.mode!=='Gratis'&&(t==='paid'||r.mode==='Premium')))
 if(k==='sections'){
  const m=candidates.find(m=>m.provider==='Gemini'&&/^(?:models\/)?gemini-\d[\w.-]*$/.test(m.model))
  const state=!data.resumeEnabled?'Belum aktif di Worker':m?'Model terpilih setelah simpan · '+safe(m.model):'Tidak ada Gemini aktif yang memenuhi syarat'
  return '<p>Ekstraksi isi CV · '+state+'</p><p>Uji model di atas hanya menguji teks. Periksa PDF di menu Unggah CV setelah menyimpan.</p>'
 }
 const n=new Set(candidates.map(m=>m.provider)).size
 return '<p style="color:'+(n<2?'#924400':'#16644b')+'">'+(n===0?'Tidak ada rute aktif':n===1?'Tanpa cadangan lintas penyedia':n+' penyedia terkonfigurasi')+' · periksa batas harian</p>'
 }
 const writing6={ideas_bullet:'Saran Ide · Pengalaman kerja',ideas_result:'Saran Ide · Pencapaian',ideas_rewrite:'Saran Ide · Pendidikan, organisasi & proyek',skill:'Saran Ide · Keahlian',bullet:'Rekomendasi Penulisan Ulang · Pengalaman kerja',result:'Rekomendasi Penulisan Ulang · Pencapaian',rewrite:'Rekomendasi Penulisan Ulang · Pendidikan, organisasi & proyek'}
 const order6=Object.keys(writing6)
 const prices='<div class="aBox"><h4>Tarif kredit AI</h4><p>1–250 kredit per hasil valid. Admin unlimited tetap 0. Terjemahan CV dihitung sekali per proses. Tarif pemeriksaan berlaku untuk Indonesia dan Inggris. Atur model masing-masing di Urutan per fitur.</p>'+Object.entries(r.prices||{}).sort(([a],[b])=>(order6.includes(a)?order6.indexOf(a):99)-(order6.includes(b)?order6.indexOf(b):99)).map(([k,n])=>'<label>'+safe(writing6[k]||({resume:'Ekstraksi lengkap PDF, DOCX atau gambar',cv18:'Terjemahan CV',letter18:'Terjemahan surat lamaran',translate:'Terjemahan email dan teks lain',sections:'Kenali judul bagian'}[k]||features[k]||k))+'<input type="number" required min="1" max="250" step="1" name="price_'+safe(k)+'" value="'+Number(n)+'"></label>').join('')+'</div>'
 const rules=Object.entries(features).map(([k,v])=>tips(v,['free','paid'].map(t=>'<label>'+(t==='free'?'Paket gratis':'Paket aktif')+'<input type="hidden" name="'+k+t+'" value="'+safe(r.rules[k][t])+'"></label><div id="seq'+k+t+'"></div>'+readiness(k,t)).join('')+field(k+'prompt','Petunjuk tambahan untuk fitur ini',r.rules[k].prompt,'area'))).join('')
 return css+form('ai','main',prices+general+cards+'<div class="aBox"><h4>Urutan per fitur</h4><p>Pilihan teratas dicoba dahulu. Maksimal tiga model. Pengguna menyetujui tujuan pengiriman terlebih dahulu. Kosongkan untuk menonaktifkan.</p><p><b>Ekstraksi isi CV</b> membutuhkan ENABLE_RESUME_AI=yes di Worker dan model Gemini Flash dengan dukungan PDF serta JSON Schema. Tambahkan ke urutan Impor CV untuk setiap paket yang diizinkan. Hanya Gemini pertama yang memenuhi syarat menerima sumber setelah persetujuan. Gemma dan Groq tetap dapat dipakai untuk judul saja. Periksa ketentuan privasi akun Google sebelum mengaktifkan.</p>'+rules+tips('Petunjuk umum',field('prompt','Gaya penulisan untuk semua fitur teks',settings('ai').prompt||'','area'))+'</div><p>Tombol di bawah menyimpan semua pengaturan. Perubahan model aktif diuji dengan teks fiktif dan memakai kuota penyedia.</p>')+'<h4>200 percobaan terakhir</h4>'
}
function sequences(){
 if(!aiForm())return
 for(const k of Object.keys(data.routing.rules))for(const t of ['free','paid']){
 const id=k+t,el=$('#seq'+id),ids=control(id).value.split(',').filter(Boolean)
 const call=(label,i,step)=>opbtn(label,"move('"+id+"',"+i+","+step+")")
 el.innerHTML=ids.map((n,i)=>'<div class="aRow"><small>'+safe(n+' · '+control('model'+(n-1)).value)+'</small>'+(i?call('↑',i,-1):'')+(i+1<ids.length?call('↓',i,1):'')+call('Hapus',i,0)+'</div>').join('')+(ids.length<3?'<select aria-label="Tambah model" onchange="Ops.move(\''+id+'\',this.value,2)"><option value="">+ Tambah model</option>'+data.routing.models.slice(0,6).map((m,i)=>ids.includes(String(i+1))?'':'<option value="'+(i+1)+'" '+(!control('enabled'+i).checked||!data.configured.includes(m.provider)?'disabled':'')+'>'+safe((i+1)+' · '+control('model'+i).value)+'</option>').join('')+'</select>':'')
 }
}
function move(id,i,step){
 const ids=control(id).value.split(',').filter(Boolean)
 if(step===2){if(!i)return;ids.push(i)}else if(!step)ids.splice(i,1);else [ids[i],ids[i+step]]=[ids[i+step],ids[i]]
 control(id).value=ids.join(',');sequences()
}
async function key(k){
 if(!data.vaultReady)return
 d.addEventListener('close',()=>{const input=$('#aiToken');if(input)input.value=''},{once:true})
 show('Kunci '+safe(vendors[k][0]),'<p>Kunci dikirim satu kali ke Worker. Katalog diperiksa sebelum kunci disimpan terenkripsi. Setelah berhasil, formulir akan dimuat ulang. Simpan perubahan lain terlebih dahulu.</p><input id="aiToken" type="password" autocomplete="new-password" placeholder="Tempel API Key" maxlength="1024"><p id="keyMsg" aria-live="polite"></p>'+btn('Periksa & simpan',"Ops.put('"+k+"',this)"))
 $('#aiToken').focus()
}
async function put(provider,b){
 const input=$('#aiToken'),msg=$('#keyMsg')
 const token=input.value.trim();input.value=''
 if(token.length<12){msg.textContent='Kunci terlalu pendek.';return}
 b.disabled=true
 try{const x=await api('/manage',{op:'key',d:{provider,token}})
 if(!x.ok){msg.textContent=x.error||'Gagal memeriksa kunci.';return}
 d.close();delete library[provider];await load();alert('Kunci disimpan. Pilih model untuk menguji jawaban.')
 }catch{msg.textContent='Gagal menyimpan. Periksa Worker dan akses admin.'}finally{b.disabled=false}
}
async function remove(provider){
 if(!confirm('Hapus kunci dasbor '+provider+'? Kunci Cloudflare lama akan dipakai kembali jika tersedia. Pencabutan dilakukan di penyedia.'))return
 try{await api('/manage',{op:'removeKey',d:{provider}});delete library[provider];await load()}catch{alert('Penghapusan gagal.')}
}
async function catalog(provider,refresh){
 const e=$('#cat'+provider);e.textContent='Mengambil katalog…'
 try{const x=await api('/manage',{op:'catalog',d:{provider,refresh}})
 if(x.error){e.textContent=x.error;return}
 library[provider]=x.models;e.textContent=x.models.length+' kandidat dari API. Uji dukungan teks dan JSON sebelum memakai model.'
 data.routing.models.forEach((m,i)=>{if(m.provider===provider)find(i,'')})
 }catch{e.textContent='Katalog gagal dimuat. Coba ID manual.'}
}
function find(i,q){
 const current=control('model'+i).value,el=$('#pick'+i),list=library[data.routing.models[i].provider]||[]
 const ids=[...new Set([current,...presets[i],...list.map(x=>x.id)])]
 el.replaceChildren(new Option('Pilih hasil pencarian','-'))
 for(const id of ids.filter(v=>v.toLowerCase().includes(q.trim().toLowerCase()))){
 const m=list.find(x=>x.id===id)
 el.add(new Option(id+(m?.zero?' · tarif token nol':'')+(m?.image?' · gambar':'')+(presets[i].includes(id)?' · rekomendasi':''),id))
 }
 el.add(new Option('Ketik ID model lain…',''));if(!q)el.value=current
}
function pickModel(i,v){
 if(v==='-')return
 const manual=$('#manual'+i);manual.hidden=!!v;manual.style.display=v?'none':'block'
 control('model'+i).value=v
 control('free'+i).checked=false
 $('#bench'+i).textContent='Periksa tarif model baru. Centang gratis jika sesuai, lalu klik Uji & simpan model.'
 if(!v)control('model'+i).focus()
 sequences()
}
async function tryModel(i,b){
 const e=$('#bench'+i),r=readRouting(aiForm()).routing,m=r.models[i]
 if(!data.configured.includes(m.provider)){e.textContent='Pasang kunci dahulu.';return}
 if(!m.free&&(r.mode==='Gratis'||!data.paidSwitch)){e.textContent='Paket gratis belum dikonfirmasi. Periksa tarif dan penagihan dahulu.';return}
 if(!m.model){e.textContent='Isi ID model.';return}
 if(!m.free&&data.routing.mode==='Gratis'){e.textContent='Simpan mode dan anggaran sebelum menguji layanan berbayar.';return}
 if(!confirm('Uji '+m.model+' dengan teks fiktif dan simpan model ini jika berhasil? Ini memakai kuota.'))return
 b.disabled=true
 try{
 const saved=structuredClone(data.routing);saved.models[i]=m;m.enabled=true
 const res=await api('/manage',{op:'test',d:{index:i,routing:saved}})
 if(!res.ok){e.textContent='Uji gagal · '+reason(res.status)+'. Model sebelumnya tetap '+data.routing.models[i].model;return}
 await api('/manage',{op:'ai',d:{routing:saved,prompt:settings('ai').prompt||''}})
 data.routing=saved;control('enabled'+i).checked=true
 e.closest('.aSlot').querySelector('.aTag').textContent='Aktif · Teruji'
 e.textContent='Berhasil · '+res.ms+' ms · '+res.out+' Tambahkan ke urutan fitur jika diperlukan.'
 sequences()
 }catch{e.textContent='Gagal menyimpan. Periksa batas dan tarif. Muat ulang untuk melihat status terakhir.'}finally{b.disabled=false}
}
function reason(s){return ({limit:'Batas harian atau alokasi habis',pause:'Jeda 10 menit setelah kuota penyedia terlampaui',network:'Koneksi terputus',invalid:'Format JSON atau angka hasil tidak sesuai','HTTP 401':'Kunci ditolak','HTTP 429':'Kuota terlampaui. Tunggu 10 menit','HTTP 404':'Model tidak ditemukan','HTTP 400':'Model atau format tidak didukung'})[s]||s}
function readRouting(f){
 const get=k=>f.elements.namedItem(k).value.trim()
 const r=structuredClone(data.routing);r.mode=get('mode');r.budget=Number(get('budget'))
 r.models.forEach((m,i)=>{
 for(const k of ['enabled','free'])m[k]=f.elements.namedItem(k+i).checked
 m.model=get('model'+i)
 for(const k of ['limit','ri','ro','allocated'])m[k]=get(k+i)===''&&['ri','ro'].includes(k)?null:Number(get(k+i))
 })
 for(const [k,v] of Object.entries(r.rules))for(const key of ['free','paid','prompt'])v[key]=get(k+key)
 for(const k of Object.keys(r.prices||{}))r.prices[k]=Number(get("price_"+k))
 return {routing:r,prompt:get('prompt')}
}
const webTabs5=[
 ['Identitas',['icon','Ikon tab browser','url'],['copyright','Hak cipta']],
 ['Kontak',['instagram','Instagram','url'],['facebook','Facebook','url'],['linkedin','LinkedIn','url'],['tiktok','TikTok','url']],
 ['Beranda',['headline','Judul utama'],['intro','Deskripsi','area'],['photo','Foto utama','url'],['questions','FAQ · satu baris per pasangan pertanyaan | jawaban','area']],
 ['Pengumuman',['announce','Tampilkan pengumuman','toggle'],['message','Isi pengumuman','area'],['startAt','Mulai (WIB)','datetime-local'],['endAt','Berakhir (WIB)','datetime-local']],
 ['Operasional',['maintenance','Aktifkan pemeliharaan','toggle'],['closeJoin','Tutup pendaftaran akun CV Pro baru','toggle'],['closeBuy','Tutup pembelian baru','toggle'],['offline','Pesan pemeliharaan','area']],
 ['SEO',['seo','Judul halaman'],['description','Deskripsi mesin pencari','area'],['share','Gambar saat dibagikan','url']],
 ['Kebijakan',['privasi','Kebijakan privasi','area']]
]
function extend5(f,s){
 const root=f.querySelector('#siteF5'),[identity,contact,preview]=root.querySelectorAll('article'),legal=root.querySelector('details')
 const nav=document.createElement('div');nav.id='tabsFull5';root.prepend(nav)
 const panels=[]
 function select(i){
  panels.forEach((a,j)=>{a.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',String(i===j))})
  preview.hidden=i!==1
 }
 webTabs5.forEach(([label,...fields],i)=>{
  const a=i===0?identity:i===1?contact:document.createElement('article')
  if(i>1){root.append(a);a.innerHTML='<h4>'+label+'</h4>'}
  if(i===6){legal.querySelector('summary').remove();a.append(...legal.childNodes);legal.remove()}
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>select(i);nav.append(b);panels.push(a)
  for(const [key,title,type] of fields){
   if(type==='toggle')a.insertAdjacentHTML('beforeend','<label>'+safe(title)+'<select name="'+key+'"><option value="">Tidak</option><option value="1" '+(s[key]==='1'?'selected':'')+'>Ya</option></select></label>')
   else a.insertAdjacentHTML('beforeend',field(key,title+(type==='url'?' · HTTPS':''),s[key]||'',type||'text'))
  }
  if(i===2)a.insertAdjacentHTML('beforeend','<p>Contoh FAQ</p><p>Bagaimana cara memulai? | Pilih Buat CV Baru.</p>')
  if(i===3)a.insertAdjacentHTML('beforeend','<p>Kosongkan jadwal untuk menampilkan pengumuman selama aktif.</p>')
  if(i===4)a.insertAdjacentHTML('beforeend','<p>Pemeliharaan membatasi layanan pelanggan. Admin tetap dapat masuk. Pembayaran yang telah dibuat tetap diproses.</p>')
  if(i===5)a.insertAdjacentHTML('beforeend','<p>Untuk pratinjau WhatsApp, simpan dahulu, lalu unduh dan unggah index.html ke GitHub Pages.</p><button type="button" id="export5">Unduh index.html dengan SEO tersimpan</button>')
 })
 select(0)
 root.insertAdjacentHTML('beforeend',`<style>#tabsFull5{display:flex;gap:8px;flex-wrap:wrap}#tabsFull5 button,#siteF5 button{border-radius:10px;padding:10px;background:#edf3ff;color:#1540bb;border:1px solid #cedeef}#tabsFull5 button[aria-pressed=true]{background:#173fc7;color:white}#siteF5 [hidden]{display:none!important}#siteF5 select{width:100%}#siteF5 textarea{min-height:110px}#siteF5 #draftView5{white-space:pre-wrap;overflow-wrap:anywhere;max-height:360px;overflow:auto}#draftView5 img{max-width:100%;max-height:140px}</style>
 <div><button type="button" id="review5">Pratinjau isian</button> <button type="button" id="reset5">Reset semua pengaturan website</button></div><article hidden id="draftView5"></article>`)
 const c=f.elements
 const legalPanel=panels[6]
 legalPanel.querySelector('p').textContent='Pilih kebijakan untuk melihat atau mengubah isinya. Perubahan berlaku setelah Anda menekan Simpan. Untuk membuat subjudul, awali dengan ## dan spasi, lalu sisakan satu baris kosong.'
 for(const key of ['syarat','refund','privasi']){
  const x=c[key],label=x.closest('label'),box=document.createElement('details')
  x.maxLength=3000
  x.style.minHeight='220px'
  x.placeholder='Kosongkan untuk mengikuti kebijakan bawaan.'
  label.before(box)
  box.innerHTML='<summary>'+safe(policy[key][0])+'</summary><p role="status"></p><div class="row"><button type="button">Salin teks bawaan untuk diedit</button><button type="button">Gunakan bawaan</button></div><h4 style="margin-top:18px">Pratinjau</h4><div class="info7" style="padding:14px;background:#f5f8ff;border-radius:12px;max-height:340px;overflow:auto"></div>'
  box.querySelector('h4').before(label)
  const view=box.querySelector('.info7'),status=box.querySelector('p')
  view.onclick=e=>e.preventDefault()
  const update=()=>{
   const v=x.value
   status.textContent=(v.trim()?'Teks khusus':'Bawaan')+' · '+v.length+' / 3.000 karakter'+(/simulasi|simulator|sand\s*box|uang asli|uji coba/i.test(v)?' · Periksa istilah pengujian sebelum publikasi.':'')
   view.innerHTML=legalView7(key,v)
  }
  f.addEventListener('input',e=>{if(e.target===x||e.target===f)update()})
  x.oninvalid=()=>box.open=true
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   if(x.value.trim()&&!confirm('Ganti isi '+policy[key][0]+' di formulir ini?'))return
   const tmp=document.createElement('div');tmp.innerHTML=originalPolicy[key]
   tmp.querySelectorAll('a').forEach(a=>a.replaceWith('['+a.textContent+']('+a.getAttribute('href')+')'))
   x.value=i?'':Array.from(tmp.children,n=>(n.tagName==='H3'?'## ':'')+n.textContent).join('\n\n')
   x.dispatchEvent(new Event('input',{bubbles:true}))
   if(!i)x.focus()
  })
  update()
 }
 f.querySelector('#reset5').onclick=()=>{
  if(!confirm('Kosongkan semua pengaturan website dan buka kembali layanan? Perubahan berlaku setelah disimpan.'))return
  for(const x of f.querySelectorAll('input,textarea,select'))x.value=''
  f.dispatchEvent(new Event('input'));select(0)
 }
 f.querySelector('#review5').onclick=()=>{
  if(!f.reportValidity())return
  const out=f.querySelector('#draftView5');out.hidden=false;out.replaceChildren()
  for(const a of panels)for(const e of a.querySelectorAll('input,textarea,select')){
   if(!e.value)continue
   const p=document.createElement('p');p.textContent=e.closest('label').firstChild.textContent+' — '+(e.tagName==='SELECT'?'Ya':e.value);out.append(p)
   if(['icon','photo','share','logo'].includes(e.name)){const img=new Image();img.referrerPolicy='no-referrer';img.src=e.value;out.append(img)}
  }
  if(!out.childElementCount)out.textContent='Semua pengaturan memakai nilai bawaan.'
  out.scrollIntoView({block:'nearest'})
 }
 f.addEventListener('invalid',()=>select(panels.findIndex(a=>a.querySelector(':invalid'))),true)
 function validate(){
  f.querySelector('#draftView5').hidden=true
  for(const e of f.querySelectorAll('input[type=url]'))e.setCustomValidity(!e.value||/^https:\/\/[^/\s@]+(?:\/|$)/i.test(e.value)?'':'Gunakan tautan HTTPS.')
  c.message.required=c.announce.value==='1'
  c.message.setCustomValidity(c.message.required&&!c.message.value.trim()?'Isi pengumuman.':'')
  c.endAt.setCustomValidity(c.startAt.value&&c.endAt.value&&c.endAt.value<=c.startAt.value?'Waktu akhir harus setelah waktu mulai.':'')
  c.questions.setCustomValidity(c.questions.value.split('\n').some(v=>v.trim()&&!/^[^|]*\S\s*\|\s*\S.*$/.test(v.trim()))?'Pisahkan pertanyaan dan jawaban dengan |.':'')
 }
 f.addEventListener('input',validate);validate()
 f.querySelector('#export5').onclick=async()=>{
  try{
   const res=await fetch(location.pathname.replace(/\/?$/,'').replace(/\/index\.html$/,'')+'/index.html',{cache:'no-store'})
   const html=await res.text()
   if(!res.ok||!html.includes('<!--seo5-->'))throw Error()
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([html.replace(/<!--seo5-->[\s\S]*?<!--end5-->/,()=>'<!--seo5-->'+tags5(s)+'<!--end5-->')],{type:'text/html'}))
   a.download='index.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch{alert('Gagal membaca index.html. Pastikan versi 029F5 sudah terpasang.')}
 }
}
function tags5(s){
 const title=s.seo||s.name||'CV Pro'
 return '<title>'+safe(title)+'</title><meta property="og:title" content="'+safe(title)+'"><meta name="description" content="'+safe(s.description||'')+'"><meta property="og:description" content="'+safe(s.description||'')+'">'+(s.share?'<meta property="og:image" content="'+safe(s.share)+'">':'')
}

function readiness7(){
 const s=data.site||{},pay=data.payment,checks=[],found=[]
 const check=(name,ok,info)=>checks.push({name,ok:!!ok,info})
 const scan=(label,v)=>{
  const hit=String(v||'').match(/simula(?:si\w*|tor|tion)|sand[\s-]*box|uji[ -]*coba|uang (?:asli|nyata)|pembayaran (?:uji|tes\b)|data fiktif|mode (?:demo|test)|midtrans (?:test|uji)/i)
  if(hit)found.push(label+' — '+hit[0])
 }
 const siteFields={name:'Nama website',copyright:'Hak cipta',headline:'Judul beranda',intro:'Deskripsi beranda',questions:'FAQ',message:'Pengumuman',offline:'Pemeliharaan',seo:'Judul SEO',description:'Deskripsi SEO',kontak:'Kontak'}
 for(const [k,title] of Object.entries(siteFields))scan(title,s[k])
 for(const k of ['tentang','panduan','syarat','refund','privasi']){
  const tmp=document.createElement('div')
  tmp.innerHTML=policy[k][1]
  scan(policy[k][0],tmp.textContent)
  if(!['tentang','panduan'].includes(k)){
   const custom=!!s[k]?.trim()
   check(policy[k][0],tmp.textContent.trim().length>0,(custom?'Teks khusus':'Teks bawaan')+' · Tinjau isi di Website → Kebijakan.')
  }
 }
 for(const p of data.packages)scan('Paket '+p.code,p.description6)
 scan('Footer',document.querySelector('footer')?.textContent)
 scan('Judul tab',document.title)
 scan('Deskripsi halaman',document.querySelector('meta[name=description]')?.content)
 const paid=data.packages.filter(p=>codes.indexOf(p.code)>0&&p.enabled===true)
 const valid=paid.filter(p=>Number.isInteger(p.price)&&p.price>0&&p.access_days>0)
 const closed=['maintenance','closeJoin','closeBuy'].filter(k=>s[k]==='1').map(k=>({maintenance:'pemeliharaan',closeJoin:'pendaftaran ditutup',closeBuy:'pembelian ditutup'})[k])
 check('Kontak bisnis',contactLinksF5(s.kontak||''),'Email atau WhatsApp yang dikenali di Website → Kontak. Uji langsung salurannya.')
 check('Paket berbayar',paid.length&&valid.length===paid.length,valid.length+' dari '+paid.length+' paket aktif memiliki harga rupiah dan masa akses positif. Periksa Paket & harga.')
 check('Akses layanan',data.site&&!closed.length,closed.join(', ')|| (data.site?'Tidak ada pembatasan di Website → Operasional.':'Pengaturan belum terbaca.'))
 check('HTTPS',location.protocol==='https:',location.host+' · Periksa kembali setelah memasang domain resmi.')
 check('Istilah pengujian',!found.length,found.length?found.join(' • '):'Tidak ditemukan pada bagian yang diperiksa.')
 const issues=checks.filter(c=>!c.ok).length
 const sandbox=pay?.mode==='sandbox'&&pay.live===false
 const status=sandbox?(pay.enabled===true&&canPay7()?'Sandbox terkonfigurasi. Uji QRIS dengan simulator Midtrans.':'Sandbox belum siap untuk QRIS. Periksa konfigurasi pembayaran.'):'Status Sandbox belum terverifikasi. Periksa konfigurasi Worker.'
 return `<section id="ready7"><style>
 #ready7{margin-bottom:24px;overflow-wrap:anywhere;color:#132959}
 #ready7 .summary7{background:#eff4ff;padding:16px;border-radius:14px}
 #ready7 h4{margin:14px 0 8px}#ready7 p,#ready7 li{font-size:15px;line-height:1.6;margin:6px 0}
 #ready7 .check7{border-bottom:1px solid #dce5fa;padding:10px 0}
 #ready7 .check7 div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}
 #ready7 .check7 span{color:#096449;background:#e1f8ef;padding:3px 10px;border-radius:12px;font-size:14px}
 #ready7 .check7 .todo7{background:#fff0cd;color:#804400}
 #ready7 summary{font-weight:bold;cursor:pointer;color:#1640be;padding:14px 0}
 #ready7 button{margin:6px 6px 0 0}#ready7 ol{padding-left:22px}
 </style><h3>Kesiapan produksi</h3>
 <div class="summary7"><b>${issues?issues+' dari '+checks.length+' pemeriksaan perlu ditinjau':'Pemeriksaan otomatis selesai. Lanjutkan verifikasi manual.'}</b>
 <p>${status} Pembayaran nyata tetap nonaktif hingga tahap 030C.</p>
 ${opbtn('Periksa ulang','load()')}${opbtn('Pengaturan website','go(8)')}</div>
 <h4>Persiapan pengajuan Midtrans</h4>
 ${checks.sort((a,b)=>Number(a.ok)-Number(b.ok)).map(c=>'<div class="check7"><div><b>'+safe(c.name)+'</b><span class="'+(c.ok?'':'todo7')+'">'+(c.ok?'Sesuai pemeriksaan':'Perlu ditinjau')+'</span></div><p>'+safe(c.info)+'</p></div>').join('')}
 <p>Pemindaian mencakup teks pengaturan website, deskripsi paket, halaman informasi dan kebijakan, footer, judul serta deskripsi halaman. Peringatan di layar pembayaran dan isi ulang tetap diperlukan selama Sandbox.</p>
 <details open><summary>Verifikasi manual sebelum mengajukan</summary><ol>
 <li>Buka domain resmi tanpa login di HP dan komputer. Periksa HTTPS, logo, nama usaha, email, dan tampilan saat tautan dibagikan.</li>
 <li>Pastikan deskripsi layanan jelas dan paket dapat dipesan. Cocokkan harga dalam rupiah dari pilihan paket hingga pembayaran.</li>
 <li>Hubungi email atau WhatsApp bisnis. Pastikan pesan diterima.</li>
 <li>Tinjau syarat, privasi, prosedur pengaduan serta ketentuan dan waktu pengembalian dana.</li>
 <li>Uji masuk dengan Google, checkout di CV Pro tanpa pengalihan ke toko lain, isi ulang, status transaksi, saldo dan unduhan PDF. Gunakan data fiktif dan simulator selama Sandbox.</li>
 </ol></details>
 <details><summary>Setelah aktivasi Midtrans · 030C</summary><p>Verifikasi konfigurasi produksi, notifikasi pembayaran, pemisahan laporan Sandbox dan transaksi nyata, serta seluruh label QRIS. Uji transaksi produksi secara terkendali setelah integrasi siap.</p></details>
 <p>Hasil ini membantu pemeriksaan internal. Persetujuan aktivasi ditentukan oleh Midtrans.</p></section><h3>Informasi sistem</h3>`
}
function draw(){
 const el=$('#records');if(!el)return
 let html='',table=false;rows=[]
 if(tab===7){html=stats();table=true}
 if(tab===0){html='<div id="overviewF2"></div><details><summary>Statistik tambahan</summary>' +'<h3>Seluruh periode · Versi CV tersimpan per template</h3>'+data.templatesUsed.map(t=>list(safe(titles[t.template_no-1]),t.versions)).join('')+'<h3>Seluruh periode · Aktivitas AI</h3>'+data.usage.map(u=>list(safe(u.action)+' · '+safe(u.state),u.calls+' permintaan')).join('')+'</details>'}
 if(tab===1){table=true;rows=data.users.map(u=>({email:u.email,uid:u.owner_id,kredit:u.balance,status:settings('account',u.owner_id).blocked?'Diblokir':u.review_required?'Tinjau':'Aktif',paket:data.orders.filter(o=>o.owner_id===u.owner_id&&o.status==='ready'&&o.package_code!=='ai50-v1'&&Date.parse(o.expires_at)>Date.now()).map(o=>plans[codes.indexOf(o.package_code)]).join(' · ')||'Tidak ada paket aktif di daftar',terdaftar:date(u.created_at)}))}
 if(tab===2){html=opbtn('Perbarui transaksi','load()')+'<details id="hooks27"><summary>Sinkronisasi Midtrans · 50 terbaru</summary><p>Webhook terverifikasi, pemeriksaan terjadwal dan cek status pesanan. Cek saat masih menunggu tidak dicatat. Muat ulang hanya membaca log.</p><button type="button">Muat ulang</button><div aria-live="polite"></div></details>';table=true;rows=data.orders.map(o=>({pesanan:o.id,email:data.users.find(u=>u.owner_id===o.owner_id)?.email||'',berlaku:o.expires_at,status:o.status,rupiah:o.amount,paket:o.package_code,pengguna:o.owner_id,dibuat:date(o.created_at),lunas:date(o.paid_at),berakhir:date(o.expires_at),voucher:o.voucher}))}
 if(tab===3)html=`<style>.ops form[data-op=package]{display:block;min-width:0}.edit6{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:14px;margin:14px 0}.ops .edit6 input:not([type=checkbox]){width:100%;min-width:0}.ops form[data-op=package] textarea{min-height:80px;width:100%;resize:vertical}.view6{padding:14px;background:#eff4ff;border-radius:12px;margin:12px 0;white-space:pre-wrap;overflow-wrap:anywhere;color:#163fa4}</style><div id="margin27"></div><p>Ubah keterangan yang dibaca pelanggan. Kosongkan untuk memakai teks bawaan. Harga dan kredit mengikuti kolom masing-masing.</p>`+
 data.packages.filter(p=>[...codes,'ai50-v1'].includes(p.code)).sort((a,b)=>[...codes,'ai50-v1'].indexOf(a.code)-[...codes,'ai50-v1'].indexOf(b.code)).map(p=>{
 const free=p.code==='free-v1',top=p.code==='ai50-v1'
 return form('package',p.code,'<b>'+safe(top?'Isi ulang AI':p.title)+'</b><div class="edit6">'+(free?'':field('price','Harga Rp',p.price,'number'))+field('credits',free?'Kredit sambutan':'Kredit AI',free?p.welcome6:p.credits,'number')+(free?'':field('days',top?'Masa kredit (hari)':'Hari akses',p.access_days,'number')+field('enabled','Aktif',p.enabled,'check'))+'</div><label>Keterangan paket<textarea name="description6" maxlength="500" placeholder="Tulis manfaat paket untuk pelanggan">'+safe(p.description6||'')+'</textarea></label><small>Pratinjau keterangan</small><div class="view6"></div>')
 }).join('')
 if(tab===4)html=data.templates.sort((a,b)=>a.id-b.id).map(t=>t.id===1?'<p>01 · ATS Klasik · Gratis</p>':form('template',t.id,'<b>'+t.id+' · '+safe(t.title)+' · '+(ats21(t.id-1)?'ATS':'Kreatif')+' · Premium</b>'+field('enabled','Aktif',t.enabled,'check')+'<label>Rekomendasi<select name="audience">'+Object.entries({fresh:'Lulusan baru',experienced:'Berpengalaman',switch:'Alih karier',all:'Semua','fresh,experienced':'Lulusan baru dan berpengalaman','fresh,switch':'Lulusan baru dan alih karier','experienced,switch':'Berpengalaman dan alih karier','fresh,experienced,switch':'Ketiga level',...(['fresh','experienced','switch','all','fresh,experienced','fresh,switch','experienced,switch','fresh,experienced,switch'].includes(t.audience.join(','))?{}:{[t.audience.join(',')]:t.audience.join(' + ')})}).map(([v,k])=>'<option value="'+safe(v)+'" '+(v===t.audience.join(',')?'selected':'')+'>'+safe(k)+'</option>').join('')+'</select></label>')).join('')
 if(tab===5){html=panelF4();table=true;rows=(data.report?.history||[]).map(x=>({waktu:date(x.started),status:x.status,penyedia:x.provider,model:x.model,fitur:x.feature,paket:x.tier,ms:x.ms,masuk:x.input_tokens,keluar:x.output_tokens,estimasi_Rp:x.estimate_idr??'Tidak diketahui'}))}
 if(tab===6){html='<p>Potongan tetap dalam rupiah. Kuota terpakai saat pesanan dibuat, termasuk pesanan tertunda. Isi kuota 0 untuk menutup promo. Minimum akhir Rp1.000.</p>'+form('promo','',field('code','Kode baru atau yang akan diubah')+field('discount','Diskon Rp','','number')+field('quota','Kuota total','','number')+field('until','Berlaku sampai (WIB)','','date'));rows=data.settings.filter(x=>x.kind==='promo').map(x=>({kode:x.k,...x.v}));table=true}
function siteF5(){
 const s=data.site||{},extra=[],parts={}
 for(const line of (s.kontak||'').split('\n')){
  const m=line.match(/^(WhatsApp|Email|Jam layanan|Pengelola|Alamat bisnis): (.+)$/)
  if(m&&!parts[m[1]]&&(['Jam layanan','Pengelola','Alamat bisnis'].includes(m[1])||(m[1]==='WhatsApp'?/^(?:0|\+?62)8\d{8,11}$/:/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i).test(m[2])))parts[m[1]]=m[2]
  else extra.push(line)
 }
 return form('site','main',`<style>#siteF5{display:grid;gap:16px;min-width:0}#siteF5 article,#siteF5 details{padding:18px;border:1px solid #d8e3ff;border-radius:16px;min-width:0}#siteF5 h4{margin:0 0 12px}#siteF5 summary{cursor:pointer;font-weight:bold;color:#153db4}#siteF5 p{font-size:14px}#siteF5 label{display:block;margin-top:12px;min-width:0}#siteF5 input,#siteF5 textarea{width:100%}#siteF5 .pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px}#previewF5{background:#f1f5ff;overflow-wrap:anywhere}#previewF5 img{width:38px;height:38px;object-fit:contain;vertical-align:middle;margin-right:10px}#previewF5 a{display:inline-block;padding:8px 12px;margin:4px;background:white;border-radius:10px;color:#1641bd}</style>
 <div id="siteF5"><article><h4>Identitas website</h4><div class="pair">${field('name','Nama yang tampil di website',s.name||'')}${field('logo','Tautan logo (HTTPS)',s.logo||'')}</div><p>Kosongkan untuk memakai nama atau logo bawaan.</p></article>
 <article><h4>Informasi bisnis dan layanan pelanggan</h4><p>Informasi ini tampil di Hubungi Kami. Gunakan kontak dan alamat yang boleh dilihat publik.</p>
 ${field('owner7','Nama pengelola atau badan usaha',parts.Pengelola)}${field('address7','Alamat bisnis publik (opsional)',parts['Alamat bisnis'])}<div class="pair">${field('wa5','WhatsApp',parts.WhatsApp)}${field('email5','Email layanan',parts.Email,'email')}</div>
 ${field('hours5','Jam layanan',parts['Jam layanan'])}
 ${field('kontak','Informasi tambahan dan kontak lama',extra.join('\n'),'area')}
 <p>Jika nomor atau email sudah tercantum di informasi tambahan, pindahkan ke kolom di atas agar tidak tampil dua kali.</p></article>
 <article id="previewF5"><h4>Pratinjau kontak pelanggan</h4><div id="contactF5"></div></article>
 <details><summary>Syarat dan pengembalian dana</summary><p>Biarkan kosong untuk memakai teks bawaan.</p>${field('syarat','Syarat dan ketentuan',s.syarat||'','area')}${field('refund','Kebijakan pengembalian dana',s.refund||'','area')}</details></div>`)
}
function bindSiteF5(el){
 const f=el.querySelector('[data-op="site"]'),c=f.elements
 for(const x of f.querySelectorAll('input,textarea'))x.maxLength=3000
 c.wa5.placeholder='081234567890'
 c.hours5.placeholder='Senin–Jumat, 09.00–17.00 WIB'
 c.logo.placeholder='https://…'
 extend5(f,data.site||{})
 const preview=f.querySelector('#contactF5')
 let timer
 function refresh(){
  const wa=c.wa5.value.trim().replace(/[ .-]/g,''),mail=c.email5.value.trim(),url=c.logo.value.trim()
  let validURL=!url
  try{const u=new URL(url);validURL=/^https:\/\//.test(url)&&!u.username&&!u.password}catch{}
  c.logo.setCustomValidity(validURL?'':'Gunakan tautan HTTPS yang valid.')
  c.wa5.setCustomValidity(!wa&&!c.wa5.value.trim()||/^(?:0|\+?62)8\d{8,11}$/.test(wa)?'':'Gunakan nomor WhatsApp Indonesia, misalnya 081234567890.')
  c.email5.setCustomValidity(!mail||/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(mail)?'':'Periksa alamat email.')
  const raw=[c.owner7.value.trim()&&'Pengelola: '+c.owner7.value.trim(),c.address7.value.trim()&&'Alamat bisnis: '+c.address7.value.trim(),wa&&'WhatsApp: '+wa,mail&&'Email: '+mail,c.hours5.value.trim()&&'Jam layanan: '+c.hours5.value.trim(),c.kontak.value].filter(Boolean).join('\n')
  c.kontak.setCustomValidity(raw.length>3000?'Singkat kontak hingga total maksimal 3.000 karakter.':'')
  f.contactText=raw
  preview.innerHTML='<b>'+safe(c.namedItem('name').value.trim()||'CV Pro')+'</b><p style="white-space:pre-wrap">'+safe(raw||originalPolicy.kontak)+'</p>'+contactLinksF5(raw)
  clearTimeout(timer)
  if(url&&validURL)timer=setTimeout(()=>{
   const img=new Image()
   img.referrerPolicy='no-referrer'
   img.alt='Logo'
   img.onerror=()=>img.replaceWith('Logo gagal dimuat · ')
   preview.prepend(img);img.src=url
  },500)
 }
 f.oninput=refresh
 f.addEventListener('submit',refresh,true)
 refresh()
}
 if(tab===8)html=siteF5()
 if(tab===9){table=true;rows=data.events.map(x=>({waktu:date(x.ts),admin:x.actor,aksi:x.kind,target:x.k,rincian:JSON.stringify(x.details)}))}
 if(tab===10)html=readiness7()+list('Cloudflare Worker','Merespons')+list('Supabase','Data terbaca')+list('Kunci AI',safe(data.configured?.join(', ')||'Belum diatur'))+list('Versi website','029G7e')+list('Versi Worker',safe(data.build||'Belum diketahui'))+list('Mode pembayaran',data.payment?.mode==='sandbox'?'Sandbox':data.payment?.mode==='locked'?'Terkunci':'Belum terverifikasi')+list('QRIS simulasi',data.payment?.enabled===true&&canPay7()?'Terkonfigurasi':'Tidak tersedia')+list('Pembayaran nyata','Nonaktif')+'<small>Koneksi Midtrans dan notifikasi transaksi perlu diuji terpisah.</small>'+opbtn('Perbarui','load()')
 const states=[...new Set(rows.map(x=>x.status).filter(Boolean))]
 el.innerHTML='<div class="ops"><aside>'+menus.map((s,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="Ops.go('+i+')">'+s+'</button>').join('')+'</aside><section>'+(tab===8?'<h3>Pengaturan website</h3>':tab===5?'<h3>Manajemen AI</h3>':tab===0||tab===10?'':'<h3>'+menus[tab]+'</h3><p>'+(data.payment?.mode==='sandbox'?'Sandbox':data.payment?.mode==='locked'?'Pembayaran terkunci':'Mode belum terverifikasi')+' · WIB · Maks. 1.000 akun dan pesanan terbaru, 500 aktivitas admin. Laporan berdasarkan tanggal pesanan.</p>')+html+(table?'<div class="opsTools"><input aria-label="Cari" value="'+safe(query)+'" placeholder="'+(tab===2?'Nomor pesanan, email atau paket':'Cari…')+'" oninput="Ops.search(this.value)">'+(states.length?'<select aria-label="Status" onchange="Ops.filter(this.value)"><option value="">Semua status</option>'+states.map(x=>'<option value="'+safe(x)+'" '+(filter===x?'selected':'')+'>'+safe(tab===2?statusF[x]||x:x)+'</option>').join('')+'</select>':'')+opbtn('Ekspor CSV','csv()')+'</div><div id="opsTable"></div>':'')+'<div id="opsEdit"></div></section></div>'
 if(tab===8)bindSiteF5(el)
 if(tab===7)bind28(el)
 if(tab===0) overviewF2(el.querySelector('#overviewF2'),data)
 if(tab===3)for(const f of el.querySelectorAll('form[data-op=package]')){
 const c=f.elements
 for(const [k,min,max] of [['credits',1,10000],['days',1,365],['price',1000,10000000]])if(c[k])Object.assign(c[k],{required:true,min,max})
 f.oninput=()=>{const i=codes.indexOf(f.dataset.id)
 f.querySelector('.view6').textContent=(c.description6.value.trim()||default6(i))+'\n'+(c.price?'Rp'+Number(c.price.value).toLocaleString('id-ID')+' · ':'Gratis · ')+c.credits.value+' kredit AI · '+(c.days?.value||7)+' hari'}
 f.oninput()
 }
 if(tab===3)margin27(el.querySelector('#margin27'),data.packages)
 if(tab===5&&aiForm()){
  sequences()
  aiForm().addEventListener('change',event=>{if(event.target.name.startsWith('enabled'))sequences()})
 }
 if(tab===2)history27(el.querySelector("#hooks27"))
 if(table)showTable()
 if(tab===5)monitoringF4(el)
}
const statusF={pending:'Menunggu pembayaran',paid:'Lunas · diproses',ready:'Siap',expired:'Pembayaran kedaluwarsa',refunded:'Dana dikembalikan'}
function orderCards(){
 const out=$('#opsTable')
 const sum=filtered.reduce((n,x)=>n+(['paid','ready'].includes(x.status)?Number(x.rupiah):0),0)
 const cards=filtered.slice(page*10,page*10+10).map(x=>{
  const expired=x.status==='ready'&&x.paket!=='ai50-v1'&&Date.parse(x.berlaku)<Date.now()
  const label=expired?'Akses berakhir':statusF[x.status]||x.status
  const plan=x.paket==='ai50-v1'?'Isi ulang kredit AI':plans[codes.indexOf(x.paket)]||x.paket
  return '<article class="orderF"><header><strong>'+safe(plan)+' · '+money(x.rupiah)+'</strong><span data-state="'+safe(x.status)+'">'+safe(label)+'</span></header><p>'+safe(x.email||x.pengguna)+'</p><small>CV2-'+safe(x.pesanan)+'</small><details><summary>Detail dan sinkronisasi</summary><p>Dibuat · '+safe(x.dibuat)+'<br>Lunas · '+safe(x.lunas)+(x.paket==='ai50-v1'?'':'<br>Batas akses · '+safe(x.berakhir))+(x.voucher?'<br>'+ (x.voucher.startsWith('UP:')?'Upgrade paket':'Voucher · '+safe(x.voucher)):'')+'</p><b>Sinkronisasi Midtrans</b><div aria-live="polite"></div></details></article>'
 }).join('')
 out.innerHTML='<p role="status">'+filtered.length+' pesanan · Nilai lunas '+money(sum)+'</p>'+(cards||'<p>Tidak ada pesanan yang sesuai.</p>')+(filtered.length>10?opbtn('←','page(-1)')+' '+(page+1)+' / '+Math.ceil(filtered.length/10)+' '+opbtn('→','page(1)'):'')
 out.querySelectorAll('details').forEach((el,i)=>{
  const ref=filtered[page*10+i].pesanan
  el.ontoggle=async()=>{
   if(!el.open)return
   const log=el.querySelector('div')
   log.textContent='Memuat…'
   try{
    const result=await api('/hook-history')
    const hits=result.rows.filter(r=>r.ref===ref)
    log.innerHTML=hits.map(r=>'<p>'+safe(date(r.created))+' WIB · '+safe(r.stage)+' · HTTP '+safe(r.http)+'</p>').join('')||'Pesanan ini tidak ditemukan dalam 50 catatan terbaru. Status pembayaran mengacu pada data pesanan.'
   }catch{log.textContent='Log belum tersedia. Tutup lalu buka detail untuk mencoba lagi.'}
  }
 })
}
function showTable(){
 const term=tab===2?query.trim().replace(/^cv2-/,''):query
 filtered=rows.filter(r=>(!filter||r.status===filter)&&Object.values(r).concat(tab===2?[plans[codes.indexOf(r.paket)],statusF[r.status],r.paket==='ai50-v1'?'isi ulang':'']:[]).join(' ').toLowerCase().includes(term))
 if(tab===1)return customers()
 if(tab===2){page=Math.min(page,Math.max(0,Math.ceil(filtered.length/10)-1));return orderCards()}
 $('#opsTable').innerHTML=filtered.length?'<div style="overflow:auto"><table><thead><tr>'+(tab===1?'<th>Aksi</th>':'')+Object.keys(rows[0]).map(k=>'<th>'+safe(k)+'</th>').join('')+'</tr></thead><tbody>'+filtered.slice(page*10,page*10+10).map((r,i)=>'<tr>'+(tab===1?'<td>'+opbtn('Kelola','edit('+(page*10+i)+')')+'</td>':'')+Object.values(r).map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+opbtn('←','page(-1)')+' '+(page+1)+' / '+Math.ceil(filtered.length/10)+' '+opbtn('→','page(1)'):'<p>Belum ada data yang sesuai.</p>'
}
function customers(){
 $('#opsEdit').replaceChildren()
 page=Math.max(0,Math.min(page,Math.ceil(filtered.length/10)-1))
 $('#opsTable').innerHTML='<p>'+filtered.length+' pelanggan · Paket berdasarkan pesanan yang dimuat. Buka detail untuk data terbaru.</p>'+filtered.slice(page*10,page*10+10).map((r,i)=>'<article class="orderF"><header><strong>'+safe(r.email||r.uid)+'</strong><span>'+safe(r.status)+'</span></header><p>'+safe(r.kredit)+' kredit AI · Terdaftar '+safe(r.terdaftar)+'</p><p>'+safe(r.paket)+'</p>'+opbtn('Kelola pelanggan','edit('+(page*10+i)+')')+'</article>').join('')+(filtered.length>10?opbtn('←','page(-1)')+' '+(page+1)+' / '+Math.ceil(filtered.length/10)+' '+opbtn('→','page(1)'):'')
}
async function edit(i){
 const r=filtered[i],root=$('#opsEdit'),e=document.createElement('div')
 root.replaceChildren(e)
 e.textContent='Memuat paket pelanggan…'
 e.scrollIntoView({block:'start'})
 try{
  const info=await api('/manage',{op:'customerF3',d:{id:r.uid}})
  if(!e.isConnected)return
  const reason='<label>Alasan tindakan<input name="reason" required minlength="3" maxlength="240" placeholder="Nomor tiket atau alasan"></label>'
  const title=safe(r.email||r.uid)
  const parts=info.passes.map((p,j)=>{
   const locked=r.uid===data.admin||r.status==='Tinjau'
   const tools=locked?'':'<details><summary>Perpanjang akses</summary><form data-action="extend" data-index="'+j+'"><p>Sisa kredit paket ikut diperpanjang. Jumlah kredit tetap.</p><label>Tambahan hari<input type=number name=days min=1 max=30 required value=1></label>'+reason+'<button>Tinjau perpanjangan</button></form></details>'+
   (p.lockedName?'<details><summary>Koreksi nama CV</summary><form data-action="correct" data-index="'+j+'"><p>Koreksi mandiri pelanggan · '+(p.used?'Sudah digunakan':'Masih tersedia')+'</p><p>Koreksi admin tidak mengubah hak pelanggan. PDF lama tetap sama.</p><label>Nama yang benar<input name=name required minlength=2 maxlength=120 value="'+safe(p.lockedName)+'"></label>'+reason+'<button>Tinjau koreksi</button></form></details>':'')
   return '<article class="orderF"><header><strong>'+safe(p.title||'CV tanpa nama')+'</strong><span>'+safe(plans[codes.indexOf(p.code)])+'</span></header><p>Aktif hingga '+date(p.expires)+' WIB</p>'+(Number.isSafeInteger(p.remaining29)?'<p>Sisa kredit paket · '+p.remaining29+'</p>':'')+'<small>CV2-'+safe(p.id)+'</small>'+tools+'</article>'
  })
  e.innerHTML='<h3>'+title+'</h3><p>Saldo akun · '+safe(info.balance)+' kredit AI</p><h4>Paket aktif ('+parts.length+')</h4>'+(parts.join('')||'<p>Tidak ada paket aktif.</p>')+
   '<details><summary>Sesuaikan kredit akun</summary>'+form('credit',r.uid,field('delta','Perubahan kredit (+ atau −)','','number')+reason)+'</details>'+
   (r.uid===data.admin?'':'<details><summary>Akses akun</summary>'+form('account',r.uid,field('blocked','Blokir akses API CV Pro',r.status==='Diblokir','check'))+'</details>')+
   '<h4>Pesanan terbaru</h4>'+data.orders.filter(o=>o.owner_id===r.uid).slice(0,10).map(o=>'<p>'+safe(o.package_code)+' · '+safe(statusF[o.status]||o.status)+' · '+money(o.amount)+'<br>CV2-'+safe(o.id)+'</p>').join('')+'<button id="closeF3">Tutup detail</button>'
  e.querySelector('#closeF3').onclick=()=>{e.remove();$('#opsTable').scrollIntoView()}
  e.querySelectorAll('form[data-action]').forEach(f=>f.onsubmit=async event=>{
   event.preventDefault()
   const p=info.passes[f.dataset.index],action=f.dataset.action,fields=new FormData(f),name=String(fields.get('name')||'').trim(),days=Number(fields.get('days')),reason=fields.get('reason').trim()
   if(reason.length<3||action==='correct'&&(!name||name===p.lockedName))return noticeC5('Periksa perubahan dan alasan.')
   const text=action==='extend'?'Perpanjang '+days+' hari hingga '+date(Date.parse(p.expires)+days*86400000)+' WIB?':'Ubah nama menjadi '+name+'? Hak koreksi mandiri pelanggan tetap sama.'
   const button=f.querySelector('button')
   if(button.disabled)return
   button.disabled=true
   if(!await confirmC5([r.email,p.title,'CV2-'+p.id,text,reason].join('\n'),'Simpan','Konfirmasi perubahan')||!e.isConnected){button.disabled=false;return}
   try{
    await api('/manage',{op:'supportF3',d:{id:r.uid,order:p.id,expected:p.expires,old:p.lockedName,action,days,name,reason}})
    if(e.isConnected)await edit(i)
    noticeC5('Perubahan tersimpan. Perbarui daftar untuk melihat aktivitas terbaru.')
   }catch{button.disabled=false;noticeC5('Perubahan belum terkonfirmasi. Periksa kembali detail pelanggan dan riwayat aktivitas sebelum mencoba lagi.')}
  })
 }catch{e.textContent='Detail belum tersedia. Periksa akses dan versi layanan.'}
}
async function save(f){
 const op=f.dataset.op,d=Object.fromEntries(new FormData(f));d.id=f.dataset.id
 for(const x of f.querySelectorAll('[type=checkbox]'))d[x.name]=x.checked
 if(op==='ai'){for(const k of Object.keys(d))delete d[k];Object.assign(d,readRouting(f))}
 if(op==='promo'){d.id=d.code.trim().toUpperCase();delete d.code}
 if(op==='credit'){
 if(!Number.isInteger(+d.delta)||!+d.delta||Math.abs(+d.delta)>10000||d.reason.trim().length<3)return noticeC5('Periksa jumlah kredit dan alasan.')
 d.ref=crypto.randomUUID()
 if(!await confirmC5((data.users.find(u=>u.owner_id===d.id)?.email||d.id)+' · '+d.delta+' kredit AI · '+d.reason,'Simpan','Ubah saldo akun?'))return
 }
 if(op==='site'&&!confirm(d.maintenance==='1'&&data.site?.maintenance!=='1'?'Aktifkan mode pemeliharaan? Layanan pelanggan akan dibatasi sampai Anda menonaktifkannya.':'Publikasikan pengaturan website?'))return
 if(op!=='site'&&op!=='credit'&&!confirm(op==='ai'?'Simpan pengaturan? Model aktif yang berubah akan diuji menggunakan kuota penyedia.':'Simpan perubahan '+d.id+'?'))return
 f.querySelector('button:last-child:not([type])').disabled=true
 try{
 if(op==='ai'){
  for(const [i,m] of d.routing.models.entries()){
   const prior=data.routing.models[i]
   if(m.enabled&&(!prior.enabled||prior.model!==m.model)){
    const res=await api('/manage',{op:'test',d:{index:i,routing:d.routing}})
    if(!res.ok){alert('Model '+m.model+' gagal. '+reason(res.status)+'. Pengaturan lama tetap dipakai.');f.lastElementChild.disabled=false;return}
   }
  }
 }
 if(op==='site'){delete d.id;for(const k in d)if(typeof d[k]==='string')d[k]=d[k].trim();delete d.wa5;delete d.email5;delete d.hours5;delete d.owner7;delete d.address7;d.kontak=f.contactText;d.logo=d.logo.trim();d.name=d.name.trim()}
 await api('/manage',{op,d});query=filter='';page=0;await load();alert('Tersimpan. Muat ulang situs untuk menerapkan semua perubahan.')}catch(e){alert(op==='site'?'Website gagal disimpan ('+e.message+'). '+(e.message==='422'?'Maksimal 3.000 karakter per kolom.':'Periksa sesi admin dan koneksi.'):'Gagal menyimpan. Periksa isian dan riwayat sebelum mencoba lagi.');f.querySelector('button:last-child:not([type])').disabled=false}
}
function csv(){
 const exported=tab===2?filtered.map(({email,berlaku,...rest})=>rest):filtered
 if(!filtered.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[Object.keys(exported[0]),...exported.map(Object.values)].map(r=>r.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download=menus[tab]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
return {tryModel,pickModel,key,put,remove,find,catalog,move,load,save,edit,csv,go(i){tab=i;query=filter='';page=0;draw()},page(i){page=Math.max(0,Math.min(page+i,Math.ceil(filtered.length/10)-1));showTable()},search(s){query=s.toLowerCase();page=0;showTable()},filter(s){filter=s;page=0;showTable()},period(i){period=i;draw()} }
})()

function estimate27(p,rate,fixed,unit,ops,discount){
 const net=Math.max(0,p.price-discount)
 const base=ops+(net?fixed+net*rate/100:0)
 const credits=p.code==='free-v1'?credit[0]:p.credits
 return [25,50,75,100].map(use=>{
  const ai=unit*credits*use/100
  const profit=net-base-ai
  return {use,ai,profit,margin:net?profit/net*100:null,net}
 })
}
function margin27(root,packages){
 const list=packages.filter(p=>p.code==='ai50-v1'||codes.includes(p.code)).sort((a,b)=>a.price-b.price)
 const rp=n=>Math.round(n).toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})
 root.innerHTML='<details style="background:#f3f7ff;padding:16px;border-radius:14px;margin:16px 0"><summary style="cursor:pointer;color:#153db3;font-weight:bold">Simulasi margin per transaksi</summary><p>Gunakan biaya aktual Anda. Simulasi ini tidak mengubah harga jual. Isikan 0 bila biaya tidak berlaku.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px">'+
 ['Biaya pembayaran (%)','Biaya tetap pembayaran (Rp)','Biaya AI per kredit (Rp)','Biaya operasional (Rp)','Potongan harga (Rp)'].map((s,i)=>'<label>'+s+'<input type="number" inputmode="decimal" min="0" max="'+(i?1e9:100)+'" step="any" required '+(i===4?'value="0"':'placeholder="Masukkan biaya"')+'></label>').join('')+
 '</div><p>Diskon diterapkan pada tiap paket berbayar untuk simulasi saja. Isi ulang dan Gratis tidak mendapat diskon. Gratis memakai '+credit[0]+' kredit sambutan per akun. Biaya pembayaran berlaku jika ada tagihan.</p><div aria-live="polite"></div></details>'
 const output=root.querySelector('[aria-live]')
 function update(){
  const inputs=[...root.querySelectorAll('input')]
  if(inputs.some(e=>!e.validity.valid)){output.textContent='Lengkapi biaya dengan angka positif atau nol. Persentase maksimal 100%.';return}
  const [rate,fixed,unit,ops,discount]=inputs.map(e=>e.valueAsNumber)
  output.replaceChildren()
  for(const p of list){
   const topup=p.code==='ai50-v1',free=p.code==='free-v1'
   const results=estimate27(p,rate,fixed,unit,ops,topup?0:discount)
   const card=document.createElement('article')
   card.style='background:white;margin:12px 0;padding:12px;border-radius:10px'
   const title=document.createElement('strong')
   title.textContent=p.title+' · '+rp(results[0].net)+' · '+(free?credit[0]:p.credits)+' kredit'+(p.enabled===false?' · Nonaktif':'')
   card.append(title)
   const grid=document.createElement('div')
   grid.style='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:10px;margin-top:10px;overflow-wrap:anywhere'
   grid.innerHTML=results.map(v=>'<div><small>Terpakai '+v.use+'%</small><br><b style="color:'+(v.profit<0?'#a22b22':'#076556')+'">'+rp(v.profit)+'</b><br><small>'+(v.margin===null?'Tanpa pendapatan':'Margin '+v.margin.toLocaleString('id-ID',{maximumFractionDigits:1})+'%')+'</small></div>').join('')
   card.append(grid);output.append(card)
  }
 }
 root.addEventListener('input',update);update()
}

function history27(panel){
 const button=panel.querySelector('button'),out=panel.querySelector('div')
 const labels={order:'Pencarian pesanan','status-api':'Pemeriksaan ke Midtrans',verify:'Validasi transaksi',payment:'Pencatatan pembayaran',document:'Penyiapan dokumen',ready:'Siap',pending:'Menunggu pembayaran',paid:'Dibayar',expired:'Kedaluwarsa',refund:'Pengembalian dana'}
 async function refresh(){
  if(button.disabled)return
  button.disabled=true
  out.textContent='Memuat riwayat…'
  try{
   const {rows}=await api('/hook-history')
   out.replaceChildren()
   if(!rows.length)out.textContent='Belum ada hasil sinkronisasi tercatat.'
   for(const r of rows){
    const item=document.createElement('p')
    item.style='overflow-wrap:anywhere;border-bottom:1px solid #dde5f4;padding-bottom:10px'
    const status=document.createElement('strong')
    status.style.color=r.http===200?'#08634e':'#a32b22'
    const [source,key]=r.stage.includes('/')?r.stage.split('/'):['hook',r.stage]
    status.textContent=(source==='cron'?'Terjadwal':source==='status'?'Cek status':'Webhook')+' · HTTP '+r.http+' · '+(Object.hasOwn(labels,key)?labels[key]:key)
    item.append(status,document.createElement('br'),new Date(r.created).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB',document.createElement('br'),'CV2-'+r.ref)
    out.append(item)
   }
  }catch{out.textContent='Riwayat tidak tersedia. Periksa akses admin, migrasi 027C dan versi Worker.'}
  finally{button.disabled=false}
 }
 panel.ontoggle=()=>{if(panel.open)refresh()}
 button.onclick=refresh
}

function overviewF2(host,data){
const root=host.attachShadow({mode:"open"});root.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;margin:0;background:#f4f7fe;color:#101d49;font:15px/1.5 system-ui}main,nav{width:100%;margin:auto}header,article{background:white;border:1px solid #dfe6f5}nav,.row,summary{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}nav{padding:17px 0}nav b{font-size:22px;letter-spacing:-1px}i{background:#112661;color:white;border-radius:10px;padding:7px 10px;font:700 16px system-ui}a{color:#234ac5;text-decoration:none;font-weight:600}nav span{background:#fff1ca;color:#815006;border-radius:20px;padding:6px 12px;font-size:13px}h1,h2,p{margin:0}h1{font-size:clamp(25px,4vw,34px);letter-spacing:-1.2px}h2{font-size:18px;letter-spacing:-.4px}small,p{color:#566683;font-size:13px}button,select,input{font:600 14px system-ui;padding:10px 13px;border:1px solid #d5dff4;border-radius:10px;background:white;color:#2444a1;max-width:100%;min-height:43px}button,summary,select{cursor:pointer}button:hover{border-color:#264dea}button.on,#csv{background:#1945d5;color:white;border-color:#1945d5}main{padding:8px 0}#filters{display:flex;gap:6px;flex-wrap:wrap;margin:20px 0 10px}article{border-radius:18px;padding:21px;min-width:0;box-shadow:0 4px 12px #173a8804}section,#kpi{display:grid;gap:16px;margin-top:18px;grid-template-columns:1.6fr 1fr}#kpi{grid-template-columns:repeat(4,1fr)}#kpi strong{display:block;font-size:clamp(20px,2.2vw,29px);letter-spacing:-1px;margin:6px 0}#kpi article:first-child{background:linear-gradient(120deg,#102ea2,#265cf0);color:white}em{font:600 13px system-ui;color:#007254;background:#dcf8ed;border-radius:7px;padding:3px 7px}em.down{color:#ad3333;background:#fff0ee}#plot{height:225px;display:flex;align-items:end;gap:3px;background:repeating-linear-gradient(to top,#dee6f7 0 1px,transparent 1px 25%);margin-top:15px}#plot button{height:100%;padding:0;min-width:0;flex:1;border:0;background:none;display:flex;align-items:end;justify-content:center}#plot span{width:100%;max-width:60px;background:linear-gradient(#3363f5,#a2c4ff);border-radius:5px 5px 0 0}#plot button:is(:hover,:focus) span,#plot .pick span{background:#133bbb}#tip{display:block;margin-top:15px;color:#2046be}.line{padding:10px 0;border-bottom:1px solid #edf0f8}.track{height:7px;background:#eef2fb;border-radius:6px;margin:6px 0}.track div{background:#365ded;height:100%;border-radius:6px}.total{background:#eaf0ff;padding:14px;border-radius:12px;margin:12px 0;color:#133da9}details{margin-top:12px}summary{color:#2147bd;font-weight:600;padding:9px 0}summary:after{content:'＋'}details[open]>summary:after{content:'−'}input[type=number]{width:145px}html{scroll-behavior:smooth}#custom{padding:10px 0}#custom input{margin:4px}#notice{margin-top:16px}#notice summary{justify-content:start}#notice p{padding-left:12px}#costs label{margin:6px 0}#plot+div{margin-top:6px}article>p{margin:8px 0}#sales .line:first-child .track div{background:#009e85}
@media(max-width:1170px){#kpi{grid-template-columns:1fr 1fr}section{grid-template-columns:1fr}nav .row{display:none}}@media(max-width:680px){:host{display:block;font-size:14px}article{padding:14px}#kpi,section{gap:9px}#kpi article{padding:12px;font-size:13px}#kpi strong{font-size:clamp(16px,4.8vw,22px)}button,select{font-size:13px;padding:9px}#plot{gap:1px;height:170px}#filters{gap:4px}#kpi em{font-size:12px}#costs input{width:115px}nav span{font-size:12px}}
</style><main><div class=row><h1>Ikhtisar bisnis</h1><button id=csv>↓ Ekspor CSV</button></div>
<p>Sandbox · WIB · Berdasarkan tanggal pembayaran. Pengembalian dana dan transaksi gratis dikecualikan. Maksimal 1.000 pesanan, 1.000 akun dan 200 panggilan AI terbaru.</p><p id=limit></p><div id=filters></div><form hidden id=custom><label>Dari <input required type=date id=start></label><label>Sampai <input required type=date id=end></label><button>Terapkan</button></form>
<p id=range></p><div id=kpi></div>
<section><article><div class=row><h2>Tren bisnis</h2><div><select id=metric aria-label=Indikator><option>Pendapatan</option><option>Transaksi</option><option>Pendaftaran</option><option>Panggilan AI</option></select> <select id=unit aria-label=Interval><option>Harian</option><option>Mingguan</option><option>Bulanan</option></select></div></div><b id=tip aria-live=polite></b><div id=plot></div><div class=row id=axis></div><div id=avg class="row total"></div></article>
<article><h2>Penjualan paket</h2><p>Diurutkan berdasarkan jumlah terjual</p><div id=sales></div></article></section>
<section id=finance><article><h2>Estimasi laba</h2><p>Biaya manual dalam rupiah. Isian kosong belum diperhitungkan.</p><p id=warning></p><div id=profit></div><details id=edit><summary>Ubah biaya manual</summary><div id=costs></div><button id=reset>Atur ulang</button><p>Perubahan hanya berlaku untuk rentang ini hingga meninggalkan ikhtisar.</p></details><details><summary>Dasar perhitungan</summary><p>Biaya pembayaran awal diasumsikan 0,7% dari nilai lunas. Ganti dengan biaya aktual jika tersedia. Biaya AI dijumlahkan dari riwayat panggilan. Estimasi sebelum pajak hanya memperhitungkan biaya yang terisi.</p></details></article>
<article><h2>Perjalanan pelanggan</h2><p>Akun baru dalam periode ini · Pembelian paket pertama dalam periode yang sama</p><div id=funnel></div><p id=loss></p></article></section>
<article id=notice><div class=row><h2>Perlu perhatian</h2><small>Data terbaru · Semua tanggal</small></div></article>
</main>`

const $=id=>root.getElementById(id),day=86400000,today=Math.floor((Date.now()+7*3600000)/day),iso=d=>new Date(d*day).toISOString().slice(0,10),date=d=>new Date(d*day).toLocaleDateString('id-ID',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}),num=n=>Math.round(n).toLocaleString('id-ID'),rp=n=>'Rp'+num(n),pct=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1})+'%',names=['Express','Basic','Complete','Pejuang Kerja','Isi ulang AI'],manual=['Server dan database','TikTok Ads','Meta Ads','Google Ads','Influencer','Iklan lain','Biaya lain','Pembayaran','Penggunaan AI'],memory={}
let a,b,tot,fees,key,report,partial

const stamp=s=>s?Math.floor((Date.parse(s)+25200000)/day):NaN
const paid=data.orders.filter(x=>['ready','paid'].includes(x.status)&&x.amount>0&&x.paid_at)
const calls=data.report?.history||[]
const packages=['express-v1','basic-v1','complete-v1','pejuang-v1','ai50-v1']
function sum(l,r){
 const within=s=>stamp(s)>=l&&stamp(s)<=r
 const orders=paid.filter(o=>within(o.paid_at)),people=data.users.filter(u=>within(u.created_at))
 const set=new Set(people.map(u=>u.owner_id))
 const checked=new Set(data.orders.filter(o=>o.amount>0&&o.package_code!=='ai50-v1'&&within(o.created_at)&&set.has(o.owner_id)).map(o=>o.owner_id))
 const buyers=new Set(orders.filter(o=>checked.has(o.owner_id)&&within(o.created_at)&&o.package_code!=='ai50-v1').map(o=>o.owner_id))
 const amounts=packages.map(k=>orders.filter(o=>o.package_code===k).reduce((n,o)=>n+Number(o.amount),0))
 const runs=calls.filter(c=>within(c.started))
 return [amounts.reduce((x,y)=>x+y,0),orders.length,people.length,runs.length,new Set(orders.map(o=>o.owner_id)).size,checked.size,buyers.size,0,...packages.map(k=>orders.filter(o=>o.package_code===k).length),...amounts]
}
function line(k,v){return '<div class="row line"><span>'+k+'</span><b>'+v+'</b></div>'}
function bar(v){return '<div class=track><div style="width:'+v+'%"></div></div>'}
function chart(){
 let j=$('metric').selectedIndex,u=$('unit').selectedIndex,groups=[]
 for(let l=a;l<=b;){let r=Math.min(b,u===0?l:u===1?l+6:Date.UTC(new Date(l*day).getUTCFullYear(),new Date(l*day).getUTCMonth()+1,1)/day-1)
 groups.push([date(l)+(r>l?' – '+date(r):''),sum(l,r)[j]]);l=r+1}
 let max=Math.max(1,...groups.map(x=>x[1]))
 $('plot').replaceChildren()
 groups.forEach(([label,n],i)=>{let el=document.createElement('button');el.title=label+' · '+(j?num:rp)(n);el.setAttribute('aria-label',el.title);el.innerHTML='<span style="height:'+Math.max(1,n/max*100)+'%"></span>';el.onfocus=el.onclick=el.onmouseenter=()=>{$('plot').querySelector('.pick')?.classList.remove('pick');el.className='pick';$('tip').textContent=el.title};$('plot').append(el);if(i===groups.length-1)el.onclick()})
 $('axis').innerHTML='<small>'+date(a)+'</small><small>'+date(b)+'</small>'
}
function profit(){
 $('warning').textContent=partial&&!fees.corrected?'Biaya AI belum lengkap. Isi total biaya AI agar laba lebih akurat.':'Estimasi memakai biaya yang tercantum.';let rev=tot[0],cost=[fees[7],fees[8],...fees.slice(0,7)],net=rev-cost.reduce((x,y)=>x+y),ads=fees.slice(1,6).reduce((x,y)=>x+y)
 $('profit').innerHTML=line('Pendapatan',rp(rev))+line('Pembayaran',rp(cost[0]))+line('Penggunaan AI',rp(cost[1]))+line('Iklan',rp(ads))+line('Operasional lain',rp(fees[0]+fees[6]))+'<div class="total row"><b>'+(partial&&!fees.corrected?'Sementara · ':'')+rp(net)+'</b> Margin '+(rev?pct(net/rev*100):'—')+'</div>'
 report=[['Periode WIB',iso(a)+' sampai '+iso(b)],['Pendapatan',rev],['Transaksi',tot[1]],['Pelanggan',tot[4]],['Pendaftaran',tot[2]],['Panggilan AI',tot[3]],...names.map((n,i)=>[n,tot[i+13],tot[i+8]+' terjual']),...['Biaya pembayaran','Biaya AI',...manual].map((n,i)=>[n,cost[i]]),['Estimasi laba',net],['Cakupan', $('limit').textContent+' '+$('warning').textContent],['Akun baru ke checkout',tot[5]],['Akun baru membeli',tot[6]]]
}
function editor(){
 const runs=calls.filter(c=>stamp(c.started)>=a&&stamp(c.started)<=b)
 partial=!data.report||runs.some(c=>c.estimate_idr==null)||calls.length>=200&&stamp(calls.at(-1).started)>=a
 fees=memory[key]??=[0,0,0,0,0,0,0,Math.round(tot[0]*.007),Math.round(runs.reduce((n,c)=>n+Number(c.estimate_idr||0),0))]
 $('costs').innerHTML=manual.map((n,i)=>'<label class=row>'+n+' (Rp)<input type=number min=0 max=999999999999 value="'+fees[i]+'"></label>').join('')
 $('costs').querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{if(el.validity.valid){fees[i]=Number(el.value);if(i===8)fees.corrected=el.value!=='';profit()}})
 profit()
}
function render(l,r,idx){
 a=l;b=r;key=a+'-'+b;tot=sum(a,b);let prev=sum(a-(b-a+1),a-1)
 $('start').value=iso(a);$('end').value=iso(b)
 Array.from($('filters').children).forEach((el,i)=>el.className=i===idx?'on':'')
 $('range').textContent=date(a)+' – '+date(b)+' WIB · Dibandingkan dengan '+date(a-(b-a+1))+' – '+date(a-1)
 $('kpi').innerHTML=['Pendapatan','Transaksi berhasil','Pengguna baru','Pembeli unik'].map((n,i)=>{let j=[0,1,2,4][i],v=tot[j],p=prev[j];return '<article>'+n+'<strong>'+(i?num:rp)(v)+'</strong><em class="'+(v<p?'down':'')+'">'+(p?(v>=p?'↗ ':'↘ ')+pct(Math.abs(v/p-1)*100):'Tanpa pembanding')+'</em></article>'}).join('')
 $('avg').innerHTML='Rata-rata per transaksi <b>'+(tot[1]?rp(tot[0]/tot[1]):'—')+'</b>'
 let units=tot.slice(8,13),peak=Math.max(...units.slice(0,4),1)
 $('sales').innerHTML=[0,1,2,3].sort((x,y)=>units[y]-units[x]).map(i=>line(names[i]+' · '+units[i],rp(tot[13+i]))+bar(100*units[i]/peak)).join('')+line('Isi ulang AI · '+units[4],rp(tot[17]))
 let flow=[tot[2],tot[5],tot[6]],labels=['Mendaftar','Checkout paket','Membayar paket']
 $('funnel').innerHTML=flow.map((n,i)=>line(labels[i],num(n))+bar(flow[0]?n/flow[0]*100:0)).join('')+'<div class="total row">Konversi pendaftar <b>'+(tot[2]?pct(tot[6]/tot[2]*100):'—')+'</b></div>'
 $('loss').textContent='Kunjungan dan awal pengisian CV belum dilacak. Isi ulang tidak termasuk dalam konversi.'
 $('limit').textContent=data.orders.length>=1000||data.users.length>=1000||calls.length>=200?'Batas data tercapai. Angka dan perbandingan periode dapat mencakup sebagian data saja.':''
 chart();editor()
}
$('reset').onclick=()=>{delete memory[key];editor()}
$('metric').onchange=$('unit').onchange=chart
for(let id of ['start','end']){$(id).min=iso(today-364);$(id).max=iso(today);$(id).oninput=()=>$('end').setCustomValidity('')}
$('custom').onsubmit=e=>{e.preventDefault();let x=$('start').valueAsNumber/day,y=$('end').valueAsNumber/day;if(x>y){$('end').setCustomValidity('Pilih tanggal akhir setelah tanggal mulai.');$('end').reportValidity();return}render(x,y,4)}
;['Hari ini','7 hari','30 hari','Bulan ini','Pilih tanggal'].forEach((n,i)=>{let el=document.createElement('button');el.textContent=n;el.onclick=()=>{$('custom').hidden=i!==4;if(i!==4)render(today-[0,6,29,new Date(today*day).getUTCDate()-1][i],today,i)};$('filters').append(el)})
const alerts=[['Lunas, masih diproses',data.orders.filter(o=>o.status==='paid').length,2],['Pembayaran tertunda lebih dari 30 menit',data.orders.filter(o=>o.status==='pending'&&Date.now()-Date.parse(o.created_at)>1800000).length,2],['Panggilan AI bermasalah',calls.filter(c=>!['ok','started'].includes(c.status)).length,5]]
for(const [title,count,tab] of alerts){
 const el=document.createElement('button');el.textContent=title+' · '+count+' →';el.onclick=()=>Ops.go(tab);el.style.margin='10px 6px 0 0';$('notice').append(el)
}
$('csv').onclick=()=>{let el=document.createElement('a');el.download='Sandbox-CVPro-'+key+'.csv';el.href=URL.createObjectURL(new Blob(['\ufeff'+report.map(r=>r.map(v=>JSON.stringify(v)).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),1000)}
render(today-29,today,2)

}
