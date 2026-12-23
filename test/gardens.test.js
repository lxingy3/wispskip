import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gardens,dateKey,daily} from '../src/gardens.js';
import {replay,legalPoint,won,dist} from '../src/pond.js';
import {example,decode,encode,Round,gameFor,restore,store,record,earned,nextPond} from '../src/records.js';
function solve(level){
  const commands=example(level);
  const {state,shots}=replay(level,commands);
  assert.ok(won(level,state),level.name+' solution');
  assert.ok(state.steps<=level.par);
  assert.equal(shots.length,commands.length);
  assert.ok(shots.every(s=>legalPoint(s.next.pos,level.rocks)));
  if(level.seals.length){
    assert.ok(shots.length>=2);
    assert.ok(shots.some(s=>s.opens<=1));
  }
  assert.deepEqual(decode(encode(level,commands)),{level,cmds:commands});
}
for(const l of gardens)test('playable at par or better · '+l.name,()=>{
  assert.ok(legalPoint(l.start,l.rocks));
  const items=[l.start,...l.flowers,...l.seals,...l.rocks];
  for(let i=0;i<items.length;i++)for(let j=0;j<i;j++)
    assert.ok(dist(items[i],items[j])>=(items[i].r||43)+(items[j].r||43));
  solve(l);
});
test('all 48 daily remixes preserve their route under reflection',()=>{
  const variants=new Set();
  for(let i=0;i<48;i++){
    let key=dateKey(new Date(Date.UTC(2027,0,i+1)));
    const l=daily(key);
    solve(l);variants.add(l.mode+':'+l.source);
  }
  assert.equal(variants.size,48);assert.throws(()=>daily('nope'));
});
test('invalid, oversized, truncated and nonwinning films never play',()=>{
  for(const x of [null,'#r1/00/000000','#r1/2027-02-29/0000ff','#r1/99/0000ff',
    '#r1/1/000001','#r1/1/zzz100','#r1/2/000zzz','#r1/1/000000',
    '#r1/1/'+'0000ab'.repeat(121),'1'.repeat(800),encode(gardens[0],example(gardens[0]))+'0000ab'])
    assert.equal(decode(x),null);
  assert.equal(encode(gardens[0],[]),null);
  assert.equal(gameFor('2026-99-99'),null);
});
test('undo restores the exact prior echo and flower state',()=>{
  const game=new Round(gardens[2]);
  assert.equal(game.undo(),false);
  let [a,b]=example(game.level);
  game.accept(game.calculate(a));const first=game.state;
  game.accept(game.calculate(b));assert.ok(won(game.level,game.state));
  assert.equal(game.undo(),true);assert.equal(game.state,first);assert.deepEqual(game.commands,[a]);
});
test('progress keeps best rounds, survives corrupt and blocked storage, finds next pond',()=>{
  const s={getItem(){return this.raw},setItem(_,text){this.raw=text}};
  const progress=restore(s),first=gardens[0];
  assert.equal(nextPond(progress),first);
  assert.ok(record(progress,first,2));assert.equal(earned(progress,first),2);
  assert.ok(!record(progress,first,3));assert.ok(!record(progress,first,-1));
  for(const l of gardens.slice(1))record(progress,l,2);
  assert.equal(nextPond(progress),first);
  for(const l of gardens)record(progress,l,l.par);
  assert.equal(nextPond(progress),first);
  progress.calm=true;assert.ok(store(s,progress));
  assert.deepEqual(restore(s),progress);
  s.raw='{"best":{"1":-1,"2":true,"wrong":1},"calm":2}';
  assert.deepEqual(restore(s),restore(null));assert.equal(store(null,progress),false);
});
