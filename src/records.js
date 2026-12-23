import {daily,gardens} from './gardens.js';
import {MAX_RANGE,initial,plan,replay,won,stars} from './pond.js';

// Commands are [angle in tenths of a degree, distance]. No recorded device input.
const demonstrations=[
  [[3420,910]], [[3155,1255]], [[0,820],[2490,232]],
  [[440,1583],[2431,1608]], [[147,1612],[3443,1016]],
  [[1638,1690],[515,1077]], [[3118,1577],[3219,1386]],
  [[3572,1314],[1545,1084]], [[1207,1655],[2816,398]],
  [[347,1507],[3009,1585],[53,943]], [[2583,1457],[438,848]],
  [[3007,1450],[3333,1119],[2114,1341],[2919,1690]],
  [[571,1669],[3360,1103],[1830,1371]],
  [[493,1489],[2033,1626],[3334,1690],[1816,1690]],
  [[2272,1648],[2483,1344],[741,832],[1794,1690]]
];

export function example(level){
  const id=level.source??gardens.indexOf(level);
  return demonstrations[id].map(([a,p])=>{
    if(level.mode&1)a=1800-a;
    if(level.mode&2)a=-a;
    return [(a+3600)%3600,p];
  });
}
export const gameKey=l=>l.day||String(gardens.indexOf(l)+1);
export function gameFor(key){
  if(/^(?:[1-9]|1[0-5])$/.test(key))return gardens[Number(key)-1];
  if(!/^20\d\d-\d\d-\d\d$/.test(key))return null;
  if(Number.isNaN(Date.parse(key))||new Date(key).toISOString().slice(0,10)!==key)return null;
  return daily(key);
}

export function encode(level,cmds){
  if(!cmds.length||cmds.length>120)return null;
  return '#r1/'+gameKey(level)+'/'+cmds.map(([a,b])=>
    a.toString(36).padStart(3,'0')+b.toString(36).padStart(3,'0')).join('');
}

export function decode(hash){
  if(typeof hash!=='string'||hash.length>750)return null;
  const parts=/^#r1\/([\d-]{1,10})\/((?:[a-z0-9]{6}){1,120})$/.exec(hash);
  if(!parts)return null;
  const level=gameFor(parts[1]);
  if(!level)return null;
  const cmds=parts[2].match(/.{6}/g).map(token=>[parseInt(token.slice(0,3),36),parseInt(token.slice(3),36)]);
  if(cmds.some(([a,p])=>a>=3600||p<1||p>MAX_RANGE))return null;
  let result;
  try{result=replay(level,cmds)}catch{return null}
  if(!won(level,result.state)||result.shots.length!==cmds.length)return null;
  return {level,cmds};
}

export class Round {
  constructor(level){this.level=level;this.history=[initial(level)];this.commands=[];}
  get state(){return this.history.at(-1)}
  calculate(cmd){return plan(this.level,this.state,cmd)}
  accept(shot) {
    this.history.push(shot.next);
    this.commands.push(shot.cmd);
  }
  undo(){
    if(this.commands.length===0)return false;
    this.history.pop();this.commands.pop();
    return true;
  }
}
export const storageKey='wispskip.garden.v1';
export function restore(storage){
  const p={best:{},audio:true,calm:false,help:true};
  try {
    const value=JSON.parse(storage.getItem(storageKey));
    for (const key of ['audio','calm','help'])if(typeof value?.[key]==='boolean')p[key]=value[key];
    for(const [key,shots] of Object.entries(value?.best||{})){
      if(Number.isSafeInteger(shots)&&shots>0&&gameFor(key))p.best[key]=shots;
    }
  }catch{ /* A missing or disabled storage area is a fresh start. */ }
  return p;
}
export function store(storage,progress){
  try{storage.setItem(storageKey,JSON.stringify(progress));return true}
  catch{return false}
}
export function record(progress,level,shots){
  const key=gameKey(level);
  if(shots<1||!Number.isInteger(shots)||progress.best[key]<=shots)return false;
  progress.best[key]=shots;
  return true;
}
export const earned=(progress,l)=>progress.best[gameKey(l)]?stars(progress.best[gameKey(l)],l.par):0;
export function nextPond(progress){
  return gardens.find(l=>!earned(progress,l))||gardens.find(l=>earned(progress,l)<3)||gardens[0];
}
