import {test} from 'node:test';
import assert from 'node:assert/strict';
import {W,H,R,MAX_RANGE,command,trace,legalPoint,at,touch,initial,plan,won,replay,stars,counted} from '../src/pond.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5, a+' != '+b);
const home={x:120,y:290};
test('a bank preserves the remaining range and reverses the incident axis',()=>{
  const route=trace(home,[0,1400]);
  assert.equal(route.banks.length,1);
  near(route.end.x,2*(W-R)-home.x-1400);
  near(route.end.y,290);
  near(at(route,-1).x,120);
  near(at(route,2).x,route.end.x);
  near(at(route,route.banks[0].t).x,W-R);
  assert.ok(at(route,.95).vx<0);
  near(trace({x:R,y:200},[1800,50]).end.x,R+50);
});
test('a round stone reflects a head-on shot and a diagonal one',()=>{
  const stones=[{x:500,y:290,r:74}];
  near(trace(home,[0,420],stones).end.x,260);
  const route=trace({x:200,y:240},[0,340],stones);
  assert.equal(route.banks.length,1);
  assert.ok(at(route,1).vy<-.8);
  assert.throws(()=>trace(stones[0],[0,400],stones));
});
test('over 1000 consecutive shots remain in bounds, including corners',()=>{
  const stones=[{x:480,y:175,r:70},{x:670,y:425,r:82}];
  let p=home;
  for(let i=0;i<1200;i++){
    const range=75+(i*359)%1600;
    const route=trace(p,[(i*1379)%3600,range],stones);
    near(range,route.length);
    for(let j=0;j<=20;j++)assert.ok(legalPoint(at(route,j/20),stones));
    p=route.end;
  }
});
test('a fast crossing counts even between frames, including at the unlock instant',()=>{
  const route=trace(home,[0,990]);
  const t=touch(route,{x:510,y:290},35);
  near(at(route,t).x,475);
  near(touch(route,{x:510,y:290},35,t+.02),t+.02);
  assert.equal(touch(route,{x:510,y:290},35,t+.2),Infinity);
  assert.equal(touch(null,home,30),Infinity);
  assert.equal(touch(route,{x:510,y:440},35),Infinity);
});
test('only the echo can release a moon lotus, and only on its own turn',()=>{
  const level={start:home,rocks:[],seals:[{x:300,y:290}],flowers:[{x:480,y:290,moon:true},{x:640,y:290}]};
  const a=plan(level,initial(level),[0,640]);
  assert.equal(a.next.lit,2);
  assert.equal(a.opens,Infinity);
  const b=plan(level,a.next,[1800,450]);
  assert.ok(b.opens>0 && b.opens<b.buds[0]);
  assert.ok(won(level,b.next));
  const result=replay(level,[a.cmd,b.cmd,[900,30]]);
  assert.equal(result.shots.length,2);
  assert.equal(result.state.steps,2);
  assert.equal(counted(result.state.lit),2);
  const lost=plan(level,a.next,[900,90]);
  assert.equal(plan(level,lost.next,[1800,400]).opens,Infinity);
  const two={...level,seals:[...level.seals,{x:1120,y:80}]};
  assert.equal(plan(two,a.next,[1800,450]).opens,Infinity);
});
test('command quantization and medal boundaries',()=>{
  assert.deepEqual(command(-Math.PI/2,2400),[2700,MAX_RANGE]);
  assert.deepEqual(command(0,0),[0,1]);
  assert.throws(()=>command(0,NaN));
  assert.deepEqual([2,3,4,5,60].map(n=>stars(n,3)),[3,3,2,1,1]);
});
