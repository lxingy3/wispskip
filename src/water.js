import {at, clamp, touch, sealReach, W, H} from './pond.js';
const atlas=new Image();
atlas.src=new URL('../art/atlas.webp',import.meta.url).href;
const tau=Math.PI*2;
const sizes=[[276,258,360],[774,257,395],[1273,258,417],[257,765,377],[768,773,382],[1271,769,389]];
const ink='#001427',honey='#ffe584',aqua='#74fffa',white='#fffdf0';
const RATIO=1394/W;
const ART_X=132,ART_Y=126;
const span=941;

export function water(canvas){
  const ctx=canvas.getContext('2d');
  let vertical=false, width=1672,height=941;
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width)return;
    vertical=rect.height>rect.width;
    width=vertical?941:1672;height=vertical?1672:941;
    const scale=Math.min(2,devicePixelRatio,2400/Math.max(rect.width,rect.height));
    canvas.width=Math.round(rect.width*scale);canvas.height=Math.round(rect.height*scale);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  }
  function pointer(x,y){
    const box=canvas.getBoundingClientRect();
    const px=(x-box.left)/box.width*width,py=(y-box.top)/box.height*height;
    return {x:((vertical?py:px)-ART_X)/RATIO,y:((vertical?span-px:py)-ART_Y)/RATIO};
  }
  function screen(p){
    const x=ART_X+p.x*RATIO,y=ART_Y+p.y*RATIO;
    return vertical?{x:span-y,y:x}:{x,y};
  }
  function glow(p,size,color,a=.6){
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,size);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;ctx.fillStyle=g;
    ctx.fillRect(p.x-size,p.y-size,size*2,size*2);ctx.restore();
  }
  function circle(p,r,color,lw=2,sy=1,alpha=1){
    ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=lw;
    ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*sy,0,0,tau);ctx.stroke();ctx.restore();
  }
  function sprite(i,p,size,flip=false,angle=0,opacity=1){
    if(!atlas.naturalWidth)return;
    const [x,y,w]=sizes[i],s=size/w;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
    ctx.scale(flip?-s:s,s);ctx.globalAlpha*=opacity;
    ctx.drawImage(atlas,(i%3)*512,i<3?0:512,512,512,(i%3)*512-x,(i<3?0:512)-y,512,512);
    ctx.restore();
  }
  function stroke(path,from,to,color,w,dash,offset=0){
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;
    ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.lineDashOffset=offset;
    const a=screen(at(path,from)),b=screen(at(path,to));
    ctx.beginPath();ctx.moveTo(a.x,a.y);
    for(const bank of path.banks)if(bank.t>from&&bank.t<to){
      const q=screen(bank);ctx.lineTo(q.x,q.y);
    }
    ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();
  }
  function wake(path,t,color){
    for(let i=1;i<=7;i++){
      ctx.globalAlpha=(8-i)/10;
      stroke(path,Math.max(0,t-i*.034),t,color,2+i*1.6,[]);
    }
    ctx.globalAlpha=1;
    for(let i=1;i<=19;i++){
      const z=t-i*.012;if(z<0)break;
      const a=screen(at(path,z));
      a.x+=Math.sin(i*67+t*85)*i*1.12;a.y+=Math.cos(i*16+t*71)*i;
      circle(a,(20-i)/6,color,2,1,1-i/21);
    }
  }
  function spark(p,t,color){
    if(t<0||t>.38)return;
    const k=t/.38;
    circle(p,33+k*76,color,5*(1-k)+1,.62,1-k);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=(18+(i%4)*22)*Math.sqrt(k);
      const q={x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)-45*k+30*k*k};
      ctx.fillStyle=i%2?color:white;ctx.globalAlpha=1-k;
      ctx.beginPath();ctx.arc(q.x,q.y,(1-k)*4+1,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function paint(level,state,shot,t,aim,ms,calm){
    ctx.clearRect(0,0,width,height);
    const time=calm?0:ms*.001;
    const echo=state.path;
    const switches=level.seals.map(f=>touch(echo,f,sealReach));
    const echoes=switches.length>0&&switches.every(v=>v<=1);
    const open=shot&&shot.opens<=t;
    if(!calm){
      for(let i=0;i<42;i++){
        const q=screen({x:75+(i*197)%1050+17*Math.cos(time*.46+i),y:74+(i*137)%449+Math.sin(i+time)*6});
        const a=Math.pow(.5+.5*Math.sin(time*1.3+7*i),3);
        if(a<.03)continue;
        ctx.globalAlpha=a*.6;ctx.fillStyle=i%3?aqua:honey;ctx.fillRect(q.x,q.y,2+i%3,1+i%2);
      }
      ctx.globalAlpha=1;
    }
    if(echo&&level.seals.length){
      stroke(echo,0,1,echoes?'#63fff882':'#7cedee52',3.7,[10,11],-time*14);
      if(!shot&&!calm){
        const preview=screen(at(echo,(time*.33)%1));
        sprite(1,preview,75,false,0,.43);
      }
    }
    for(const stone of level.rocks){
      const q=screen(stone),r=stone.r*RATIO;
      circle({x:q.x,y:q.y+6},r,ink,5,.97,.68);
      circle({x:q.x,y:q.y+6},r+7,aqua,1.8,1,.26);
      sprite(4,q,r*2.03);
    }
    level.seals.forEach((s,i)=>{
      const q=screen(s),hit=shot&&switches[i]<=t;
      const queued=aim&&touch(aim.path,s,sealReach)<=1;
      glow(q,91,aqua,hit?.85:.19);sprite(5,q,103);
      const ready=hit||queued||switches[i]<=1;
      circle(q,55,aqua,ready?5:2,1,ready?1:.45);
      if(ready||!calm)circle(q,63+Math.sin(4*time+i)*5,aqua,1.8,1,.55);
      if(hit&&!calm)spark(q,t-switches[i],aqua);
    });
    level.flowers.forEach((f,i)=>{
      const taken=(state.lit&(1<<i))||(shot&&shot.buds[i]<=t);
      const closed=f.moon&&!open;
      const color=f.moon?aqua:honey;
      const q=screen(f);
      if(taken){
        circle(q,19,color,1,.35,.3);
        if(shot&&!calm)spark(q,t-shot.buds[i],color);
        return;
      }
      const bounce=calm?0:Math.cos(time*2.5+i*1.87)*3;
      const low={x:q.x,y:q.y+31};
      glow(q,106,color,.31+.04*bounce);
      circle(low,58+bounce,color,2,.3,.67);
      circle(low,69-bounce,color,1.5,.29,.45);
      for(let j=0;j<5;j++){
        ctx.fillStyle=color;ctx.globalAlpha=.6-j*.098;
        ctx.fillRect(q.x-18+j*2+Math.sin(time*3+j*2)*9,low.y+8*j,39-j*5,2.5);
      }
      ctx.globalAlpha=1;
      sprite(closed?3:2,{x:q.x,y:q.y+bounce},closed?91:108);
      if(aim?.buds[i]<=1){
        circle(q,58,color,3.6,1,.95);
        circle(q,64,color,1.5,1,.65);
      }
    });
    if(aim&&!shot){
      stroke(aim.path,0,1,'#00172782',8,[2,15],-time*29);
      stroke(aim.path,0,1,white,5.6,[2,15],-time*29);
      for(const z of aim.path.banks)circle(screen(z),6.5,white,3);
      const dest=screen(aim.next.pos);
      circle(dest,14,white,3);
      const v=screen(at(aim.path,.992));
      ctx.save();ctx.translate(dest.x,dest.y);ctx.rotate(Math.atan2(dest.y-v.y,dest.x-v.x));
      ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-10,-9);ctx.lineTo(-7,0);ctx.lineTo(-10,9);ctx.fillStyle=white;ctx.fill();ctx.restore();
    }
    const drawSpirit=(p,ghost)=>{
      const q=screen(p),moving=!!shot;
      const ripple={x:q.x,y:q.y+(ghost?19:38)};
      if(!moving)for(let k=0;k<3;k++){
        const age=(time*.62+k/3)%1;
        circle(ripple,26+63*age,'#b8fff8',2.5,.33,.85*(1-age));
      }
      const dx=vertical?-p.vy:p.vx;
      const dy=vertical?p.vx:p.vy;
      const bob=calm?0:Math.sin(time*3.4)*4;
      glow(q,ghost?65:73,ghost?aqua:honey,.27);
      sprite(ghost?1:0,{x:q.x,y:q.y+bob},ghost?80:102,dx<0,moving?.23*dy*Math.sign(dx||1):bob*.013,ghost?.88:1);
    };
    if(shot){
      if(!calm)wake(shot.path,t,'#fff4c5');
      if(echo&&level.seals.length){
        if(!calm)wake(echo,t,aqua);
        drawSpirit(at(echo,t),true);
      }
      if(!calm)for(const b of shot.path.banks)spark(screen(b),t-b.t,'#a8f9ff');
      drawSpirit(at(shot.path,t),false);
    }else drawSpirit({...state.pos,vx:1,vy:0},false);
  }
  return {resize,pointer,paint,portrait:()=>vertical};
}

export function fireflies(canvas){
  const ctx=canvas.getContext('2d');
  let w=0,h=0;
  return (ms,calm)=>{
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;
    }
    ctx.clearRect(0,0,w,h);
    if(calm)return;
    const t=ms*.001;
    for(let i=0;i<38;i++){
      const x=(i*.618%1)*w+Math.sin(t*.46+i)*27;
      const y=((i*.404+1-t*.019%1)%1)*h;
      const a=.55+.42*Math.cos(t*(1+i%3*.32)+i);
      ctx.globalAlpha=a;ctx.shadowBlur=11;ctx.shadowColor='#ffc700';
      ctx.fillStyle=i%5===0?'#bcfff9':'#fff8ae';
      ctx.beginPath();ctx.arc(x,y,1.15+i%4*.39,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
  };
}
