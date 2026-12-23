import {W,H} from './pond.js';

const point=([x,y])=>({x,y});
function garden(name, par, start, sun, stones=[], seals=[], moon=[]) {
  return {
    name,par,start:point(start),rocks:stones.map(([x,y,r])=>({x,y,r})),
    seals:seals.map(point),flowers:[
      ...sun.map(point),...moon.map(p=>({...point(p),moon:true}))
    ]
  };
}

// Positions are authored in water coordinates. The rim, rather than the screen,
// is the frame of reference for every device and every recorded shot.
export const gardens=[
  garden('First Light',1,[160,430],[[390,355],[690,257],[1000,156]],[[420,132,61],[865,457,63]]),
  garden('Bank Shot',1,[148,462],[[338,275],[792,226],[1028,458]],[[585,362,83]]),
  garden('Afterimage',2,[150,300],[[925,300]],[[402,470,55]],[[453,300]],[[900,98]]),
  garden('Twin Ripples',3,[154,464],[[280,114],[735,238],[1042,447]],
    [[578,96,68],[872,364,68]],[[1090,206]],[[500,410]]),
  garden('Paper Lanterns',2,[130,150],[[440,228],[950,330]],[[705,120,59],[472,425,66]],
    [[673,271]],[[938,495]]),
  garden('Soft Landing',3,[1000,484],[[232,124],[152,402],[822,180]],
    [[478,286,82],[906,312,57]],[[480,507]],[[671,304]]),
  garden('Driftwood',3,[600,500],[[108,190],[589,106],[1092,190]],
    [[298,254,72],[905,254,72],[600,344,46]],[[345,459]],[[897,453]]),
  garden('Mirror Pond',2,[130,185],[[602,185],[1050,185]],
    [[357,348,62],[857,348,62]],[[365,185],[850,185]],[[1010,466],[632,436]]),
  garden('The Narrows',3,[121,111],[[474,249],[928,422]],
    [[350,138,79],[673,415,89],[895,175,57]],[[310,384],[615,199]],[[1054,182]]),
  garden('Long Shadow',3,[905,82],[[240,454],[873,493],[1080,283]],
    [[451,121,62],[641,362,82]],[[330,240]],[[549,251],[173,128]]),
  garden('Lantern Rain',3,[134,474],[[165,121],[721,127],[1057,466]],
    [[347,281,57],[598,463,54],[835,281,57]],[[455,88],[1002,249]],[[642,300]]),
  garden('Crescent Bay',4,[81,296],[[346,102],[1030,464],[1050,124]],
    [[371,410,73],[607,195,73],[846,381,73]],[[324,274],[796,168]],[[570,407],[956,284]]),
  garden('Moon Weave',3,[153,88],[[1084,124],[594,372],[123,471]],
    [[349,182,55],[847,182,55],[589,509,45]],[[402,428],[750,84]],[[1016,405],[593,199]]),
  garden('Silent Bells',4,[600,107],[[191,148],[170,446],[1020,118],[1016,462]],
    [[332,286,58],[600,327,82],[868,286,58]],[[80,296],[1120,296]],[[400,482],[812,482]]),
  garden('Daybreak',4,[132,447],[[165,106],[577,283],[1056,98],[1066,476]],
    [[359,168,66],[349,432,66],[833,168,66],[850,432,66]],[[554,82],[649,511]],
    [[172,279],[1040,290]])
];

export const dateKey=(date=new Date())=>date.toISOString().slice(0,10);

// A daily puzzle is a geometric remix of a solved board. Reflections preserve
// all path timings. Each changed target is validated in the solution tests.
export function daily(key) {
  const day=Math.floor(Date.parse(key+'T00:00:00Z')/86400000);
  if(!Number.isFinite(day)) throw new Error('Invalid date');
  const id=((day%12)+12)%12+3;
  const mode=((Math.floor(day/12)%4)+4)%4;
  const board=gardens[id];
  function reflect(p){
    return {...p,x:(mode&1)?W-p.x:p.x,y:(mode&2)?H-p.y:p.y};
  }
  return {...board,name:'Daily Pond',day:key,source:id,mode,start:reflect(board.start),
    rocks:board.rocks.map(reflect),flowers:board.flowers.map(reflect),seals:board.seals.map(reflect)};
}
