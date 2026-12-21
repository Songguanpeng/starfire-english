'use strict'
const $=s=>document.getElementById(s),C=$('space'),c=C.getContext('2d'),TAU=2*Math.PI,rand=Math.random,cyan='#7ffbff',gold='#ffcd58'
const games=[
 ['陨石扫射','☄️','按住拖动','按住拖动，扫碎陨石。无敌时间三炮齐发，护盾撞碎靠近的陨石！',cyan],
 ['星轨跑酷','🚀','点击跳跃','点击跳跃，空中可再跳一次。收集星星，越过路障。无敌时直接撞穿！','#daacff'],
 ['飞果切切','🍉','滑动切开','滑过水果，试试一刀切多个。避开灰色铁球，无敌时铁球也能切！','#ffab79']
]
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',storeKey='falcon.arcade.1',voice=new Audio(),calm=matchMedia('(prefers-reduced-motion: reduce)').matches
let db={best:[0,0,0],mute:false,weapon:0}
try{Object.assign(db,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
let W,H,t=0,accent=cyan,game=-1,state='map',prior,step=0,letter,delay=0,choices=[],mistakes=0,ac
let halves=[],points,timer,boost,used,fx=[],objects=[],rays=[],trail=[],hold=false,auto=false,aim,gun,spawn,player,combo,streak,shake,active=null
const stars=Array.from({length:74},()=>[rand(),rand(),.6+rand()*1.6])
function save(){try{localStorage.setItem(storeKey,JSON.stringify(db))}catch{}}
function resize(){
 const w=C.clientWidth,h=C.clientHeight,d=Math.min(1.65,devicePixelRatio)
 if(w===W&&h===H)return
 if(W&&player){
  for(const p of [...objects,player]){p.x*=w/W;p.y*=h/H;p.vx*=w/W;p.vy*=h/H}
  if(aim){aim.x*=w/W;aim.y*=h/H}
  rays=[];trail=[]
 }
 W=w;H=h;C.width=w*d;C.height=h*d;c.setTransform(d,0,0,d,0,0)
}
addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(C)
function audioOn(){
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{})}catch{}
}
function tone(start,end,len=.12,volume=.035,wave='sine',offset=0){
 if(!ac||db.mute||document.hidden)return
 const a=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+offset
 a.type=wave;a.frequency.setValueAtTime(start,n);a.frequency.exponentialRampToValueAtTime(end,n+len)
 g.gain.setValueAtTime(volume,n);g.gain.exponentialRampToValueAtTime(.0001,n+len)
 a.connect(g);g.connect(ac.destination);a.start(n);a.stop(n+len)
}
function say(){
 voice.src=voices[abc.indexOf(letter)]
 voice.play().catch(()=>{if(state==='quiz'&&!delay)$('msg').textContent='请点重听，或看提示'})
}
function sound(){$('sound').textContent='音效 '+(db.mute?'关':'开')}
$('sound').onclick=()=>{db.mute=!db.mute;save();sound()}
$('weapon').selectedIndex=db.weapon
$('weapon').onchange=()=>{db.weapon=$('weapon').selectedIndex;save()}
$('group').innerHTML=['乱序字母','易混字母',...abc.match(/../g)].map(v=>'<option>'+v+'</option>').join('')
const names=['基础射击','爆裂反馈','陨石扫射','守卫战','完整冒险','顺序速射','五星连射','五星连射','五星连射']
for(let i=1;i<=30;i++){
 const a=document.createElement('a')
 a.href='../v'+i+'.html';a.innerHTML=i<=9?'<i>V'+i+'</i><span>'+names[i-1]+'</span>':'V'+i+'　'+(i<16?'霓虹前线':'星火靶场')
 $(i<=9?'archive':'older').append(a)
}
function drawMap(){
 $('done').textContent=db.best.filter(x=>x>0).length+'/3'
 $('levels').innerHTML=games.map(([name,icon,tips],i)=>'<button data-game="'+i+'"><i>'+icon+'</i><span>'+name+'<small>'+tips+' · '+db.best[i]+' 分</small></span></button>').join('')
}
function release(){hold=auto=false;active=null}
function showScreen(s){
 state=s;release()
 const play=s==='quiz'||s==='bonus'
 $('sky').classList.toggle('lobby',s==='map')
 $('sky').classList.toggle('super',s==='bonus'&&boost>0)
 $('panel').hidden=play;$('play').hidden=!play
 $('map').hidden=s!=='map';$('quiz').hidden=$('msg').hidden=s!=='quiz'
 $('reward').hidden=s!=='bonus';$('copy').hidden=s==='map'
 $('leave').hidden=s==='map';$('again').hidden=s!=='end'
 $('weapon').hidden=s!=='ready'||game!==0
 resize()
}
function panel(s,k,title,copy,action){
 showScreen(s);$('kicker').textContent=k;$('headline').textContent=title;$('copy').textContent=copy;$('launch').textContent=action
}
function home(){
 voice.pause();game=-1;accent=cyan;objects=[];player=null;fx=[]
 drawMap();panel('map','STARFALCON　 /　自由选关','星隼挑战乐园','','查看新增挑战')
 scrollTo(0,0)
}
$('levels').onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 game=+b.dataset.game;accent=games[game][4]
 panel('ready','3 道字母题　/　20 秒挑战',games[game][0],games[game][3],'开始挑战')
 $('sky').scrollIntoView({block:'nearest'})
}
$('leave').onclick=home
function start(){audioOn();step=mistakes=0;letter='';fx=[];round()}
$('again').onclick=start
$('launch').onclick=()=>{
 if(state==='map')return $('new').scrollIntoView({block:'start'})
 if(state==='paused'){audioOn();showScreen(prior);if(prior==='quiz'&&!delay)say();return}
 if(state==='end')return home()
 start()
}
function pause(){
 if(!['quiz','bonus'].includes(state))return
 prior=state;voice.pause();panel('paused','进度已保留','暂停中',prior==='quiz'?'字母任务 '+(step+1)+' / 3':'挑战剩余 '+Math.ceil(timer)+' 秒','继续')
}
$('pause').onclick=pause
$('skip').onclick=finish
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
function mix(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function round(){
 showScreen('quiz');delay=0
 const idx=$('group').selectedIndex
 let set=idx>1?$('group').value:idx===1?mix(['GJ','BDPQ','MN','EF','UV','IL'])[0]:abc
 const next=mix(set).find(x=>x!==letter);letter=next
 choices=mix([letter,...mix(set.replace(letter,'')).slice(0,step+1)])
 $('goal').textContent='字母任务';$('count').textContent=(step+1)+' / 3'
 $('question').textContent=step===0?'找到 '+letter+' 的小写':step===1?'找到 '+letter.toLowerCase()+' 的大写':'听音，选出字母'
 $('targets').innerHTML=choices.map((l,i)=>'<button data-letter="'+l+'">'+(step===1?l:l.toLowerCase())+'</button>').join('')
 $('msg').textContent='完成三题后进入'+games[game][0]
 say()
}
$('hear').onclick=()=>{if(!delay)say()}
$('hint').onclick=()=>{if(!delay){$('targets').querySelector('[data-letter="'+letter+'"]').classList.add('cue');$('msg').textContent='找金色的 '+letter+' '+letter.toLowerCase()}}
$('targets').onclick=e=>{
 const b=e.target.closest('button');if(!b||delay||state!=='quiz')return
 if(b.dataset.letter!==letter){mistakes++;b.className='miss';b.disabled=true;$('hint').click();return}
 voice.pause();tone(530,950);tone(790,1100,.2,.04,'sine',.1)
 b.className='hit';delay=.65
 const r=b.getBoundingClientRect(),q=C.getBoundingClientRect()
 burst({x:r.left+r.width/2-q.left,y:r.top+r.height/2-q.top},gold)
 $('msg').textContent=letter+' '+letter.toLowerCase()+' 命中！'+(step===2?' 挑战开始':'')
}
function burst(o,color,label=''){
 fx.push({x:o.x,y:o.y,age:0,color,label,bits:Array.from({length:calm?3:11},()=>[rand()*TAU,20+rand()*60,rand()*4+1])})
 if(fx.length>18)fx.shift()
 if(!calm)shake=.09
}
function sparks(dt){
 fx=fx.filter(f=>(f.age+=dt)<.55)
 for(const f of fx){
  const a=f.age/.55;c.save();c.globalAlpha=1-a;c.translate(f.x,f.y)
  ring(0,0,6+53*a,f.color,3*(1-a))
  for(const [r,v,l] of f.bits){
   const x=Math.cos(r),y=Math.sin(r),d=v*(1-(1-a)**3)
   line(d*x,d*y,(d+l*3)*x,(d+l*3)*y,f.color,l)
  }
  if(f.label)txt(f.label,0,-a*52,20,'white')
  c.restore()
 }
}
function beginBonus(){
 voice.pause();halves=[];timer=20;points=boost=gun=combo=streak=shake=0;used=false;spawn=0
 objects=[];fx=[];trail=[];rays=[];showScreen('bonus')
 aim={x:W*.5,y:H*.35};player={x:W*.19,y:H*.72,vx:0,vy:0,jumps:0}
 if(game===0)for(let i=0;i<8;i++)rock(i)
 if(game===2)fruit()
 $('goal').textContent=games[game][0]
 updateHUD()
}
function updateHUD(){
 $('count').textContent=points+' 分 · '+Math.ceil(timer)+' 秒'
 $('goal').textContent=boost?'无敌 '+boost.toFixed(1)+'s':games[game][0]
 $('meter').value=boost?boost*20:Math.min(100,points)
 $('energy').textContent=boost?'无敌时间 · 双倍分':used?'本局已爆发':points===0?games[game][2]+' · 0/100':points+' / 100 能量'
}
function reward(o){
 const value=boost?20:10
 points+=value;combo=streak>0?combo+1:1;streak=1.1
 burst(o,boost?gold:o.color||accent,'+'+value)
 tone(410+Math.min(9,combo)*38,970,.095,.024)
 if(points>=100&&!used){
  used=true;boost=5;$('sky').classList.add('super')
  ;[392,523,659,784].forEach((v,i)=>tone(v,v*1.3,.27,.046,'triangle',i*.085))
 }
}
function finish(){
 if(state!=='bonus')return
 const best=points>db.best[game];db.best[game]=Math.max(points,db.best[game]);save()
 panel('end',games[game][0]+'　/　'+(best?'新纪录':'本次得分'),points+' 分','字母任务 3 / 3　·　最高 '+db.best[game]+' 分'+(used?'　·　已触发无敌时间':''),'回到选关')
 $('leave').hidden=true
}
function rock(i=-1){
 const r=14+rand()*14
 objects.push({x:i>=0?(i%4+.5)*W/4:r+rand()*(W-2*r),y:i>=0?H*(.24+.22*Math.floor(i/4))+rand()*25:42-r,
 r,vx:rand()*30-15,vy:H*(.135+.095*rand()),a:rand()*TAU,color:rand()<.4?'#ff9852':gold,
 shape:Array.from({length:9},(_,i)=>{const a=i*TAU/9,v=r*(.78+rand()*.25);return [v*Math.cos(a),v*Math.sin(a)]})})
}
function kill(p){
 if(p.dead)return
 p.dead=true;reward(p);tone(150,36,.17,.042,'triangle')
}
const distance=(x,y,p)=>Math.hypot(p.x-x,p.y-y)
function sweep(x,y,u,v,p){
 const dx=u-x,dy=v-y,k=Math.min(1,Math.max(0,((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(p.x-x-k*dx,p.y-y-k*dy)
}
function meteor(dt){
 const x=W/2,y=H-121,weapon=db.weapon
 if(spawn<=0&&objects.length<18){rock();spawn=boost?.075:.195}
 for(const p of objects){
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt
  if(p.x<p.r||p.x>W-p.r)p.vx= -p.vx
  if(distance(x,y,p)<p.r+32){if(boost)kill(p);else{p.dead=true;combo=0;burst(p,'#f27169')}continue}
  if(p.y>H-62){p.dead=true;continue}
  c.save();c.translate(p.x,p.y);c.rotate(p.a)
  poly(p.shape,'#653541');c.strokeStyle=p.color;c.lineWidth=3;c.stroke()
  disk(-p.r*.33,-p.r*.36,p.r*.22,'#b77149');disk(p.r*.42,p.r*.17,p.r*.2,'#381e37')
  txt('★',0,0,p.r,p.color);c.restore()
 }
 const visible=()=>objects.filter(p=>!p.dead&&p.y>65&&p.y<y+26)
 let live=visible().sort((a,b)=>b.y-a.y)
 if(auto&&live.length)aim={x:live[0].x,y:live[0].y}
 const angle=Math.atan2(aim.x-x,y-aim.y)
 if((hold||auto)&&gun<=0){
  gun=boost?.08:[.105,.24,.17][weapon]
  tone(500,85,.09,.025,'triangle')
  for(let da of boost||weapon===2?[-.23,0,.23]:[0]){
   const A=angle+da,u=x+Math.sin(A)*(H+W),v=y-Math.cos(A)*(H+W)
   const target=visible().filter(p=>sweep(x,y,u,v,p)<p.r+16).sort((a,b)=>distance(x,y,a)-distance(x,y,b))[0]
   const end=target||{x:u,y:v}
   rays.push({x,y,u:end.x,v:end.y,life:.104,bolt:weapon===1})
   if(target){
    kill(target)
    if(weapon===1||boost){
     let last=target
     for(let j=0;j<2;j++){
      const near=visible().sort((a,b)=>distance(last.x,last.y,a)-distance(last.x,last.y,b))[0]
      if(!near||distance(last.x,last.y,near)>210)break
      rays.push({x:last.x,y:last.y,u:near.x,v:near.y,life:.14,bolt:true});kill(near);last=near
     }
    }
   }
  }
 }
 rays=rays.filter(p=>(p.life-=dt)>0)
 for(const p of rays){
  if(p.bolt)arcBolt(p.x,p.y,p.u,p.v)
  else for(const d of [-1,1]){line(p.x+11*d,p.y,p.u,p.v,boost?gold:cyan,5);line(p.x+11*d,p.y,p.u,p.v,'white',1.5)}
 }
 if(boost)ring(x,y,52,gold,4)
 ship(x,y,.72,angle);ring(aim.x,aim.y,19,cyan,2)
}
function jump(){
 if(player.jumps<2){player.vy=-H*.96;player.jumps++;tone(245,820,.18,.043)}
}
function runTrack(dt){
 const ground=H*.72,speed=W*(.42+(20-timer)*.004)*(boost?1.4:1)
 if(spawn<=0){
  const wall=objects.length>0&&rand()<.32
  objects.push({x:W+24,y:ground-(wall?0:rand()<.54?0:H*.17),vx:-speed,vy:0,wall,color:gold})
  spawn=wall?.91:.51
 }
 c.fillStyle='#061534d0';c.fillRect(0,ground+24,W,H)
 line(0,ground+24,W,ground+24,accent,4)
 for(let j=0;j<16;j++){
  let a=(j/16+t*.3)%1
  line(W*(1-a),ground+27,W*(1.3-a*1.6),H,'#8566d58c',2)
 }
 player.vy+=dt*H*2.75;player.y+=player.vy*dt
 if(player.y>=ground){player.y=ground;player.vy=0;player.jumps=0}
 for(const p of objects){
  p.x-=speed*dt
  if(p.wall&&!p.passed&&p.x<player.x-32){p.passed=true;reward(p)}
  if(p.x< -30){p.dead=true;continue}
  if(!p.passed&&Math.abs(p.x-player.x)<(boost?55:31)&&(boost||Math.abs(p.y-player.y)<(p.wall?44:40))){
   p.dead=true
   if(p.wall&&!boost){combo=0;burst(p,'#ff655b','护盾挡住');tone(125,55)}
   else reward(p)
   continue
  }
  if(p.wall){poly([[p.x-22,p.y+24],[p.x,p.y-30],[p.x+22,p.y+24]],'#ff6c50');txt('!',p.x,p.y+5,24,'white')}
  else{ring(p.x,p.y,19,gold,2);txt('★',p.x,p.y,28,gold)}
 }
 if(boost)ring(player.x,player.y,44,gold,4)
 ship(player.x,player.y,.51,Math.PI/2+player.vy/H*.23)
}
function fruit(){
 let n=2+Math.floor(rand()*2)
 for(let i=0;i<n;i++){
  const x=W*(i+.6)/(n+.2)
  const bad=rand()<.16&&i>0
  objects.push({x,y:H-50,vx:(W/2-x)*.45+rand()*58-29,vy:-H*(1.2+rand()*.18),r:Math.min(34,W*.084),a:rand(),bad,
   icon:bad?'⚙️':['🍉','🍊','🍎','🥝','🍋','🍓'][Math.floor(rand()*6)],color:bad?'#bac5d6':'#ffb45d'})
 }
 spawn=boost?.45:.93
}
function cut(a,b){
 for(const p of objects){
  if(p.dead||p.y>H-65||sweep(a.x,a.y,b.x,b.y,p)>p.r+(boost?48:9))continue
  p.dead=true
  if(p.bad&&!boost){combo=0;burst(p,'#9eabc3','连击中断');tone(165,43)}
  else{
   if(!calm)for(const side of [-1,1])halves.push({...p,side,life:.53,vx:side*120,vy:-100})
   reward(p);tone(900,160,.08,.023,'triangle')}
 }
}
function orchard(dt){
 if(spawn<=0)fruit()
 halves=halves.filter(h=>(h.life-=dt)>0)
 for(const h of halves){
  h.x+=h.vx*dt;h.vy+=dt*640;h.y+=dt*h.vy
  c.save();c.globalAlpha=Math.min(1,h.life*4);c.translate(h.x,h.y)
  c.rotate(h.a+h.side*(.53-h.life)*3.6)
  c.beginPath();c.rect(h.side<0?-h.r*1.3:0,-h.r*1.3,h.r*1.3,h.r*2.6);c.clip()
  txt(h.icon,0,0,h.r*1.8,'white');line(0,-h.r*.76,0,h.r*.76,'#fff4cc',4);c.restore()
 }
 for(const p of objects){
  const old={x:p.x,y:p.y}
  p.vy+=H*1.32*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt*1.9
  if(p.y>H+40){p.dead=true;continue}
  if(hold&&sweep(old.x,old.y,p.x,p.y,aim)<p.r+(boost?48:7))cut(aim,aim)
  c.save();c.translate(p.x,p.y);c.rotate(p.a);txt(p.icon,0,0,p.r*1.8,'white');c.restore()
 }
 trail=trail.filter(p=>(p.life-=dt)>0)
 for(let j=1;j<trail.length;j++){
  const p=trail[j-1],q=trail[j]
  line(p.x,p.y,q.x,q.y,boost?gold:cyan,q.life*(boost?112:45));line(p.x,p.y,q.x,q.y,'white',q.life*19)
 }
}
function bonus(dt){
 if(boost>0){boost=Math.max(0,boost-dt);if(!boost)$('sky').classList.remove('super')}
 else timer-=dt
 if(timer<=0)return finish()
 gun-=dt;spawn-=dt;streak-=dt
 if(boost){
  c.save();c.strokeStyle='#ffd86488';c.lineWidth=6;c.strokeRect(3,3,W-6,H-6)
  for(let i=0;i<16;i++){let x=W*(i%2?.04:.96),y=H*((i*.067+t*1.3)%1);line(x,y,x,y+48,'#ffd658aa',3)}
  c.restore()
 }
 ;[meteor,runTrack,orchard][game](dt)
 objects=objects.filter(p=>!p.dead)
 if(streak>0&&combo>1)txt('×'+combo+' 连击',W/2,99,21,gold)
 updateHUD()
}
function point(e){let r=C.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
C.onpointerdown=e=>{
 if(state!=='bonus'||active!==null)return
 active=e.pointerId;C.setPointerCapture?.(active)
 hold=true;aim=point(e);trail=[{...aim,life:.18}]
 if(game===1)jump()
 if(game===2)cut(aim,aim)
}
C.onpointermove=e=>{
 if(state!=='bonus'||(e.pointerId!==active&&!(active===null&&e.pointerType==='mouse')))return
 let p=point(e)
 if(hold&&game===2){cut(aim,p);trail.push({...p,life:.18})}
 aim=p
}
C.onlostpointercapture=C.onpointercancel=C.onpointerup=e=>{if(active===e.pointerId)release()}
addEventListener('keydown',e=>{
 if(state!=='bonus')return
 if(e.key==='Escape'){pause();return}
 if(e.code==='Space'){
  e.preventDefault()
  if(game===0)auto=true
  if(game===1&&!e.repeat)jump()
  if(game===2&&!e.repeat){
   const p=objects.find(o=>o.y<H-90&&(!o.bad||boost))
   if(p){aim={x:p.x,y:p.y};cut(aim,aim)}
  }
 }
})
addEventListener('keyup',e=>{if(e.code==='Space')auto=false})
let last=0
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.05,(now-last)/1000)
 last=now
 if(document.hidden)return
 t+=dt;c.clearRect(0,0,W,H);c.save()
 for(const [x,y,r] of stars){
  const a=(y*H+(calm?0:t*24*r))%H
  line(x*W,a,x*W,a+r*1.7,'#cdf3ff99',r*.68)
 }
 if(state==='quiz'){
  ship(W/2,H-112,Math.min(.85,H/690),0)
  if(delay>0&&(delay-=dt)<=0){step++;if(step===3)beginBonus();else round()}
 }else if(state==='bonus'){
  if(shake>0){shake-=dt;c.translate(rand()*4-2,rand()*4-2)}
  bonus(dt)
 }else{
  const x=W*.76,y=state==='map'?H*.46:W<=680&&H>410?H*.26:H*.43,z=Math.min(W/226,H/188,2.1)
  c.save();c.translate(x,y);c.rotate(t*.14);c.setLineDash([3,11])
  ring(0,0,65*z,'#c0f7fa99',2);ring(0,0,71*z,'#68e2ff66',1);c.restore()
  ship(x,y+(calm?0:Math.sin(2*t)*4),z,.52)
 }
 if(state==='quiz'||state==='bonus')sparks(dt)
 c.restore()
}
sound();home();requestAnimationFrame(frame)
