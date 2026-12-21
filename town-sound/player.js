'use strict'
const player=(()=>{
 const get=id=>document.getElementById(id)
 const methods={inline:'A · 内置录音',buffer:'B · 解码播放',link:'C · 在线录音'}
 const path='audio/8.mp3',voice=get('native')
 const setting='sunnyBay.sound.route.1'
 let method='inline',ctx,source,serial=0,output,watchdog
 try{const s=localStorage.getItem(setting);if(Object.hasOwn(methods,s))method=s}catch{}
 const ua=navigator.userAgent
 const os=ua.match(/OS (\d+[_\d]*)/)?.[1]?.replace(/_/g,'.')
 get('device').textContent=[/MicroMessenger/i.test(ua)?'微信内置浏览器':/Safari/i.test(ua)&&!/(Chrome|CriOS|FxiOS)/i.test(ua)?'Safari':'浏览器',os?'系统 '+os:'','只在本机保存选择'].filter(Boolean).join(' · ')
 function mark(){
  get('route').textContent=methods[method]
  document.querySelectorAll('[data-method]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===method)))
  get('use').textContent='用 '+methods[method][0]+' 进游戏'
 }
 function stop(){
  serial++;clearTimeout(watchdog)
  voice.onplaying=voice.onerror=voice.onended=null;voice.pause()
  if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
  if(output)output.textContent=''
  output=null
 }
 function play(pathname,rate,el,description){
  stop()
  output=el
  const id=serial,mode=method
  function report(text){if(id===serial)el.textContent=methods[mode][0]+' · '+text}
  function fail(e){
   if(id!==serial)return
   const reason=e?.name==='NotAllowedError'?'浏览器没有允许播放':e?.message==='pack'?'录音包未就绪，请稍后重试':'未能播放（'+(e?.name||e?.code||'加载失败')+'）'
   stop();el.textContent=methods[mode][0]+' · '+reason+'。请展开试音，换一种方式。'
  }
  const done=()=>{if(id!==serial)return;clearTimeout(watchdog);report('播放已结束 · '+description)}
  report('加载中…')
  watchdog=setTimeout(()=>{if(id===serial)fail({name:'等待超时'})},8500)
  try{
   const data=window.clipPack?.[pathname]||(pathname===path?window.testClip:null)
   if(mode!=='link'&&!data)throw Error('pack')
   if(mode==='buffer'){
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
    voice.muted=false;voice.src=mode==='link'?'../town/'+pathname:'data:audio/mpeg;base64,'+data
    voice.defaultPlaybackRate=voice.playbackRate=rate;voice.preservesPitch=true
    voice.onplaying=()=>{clearTimeout(watchdog);report('播放中 · '+description)}
    voice.onended=done;voice.onerror=()=>fail(voice.error)
    Promise.resolve(voice.play()).catch(fail)
   }
  }catch(e){fail(e)}
 }
 get('tests').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  method=b.dataset.method;mark()
  try{localStorage.setItem(setting,method)}catch{}
  play(path,1,get('report'),'brother')
 }
 get('native').parentElement.ontoggle=e=>{
  if(e.target.open){stop();voice.src='../town/'+path;voice.playbackRate=1}
 }
 get('quiet').onclick=()=>{stop();get('report').textContent='已停止'}
 get('use').onclick=()=>{stop();get('test').open=false;window.scrollTo(0,0)}
 mark()
 return {play,stop}
})()
