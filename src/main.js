import {W,H,clamp,dist,command,counted,won,stars,touch,sealReach,MAX_RANGE} from './pond.js';
import {gardens,dateKey,daily} from './gardens.js';
import {Round,earned,nextPond,record,store,restore,storageKey,gameKey,example,encode,decode} from './records.js';
import {icon} from './icons.js';
import {wake,sound,music,setAudio} from './sound.js';
import {water,fireflies} from './water.js';

const $=s=>document.querySelector(s);
const home=$('#home'),game=$('#game'),scene=$('#scene'),sheet=$('#sheet'),panel=$('#panel');
const lake=water(scene),motes=fireflies($('#motes'));
const undo=$('[data-action=undo]'),reset=$('[data-action=restart]'),speaker=$('[data-action=audio]');
let storage,customMotion=false;
try{
  storage=window.localStorage;
  customMotion=typeof JSON.parse(storage.getItem(storageKey))?.calm==='boolean';
}catch{}
const progress=restore(storage);
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!customMotion)progress.calm=true;
let round,active,aim,drag,film,archive;
let view='home',previous='',lastFrame=0,lastPaint=0,prompt='',feedbackUntil=0;
let lastFinish=null,folder='home',keyAim,shotTime=0;
const duration=1370;
const nameOf=l=>l.day?'Daily · '+l.day:l.name;
const num=l=>String(gardens.indexOf(l)+1).padStart(2,'0');
const label=(text)=>$('#announce').textContent=text;
const btn=(action,text,style='secondary')=>'<button class="'+style+'" data-action="'+action+'">'+text+'</button>';
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>';
const starRow=n=>'<span class="stars" role="img" aria-label="'+n+' out of 3 stars">'+[1,2,3].map(i=>icon('star',i<=n?'on':'')).join('')+'</span>';
for(const b of document.querySelectorAll('button[data-icon]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));

function config(save=false){
  speaker.innerHTML=icon(progress.audio?'audio':'mute');
  speaker.setAttribute('aria-label',progress.audio?'Mute sound':'Enable sound');
  document.body.classList.toggle('calm',progress.calm);
  setAudio(progress.audio);
  if(save)store(storage,progress);
}
function message(s,ms=900){
  $('#feedback').textContent=s;feedbackUntil=performance.now()+ms;
}
function dropAim(){
  if(drag&&scene.hasPointerCapture(drag.id))scene.releasePointerCapture(drag.id);
  aim=null;drag=null;keyAim=null;
}
function hidePanel(){
  if(sheet.open)sheet.close();
  sheet.className='';
  view=round?'game':'home';
  if(round)scene.focus({preventScroll:true});
  lastFrame=performance.now();
}
function showPanel(mode,title,body){
  view=mode;dropAim();
  panel.innerHTML='<h2 id="panel-title">'+title+'</h2>'+body;
  sheet.className=mode;
  if(!sheet.open)sheet.showModal();
  panel.querySelector('button')?.focus({preventScroll:true});
  sheet.scrollTop=0;
}
function leaveSharedLink(){
  if(location.hash.startsWith('#r1/'))history.replaceState(null,'',location.pathname+location.search);
}
function homescreen(){
  leaveSharedLink();
  dropAim();round=film=archive=active=lastFinish=null;
  hidePanel();view='home';game.hidden=true;home.hidden=false;$('#play').focus({preventScroll:true});
}
function options(parent='home'){
  previous=parent;
  const toggle=(key,text)=>'<button data-action="'+key+'" aria-pressed="'+!!progress[key]+'">'+text+'<b>'+(progress[key]?'On':'Off')+'</b></button>';
  showPanel('settings','Settings','<div class="settings">'+toggle('audio','Sound')+
    toggle('calm','Reduced motion')+toggle('help','Aim guide')+'</div>'+
    btn('guide','How to play')+btn('back','Done','gold'));
}
function guide(){
  showPanel('guide','How to play',
    '<p><strong>Skip.</strong> Tap where you want to land or drag back anywhere and release. Longer pulls travel farther. Bounce off the banks and stones.</p>'+
    '<p><strong>Echo.</strong> Cross every crescent in one shot. On your next shot the blue echo retraces that route. Touch blue flowers after the last seal lights.</p>'+
    '<p><strong>Score.</strong> Meet par for three stars. One extra shot earns two. Undo is free.</p>'+
    '<p>← → turn · ↑ ↓ power · Shift for fine aim<br>Space to fire · Z undo · R reset · Esc pause</p>'+btn('guideBack','Got it','gold'));
}
function pondList(from='home'){
  folder=from;
  const total=gardens.reduce((sum,l)=>sum+earned(progress,l),0);
  const spots=gardens.map((l,i)=>{
    const n=earned(progress,l);
    return '<button data-action="level" data-idx="'+i+'" class="'+(l===nextPond(progress)?'selected':'')+
      '" aria-label="Pond '+num(l)+', '+l.name+', '+n+' stars, par '+l.par+'" title="'+l.name+'">'+
      '<strong>'+num(l)+'</strong><span class="caption">'+l.name+'</span>'+starRow(n)+'</button>';
  });
  showPanel('map','Ponds','<small>'+total+' / 45 stars</small><div id="ponds">'+spots.join('')+'</div>'+btn('mapBack','Back'));
}
function pause(){
  if(!round||view!=='game')return;
  const l=round.level,best=progress.best[gameKey(l)];
  showPanel('pause',film?'Replay paused':nameOf(l),
    '<p>Par '+l.par+(best?' · Best '+best:'')+'</p>'+btn('resume','Resume','gold')+
    (film?btn('exitFilm','Exit replay'):pair(btn('restart','Restart'),btn('watch','Show route')))+
    pair(btn('ponds','Ponds'),btn('settings','Settings'))+btn('home','Main menu'));
}
function setup(l,fromLink=false){
  if(!fromLink)leaveSharedLink();
  dropAim();active=null;film=null;archive=null;lastFinish=null;
  round=new Round(l);game.hidden=false;home.hidden=true;
  hidePanel();lake.resize();message('',0);
  $('#number').textContent=l.day?'':num(l);
  $('#pond-name').textContent=l.name;
  $('#petals').innerHTML=l.flowers.map(()=>icon('bloom')).join('');
  sync();label(nameOf(l)+'. Par '+l.par+'. '+instruction());
}
function instruction(){
  const {level:l,state}=round;
  if(film)return (film.demo?'Par route':'Replay')+' · '+Math.min(state.steps+1,film.cmds.length)+' / '+film.cmds.length;
  if(!progress.help)return 'Par '+l.par+'  ·  '+(progress.best[gameKey(l)]?'Best '+progress.best[gameKey(l)]:'Light every lotus');
  if(aim){
    const launch=keyAim?'Space to launch':drag?'Release to launch':'Click to launch';
    const n=counted(aim.next.lit)-counted(state.lit);
    if(won(l,aim.next))return 'Clear shot!  ·  '+launch;
    if(l.seals.length&&l.seals.every(s=>touch(aim.path,s,sealReach)<=1))return 'Echo ready on the next shot';
    if(n)return n+(n===1?' lotus':' lotuses')+' in reach  ·  '+launch;
    if(!keyAim&&!drag&&!l.seals.length)return 'Click to skip  ·  Drag back for more power';
    if(keyAim)return '← → Turn    ↑ ↓ Power    Space to launch';
    if(drag)return 'Pull farther for power  ·  Return to start to cancel';
  }
  const missing=l.flowers.some((f,i)=>f.moon&&!(state.lit&(1<<i)));
  if(missing){
    const seals=l.seals;
    if(seals.every(s=>touch(state.path,s,sealReach)<=1)){
      return active?'Your echo is waking the moonlight':'Reach blue after your echo lights '+(seals.length===1?'the moon':'both moons');
    }
    if(state.steps>=3&&!active&&!aim)return 'Need a hint?  Pause and choose Show route';
    return seals.length===1?'Cross the crescent to set up your echo':'Cross both crescents in one shot to set up your echo';
  }
  if(l===gardens[0]&&!state.steps)return 'Drag back and release, or tap beyond the flowers';
  if(l===gardens[1]&&!state.steps)return 'Bounce off the bank to light all three in one shot';
  return 'Light the gold lotuses  ·  Par '+l.par;
}
function sync(){
  const {state,level:l}=round;
  let lit=state.lit;
  if(active)active.buds.forEach((when,i)=>{if(when<=shotTime)lit|=1<<i});
  const count=counted(lit);
  const dots=$('#petals').children;
  for(let i=0;i<dots.length;i++)dots[i].classList.toggle('on',i<count);
  $('#lit').textContent=count+' / '+l.flowers.length;
  $('#shots').textContent='Shots  '+(state.steps+(active?1:0));
  $('#exit-film').hidden=!film;
  game.toggleAttribute('data-film',!!film);
  undo.hidden=reset.hidden=!!film;
  undo.disabled=!active&&!state.steps;
  prompt='';
}
function fire(shot){
  if(active||view!=='game'||!shot)return;
  dropAim();active=shot;shotTime=0;message('',0);sound('launch');
  sync();
}
function finish(){
  const l=round.level,n=round.state.steps;
  const award=stars(n,l.par);
  const best=record(progress,l,n),saved=store(storage,progress);
  lastFinish={best,saved,award,n};
  successPanel();
}
function successPanel(){
  const {best,saved,award,n}=lastFinish;
  const l=round.level,last=l===gardens.at(-1);
  const heading=l.day?'Daily complete':last?'Daybreak!':n===1?'In one skip!':n<l.par?'Under par!':'Pond clear!';
  const next=l.day||last?btn('ponds','Ponds','gold'):btn('next','Next pond','gold');
  showPanel('win',heading,starRow(award)+'<p>'+nameOf(l)+'<br><strong>'+n+(n===1?' shot':' shots')+' · Par '+l.par+'</strong></p>'+
    (saved?(best?'<small>Personal best</small>':''):'<small>Progress stays in this session</small>')+
    next+pair(btn('restart','Try again'),btn('film','Replay'))+pair(btn('share','Share replay'),btn('home','Main menu'))+
    '<small aria-live="polite" id="copied"></small>');
}
async function share(){
  const data=encode(round.level,round.commands),status=$('#copied');
  if(!data){status.textContent='Share supports up to 120 shots.';return}
  const url=new URL(location.href);url.search='';url.hash=data;
  try{await navigator.clipboard.writeText(url.href);status.textContent='Replay link copied'}
  catch{
    const input=document.createElement('input');
    input.className='link';input.readOnly=true;input.value=url.href;input.setAttribute('aria-label','Replay link');
    status.replaceChildren(input);input.select();
  }
}
function watch(cmds,demo=false,shared=false){
  archive=shared?null:{round,active,shotTime,finish:lastFinish};
  round=new Round(round.level);film={cmds,demo,delay:300};active=null;hidePanel();sync();message('',0);
}
function leaveFilm(){
  const saved=archive,l=round.level;
  if(!saved){setup(l);return}
  ({round,active,shotTime}=saved);lastFinish=saved.finish;film=archive=null;
  hidePanel();sync();message('',0);
  if(lastFinish)successPanel();
}
function filmOver(){
  showPanel('endfilm',film.demo?'Route complete':'Replay complete',
    '<p>'+nameOf(round.level)+' · '+round.state.steps+(round.state.steps===1?' shot':' shots')+'</p>'+
    btn('exitFilm',archive?(lastFinish?'Results':'Resume pond'):'Play this pond','gold')+
    pair(btn('again','Watch again'),btn('home','Main menu')));
}
function tick(ms){
  if(film&&!active){
    film.delay-=ms;
    if(film.delay<=0){
      if(round.state.steps>=film.cmds.length){filmOver();return}
      fire(round.calculate(film.cmds[round.state.steps]));
    }
  }
  if(!active)return;
  const before=shotTime;shotTime=Math.min(1,shotTime+ms/duration);
  const crossed=t=>(t>before||(!before&&t===0))&&t<=shotTime;
  if(active.path.banks.some(b=>crossed(b.t)))sound('bank');
  if(round.level.seals.length&&crossed(active.opens)){sound('seal');message('Moonlight!',540)}
  const n=active.buds.filter(crossed).length;
  if(n){
    sync();
    const now=active.buds.filter(t=>t<=shotTime).length;
    sound('bloom',counted(round.state.lit)+now-1);
    if(now>1)message('×'+now+'  Bloom',650);
  }
  if(shotTime<1)return;
  round.accept(active);active=null;sync();
  if(film){film.delay=420;return}
  if(won(round.level,round.state)){sound('win');finish();return}
  label(counted(round.state.lit)+' of '+round.level.flowers.length+'. '+instruction());
}
function rewind(){
  if(!round||film||view!=='game')return;
  dropAim();
  if(!active&&!round.undo())return;
  active=null;shotTime=0;sync();message('Undone',480);sound('undo');
}
function back(){
  if(view==='settings'){previous==='pause'?(hidePanel(),pause()):hidePanel()}
  else if(view==='guide')options(previous);
  else if(view==='map'){
    if(folder==='win')successPanel();
    else if(folder==='pause'){hidePanel();pause()}
    else hidePanel();
  }else if(view==='pause')hidePanel();
  else if(view==='endfilm')leaveFilm();
  else if(view==='win')homescreen();
  else if(view==='game'){if(keyAim||drag)dropAim();else pause()}
}
function choose(action,idx){
  wake();if(action!=='audio'&&action!=='undo')sound('press');
  switch(action){
    case 'play':setup(nextPond(progress));break;
    case 'level':setup(gardens[Number(idx)]);break;
    case 'daily':setup(daily(dateKey()));break;
    case 'next':setup(gardens[gardens.indexOf(round.level)+1]);break;
    case 'audio':case 'help':case 'calm':{
      progress[action]=!progress[action];config(true);
      if(view==='settings'){options(previous);panel.querySelector('[data-action='+action+']').focus()}
      if(action==='audio'&&progress.audio){wake();sound('press')}
      break;
    }
    case 'settings':options(view);break;
    case 'guide':guide();break;
    case 'guideBack':case 'back':case 'mapBack':back();break;
    case 'ponds':pondList(view);break;
    case 'pause':pause();break;
    case 'resume':hidePanel();break;
    case 'home':homescreen();break;
    case 'restart':setup(round.level);break;
    case 'undo':rewind();break;
    case 'share':share();break;
    case 'film':watch(round.commands);break;
    case 'watch':watch(example(round.level),true);break;
    case 'exitFilm':leaveFilm();break;
    case 'again':round=new Round(round.level);film.delay=250;hidePanel();sync();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(b&&!b.disabled)choose(b.dataset.action,b.dataset.idx);
});
sheet.addEventListener('cancel',e=>{e.preventDefault();back()});
sheet.addEventListener('click',e=>{if(e.target===sheet)back()});

const canAim=()=>view==='game'&&!active&&!film;
const pos=e=>lake.pointer(e.clientX,e.clientY);
function tapAim(p){
  const from=round.state.pos;
  const d=dist(p,from);
  if(d<12||p.x<0||p.x>W||p.y<0||p.y>H)return null;
  return round.calculate(command(Math.atan2(p.y-from.y,p.x-from.x),d));
}
function aimAt(p){
  const delta=dist(p,drag.start);
  const moved=dist({x:drag.x,y:drag.y},{x:drag.lastX,y:drag.lastY});
  if(moved>9)drag.pull=true;
  if(drag.pull&&moved<=9){aim=null;return}
  if(!drag.pull){aim=tapAim(p);return}
  aim=round.calculate(command(Math.atan2(drag.start.y-p.y,drag.start.x-p.x),delta*4.55));
}
scene.addEventListener('pointerdown',e=>{
  if(!canAim()||drag||e.button!==0||!e.isPrimary)return;
  e.preventDefault();wake();scene.focus({preventScroll:true});
  keyAim=null;
  const start=pos(e);
  drag={id:e.pointerId,start,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,pull:false};
  scene.setPointerCapture(e.pointerId);aimAt(start);
});
function move(e){
  if(!drag&&canAim()&&!keyAim&&progress.help&&e.pointerType==='mouse'&&!e.buttons){
    aim=tapAim(pos(e));return;
  }
  if(!drag||drag.id!==e.pointerId||!canAim())return;
  drag.lastX=e.clientX;drag.lastY=e.clientY;aimAt(pos(e));
}
scene.addEventListener('pointermove',move);
scene.addEventListener('pointerleave',()=>{if(!drag&&!keyAim)aim=null});
scene.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  move(e);const shot=aim;dropAim();if(shot)fire(shot);
});
for(const type of ['pointercancel','lostpointercapture'])scene.addEventListener(type,e=>{
  if(drag?.id===e.pointerId)dropAim();
});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||sheet.open)return;
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)back();return}
  if(view!=='game')return;
  if(e.code==='KeyR'&&!film){setup(round.level);return}
  if(e.code==='KeyZ'){rewind();return}
  if(e.code==='KeyP'){pause();return}
  if(!canAim()||drag)return;
  if(e.code==='Space'||e.code==='Enter'){
    if(document.activeElement?.tagName==='BUTTON')return;
    e.preventDefault();wake();if(keyAim&&aim)fire(aim);
    return;
  }
  if(!e.code.startsWith('Arrow'))return;
  e.preventDefault();scene.focus({preventScroll:true});wake();
  if(!keyAim){
    const f=round.level.flowers.find((f,i)=>!(round.state.lit&(1<<i)));
    const p=round.state.pos;
    keyAim={a:Math.atan2(f.y-p.y,f.x-p.x),power:clamp(dist(f,p)+100,180,MAX_RANGE)};
  }
  const step=(e.shiftKey?.2:2)*Math.PI/180,dp=e.shiftKey?3:30;
  if(e.code==='ArrowRight')keyAim.a+=step;
  if(e.code==='ArrowLeft')keyAim.a-=step;
  if(e.code==='ArrowUp')keyAim.power=Math.min(MAX_RANGE,keyAim.power+dp);
  if(e.code==='ArrowDown')keyAim.power=Math.max(30,keyAim.power-dp);
  aim=round.calculate(command(keyAim.a,keyAim.power));
});
function resize(){
  if(!round)return;
  dropAim();lake.resize();
  lake.paint(round.level,round.state,active,shotTime,null,performance.now(),progress.calm);
}
new ResizeObserver(resize).observe($('#field'));
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(active||film)pause();
    dropAim();
  }
  lastFrame=performance.now();
});
function loadLink(){
  const x=decode(location.hash);
  if(x){setup(x.level,true);watch(x.cmds,false,true)}
}
function frame(ms){
  requestAnimationFrame(frame);
  const delta=Math.max(0,Math.min(100,ms-lastFrame));lastFrame=ms;
  if(document.hidden||sheet.open)return;
  if(ms>=feedbackUntil&&$('#feedback').textContent)message('',0);
  if(view==='home'){
    if(ms-lastPaint>33){motes(ms,progress.calm);lastPaint=ms}
    return;
  }
  if(view!=='game')return;
  music(ms);tick(delta);
  if(round){
    lake.paint(round.level,round.state,active,shotTime,aim,ms,progress.calm);
    const note=instruction();
    if(prompt!==note){$('#hint').textContent=note;prompt=note}
  }
}
config();loadLink();
window.addEventListener('hashchange',loadLink);
requestAnimationFrame(frame);
