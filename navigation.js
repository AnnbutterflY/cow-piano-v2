// Shared navigation for pointer, trackpad, keyboard and touch.
let page=0,swiping=false,gesture=null,consumeClick=0,wheelLock=0,wheelSum=0,wheelAt=0
const content=$('content')
const navigation=[...document.querySelectorAll('header nav button')]
function syncDock(){
 if(!page)return
 $('dockName').textContent=activeMidi?imported.name:library[song].title
 $('dockPlay').ariaLabel=mode==='listen'?'暂停':'播放'
 $('dockPlay').innerHTML=mode==='listen'?icon('pause'):'<svg width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M6 3L21 12 6 21Z"/></svg>'
}
function setPage(next){
 page=next
 if(!page)redraw()
 document.body.dataset.page=String(page)
 document.querySelector('main').inert=page!==0
 navigation.forEach((el,i)=>{
  el.classList.toggle('active',i===page)
  if(i===page)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
 syncDock()
}
let journey=null
let lastList=null,lastDay=null
function rememberPage(){
 if(page===1&&$('myLikes')){
  lastList={filters:filters.slice(),liked:onlyHearts,top:content.scrollTop}
 }
 if(page===2&&$('days'))lastDay={date:focusDate,month:new Date(monthDate),top:content.scrollTop}
}
// Use viewport coordinates so the path also follows a scrolled list.
let flight
function musicAnchor(){
 if(!page){
  const b=$('orbit').getBoundingClientRect()
  return {x:b.left+b.width/2,y:b.top+b.height/2,r:b.width*142/300}
 }
 const el=content.querySelector(page===1?'.item[aria-current=true] .trackName':'.day.selected')
 const box=content.getBoundingClientRect(),b=el?.getBoundingClientRect()
 if(b&&b.top>=box.top&&b.bottom<=box.bottom){
  const x=b.left-(box.left-content.offsetLeft-modal.getBoundingClientRect().left)
  return page===1?{x:x+8,y:b.top+11}:{x:x+b.width/2,y:b.top+b.height/2}
 }
 const dock=$('dockCow').getBoundingClientRect()
 return {x:dock.left+dock.width/2,y:dock.top+dock.height/2}
}
function settlePage(from,to){
 if(!to)return
 const bounds=content.getBoundingClientRect()
 const visible=[...content.querySelectorAll(to===1?'.track':'.day')].filter(el=>{
  const b=el.getBoundingClientRect()
  return b.bottom>bounds.top&&b.top<bounds.bottom
 })
 const selected=visible.findIndex(el=>el.matches('.selected')||el.querySelector('[aria-current=true]'))
 const start=from?270:390
 visible.forEach((el,i)=>{
  const distance=selected<0?i:Math.abs(selected-i)
  const lag=to===1?Math.min(distance,8)*40:Math.min(8,Math.abs(i%7-Math.max(selected,0)%7)+Math.abs(Math.floor(i/7)-Math.floor(Math.max(0,selected)/7)))*34
  const initial=to===1?{translate:(from?-22:0)+'px '+(from?0:22)+'px'}:{scale:.82,translate:'0 9px'}
  const a=el.animate([{...initial,opacity:0},{translate:'0 0',scale:1,opacity:1}],{delay:start+lag,duration:510,easing:'cubic-bezier(.22,.6,.28,1)',fill:'backwards'})
  a.id='arrival'
 })
}
function traceJourney(a,b){
 if(!moving()||!CSS.supports('offset-distance','10%'))return
 const orb=a.r?a:b.r?b:null,point=a.r?b:a
 const pts=[]
 if(orb){
  // Follow the existing dotted rim, then peel away toward the destination.
  const side=point.x<orb.x?1:-1
  for(let i=0;i<=60;i++){
   const angle=-2.32+i*3.04/60
   pts.push([orb.x+side*orb.r*Math.cos(angle),orb.y+orb.r*Math.sin(angle)])
  }
  const [x,y]=pts[60],bend=Math.min(orb.r*.88,Math.hypot(point.x-x,point.y-y)*.45)
  for(let i=1;i<=50;i++){
   const t=i/50,u=1-t
   pts.push([u*u*x+2*t*u*(x-side*bend)+t*t*point.x,u*u*y+2*t*u*(y+bend)+t*t*point.y])
  }
  if(b.r)pts.reverse()
 }else{
  const dx=b.x-a.x,dy=b.y-a.y
  if(Math.hypot(dx,dy)<24)return
  for(let i=0;i<=90;i++){
   const t=i/90
   pts.push([a.x+dx*t,a.y+dy*t-Math.sin(t*Math.PI)*Math.min(85,innerHeight*.1)])
  }
 }
 const d='M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join(' L')
 const layer=document.createElement('div')
 layer.className='flight'
 layer.setAttribute('aria-hidden','true')
 layer.innerHTML='<svg width="100%" height="100%"><path d="'+d+'" fill="none" stroke="#ffe7a4" stroke-width="1" stroke-linecap="round"/></svg><i></i>'
 document.body.append(layer)
 flight=layer
 const star=layer.lastChild
 star.style.offsetPath='path("'+d+'")'
 const time=orb?1190:970
 const timing={duration:time,easing:'cubic-bezier(.34,0,.24,1)',fill:'both'}
 star.animate([{offsetDistance:'0%',scale:.42},{offsetDistance:'100%',scale:1}],timing)
 const line=layer.querySelector('path')
 const len=line.getTotalLength()
 const segment=len*.34
 line.style.strokeDasharray=segment+' '+len
 line.animate([{strokeDashoffset:segment,opacity:0},{opacity:.44,offset:.32},{strokeDashoffset:-len,opacity:0}],timing)
 // A short trail fades into the target, leaving no permanent decoration.
 const dots=document.createDocumentFragment()
 const tail=Array.from({length:40},(_,i)=>{
  const dot=document.createElement('b'),p=line.getPointAtLength(len*i/39)
  dot.style.left=p.x+'px';dot.style.top=p.y+'px'
  dots.append(dot)
  return dot
 })

 layer.append(dots)
 tail.forEach((dot,i)=>{
  const t=i/39
  dot.animate([{opacity:0,offset:Math.max(0,t-.04)},{opacity:.71,offset:t},{opacity:0,offset:Math.min(1,t+.37)}],timing)
 })
 layer.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.75},{opacity:0}],time).onfinish=()=>layer.remove()
}
function visit(next){
 flight?.remove()
 if(journey){
  if(journey.to===next)return
  journey.transition.skipTransition()
  journey=null
 }
 delete document.documentElement.dataset.entering
 delete document.documentElement.dataset.route
 delete document.documentElement.dataset.direction
 if(next===page||!moving()||!document.startViewTransition||(!page&&modal.open)){
  if(next!==page)rememberPage()
  openPage(next)
  return
 }
 const root=document.documentElement
 root.dataset.direction=next>page?'forward':'back'
 root.dataset.route=page&&next?'side':'player'
 const origin=musicAnchor(),from=page
 const trip={to:next}
 journey=trip
 trip.transition=document.startViewTransition(()=>{
  if(journey!==trip)return
  rememberPage()
  root.dataset.entering='yes'
  openPage(next)
  const target=musicAnchor()
  settlePage(from,next)
  traceJourney(origin,target)
 })
 // Interrupting a pending snapshot rejects ready even when the DOM update succeeds.
 trip.transition.ready.catch(error=>{
  if(error.name!=='AbortError')console.warn(error)
 })
 trip.transition.finished.finally(()=>{
  if(journey!==trip)return
  journey=null
  delete root.dataset.entering
  delete root.dataset.direction
  delete root.dataset.route
 })
}
function openPage(next){
 if(next===0){
  if(modal.open)modal.close()
  setPage(0)
  return
 }
 if(next===page&&modal.open){content.scrollTo({top:0,behavior:moving()?'smooth':'instant'});return}
 if(next===1)songs(lastList)
 if(next===2)records(lastDay)
}
function show(title,html){
 const target=title==='我的曲单'?1:title==='耳鸣日记'?2:0
 const isPage=target>0,inside=modal.open
 if(inside&&isPage!==!!page)modal.close()
 modal.classList.toggle('world',isPage)
 modal.classList.toggle('talk',title==='和小牛聊聊')
 modal.setAttribute('aria-label',title)
 content.innerHTML=title==='和小牛聊聊'?html:'<h2>'+title+'</h2>'+html+(!isPage&&mode==='listen'?'<button class="link" onclick="modal.close();home()">立即停声</button>':'')
 if(!modal.open)isPage?modal.show():modal.showModal()
 content.scrollTop=0
 if(isPage){
  const same=target===page
  setPage(target)
  if(same)appear(content,8)
 }else{
  if(page)setPage(0)
  panelMotion(title,inside)
 }
}
modal.addEventListener('close',()=>{
 if(!modal.open&&page)setPage(0)
})
function routeBy(direction){
 const dest=(journey?.to??page)+direction
 if(dest>=0&&dest<=2)visit(dest)
}
function eligible(e){
 return (!modal.open||page)&&!e.target.closest('footer,input,textarea,select,.filters,#options,.entries,#surface,#grip,a,[contenteditable]')
}
document.addEventListener('pointerdown',e=>{
 if(journey&&page===journey.to)journey.transition.skipTransition()
 if(flight?.isConnected){
  flight.remove()
  for(const a of content.getAnimations({subtree:true}))if(a.id==='arrival')a.finish()
 }
 if(!e.isPrimary||e.button!==0||!eligible(e))return
 gesture={x:e.clientX,y:e.clientY,id:e.pointerId,area:document.elementFromPoint(e.clientX,e.clientY)?.closest('#days')?'month':'page',el:page?content:document.querySelector('.art')}
},true)
document.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 if(!swiping&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;return}
 if(Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)*1.45)swiping=true
 if(swiping&&moving())gesture.el.style.translate=Math.max(-36,Math.min(36,dx*.18))+'px 0'
},true)
function endSwipe(e){
 if(!gesture||gesture.id!==e.pointerId)return
 const {el,x,y,area}=gesture,dx=e.clientX-x,dy=e.clientY-y
 gesture=null
 if(!swiping){
  // A touch that stops momentum scrolling can end without a click.
  const tab=navigation.indexOf(e.target.closest('nav button'))
  if(tab>=0&&e.type==='pointerup'&&e.pointerType==='touch'&&Math.hypot(dx,dy)<12){
   consumeClick=performance.now()+380
   visit(tab)
  }
  return
 }
 const from=el.style.translate
 el.style.translate=''
 swiping=false
 if(e.type==='pointercancel'){if(from)motion(el,[{translate:from},{translate:'0 0'}],220);return}
 consumeClick=performance.now()+380
 const direction=dx<0?1:-1
 if(Math.abs(dx)>Math.min(innerWidth*.16,78)&&Math.abs(dx)>Math.abs(dy)*1.35){
  if(area==='month')changeMonth(direction)
  else routeBy(direction)
 }else if(from)motion(el,[{translate:from},{translate:'0 0'}],230)
}
document.addEventListener('pointerup',endSwipe,true)
document.addEventListener('pointercancel',endSwipe,true)
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<consumeClick){e.preventDefault();e.stopImmediatePropagation();consumeClick=0}
},true)
document.addEventListener('pointerdown',()=>{consumeClick=0},true)
document.addEventListener('wheel',e=>{
 if(e.ctrlKey||!eligible(e))return
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey
 let delta=(horizontal&&e.deltaX?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 if(!delta)return
 if(page&&!horizontal){
  if(e.target.closest('#days')&&Math.abs(e.deltaY)>=50&&content.scrollHeight<=content.clientHeight+1){
   e.preventDefault()
   if(performance.now()>wheelLock){changeMonth(Math.sign(delta));wheelLock=performance.now()+520}
   return
  }
  if(e.target.closest('#content')&&content.scrollHeight>content.clientHeight+1){
   if(delta<0&&content.scrollTop>1||delta>0&&content.scrollTop+content.clientHeight<content.scrollHeight-2){wheelAt=performance.now();wheelSum=0;return}
   if(performance.now()-wheelAt<180){wheelAt=performance.now();return}
  }
 }
 if(e.cancelable)e.preventDefault()
 const now=performance.now()
 if(now<wheelLock){wheelAt=now;return}
 if(now-wheelAt>200||Math.sign(delta)!==Math.sign(wheelSum))wheelSum=0
 wheelAt=now;wheelSum+=delta
 if(Math.abs(wheelSum)<65)return
 wheelLock=now+850;wheelSum=0
 if(e.target.closest('#days')&&horizontal)changeMonth(Math.sign(delta))
 else routeBy(Math.sign(delta))
},{passive:false})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&page){visit(0);return}
 if(!eligible(e)||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();routeBy(e.key==='ArrowRight'?1:-1)}
})
new ResizeObserver(sizeScene).observe(backdrop)
initSky()
home()
sizeScene()
setPage(0)
