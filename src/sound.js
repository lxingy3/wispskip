// All sounds have short release tails. No media plays before interaction.
const notes=[261.63,293.66,329.63,392,440,523.25,587.33,659.26,784,880,1046.5];
let audio,master,enabled=true,beat=0;
export function setAudio(on){
  enabled=on;
  if(master)master.gain.setTargetAtTime(on?.35:0,audio.currentTime,.03);
}
export function wake(){
  if(!enabled||!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    master=audio.createGain();
    master.gain.value=.35;
    master.connect(audio.destination);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function ring(hz,span,volume,delay=0,end=hz,type='sine'){
  if(!audio||!enabled||audio.state!=='running')return;
  const osc=audio.createOscillator(),env=audio.createGain();
  const t=audio.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(hz,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+span*.8);
  env.gain.setValueAtTime(.0001,t);
  env.gain.exponentialRampToValueAtTime(volume,t+.008);
  env.gain.exponentialRampToValueAtTime(.0001,t+span);
  osc.connect(env);env.connect(master);
  osc.start(t);osc.stop(t+span+.01);
}
export function sound(name,index=0){
  if(!enabled)return;
  switch(name){
    case 'launch':ring(165,.33,.36,0,640);ring(247,.22,.19,.065,880);break;
    case 'bank':ring(280,.17,.32,0,120);ring(730,.23,.09,.03,370);break;
    case 'seal':ring(392,.55,.36,0,784);ring(988,.74,.18,.12);break;
    case 'bloom':{
      const f=notes[3+index%7];
      ring(f,1.25,.55);ring(f*2,1.1,.10,.04);ring(f*1.501,.7,.13,.06);break;
    }
    case 'win':[3,5,6,7,10].forEach((v,i)=>ring(notes[v],1.5,.31,.13*i));break;
    case 'undo':ring(494,.28,.22,0,247);break;
    default:ring(610,.19,.22,0,740);
  }
}
export function music(ms){
  if(!enabled||!audio||audio.state!=='running'||ms<beat)return;
  beat=ms+1780;
  const idx=Math.floor(ms/1780)%8;
  const note=notes[[0,4,5,2,1,3,2,4][idx]];
  ring(note/2,3.6,.12);ring(note,2.2,.055,.25);
  if(idx%2===0)ring(note*.75,2,.05,.92);
}
