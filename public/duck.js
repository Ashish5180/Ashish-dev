;(()=>{
 const $=id=>document.getElementById(id)
 const field=$('flight'), ctx=field.getContext('2d'), play=$('start'), sound=$('sound')
 const title=$('result'), score=$('score'), health=$('lives')
 ctx.scale(2,2)
 let audioLoad
 function loadSounds(){
   return audioLoad??=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='assets/quack.js'
     script.onload=resolve
     script.onerror=reject
     document.head.append(script)
   })
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 let state='idle',held=false,last=0,frame,points,best=0,lives,y,v,t,travel,shield,gates,sparks,chain
 let ac,fx,enabled=false,lastQuack=0
 try{best=+localStorage.getItem('duckRecord')||0}catch{}
 function effect(id,pitch=1){
   if(!enabled||!fx)return
   const [from,length]=[[.08,.26],[1.24,.24],[2.32,.9],[.08,.69]][id]
   const source=ac.createBufferSource()
   source.buffer=fx
   source.playbackRate.value=pitch
   source.connect(ac.destination)
   source.start(0,from,length)
 }
 sound.onclick=async()=>{
   enabled=!enabled
   sound.textContent=enabled?'Sound on':'Sound off'
   sound.setAttribute('aria-pressed',enabled)
   if(state==='running')field.focus({preventScroll:true})
   try{
     if(!enabled){await ac?.suspend();return}
     ac??=new AudioContext()
     await ac.resume()
     if(!fx){
       await loadSounds()
       const data=Uint8Array.from(atob(window.duckSounds),c=>c.charCodeAt(0))
       fx=await ac.decodeAudioData(data.buffer)
     }
     effect(3)
   }catch{enabled=false;sound.textContent='Audio unavailable';sound.disabled=true}
 }
 function gate(x,center){
   return {x,center,gap:Math.max(103,166-t*1.5),sway:Math.min(31,t*1.65),phase:Math.random()*6}
 }
 function reset(){
   y=180;v=0;held=false;points=t=travel=shield=chain=0;lives=3
   gates=[gate(330,173),gate(590,118)]
   sparks=[]
   hud()
 }
 function hud(){
   score.textContent=points+' pts'
   health.setAttribute('aria-label', lives + (lives === 1 ? ' life' : ' lives'))
   Array.from(health.children).forEach((heart,i)=>heart.style.display=i<lives?'':'none')
 }
 function rect(x,y,w,h,c,r=0){
   ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function oval(x,y,w,h,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
 }
 function burst(x,y,c){
   for(let i=0;i<12;i++)sparks.push({x,y,c,life:.45,vx:Math.random()*220-110,vy:Math.random()*220-140})
 }
 function rack(x,edge,top){
   ctx.save()
   ctx.translate(x,edge)
   if(top)ctx.scale(1,-1)
   rect(-26,0,52,360,'#161e4e')
   for(let i=8;i<350;i+=22){
     rect(-22,i,44,19,'#354673',3)
     rect(-18,i+5,22,3,'#142549')
     rect(-18,i+11,22,3,'#142549')
     oval(14,i+9,2.5,2.5,Math.sin(t*5+i)>0?'#78ffbd':'#fee064')
   }
   rect(-29,0,58,8,'#141b3a',3);rect(-26,1,52,4,'#ff6870',2)
   ctx.restore()
 }
 function duck(){
   ctx.save();ctx.translate(98,y);ctx.rotate(v*.0012)
   if(state==='idle')ctx.scale(1.55,1.55)
   if(shield>0)oval(0,0,27,27,'#ffffff88')
   if(held){
     oval(-20,14,5,9+Math.sin(t*44)*3,'#ff7330')
     oval(-20,12,3,7,'#fff475')
   }
   rect(-25,-8,11,19,'#20345b',4);rect(-23,-6,7,12,'#f8584c',2)
   oval(-4,4,16,12,'#ed9f00');oval(-4,2,16,12,'#ffdc28')
   oval(5,-7,12,12,'#ffe347')
   oval(16,-5,7,3.6,'#ff742b')
   oval(8,-9,4,5,'white');oval(10,-9,2.5,3.3,'#19162d')
   rect(-6,-17,21,4,'#294596',2);rect(8,-15,12,2,'#17224a',1)
   oval(-10,4+Math.sin(t*25)*2,8,5,'#ffb511')
   ctx.restore()
 }
 const sky=ctx.createLinearGradient(0,0,0,360)
 sky.addColorStop(0,'#80ceff');sky.addColorStop(.8,'#e1f6ff');sky.addColorStop(1,'#ffc79b')
 function draw(){
   rect(0,0,480,360,sky)
   oval(390,85,39,39,'#fff8c9')
   for(let i=0;i<9;i++){
     const x=(i*111-travel*.17%1000+1000)%1000-55,h=65+i*83%222
     oval(x,h,45,9,'#ffffffa0');oval(x+7,h-8,19,15,'#ffffffa0')
   }
   for(let i=0;i<20;i++){
     const x=i*31-travel*.29%31,h=275+Math.sin((i+Math.floor(travel*.29/31))*12)*28
     rect(x,h,29,120,'#7195db66')
     for(let j=0;j<4;j++)rect(x+6,h+8+13*j,15,5,'#ffffff80')
   }
   for(const g of gates){
     const cy=g.center+g.sway*Math.sin(t*2+g.phase)
     rack(g.x,cy-g.gap/2,true);rack(g.x,cy+g.gap/2,false)
     if(!g.taken){
       ctx.save();ctx.translate(g.x,cy);ctx.scale(.8+.2*Math.cos(6*t),1)
       oval(0,0,12,13,'#d68a00');oval(0,-2,11,11,'#ffea44')
       rect(-5,-7,10,10,'#eea00a',2);rect(-2,-4,4,4,'#fff388')
       ctx.restore()
     }
   }
   duck()
   for(const p of sparks)oval(p.x,p.y,p.life*8,p.life*8,p.c)
   if(state!=='running'){
     const label={idle:'Ready for takeoff?',paused:'Flight paused',over:'Quackdown!'}[state]
     rect(122,259,236,58,'#152148ee',14)
     ctx.textAlign='center';ctx.fillStyle='white';ctx.font='bold 17px system-ui';ctx.fillText(label,240,282)
     ctx.font='13px system-ui';ctx.fillText(state==='over'?points+' pts  ·  Best '+best:'Hold to rise  /  Let go to drop',240,303)
   }
 }
 function hit(){
   if(shield>0)return
   shield=1.25;chain=0;lives--;hud();effect(2,lives===0?.65:1)
   burst(98,y,'#ff6550')
   if(!lives){
     state='over';held=false;play.textContent='Retry'
     title.textContent='Deploy failed · Best '+best
   }else title.textContent=lives===2?'That server had a family!':'Last duck standing!'
 }
 function step(dt){
   t+=dt;shield=Math.max(0,shield-dt)
   const dx=Math.min(246,130+t*3.2)*dt
   travel+=dx
   v=clamp(v+(held?-730:570)*dt,-246,246)
   y+=v*dt
   if(y<15||y>345){hit();v*=-.55;y=clamp(y,15,345)}
   for(const g of gates){
     g.x-=dx
     const delta=Math.abs(y-(g.center+g.sway*Math.sin(t*2+g.phase)))
     if(Math.abs(g.x-98)<42 && delta>g.gap/2-13&&!g.hit){
       g.hit=true;hit()
     }
     if(!lives)return
     if(!g.taken&&Math.hypot(g.x-98,delta)<25){
       g.taken=true;chain++;points+=5*Math.min(4,chain);burst(g.x,y,'#ffa900')
       effect(1,1+chain*.06);title.textContent='Chip combo ×'+Math.min(chain,4)
     }
     if(!g.passed&&g.x<56){
       g.passed=true
       if(!g.hit)points+=10
       if(!g.taken)chain=0
     }
   }
   if(gates[0].x< -36)gates.shift()
   const tail=gates[gates.length-1]
   if(tail.x<330)gates.push(gate(tail.x+246,clamp(tail.center+Math.random()*230-115,105,255)))
   for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
   sparks=sparks.filter(p=>p.life>0)
   if(points>best){best=points;try{localStorage.setItem('duckRecord',best)}catch{}}
   if(score.textContent!==points+' pts')hud()
 }
 function loop(now){
   let dt=Math.min(.055,(now-last)/1000);last=now
   while(dt>0&&state==='running'){step(Math.min(dt,.009));dt-=.009}
   draw()
   if(state==='running')frame=requestAnimationFrame(loop)
 }
 window.pauseDuck=()=>{
   if(state!=='running')return
   cancelAnimationFrame(frame);state='paused';held=false;play.textContent='Resume';draw()
 }
 function fly(){
   if(state==='running')return
   if(state!=='paused')reset()
   state='running';play.textContent='Pause';title.textContent='Best '+best
   field.focus({preventScroll:true});last=performance.now();frame=requestAnimationFrame(loop)
 }
 function thrust(){
   fly();held=true
   if(performance.now()-lastQuack>230){effect(0,.85+Math.random()*.65);lastQuack=performance.now()}
 }
 play.onclick=()=>state==='running'?window.pauseDuck():fly()
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);thrust()}
 field.onpointerup=field.onlostpointercapture=field.onpointercancel=()=>held=false
 field.onkeydown=e=>{
   if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)thrust()}
   if(e.code==='Escape')window.pauseDuck()
 }
 window.addEventListener('keyup',e=>{if(['Space','ArrowUp'].includes(e.code))held=false})
 window.addEventListener('blur',window.pauseDuck)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)window.pauseDuck()})
 new IntersectionObserver(([e])=>{if(e.intersectionRatio<.4)window.pauseDuck()},{threshold:.4}).observe(field)
 reset();draw()
})()
