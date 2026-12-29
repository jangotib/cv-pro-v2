// Local evidence is rendered only in the review dialog. No new provider call.
const damaged27=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFD\uD800-\uDFFF]/u
const unicode27=n=>'U+'+Number(n).toString(16).toUpperCase().padStart(4,'0')
function focus27(el,start,len){
 el.focus()
 el.setSelectionRange(start,start+len)
 const mirror=el.cloneNode(false)
 mirror.removeAttribute('id')
 mirror.style.cssText+=';position:absolute;visibility:hidden;min-height:0;height:0;width:'+el.offsetWidth+'px'
 el.after(mirror);mirror.value=el.value.slice(0,start+len)
 el.scrollTop=mirror.scrollHeight-el.clientHeight/2
 mirror.remove();el.scrollIntoView({block:'center'})
}
function marked27(text,term,at){
 if(!term)return esc(text)
 const word=/^[a-z ]+$/i.test(term)
 const i=at??(word?(new RegExp('\\b'+term+'\\b','i').exec(text)?.index??-1):text.toLowerCase().indexOf(term.toLowerCase()))
 if(i<0)return esc(text)
 return esc(text.slice(0,i))+'<mark style="background:#ffedaa;color:#452800">'+esc(text.slice(i,i+term.length).replace(damaged27,'�'))+'</mark>'+esc(text.slice(i+term.length))
}
function sourceCheck27(label,text,save){
 const match=/__CV\d+__/i.exec(text)||damaged27.exec(text)
 if(!match)return false
 const reserved=match[0].length>1
 const reason=reserved?'Kode '+match[0]+' dipakai aplikasi untuk melindungi data.':'Ada karakter yang tidak terbaca ('+unicode27(match[0].charCodeAt(0))+').'
 const line=text.slice(0,match.index).split('\n').length
 show('Periksa teks sumber',note(esc(label)+' · Baris '+line+'<br>'+esc(reason)+' Ketik ulang bagian yang ditandai sesuai dokumen asli. Teks belum dikirim ke AI.')+
 '<p style="overflow-wrap:anywhere">'+marked27(text,match[0],match.index)+'</p><label>Perbaiki teks Indonesia<textarea id=sourceFix27 style="width:100%;min-height:130px">'+esc(text)+'</textarea></label>'+btn('Simpan perbaikan','saveSource27()'))
 const el=$('#sourceFix27')
 el.value=text
 focus27(el,match.index,match[0].length)
 window.saveSource27=()=>{
  const value=el.value
  if(!value.trim())return alert('Isi teks terlebih dahulu.')
  if(!sourceCheck27(label,value,save))save(value)
 }
 return true
}
function reviewCheck27(el,part,label,min=1){
 const text=el.value.trim(),offset=el.value.indexOf(text),lines=text.split('\n'),original=part.text.split('\n')
 const tell=(why,how,start=0,len=1)=>{
  const line=text.slice(0,start).split('\n').length
  const hint=document.createElement('div')
  hint.id='reviewHint27';hint.setAttribute('role','alert')
  hint.style='background:#fff4d9;color:#563506;border-radius:10px;padding:12px;overflow-wrap:anywhere'
  hint.textContent=label+' · Baris '+line+'. '+why+' '+how+' Teks belum dikirim ke AI.'
  el.before(hint);focus27(el,offset+start,len)
  return false
 }
 $('#reviewHint27')?.remove()
 const bad=damaged27.exec(text)
 if(bad)return tell('Karakter tidak terbaca ('+unicode27(bad[0].charCodeAt(0))+').','Ketik ulang karakter yang ditandai.',bad.index)
 if(text.length<min)return tell('Teks terlalu pendek.','Isi minimal '+min+' karakter.')
 if(text.length>2400||lines.length>55)return tell('Bagian ini berisi '+text.length+' karakter dan '+lines.length+' baris.','Ringkas sumber menjadi maksimal 2.400 karakter dan 55 baris.',Math.min(2400,lines.slice(0,55).join('\n').length))
 const contact=/@|https?:|www\.|(?:\+?\d[ .()-]*){8,}/i.exec(text)
 if(contact)return tell('Pola ini menyerupai kontak atau tautan.','Hapus data kontak dari salinan yang akan dikirim.',contact.index,contact[0].length)
 let start=0
 for(let i=0;i<lines.length;i++){
  const s=lines[i]
  if(!s.trim())return tell('Ada baris kosong.','Pulihkan baris asli atau hapus baris tambahan.',start)
  if(lines.length===original.length){
   const a=original[i].match(/__CV\d+__/g)||[],b=[...s.matchAll(/__CV\d+__/g)]
   const j=Array.from({length:Math.max(a.length,b.length)},(_,n)=>n).find(n=>a[n]!==b[n]?.[0])
   if(j!==undefined)return tell('Penanda berubah atau bergeser.',a[j]?'Kembalikan '+a[j]+' pada urutan '+(j+1)+'.':'Hapus penanda tambahan '+b[j][0]+'.',start+(b[j]?.index||0),b[j]?.[0].length||s.length)
  }
  start+=s.length+1
 }
 if(lines.length!==original.length){
  const diff=original.findIndex((s,i)=>lines[i]!==s)
  const i=diff<0?original.length:diff
  return tell('Jumlah baris berubah dari '+original.length+' menjadi '+lines.length+'.','Kembalikan pemisah baris seperti semula. Periksa perubahan pertama di sini.',Math.min(text.length,lines.slice(0,i).join('\n').length+(i?1:0)),lines[i]?.length||0)
 }
 return true
}
function diagnosis27(code,detail,part,sent){
 const info=detail||{},kind=info.kind
 const tokens=[...sent.matchAll(/__CV(\d+)__/g)]
 const value=i=>part.originals[tokens[i]?.[1]]
 let term='',at,why=translationMessage27(code),how='Coba lagi atau isi sendiri terjemahan yang sesuai dengan sumber.'
 if(code==='TR_TOKENS'&&kind){
  term=value(info.index)||''
  // Use the actual marker occurrence, even if the value repeats.
  const token=tokens[info.index]
  if(token)at=sent.slice(0,token.index).replace(/__CV(\d+)__/g,(_,i)=>part.originals[i]??_).length
  why=({missing:'AI menghilangkan penanda untuk “'+term+'”.',duplicate:'AI mengulang penanda untuk “'+term+'”.',order:'Urutan “'+term+'” dan “'+value(info.other)+'” berubah.',unknown:'AI menambahkan penanda yang tidak dikenal.'})[kind]||why
  how='Pertahankan semua angka, nama, dan kode teknis sesuai sumber. Gunakan nilai aslinya saat mengisi manual.'
 }else if(code==='TR_LANGUAGE'&&info.term){
  term=info.term
  const tip=({'per years':'per year','per months':'per month','to increased':'to increase',menyusun:'prepare / prepared',mengelola:'manage / managed',dengan:'with',berpengalaman:'experienced',pengalaman:'experience',keuangan:'finance',magang:'internship',laporan:'report',tahun:'year / years',dan:'and'})[term]
  why='Jawaban AI memuat “'+term+'”. Frasa ini terdeteksi sebagai bahasa Indonesia atau bentuk Inggris yang kurang sesuai.'
  how=(typeof tip==='string'?'Pertimbangkan “'+tip+'” sesuai konteks. ':'Terjemahkan frasa sesuai konteks kalimat. ')+'Jika bagian dari nama resmi, pertahankan namanya secara manual.'
 }else if(code==='TR_NUMBERS'&&kind){
  if(info.expected==='0'&&(sent.match(/\bnol\b/gi)||[]).length===1)term='nol'
  why='Nilai pertama yang berbeda setelah normalisasi. Sumber '+(info.expected??'tidak ada')+', jawaban AI '+(info.actual??'tidak ada')+'.'
  if(kind==='count')why+=' Jumlah nilai yang diperiksa berubah dari '+info.sourceCount+' menjadi '+info.outputCount+'.'
  how='Cocokkan jumlah, satuan, dan bilangan yang ditulis dengan kata.'+(term?' Pertahankan makna “nol” dengan “zero” atau padanan yang setara.':'')
 }else if(code==='TR_SCOPE'){
  why=({metric:'Hubungan antara angka dan pencapaian berubah. Periksa nilai awal, nilai akhir, dan besar perubahan.',target:'AI mengubah persentase pencapaian target menjadi persentase kelebihan target.',lead:'AI menyebut peran memimpin yang belum terkonfirmasi di sumber.',intern:'Keterangan magang tidak terdeteksi dalam jawaban AI.',permanent:'AI mengubah status magang menjadi pekerjaan tetap atau penuh waktu.',finalYear:'Keterangan mahasiswa tingkat akhir tidak terdeteksi.',thesis:'AI menambahkan sidang skripsi atau tesis tanpa dukungan sumber.',graduated:'Susunan “graduated year” kurang alami.',interning:'Susunan “experienced in interning” kurang alami.'})[kind]||why
  how=kind==='metric'?'Gunakan from untuk nilai awal, to untuk hasil akhir, by untuk besarnya perubahan dan by up to untuk batas perubahan.':kind==='target'?'Gunakan achieved …% of the target untuk menyatakan pencapaian.':'Sesuaikan status pendidikan, jabatan, dan tanggung jawab dengan fakta di dokumen.'
 }else if(code==='TR_SYMBOL'&&info.unicode!=null){
  why='Jawaban AI mengandung karakter rusak ('+unicode27(info.unicode)+').'
 }else if(code==='TR_CONTENT'){
  why=({empty:'AI mengembalikan baris kosong.',long:'Baris jawaban AI melebihi 3.000 karakter.',contact:'Terdeteksi pola kontak atau tautan dalam jawaban AI.'})[kind]||why
 }else if(code==='TR_LINES'&&info.expected!=null){
  why='AI mengembalikan '+info.actual+' dari '+info.expected+' baris yang diminta. Posisi baris tidak bisa dicocokkan.'
 }else if(code==='TR_FORMAT'&&kind==='subject'){
  why='Jawaban AI mencampur subjek dan badan email.';how='Isi hanya badan email. Subjek dikelola terpisah.'
 }else if(!/^TR_/.test(code)||code==='TR_FORMAT'){
  how='Lokasi kesalahan pada teks belum dapat dipastikan. Biarkan sumber tetap seperti semula dan coba lagi nanti.'
 }
 return {term,at,why,how}
}
function card27(id,label,code,detail,part,sent){
 const {term,at,why,how}=diagnosis27(code,detail,part,sent)
 const source=sent.replace(/__CV(\d+)__/g,(_,i)=>part.originals[i]??_)
 const tag=/^TR_[A-Z]+$/.test(code)?'Jawaban AI':'Layanan terjemahan'
 return '<article style="padding:15px;border:1px solid #d2dafa;border-radius:14px;margin:12px 0;overflow-wrap:anywhere;line-height:1.5"><b>'+esc(label)+'</b>'+
 '<p style="white-space:pre-wrap">'+marked27(source,term,at)+'</p><strong>'+tag+'</strong> · '+esc(why)+
 '<p><b>Saran</b> · '+esc(how)+'</p>'+(!why.includes(code)&&/^TR_[A-Z]+$/.test(code)?'<small>'+esc(code)+'</small>':'')+
 '<details><summary>Isi terjemahan manual</summary><label>Bahasa Inggris<input type="text" maxlength="3000" autocomplete="off" style="width:100%" id="manual27-'+id+'"></label></details></article>'
}
function useManual27(rows,apply){
 const values=[]
 for(const row of rows){
  const el=$('#manual27-'+row.id),s=el?.value.trim()
  if(!s)continue
  if(/__CV\d+__/i.test(s)||damaged27.test(s)){
   el.closest('details').open=true;el.focus()
   return alert('Ganti kode internal atau karakter rusak dengan teks sebenarnya.')
  }
  values.push([row,s])
 }
 if(!values.length)return alert('Buka “Isi terjemahan manual” dan tulis terjemahannya terlebih dahulu.')
 apply(values)
}
