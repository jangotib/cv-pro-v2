const codes=['free-v1','express-v1','basic-v1','complete-v1','pejuang-v1']
const off=new Set,disabledPlans=new Set
function catalogUpdate(c){
 if(!c)return
 off.clear();disabledPlans.clear()
 for(const p of c.packages){
 const i=codes.indexOf(p.code);if(i<1)continue
 amount[i]=p.price.toLocaleString('id-ID');credit[i]=p.credits
 rights[i]=(i>2?'CV dan surat dwibahasa':'CV satu bahasa')+' · '+p.access_days+' hari'
 if(!p.enabled)disabledPlans.add(i)
 }
 for(const t of c.templates){
 const i=t.id-1;if(!t.enabled)off.add(i)
 ;['fresh','experienced','switch'].forEach((k,j)=>{sets[j]=sets[j].filter(x=>x!==i);if(t.enabled&&(t.audience.includes(k)||t.audience.includes('all')))sets[j].push(i)})
 }
 const site=c.site||{}
 for(const k of ['kontak','syarat','refund'])if(site[k])policy[k][1]=esc(site[k]).replaceAll('\n','<br>')
 const logo=document.querySelector('a.logo')
 if(logo&&site.name)logo.setAttribute('title',site.name)
 if(logo&&site.name){const img=logo.querySelector('img');logo.replaceChildren(...(img?[img]:[]),document.createTextNode(site.name))}
 if(/^https:\/\//.test(site.logo)&&logo?.querySelector('img')){logo.firstElementChild.referrerPolicy='no-referrer';logo.firstElementChild.src=site.logo}
 document.querySelectorAll('#harga .price').forEach((e,i)=>{if(i>=plans.length)return;e.hidden=disabledPlans.has(i);e.querySelector('strong').textContent='Rp'+amount[i];e.querySelector('small').textContent=credit[i]+' kredit AI'})
 if(!location.hash||location.hash==='#home')$('#template .catalog').innerHTML=[0,10,14,16].map(tile).join('')
}
let deal=null
async function quoteCV(){
 const code=codes[plan],voucher=$('#promoCV').value.trim().toUpperCase()
 deal=null
 try{const {price}=await api('/quote',{code,voucher});deal={code,voucher,price};$('#promoResult').textContent='Total akhir Rp'+price.toLocaleString('id-ID')}
 catch{$('#promoResult').textContent='Voucher tidak tersedia atau total di bawah Rp1.000.'}
}
const Ops=(()=>{
const menus=['Ikhtisar','Pengguna','Transaksi','Paket & harga','Template','AI Groq','Voucher','Laporan','Website','Aktivitas','Sistem']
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
 catalogUpdate(data);draw()}catch{e.textContent='Data admin tidak tersedia. Periksa akses admin, SQL 006 dan versi Worker.'}
}
function stats(){
 const orders=data.orders,paid=orders.filter(x=>['paid','ready'].includes(x.status))
 const groups={}
 for(const x of orders){let k=new Date(x.created_at).toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'}).slice(0,period)
 const g=groups[k]??={periode:k,pesanan:0,lunas:0,refund:0,rupiah:0};g.pesanan++;if(paid.includes(x)){g.lunas++;g.rupiah+=x.amount}if(x.status==='refunded')g.refund++}
 rows=Object.values(groups).sort((a,b)=>b.periode.localeCompare(a.periode))
 const max=Math.max(1,...rows.map(x=>x.rupiah))
 return '<div class="opsCards">'+[['Pengguna',data.users.length],['Pesanan',orders.length],['Menunggu',orders.filter(o=>o.status==='pending').length],['Lunas & siap',money(paid.reduce((s,x)=>s+x.amount,0))]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</div><h3>Nilai pesanan lunas</h3>'+opbtn('Harian','period(10)')+opbtn('Bulanan','period(7)')+(rows.length?rows.slice(0,10).reverse().map(r=>'<div class="opsBar" title="'+r.lunas+' lunas dari '+r.pesanan+' pesanan">'+r.periode+'<meter value="'+r.rupiah+'" max="'+max+'"></meter>'+money(r.rupiah)+'</div>').join(''):'<p>Belum ada transaksi.</p>')
}
function draw(){
 const el=$('#records');if(!el)return
 let html='',table=false;rows=[]
 if(tab===0||tab===7){html=stats();table=tab===7;if(!tab)html+='<h3>Versi CV tersimpan per template</h3>'+data.templatesUsed.map(t=>list(safe(titles[t.template_no-1]),t.versions)).join('')+'<h3>Aktivitas AI</h3>'+data.usage.map(u=>list(safe(u.action)+' · '+safe(u.state),u.calls+' permintaan')).join('')}
 if(tab===1){table=true;rows=data.users.map(u=>({email:u.email,uid:u.owner_id,kredit:u.balance,status:settings('account',u.owner_id).blocked?'Diblokir':u.review_required?'Tinjau':'Aktif',paket:data.orders.find(o=>o.owner_id===u.owner_id&&['paid','ready'].includes(o.status))?.package_code||'—',terdaftar:date(u.created_at)}))}
 if(tab===2){table=true;rows=data.orders.map(o=>({pesanan:o.id,status:o.status,rupiah:o.amount,paket:o.package_code,pengguna:o.owner_id,dibuat:date(o.created_at),lunas:date(o.paid_at),berakhir:date(o.expires_at),voucher:o.voucher}))}
 if(tab===3)html='<p>Gratis tetap ATS Klasik bercap air. Perubahan berlaku untuk pesanan baru.</p>'+data.packages.filter(p=>p.price).sort((a,b)=>a.price-b.price).map(p=>form('package',p.code,'<b>'+safe(p.title)+'</b>'+field('price','Harga Rp',p.price,'number')+field('credits','Kredit AI',p.credits,'number')+field('days','Hari akses',p.access_days,'number')+field('enabled','Aktif',p.enabled,'check'))).join('')
 if(tab===4)html=data.templates.sort((a,b)=>a.id-b.id).map(t=>t.id===1?'<p>01 · ATS Klasik · Gratis</p>':form('template',t.id,'<b>'+safe(t.title)+' · Premium</b>'+field('enabled','Aktif',t.enabled,'check')+'<label>Rekomendasi<select name="audience">'+Object.entries({fresh:'Lulusan baru',experienced:'Berpengalaman',switch:'Alih karier',all:'Semua',[t.audience.join(',')]:t.audience.join(' + ')}).map(([v,k])=>'<option value="'+safe(v)+'" '+(v===t.audience.join(',')?'selected':'')+'>'+safe(k)+'</option>').join('')+'</select></label>')).join('')
 if(tab===5){html=form('ai','main',field('model','ID model Groq',data.model)+field('prompt','Arahan tambahan untuk penulisan CV',settings('ai').prompt,'area'))+opbtn('Uji model tersimpan','test()')+'<p>Uji memakai kuota Groq tanpa data CV. Kredit dihitung per status.</p>';table=true;rows=data.usage}
 if(tab===6){html='<p>Potongan tetap dalam rupiah. Kuota terpakai saat pesanan dibuat, termasuk pesanan tertunda. Isi kuota 0 untuk menutup promo. Minimum akhir Rp1.000.</p>'+form('promo','',field('code','Kode baru atau yang akan diubah')+field('discount','Diskon Rp','','number')+field('quota','Kuota total','','number')+field('until','Berlaku sampai (WIB)','','date'));rows=data.settings.filter(x=>x.kind==='promo').map(x=>({kode:x.k,...x.v}));table=true}
 if(tab===8)html=form('site','main',Object.entries({name:'Nama bisnis',logo:'URL logo HTTPS',kontak:'Kontak usaha',syarat:'Syarat dan ketentuan',refund:'Pengembalian dana'}).map(([k,v])=>field(k,v,data.site?.[k],['name','logo'].includes(k)?'text':'area')).join(''))
 if(tab===9){table=true;rows=data.events.map(x=>({waktu:date(x.ts),admin:x.actor,aksi:x.kind,target:x.k,rincian:JSON.stringify(x.details)}))}
 if(tab===10)html=list('Cloudflare Worker','Merespons')+list('Supabase','Data terbaca')+list('Groq',data.groq?'Terkonfigurasi':'Belum diatur')+list('Midtrans Sandbox',data.sandbox?'Terkonfigurasi':'Nonaktif')+opbtn('Perbarui','load()')
 const states=[...new Set(rows.map(x=>x.status).filter(Boolean))]
 el.innerHTML='<div class="ops"><aside>'+menus.map((s,i)=>'<button class="'+(tab===i?'on':'')+'" onclick="Ops.go('+i+')">'+s+'</button>').join('')+'</aside><section><h3>'+menus[tab]+'</h3><p>Sandbox · WIB · Maks. 1.000 akun dan pesanan terbaru, 500 aktivitas admin. Laporan berdasarkan tanggal pesanan.</p>'+html+(table?'<div class="opsTools"><input placeholder="Cari…" oninput="Ops.search(this.value)">'+(states.length?'<select onchange="Ops.filter(this.value)"><option value="">Semua status</option>'+states.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select>':'')+opbtn('Ekspor CSV','csv()')+'</div><div id="opsTable"></div>':'')+'<div id="opsEdit"></div></section></div>'
 if(table)showTable()
}
function showTable(){
 filtered=rows.filter(r=>(!filter||r.status===filter)&&Object.values(r).join(' ').toLowerCase().includes(query))
 $('#opsTable').innerHTML=filtered.length?'<div style="overflow:auto"><table><thead><tr>'+(tab===1?'<th>Aksi</th>':'')+Object.keys(rows[0]).map(k=>'<th>'+safe(k)+'</th>').join('')+'</tr></thead><tbody>'+filtered.slice(page*10,page*10+10).map((r,i)=>'<tr>'+(tab===1?'<td>'+opbtn('Kelola','edit('+(page*10+i)+')')+'</td>':'')+Object.values(r).map(v=>'<td>'+safe(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+opbtn('←','page(-1)')+' '+(page+1)+' / '+Math.ceil(filtered.length/10)+' '+opbtn('→','page(1)'):'<p>Belum ada data yang sesuai.</p>'
}
function edit(i){
 const r=filtered[i],e=$('#opsEdit')
 e.innerHTML='<h3>'+safe(r.email||r.uid)+'</h3>'+form('credit',r.uid,field('delta','Perubahan kredit (+ atau −)','','number')+field('reason','Alasan'))+(r.uid===data.admin?'':form('account',r.uid,field('blocked','Blokir akses API CV Pro',r.status==='Diblokir','check')))
 e.scrollIntoView()
}
async function save(f){
 const op=f.dataset.op,d=Object.fromEntries(new FormData(f));d.id=f.dataset.id
 for(const x of f.querySelectorAll('[type=checkbox]'))d[x.name]=x.checked
 if(op==='promo'){d.id=d.code.trim().toUpperCase();delete d.code}
 if(op==='credit')d.ref=crypto.randomUUID()
 if(!confirm('Simpan perubahan '+d.id+'?'))return
 f.querySelector('button').disabled=true
 try{await api('/manage',{op,d});query=filter='';page=0;await load();alert('Tersimpan. Muat ulang situs untuk menerapkan semua perubahan.')}catch{alert('Gagal menyimpan. Periksa isian dan riwayat sebelum mencoba lagi.');f.querySelector('button').disabled=false}
}
function csv(){
 if(!filtered.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[Object.keys(filtered[0]),...filtered.map(Object.values)].map(r=>r.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download=menus[tab]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
return {load,save,edit,csv,go(i){tab=i;query=filter='';page=0;draw()},page(i){page=Math.max(0,Math.min(page+i,Math.ceil(filtered.length/10)-1));showTable()},search(s){query=s.toLowerCase();page=0;showTable()},filter(s){filter=s;page=0;showTable()},period(i){period=i;draw()},async test(){try{alert((await api('/manage',{op:'test',d:{}})).ok?'Groq merespons':'Format tidak sesuai')}catch{alert('Uji Groq gagal. Periksa model, kunci dan kuota.')}}}
})()
