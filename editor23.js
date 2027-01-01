// CV Pro 023. UI preferences and tab recovery stay outside the CV schema.
const draft23=(()=>{
 const key='cvpro:023:tab'
 let previous='',pendingCopy=false,paused=false,error='',time='',ready=false
 function init(){
  try{pendingCopy=sessionStorage.getItem(key)!==null}catch{error='Penyimpanan tab diblokir'}
  previous=data[10];ready=true
 }
 function state(){
  if(error)return error
  if(pendingCopy)return 'Draf lama tersedia · Simpan otomatis dijeda'
  if(paused)return 'Simpan otomatis nonaktif'
  return time?'Tersimpan di tab ini · '+time:'Otomatis tersimpan di tab ini'
 }
 function status(){
  const el=document.getElementById('status23')
  if(el)el.textContent=englishSource28()&&lang?uiC2(state()):state()
 }
 function write(force=false){
  if(!ready||paused||pendingCopy||(!force&&!error&&previous===data[10]))return
  try{
   const stamp=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})
   const ref=active?{cv_id:active.cv_id,revision:active.revision,version_id:active.version_id}:null
   sessionStorage.setItem(key,JSON.stringify({body:model,ref,idx,plan,tab,lang,manual:manual23,reviewed:model===reviewedG,stamp}))
   time=stamp;previous=data[10];error=''
  }catch{error='Gagal menyimpan di tab. Simpan ke akun.'}
  status()
 }
 function clear(){
  try{sessionStorage.removeItem(key);paused=true;pendingCopy=false;time=error='';return true}
  catch{error='Tidak dapat menghapus salinan di tab';status();return false}
 }
 async function resume(){
  if(!await confirmC5('Pulihkan salinan dari tab ini? Isi editor saat ini akan diganti.'))return
  try{
   const v=JSON.parse(sessionStorage.getItem(key)),m=v.body
   if(!m?.profile||![0,1,2].includes(m.k)||![2,3,4,5,6].every(i=>Array.isArray(m.rows[i])&&m.rows[i].every(r=>r&&typeof r==='object'))||
    !Number.isInteger(v.idx)||!titles[v.idx]||!Number.isInteger(v.tab)||!steps[v.tab]||!Number.isInteger(v.plan)||!plans[v.plan]||
    (m.photo&&!/^\/9j\/[a-zA-Z0-9+/=]{10,16000}$/.test(m.photo)))throw Error()
   flatten(m)
   model=m;active=v.ref||null;pending=null;idx=v.idx;plan=v.plan;tab=v.tab;lang=v.lang===1?1:0
   if(right11()?.lockedName)model.profile.nama=right11().lockedName
   reviewedG=v.reviewed?model:null;manual23=!!v.manual;pendingCopy=paused=false
   sync();write(true);renderPage()
  }catch{error='Salinan tidak terbaca. Coba draf akun.';status()}
 }
 async function remove(){
  if(await confirmC5('Hapus salinan pemulihan dan hentikan simpan otomatis di tab ini? Isi editor dan draf akun tetap ada.')&&clear())renderPage()
 }
 async function enable(){
  if(pendingCopy&&!await confirmC5('Ganti draf sebelumnya dengan isi editor sekarang?'))return
  pendingCopy=paused=false;write(true);renderPage()
 }
 function reconnect(back){
  manual23=!!back.manual
  if(steps[back.step])tab=back.step
  lang=back.english===1?1:0
  if(back.reviewed)reviewedG=model
  if(back.paused)paused=true
  if(back.resumeCopy)pendingCopy=false
 }
 function loginState(){return {manual:manual23,step:tab,english:lang,reviewed:model===reviewedG,paused,resumeCopy:!pendingCopy}}
 function bar(){
  return '<div class="save23"><span id="status23" role="status">'+esc(state())+'</span>'+
   (pendingCopy?mini('Pulihkan','draft23.resume()'):'')+
   '<details><summary>Kelola draf</summary>'+mini('Bahasa dokumen','changeC2()')+'<div>Salinan CV dan foto disimpan sementara di tab ini. Muat ulang lalu pilih Pulihkan. Sebelum menutup tab, simpan ke akun. Hapus salinan di perangkat bersama.'+
   row((paused||pendingCopy||error?mini(pendingCopy?'Gunakan isi sekarang':'Aktifkan simpan otomatis','draft23.enable()'):'')+(!paused?mini('Hapus draf lokal','draft23.remove()'):'')+mini('Simpan ke akun',"login('akun')"))+'</div></details></div>'
 }
 return {init,reconnect,loginState,write,clear,resume,remove,enable,bar,remember(){if(time)write(true)}}
})()
let manual23=false
const folded23=new WeakMap(),expanded23=new WeakMap()
function switch23(manual){
 manual23=manual;sync();draft23.remember();renderPage()
}
function top23(){
 manual23=false
 return '<section class="modes23">'+draft23.bar()+'</section>'
}
const flowC=[0,2,1,3,4,5,6,7], groupsC=[[0],[2],[1],[3],[4,5],[6,7]]
document.addEventListener('input',warnC)
function move23(n){
 if(n===8)return go('paket')
 if(n===-1)return go('profilcv')
 tab=n;renderPage();warnC()
 const target=document.getElementById('step23')
 if(target){target.focus({preventScroll:true});if(innerWidth<=950)target.scrollIntoView({block:'start'})}
}
function navigation23(){
 return '<div class="dock23">'+(tab?mini('← Kembali','move23('+flowC[flowC.indexOf(tab)-1]+')'):'')+mini('Pratinjau','full23()')+btn(tab===7?'Paket →':'Lanjut →','move23('+(flowC[flowC.indexOf(tab)+1]??8)+')')+'</div>'
}
function full23(){
 sync()
 const modal=document.createElement('dialog')
 modal.className='full23'
 modal.setAttribute('aria-label','Pratinjau CV')
 modal.innerHTML='<div class="head23"><strong>'+esc(titles[idx])+' · '+(lang?'EN':'ID')+'</strong><button class=mini aria-pressed="false">Perbesar</button><button class=mini>Tutup</button></div><div class=scroll23><div class=pages23>'+paper()+'</div></div>'
 const [zoom,close]=modal.querySelectorAll('button')
 const en=englishSource28()&&lang
 if(en){modal.setAttribute('aria-label','CV preview');zoom.textContent='Zoom in';close.textContent='Close'}
 zoom.onclick=()=>{const big=modal.classList.toggle('zoom23');zoom.textContent=en?(big?'Zoom out':'Zoom in'):(big?'Perkecil':'Perbesar');zoom.setAttribute('aria-pressed',big)}
 const change=document.createElement('button')
 change.className='mini';change.textContent=en?'Change template':'Ganti template'
 change.onclick=()=>{modal.close();go('koleksi')}
 zoom.before(change)
 close.onclick=()=>modal.close()
 modal.onclose=()=>modal.remove()
 document.body.append(modal);modal.showModal()
}
const questions23=[
 ['Apa jabatan atau profesi Anda?','Isi nama dan kontak aktif agar perekrut bisa menghubungi Anda.'],
 ['Di mana Anda belajar?','Mulai dari pendidikan terakhir. Tambahkan tugas akhir jika relevan.'],
 ['Apa pekerjaan terakhir Anda?','Tulis satu peran per entri. Magang juga bisa dicantumkan. Lewati bila belum ada.'],
 ['Keahlian apa yang Anda gunakan?','Pilih kelompok lalu tulis satu keahlian atau bahasa per entri.'],
 ['Apa kontribusi Anda?','Pilih organisasi atau proyek. Jelaskan peran dan hasilnya.'],
 ['Punya sertifikat atau prestasi?','Cantumkan yang relevan dan masih berlaku. Bagian ini boleh dilewati.'],
 ['Apa yang paling sesuai dengan lowongan?','Pilih bukti dari pengalaman dan keahlian Anda. Isi lowongan jika ingin menyesuaikan profil dengan posisi tertentu.'],
 ['Sudah siap dikirim?','Buka pratinjau. Periksa kontak, tanggal, ejaan dan semua halaman.']
]
function step23(){
 const flags=model===reviewedG?flagsG(model):[],g=groupsC.findIndex(x=>x.includes(tab))
 const labels=['Pribadi','Pengalaman','Pendidikan','Keahlian','Tambahan','Hasil']
 const icons=['M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2','M3 7h18v13H3zM8 7V4h8v3M3 12h18M12 11v3','M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v8','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z','M4 4h16v16H4zM12 8v8M8 12h8','M5 2h10l4 4v16H5zM8 13l3 3 5-6']
 const nav=groupsC.map((a,i)=>'<button '+(i===g?'aria-current="step"':'')+' onclick="move23('+(i===5?7:i===g?tab:a[0])+')"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'+labels[i]+(a.some(t=>flags[t])?' ⚠':'')+'</button>').join('')
 const sub=g<4?'':row(groupsC[g].map(t=>btn(['Organisasi & proyek','Sertifikasi','Ringkasan','Pratinjau'][t-4],'move23('+t+')',tab===t?'blue':'')).join(''))

 return '<section class="progress23" id="step23" tabindex="-1"><b>Langkah '+(g+1)+' dari 6 · '+steps[tab]+'</b><progress max="6" value="'+(g+1)+'" aria-label="Tahap"></progress><div class="quickC">'+nav+'</div><div role="status" id="warningC" hidden></div></section>'+
 split(panel(sub+'<h3>'+steps[tab]+'</h3>'+(flags[tab]?note(flags[tab]):'')+body23()+navigation23()),preview())
}
function fields23(fields,r,i=0,first=''){
 if(tab===2)fields=fields.filter(f=>f[0]!=='result').map(f=>f[0]==='note'?['note',tr('Deskripsi pekerjaan dan pencapaian','Job description and achievements'),f[2],'area']:f)
 const optional=['team','contract','mode','url','number','link','web']
 return '<div class="fields">'+fields.map(([key,label,...rest])=>control([key,label+(optional.includes(key)?tr(' (opsional)',' (optional)'):''),...rest],i)).join('')+'</div>'
}
function repeatC4(text){
 const seen=new Map(),hits=[]
 String(text||'').split('\n').forEach((v,i)=>{
  const key=v.trim().replace(/^[-•*]\s*/,'').replace(/\s+/g,' ').toLowerCase()
  if(!key)return
  if(seen.has(key))hits.push(seen.get(key)+' / '+(i+1))
  else seen.set(key,i+1)
 })
 return hits.length?(englishSource28()?'Review duplicate lines ':'Periksa baris yang sama ')+hits.join(', ')+'. '+(englishSource28()?'All lines are kept.':'Semua baris tetap disimpan.'):''
}
function caption23(r,i){
 const en=englishSource28(),key=en?'en':'idn'
 const fallback=(en?['','Education','Job','Skill','Project or organization','Certification']:['','Pendidikan','Pekerjaan','Keahlian','Proyek atau organisasi','Sertifikasi'])[tab]
 const title=r.school||r.project||r.position||r.cert||r.skill||r.company||fallback+' '+(i+1)
 const period=[month(r.from,key),r.current?(en?'Present':'Sekarang'):r.to==='lifetime'?(en?'Valid for life':'Berlaku seumur hidup'):r.to?(tab===5?(en?'Valid until ':'Berlaku hingga '):'')+month(r.to,key):''].filter(Boolean).join(' – ')
 const sub=[r.position&&r.company,r.major,r.project&&r.position,r.issuer,period].filter(Boolean).join(' · ')
 return esc(title)+(sub?'<small>'+esc(sub)+'</small>':'')
}
function rows23(){
 const rows=model.rows[tab+1],en=englishSource28()
 return rows.map((r,i)=>{
  if(manual23)return entry(r,i,rows)
  const open=folded23.get(r)??(tab===3?i===0:!Object.values(r).some(Boolean))
  const summary='<summary class="cardC4"><span>'+caption23(r,i)+'</span><b class="editC4">Edit</b><b class="hideC4">'+(en?'Collapse':'Tutup')+'</b></summary>'
  return '<details class="fold23" '+(open?'open':'')+' ontoggle="if(this.isConnected)folded23.set(model.rows[tab+1]['+i+'],this.open)">'+summary+entry(r,i,rows)+'</details>'
 }).join('')
}
function fold23(i){
 if(tab>0&&tab<6&&!manual23){
  const card=all('.fold23')[i],node=card?.querySelector('summary span')
  if(node)node.innerHTML=caption23(at(i),i)
  const message=card?.querySelector('.reviewC4')
  if(message)message.textContent=repeatC4(at(i).note)
 }
}
// Sample content is display-only. The composer only uses the user's own facts.
const examples23=[
 ['administrasi','arsip dokumen','indeks digital','waktu pencarian berkurang dari 10 menjadi 5 menit'],
 ['keuangan','rekonsiliasi bank','tabel pivot di Excel','waktu rekonsiliasi turun dari 3 hari menjadi 2 hari'],
 ['teknologi informasi','pengujian aplikasi','skrip pengujian otomatis','waktu pengujian turun dari 4 jam menjadi 2 jam'],
 ['pemasaran','kampanye email','segmentasi pelanggan','rasio klik naik dari 3% menjadi 5%'],
 ['desain','produksi konten visual','pustaka komponen Figma','waktu revisi turun dari 3 hari menjadi 1 hari'],
 ['manufaktur','inspeksi produk','daftar periksa mutu','jumlah produk cacat turun dari 12 menjadi 7 unit per minggu'],
 ['sumber daya manusia','seleksi kandidat','rubrik penilaian','waktu seleksi berkurang dari 5 hari menjadi 3 hari'],
 ['perbankan','verifikasi berkas kredit','daftar periksa digital','jumlah berkas tertunda turun dari 20 menjadi 8 per bulan'],
 ['layanan publik','pelayanan perizinan','sistem antrean digital','waktu tunggu turun dari 45 menjadi 30 menit'],
 ['kesehatan','pendaftaran pasien','formulir elektronik','waktu pendaftaran turun dari 15 menjadi 9 menit']
]
function helper23(i,key){
 const sector=Math.max(0,sectors21.indexOf(model.pref21?.industry)),level=model.pref21?.manager?3:model.k
 const [area,task,method,outcome]=examples23[sector]
 const industryTip=[
  'Sebutkan jenis dokumen dan cara mengarsipkannya.',
  'Jelaskan jenis transaksi dan periode pelaporan tanpa angka rahasia.',
  'Sebutkan teknologi, bagian sistem dan pengujian yang Anda tangani.',
  'Bedakan hasil kampanye dari jumlah tayangan.',
  'Sebutkan media, alat desain dan peran Anda dalam produksi.',
  'Jelaskan tahap produksi dan standar mutu yang Anda gunakan.',
  'Sebutkan tahap rekrutmen tanpa data pribadi kandidat.',
  'Jelaskan proses verifikasi tanpa data nasabah.',
  'Sebutkan jenis layanan dan prosedur yang diikuti.',
  'Jelaskan alur layanan tanpa identitas pasien.'
 ][sector]
 const context=['dalam proyek magang','dalam pekerjaan rutin','saat beralih ke bidang baru','bersama tim lintas fungsi'][level]
 const action=['Mendokumentasikan','Mengelola','Menerapkan pengalaman sebelumnya untuk memperbaiki','Memimpin evaluasi'][level]
 const tip=['Gunakan pengalaman kuliah atau magang.','Utamakan kontribusi pribadi dan hasilnya.','Hubungkan kemampuan lama dengan peran baru.','Tunjukkan keputusan dan dampak bagi tim.'][level]
 let advice,example
 if(key==='vacancy'){
  advice='Tempel jabatan dan syarat asli. Hindari informasi pribadi perekrut.'
  example=['Magang','Staf','Staf junior','Manajer'][level]+' bidang '+area+'. Menguasai '+task+' dan terbiasa menggunakan '+method+'.'
 }else if(key==='summary'){
  advice='Mulai dari peran target, bukti yang sesuai, lalu kontribusi yang bisa diberikan.'
  example=['Lulusan baru','Profesional','Kandidat alih karier','Manajer'][level]+' di bidang '+area+' dengan pengalaman terkait '+task+'. Menggunakan '+method+' sehingga '+outcome+'. Siap mendukung perbaikan proses kerja berbasis data.'
 }else if(tab===1){
  advice='Sebutkan topik, teknik atau proyek yang mendukung posisi tujuan.'
  example=['Tugas akhir','Proyek terapan','Pelatihan lintas bidang','Studi manajemen'][level]+' tentang perbaikan proses '+task+' menggunakan '+method+'.'
 }else if(tab===4){
  const org=at(i).kind==='organization'
  advice=org?'Sebutkan koordinasi, peran dan dampak kegiatan.':'Tulis masalah, bagian yang Anda kerjakan, alat dan dampaknya.'
  example=(org?'Mengoordinasikan kegiatan relawan untuk memperbaiki ':'Merancang alur ')+task+' menggunakan '+method+' '+context+' sehingga '+outcome+'.'
 }else if(key==='result'){
  advice='Bandingkan kondisi awal dan akhir. Gunakan angka yang dapat dibuktikan.'
  example='Memperbaiki proses '+task+' '+context+' menggunakan '+method+' sehingga '+outcome+'.'
 }else{
  advice='Mulai dengan kata kerja aktif. Tulis satu tanggung jawab per baris.'
  example=action+' '+task+' '+context+' menggunakan '+method+' untuk menjaga ketepatan proses.'
 }
 return '<div class="tips23" data-row="'+i+'" data-key="'+key+'"><details><summary>Tips & contoh</summary><div class="example23a"><small>'+sectors21[sector]+' · '+[...paths,'Manajerial'][level]+'</small><p>'+advice+' '+tip+' '+industryTip+'</p><blockquote>'+example+'</blockquote><small>Ilustrasi saja. Gunakan fakta Anda sendiri.</small></div>'+preferences23A()+'</details>'+
 (key!=='vacancy'?mini('Susun kalimat · Gratis',"compose23("+i+",'"+key+"')"):'')+'</div>'
}
function compose23(i,key){
 const target=at(i),before=target[key]||'',source=model
 show('Susun kalimat',note('Gratis · Tanpa AI. Masukkan tindakan dan, jika ada, metode atau hasil yang bisa dibuktikan.')+
 '<form id="compose23"><label>Tindakan<input name="act" placeholder="Menyusun laporan penjualan" required></label><label>Metode atau alat (opsional)<input name="tool" placeholder="tabel pivot di Excel"></label><label>Hasil (opsional)<input name="effect" placeholder="waktu pelaporan turun satu hari"></label><label>Tinjau dan edit<textarea name="proposal" required></textarea></label>'+row('<button type="button" class="mini" onclick="d.close()">Batal</button><button class="btn blue">'+(before.trim()?'Tambahkan':'Terapkan')+'</button>')+'</form>')
 const form=$('#compose23'),{act,tool,effect,proposal}=form.elements
 form.oninput=e=>{
  proposal.setCustomValidity('')
  if(e.target===proposal)return
  const [a,m,h]=[act,tool,effect].map(el=>el.value.trim().replace(/[.,;]+$/,''))
  proposal.value=a?a[0].toUpperCase()+a.slice(1)+(m?' '+(/^(dengan|menggunakan|melalui|lewat)\b/i.test(m)?'':'menggunakan ')+m:'')+(h?' '+(/^(sehingga|dan|hingga)\b/i.test(h)?'':'sehingga ')+h:'')+'.':''
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(model!==source||(target[key]||'')!==before)return show('Isian berubah',note('Periksa isi terbaru sebelum menyusun kalimat.'))
  if(!act.value.trim()||!proposal.value.trim()){proposal.setCustomValidity('Isi tindakan dan kalimat usulan.');proposal.reportValidity();return}
  target[key]=(before.trim()?before.trimEnd()+(key==='summary'?' ':'\n'):'')+proposal.value.trim()
  d.close();sync();redraw()
 }
 act.focus()
}
function englishNav23(){
 return '<div class="dock23">'+mini('← Prev','jumpEnglish23(-1)')+mini('Preview','full23()')+mini('Next →','jumpEnglish23(1)')+'</div>'
}
function jumpEnglish23(delta){
 const sections=all('.english23')
 const here=sections.findIndex(s=>s.getBoundingClientRect().bottom>48)
 const i=Math.min(sections.length-1,Math.max(0,here<0?sections.length-1:here+(sections[here].getBoundingClientRect().top>70&&delta>0?0:delta)))
 sections.forEach((el,n)=>el.open=manual23||n===i)
 sections[i].querySelector('summary').focus({preventScroll:true})
 sections[i].scrollIntoView({block:'start'})
}

// Native selects share the same career paths and industries as the template gallery.
function preferences23A(){
 const industry=model.pref21?.industry||sectors21[0],level=model.pref21?.manager?3:model.k
 const list=(label,k,values,current)=>'<label>'+label+'<select data-pref23="'+k+'" onchange="setPreference23A(this)">'+values.map((x,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
 return '<div class="prefs23a">'+list('Industri','industry',sectors21,sectors21.indexOf(industry))+list('Level jabatan','level',[...paths,'Manajerial'],level)+'</div>'
}
function setPreference23A(el){
 const field=el.dataset.pref23,v=Number(el.value)
 const p=model.pref21??={industry:'Lainnya',goal:'Portal'}
 if(field==='level'){p.manager=v===3;model.k=p.manager?1:v}
 else p.industry=sectors21[v]
 // Keep focus, scroll, open entries and unsaved inputs in place.
 all('[data-pref23="'+field+'"]').forEach(x=>x.value=el.value)
 all('.tips23').forEach(box=>{
  const {row,key}=box.dataset
  const sample=document.createElement('template')
  sample.innerHTML=helper23(Number(row),key)
  box.querySelector('.example23a').replaceWith(sample.content.querySelector('.example23a'))
 })
 const label=$('#level23a')
 if(label)label.textContent=p.manager?'Manajerial':paths[model.k]
 refresh()
}
function tools23A(i,key){
 const rewrite=key==='summary'?ai(englishSource28()?'Generate summary from CV':'Buat Ringkasan dari CV','summary7b()'):key!=='skill'?ai('Rekomendasi Penulisan Ulang',"assist("+i+",'"+key+"')"):''
 const second=key==='summary'?ai('Sesuaikan CV dengan Lowongan',"assist(0,'summary',true)"):ai('Saran Ide',"assist("+i+",'"+key+"',false,true)")
 return '<div class="tools23a">'+rewrite+second+'</div>'
}

let importC2='', renderingC2=false
function hasDraftC6(){
 const a=model.application23||{},p=model.pref21||{}
 const has=v=>typeof v==='string'?!!v.trim():!!v
 return !!(active||model.summary||model.photo||model.vacancy||
  Object.values(model.profile).some(has)||Object.values(model.rows).flat().some(r=>Object.values(r).some(has))||
  [model.english,model.writing18,model.id28,model.retry18].some(o=>Object.values(o||{}).some(has))||
  ['email_id','email_en','letter_id','letter_en'].some(k=>has(model[k]))||
  ['value','status','birthPlace','birthDate','saved5a'].some(k=>has(p[k]))||p.sim?.length||
  Object.keys(a).some(k=>!['docs','custom','style'].includes(k)&&has(a[k]))||
  a.custom?.length||a.style&&a.style!=='plain'||a.docs&&JSON.stringify(a.docs)!=='["CV"]')
}
function startC2(uploading){
 if(inFlight)return
 const filled=hasDraftC6()
 show(uploading?'Apa bahasa CV lama Anda?':'Pilih bahasa CV Anda',
 '<p>'+(uploading?'Pilih bahasa asli dokumen. Isi CV tidak diterjemahkan saat diunggah.':'Pilih bahasa yang akan Anda gunakan untuk menulis CV.')+'</p>'+
 `<div class="lang29">
 <button onclick="chooseC2(false)"><svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#fff" d="M0 0h60v40H0z"/><path fill="#e62031" d="M0 0h60v20H0z"/></svg>Bahasa Indonesia</button>
 <button onclick="chooseC2(true)"><svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#15337b" d="M0 0h60v40H0z"/><path stroke="white" stroke-width="8" d="M0 0l60 40M0 40L60 0"/><path stroke="#cf1739" stroke-width="3" d="M0 0l60 40M0 40L60 0"/><path stroke="white" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#cf1739" stroke-width="8" d="M30 0v40M0 20h60"/></svg>Bahasa Inggris</button>
 </div>`+mini('Batal','d.close()'))
 const draft=model
 window.chooseC2=en=>{
  if(inFlight||draft!==model)return
  if(uploading){importC2=en?'en':'id';d.close();if(location.hash==='#impor')renderPage();else go('impor');return}
  const begin=()=>{
   if(inFlight||draft!==model)return
   d.close();active=pending=reviewedG=null;review=false;tab=idx=plan=0
   model=createModel(0,false);lang=+en;model.source28=en?'en':'id';owner18=null;sync()
   if(location.hash==='#editor')renderPage();else go('editor')
  }
  if(!filled)return begin()
  window.newC2=begin
  show('Mulai CV baru?',note('Isi editor saat ini akan diganti. Simpan perubahan ke akun terlebih dahulu jika masih diperlukan.')+row(btn('Batal','d.close()','')+btn('Mulai CV baru','newC2()')))
 }
}
function changeC2(){
 show('Bahasa dokumen / Document language',sourceBar28()+mini('Tutup / Close','d.close()'))
}
function editEN2(i,n,k){
 const m=model,r=rows18(i)[n],before=r[k]||''
 show('Edit teks Inggris',note('Perubahan disimpan di CV Inggris. Periksa kembali teks Indonesia setelah menyimpan.')+'<textarea id="editEN2" style="width:100%;min-height:160px">'+esc(before)+'</textarea>'+row(mini('Batal','d.close()')+btn('Simpan perubahan','saveEN2()')))
 window.saveEN2=()=>{
  const value=$('#editEN2').value.trim()
  if(!value)return $('#editEN2').focus()
  if(m!==model||inFlight||r!==rows18(i)[n]||before!==(r[k]||''))return d.close()
  if(value!==before){r[k]=value;if(m.translated285)delete m.translated285.cv_id;sync()}
  d.close();redraw()
 }
}
const dictionaryC2=new Map(`Periksa nama dan email.|Check your name and email.
Nama institusi belum ditemukan. Isi jika tersedia.|Institution name missing. Add it if available.
Periksa jabatan, perusahaan dan periode.|Check your job title, employer and dates.
Editor CV|CV editor
Unggah CV|Upload CV
Pratinjau|Preview
Simpan ke akun|Save to account
Kelola draf|Manage draft
Pulihkan|Restore
Bahasa dokumen|Document language
Hapus draf lokal|Delete local draft
Aktifkan simpan otomatis|Enable autosave
Gunakan isi sekarang|Use current draft
Salinan CV dan foto disimpan sementara di tab ini. Muat ulang lalu pilih Pulihkan. Sebelum menutup tab, simpan ke akun. Hapus salinan di perangkat bersama.|This tab temporarily stores your CV and photo. Reload and select Restore to recover your work. Save to your account before closing this tab. Delete local copies on shared devices.
Otomatis tersimpan di tab ini|Autosaved in this tab
Draf lama tersedia · Simpan otomatis dijeda|Previous draft available · Autosave paused
Simpan otomatis nonaktif|Autosave off
Gagal menyimpan di tab. Simpan ke akun.|Could not save locally. Save to your account.
Pribadi|Personal
Data pribadi|Personal details
Pengalaman|Experience
Pengalaman kerja|Work experience
Pendidikan|Education
Keahlian|Skills
Tambahan|More
Hasil|Results
Perbesar CV|Enlarge CV
Buka Hasil untuk mengunduh|Go to Results to download
Organisasi & proyek|Organizations & projects
Sertifikasi|Certifications
Ringkasan|Summary
Profil singkat|Professional summary
Detail tambahan|More details
Data tambahan jika diminta|Additional personal details
Tampilkan di CV dan PDF|Show on CV and PDF
Isi hanya sesuai permintaan. Menonaktifkan akan menghapus isian tambahan pada draf ini.|Only provide these details if requested. Turning this off clears them from this draft.
Tanpa data lahir|No birth information
Usia saja|Age only
Tahun lahir|Year of birth
Tempat dan tanggal lahir|Place and date of birth
Isian|Details
Status (opsional)|Status (optional)
Template ini tanpa foto. Pilih Fresh Graduate Formal untuk memakai foto.|This template has no photo. Select Fresh Graduate Formal to include one.
Foto opsional · Atur foto setelah memilih berkas|Optional photo · Adjust after selecting a file
Hapus foto|Remove photo
Kosongkan|Clear CV
Pilih|Select
Profesi|Professional degree
Sertifikat|Certificate
Lainnya|Other
Hapus|Remove
↑ Naik|↑ Move up
↓ Turun|↓ Move down
Masih belajar|Currently studying
Masih bekerja di sini|I currently work here
Masih aktif|Ongoing
Berlaku seumur hidup|Valid for life
Jenis pengalaman|Experience type
Pilih jenis|Select type
Organisasi|Organization
Proyek|Project
Tuliskan masalah, peran pribadi, alat, hasil nyata dan tautan jika ada.|Describe the problem, your role, tools and results. Include a link if available.
Jelaskan peran, koordinasi, skala kegiatan dan perubahan yang terukur.|Describe your role, coordination, scope and measurable impact.
Periksa tanggal akhir. Periode terbalik.|Check the end date. It comes before the start date.
✦ Rekomendasi Penulisan Ulang|✦ Rewrite suggestions
✦ Saran Ide|✦ Suggest ideas
✦ Sesuaikan CV dengan Lowongan|✦ Tailor CV to job
Tes Bahasa Inggris|English proficiency test
Ringkasan disusun setelah riwayat lengkap. Tampil di bagian atas CV.|Complete your work history first. Your summary appears at the top of your CV.
Lowongan tujuan · untuk penyesuaian profil|Target job description
Tempel deskripsi lowongan|Paste the job description
Tuliskan ringkasan Anda|Write your summary
Paket|Plan
Gratis|Free
Periksa isi dan semua halaman sebelum memilih paket.|Review all pages before selecting a plan.
Terjemahkan ke Indonesia|Translate into Indonesian
Cek ATS|ATS check
Surat & Email|Cover letter & email
← Kembali|← Back
Lanjut →|Continue →
Paket →|Plans →
Periksa ejaan|Check spelling
Ganti template →|Change template →
Nama lengkap hanya bisa diganti satu kali.|Your full name can only be changed once.
Revisi nama lengkap|Correct full name
Komunitas Data|Data Community
Posisi langkah|Current step
Nama terkunci|Locked name
Unduh CV Indonesia (PDF)|Download Indonesian CV (PDF)
Unduh CV Inggris (PDF)|Download English CV (PDF)
Unduh Surat Indonesia (PDF)|Download Indonesian letter (PDF)
Unduh Surat Inggris (PDF)|Download English letter (PDF)`.split('\n').map(x=>x.split('|')))
function uiC2(s){
 if(s.startsWith('Langkah ')){const [a,b]=s.split(' · ');return a.replace('Langkah','Step').replace(' dari ',' of ')+' · '+uiC2(b)}
 if(s.startsWith('Belum lengkap ·'))return s.replace('Belum lengkap','Missing').replace('Nama lengkap','Full name').replace('Nomor telepon','Phone').replace('Anda bisa melengkapinya nanti.','You can complete these later.')
 return dictionaryC2.get(s)??s.replace(' (Wajib)',' (Required)').replace(/^\+ Tambah /,'+ Add ').replace(/^Tersimpan di tab ini/,'Saved in this tab').replace(' · Tanpa cap air',' · No watermark').replace(' · Dengan cap air',' · Watermarked').replace(/^Warna · Asli/,'Color · Original').replace(/^Organisasi atau proyek /,'Organization or project ').replace(/^Proyek /,'Project ').replace(/^Organisasi /,'Organization ')
}
function localizeC2(){
 const walker=document.createTreeWalker(W,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const node=walker.currentNode,p=node.parentElement
  if(p.closest('textarea,svg,#live,.fold23>summary,script,style'))continue
  const original=node.data.trim(),translated=uiC2(original)
  if(original!==translated)node.data=node.data.replace(original,()=>translated)
 }
 W.querySelectorAll('input,textarea,progress').forEach(el=>{
  for(const a of ['placeholder','aria-label'])if(el.hasAttribute(a))el.setAttribute(a,uiC2(el.getAttribute(a)))
 })
}
const simC3=['A','A Umum','B I','B I Umum','B II','B II Umum','C','C I','C II','D','D I']
const privateKeys5a=['type','value','birthPlace','birthDate','status']
function hidden5a(p){
 return !p.show&&privateKeys5a.slice(1).some(k=>p[k])
}
function extra21(){
 const p=model.pref21||{},old=hidden5a(p)||p.saved5a,v=p.show?p:{}
 const field=(k,label,type='text',max=45)=>'<label>'+label+tr(' (opsional)',' (optional)')+'<input id="optional-'+k+'" type="'+type+'" maxlength="'+max+'" value="'+esc(v[k]||'')+'" oninput="personal5a(this)" data-key="'+k+'"></label>'
 const legacy=v.value&&['age','year','birth'].includes(v.type)
 const birthFields=legacy?field('value',({age:tr('Usia','Age'),year:tr('Tahun lahir','Birth year'),birth:tr('Tempat dan tanggal lahir','Place and date of birth')})[v.type],'text',64):
 field('birthPlace',tr('Tempat lahir','Place of birth'))+field('birthDate',tr('Tanggal lahir','Date of birth'),'date')
 return '<section class="extra5a"><h4>'+tr('Informasi tambahan','Additional information')+'</h4><p>'+tr('Kosongkan kolom yang tidak ingin ditampilkan di CV.','Leave fields blank to omit them from your CV.')+'</p>'+
 (old?note(tr('Data pribadi lama masih disembunyikan.','Previously hidden personal details remain private.'))+mini(tr('Tinjau data lama','Review previous details'),'restore5a()'):'')+
 fields23(profileFields().slice(5),model.profile)+'<div class="fields">'+birthFields+field('status',tr('Status pernikahan','Marital status'),'text',35)+'</div>'+
 '<div id="sim5a">'+licencesC3()+'</div></section>'
}
function personal5a(el){
 const p=model.pref21??={}
 if(hidden5a(p)){
  p.saved5a={}
  for(const k of privateKeys5a){if(p[k])p.saved5a[k]=p[k];delete p[k]}
 }
 const k=el.dataset.key
 p[k]=el.value.trim()
 p.show=!!(p.value||p.birthPlace||p.birthDate||p.status)
 refresh()
 if(k==='value'&&!p.value){delete p.type;sync();redraw()}
}
async function restore5a(){
 const p=model.pref21,old=p.saved5a||p,en=englishSource28()
 const content=privateKeys5a.slice(1).map(k=>old[k]).filter(Boolean).join('\n')
 if(!await confirmC5(content+(en?'\nUse these details on your CV? This replaces current birth and marital details.':'\nGunakan di CV? Data ini akan menggantikan isian kelahiran dan status pernikahan saat ini.'),en?'Use on CV':'Gunakan di CV',en?'Previous details':'Data lama')||p!==model.pref21)return
 if(old!==p)for(const k of privateKeys5a){delete p[k];if(old[k])p[k]=old[k]}
 delete p.saved5a;p.show=true;sync();redraw()
}
function licencesC3(){
 const list=model.pref21?.sim||[],en=englishSource28()
 return '<label for="pick5a">'+(en?'Indonesian driving licences (optional)':'Golongan SIM (opsional)')+'</label><div class="sim5a">'+simC3.map((s,i)=>list.includes(s)?'<button type="button" class="mini" aria-label="'+(en?'Remove':'Hapus')+' SIM '+s+'" onclick="changeSIMC3('+i+')">SIM '+s+' ×</button>':'').join('')+'</div>'+
 '<select id="pick5a" onchange="if(this.value)changeSIMC3(Number(this.value))" '+(list.length===simC3.length?'disabled':'')+'><option value="">'+(list.length===simC3.length?(en?'All selected':'Semua dipilih'):(en?'+ Add licence':'+ Tambah golongan SIM'))+'</option>'+simC3.map((s,i)=>list.includes(s)?'':'<option value="'+i+'">SIM '+s+'</option>').join('')+'</select>'
}
function changeSIMC3(i){
 const p=model.pref21??={},set=new Set(p.sim||[]),v=simC3[i]
 if(set.has(v))set.delete(v);else set.add(v)
 if(set.size)p.sim=simC3.filter(x=>set.has(x));else delete p.sim
 document.getElementById('sim5a').innerHTML=licencesC3()
 document.getElementById('pick5a').focus({preventScroll:true})
 refresh()
}
function reqC3(t,r){
 return [['nama','email','hp'],['school','degree'],['company','position','from',...(r.current?[]:['to'])],['skill'],['project'],['cert']][t]||[]
}
function periodC3(i,key,title){
 const r=at(i),id='input23-'+tab+'-'+i+'-'+key,ending=key==='to',life=tab===5
 const hidden=ending&&(life?r.to==='lifetime':r.current)
 const label=title+(reqC3(tab,r).includes(key)?tr(' (Wajib)',' (Required)'):'')
 const check=!ending?'':'<label class="tick"><input type="checkbox" '+(hidden?'checked ':'')+'onchange="'+(life?'setValidity283('+i+',this.checked)':"updateRecord(this,"+i+",'current')")+'">'+(life?tr('Berlaku seumur hidup','Valid for life'):tab===1?tr('Masih belajar','Currently studying'):tab===2?tr('Masih bekerja di sini','I currently work here'):tr('Masih aktif','Ongoing'))+'</label>'
 const [year,mo]=String(r[key]||'').split('-')
 const max=new Date().getFullYear()+(ending?30:0)
 const years=Array.from({length:max-1899},(_,n)=>String(max-n))
 if(/^\d{4}$/.test(year)&&!years.includes(year))years.unshift(year)
 const months=tr('Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')
 const select=(y,name,opts)=>'<select id="'+id+(y?'':'-mo')+'" aria-label="'+esc(label+' · '+name)+'" '+(!y&&!year?'disabled ':'')+'onchange="changePeriodC3('+i+',\''+key+'\')"><option value="">'+name+'</option>'+opts.map((s,n)=>{const v=y?s:String(n+1).padStart(2,'0');return '<option value="'+v+'" '+(v===(y?year:mo)?'selected':'')+'>'+s+'</option>'}).join('')+'</select>'
 return '<div class="periodC3"><strong>'+esc(label)+'</strong>'+check+(hidden?'':'<div>'+select(true,tr('Tahun','Year'),years)+select(false,tr('Bulan','Month'),months)+'</div>')+'</div>'
}
function changePeriodC3(i,k){
 const id='input23-'+tab+'-'+i+'-'+k,y=document.getElementById(id),m=document.getElementById(id+'-mo')
 m.disabled=!y.value
 if(!y.value)m.value=''
 at(i)[k]=y.value+(m.value?'-'+m.value:'')
 fold23(i);refresh();warnC()
}
function checkC3(){
 const en=englishSource28(),issues=[],used=new Set()
 const labels={nama:['Nama lengkap','Full name'],hp:['Nomor telepon','Phone'],email:['Email','Email'],school:['Sekolah','School'],degree:['Jenjang','Degree'],position:['Jabatan','Job title'],company:['Perusahaan','Company'],from:['Mulai','Start'],to:['Selesai','End'],skill:['Keahlian','Skill'],project:['Proyek atau organisasi','Project or organization'],cert:['Sertifikasi','Certificate']}
 const word=(a,b)=>en?b:a
 for(const t of [0,2,1,3,4,5]){
  const entries=t?model.rows[t+1]:[model.profile]
  entries.forEach((r,i)=>{
   if(t&&!Object.entries(r).some(([k,v])=>!['category','kind','en18','id28'].includes(k)&&(v===true||typeof v==='string'&&v.trim())))return
   used.add(t)
   const add=(key,title)=>issues.push({t,i,key,title:(t?word(steps[t],['','Education','Experience','Skills','Projects','Certificates'][t])+' '+(i+1)+' · ':'')+title})
   for(const k of reqC3(t,r))if(!String(r[k]||'').trim())add(k,labels[k][+en])
   if(!t&&r.email?.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email.trim()))add('email',word('Periksa email','Check email'))
   if(!t&&r.hp?.trim()&&(!/^[+\d ().-]+$/.test(r.hp.trim())||!/^\d{6,15}$/.test(r.hp.replace(/\D/g,''))))add('hp',word('Periksa nomor telepon','Check phone number'))
   if(r.from&&r.to&&r.to!=='lifetime'&&!r.current&&r.from.slice(0,Math.min(r.from.length,r.to.length))>r.to)add('to',word('Tanggal akhir mendahului awal','End precedes start'))
   if(t===2&&r.from&&r.from>new Date().toISOString().slice(0,7))add('from',word('Periksa tanggal mulai di masa depan','Check future start date'))
  })
 }
 if(model.summary?.trim())used.add(6)
 return {issues,used}
}
function hintG2(en,check=checkC3()){
 const {issues,used}=check
 if(issues.length)return en?'Some fields need review. You can still download your CV.':'Beberapa isian perlu diperiksa. CV tetap bisa diunduh.'
 const missing=[1,3,6].find(i=>!used.has(i))
 if(!missing)return ''
 const label=({1:['pendidikan','education'],3:['keahlian','skills'],6:['profil singkat','summary']})[missing][+en]
 return en?'Consider adding your '+label+'. You can still download your CV.':'Bagian '+label+' masih kosong. CV tetap bisa diunduh.'
}
function warnC(){
 const e=document.getElementById('warningC')
 if(!e)return
 const {issues,used}=checkC3(),en=englishSource28()
 document.querySelectorAll('.quickC button').forEach((b,j)=>{
  const group=groupsC[j],count=issues.filter(x=>group.includes(x.t)).length
  b.dataset.mark=count?'!':group.some(t=>used.has(t))?'✓':''
  b.setAttribute('aria-label',b.textContent+(count?' · '+count+(en?' to review':' perlu diperiksa'):b.dataset.mark?(en?' · Filled':' · Terisi'):''))
 })
 const list=tab>=6?issues:issues.filter(x=>x.t===tab)
 e.hidden=!list.length&&tab<6
 e.replaceChildren()
 if(!list.length){if(tab>=6){e.textContent=hintG2(en,{issues,used});e.hidden=!e.textContent;}return}
 e.append(en?'Review these fields when ready. You can continue.':'Periksa saat siap. Anda tetap bisa melanjutkan.')
 const links=document.createElement('div')
 for(const item of list){
  const b=document.createElement('button')
  b.type='button';b.textContent=item.title
  b.onclick=()=>{
   const {t,i,key}=item
   if(t)folded23.set(model.rows[t+1][i],true)
   move23(t)
   const field=document.getElementById('input23-'+t+'-'+i+'-'+key)
   if(field){field.closest('details')?.setAttribute('open','');field.focus({preventScroll:true});field.scrollIntoView({block:'center'})}
  }
  links.append(b)
 }
 e.append(links)
}

function summary7b(){
 const en=englishSource28(), heading=en?'Generate summary from CV':'Buat Ringkasan dari CV'
 const ctx={model,tab,lang,i:0,target:model,key:'summary',original:model.summary||'',heading,section:'Profil singkat',kind:model.kind,category:model.category}
 const r=model.rows
 const join=a=>a.filter(Boolean).join(' · ')
 const details=[model.profile.roleidn,...r[2].map(x=>join([x.degree,x.major,x.note])),...r[6].map(x=>x.cert),...r[5].map(x=>join([x.project,x.position]))]
 const mask=s=>{
  const name=(model.profile.nama||'').trim()
  return redact23A(name?s.split(name).join('[nama]'):s).trim()
 }
 const data=mask([evidence17({...model,summary:'',vacancy:''}),...details].filter(Boolean).join('\n'))
 if(!data)return show(heading,note('Isi jabatan, pendidikan, pengalaman, atau keahlian terlebih dahulu.'))
 if(!auth||!cfg.ai)return show(heading,auth?note('Layanan AI belum aktif.'):btn('Masuk',"d.close();login('profil')"))
 const text=data.length>2400?data.slice(0,2400).replace(/\s+\S*$/,''):data
 show(heading,'<div class="writing23a"><label>Data CV yang akan digunakan<textarea id="aiInput" maxlength="2400">'+esc(text)+'</textarea></label><label>Bahasa hasil<select id="aiLang23"><option value="id">Indonesia</option><option value="en" '+(en?'selected':'')+'>English</option></select></label>'+note('Periksa data dan hapus informasi pribadi sebelum dikirim ke AI. Ringkasan hanya berubah jika Anda memilih Terapkan. Hasil valid tetap dikenai biaya meski diabaikan.')+btn('Tinjau biaya','sendSummary7b()')+'</div>')
 window.sendSummary7b=async()=>{
  if(inFlight)return
  if(!validTarget23A(ctx))return changed23A()
  const text=mask($('#aiInput').value)
  if(text.length<3||text.length>2400)return noticeC5('Periksa kembali data CV.')
  const req={action:'summary',context:'cvSummary7b',output28:$('#aiLang23').value,text,consent:true,id:crypto.randomUUID()}
  inFlight=req
  show(heading,note('Menyiapkan ringkasan…')+btn('Batalkan','cancelAI()'))
  try{
   const res=await api('/ai',req)
   if(inFlight===req)validTarget23A(ctx)?reviewRewrite23A(ctx,res):changed23A()
  }catch(e){
   if(inFlight===req)show(heading,note(e.message==='declined'?'Pengiriman dibatalkan.':aiMessage15(e.message)))
  }finally{if(inFlight===req)inFlight=null;balance()}
 }
}
