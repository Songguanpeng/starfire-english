'use strict'
const $=id=>document.getElementById(id),app=$('app'),key='sunnyBay.listen.units.v1'
const units=[['Family','家庭','🏡','#ffe2ad'],['Going to school','去上学','🎒','#d8eafd'],['Learning','学习','📚','#e7dcfa'],['Friends','朋友','🪁','#f9dde1'],['My home','我的家','🛋️','#d3efe2'],['Review','综合复习','🚂','#ffe6a0']]
const labels=['词卡','看英选意','看意选英','听音选意','拼装','跟读','手写']
let db={seen:{},done:{},wrong:{},score:0,last:1}
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let unit=1,cat='',compare='mix',difficulty=2,mode=0,deck=[],pos=0,w,locked=false,tries=0,wins=0,tiles=[],built=[],marks=[],review=false
const voice=new Audio()
voice.setAttribute('playsinline','')
function save(){
 $('stars').textContent='★ '+db.score
 try{localStorage.setItem(key,JSON.stringify(db))}catch{$('stars').textContent+=' · 仅本次'}
}
function stop(){voice.pause();voice.onended=voice.onerror=null}
function play(kind){
 stop()
 const url=kind==='spell'?w.spell:kind==='slow'&&w.slow?w.slow:w.au
 if(!url)return
 const info=$('note')
 info.textContent=(kind==='spell'?'逐字母读 · ':kind==='slow'?'慢读 · ':'正常读 · ')+(mode===3&&!locked?'听一听':w.v)
 voice.src='../town/'+url
 voice.preservesPitch=true
 voice.playbackRate=kind==='slow'&&!w.slow?.76:1
 voice.onended=()=>info.textContent=''
 voice.onerror=()=>info.textContent='加载失败，请再点一次'
 Promise.resolve(voice.play()).catch(e=>{if(e.name!=='AbortError')info.textContent='请点读音按钮重试'})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();save()}})
window.addEventListener('pagehide',stop)
const btn=(s,a,v='',c='')=>'<button class="'+c+'" data-act="'+a+'" data-val="'+v+'">'+s+'</button>'
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pool=u=>words.filter(x=>u===6||x.u===u)
const lesson=()=>pool(unit).filter(x=>(!cat||x.cat===cat)&&(!review||db.wrong[x.id]))
const name=()=>review?'错词本':'Unit '+unit+' · '+units[unit-1][1]
function goTop(){window.scrollTo(0,0)}
function home(){
 stop();save();review=false
 app.innerHTML='<div class="banner"><div class="art"></div><h1>晴湾镇 · 单元英语</h1><p>三年级上册　5 个单元 · 98 个词条</p>'+btn((Object.keys(db.seen).length?'继续':'出发')+' · Unit '+db.last,'unit',db.last,'start')+'</div><div class="section"><h2>选一站，开始练习</h2>'+btn('错词本 · '+Object.keys(db.wrong).length,'errors')+'</div><section class="grid">'+units.map(([en,cn,ico,color],i)=>{
 let group=pool(i+1),n=group.filter(x=>db.done[x.id]).length
 return btn('<small style="--tone:'+color+'">UNIT '+(i+1)+'</small><span class="pin">'+ico+'</span><b>'+en+'</b><span class="zh">'+cn+' · 已练 '+n+'/'+group.length+'</span><progress max="'+group.length+'" value="'+n+'"></progress>','unit',i+1,'stop')
 }).join('')+'</section><p id="notice" class="center" role="status"></p>'
 goTop()
}
function select(id,pairs,value){return '<select id="'+id+'" aria-label="'+({topic:'词类',level:'难度',kind:'选项类型'})[id]+'">'+pairs.map(([v,s])=>'<option value="'+v+'" '+(v==value?'selected':'')+'>'+s+'</option>').join('')+'</select>'}
function menu(){
 stop()
 let cats=[...new Set(pool(unit).filter(x=>!review||db.wrong[x.id]).map(x=>x.cat))]
 if(!cats.includes(cat))cat=''
 let list=lesson()
 if(!list.length){home();$('notice').textContent='错词已复习完，去下一站吧！';return}
 app.innerHTML='<div class="row">'+btn('返回地图','home')+'<h2>'+name()+'</h2></div><div class="card"><h2>'+(review?'再试一次':units[unit-1][0])+'</h2><div class="options">'+select('topic',[['','全部词类'],...cats.map(c=>[c,c])],cat)+select('kind',[['mix','跨类选择'],['same','同类辨析']],compare)+select('level',[[2,'简单 · 2 选 1'],[3,'中等 · 3 选 1'],[4,'困难 · 4 选 1'],[5,'非常困难 · 5 选 1']],difficulty)+'</div><p>每轮最多 6 题。'+(compare==='same'?'只用同类选项，不足时减少选项，跳过没有同类的词。':'干扰项取自本单元其他类别。')+' 听音只出有真人整词录音的题。</p><div class="options"><a class="gold" href="./?unit='+unit+'">🎧 磨耳朵</a>'+labels.map((l,i)=>btn(l,'mode',i,i===1?'primary':'opt')).join('')+'</div><p id="notice"></p></div><div class="section"><h2>点词看卡片</h2><span>'+list.length+' 条 · '+list.filter(x=>x.au).length+' 条可听</span></div><div class="stack">'+list.map(x=>btn('<span class="icon">'+x.icon+'</span>'+x.w+(db.done[x.id]?'<i>✓</i>':''),'card',x.id)).join('')+'</div>'
}
function alternatives(x){
 const others=shuffle(pool(unit).filter(y=>y.id!==x.id&&y.cn!==x.cn&&y.w!==x.w))
 if(compare==='same')return others.filter(y=>y.cat===x.cat)
 const seen=new Set([x.cat])
 return others.filter(y=>!seen.has(y.cat)&&seen.add(y.cat))
}
function start(m,id){
 mode=m;deck=lesson()
 if(m===3)deck=deck.filter(x=>x.au)
 if(m>=1&&m<=3)deck=deck.filter(x=>alternatives(x).length)
 if(!deck.length){$('notice').textContent='当前组合没有可出的题，换个词类、选项类型或玩法吧。';return}
 if(m!==0)deck=shuffle(deck).sort((a,b)=>Number(!!db.done[a.id])-Number(!!db.done[b.id])).slice(0,6)
 pos=id===undefined?0:deck.findIndex(x=>x.id===id);wins=0
 draw()
}
function soundPanel(){
 const audio=w.au?btn('▶ 正常读','play','normal')+btn('慢读','play','slow'):'<small>暂无整词录音，可和家长对读</small>'
 return '<div class="audio">'+audio+(mode!==3||locked?btn('逐字母','play','spell'):'')+btn('停止','stop')+'</div><p id="note" aria-live="polite"></p>'
}
function draw(){
 stop();locked=false;tries=0;w=deck[pos];db.seen[w.id]=1;save()
 let title='<div class="row">'+btn('换玩法','menu')+'<b>'+labels[mode]+' · '+(pos+1)+' / '+deck.length+'</b><small>'+name()+'</small></div>'
 let body=''
 if([0,5].includes(mode)){
  body='<span class="tag">Unit '+w.u+' · '+w.cat+'</span><div class="big">'+w.icon+'</div><h1 class="prompt">'+w.w+'</h1><h2>'+w.cn+'</h2>'+(w.w!==w.v?'<p>本卡读音或字母练习选用 '+w.v+'</p>':'')+soundPanel()
  if(mode===0)body+='<div class="audio">'+btn('上一张','prev')+btn(pos===deck.length-1?'回到词表':'下一张','next','','gold')+'</div>'
  else body+='<p>自己读一遍，请家长核对。</p><div class="audio">'+btn('还要练','retry')+btn('已读对','self','','primary')+'</div>'
 }else if(mode<=3){
  const choices=shuffle([w,...alternatives(w).slice(0,difficulty-1)])
  body='<span class="tag">'+(compare==='same'?'同类辨析':'跨类选择')+' · '+choices.length+' 选 1</span><h1 class="prompt">'+(mode===3?'听一听，选出意思':mode===1?w.w:w.cn)+'</h1>'+(mode===2?'':soundPanel())+'<div class="target">'+choices.map(x=>btn(mode===2?x.w:x.cn,'answer',x.id)).join('')+'</div>'
 }else if(mode===4){
  let phrase=w.v.includes(' ')
  tiles=shuffle(phrase?w.v.split(' '):[...w.v])
  if(tiles.length>1&&tiles.join(phrase?' ':'')===w.v)tiles.push(tiles.shift())
  built=[]
  body='<h2>'+w.cn+'</h2><p>'+(phrase?'把句子或短语排好':'按顺序拼出单词')+(w.w!==w.v?' · 练习 '+w.v:'')+'</p><div id="built"></div><div class="tiles">'+tiles.map((c,j)=>btn(c,'tile',j)).join('')+'</div><div class="audio">'+btn('撤销','undo')+btn('提示','hint')+btn('检查','check','','gold')+'</div>'
 }else{
  body='<h2>'+w.cn+'</h2><p>用手指或笔书写，完成后再对照。</p>'+soundPanel()+'<canvas id="pad" width="1200" height="320"></canvas><div class="audio">'+btn('清空','clear')+btn('对照单词','show','','primary')+'</div><div id="judge"></div>'
 }
 app.innerHTML=title+'<progress max="'+deck.length+'" value="'+(pos+1)+'"></progress><section class="card center">'+body+'<div class="feedback" id="feedback" aria-live="polite"></div></section>'
 if(mode===4)showBuilt()
 if(mode===6)hand()
 if(mode===3)play('normal')
 goTop()
}
function hand(){
 const pad=$('pad'),ctx=pad.getContext('2d')
 let ink=false
 function line(e,begin){
  const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)*pad.width/r.width,y=(e.clientY-r.top)*pad.height/r.height
  if(begin){ctx.beginPath();ctx.moveTo(x,y)}
  ctx.lineTo(x+.1,y);ctx.strokeStyle='#175a63';ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke()
 }
 pad.onpointerdown=e=>{ink=true;pad.setPointerCapture?.(e.pointerId);line(e,true)}
 pad.onpointermove=e=>{if(ink)line(e,false)}
 pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=()=>ink=false
}
const made=()=>built.map(j=>tiles[j]).join(w.v.includes(' ')?' ':'')
function showBuilt(){
 $('built').textContent=made()||'＿'
 document.querySelectorAll('.tiles button').forEach((b,i)=>b.disabled=built.includes(i))
}
function miss(msg){
 tries++;db.wrong[w.id]=true;save();$('feedback').textContent=msg
}
function win(b){
 if(locked)return
 locked=true
 if(!tries){wins++;db.score++;delete db.wrong[w.id]}
 db.done[w.id]=true;save()
 document.querySelectorAll('.card button').forEach(el=>{if(!['play','stop'].includes(el.dataset.act))el.disabled=true})
 if(b)b.classList.add('right')
 $('feedback').className='feedback ok'
 $('feedback').innerHTML='<h3>'+(tries?'再练一次就更熟了':'★ 答对了')+'</h3>'+w.w+' · '+w.cn+'<br>'+btn(pos+1===deck.length?'查看结果':'下一题','next','','gold')
 if(w.au&&mode!==5&&mode!==6){if(!$('note'))$('feedback').insertAdjacentHTML('beforeend','<div id="note"></div>');play('normal')}
 let r=(b||$('feedback')).getBoundingClientRect()
 for(let j=0;j<10;j++){
  const star=document.createElement('span');star.className='pop';star.textContent='★'
  star.style.cssText='top:'+(r.top+r.height/2)+'px;left:'+(r.left+r.width/2)+'px;--x:'+Math.sin(j*.628)*103+'px;--y:'+(Math.cos(j*.628)*79-60)+'px'
  document.body.append(star);setTimeout(()=>star.remove(),740)
 }
}
function next(){
 if(++pos<deck.length)return draw()
 if(mode===0)return menu()
 stop()
 app.innerHTML='<div class="card center"><div class="big">🏅</div><h1>到站啦！</h1><p>完成 '+deck.length+' 题 · 首次独立答对 '+wins+' 题</p><div class="audio">'+btn('换玩法','menu')+btn('回地图','home','','primary')+'</div></div>';goTop()
}
$('home').onclick=home
app.onchange=e=>{
 const t=e.target
 if(t.id==='topic')cat=t.value
 if(t.id==='kind')compare=t.value
 if(t.id==='level')difficulty=Number(t.value)
 menu()
}
app.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const a=b.dataset.act,v=b.dataset.val,n=Number(v)
 switch(a){
 case 'home':home();break
 case 'unit':unit=n;cat='';review=false;db.last=unit;save();menu();goTop();break
 case 'errors':if(!Object.keys(db.wrong).length){b.textContent='还没有错词';break}review=true;unit=6;cat='';menu();goTop();break
 case 'card':start(0,n);break
 case 'mode':start(n);break
 case 'menu':menu();goTop();break
 case 'next':next();break
 case 'prev':pos=(pos+deck.length-1)%deck.length;draw();break
 case 'play':play(v);break
 case 'stop':stop();$('note').textContent='';break
 case 'answer':if(n===w.id)win(b);else{b.disabled=true;b.classList.add('wrong');miss('再想一想。'+words[n].w+' 是“'+words[n].cn+'”。')}break
 case 'tile':built.push(n);showBuilt();break
 case 'undo':built.pop();showBuilt();break
 case 'hint':miss('对照一下 · '+w.v);break
 case 'check':if(made()===w.v)win(b);else miss('顺序还不对，可以撤销或看提示。');break
 case 'clear':$('pad').getContext('2d').clearRect(0,0,1200,320);break
 case 'show':$('judge').innerHTML='<h2>'+w.w+'</h2>'+btn('重写','retry')+btn('核对正确','self','','primary');break
 case 'retry':miss('已加入错词本。');if(mode===6){$('judge').innerHTML='';$('pad').getContext('2d').clearRect(0,0,1200,320)}break
 case 'self':win(b);break
 }
}
home()
