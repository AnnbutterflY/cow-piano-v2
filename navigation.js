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
 const previous=page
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
 if(next!==previous){
  const direction=next>previous?1:-1
  const target=next?content:document.querySelector('.player')
  motion(target,[{opacity:0,translate:direction*16+'% 0'},{opacity:1,translate:'0 0'}],500)
  if(!next)motion(document.querySelector('.art'),[{scale:.75,opacity:0},{scale:1,opacity:1}],650)
  motion(navigation[next],[{scale:.9},{scale:1.07,offset:.55},{scale:1}],380)
 }
}
function visit(next){
 if(next===0){
  if(modal.open)modal.close()
  setPage(0)
  return
 }
 if(next===page&&modal.open){content.scrollTo({top:0,behavior:moving()?'smooth':'instant'});return}
 if(next===1)songs()
 if(next===2)records()
}
function show(title,html){
 const target=title==='我的曲单'?1:title==='耳鸣日记'?2:0
 const isPage=target>0,inside=modal.open
 if(inside&&isPage!==!!page)modal.close()
 modal.classList.toggle('world',isPage)
 modal.setAttribute('aria-label',title)
 content.innerHTML='<h2>'+title+'</h2>'+html+(!isPage&&mode==='listen'?'<button class="link" onclick="modal.close();home()">立即停声</button>':'')
 if(!modal.open)isPage?modal.show():modal.showModal()
 content.scrollTop=0
 if(isPage){
  const same=target===page
  setPage(target)
  if(same)appear(content,8)
  requestAnimationFrame(()=>{
   if(page!==target)return
   content.querySelectorAll('.track,.day').forEach((el,i)=>{
    if(i<35)appear(el,12,80+(target===2?Math.floor(i/7)*38+i%7*9:i*30))
   })
  })
 }else{
  if(page)setPage(0)
  panelMotion(title,inside)
 }
}
modal.addEventListener('close',()=>{
 if(!modal.open&&page)setPage(0)
})
function routeBy(direction){
 const dest=page+direction
 if(dest>=0&&dest<=2)visit(dest)
}
function eligible(e){
 return (!modal.open||page)&&!e.target.closest('input,textarea,select,.filters,.entries,#surface,#grip,a,[contenteditable]')
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!eligible(e))return
 gesture={x:e.clientX,y:e.clientY,id:e.pointerId,area:e.target.closest('#days')?'month':'page',el:page?content:document.querySelector('.art')}
},true)
document.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 if(!swiping&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;return}
 if(Math.abs(dx)>15&&Math.abs(dx)>Math.abs(dy)*1.45)swiping=true
 if(swiping&&moving())gesture.el.style.translate=Math.max(-95,Math.min(95,dx*.32))+'px 0'
},true)
function endSwipe(e){
 if(!gesture||gesture.id!==e.pointerId)return
 const {el,x,y,area}=gesture,dx=e.clientX-x,dy=e.clientY-y
 gesture=null
 if(!swiping)return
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
