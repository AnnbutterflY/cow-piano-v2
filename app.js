const icons={
piano:'M3 4h18v16H3zM9 14v6m6-6v6M8 4v9h2V4m4 0v9h2V4',
list:'M3 5h13M3 10h9M3 15h6m11 1V8l2 1m-2 7a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
book:'M5 3h15v18H5zM9 3v18M3 8h3m-3 8h3m6-8h5',
moon:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9c0-4 6-4 6 0 0 3-3 2-3 5m0 3v.1',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
silent:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
tune:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
heart:'M12 21 3 12C-3 4 8 0 12 7c4-7 15-3 9 5z',
chat:'M5 18C-3 10 5 3 12 3c13 0 14 17 0 17l-3-1-6 2zM8 11h.1m4 0h.1m4 0h.1',
listen:'M3 15v-3a9 9 0 0 1 18 0v3M3 13h4v8H5q-2 0-2-3zm18 0h-4v8h2q2 0 2-3z',
music:'M9 17V6l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m12-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l12-3',
edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
pause:'M7 5h2v14H7zm8 0h2v14h-2z'}
const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
const $=s=>document.getElementById(s), modal=$('modal'),hint=$('hint'),vol={value:22},letters='ASDFGHJKL;', pitches=[0,2,4,5,7,9,11,12,14,16]
const tunes=[
['月夜牧场','0245 42  1354 21  0247 54  3210    ','0235 47  1356 54  0425 42  3100    '],
['小星星','0044554 3322110 4433221 4433221 0044554 3322110 '],
['欢乐颂'],
['两只老虎','01200120234 234 454320454320040 040 '],
['云朵散步','420 124 532 235 674 542 310 0   ','457 542 532 123 457 542 310 0   '],
['晚风来信','754 245 643 134 532 024 321 0   ','754 257 643 135 532 054 321 0   ']]
let saved=true
function read(k,f){try{return JSON.parse(localStorage.getItem('moo-'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('moo-'+k,JSON.stringify(v))}catch{saved=false}}
let song=read('song',1),prefs=read('prefs',{soft:true,bed:false,speed:1,time:0,lower:false}),log=read('log',[]),dark=read('night',false)
let mode='',pos=0,timer,end=0,ctx,bus,voices=new Set()
function audio(){
 if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);volume()}
 if(ctx.state==='suspended')ctx.resume()
}
function volume(){
 const v=+vol.value
 if(bus)bus.gain.setTargetAtTime(v/100*(end?Math.max(0,Math.min(1,(end-Date.now())/8000)):1),ctx.currentTime,.015)
}
const cowNames=['弹琴','听歌','跳过星星','月亮摇篮','收到','好耶','抱抱','没电了','我在听','晚安']
let reactionTimer,requestId=0
function currentCow(){
 if(mode==='pause')return dark?9:7
 return dark?3:mode==='listen'?1:0
}
function showCow(id=currentCow(),duration=0){
 clearTimeout(reactionTimer)
 const serial=++requestId, img=new Image()
 img.onload=()=>{
  if(serial!==requestId)return
  const cow=$('cow')
  cow.src=img.src
  cow.alt='小牛 · '+cowNames[id]
  $('pet').ariaLabel=cow.alt+'，摸摸小牛'
  if(duration)reactionTimer=setTimeout(()=>showCow(),duration)
 }
 img.onerror=()=>{if(serial===requestId){img.onerror=null;img.src=id+'.png'}}
 img.src=id+'.webp'
}
let speechTimeout,petCount=0
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function say(words,ms=2300){
 clearTimeout(speechTimeout)
 $('speech').textContent=words
 if(words&&ms)speechTimeout=setTimeout(()=>say(''),ms)
}
function react(symbol='♪',strong=false){
 const spark=$('spark'),cow=$('cow')
 spark.textContent=symbol
 if(calm.matches)return
 for(const el of [cow,spark])for(const a of el.getAnimations())a.cancel()
 cow.animate([{transform:'rotate(-4deg)'},{transform:strong?'translateY(-12px) rotate(2deg)':'translateY(-4px) rotate(-1deg)',offset:.42},{transform:'rotate(-4deg)'}],{duration:strong?490:330,easing:'ease-in-out'})
 spark.animate([{opacity:0,transform:'translateY(8px) scale(.6)'},{opacity:1,offset:.25},{opacity:0,transform:'translateY(-38px) rotate(15deg)'}],{duration:strong?900:550})
}
$('pet').onclick=()=>{
 react('♥',true)
 showCow([6,2,5,4,8,7,9][petCount++%7],2600)
 say('')
}
function note(n,pad=false,melody=false,flash=390,back=0){
 audio()
 const t=ctx.currentTime,f=261.626*Math.pow(2,(n-(prefs.lower?12:0))/12)
 for(const [h,a] of pad?[[1,.056],[1.5,.032]]:[[1,.31],[2,.103],[3,.046],[4,.018],[5,.009]]){
 const o=ctx.createOscillator(),g=ctx.createGain(),dur=pad?4.7:2.4
 o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*(back||1),t+(pad?.65:prefs.soft?.045:.008));g.gain.exponentialRampToValueAtTime(.00001,t+dur/Math.sqrt(h))
 o.connect(g).connect(bus);o.start();o.stop(t+dur);voices.add(o);o.onended=()=>voices.delete(o)
 }
 if(!pad&&!back){
  react()
  const key=$('k'+(n<0||n>16?((n%12)+12)%12:n)), state=melody?'melody':'on'
  clearTimeout(key[state+'Timer'])
  key.classList.add(state)
  key[state+'Timer']=setTimeout(()=>key.classList.remove(state),state==='melody'?flash/prefs.speed:280)
 }
}
function clearKeys(){document.querySelectorAll('.key').forEach(k=>k.classList.remove('on','melody'))}
function stop(){say('');clearTimeout(timer);end=0;clearKeys();for(const o of voices)o.stop();voices.clear();volume()}
function paint(){
 document.body.classList.toggle('dark',dark);document.body.classList.toggle('playing',mode==='listen')
 $('play').ariaLabel=mode==='listen'?'暂停':mode==='pause'?'继续播放':'播放'
 hint.textContent=''
 $('theme').innerHTML=icon(dark?'sun':'moon')
 showCow()
 $('label').innerHTML=icon('piano')+(mode?tunes[song][0]:'')
}
function night(){dark=!dark;save('night',dark);paint();if(dark&&!mode)showCow(9,2200)}
function home(){
 stop();mode='';paint()
}
function togglePlay(){mode==='listen'?pause():listen(mode==='pause')}
function listen(resume=false){
 stop();audio();mode='listen';if(!resume)pos=0
 if(prefs.time)end=Date.now()+prefs.time*60000
 paint();deadline=performance.now();tick()
}
// Each cell is an eighth note. MIDI pitch, with grouped attacks for chords.
// J.-B. Weckerlin, Chansons et rondes enfantines (1885), pp. 2, 85.
// https://tof.kan.bzh/docs/TO-F-Pdf/TO-F-Ouvrages/Weckerlin-Rondes-Enfantines.pdf
const bars=(...rows)=>rows.flatMap(r=>r.split('|').flatMap(m=>m.split(' ').map(c=>c==='-'?[]:c.split('+').map(Number))))
const starA='65 - 65 -|72 - 72 -|74 - 74 -|72 - - -|70 - 70 -|69 - 69 -|67 - 67 -|65 - - -'
const starB='72 - 72 -|70 - 70 -|69 - 69 -|67 - 67 -'
const star={ms:245,lead:bars(starA,starB,starB,starA),
 left:bars('- 53 57 60|- 57 60 65|- 58 62 65|- 57 60 65|- 55 60 64|- 53 57 60|58 - 55 -|53+57 - - -',
 '- 65 62 60|- 67 64 60|- 65 60 57|- 60 64 60',
 '- 65 62 60|- 67 64 60|- 65 60 57|- 60 64 60',
 '- - 72 -|62+65 - 62+65 -|58+66 - 58+67 -|60+65 - - -|60+65 - 62+65 -|60+64 - 60+64 -|57+60 - 57+60 -|53+57 - - -'),
 inner:bars('- - - -|- - - -|- - - -|- - - -|- - - -|- - - -|- - 64 -|- - - -',
 ...Array(3).fill('- - - -|- - - -|- - - -|- - - -'),
 '64 - 63 -|62 - 62 -|60 - - -|- - - -') }
const fr='65 - 67 -|69 - 65 -|65 - 67 -|69 - 65 -|69 - 70 -|72 - - -|69 - 70 -|72 - - -|72 74 72 70|69 - 65 -|72 74 72 70|69 - 65 -|65 - 60 -|65 - - -|65 - 60 -|65 - - -'
const tiger={ms:225,lead:bars(fr,'69 72 70 67|69 72 77 -|69 72 70 67|69 - - -'),
 echo:bars('- - - -|- - - -|- - - -|- - - -',fr),
 left:bars('53 - 60 -|65 - - -|53 - 60 -|65 - - -|53 - 55 -|57 - 53 -|53 - 55 -|57 - 53 -',
 '41+53 - 43+55 -|45+57 - - -|41+53 - 43+55 -|45+57 - - -',
 '41 48 55 48|41 48 57 48|41 48 55 48|41 48 57 48|41 48 55 48|41 48 53 48|41 48 55 48|41 48 53 -'),
 inner:bars('- - - -|- - - -|- - - -|- - - -|65 - 67 -|65 - - -|65 - 67 -|65 - - -',
 '60+65+69 - 60+64+69 -|60+65 - - -|60+65+69 - 60+64+69 -|60+65 - - -',
 '60+69+72 - 64+70+72 -|60+69+72 - - -|60+69+72 - 64+70+72 -|60+69+72 - - -',
 '60 - 64 -|60 - 69 -|60 - 64 -|60 - 60 -')}
// Beethoven, Symphony 9 op.125 (1824), finale mm.165–188.
// Piano reduction of the theme and lower voices, transposed D to G.
const A='66 - - - 67 - 69 -|69 - 67 - 66 - 64 -|62 - 62 - 64 - 66 -'
const B='64 - - 64 66 - 62 -|64 - 66 67 66 - 62 -|64 - 66 67 66 - 64 -|62 - 64 - 57 - 66 -|66 - - - 67 - 69 -|69 - 67 - 66 - 64 -|62 - 62 - 64 - 66 -|64 - - 62 62 - - -'
const bass='50 - - - 52 - 54 -|54 - 52 - 50 - 45 -|50 - 50 - 49 - 50 -'
const bridge='50 - - - 50 - 49 -|50 - 50 - 49 - 50 -|50 - 52 54 59 - 57 -|57 - 54 - 57 - 59 -|59 - 50 - 52 - 54 -|54 - 52 - 50 - 45 -|50 - 50 - 49 - 50 -|45 - - 50 50 - - -'
const joy={ms:245,lead:bars(A,'66 - - 64 64 - - -',A,'64 - - 62 62 - - -',B,B),
 left:bars(bass,'52 - - 45 45 - - -',bass,'45 - - 50 50 - - -',bridge,bridge)}
for(const lane of [joy.lead,joy.left])for(const chord of lane)if(chord.length)chord[0]+=5
// J.S. Bach, Das Wohltemperierte Clavier I (1722), BWV 846, Praeludium, mm.1–35.
// Public domain transcription: Mutopia, wtk1-prelude1, Tobias Erbsland.
const prelude={ms:177,lead:[],left:[],flow:true}
function attack(n){return n==null?[]:[n]}
const broken=[
[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],
[60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],
[57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],
[53,57,62,69,74],[53,56,62,65,71],[52,55,60,67,72],[52,53,57,60,65],
[50,53,57,60,65],[43,50,55,59,65],[48,52,55,60,64],[48,55,58,60,64],
[41,53,57,60,64],[42,48,57,60,63],[44,53,59,60,62],[43,53,55,59,62],
[43,52,55,60,64],[43,50,55,60,65],[43,50,55,59,65],[43,51,57,60,66],
[43,52,55,60,67],[43,50,55,60,65],[43,50,55,59,65],[36,48,55,58,64]]
function phrase(notes){
 notes.forEach((n,i)=>{prelude.lead.push(attack(i<2?null:n));prelude.left.push(attack(i<2?n:null))})
}
for(const [a,b,c,d,e] of broken)for(let i=0;i<2;i++)phrase([a,b,c,d,e,c,d,e])
phrase([36,48,53,57,60,65,60,57,60,57,53,57,53,50,53,50])
phrase([36,47,67,71,74,77,74,71,74,71,67,71,62,65,64,62])
prelude.lead.push([72]);prelude.left.push([36,48,64,67])
for(let i=1;i<16;i++){prelude.lead.push([]);prelude.left.push([])}
// Christian Petzold, Anna Magdalena Bach's 1725 notebook, Anh.114/115.
// Public domain scores: Mutopia anna-magdalena-04, anna-magdalena-05, Allen Garvin.
// Each bar has six eighth-note slots. Underscore sustains a slot.
function dance(ms,right,bass){
 function expand(line){
 const parts=line.trim().split('|').map(bar=>bar.trim().split(/ +/).map(t=>t==='_'?[]:t.split('+').map(Number)))
 if(parts.length!==32||parts.some(b=>b.length!==6))throw Error('Meter')
 const a=parts.slice(0,16).flat(),b=parts.slice(16).flat()
 return [...a,...a,...b,...b]
 }
 return {ms,lead:expand(right),left:expand(bass)}
}
const major=dance(260,
'74 _ 67 69 71 72|74 _ 67 _ 67 _|76 _ 72 74 76 78|79 _ 67 _ 67 _|'+
'72 _ 74 72 71 69|71 _ 72 71 69 67|66 _ 67 69 71 67|69 _ _ _ _ _|'+
'74 _ 67 69 71 72|74 _ 67 _ 67 _|76 _ 72 74 76 78|79 _ 67 _ 67 _|'+
'72 _ 74 72 71 69|71 _ 72 71 69 67|69 _ 71 69 67 66|67 _ _ _ _ _|'+
'83 _ 79 81 83 79|81 _ 74 76 78 74|79 _ 76 78 79 74|73 _ 71 73 69 _|'+
'69 71 73 74 76 78|79 _ 78 _ 76 _|78 _ 69 _ 73 _|74 _ _ _ _ _|'+
'74 _ 67 66 67 _|76 _ 67 66 67 _|74 _ 72 _ 71 _|69 67 66 67 69 _|'+
'62 64 66 67 69 71|72 _ 71 _ 69 _|71 74 67 _ 66 _|67 _ _ _ _ _',
'55+59+62 _ _ _ 57 _|59 _ _ _ _ _|60 _ _ _ _ _|59 _ _ _ _ _|'+
'57 _ _ _ _ _|55 _ _ _ _ _|62 _ 59 _ 55 _|62 _ 50 60 59 57|'+
'59 _ _ _ 57 _|55 _ 59 _ 55 _|60 _ _ _ _ _|59 _ 60 59 57 55|'+
'57 _ _ _ 54 _|55 _ _ _ 59 _|60 _ 62 _ 50 _|55 _ _ _ 43 _|'+
'55 _ _ _ _ _|54 _ _ _ _ _|52 _ 55 _ 52 _|57 _ _ _ 45 _|'+
'57 _ _ _ _ _|59 _ 62 _ 61 _|62 _ 54 _ 57 _|62 _ 50 _ 60 _|'+
'59 _ 62 _ 59 _|60 _ 64 _ 60 _|59 _ 57 _ 55 _|62 _ _ _ _ _|'+
'50 _ _ _ 54 _|52 _ 55 _ 54 _|55 _ 47 _ 50 _|55+59+62 _ 50 _ 43 _')
const minor=dance(295,
'82 _ 81 _ 79 _|81 _ 74 _ 74 _|79 _ 67 69 70 72|74 _ _ _ _ _|'+
'75 _ 77 75 74 72|74 _ 75 74 72 70|72 _ 74 72 70 72|69 _ _ _ _ _|'+
'82 _ 81 _ 79 _|81 _ 74 _ 74 _|79 _ 67 69 70 72|74 _ _ _ _ _|'+
'77 _ 79 77 75 74|75 _ 77 75 74 72|74 _ 79 _ 72 _|70 _ _ _ _ _|'+
'74 _ 70 72 74 76|77 _ 79 _ 81 _|82 _ 79 81 82 79|81 _ 79 81 77 _|'+
'65 67 69 70 72 74|75 _ 74 _ 72 _|77 _ 70 _ 69 _|70 _ _ _ _ _|'+
'67 _ 74 72 74 _|67 _ 75 74 75 _|67 74 66 72 67 70|69 _ _ _ _ _|'+
'63 64 66 67 69 70|72 _ 70 _ 69 _|70 72 74 67 66 _|67 _ _ _ _ _',
'55 _ _ _ _ _|53 _ _ _ _ _|51 _ _ _ _ _|50 _ 62 60 58 57|'+
'55+58 _ _ _ 57 _|58 _ _ _ 55 _|57 _ 54 _ 55 _|50 _ 62 60 58 57|'+
'55 _ _ _ _ _|53 _ _ _ _ _|51 _ _ _ _ _|50 _ 62 60 59 57|'+
'59+62 _ _ _ 55 _|60 _ 57 _ 53 _|58 _ 51 _ 53+57 _|58+62+65 _ _ _ 46 _|'+
'58 _ _ _ _ _|57 _ 55 _ 53 _|55 _ 48 _ 46 _|53 _ _ _ _ _|'+
'57 _ 55 _ 53 _|55 _ 53 _ 51 _|50 _ 51 _ 53 _|46 _ 62 _ 60 _|'+
'59+62 _ _ _ _ _|60 _ _ _ _ _|58 _ 57 _ 55 _|62 _ 57 55 54 48|'+
'50 _ _ _ _ _|51 _ 50 _ 46 _|45 _ 46 _ 50 _|55+59+62 _ _ _ 43 _')
// Subdivide the two sixteenths in bar 31 on both passes.
minor.ms/=2
for(const part of ['lead','left'])minor[part]=minor[part].flatMap(chord=>[chord,[]])
for(const offset of [46*12,62*12]){
 minor.lead.splice(offset,12,[70],[],[72],[74],[67],[],[],[],[66],[],[],[])
}
const credits=['巴赫 · BWV 846','佩措尔德 · BWV Anh. 114','佩措尔德 · BWV Anh. 115']
tunes.push(['C大调前奏曲'],['G大调小步舞曲'],['G小调小步舞曲'])
const duos=[null,star,joy,tiger,null,null,prelude,major,minor]
const scores=tunes.map(([name,...parts])=>parts.join(''))
let deadline=0
function ensemble(piece){
 const i=pos++,ms=piece.ms/prefs.speed
 const lead=piece.lead[i][0]
 if(lead!=null)note(lead-60,false,true,piece.ms*(piece.lead[i+1]?.length?0.8:1.65))
 if(prefs.duo!==0||piece.flow){
  const struck=new Set([lead])
  for(const lane of [piece.echo,piece.inner,piece.left]){
   if(!lane)continue
   for(const n of lane[i]){
    if(struck.has(n))continue
    struck.add(n)
    note(n-60,false,false,0,piece.flow ? .7 : lane===piece.echo ? .58 : .46)
   }
  }
 }
 const now=performance.now()
 deadline=Math.max(deadline,now-40)+ms
 timer=setTimeout(tick,Math.max(1,deadline-now))
}
function tick(){
 if(end&&Date.now()>=end){home();showCow(9,3500);return}
 volume();hint.textContent=end?'剩余 '+Math.ceil((end-Date.now())/60000)+' 分钟 · 结束时渐弱':''
 const piece=duos[song], seq=piece?piece.lead:scores[song]
 if(pos>=seq.length){
  if(!end){mode='';pos=0;paint();showCow(5,1800);return}
  pos=0
 }
 if(piece)return ensemble(piece)
 const step=480
 const q=seq[pos]
 if(q!==' '){note(pitches[+q],false,true,seq[pos+1]===' '?390:step*.82);if(prefs.bed&&pos%(step<480?8:4)===0)note(pitches[+q]-12,true)}
 pos++
 timer=setTimeout(tick,step/prefs.speed)
}
function pause(){stop();mode='pause';paint()}
function press(n){note(n);if(mode!=='listen')showCow(4,1400)}
for(let i=0;i<10;i++){
 const n=pitches[i]
 for(let x=n;x<(pitches[i+1]||n+1);x++){
 const b=document.createElement('button');b.className='key'+(x===n?'':' black');b.id='k'+x
 if(x===n)b.textContent=letters[i];else b.style.left=(i+1)*10+'%'
 b.ariaLabel=['Do','Re','Mi','Fa','Sol','La','Si'][i%7]+(x>n?' 升音':'')+(i>=7?' 高音':'')
 b.onpointerdown=e=>{if(e.button===0)press(x)};b.onclick=e=>{if(e.detail===0)press(x)}
 $('keys').append(b)
 }
}
window.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 let i=letters.indexOf(e.key.toUpperCase())
 if(i>=0)press(pitches[i])
 if(e.key==='Escape')mode==='listen'?pause():home()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='listen')pause();else home()}})
home()

function show(title,html){
 $('content').innerHTML='<h2>'+title+'</h2>'+html+(mode==='listen'?'<button class="link" onclick="modal.close();home()">立即停声</button>':'')
 if(!modal.open)modal.showModal()
}
modal.onclick=e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()}
function songs(){
 show('我的曲单','<small>'+(read('song',null)===null?'选一首，听小牛弹。':'上次选择了《'+tunes[song][0]+'》')+'</small>'+[6,7,8,0,1,2,3,4,5].map(i=>`<button class="item" onclick="song=${i};save('song',song);modal.close();listen()"><span>${tunes[i][0]}${i>=6?"<small>"+credits[i-6]+"</small>":""}</span> ${i===song&&mode==='listen'?'正在播放':icon('listen')}</button>`).join('')+'<small>选择后立即播放，曲目偏好保存在本机。</small>')
}
function select(label,k,items,value){
 return '<label>'+label+'<select id="'+k+'">'+items.map(([v,s])=>'<option value="'+v+'" '+(v==value?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
}
function settings(){
 show('听感调节','<label>音量<input type="range" id="gain" min="0" max="100" value="'+vol.value+'" oninput="this.nextElementSibling.value=this.value+&quot;%&quot;"><output>'+vol.value+'%</output></label>'+select('琴键触感','soft',[[1,'柔一点'],[0,'清脆']],+prefs.soft)+(duos[song]?.flow?'':duos[song]?select('伴奏','duo',[[1,'钢琴合奏'],[0,'只听旋律']],prefs.duo??1):select('伴奏','bed',[[0,'只听旋律'],[1,'轻柔长音']],+prefs.bed))+select('音调','lower',[[0,'原调'],[1,'低八度']],+prefs.lower)+select('速度','speed',[[.75,'慢一点'],[1,'原速'],[1.2,'快一点']],prefs.speed)+select('陪听定时','time',[[0,'播放一遍'],[1,'1 分钟'],[5,'5 分钟'],[15,'15 分钟'],[30,'30 分钟']],prefs.time)+'<small>定时播放会整首循环，应用设置或继续播放时重新计时，最后 8 秒渐弱。切到后台将停声。</small><button class="pill blue" onclick="applyPrefs()">应用设置</button>')
}
function applyPrefs(){
 vol.value=+$('gain').value;volume()
 for(const k of ['soft','bed','duo','lower','speed','time'])if($(k))prefs[k]=+$(k).value
 save('prefs',prefs);modal.close()
 if(mode==='listen')listen(true)
}
const fields=[['听到的声音','说不清','蝉鸣声','嗡嗡声','嘶嘶声','其他'],['声音高低','说不清','偏低','中等','偏高'],['近一周的影响','说不清','没有影响','有些困扰','比较困扰','非常困扰']]
function record(){
 show('此刻，耳鸣有多困扰你？','<div class="moods">'+['轻微','有些困扰','很困扰'].map((v,i)=>'<button class="mood" aria-pressed="false" onclick="pickMood(this)"><img src="'+[5,8,6][i]+'.webp" alt=""><span>'+v+'</span></button>').join('')+'</div><div class="row"><button class="pill blue" id="saveMood" disabled onclick="addLog(this.value)">保存记录</button><button class="pill" onclick="details()">详细记录</button></div><small>仅保存在当前浏览器中。</small>')
}
function pickMood(b){
 for(const el of document.querySelectorAll('.mood'))el.setAttribute('aria-pressed',String(el===b))
 $('saveMood').disabled=false
 $('saveMood').value='此刻耳鸣 · '+b.textContent
}
function details(){
 show('记录耳鸣感受',fields.map(([q,...opts],i)=>select(q,'q'+i,opts.map(x=>[x,x]),'')).join('')+'<small>按感受填写就好。这是个人记录，不用于诊断。只保存在这台设备的当前浏览器中。</small><div class="row"><button class="pill blue" onclick="addLog(fields.map((_,i)=>$(\'q\'+i).value).join(\' · \'))">保存记录</button><button class="pill" onclick="modal.close()">跳过</button></div>')
}
function feedback(){
 if(mode==='listen')pause()
 vol.value=Math.min(+vol.value,12);volume()
 show('先歇一会儿','<img src="6.webp" alt="抱抱"><p>琴声已停。愿意记下刚才的感受吗？</p><div class="row">'+['太响','太尖','太重复','今天不想听'].map(v=>`<button class="pill" onclick="addLog('《'+tunes[song][0]+'》 · ${v}')">${v}</button>`).join('')+'</div>')
}
function addLog(v){
 log.unshift(new Date().toLocaleString('zh-CN')+' | '+v);save('log',log);records()
}
function records(confirm=false){
 show('耳鸣日记','<div class="row"><button class="pill blue" onclick="record()">记录耳鸣感受</button>'+(log.length?`<button class="pill" onclick="${confirm?"log=[];save('log',log);records()":"records(true)"}">${confirm?'确认清空':'清空记录'}</button>`:'')+'</div><p>'+(saved?'只保存在当前浏览器，清除浏览器数据后会丢失。':'当前浏览器无法保存，仅本次有效。')+'</p>'+(log.length?'':'<img src="8.webp" alt="我在听"><p>还没有记录。想写的时候再来吧。</p>')+(log[0]?.includes('非常困扰')?'<p>如果耳鸣持续影响生活，建议安排耳鼻喉科或听力评估。</p>':'')+'<div id="logs"></div>')
 log.forEach(s=>{const p=document.createElement('div');p.className='item';p.textContent=s.replace(' | ','　');$('logs').append(p)})
}
const advice='<small>若耳鸣同时伴随突然听力下降，请立即去耳鼻喉科或急诊，争取在 24 小时内接受评估。<a href="https://www.nice.org.uk/guidance/ng155/chapter/Recommendations#referral" target="_blank" rel="noopener">NICE 指南 1.2.3</a></small>'
function guide(){
 show('怎么玩？','<p>点一下小牛，它会回应你。听小牛弹一曲，或用键盘 A 到分号演奏白键。鼠标和触屏可以弹所有琴键。</p><p>点圆形按钮播放或暂停。可以跟着粉色琴键弹，也可以自己弹。</p><p>点「琴房」或按 Esc 停声并返回。切到后台会停止播放。曲目、调音偏好和可选记录保存在本机。</p><p>本网站提供音乐陪伴，不能诊断或治疗耳鸣。</p>'+advice)
}
function chat(){
 show('和小牛聊聊','<img id="face" src="8.webp" alt="小牛"><p id="response" aria-live="polite">我能听懂一些简单指令，比如「轻一点」「暂停」或「换首歌」。</p><form class="row" id="ask"><input type="text" id="msg" aria-label="告诉小牛" placeholder="说给小牛听…" required maxlength="150"><button class="pill blue">发送</button></form><small>本机关键词回复，不保存聊天内容。</small>'+advice)
 $('ask').onsubmit=e=>{
 e.preventDefault();let t=$('msg').value.replace(/\s/g,''),reply
 $('msg').value=''
 if(/听不|听不到|听力|聋|耳朵|听着闷|听得不|听.*模糊|突然.*(声音|没声)|听清|听见不了/.test(t)){
 home();reply='琴声已停。如果突然听不清周围的声音，请立即去耳鼻喉科或急诊。如果只是网页没有声音，可以检查播放设置。'
 }else if(/停|不舒服|难受|太响|太尖|别弹/.test(t)){
 home();vol.value=Math.min(+vol.value,12);volume();reply='停下来了。先安静一会儿吧。'
 }else if(/轻|调低|小声|小点|小一/.test(t)){
 vol.value=Math.max(0,+vol.value-6);volume();reply='网页音量已调到 '+vol.value+'%。'
 }else if(/换|选曲/.test(t)){songs();return}
 else if(/网页|设备|没声/.test(t)){home();reply='已停声。可以检查网页是否静音，或确认设备的音频输出。'}
 else{home();reply='我还没听懂，先把琴声停下来了。'}
 $('response').textContent=reply
 }
}

