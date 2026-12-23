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
const menus=['Ikhtisar','Pengguna','Transaksi','Paket & harga','Template','Manajemen AI','Voucher','Laporan','Website','Aktivitas','Sistem']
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
function aiPanel(){
 const r=data.routing
 if(!r)return '<p>Perbarui Worker ke 007.</p>'
 const features={ats:'Ulasan ATS',match:'Kecocokan lowongan',letter:'Surat lamaran',email:'Email lamaran',sections:'Judul bagian CV',bullet:'Butir pengalaman',summary:'Profil singkat',result:'Pencapaian',skill:'Keahlian',translate:'Terjemahan',rewrite:'Penyuntingan'}
 const section=(title,body)=>'<details style="width:100%;border-bottom:1px solid #d8e4fa;padding:12px 0"><summary style="cursor:pointer;font-weight:650">'+title+'</summary><div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:12px">'+body+'</div></details>'
 const options=['Gratis','Hybrid','Premium'].map(x=>'<option '+(x===r.mode?'selected':'')+'>'+x+'</option>').join('')
 const models=r.models.map((m,i)=>{
 const f=(k,label,type='number')=>field(k+i,label,m[k]??'',type)
 return section((i+1)+' · '+safe(m.provider)+' · '+safe(m.model)+' · '+(m.enabled?'Aktif':'Nonaktif')+' · '+(data.configured.includes(m.provider)?'Kunci tersedia':'Tanpa kunci'),f('enabled','Aktif','check')+f('free','Kuota gratis terverifikasi','check')+f('model','ID model','text')+f('limit','Batas harian')+f('ri','Rp / juta token masuk')+f('ro','Rp / juta token keluar')+f('allocated','Alokasi Rp / panggilan')+opbtn('Uji tersimpan','bench('+i+')')+'<p style="width:100%" id="bench'+i+'"></p>')
 }).join('')
 const rules=Object.entries(features).map(([k,v])=>section(v,field(k+'free','Gratis',r.rules[k].free)+field(k+'paid','Paket aktif',r.rules[k].paid)+field(k+'prompt','Instruksi fitur',r.rules[k].prompt,'area'))).join('')
 const daily=(data.report.daily||[]).map(x=>list(safe(x.provider),x.calls+' panggilan · '+(x.input??'—')+' / '+(x.output??'—')+' token · '+(x.estimated==null?'—':money(x.estimated))+' · '+x.unknown_cost+' biaya tak diketahui')).join('')
 return '<h4>Hari ini · WIB</h4>'+ (daily||'<p>Belum ada panggilan.</p>')+form('ai','main','<label>Mode<select name="mode">'+options+'</select></label>'+field('budget','Batas alokasi harian Rp',r.budget,'number')+'<p style="width:100%">Layanan berbayar '+(data.paidSwitch?'diizinkan Worker':'dikunci Worker')+'. Gratis hanya memakai model bertanda gratis. Hybrid mengizinkan biaya untuk paket aktif. Premium mengizinkan biaya untuk semua akun. Alokasi adalah perkiraan, bukan batas tagihan penyedia.</p><h4>Model dan uji pembanding</h4><p>Pastikan ID, kuota dan kebijakan data sebelum aktivasi. Batas terendah per penyedia berlaku bersama. Kosongkan tarif yang belum diketahui. Uji menggunakan kalimat fiktif yang sama dan memakai kuota penyedia. Nomor 7 khusus uji.</p>'+models+'<h4>Urutan per fitur</h4><p>Masukkan nomor model, misalnya 1,2,4. Maksimal tiga pilihan. Kosongkan untuk mematikan fitur. Tinjau kebijakan data setiap penyedia sebelum menambahkan cadangan.</p>'+rules+field('prompt','Instruksi penulisan umum',settings('ai').prompt||'','area'))+'<h4>200 percobaan terakhir</h4>'
}
function readRouting(f){
 const get=k=>f.elements.namedItem(k).value.trim()
 const r=structuredClone(data.routing);r.mode=get('mode');r.budget=Number(get('budget'))
 r.models.forEach((m,i)=>{
 for(const k of ['enabled','free'])m[k]=f.elements.namedItem(k+i).checked
 m.model=get('model'+i)
 for(const k of ['limit','ri','ro','allocated'])m[k]=get(k+i)===''&&['ri','ro'].includes(k)?null:Number(get(k+i))
 })
 for(const [k,v] of Object.entries(r.rules))for(const key of ['free','paid','prompt'])v[key]=get(k+key)
 return {routing:r,prompt:get('prompt')}
}
async function bench(index){
 const el=$('#bench'+index)
 if(!confirm('Gunakan kuota penyedia untuk satu uji sintetis pada konfigurasi tersimpan?'))return
 el.textContent='Memproses…'
 try{const x=await api('/manage',{op:'test',d:{index}});el.textContent=(x.out||x.status)+' · '+(x.ms??'—')+' ms · '+(x.usage?.total_tokens??'—')+' token'}
 catch{el.textContent='Uji gagal. Periksa aktivasi, izin biaya, ID model dan kunci.'}
}

function draw(){
 const el=$('#records');if(!el)return
 let html='',table=false;rows=[]
 if(tab===0||tab===7){html=stats();table=tab===7;if(!tab)html+='<h3>Versi CV tersimpan per template</h3>'+data.templatesUsed.map(t=>list(safe(titles[t.template_no-1]),t.versions)).join('')+'<h3>Aktivitas AI</h3>'+data.usage.map(u=>list(safe(u.action)+' · '+safe(u.state),u.calls+' permintaan')).join('')}
 if(tab===1){table=true;rows=data.users.map(u=>({email:u.email,uid:u.owner_id,kredit:u.balance,status:settings('account',u.owner_id).blocked?'Diblokir':u.review_required?'Tinjau':'Aktif',paket:data.orders.find(o=>o.owner_id===u.owner_id&&['paid','ready'].includes(o.status))?.package_code||'—',terdaftar:date(u.created_at)}))}
 if(tab===2){table=true;rows=data.orders.map(o=>({pesanan:o.id,status:o.status,rupiah:o.amount,paket:o.package_code,pengguna:o.owner_id,dibuat:date(o.created_at),lunas:date(o.paid_at),berakhir:date(o.expires_at),voucher:o.voucher}))}
 if(tab===3)html='<p>Gratis tetap ATS Klasik bercap air. Perubahan berlaku untuk pesanan baru.</p>'+data.packages.filter(p=>p.price).sort((a,b)=>a.price-b.price).map(p=>form('package',p.code,'<b>'+safe(p.title)+'</b>'+field('price','Harga Rp',p.price,'number')+field('credits','Kredit AI',p.credits,'number')+field('days','Hari akses',p.access_days,'number')+field('enabled','Aktif',p.enabled,'check'))).join('')
 if(tab===4)html=data.templates.sort((a,b)=>a.id-b.id).map(t=>t.id===1?'<p>01 · ATS Klasik · Gratis</p>':form('template',t.id,'<b>'+safe(t.title)+' · Premium</b>'+field('enabled','Aktif',t.enabled,'check')+'<label>Rekomendasi<select name="audience">'+Object.entries({fresh:'Lulusan baru',experienced:'Berpengalaman',switch:'Alih karier',all:'Semua',[t.audience.join(',')]:t.audience.join(' + ')}).map(([v,k])=>'<option value="'+safe(v)+'" '+(v===t.audience.join(',')?'selected':'')+'>'+safe(k)+'</option>').join('')+'</select></label>')).join('')
 if(tab===5){html=aiPanel();table=true;rows=(data.report?.history||[]).map(x=>({waktu:date(x.started),status:x.status,penyedia:x.provider,model:x.model,fitur:x.feature,paket:x.tier,ms:x.ms,masuk:x.input_tokens,keluar:x.output_tokens,estimasi_Rp:x.estimate_idr??'Tidak diketahui'}))}
 if(tab===6){html='<p>Potongan tetap dalam rupiah. Kuota terpakai saat pesanan dibuat, termasuk pesanan tertunda. Isi kuota 0 untuk menutup promo. Minimum akhir Rp1.000.</p>'+form('promo','',field('code','Kode baru atau yang akan diubah')+field('discount','Diskon Rp','','number')+field('quota','Kuota total','','number')+field('until','Berlaku sampai (WIB)','','date'));rows=data.settings.filter(x=>x.kind==='promo').map(x=>({kode:x.k,...x.v}));table=true}
 if(tab===8)html=form('site','main',Object.entries({name:'Nama bisnis',logo:'URL logo HTTPS',kontak:'Kontak usaha',syarat:'Syarat dan ketentuan',refund:'Pengembalian dana'}).map(([k,v])=>field(k,v,data.site?.[k],['name','logo'].includes(k)?'text':'area')).join(''))
 if(tab===9){table=true;rows=data.events.map(x=>({waktu:date(x.ts),admin:x.actor,aksi:x.kind,target:x.k,rincian:JSON.stringify(x.details)}))}
 if(tab===10)html=list('Cloudflare Worker','Merespons')+list('Supabase','Data terbaca')+list('Kunci AI',safe(data.configured?.join(', ')||'Belum diatur'))+list('Midtrans Sandbox',data.sandbox?'Terkonfigurasi':'Nonaktif')+opbtn('Perbarui','load()')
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
 if(op==='ai'){for(const k of Object.keys(d))delete d[k];Object.assign(d,readRouting(f))}
 if(op==='promo'){d.id=d.code.trim().toUpperCase();delete d.code}
 if(op==='credit')d.ref=crypto.randomUUID()
 if(!confirm('Simpan perubahan '+(d.id||'Manajemen AI')+'?'))return
 f.querySelector('button:last-child:not([type])').disabled=true
 try{await api('/manage',{op,d});query=filter='';page=0;await load();alert('Tersimpan. Muat ulang situs untuk menerapkan semua perubahan.')}catch{alert('Gagal menyimpan. Periksa isian dan riwayat sebelum mencoba lagi.');f.querySelector('button:last-child:not([type])').disabled=false}
}
function csv(){
 if(!filtered.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[Object.keys(filtered[0]),...filtered.map(Object.values)].map(r=>r.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download=menus[tab]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
return {bench,load,save,edit,csv,go(i){tab=i;query=filter='';page=0;draw()},page(i){page=Math.max(0,Math.min(page+i,Math.ceil(filtered.length/10)-1));showTable()},search(s){query=s.toLowerCase();page=0;showTable()},filter(s){filter=s;page=0;showTable()},period(i){period=i;draw()} }
})()
