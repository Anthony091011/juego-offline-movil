// Vidria: música y efectos, generados con WebAudio (sin archivos)
let ac,master,beat=0,nextBeat=0;
export const S={muted:false,zone:0,boss:false,tomb:false,haze:0,calm:false};
export function audioOn(){
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination)}
    master.gain.value=S.muted?0:.5; if(ac.state!=='running')ac.resume();
  }catch{}
}
export function tone(f,d,type='square',v=.12,to=f,at=0){
  if(!ac||S.muted||ac.state!=='running')return;
  const t=Math.max(ac.currentTime,at),o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(master);o.start(t);o.stop(t+d);
}
/* Música propia, generada: percusión de marco, bajo y flauta; el viento crece con la tormenta.
   s = escala en semitonos, m = melodía (grado, o null para silencio) */
const SONG=[
  {bpm:104,root:73.4,s:[0,2,3,7,8],m:[0,null,2,null,3,null,null,2,4,null,3,null,2,null,null,null],w:'triangle'},
  {bpm:92,root:82.4,s:[0,2,4,7,9],m:[4,null,null,null,2,null,null,3,null,null,1,null,null,null,0,null],w:'sine'},
  {bpm:118,root:65.4,s:[0,1,4,5,7],m:[0,1,2,null,1,null,3,null,2,1,0,null,4,null,3,null],w:'square'},
  {bpm:112,root:61.7,s:[0,3,5,6,10],m:[0,null,0,3,null,2,null,1,0,null,4,null,3,null,1,null],w:'triangle'},
  {bpm:108,root:69.3,s:[0,1,3,7,8],m:[3,null,2,null,1,null,0,null,4,null,null,3,null,2,null,null],w:'triangle'},
  {bpm:84,root:55,s:[0,2,3,6,7],m:[0,null,null,3,null,null,2,null,4,null,null,null,1,null,null,null],w:'sine'},
  {bpm:96,root:58.3,s:[0,2,3,7,10],m:[4,null,3,null,null,null,2,null,0,null,null,null,3,null,2,null],w:'sine'},
  {bpm:110,root:77.8,s:[0,2,4,7,11],m:[0,null,2,3,null,2,null,4,null,3,null,2,1,null,0,null],w:'triangle'}];
let noiseBuf,wind;
function hiss(t,d,v,f){
  const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;q.type='bandpass';q.frequency.value=f;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(master);s.start(t,Math.random());s.stop(t+d);
}
export function music(){
  if(!ac||S.muted||ac.state!=='running')return;
  if(!noiseBuf){
    noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),q=ac.createBiquadFilter();wind=ac.createGain();wind.gain.value=0;s.buffer=noiseBuf;s.loop=true;q.type='bandpass';q.frequency.value=420;q.Q.value=1.4;s.connect(q).connect(wind).connect(master);s.start();
  }
  wind.gain.setTargetAtTime(S.tomb?.02:.05+.03*Math.sin(ac.currentTime*.7)+.24*S.haze,ac.currentTime,.3);
  if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.05;
  while(nextBeat<ac.currentTime+.15){
    const i=S.zone%SONG.length,g=SONG[i],s=beat%16,bar=beat>>4,t=nextBeat,fight=S.boss,N=n=>g.root*2**((g.s[((n%5)+5)%5]+12*Math.floor(n/5))/12);
    if(S.tomb){if(s%8===0)tone(N(0),.8,'sine',.2,N(0),t);if(s%4===2)tone(N(5+(beat*7+bar*3)%8)*2,.5,'sine',.06,undefined,t)}
    else{
      if([0,6,10].includes(s)||(fight&&s%4===0))tone(118,.18,'sine',.32,42,t);
      if([3,7,12,14].includes(s))hiss(t,.07,.12,1900);if(fight?s%2:s%4===2)hiss(t,.03,.06,6500);
      if([0,3,8,11].includes(s)||(fight&&s%2===0))tone(N([0,0,3,1][bar%4]-(fight&&s>8?0:0)),.2,fight?'sawtooth':'triangle',fight?.11:.2,undefined,t);
      const m=g.m[(s+(bar%4===3?4:0))%16];if(m!==null&&(bar%8>1||fight)){const f=N(m+10+(bar%4===2?1:0));tone(f,.3,g.w,g.w==='square'?.025:.07,f*1.004,t);if(i===6||i===1)tone(f,.25,g.w,.025,f,t+.22)}
    }
    beat++;nextBeat+=60/(g.bpm*(fight?1.12:S.calm?.68:.8))/4;
  }
}
export const crash=(v=.4,f=300,d=.5)=>{if(ac&&noiseBuf&&!S.muted&&ac.state==='running')hiss(ac.currentTime,d,v,f)};
export const sleep=()=>{try{ac&&ac.suspend()}catch{}};
