// The URL carries the layout so links also work when storage is blocked.
window.WX = (function () {
 const ua=navigator.userAgent, q=new URLSearchParams(location.search)
 const wechat=/MicroMessenger|WeChat/i.test(ua)
 const choice=['phone','tablet','desktop'].includes(q.get('device'))?q.get('device'):'auto'
 const size=Math.min(screen.width||innerWidth,screen.height||innerHeight)
 const pad=/iPad|Tablet|Pad\b/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)
 const mobile=/iPhone|iPod|Android|HarmonyOS|OpenHarmony|Mobile/i.test(ua)
 const auto=pad?'tablet':/Windows NT|CrOS|Linux x86_64/i.test(ua)&&!mobile?'desktop':mobile||navigator.maxTouchPoints&&size<1000?(size>=600?'tablet':'phone'):'desktop'
 const layout=choice==='auto'?auto:choice
 const label={phone:'手机',tablet:'平板',desktop:'电脑'}[layout]
 const effect=q.has('lite')?'lite':q.has('full')?'full':'auto'
 const slow=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')||navigator.deviceMemory<=3||navigator.hardwareConcurrency<=2
 const light=effect==='lite'||(effect==='auto'&&(slow||wechat||matchMedia('(prefers-reduced-motion: reduce)').matches))
 document.documentElement.dataset.device=layout
 function link(d,e){return '?device='+d+(e==='auto'?'':'&'+e)}
 return {wechat,choice,layout,label,light,effect,link}
})()
