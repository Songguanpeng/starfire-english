'use strict'
const player=(()=>{
 const get=id=>document.getElementById(id)
 const wx=/MicroMessenger/i.test(navigator.userAgent)
 const voice=get('native'),path='audio/8.mp3',route=wx?'B':'D'
 get('route').textContent=wx?'微信 · B':'系统播放器 · D'
 get('system').hidden=wx
 let ctx,source,serial=0,output,watchdog,url
 const packs={}
 window.clipPack={}
 function warm(unit){
  if(!wx && unit===6)return
  const key=wx?'mp3':unit
  if(!packs[key]){
   packs[key]=new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src=wx?'../town-sound/pack.js':'u'+unit+'.js'
    s.onload=resolve
    s.onerror=()=>{delete packs[key];reject(Error('pack'))}
    document.head.appendChild(s)
   })
   packs[key].catch(()=>{})
  }
  return packs[key]
 }
 function select(data){
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  if(url)URL.revokeObjectURL(url)
  url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))
  voice.src=url
 }
 if(!wx){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  select(window.sample[0])
 }
 warm(1)
 function stop(){
  serial++;clearTimeout(watchdog)
  voice.onplaying=voice.onerror=voice.onended=null;voice.pause()
  if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
  if(output)output.textContent=''
  output=null
 }
 function play(pathname,rate,el,description){
  stop()
  const id=serial
  output=el
  function report(text){if(id===serial)el.textContent=route+' · '+text}
  function fail(e){
   if(serial!==id)return
   clearTimeout(watchdog)
   report(e?.name==='NotAllowedError'&&!wx?'请点上方系统播放键':e?.message==='pack'?'录音加载失败，请重试':'播放失败 · '+(e?.name||e?.code||'请重试'))
  }
  const done=()=>{clearTimeout(watchdog);report('播放已结束 · '+description)}
  report('正在准备录音…')
  watchdog=setTimeout(()=>report('等待较久，可重试或继续游戏'),8500)
  function begin(){
   if(id!==serial)return
   const data=window.clipPack[pathname]||(pathname===path?window.sample[+wx]:null)
   if(!data)throw Error('pack')
   if(wx){
    const Engine=window.AudioContext||window.webkitAudioContext
    if(!Engine)throw {name:'不支持解码'}
    if(!ctx||ctx.state==='closed')ctx=new Engine()
    const resume=ctx.resume()
    const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
    Promise.all([resume,ctx.decodeAudioData(bytes.buffer)]).then(([,buffer])=>{
     if(serial!==id)return
     if(ctx.state!=='running')throw {name:'音频已被系统暂停'}
     source=ctx.createBufferSource();source.buffer=buffer;source.playbackRate.value=rate
     source.connect(ctx.destination);source.onended=done;source.start()
     clearTimeout(watchdog);report('播放中 · '+description)
    }).catch(fail)
   }else{
    select(data)
    voice.muted=false
    voice.defaultPlaybackRate=voice.playbackRate=rate
    voice.onplaying=()=>{clearTimeout(watchdog);report('播放中 · '+description)}
    voice.onended=done
    voice.onerror=()=>fail(voice.error)
    voice.play().catch(fail)
   }
  }
  try{
   if(pathname===path||window.clipPack[pathname])begin()
   else warm(window.unitMap[pathname]).then(begin).catch(fail)
  }catch(e){fail(e)}
 }
 get('try').onclick=()=>play(path,1,get('report'),'brother')
 get('quiet').onclick=()=>{stop();get('report').textContent='已停止'}
 return {stop,play,warm}
})()
