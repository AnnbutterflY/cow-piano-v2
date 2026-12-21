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
const $=s=>document.getElementById(s), copy=$('copy'),modal=$('modal'),hint=$('hint'),vol=$('vol'),letters='ASDFGHJKL;', pitches=[0,2,4,5,7,9,11,12,14,16]
const tunes=[
['月夜牧场','0245 42  1354 21  0247 54  3210    ','0235 47  1356 54  0425 42  3100    '],
['小星星','0044554 3322110 4433221 4433221 0044554 3322110 '],
['欢乐颂','223443210012211 223443210012100 '],
['两只老虎','01200120234 234 454320454320040 040 '],
['云朵散步','420 124 532 235 674 542 310 0   ','457 542 532 123 457 542 310 0   '],
['晚风来信','754 245 643 134 532 024 321 0   ','754 257 643 135 532 054 321 0   ']]
let saved=true
function read(k,f){try{return JSON.parse(localStorage.getItem('moo-'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('moo-'+k,JSON.stringify(v))}catch{saved=false}}
let song=read('song',0),prefs=read('prefs',{soft:true,bed:false,speed:1,time:0,lower:false}),log=read('log',[]),dark=read('night',false)
let mode='',phase='',pos=0,round=0,timer,end=0,ctx,bus,sequence=[],idx=0,echo=[],last,prev=22,voices=new Set()
function audio(){
 if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);volume()}
 if(ctx.state==='suspended')ctx.resume()
}
function volume(){
 const v=+vol.value
 $('level').textContent=v+'%';$('mute').innerHTML=icon(v?'sound':'silent')
 if(bus)bus.gain.setTargetAtTime(v/100*(end?Math.max(0,Math.min(1,(end-Date.now())/8000)):1),ctx.currentTime,.015)
}
vol.oninput=volume
function muteSound(){if(+vol.value){prev=vol.value;vol.value=0}else vol.value=prev;volume()}
const cowNames=['弹琴','听歌','跳过星星','月亮摇篮','收到','好耶','抱抱','没电了','我在听','晚安']
let reactionTimer,requestId=0
function currentCow(){
 if(phase==='done')return 5
 if(phase==='wait'||phase==='input')return 8
 if(phase==='demo'||phase==='reply')return 0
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
 img.src=id+'.png'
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
 if(phase==='wait'){say('试试亮起来的 '+letters[pitches.indexOf(sequence[pos])]+' 键吧！');return}
 if(phase==='demo'||phase==='reply'){say('听我弹一句～');return}
 if(phase==='input'){say('你先弹，我来学！');return}
 say('')
}
function note(n,pad=false){
 audio()
 const t=ctx.currentTime,f=261.626*Math.pow(2,(n-(prefs.lower?12:0))/12)
 for(const [h,a] of pad?[[1,.056],[1.5,.032]]:[[1,.31],[2,.103],[3,.046],[4,.018],[5,.009]]){
 const o=ctx.createOscillator(),g=ctx.createGain(),dur=pad?4.7:2.4
 o.frequency.value=f*h;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+(pad?.65:prefs.soft?.045:.008));g.gain.exponentialRampToValueAtTime(.00001,t+dur/Math.sqrt(h))
 o.connect(g).connect(bus);o.start();o.stop(t+dur);voices.add(o);o.onended=()=>voices.delete(o)
 }
 if(!pad){react();const el=$('k'+n);clearTimeout(el.off);el.classList.add('on');el.off=setTimeout(()=>el.classList.remove('on'),340)}
}
function clearKeys(){document.querySelectorAll('.key').forEach(k=>k.classList.remove('on','target'))}
function stop(){say('');clearTimeout(timer);end=0;phase='';echo=[];clearKeys();for(const o of voices)o.stop();voices.clear();volume()}
function paint(){
 document.body.classList.toggle('dark',dark);document.body.classList.toggle('playing',!!mode)
 $('theme').innerHTML=icon(dark?'sun':'moon')
 showCow()
 $('label').innerHTML=icon('piano')+({listen:'正在陪听',pause:'已暂停',duet:'轮流合奏',echo:'小牛跟弹'}[mode]||'自由弹奏')
}
function night(){dark=!dark;save('night',dark);paint();if(dark&&!mode)showCow(9,2200)}
function home(){
 stop();mode='';paint()
 copy.innerHTML=`<h1>今天想<mark>怎么听</mark>？</h1><p class="lead">听小牛弹一首曲子，或者一起弹几句。</p>
 <div class="row"><button class="big blue" onclick="listen()">${icon('listen')}听小牛弹</button><button class="big yellow" onclick="duet()">${icon('music')}和牛合奏</button></div>
 <button class="link" data-i onclick="record()">${icon('edit')}记录耳鸣感受 <small>（可跳过）</small></button>`
 hint.textContent='点击琴键，或用电脑键盘弹奏'
}
function ui(title,desc,buttons,below){
 paint();copy.innerHTML='<h1>'+title+'</h1><p class="lead">'+desc+'</p><div class="row">'+buttons+'</div><div class="row">'+below+'<button class="link" onclick="home()">返回琴房</button></div>'
}
const btn=(s,fn,c='blue',i='')=>`<button class="big ${c}" onclick="${fn}">${i?icon(i):''}${s}</button>`
function listen(resume=false){
 stop();audio();mode='listen';if(!resume)pos=round=0
 if(prefs.time)end=Date.now()+prefs.time*60000
 ui(tunes[song][0],'小牛在弹琴，你也可以随时加入。',btn('暂停','pause()','blue','pause')+btn('换首曲子','songs()','yellow','list'),'<button class="link" onclick="duet()">一起合奏</button><button class="link" onclick="feedback()">不太舒服</button>')
 tick()
}
function tick(){
 if(end&&Date.now()>=end){home();showCow(9,3500);return}
 volume();hint.textContent=end?'剩余 '+Math.ceil((end-Date.now())/60000)+' 分钟 · 结束时渐弱':'点击琴键，加入旋律'
 const seq=tunes[song][round%2+1]||tunes[song][1],q=seq[pos]
 if(q!==' '){note(pitches[+q]);if(prefs.bed&&pos%4===0)note(pitches[+q]-12,true)}
 if(++pos>=seq.length){pos=0;round++}
 timer=setTimeout(tick,480/prefs.speed)
}
function pause(){
 stop();mode='pause';hint.textContent='琴声已暂停'
 ui(tunes[song][0],'休息一下，想听时再继续。',btn('继续听','listen(true)','blue','listen')+btn('换首曲子','songs()','yellow','list'),'<button class="link" onclick="feedback()">记录听感</button>')
}
function duet(next=false){
 stop();audio();mode='duet';phase='demo'
 const line=tunes[song][1].replaceAll(' ','')
 idx=next?(idx+3)%line.length:0
 sequence=(line+line).slice(idx,idx+3).split('').map(i=>pitches[i]);pos=0
 ui('和牛合奏','《'+tunes[song][0]+'》 · 小牛先弹，你来接。',btn('小牛代弹','assist()')+btn('让小牛跟我','imitate()','yellow'),'<button class="link" onclick="listen()">只听这首</button>')
 hint.textContent='先听小牛弹一句'
 run(sequence,()=>{phase='wait';showCow();target();say('轮到你啦，我等你～')})
}
function run(arr,done,i=0){
 if(i===arr.length){done();return}
 note(arr[i]);timer=setTimeout(()=>run(arr,done,i+1),600/prefs.speed)
}
function target(){
 clearKeys();$('k'+sequence[pos]).classList.add('target')
 hint.textContent='轮到你啦，按亮起的 '+letters[pitches.indexOf(sequence[pos])]+' 键'
}
function assist(){stop();phase='demo';showCow();hint.textContent='这一句交给小牛';run(sequence.slice(pos),finish)}
function finish(){
 phase='done';clearKeys()
 ui('弹完一句啦','想再弹一句，还是听小牛继续？',btn('再来一句','duet(true)')+btn('只听琴声','listen()','yellow'),'<button class="link" onclick="imitate()">让小牛跟我</button>')
 say('');react('★',true);hint.textContent='想停在这里也可以'
}
function imitate(){
 stop();audio();mode='echo';phase='input';hint.textContent='任意弹一到三个音'
 ui('你弹我学','弹一到三个音，停一下，小牛就会回应。',btn('轮流合奏','duet()')+btn('只听琴声','listen()','yellow'), '')
}
function reply(i=0){
 if(i===0){showCow(0);say('我也来弹一遍！',1200)}phase='reply';hint.textContent='小牛在跟你弹'
 note(echo[i].n)
 if(i+1<echo.length)timer=setTimeout(()=>reply(i+1),echo[i+1].dt)
 else{echo=[];timer=setTimeout(()=>{phase='input';showCow(4,1400);hint.textContent='我听到了，再来一句？'},450)}
}
function press(n){
 note(n)
 if(!mode||mode==='pause')showCow(4,1400)
 if(phase==='wait'){
 if(n!==sequence[pos]){showCow(6,1800);say('没关系，再试一次吧！');hint.textContent='慢慢来，再试试亮起的键';return}
 if(++pos===sequence.length)finish();else{target();showCow(4,900);say('')}
 }else if(phase==='input'){
 clearTimeout(timer);let now=performance.now();echo.push({n,dt:now-last});last=now
 if(echo.length===3)phase='reply'
 timer=setTimeout(()=>reply(),echo.length===3?550:1250)
 }
}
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
 $('content').innerHTML='<h2>'+title+'</h2>'+html+(mode==='listen'||mode==='duet'||mode==='echo'?'<button class="link" onclick="modal.close();home()">立即停声</button>':'')
 if(!modal.open)modal.showModal()
}
modal.onclick=e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()}
function songs(){
 show('我的曲单','<small>'+(read('song',null)===null?'选一首，听小牛弹。':'上次选择了《'+tunes[song][0]+'》')+'</small>'+tunes.map(([name],i)=>`<button class="item" onclick="song=${i};save('song',song);modal.close();listen()">${name} ${i===song&&mode==='listen'?'正在播放':icon('listen')}</button>`).join('')+'<small>选择后立即播放，曲目偏好保存在本机。</small>')
}
function select(label,k,items,value){
 return '<label>'+label+'<select id="'+k+'">'+items.map(([v,s])=>'<option value="'+v+'" '+(v==value?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
}
function settings(){
 show('调音与定时',select('琴键触感','soft',[[1,'柔一点'],[0,'清脆']],+prefs.soft)+select('伴奏','bed',[[0,'只听旋律'],[1,'轻柔长音']],+prefs.bed)+select('音调','lower',[[0,'原调'],[1,'低八度']],+prefs.lower)+select('速度','speed',[[.75,'慢一点'],[1,'原速'],[1.2,'快一点']],prefs.speed)+select('陪听定时','time',[[0,'不限时'],[1,'1 分钟'],[5,'5 分钟'],[15,'15 分钟'],[30,'30 分钟']],prefs.time)+'<small>定时从应用设置或继续播放时重新开始，最后 8 秒渐弱。切到后台将停声。</small><button class="pill blue" onclick="applyPrefs()">应用设置</button>')
}
function applyPrefs(){
 for(let k in prefs)prefs[k]=+$(k).value
 save('prefs',prefs);modal.close()
 if(mode==='listen')listen(true)
}
const fields=[['听到的声音','说不清','蝉鸣声','嗡嗡声','嘶嘶声','其他'],['声音高低','说不清','偏低','中等','偏高'],['近一周的影响','说不清','没有影响','有些困扰','比较困扰','非常困扰']]
function record(){
 show('记录耳鸣感受',fields.map(([q,...opts],i)=>select(q,'q'+i,opts.map(x=>[x,x]),'')).join('')+'<small>按感受填写就好。这是个人记录，不用于诊断。只保存在这台设备的当前浏览器中。</small><div class="row"><button class="pill blue" onclick="addLog(fields.map((_,i)=>$(\'q\'+i).value).join(\' · \'))">保存记录</button><button class="pill" onclick="modal.close()">跳过</button></div>')
}
function feedback(){
 if(mode==='listen')pause()
 vol.value=Math.min(+vol.value,12);volume()
 show('先歇一会儿','<img src="6.png" alt="抱抱"><p>琴声已停。愿意记下刚才的感受吗？</p><div class="row">'+['太响','太尖','太重复','今天不想听'].map(v=>`<button class="pill" onclick="addLog('《'+tunes[song][0]+'》 · ${v}')">${v}</button>`).join('')+'</div>')
}
function addLog(v){
 log.unshift(new Date().toLocaleString('zh-CN')+' | '+v);save('log',log);records()
}
function records(confirm=false){
 show('听感记录','<div class="row"><button class="pill blue" onclick="record()">记录耳鸣感受</button>'+(log.length?`<button class="pill" onclick="${confirm?"log=[];save('log',log);records()":"records(true)"}">${confirm?'确认清空':'清空记录'}</button>`:'')+'</div><p>'+(saved?'只保存在当前浏览器，清除浏览器数据后会丢失。':'当前浏览器无法保存，仅本次有效。')+'</p>'+(log.length?'':'<img src="8.png" alt="我在听"><p>还没有记录。想写的时候再来吧。</p>')+(log[0]?.includes('非常困扰')?'<p>如果耳鸣持续影响生活，建议安排耳鼻喉科或听力评估。</p>':'')+'<div id="logs"></div>')
 log.forEach(s=>{const p=document.createElement('div');p.className='item';p.textContent=s.replace(' | ','　');$('logs').append(p)})
}
const advice='<small>若耳鸣同时伴随突然听力下降，请立即去耳鼻喉科或急诊，争取在 24 小时内接受评估。<a href="https://www.nice.org.uk/guidance/ng155/chapter/Recommendations#referral" target="_blank" rel="noopener">NICE 指南 1.2.3</a></small>'
function guide(){
 show('怎么玩？','<p>点一下小牛，它会回应你。听小牛弹一曲，或用键盘 A 到分号演奏白键。鼠标和触屏可以弹所有琴键。</p><p>合奏时跟着亮键弹，没有时间限制。选「让小牛跟我」，小牛会照着你的节奏回应。</p><p>点「琴房」或按 Esc 停声并返回。切到后台会停止播放。曲目、调音偏好和可选记录保存在本机。</p><p>本网站提供音乐陪伴，不能诊断或治疗耳鸣。</p>'+advice)
}
function chat(){
 show('和小牛聊聊','<img id="face" src="8.png" alt="小牛"><p id="response" aria-live="polite">我能听懂一些简单指令，比如「轻一点」「暂停」或「换首歌」。</p><form class="row" id="ask"><input type="text" id="msg" aria-label="告诉小牛" placeholder="说给小牛听…" required maxlength="150"><button class="pill blue">发送</button></form><small>本机关键词回复，不保存聊天内容。</small>'+advice)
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

