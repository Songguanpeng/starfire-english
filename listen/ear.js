'use strict'
const $=id=>document.getElementById(id), audio=new Audio(), preview=new Audio()
audio.playsInline=preview.playsInline=true
const prefKey='sunnyBay.ear.1',custom=new Map(),names={e:'英语',c:'中文'}
const defaults={unit:'1',et:'3',ct:'3',er:'1',cr:'1',order:'ec',cycle:'all',gap:'0.5'}
let prefs={},db,queue=[],at=0,part=0,rep=0,lap=1,playing=false,paused=false,wait=0,epoch=0
let channel='e',draft=null,draftUrl='',recording=null,opening=false,limit=0,stream=null
const key=(w,lang)=>w.id+'-'+lang
const own=(w,lang)=>custom.get(key(w,lang))
const url=(w,lang)=>own(w,lang)?.url||(lang==='e'?(w.au?'../town/'+w.au:''):chinese[w.id]?.[0])
const langs=()=>[...$('order').value].filter(l=>times(l))
const times=l=>Number($(l+'t').value)
const topic=()=>words.filter(w=>+$('unit').value===6||w.u===+$('unit').value)
const missing=w=>['e','c'].filter(lang=>!url(w,lang)).map(l=>names[l])
const current=()=>queue[at]
function options(id,items){
 $(id).replaceChildren(...items.map(([v,label])=>new Option(label,v)))
}
options('unit',['家庭','去上学','学习','朋友','我的家','全部复习'].map((x,i)=>[i+1,'Unit '+(i+1)+' · '+x]))
for(const l of ['e','c']){
 options(l+'t',Array.from({length:11},(_,i)=>[i,i?i+' 遍':'不读']))
 options(l+'r',[.5,.65,.75,.85,1,1.15,1.25,1.5].map(v=>[v,v===1?'1× 正常':v+'×']))
}
try{prefs=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
const params=new URLSearchParams(location.search)
if(/^[1-6]$/.test(params.get('unit'))){prefs.unit=params.get('unit');delete prefs.pick}
function fill(o){
 for(const [id,val] of Object.entries(defaults)){
  $(id).value=o[id]??val
  if($(id).selectedIndex<0)$(id).value=val
 }
}
fill(prefs)
function remember(){
 let data={pick:current()?.id}
 for(const k of Object.keys(defaults))data[k]=$(k).value
 try{localStorage.setItem(prefKey,JSON.stringify(data))}catch{}
}
function controls(){
 const busy=opening||recording||!!draft
 $('start').disabled=!queue.length||busy
 $('start').textContent=playing?'暂停':paused?'继续播放':'▶ 开始磨耳朵'
 $('stop').hidden=!(playing||paused)
 $('prev').disabled=$('next').disabled=queue.length<2||busy
 $('pick').disabled=!queue.length||busy
 $('unit').disabled=$('defaults').disabled=$('recordLink').disabled=!!busy
 $('er').disabled=!times('e');$('cr').disabled=!times('c')
}
function show(note){
 const w=current()
 $('en').textContent=w?.w||'暂无可播词条'
 $('zh').textContent=w?.cn||'请补录或调整播放设置'
 $('icon').textContent=w?.icon||'🎧'
 $('where').textContent=w?'Unit '+w.u+' · '+(at+1)+' / '+queue.length:'磨耳朵'
 $('round').textContent=$('cycle').value==='once'?'播放一轮':'第 '+lap+' 轮'
 $('status').textContent=note
 for(const l of ['e','c'])$(l==='e'?'en':'zh').classList.toggle('active',playing&&langs()[part]===l)
 $('pick').value=w?.id??''
 controls()
}
function resetStep(){part=rep=0}
function interrupt(){
 epoch++;clearTimeout(wait);wait=0;audio.onended=audio.onerror=null;audio.pause();playing=false
}
function end(note='已停止'){
 interrupt();paused=false;resetStep();lap=1;show(note)
}
function pause(){
 if(!playing)return
 interrupt();paused=true;show('已暂停 · 继续时重读当前遍')
}
function refresh(id){
 end()
 const all=topic(),ls=langs()
 queue=ls.length?all.filter(w=>ls.every(l=>url(w,l))):[]
 at=Math.max(0,queue.findIndex(w=>w.id===+id))
 options('pick',queue.map(w=>[w.id,w.w+' · '+w.cn]))
 const msg=ls.length?'当前设置可播 '+queue.length+' / '+all.length+' 条。'+(queue.length<all.length?'自动跳过缺音词，可在下方补录。':''):'请至少选择一种语言。'
 $('coverage').textContent=msg
 $('missing').textContent='本单元录音清单 · '+all.filter(w=>missing(w).length).length+' 条需补录'
 $('list').replaceChildren(...all.map(w=>{
  const b=document.createElement('button'),s=document.createElement('small')
  b.textContent=w.w
  s.textContent=missing(w).length?'缺'+missing(w).join('、'):'中英齐全'
  b.append(s)
  b.onclick=()=>openStudio(w)
  return b
 }))
 show(queue.length?ls.map(l=>names[l]+' '+times(l)+' 遍').join(' · '):msg)
 remember()
}
function step(){
 const w=current(),ls=langs(),l=ls[part]
 if(!playing||!w||!l)return
 const token=++epoch,rate=+$(l+'r').value
 const src=url(w,l)
 const text=own(w,l)?'家长录音':l==='e'?w.v:chinese[w.id][1]
 show(names[l]+' '+(rep+1)+' / '+times(l)+' · '+text)
 const fail=()=>{if(token!==epoch)return;pause();show('播放失败，请检查音量和网络，再点继续或下一词。')}
 audio.onended=()=>{
  if(token!==epoch||!playing)return
  audio.onended=null
  if(++rep>=times(l)){
   rep=0
   if(++part>=ls.length){
    resetStep()
    if($('cycle').value==='one')lap++
    else if(at+1===queue.length){
     if($('cycle').value==='once'){at=0;end('本轮播放完毕');remember();return}
     at=0;lap++
    }else at++
    remember()
   }
  }
  wait=setTimeout(()=>{if(playing&&token===epoch)step()},Number($('gap').value)*1000)
 }
 audio.onerror=fail
 try{
  if(audio.getAttribute('src')!==src)audio.src=src
  else audio.currentTime=0
  audio.defaultPlaybackRate=audio.playbackRate=rate
  audio.preservesPitch=true
  Promise.resolve(audio.play()).catch(fail)
 }catch{fail()}
}
$('start').onclick=()=>{
 if(playing)return pause()
 if(!current())return
 preview.pause()
 playing=true;paused=false;step()
}
$('stop').onclick=()=>end()
function jump(index){
 const run=playing;end()
 at=(index+queue.length)%queue.length;remember()
 if(run){playing=true;step()}else show('准备播放')
}
$('pick').onchange=()=>jump($('pick').selectedIndex)
$('prev').onclick=()=>jump(at-1)
$('next').onclick=()=>jump(at+1)
for(const k of Object.keys(defaults))$(k).onchange=()=>{
 const id=current()?.id
 refresh(k==='unit'?undefined:id)
 if(k==='unit')entries()
}
$('defaults').onclick=()=>{fill(defaults);refresh();entries()}
function database(){
 return new Promise((ok,no)=>{
  const req=indexedDB.open('sunnyBay.parent.audio',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('voices')
  req.onerror=req.onblocked=()=>no()
  req.onsuccess=()=>{
   db=req.result
   const tx=db.transaction('voices'),cursor=tx.objectStore('voices').openCursor()
   cursor.onsuccess=()=>{
    const cur=cursor.result
    if(cur){
     const value=cur.value
     const blob=value instanceof Blob?value:new Blob([value.bytes],{type:value.mime})
     custom.set(cur.key,{blob,url:URL.createObjectURL(blob)})
     cur.continue()
    }
   }
   tx.oncomplete=ok;tx.onabort=no
  }
 })
}
async function write(k,blob){
 // Read before opening the transaction. WebKit can close idle transactions between awaits.
 const record=blob?{bytes:await blob.arrayBuffer(),mime:blob.type}:null
 return new Promise((ok,no)=>{
  const tx=db.transaction('voices','readwrite'),table=tx.objectStore('voices')
  tx.oncomplete=ok;tx.onabort=no
  if(record)table.put(record,k);else table.delete(k)
 })
}
const selected=()=>words[+$('entry').value]
const notice=s=>$('notice').textContent=s
function entries(id){
 const rows=topic()
 options('entry',rows.map(w=>[w.id,w.w+' · '+w.cn+(missing(w).length?'（缺'+missing(w).join('、')+'）':'')]))
 $('entry').value=(rows.find(w=>w.id===id)||rows.find(w=>missing(w).length)||rows[0]).id
 channel=url(selected(),'e')?'c':'e'
 studio()
}
function openStudio(w){
 if(recording||opening||draft)return
 end();entries(w?.id);$('studio').scrollIntoView({block:'start'})
}
$('recordLink').onclick=()=>openStudio(topic().find(w=>langs().some(l=>!url(w,l)))||current())
function studio(){
 preview.pause()
 const w=selected(),old=own(w,channel)
 const busy=opening||!!recording
 $('english').classList.toggle('on',channel==='e')
 $('chinese').classList.toggle('on',channel==='c')
 $('script').textContent=channel==='e'?w.w:w.cn
 $('source').textContent=old?'已使用家长录音':url(w,channel)?'已有真人示范，可另录一条替换':'待补录 · 一次只读一遍'
 $('rec').textContent=recording?'结束录音':opening?'正在打开麦克风':'开始录音'
 $('rec').disabled=opening||!!draft
 $('import').hidden=busy||!!draft
 $('entry').disabled=$('english').disabled=$('chinese').disabled=busy||!!draft
 $('preview').disabled=busy||(!draft&&!url(w,channel))
 $('edit').hidden=!draft
 $('manage').hidden=!old||!!draft||busy
 if(old){
  $('backup').href=old.url
  $('backup').download='unit'+w.u+'-'+w.id+'-'+channel+'.'+(old.blob.type.split('/')[1]||'audio').split(';')[0]
 }
 $('back').disabled=busy||!!draft
 notice(db?'':'本浏览器无法保存录音，请在系统浏览器打开。')
 controls()
}
$('entry').onchange=()=>{channel=url(selected(),'e')?'c':'e';studio()}
$('english').onclick=()=>{channel='e';studio()}
$('chinese').onclick=()=>{channel='c';studio()}
function discard(){
 preview.pause()
 if(draftUrl)URL.revokeObjectURL(draftUrl)
 draft=null;draftUrl=''
}
function stage(blob){
 discard()
 if(!blob||blob.size<200||blob.size>12*1024*1024){studio();notice('录音太短或文件超过 12 MB，请重试。');return}
 draft=blob;draftUrl=URL.createObjectURL(blob)
 studio();$('save').disabled=true
 notice('正在检查音频…')
 preview.onloadedmetadata=()=>{
  if(!draft)return
  $('save').disabled=!db
  notice(db?'请试听，确认后保存。':'本机无法保存，请使用系统浏览器。')
 }
 preview.onerror=()=>{if(draft){$('save').disabled=true;notice('无法播放这个文件，请改用 MP3 或 M4A。')}}
 preview.src=draftUrl;preview.preload='auto';preview.load()
}
function shutdown(){clearTimeout(limit);stream?.getTracks().forEach(t=>t.stop());stream=null}
function stopRec(){if(recording?.state==='recording')recording.stop();shutdown()}
$('rec').onclick=async()=>{
 if(recording){stopRec();return}
 end();preview.pause()
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia){notice('此浏览器不能录音，请用手机录音机录制后导入。');return}
 opening=true;studio()
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(document.hidden)throw Error()
  let rec=recording=new MediaRecorder(stream),parts=[]
  rec.ondataavailable=e=>parts.push(e.data)
  rec.onstop=()=>{
   if(recording!==rec)return
   recording=null;shutdown()
   stage(new Blob(parts,{type:rec.mimeType||parts[0]?.type||'audio/webm'}))
  }
  rec.onerror=()=>{shutdown();recording=null;studio();notice('录音中断，请重试或导入文件。')}
  rec.start();opening=false;studio();notice('正在录音，请读一遍，最长 30 秒。')
  limit=setTimeout(stopRec,30000)
 }catch{shutdown();opening=false;recording=null;studio();notice('麦克风无法使用，请检查授权，或用录音机录好再导入。')}
}
$('file').onchange=e=>{end();const f=e.target.files[0];e.target.value='';if(f)stage(f)}
$('preview').onclick=()=>{
 end();if(!draft)preview.src=url(selected(),channel)
 preview.currentTime=0;preview.play().catch(()=>notice('无法试听，请检查音频格式。'))
}
$('cancel').onclick=()=>{discard();studio()}
async function commit(blob){
 const w=selected(),lang=channel,k=key(w,lang)
 const old=custom.get(k)
 if(old&&!confirm(blob?'覆盖本机已有的家长录音？':'删除本机这条家长录音？'))return
 end();opening=true;preview.pause()
 $('save').disabled=$('cancel').disabled=$('remove').disabled=true
 try{
  await write(k,blob)
  if(old)URL.revokeObjectURL(old.url)
  if(blob)custom.set(k,{blob,url:URL.createObjectURL(blob)});else custom.delete(k)
  discard();opening=false
  refresh(w.id);entries(w.id);channel=lang;studio()
  notice(blob?'已保存在本机，可返回播放。':'已删除，恢复原有音源。')
 }catch(e){opening=false;notice('保存失败，请检查可用空间或换用系统浏览器。 '+e.name)}
 finally{$('save').disabled=$('cancel').disabled=$('remove').disabled=false}
}
$('save').onclick=()=>commit(draft)
$('remove').onclick=()=>commit(null)
$('back').onclick=()=>{preview.pause();window.scrollTo(0,0)}
function leave(){pause();preview.pause();stopRec()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
window.addEventListener('pagehide',leave)
async function init(){
 document.querySelector('main').inert=$('studio').inert=true
 try{await database()}catch{db=null}
 refresh(prefs.pick);entries()
 document.querySelector('main').inert=$('studio').inert=false
}
init()
