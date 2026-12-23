// All distances are in pond units. Rendering, previewing and replays use these paths.
export const W = 1200, H = 592, R = 26, CORNER = 94;
export const MAX_RANGE = 1690;
const EPS = 1e-7;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dot = (a, b) => a.x * b.x + a.y * b.y;
const minus = (a, b) => ({x:a.x-b.x, y:a.y-b.y});
const along = (p, v, t) => ({x:p.x+v.x*t, y:p.y+v.y*t});
const corners = [[1,1],[1,-1],[-1,1],[-1,-1]];

// A whole turn lasts one beat. Both players lose speed, even on short skips.
export const eased = t => t * (1.76 - .76*t);
const clock = f => clamp((1.76 - Math.sqrt(Math.max(0,1.76**2-3.04*clamp(f,0,1)))) / 1.52,0,1);

export function legalPoint(p, rocks = []) {
  const dx = p.x - clamp(p.x, CORNER, W-CORNER);
  const dy = p.y - clamp(p.y, CORNER, H-CORNER);
  return Math.hypot(dx,dy) <= CORNER-R+EPS &&
    rocks.every(s => dist(p,s) >= s.r+R-EPS);
}

// Clip a ray against the four straight portions, the four arcs and the stones.
// The normal always points towards open water. A tangent clears a stone
// but needs a small deflection when the bank curves back into its path.
function nextBank(p, d, rocks, limit) {
  let best = limit, normal = null, curved = false;
  function accept(t, n, arc=false) {
    if (t >= -EPS && t < best && dot(n,d) < (arc ? EPS : 0)) {
      best = Math.max(0,t);
      normal = n; curved = arc;
    }
  }
  if (Math.abs(d.x)>EPS) {
    const t = ((d.x>0 ? W-R : R)-p.x)/d.x;
    const y = p.y + d.y*t;
    if (y>=CORNER-EPS && y<=H-CORNER+EPS) accept(t,{x:-Math.sign(d.x),y:0});
  }
  if (Math.abs(d.y)>EPS) {
    const t = ((d.y>0 ? H-R : R)-p.y)/d.y;
    const x = p.x + d.x*t;
    if (x>=CORNER-EPS && x<=W-CORNER+EPS) accept(t,{x:0,y:-Math.sign(d.y)});
  }
  for (const [sx,sy] of corners) {
    const c = {x:sx>0?W-CORNER:CORNER, y:sy>0?H-CORNER:CORNER};
    const v=minus(p,c), h=dot(v,d), r=CORNER-R;
    const disc=h*h-dot(v,v)+r*r;
    if (disc < -2*r*EPS) continue;
    const t=-h+Math.sqrt(Math.max(0,disc)), a=along(v,d,t);
    if (sx*a.x>=-EPS && sy*a.y>=-EPS) {
      if((Math.abs(a.x)<EPS && sx*d.x<0)||(Math.abs(a.y)<EPS && sy*d.y<0))continue;
      accept(t,{x:-a.x/r,y:-a.y/r},true);
    }
  }
  for (const c of rocks) {
    const v=minus(p,c), h=dot(v,d), r=c.r+R;
    const disc=h*h-dot(v,v)+r*r;
    if (disc<=0 || h>=0) continue;
    const t=-h-Math.sqrt(disc), a=along(v,d,t);
    accept(t,{x:a.x/r,y:a.y/r});
  }
  return {distance:best,normal,curved};
}

// Rounding the command before tracing makes the replay portable.
export function command(angle, distance) {
  if (!Number.isFinite(angle) || !Number.isFinite(distance)) throw new Error('Invalid aim');
  const degrees=Math.round(angle*1800/Math.PI);
  return [((degrees%3600)+3600)%3600,clamp(Math.round(distance),1,MAX_RANGE)];
}

export function trace(p, [tenths, range], rocks=[]) {
  if (!legalPoint(p,rocks) || !(range>=1 && range<=MAX_RANGE) || !Number.isFinite(tenths)) {
    throw new Error('Invalid launch');
  }
  const a=tenths*Math.PI/1800;
  let d={x:Math.cos(a),y:Math.sin(a)}, length=0;
  const segments=[];
  for(let bounce=0; bounce<48 && range-length>EPS; bounce++){
    const {distance,normal,curved}=nextBank(p,d,rocks,range-length);
    const end=along(p,d,distance);
    if(!legalPoint(end,rocks))break;
    if (distance>EPS) segments.push({p,d,end,offset:length,len:distance,bank:!!normal});
    length+=distance;
    if (!normal) break;
    const incident=dot(normal,d);
    // Give near-tangents enough inward speed to escape a chain of
    // microscopic contacts. Preserve the range and renormalize below.
    d=along(d,normal,(curved?Math.max(.14,-incident):-incident)-incident);
    const norm=Math.hypot(d.x,d.y);
    d={x:d.x/norm,y:d.y/norm};
    // Keep a shot fired from a wall on the wet side of the next contact.
    p=along(end,normal,1e-8);
  }
  if(!segments.length)throw new Error('Empty path');
  const banks=segments.filter(s=>s.bank).map(s=>({...s.end,t:clock((s.offset+s.len)/length)}));
  return {segments,length,banks,end:segments.at(-1).end};
}

export function at(path,t) {
  const s=eased(clamp(t,0,1))*path.length;
  const seg=path.segments.find(k=>s<=k.offset+k.len) || path.segments.at(-1);
  return {...along(seg.p,seg.d,clamp(s-seg.offset,0,seg.len)),vx:seg.d.x,vy:seg.d.y};
}

// First point inside a target at or after time 'from'. This also handles a
// switch opening while the real player is already inside the flower's radius.
export function touch(path,target,radius,from=0) {
  if (!path || from>1) return Infinity;
  const min=eased(from)*path.length;
  for(const seg of path.segments){
    const v=minus(target,seg.p), u=dot(v,seg.d);
    const square=radius**2-dot(v,v)+u*u;
    if(square<0) continue;
    const half=Math.sqrt(square);
    const start=Math.max(0,u-half,min-seg.offset);
    if(start<=Math.min(seg.len,u+half)+EPS) return clock((seg.offset+start)/path.length);
  }
  return Infinity;
}

export function initial(level) {
  return {pos:level.start, path:null, lit:0, steps:0};
}
export const won=(level,state)=>state.lit===(1<<level.flowers.length)-1;
export const stars=(shots,par)=>shots<=par ? 3 : shots===par+1 ? 2 : 1;
export const counted=bits=>bits.toString(2).split('1').length-1;
export const flowerReach=R+27, sealReach=R+39;
export function plan(level,state,cmd) {
  const path=trace(state.pos,cmd,level.rocks);
  const seals=level.seals.map(s=>touch(state.path,s,sealReach));
  const opens=Math.max(0,...seals);
  const buds=level.flowers.map((f,i)=>state.lit & (1<<i) ? Infinity :
    touch(path,f,flowerReach,f.moon?opens:0));
  const lit=buds.reduce((bits,t,i)=>t<=1 ? bits | (1<<i) : bits,state.lit);
  const next={pos:path.end,lit,steps:state.steps+1,path};
  return {path,echo:state.path,seals,opens,buds,next,cmd};
}

export function replay(level,commands){
  let state=initial(level);
  const shots=[];
  for(const cmd of commands){
    if(won(level,state)) break;
    const shot=plan(level,state,cmd);
    shots.push(shot);
    state=shot.next;
  }
  return {shots,state};
}
