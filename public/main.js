const hero = document.querySelector('.hero')
const canvas = hero.querySelector('canvas')
const ctx = canvas.getContext('2d')
function paint() {
  const width = Math.min(1800,Math.round(hero.clientWidth * Math.min(devicePixelRatio, 1.5)))
  const size = [hero.clientWidth,hero.clientHeight,width].join(",")
  if (canvas.dataset.ready === size) return
  canvas.dataset.ready = size
  canvas.width = width
  const height = canvas.height = Math.round(hero.clientHeight * width / hero.clientWidth)
  const mobile = matchMedia('(max-width:800px)').matches
  const pixels = ctx.createImageData(width,height)
  for(let y=0; y<height; y++){
    for(let x=0; x<width; x++){
      const dx = mobile ? (x/width-.7)*.68 : (x/width-.94)*1.93
      const dy = (1-y/height)*(mobile?2.25:1.05)
      const depth = Math.max(0,1-Math.hypot(dx,dy))
      if (!depth) continue
      const n = Math.random()-.5
      const i = (y*width+x)*4
      pixels.data[i]=30
      pixels.data[i+1]=86
      pixels.data[i+2]=255
      pixels.data[i+3]=310*depth**1.65 + n*160*depth**.65
    }
  }
  ctx.putImageData(pixels,0,0)
}
new ResizeObserver(paint).observe(hero)
const menu = document.querySelector('#menu')
const nav = document.querySelector('nav')
function toggle(open){
  nav.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick = () => toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}})
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
hero.onpointermove = e=>{
  if(motion.matches && e.pointerType==='mouse')
    hero.style.setProperty('--move', (e.clientX/innerWidth-.5)*16+'px')
}
hero.onpointerleave = ()=>hero.style.removeProperty('--move')
const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    if(motion.matches) entry.target.animate([{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'})
    reveal.unobserve(entry.target)
  }
})
document.querySelectorAll('.spotlight, .lab, .split article, .pulls a, #about > *, .results div, #life > *, #arcade, .network').forEach(el=>reveal.observe(el))

const root = document.documentElement
const logo = document.querySelector('.logo')
const header = document.querySelector('header')
const links = [...nav.children]
const sections = links.map(link=>document.querySelector(link.hash))
const distance = (value,min,max)=>Math.min(max,Math.max(min,value))
let queued=false
function updateScroll(){
  queued=false
  const total = Math.max(1,root.scrollHeight-innerHeight)
  const read = distance(scrollY/total,0,1)
  const start = header.offsetHeight + innerHeight*.23
  let active = sections.findLastIndex(section=>section.getBoundingClientRect().top<=start)
  if(read>.999) active=links.length-1
  const shift = distance(scrollY/hero.offsetHeight,0,1)

  header.style.setProperty('--read',read)
  links.forEach((link,i)=>{
    if(i===active) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
  hero.style.setProperty('--offset',motion.matches ? shift*50+'px':'0px')
  hero.style.setProperty('--turn',motion.matches ? shift*18+'deg':'0deg')
}
function schedule(){
  if(!queued)requestAnimationFrame(updateScroll)
  queued=true
}
addEventListener('scroll',schedule,{passive:true})
new ResizeObserver(schedule).observe(document.body)
motion.addEventListener('change',schedule)
updateScroll()

async function introduce(){
  if(!motion.matches || location.hash || scrollY || !logo.animate) return
  root.classList.add('opening')
  let flight
  function finish(){
    root.classList.remove('opening')
    flight?.cancel()
    for(const type of interrupts) window.removeEventListener(type,finish)
  }
  const interrupts=['pointerdown','keydown','scroll','resize']
  for(const type of interrupts) window.addEventListener(type,finish,{once:true})
  try{
    const rect=logo.getBoundingClientRect()
    const x=innerWidth/2-rect.left-rect.width/2
    const y=innerHeight/2-rect.top-rect.height/2
    const scale=Math.min(3.6,innerWidth*.56/rect.width)
    const center='translate('+x+'px,'+y+'px) rotate(-6deg) scale('+scale+')'
    flight=logo.animate([
      {transform:center,opacity:0,color:'white'},
      {transform:center,opacity:1,color:'white',offset:.2},
      {transform:center,color:'white',offset:.42,easing:'cubic-bezier(.72,0,.15,1)'},
      {transform:'translate(0,0) rotate(-6deg) scale(1)',color:'#0c0d11'}
    ],{duration:1250,fill:'both'})
    await flight.finished
  }catch(error){
    if(error.name!=='AbortError') console.warn(error)
  }finally{ finish() }
}
introduce()

const timeline = document.querySelector('.timeline')
function drawTimeline(){
  const box = timeline.getBoundingClientRect()
  const fraction = distance((innerHeight*.48-box.top-10)/Math.max(1,box.height-10),0,1)
  timeline.style.setProperty('--timeline',motion.matches ? fraction : 1)
}
addEventListener('scroll',drawTimeline,{passive:true})
new ResizeObserver(drawTimeline).observe(timeline)
motion.addEventListener('change',drawTimeline)
drawTimeline()

const walkthroughs=[
  [
    ['Schedule','Start a run','A user schedules an agent in Next.js. EventBridge triggers the workflow, and AWS Step Functions tracks each step as it runs.'],
    ['Review','Wait for permission','When the agent requests a sensitive action, the workflow pauses. The dashboard shows the request so a person can review it before the agent proceeds.'],
    ['Resume','Keep a reliable record','After approval, the workflow resumes. A PostgreSQL outbox stores task updates and their events together, so a crash between writing and publishing won’t lose the update.']
  ],
  [
    ['Pilot','Start with 1% of traffic','A Go service changes the rollout percentage through Firebase Remote Config. A small initial audience limits the impact of a faulty release.'],
    ['Monitor','Check each stage','Workers track success rates as exposure grows from 1% to 5%, 25% and finally 100%. Server-sent events stream progress into the Next.js dashboard.'],
    ['Rollback','Revert a failing build','If success rates fall below the threshold, the service restores the prior version. The dashboard keeps an audit trail of what changed.']
  ],
  [
    ['Speak','“Add Redis after the API”','The browser shows live captions while Faster-Whisper processes speech. A correction pass normalizes technical names, such as “post gress” to PostgreSQL.'],
    ['Parse','Choose the shortest path','Simple commands use local rules that take less than a millisecond to process. More complex descriptions go to Gemini for interpretation.'],
    ['Draw','Check the graph before editing','Pydantic rejects broken connections and self-loops. React Flow draws valid edits on the whiteboard, ready for undo or export to Mermaid or JSON.']
  ],
  [
    ['Inject','Introduce a network fault','A Python test harness simulates delays, dropped messages and races across four services. A controlled event sequence makes failures reproducible.'],
    ['Isolate','Narrow down the cause','The trace slicer strips away unrelated events. In one example, that reduced a 40-event failure trace to the five events needed to trigger it.'],
    ['Verify','Replay the failure','Across 5,000 test workflows, the engine detected all 15 planted concurrency bugs with no false alarms. A minimal trace makes it easier to check a fix.']
  ]
]
// Position portraits as a social graph, independent of geographic coordinates.
const friends = [...document.querySelectorAll('.friend')]
const arcs = document.querySelectorAll('.globe path')
function highlight(person,index){
  friends.forEach(node=>node.classList.toggle('active',node===person))
  arcs.forEach((path,i)=>path.classList.toggle('active',index===0 ? i%3===0 : i===index-1))
  document.querySelector('.globe output').textContent=person.getAttribute('aria-label')+(index?' · Delhi NCR':' · New Delhi')
}
friends.forEach((friend,i)=>{
  friend.onclick=friend.onfocus=friend.onpointerenter=()=>highlight(friend,i)
})
highlight(friends[0],0)
const copyButton=document.querySelector('#copy')
copyButton.onclick=async()=>{
  const address=document.querySelector('.reach a')
  try{
    await navigator.clipboard.writeText(address.textContent)
    copyButton.querySelector('span').textContent='Copied!'
  }catch{
    const selection=getSelection()
    selection.selectAllChildren(address)
    copyButton.querySelector('span').textContent='Email selected'
  }
  setTimeout(()=>copyButton.querySelector('span').textContent='Copy',1800)
}

// Keep the final values in the markup and animate each metric just once.
const metrics=document.querySelector('.results')
const animateMetrics=new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)return
  animateMetrics.disconnect()
  if(!motion.matches)return
  const numbers=[...metrics.querySelectorAll('dd')].map(node=>{
    const label=node.textContent
    node.setAttribute('aria-label',label)
    return {node,label,end:Number(label.match(/[0-9]+/)[0])}
  })
  const begin=performance.now()+(root.classList.contains('opening')?1080:0)
  function advanceMetrics(now){
    const elapsed=now-begin
    numbers.forEach(({node,label,end},i)=>{
      const t=motion.matches?distance((elapsed-i*90)/750,0,1):1
      if(t>0)node.textContent=label.replace(/[0-9]+/,Math.round(end*(1-(1-t)**3)))
    })
    if(elapsed<1100 && motion.matches)requestAnimationFrame(advanceMetrics)
  }
  requestAnimationFrame(advanceMetrics)
},{threshold:.4})
animateMetrics.observe(metrics)

// A separate document owns WebGL, keyboard focus and audio for the life of a run.
const quest=document.querySelector('#quest')
const mount=document.querySelector('#mount')
document.querySelector('#launch').onclick=()=>{
  window.pauseDuck()
  quest.showModal()
  const frame=document.createElement('iframe')
  frame.title='Play Rolling Quest 3D'
  frame.src='assets/quest/index.html'
  frame.allow='autoplay; fullscreen'
  mount.replaceChildren(frame)
}
quest.onclose=()=>mount.replaceChildren()
window.addEventListener('message',e=>{
  if(e.source===mount.firstChild?.contentWindow && e.data==='close-quest')quest.close()
})
quest.onclick=e=>{
  if(e.target!==quest)return
  const r=quest.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)quest.close()
}

const projects=[
 ['Go · Step Functions · Redis','EventBridge','Approval','Agent'],
 ['Go · Next.js · Firebase','1%','25%','100%'],
 ['FastAPI · Gemini · React Flow','Speech','Validate','Diagram'],
 ['Python · Hypothesis · Pytest','40 events','5 causes','Replay'],
 ['TypeScript · BullMQ · Redis','Queue','Throttle','Send','I built a live email scheduler that retries failed deliveries without sending duplicates. A per-sender limit controls the pace.','https://github.com/Ashish5180/reachinbox-email-scheduler'],
 ['Python · Gemini · Faster-Whisper','Voice','Classify','Digest','I route text, photos and voice notes into notifications, digests or silence. The router chose the right action in 26 of 30 test cases.','https://github.com/Ashish5180/whatsapp-signal-router'],
 ['Duck & Deploy']
]
const options=[...document.querySelectorAll('.chooser button')]
const stage=document.querySelector('.stage')
const preview=stage.querySelector('.preview')
const steps=stage.querySelector('.steps')
const story=stage.querySelector('.story')
const destination=stage.querySelector('.destination')
function selectProject(i){
  const project=projects[i]
  stage.querySelector('.product').hidden=i===6
  document.querySelector('#arcade').hidden=i!==6
  if(i!==6 && stage.dataset.game)window.pauseDuck()
  options.forEach((option,j)=>option.setAttribute('aria-pressed',i===j))
  if(i===6){stage.dataset.game='true';return}
  delete stage.dataset.game
  preview.dataset.project=i
  document.querySelector('#tools').textContent=project[0]
  document.querySelector('#project-title').textContent=options[i].childNodes[1].textContent

  if(motion.matches)stage.animate([{opacity:.65,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260})
  destination.hidden=i<4
  steps.hidden=i>=4
  if(i>=4){
    destination.href=project[5]
    destination.innerHTML='View code <svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-ArrowUpRight"/></svg>'
    story.textContent=project[4]
    drawPreview(i,0)
    return
  }
  function show(j){
    drawPreview(i,j)
    Array.from(steps.children).forEach((step,k)=>step.setAttribute('aria-pressed',j===k))
    story.textContent=walkthroughs[i][j][2]
  }
  steps.replaceChildren(...walkthroughs[i].map(([label],j)=>{
    const btn=document.createElement('button')
    btn.textContent=label
    btn.onclick=()=>show(j)
    return btn
  }))
  show(0)
}
options.forEach((option,i)=>option.onclick=()=>selectProject(i))

// Small interface studies show each project's behavior at the selected step.
function drawPreview(index,step){
  const panel=(title,body)=>'<div class="sample"><b>'+title+'</b>'+body+'</div>'
  const progress=(n)=>'<div class="meter"><i style="width:'+n+'%"></i></div>'
  const samples=[
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-Workflow"/></svg> Agent run #0128',[
      'Weekly report <em>Scheduled</em>'+progress(20)+'<small>Next run　·　Monday, 09:00</small>',
      'Publish report? <em>Review</em>'+progress(55)+'<small>Waiting for human approval</small>',
      'Report published <em>Complete</em>'+progress(100)+'<small>3 steps recorded</small>'
    ][step]),
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-Rocket"/></svg> Release v2.4', ['Pilot audience · 1%','Rolling out · 25%','Previous version restored'][step]+
      '<div class="chart">'+[24,32,30,40,36,45,48,52,58,65,70,79,90,94,95,98].map((h,k)=>'<i style="height:'+(step===2&&k>10?25:h)+'%;opacity:'+(k>[2,10,15][step]?.25:1)+'"></i>').join('')+'</div>'),
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-AudioLines"/></svg> SketchTalk','<div class="wave">'+[12,23,14,30,38,22,14,7,20,32,26,12,20,38,14,8,22,15,12,25,18,32,17,14].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</div>'+['“Add Redis after the API”','Checking connections…','API　 ─────→　 Redis'][step]),
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-Terminal"/></svg> Trace replay','<code>$ trace --seed 024<br>'+['Network delay injected','40 events, 5 causes','Failure reproduced'][step]+'</code>'),
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-Mail"/></svg> Delivery queue','<div class="sample-row">Welcome email <em>Sent</em></div><div class="sample-row">Follow-up <em>Queued</em></div>'),
    panel('<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><use href="#icon-Route"/></svg> Message router','<div class="sample-row">Meeting at 3 pm <em>Notify</em></div><div class="sample-row">12 photos <em>Digest</em></div>')
  ]
  preview.innerHTML=samples[index]
}
document.querySelector('a[href="#arcade"]').addEventListener('click', event=>{
  if(!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) selectProject(6)
})
selectProject(location.hash==='#arcade'?6:0)
window.addEventListener('hashchange',()=>{
  if(location.hash==='#arcade' && document.querySelector('#arcade').hidden){
    selectProject(6)
    document.querySelector('#arcade').scrollIntoView()
  }
})


const album = document.querySelector('#album')
const prints = [...document.querySelectorAll('.prints button')]
let photoIndex = 0
function showPhoto(index) {
  photoIndex = (index + prints.length) % prints.length
  const print = prints[photoIndex]
  const photo = album.querySelector('img')
  photo.src = print.querySelector('img').src
  if (album.open && motion.matches) {
    photo.animate([{ opacity: .45, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }],
      { duration: 320, easing: 'ease-out' })
  }
  photo.alt = print.querySelector('img').alt
  album.querySelector('span').textContent = print.textContent + ' · ' + (photoIndex + 1) + ' / ' + prints.length
}
prints.forEach((print, index) => print.onclick = () => {
  showPhoto(index)
  album.showModal()
})
album.querySelector('div button:first-child').onclick = () => showPhoto(photoIndex - 1)
album.querySelector('div button:last-child').onclick = () => showPhoto(photoIndex + 1)
album.onkeydown = event => {
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1)
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1)
}
let startX
album.ontouchstart = event => { startX = event.touches[0].clientX }
album.ontouchend = event => {
  const distance = startX - event.changedTouches[0].clientX
  if (Math.abs(distance) > 50) showPhoto(photoIndex + Math.sign(distance))
}
album.onclick = event => {
  if (event.target === album) album.close()
}

// Only advance while the gallery is in view, so every visit starts with the Kia.
const gallery = document.querySelector('.prints')
let inView = false
let rotationTimer
let front = 0
function placePrints() {
  prints.forEach((print, i) => {
    print.dataset.slot = (i - front + prints.length) % prints.length
  })
}
function schedulePrints() {
  clearTimeout(rotationTimer)
  if (!inView || !motion.matches || document.hidden || album.open ||
      gallery.matches(':has(:focus-visible)') ||
      (matchMedia('(hover:hover)').matches && gallery.matches(':hover'))) return
  rotationTimer = setTimeout(() => {
    front = (front + 1) % prints.length
    placePrints()
    schedulePrints()
  }, 3600)
}
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .35
  if (!entry.isIntersecting) {
    front = 0
    placePrints()
  }
  schedulePrints()
}, {threshold:[0,.35]}).observe(gallery)
for (const event of ['pointerenter','pointerleave','focusin','focusout','click']) {
  gallery.addEventListener(event, () => requestAnimationFrame(schedulePrints))
}
album.addEventListener('close', schedulePrints)
document.addEventListener('visibilitychange', schedulePrints)
motion.addEventListener('change', schedulePrints)

const deck = document.querySelector('.captures')
function fanPhones(){
  if(!motion.matches) return
  deck.classList.remove('stacked','dealing')
  void deck.offsetWidth
  deck.classList.add('dealing')
}
if(motion.matches && 'IntersectionObserver' in window){
  deck.classList.add('ready','stacked')
  const watchDeck = new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      watchDeck.disconnect()
      fanPhones()
    }
  },{threshold:.32})
  watchDeck.observe(deck)
  deck.addEventListener('click',fanPhones)
}
