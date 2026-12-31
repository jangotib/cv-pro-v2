const english26=(()=>{
const questions=[["The courier ___ here yesterday.", "arriving", "arrived", "has arrived", "arrives"], ["Each of the machines ___ a serial number.", "have", "has", "having", "are"], ["We have worked together ___ March.", "during", "since", "until", "for"], ["Please avoid ___ confidential files by email.", "sending", "sent", "send", "to send"], ["If we had checked the stock, we ___ the shortage earlier.", "would have noticed", "notice", "would notice", "will notice"], ["The orders ___ by our team last night.", "have processed", "were processed", "are processing", "processed"], ["Could you tell me when the meeting ___ tomorrow?", "start", "will it start", "starts", "does start it"], ["By next Friday, she ___ here for ten years.", "will have worked", "is working", "has worked", "worked"], ["Neither the drivers nor the supervisor ___ available yesterday.", "are", "was", "were being", "have been"], ["Had the client replied sooner, we ___ the original deadline.", "have met", "can meet", "will meet", "could have met"], ["A deadline is the ___ date for submitting work.", "earliest possible", "original hiring", "suggested starting", "latest acceptable"], ["Please ___ the form by filling in every blank.", "confirm", "compare", "collect", "complete"], ["A colleague is someone you ___.", "work with", "sell goods to", "buy supplies from", "deliver mail to"], ["A postponed meeting will take place ___.", "earlier", "later", "twice", "as scheduled"], ["If a payment is overdue, its due date ___.", "was cancelled", "is unknown", "is tomorrow", "has passed"], ["A refund means the customer ___.", "receives a receipt only", "gets money back", "pays extra", "orders again"], ["A temporary post is intended to ___.", "continue indefinitely", "include a promotion", "require travel", "last for a limited time"], ["To delegate a task is to ___.", "repeat it", "assign it to someone else", "delay it", "cancel it"], ["The two figures differ. Please investigate the ___.", "forecast", "turnover", "consensus", "discrepancy"], ["A contingency plan describes how to ___.", "record past sales", "respond if things go wrong", "approve annual leave", "pay routine expenses"], ["When does registration close?", "Thursday at noon", "Friday at noon", "Wednesday at noon", "Wednesday at six"], ["Who needs approval?", "Trainers only", "Day shift staff only", "All staff", "Night shift staff"], ["What is the first step for damaged goods?", "Contact the driver", "Discard them", "Return them", "Take a photo"], ["What must be kept?", "Cash", "A replacement", "A packing list only", "Packaging"], ["Which employees can work remotely on Mondays?", "Only managers", "All new hires", "Only trainees", "Those who completed probation"], ["When should requests be submitted?", "By the preceding Thursday", "On Monday morning", "On Sunday", "After approval"], ["Which cost is excluded?", "Meals", "Train tickets", "Local rail fares", "Bus tickets"], ["What must accompany a claim?", "A meal plan", "Original receipts", "A passport", "A price estimate"], ["Why is the launch delayed?", "Demand fell", "The team resigned", "The client withdrew", "A test failed"], ["What remains unchanged?", "Release schedule", "Launch date", "Testing deadline", "Training schedule"], ["When will the visitors arrive?", "9:30", "10:00", "8:30", "9:00"], ["Where should the visitors be met?", "Room six", "Cafeteria", "Car park", "Lobby"], ["What needs to be ordered?", "Labels", "Boxes", "Packing tape", "Paper"], ["When can the supplier deliver?", "Today at noon", "Tonight", "Tomorrow morning", "Next week"], ["Which day is the workshop now scheduled for?", "Tuesday", "Friday", "Thursday", "Monday"], ["What should participants bring?", "A printed manual", "Lunch", "A projector", "A laptop"], ["What needs correcting?", "Invoice date", "Price", "Quantity", "Delivery address"], ["Who needs the corrected copy?", "Reception", "Sales", "Security", "Accounting"], ["How should airport passengers travel?", "Shuttle bus", "Morning train", "Metro", "Taxi"], ["How often does it leave?", "Every hour", "Every 10 minutes", "Every 30 minutes", "Every 20 minutes"]]
const texts=[
'Registration for Friday’s safety course closes at noon on Wednesday. Only night shift staff need approval from their supervisor.',
'If goods arrive damaged, take a photo before contacting the driver. Keep the packaging until the replacement arrives.',
'Employees who have completed probation may work remotely on Mondays. Send your request by the preceding Thursday.',
'We reimburse train and bus fares for local assignments. Meals are excluded. Attach original receipts to each claim.',
'The launch has been postponed because a safety test failed. Training will go ahead on the original dates.'
]
const tasks=['Write a 40–70 word email to a client. Reschedule a meeting, explain why and propose a new time.','In 50–90 words, describe a workplace problem, what you did and the outcome. You may use a fictional example.']
const parts=['Grammar','Vocabulary','Reading','Listening','Writing']
const levels=['Pemula','Dasar','Menengah','Menengah atas','Mahir']
const audio=i=>'<audio controls preload="metadata" style="width:100%" src="en26-'+i+'.mp3"></audio>'
let key,s,box,quote,history=[],busy26=false
const action='english_assessment'
const req=(op,data={})=>api('/english',{op,...data})
const button=(title,cmd)=>btn(title,'english26.'+cmd)
const save=()=>sessionStorage.setItem(key,JSON.stringify(s))
const clear=()=>{s=null;sessionStorage.removeItem(key)}
const put=h=>{if(box?.isConnected)box.innerHTML=h}
function page(){
 setTimeout(init,0)
 return panel('<section id="eng26" style="max-width:760px;margin:auto;overflow-wrap:anywhere">Memuat tes…</section>')
}
async function init(){
 const node=document.querySelector('#eng26')
 if(!node)return
 box=node
 if(!auth)return put('<h3>Tes Kemampuan Bahasa Inggris</h3><p>40 soal dan 2 tugas menulis · 30 menit. Masuk untuk melihat tarif dan riwayat.</p>'+btn('Masuk dengan Google',"login('tes')"))
 try{
 const user=(await client.getSession()).data.session.user.id
 if(!node.isConnected)return
 key='cvpro-v2-english-'+user;s=JSON.parse(sessionStorage.getItem(key)||'null')
 if(busy26)return put('Menunggu evaluasi…')
 if(s&&!s.sent&&!s.retry)return question()
 await home()
 }catch{put(note('Tes belum tersedia. Periksa koneksi dan instalasi 026C.')+button('Muat ulang','init()'))}
}
async function home(){
 const [q,h]=await Promise.all([api('/selection',{action}),req('history')])
 quote=q;history=h.rows
 if(s&&history.some(x=>x.id===s.id))clear()
 if(s?.sent)return put(note('Periksa riwayat setelah satu menit jika koneksi terputus. Batalkan hanya bila evaluasi tidak selesai.')+button('Periksa hasil','init()')+button('Batalkan evaluasi','cancel(true)'))
 const fee=q.unlimited?'Admin · 0 kredit':q.cost+' kredit AI'
 put('<h3>Tes Kemampuan Bahasa Inggris</h3><p>40 soal pilihan ganda dan 2 tugas menulis · 30 menit</p><p>Grammar, vocabulary, reading, listening dan writing. Periksa suara sebelum memulai.</p>'+audio(0)+
 note('Hasil berupa perkiraan untuk CV. Tes tidak mengukur speaking dan tidak menghasilkan sertifikat. Soal dapat berulang pada tes berikutnya.')+
 '<p>Saldo '+(q.unlimited?'∞':q.balance)+' kredit</p>'+
 (s?.retry?note('Jawaban tersimpan di tab ini. Reservasi sebelumnya dilepas. Coba evaluasi kembali tanpa mengulang soal.'):'')+
 (!q.unlimited&&q.balance<q.cost
   ? note('Tes membutuhkan '+q.cost+' kredit. Saldo Anda kurang '+(q.cost-q.balance)+' kredit.')+
     btn('Beli Kredit AI','topup14()')
   : q.labels.length?button((s?.retry?'Evaluasi ulang':'Mulai Tes')+' · '+fee,'start()'):note('Tes belum tersedia. Coba lagi nanti.'))+
 (s?.retry?button('Hapus jawaban','cancel()'):'')+
 '<h3>Riwayat hasil</h3>'+ (history.map((r,i)=>button(new Date(r.date).toLocaleString('id-ID')+' · '+(r.level||'Belum lengkap'),'result('+i+')')).join(' ')||'Belum ada hasil.'))
}
async function start(){
 if(busy26)return
 const {cost,labels}=quote
 if(!await askC(quote,'Mulai tes bahasa Inggris?','Kredit dicadangkan saat tes dimulai. Saat selesai atau waktu habis, nilai dan dua tulisan dikirim ke AI. Hindari data pribadi. Kredit dipotong setelah evaluasi berhasil.'))return
 busy26=true
 const retry=s?.retry,id=crypto.randomUUID()
 try{
 save()
 await req('begin',{id,cost,labels,consent:true})
 s={id,cost,labels,end:Date.now()+1800000,i:0,answers:retry?s.answers:Array(42).fill('')}
 save()
 }catch(e){if(e.message==='402'||e.message==='409')return home();noticeC5('Tes belum dimulai. Periksa saldo dan tarif terbaru.');return}
 finally{busy26=false}
 retry?finish(true):question()
}
function question(){
 const i=s.i,q=questions[i],a=s.answers[i],p=Math.floor(i/10)
 const intro=p===2?note(texts[Math.floor((i-20)/2)]):p===3?audio(1+Math.floor((i-30)/2)):''
 put('<div class="row between"><b>'+parts[p]+' · '+(i+1)+'/42</b><b id="clock26"></b></div><progress style="width:100%" max="42" value="'+s.answers.filter(Boolean).length+'"></progress>'+intro+
 (q?'<h3>'+esc(q[0])+'</h3>'+q.slice(1).map((t,j)=>'<label class="item" style="display:block;cursor:pointer"><input style="width:auto" type="radio" name="en26" '+(a===String(j)?'checked':'')+' onchange="english26.answer(this.value)" value="'+j+'"> '+esc(t)+'</label>').join(''):'<h3>'+tasks[i-40]+'</h3><textarea rows="8" maxlength="1200" oninput="english26.answer(this.value)">'+esc(a)+'</textarea>')+
 '<div class="row">'+(i?button('← Sebelumnya','move(-1)'):'')+(i<41?button('Berikutnya →','move(1)'):button('Kirim jawaban','finish()'))+'</div><p>'+button('Batalkan tes','cancel()')+'</p>')
 tick()
}
function answer(v){s.answers[s.i]=v;save();box.querySelector('progress').value=s.answers.filter(x=>x.trim()).length}
function move(n){s.i+=n;save();question();box.scrollIntoView()}
function tick(){
 if(!s||busy26||s.sent||s.retry||!box?.isConnected)return
 const seconds=Math.max(0,Math.ceil((s.end-Date.now())/1000)),clock=document.querySelector('#clock26')
 if(clock)clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 if(!seconds)finish(true)
}
setInterval(tick,1000)
async function cancel(keep=false){
 if(busy26||!await confirmC5('Batalkan proses ini?'))return
 busy26=true
 try{
 if(!s.retry){
 const r=await req('release',{id:s.id})
 if(keep&&r.state==='released'){s.sent=false;s.retry=true;save()}else clear()
 }else clear()
 await home()
 }catch{noticeC5('Periksa koneksi dan coba lagi.')}finally{busy26=false}
}
async function finish(auto=false){
 if(busy26||s.sent)return
 const missing=s.answers.findIndex(v=>!v.trim())
 if(!auto&&missing>=0){noticeC5('Lengkapi soal '+(missing+1));s.i=missing;save();return question()}
 if(!auto&&!await confirmC5('Kirim untuk evaluasi AI?'))return
 busy26=true
 try{
 if(s.answers.slice(40).some(t=>!t.trim())||s.answers.slice(0,40).filter(Boolean).length<30){
 await req('release',{id:s.id});clear();await home();noticeC5('Jawaban belum cukup. Reservasi dilepas.');return
 }
 s.sent=true;save();put(note('AI sedang mengevaluasi tulisan Anda. Mohon tunggu…'))
 const r=await req('submit',{...s,consent:true})
 if(r.report){clear();history.unshift(r.report);result(0)}
 else{if(r.state==='released'){s.sent=false;s.retry=true;save()}await home()}
 }catch{put(note('Status belum terkonfirmasi. Periksa hasil sebelum mengulang.')+button('Periksa hasil','init()'))}
 finally{busy26=false}
}
function result(i){
 const r=history[i]
 put('<h3>Hasil Tes Bahasa Inggris</h3>'+parts.map((n,j)=>'<p>'+n+' · '+(j===4?r.writing[0]+r.writing[1]+'/20':r.scores[j]+'/10')+'</p>').join('')+
 '<h3>Evaluasi AI</h3>'+[r.feedback,r.correction,r.tip].map(x=>'<p>'+esc(x)+'</p>').join('')+
 note('Estimasi internal berdasarkan tes ini. Percakapan belum diuji. Sesuaikan tingkat dengan kemampuan Anda.')+
 (r.level?'<label>Bahasa Inggris<select id="level26">'+levels.map(l=>'<option '+(r.level===l?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+button('Terapkan ke CV','apply()') :note('Bukti belum cukup untuk menyarankan tingkat bahasa. Gunakan pilihan manual di CV.'))+button('Riwayat & tes baru','init()'))
}
async function apply(){
 const level=document.querySelector('#level26').value,rows=model.rows[4]
 if(!await confirmC5('Gunakan Bahasa Inggris — '+level+' pada draf CV aktif?'))return
 let r=rows.find(v=>/^(bahasa inggris|english)(?:\s*\(.*\))?$/i.test(v.skill?.trim()))
 if(!r){r={skill:'Bahasa Inggris'};rows.push(r)}
 r.category='language';r.level=level
 r.en18??={};r.en18.skill={src:r.skill,text:'English',manual:true}
 if(legacy18(4))noticeC5('Periksa keahlian versi Inggris yang disunting manual. Teks tersebut dipertahankan.')
 sync();tab=3;go('editor')
}
return {page,init,start,answer,move,cancel,finish,result,apply}
})()
