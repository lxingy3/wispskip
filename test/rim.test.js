import {test} from 'node:test';
import assert from 'node:assert/strict';
import {W,H,R,MAX_RANGE,legalPoint,trace,at} from '../src/pond.js';
import {Round,decode} from '../src/records.js';
import {gardens} from '../src/gardens.js';

test('a flower at the final instant of the shot still counts',()=>{
  const round=new Round(gardens[0]);
  round.accept(round.calculate([2700,75]));
  const shot=round.calculate([0,177]);
  assert.equal(shot.buds[0],1);
  assert.equal(shot.next.lit,1);
});
test('a last-instant echo wakes a flower occupied at the end',()=>{
  const round=new Round(gardens[2]);
  round.accept(round.calculate([0,238]));
  const shot=round.calculate([3385,550]);
  assert.equal(shot.opens,1);
  assert.ok(shot.next.lit);
});

test('a shot along the lower bank can be followed by another shot',()=>{
  const round=new Round(gardens[0]);
  for(const c of [[900,136],[1800,200],[0,20]]){
    round.accept(round.calculate(c));
    assert.ok(legalPoint(round.state.pos,round.level.rocks));
  }
  assert.equal(round.state.steps,3);
});
test('an incomplete linked route along the rim is ignored',()=>{
  assert.equal(decode('#r1/1/0p003s1e005g00000k'),null);
});
test('corner grazes from all four banks stay playable and preserve power',()=>{
  const edges=[
    [{x:160,y:R},0], [{x:160,y:H-R},1800],
    [{x:W-R,y:250},900], [{x:R,y:250},2700]
  ];
  for(const [p,a] of edges)for(const reverse of [0,1800])for(const delta of [-1,0,1]){
    const path=trace(p,[(a+reverse+delta+3600)%3600,MAX_RANGE]);
    assert.ok(Math.abs(path.length-MAX_RANGE)<1e-6);
    assert.ok(path.segments.every(s=>legalPoint(s.p)&&legalPoint(s.end)));
    for(let i=0;i<=100;i++)assert.ok(legalPoint(at(path,i/100)));
  }
});
