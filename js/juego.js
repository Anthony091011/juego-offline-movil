// Vidria: reglas, sonido y menús. El dibujo 3D está en mundo.js y los modelos en modelos.js.
import * as mundo from './mundo.js?v=11';
const $=id=>document.getElementById(id);
const app=$('app'),cv=$('c');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const store={get(k){try{return localStorage.getItem('vidria.'+k)}catch{return null}},
             set(k,v){try{localStorage.setItem('vidria.'+k,v)}catch{}}};
const ZP=4,FAR=95,BZ=60; // profundidad del velero, del horizonte y de los barcos de guerra
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// boss: barco de guerra que cierra la zona; big/tall: obstáculos; side: decorado lateral
const ZONES=[
  {name:'Alba',boss:0,big:'rock',tall:'spire',c:['#7a3b4a','#d98b5f','#ffe0a0','#f7b38a','#3e4a89']},
  {name:'Salar',boss:4,big:'salt',tall:'spire',c:['#8f8aa3','#d6d0da','#ffffff','#f3dfe4','#6f9fc4']},
  {name:'Mediodía',boss:1,big:'rock',tall:'spire',c:['#a5592f','#e8ad5c','#fff0bd','#f6e3b4','#2f93a6']},
  {name:'Cañón',boss:5,big:'rock',tall:'rock',side:'cliff',c:['#5c2323','#b4512f','#f2a060','#e9a27c','#4d6f93']},
  {name:'Ocaso',boss:2,big:'rock',tall:'spire',c:['#3d1f4d','#b34a52','#ffae68','#ff8a5c','#43205e']},
  {name:'Cementerio de barcos',boss:6,big:'hull',tall:'mast',side:'hull',c:['#3a3f45','#8a8470','#d8cfa4','#b9b79c','#4a5f66']},
  {name:'Noche de vidrio',boss:3,big:'rock',tall:'spire',c:['#0d1533','#28457a','#8fd0e0','#3a5f96','#080b22']},
  {name:'Oasis',boss:7,big:'palm',tall:'rock',side:'palm',c:['#1f4a4a','#7aa06a','#f0e6a0','#ffd9a8','#3c5f8f']}
].map(z=>({...z,c:z.c.map(hex)}));
const TOMB=['#17121f','#4a3a3c','#c99a58','#0f0b16','#08060d'].map(hex);
const zoneNow=()=>ZONES[(G.zone||0)%ZONES.length];
let pal=ZONES[0].c.map(c=>[...c]);
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
// Veleros: los id se guardan en el progreso, no cambiarlos
const MOUNTS=[
  {id:'comun',name:'Velero de duna',tag:'De duna',dur:34,speed:1,armor:0,pts:1,say:'Velero de duna: equilibrado'},
  {id:'veloz',name:'Velero veloz',tag:'Veloz',dur:27,speed:1.16,armor:0,pts:1.5,say:'¡Veloz! Puntos x1,5'},
  {id:'resistente',name:'Velero carguero',tag:'Carguero',dur:52,speed:.96,armor:0,pts:1,say:'¡Carguero! Aguanta más tiempo'},
  {id:'acorazada',name:'Velero acorazado',tag:'Acorazado',dur:32,speed:1,armor:1,pts:1,say:'¡Acorazado! Aguanta un golpe'}];
const CLOAKS=[['Gris de luna','161a20 2e3840 50606a 7d9095 b0c0bc dfe6da',0],['Añil de pozo','10142c 222c58 3c4c88 6878b0 9fb0d4 dae4f0',60],['Hueso','3a2c24 6e5a48 a08c70 cbb898 e8dcc0 fffbea',90],['Verde palmera','0f1f1a 234035 40694f 6d9670 a5c398 dfeccc',120],['Noche estelar','0a0a16 1c1a34 353058 5c5288 9488b8 e6d8ff',220]];
const SCARVES=[['Teja','35140f 6b291b a54a2c d47a4a f0ae78',0],['Azafrán','4a2a08 8c5410 cc8a20 f0b848 ffe49a',40],['Turquesa','0c2c30 1a5a5c 2f9088 66c4b0 c0f0dc',60],['Granate','2a0816 58102c 902444 c85468 f0a0a0',80],['Blanco sal','55505c 8c8894 bcb8c0 e2dee2 ffffff',120]];
const BOSSES=[
  {name:'Atalaya',title:'La fortaleza rodante',fly:0,shot:'shell',tint:'#ffbe55',f:55},
  {name:'Solana',title:'El galeón de los espejos',fly:0,shot:'flare',tint:'#fff0c0',f:82},
  {name:'Carrillón',title:'El campanario de guerra',fly:0,shot:'wave',tint:'#f2b270',f:65},
  {name:'Nácar',title:'El dirigible de la luna',fly:3,shot:'spark',tint:'#c6b3cf',f:98},
  {name:'Salmira',title:'La rompesal',fly:0,shot:'prism',tint:'#ffffff',f:87},
  {name:'Cornisa',title:'El ariete del cañón',fly:0,shot:'ram',tint:'#f2a060',f:49},
  {name:'Marea Muerta',title:'El pecio que no se rinde',fly:0,shot:'anchor',tint:'#9fe8c0',f:41},
  {name:'Loto Viejo',title:'La barcaza jardín',fly:0,shot:'seed',tint:'#eca89c',f:58}];
const KIND={ // radio de choque
  ramp:{r:1.45},fork:{r:1},
  rock:{r:1.25},spire:{r:.8},ray:{r:1.15},salt:{r:1.25},hull:{r:1.6},mast:{r:.7},palm:{r:.75},cliff:{r:0},bolt:{r:.8},thorn:{r:1.2},geyser:{r:.85},shell:{r:1},flare:{r:1},prism:{r:1.1},ram:{r:1},anchor:{r:1},seed:{r:.9},tomb:{r:1.2},column:{r:.85},wave:{r:.8},spark:{r:.85},orb:{r:1.1},mount:{r:1.15},shard:{r:.85},heart:{r:.9}};

/* ---------- Sonido ---------- */
let ac,master,muted=store.get('mute')==='1',beat=0,nextBeat=0;
function audioOn(){
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination)}
    master.gain.value=muted?0:.5; if(ac.state!=='running')ac.resume();
  }catch{}
}
function tone(f,d,type='square',v=.12,to=f,at=0){
  if(!ac||muted||ac.state!=='running')return;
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
function music(){
  if(!ac||muted||ac.state!=='running')return;
  if(!noiseBuf){
    noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),q=ac.createBiquadFilter();wind=ac.createGain();wind.gain.value=0;s.buffer=noiseBuf;s.loop=true;q.type='bandpass';q.frequency.value=420;q.Q.value=1.4;s.connect(q).connect(wind).connect(master);s.start();
  }
  wind.gain.setTargetAtTime(G.tomb>0?.02:.05+.03*Math.sin(time*.7)+.22*(G.haze||0)+(G.wx==='muro'&&G.storm>0?.2:0),ac.currentTime,.3);
  if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.05;
  while(nextBeat<ac.currentTime+.15){
    const i=(G.zone||0)%SONG.length,g=SONG[i],s=beat%16,bar=beat>>4,t=nextBeat,fight=!!G.boss,N=n=>g.root*2**((g.s[((n%5)+5)%5]+12*Math.floor(n/5))/12);
    if(G.tomb>0){if(s%8===0)tone(N(0),.8,'sine',.2,N(0),t);if(s%4===2)tone(N(5+(beat*7+bar*3)%8)*2,.5,'sine',.06,undefined,t)}
    else{
      if([0,6,10].includes(s)||(fight&&s%4===0))tone(118,.18,'sine',.32,42,t);
      if([3,7,12,14].includes(s))hiss(t,.07,.12,1900);if(fight?s%2:s%4===2)hiss(t,.03,.06,6500);
      if([0,3,8,11].includes(s)||(fight&&s%2===0))tone(N([0,0,3,1][bar%4]-(fight&&s>8?0:0)),.2,fight?'sawtooth':'triangle',fight?.11:.2,undefined,t);
      const m=g.m[(s+(bar%4===3?4:0))%16];if(m!==null&&(bar%8>1||fight)){const f=N(m+10+(bar%4===2?1:0));tone(f,.3,g.w,g.w==='square'?.025:.07,f*1.004,t);if(i===6||i===1)tone(f,.25,g.w,.025,f,t+.22)}
    }
    beat++;nextBeat+=60/(g.bpm*(fight?1.18:1))/4;
  }
}

/* ---------- Progreso, campamento, bestiario e historia ---------- */
const save=Object.assign({c:0,up:{},seen:{},story:0,own:{},cloak:0,scarf:0},(()=>{try{return JSON.parse(store.get('save'))}catch{return null}})());
const persist=()=>store.set('save',JSON.stringify(save));
const COST=[60,180,400,800];
const CAMP=[
  {id:'riendas',name:'Casco reforzado',max:4,text:n=>`Tus veleros se desgastan un ${n*8} % más despacio.`},
  {id:'amuleto',name:'Amuleto de cuarzo',max:2,text:n=>`Empiezas con ${3+n} escudos.`},
  {id:'farol',name:'Farol de ráfaga',max:4,text:n=>`La ráfaga dura ${(4+n*.6).toFixed(1).replace('.',',')} segundos.`},
  {id:'iman',name:'Guante de ámbar',max:4,text:n=>`Atraes cristales a ${(.85+n*.35).toFixed(1).replace('.',',')} m de distancia.`},
  {id:'lente',name:'Lente de tormenta',max:3,text:n=>`Ves un ${n*15} % más lejos en las tormentas.`}];
CAMP.push({id:'cria',name:'Cría de velamanta',max:3,text:n=>`Tu compañera recoge un cristal lejano cada ${['','4','2,5','1,2'][n]} segundos.`});
const dressUp=()=>mundo.setCloth(CLOAKS[save.cloak][1],SCARVES[save.scarf][1]);
const up=id=>save.up[id]||0;
const BEASTS=[
  ...MOUNTS.map((m,i)=>({id:m.id,name:m.name,art:['mount',i],text:['El de siempre. Una vela, dos patines y una quilla que ha visto demasiadas dunas.','Trimarán de casco fino. Corta el viento, pero la madera ligera se astilla antes.','Dos velas y la bodega llena. Va despacio y no hay duna que lo parta.','Forrado con planchas de barcos hundidos. Aguanta un golpe.'][i]})),
  {id:'thorn',name:'Espinal',art:['thorn',0],text:'Espera enterrado a que algo pase por encima. Cuatro ojos y muy poca paciencia.'},
  {id:'ray',name:'Velamanta',art:['ray',0],text:'Planea a ras de duna siguiendo corrientes de aire caliente. Nunca se posa.'},
  ...BOSSES.map((b,i)=>({id:b.name,name:b.name,art:['boss',i],text:['Un castillo sobre ruedas. Lleva siglos patrullando una frontera que ya nadie recuerda.','Enfoca el sol con cien espejos. Donde mira, la arena se vuelve vidrio.','Sus campanas marcaban la hora de zarpar. Ahora su sonido derriba barcos.','Flota sin hacer ruido y suelta faroles encendidos sobre quien navega de noche.','Rompía la costra del salar para abrir camino. La sal acabó por cubrirla entera.','Dos cuernos de hueso y tres calderas. No dispara primero: embiste.','Se hundió hace siglos. Su tripulación de luces sigue izando velas rotas.','Fue un huerto flotante. Las raíces tomaron el timón y no piensan devolverlo.'][i]}))];
const STORY=[
  ['El reloj','Antes de las dunas hubo un reloj de arena más alto que las nubes. Arriba dormía la noche; abajo caminaba el día. Cuatro guardianes lo giraban a la vez.'],
  ['La grieta','Una mañana nadie giró el reloj. El vidrio se agrietó y la noche empezó a caer, grano a grano, sobre las ciudades. Así nació el desierto.'],
  ['Iru','Iru encendía los faroles de la última ciudad. Cuando la arena cubrió la puerta, se puso la capucha, tomó un farol y salió a buscar el reloj.'],
  ['Los veleros','Quedan veleros sin dueño a la deriva entre las dunas. La arena los lija hasta partirlos, así que nadie navega mucho tiempo en el mismo.'],
  ['Los guardianes','Los cuatro que giraban el reloj hicieron construir ocho barcos de guerra para proteger la grieta. Se fueron los guardianes, se fueron las tripulaciones, y los barcos siguieron cumpliendo órdenes.'],
  ['Los barcos','Hubo un mar aquí. Sus capitanes siguieron navegando cuando ya solo quedaba arena, convencidos de que la marea volvería.'],
  ['El farol','En lo más hondo de la noche, Iru entendió por qué su farol nunca se apagaba: dentro ardía el primer grano que cayó del reloj.'],
  ['La vuelta','En el oasis, Iru devolvió el grano y empujó. El reloj giró, la noche subió y amaneció. Algún día habrá que girarlo otra vez. Por eso sigue navegando.']];
function see(id){if(!save.seen[id]){save.seen[id]=1;G.found++}}

/* ---------- Partida ---------- */
const G={state:'menu',x:0,target:0,dist:0,speed:20,objs:[],parts:[],safe:0,nextRow:60};
let best=+store.get('best')||0,time=0;
function reset(){
  Object.assign(G,{state:'play',x:0,target:0,lean:0,dist:0,score:0,lives:3+up('amuleto'),mult:1,chain:0,charge:0,burst:0,
    inv:0,shake:0,speed:20,safe:0,wx:'',ecl:0,mount:MOUNTS[0],armor:0,crys:0,found:0,memo:0,sun:0,zoneAt:0,intro:0,stop:0,flash:0,tomb:0,nextTomb:420,air:0,land:0,style:0,route:'',fork:0,routeEnd:0,nextFork:560,trail:[],pet:0,petX:1.6,petZ:0,maxL:3+up('amuleto'),nextRow:50,zone:0,stam:100,jump:0,mountCd:0,storm:0,haze:0,nextStorm:28,rides:1,why:'',boss:null,nextBoss:900,kills:0,shots:[],orbIn:3,objs:[],parts:[],msgT:0});
  pal=ZONES[0].c.map(c=>[...c]);
  stretch();see('comun');G.found=0;say('¡Desliza para esquivar!');
}
function say(t){$('msg').textContent=t;$('msg').style.opacity=1;G.msgT=1.3}
// Tramos especiales de cada zona, en metros recorridos: mar de vidrio y ciudad enterrada
function stretch(){const i=G.zone%ZONES.length,a=G.dist,s=(p,q)=>[a+p,a+q];G.glass=i===2?s(330,640):i===6?s(150,800):null;G.city=i===0?s(420,680):i===4?s(200,830):i===7?s(320,800):null}
function spawnRow(){
  const lvl=Math.min(1,G.dist/5000), gap=lerp(17,14,lvl)+G.speed*.16+(G.boss?.def.shot==='wave'?6:0), fight=!!G.boss, z=fight?BZ:G.tomb>0||G.route?50:FAR;
  const old=G.safe, reach=Math.min(2.2,gap/G.speed*4.2);
  G.safe=clamp(old+rnd(-reach,reach),-2.7,2.7);     // siempre queda un paso libre alcanzable
  const zone=zoneNow(),rest=G.stam<62&&G.mountCd<=0&&!G.tomb,ramp=!rest&&!fight&&!G.tomb&&G.dist>160&&Math.random()<.11,door=!rest&&!ramp&&!G.route&&!fight&&!G.tomb&&G.dist>G.nextTomb&&G.nextBoss-G.dist>260&&!(G.storm>0); // fila de descanso con monturas
  const row=[],want=1+(Math.random()<.45+lvl*.5)+(Math.random()<lvl*.8)+(G.route==='c'?1:G.route==='t'?-1:0);
  if(door){const q=G.safe>0?-1:1;G.objs.push({kind:'tomb',x:G.safe+q*2,z});G.nextTomb=G.dist+rnd(2000,2900)}
  if(ramp){G.objs.push({kind:'ramp',x:G.safe,z});for(let i=1;i<6;i++)G.objs.push({kind:'shard',h:[0,1.9,2.9,3.1,2.6,1.4][i],x:G.safe,z:z+i*G.speed*.2})}
  if(rest||door||ramp);
  else if(G.boss?.def.shot==='prism'){ // pasillo de prismas
    for(const q of[-2.2,2.2,-4.6,4.6])row.push({kind:'prism',x:G.safe+q,z,tx:G.safe+q,safe:G.safe,v:Math.random()*3|0});
  }
  else if(G.boss?.def.shot==='wave'){ // muro de sonido con un solo hueco
    for(let x=-5.6;x<5.7;x+=1.6)if(Math.abs(x-G.safe)>1.85)row.push({kind:'wave',x,z,tx:x,safe:G.safe});
  }else for(let i=0;i<14&&row.length<want;i++){
    const q=Math.random(),kind=fight?G.boss.def.shot:G.tomb>0?'column':G.wx==='rayos'&&G.storm>1&&Math.random()<.6?'bolt':G.dist>600&&q<.1+lvl*.12?'ray':G.dist>300&&q<.28+lvl*.24?'thorn':G.dist>150&&q<.5+lvl*.1?'geyser':q<.8?zone.big:zone.tall,r=KIND[kind].r,x=rnd(-4.6,4.6);
    if(Math.abs(x-G.safe)<r+.75||row.some(o=>Math.abs(o.x-x)<r+KIND[o.kind].r))continue;
    row.push({kind,x,z,tx:x,safe:G.safe,dir:Math.random()<.5?-1:1,v:Math.random()*3|0,flip:Math.random()<.5});
  }
  G.objs.push(...row);if(fight&&row.length){G.boss.fire=.6;tone(75,.3,'sawtooth',.08,32)}
  const many=G.tomb>0?8:G.route==='c'?6:3;if(!ramp&&(G.tomb>0||G.route==='c'||Math.random()<(G.route?.35:.75)))for(let i=1;i<=many;i++)
    G.objs.push({kind:'shard',x:lerp(old,G.safe,i/(many+1)),z:z-gap+gap*i/(many+1)});
  // Siempre llega una montura fresca a tiempo, en el paso libre
  if(rest){ // a veces hay dos y toca elegir
    const pick=()=>Math.random()*MOUNTS.length|0,a=pick(),two=Math.random()<.6;
    G.objs.push({kind:'mount',m:a,x:G.safe-(two?1.1:0),z});
    if(two)G.objs.push({kind:'mount',m:(a+1+(Math.random()*(MOUNTS.length-1)|0))%MOUNTS.length,x:G.safe+1.1,z:z+.01});
    G.mountCd=5;
  }
  else if(fight&&--G.orbIn<=0){G.objs.push({kind:'orb',x:G.safe,z});G.orbIn=4}
  else if(G.lives<G.maxL&&Math.random()<.05)G.objs.push({kind:'heart',x:G.safe,z});
  const side=G.route==='c'?'cliff':zone.side;if(!fight&&!G.tomb&&side&&!(side!=='cliff'&&G.city&&G.dist+z>G.city[0]&&G.dist+z<G.city[1]))for(const q of[-1,1])for(let i=0;i<(side==='cliff'?2:1);i++)
    if(side==='cliff'||Math.random()<.6)G.objs.push({kind:side,deco:1,x:q*(side==='cliff'?rnd(9,10.5):rnd(8,13)),z:z-gap*i/2-1,v:Math.random()*3|0,s:side==='cliff'?rnd(.8,1.15):rnd(1,1.6)});
  if(G.wx==='espejismo'&&G.storm>1&&!rest)G.objs.push({kind:'ghost',look:Math.random()<.4?'mount':zone.big,m:0,x:G.safe+rnd(-.8,.8),z:z-1,v:Math.random()*3|0});
  G.nextRow+=gap;
}
function startBoss(){ // al final de cada zona
  G.objs=G.objs.filter(o=>o.z<42);
  const lastRow=G.objs.filter(o=>o.safe!==undefined).sort((a,b)=>b.z-a.z)[0];if(lastRow)G.safe=lastRow.safe;
  const hp=5+Math.min(5,G.kills),def=BOSSES[zoneNow().boss];see(def.name);
  G.boss={def,i:zoneNow().boss,fire:0,hp,max:hp,x:0,t:0,rise:0,hit:0,die:0};G.nextRow=G.dist+14;G.orbIn=3;G.storm=Math.min(G.storm,1);
  $('bossN').textContent=def.name;$('introN').textContent=def.name;$('introT').textContent=def.title;G.intro=2;G.shake=.7;
  hiss&&ac&&noiseBuf&&!muted&&hiss(ac.currentTime,1.6,.5,180);tone(def.f,1.6,'sawtooth',.2,def.f*.7);
}
function nextZone(){
  G.zone++;G.zoneAt=G.dist;stretch();G.nextFork=G.dist+rnd(130,400);const z=zoneNow(),i=G.zone%ZONES.length;
  G.nextBoss=G.dist+900;G.nextStorm=Math.max(G.nextStorm,6);
  const fresh=save.story<=i;if(fresh){save.story=i+1;G.memo++}
  say(z.name+(fresh?' · Nuevo recuerdo':''));tone(330,.5,'triangle',.15,660);
}
function enterTomb(){
  G.tomb=11;G.objs=[];G.trail=[];G.nextRow=G.dist+4;G.storm=0;G.haze=0;G.ecl=0;G.flash=.35;G.safe=clamp(G.x,-2.7,2.7);
  pal=TOMB.map(c=>[...c]);say('¡Tumba secreta!');tone(140,.9,'sine',.25,560);
}
function hurtBoss(d){G.shots.push({t:0,x:G.x,d});tone(500,.3,'triangle',.18,1500)}
function updateBoss(dt){
  const b=G.boss;if(!b)return;
  b.t+=dt;b.rise=Math.min(1,b.rise+dt/1.4);b.hit=Math.max(0,b.hit-dt);b.fire=Math.max(0,b.fire-dt);if(!b.die)b.x=Math.sin(b.t*.7)*7;
  for(const s of G.shots){s.t+=dt/.4;if(s.t>=1&&!b.die){b.hp-=s.d;b.hit=.25;G.shake=.2;tone(110,.3,'sawtooth',.2,45);boom(b.x,BZ-5,'#fff0c4',14,9+b.def.fly);
    if(b.hp<=0){b.die=.001;G.stop=.16;G.flash=.3;G.score+=1000*G.mult;G.lives=Math.min(G.maxL,G.lives+1);G.charge=100;save.c+=15;G.crys+=15;G.kills++;G.shake=.6;say('¡'+b.def.name+' se hunde! +'+1000*G.mult);tone(90,1.5,'sawtooth',.22,28)}}}
  G.shots=G.shots.filter(s=>s.t<1);
  if(b.die){b.die+=dt;G.nextRow=Math.max(G.nextRow,G.dist+6);if(Math.random()<dt*14)boom(b.x+rnd(-14,14),BZ-5,b.def.tint,10,b.def.fly+rnd(4,20));
    if(b.die>1.8){G.boss=null;G.shots=[];nextZone()}}
}
function boom(x,z,color,n,up=0){
  for(let i=0;i<n;i++)G.parts.push({x,y:up+rnd(.2,1.6),z,vx:rnd(-4,4),vy:rnd(1,7),vz:rnd(-2,8),t:rnd(.3,.8),color});
}
function useBurst(){
  if(G.state!=='play'||G.charge<100||G.burst>0)return;
  G.charge=0;G.burst=4+up('farol')*.6;if(G.boss&&!G.boss.die)hurtBoss(2);say('¡RÁFAGA!');tone(180,.5,'sawtooth',.14,1200);
}
function addChain(n){G.chain+=n;G.mult=Math.min(8,1+Math.floor(G.chain/10))}
function touch(o){
  if(o.deco||o.kind==='ghost')return;
  if(o.kind==='ramp'){if(Math.abs(o.x-G.x)<KIND.ramp.r&&!(G.air>0)){G.air=1.25;G.style=0;G.score+=50*G.mult;say('¡A volar!');tone(240,.7,'triangle',.18,900)}return}
  if(o.kind==='fork'){G.fork=0;G.route=(G.x>=0?1:-1)===o.side?'c':'t';G.routeEnd=G.dist+270;G.nextRow=G.dist+2;G.safe=clamp(G.x,-2.7,2.7);
    say(G.route==='c'?'Cañón: peligro y cristales':'Ruta tranquila');tone(G.route==='c'?130:330,.6,'triangle',.2,G.route==='c'?90:520);return}
  if(o.h&&!(G.air>0))return;
  if(o.kind==='tomb'){if(Math.abs(o.x-G.x)<KIND.tomb.r)enterTomb();return}
  const dx=Math.abs(o.x-G.x),k=KIND[o.kind];if(o.kind==='thorn'||o.kind==='ray')see(o.kind);
  if(o.kind==='shard'){
    if(dx<k.r+up('iman')*.35){const n=G.wx==='eclipse'&&G.storm>0?2:1;o.dead=1;save.c+=n;G.crys+=n;G.score+=10*n*G.mult;if(!G.burst)G.charge=Math.min(100,G.charge+5);addChain(1);
      boom(o.x,ZP,'#ffd257',4);tone(620+G.chain%8*70,.09,'square',.06,900+G.chain%8*70)}
    else if(up('cria')&&G.pet<=0){o.dead=1;G.pet=[4,2.5,1.2][up('cria')-1];G.petX=o.x;save.c++;G.crys++;boom(o.x,ZP,'#ffd257',5);tone(1100,.1,'triangle',.08,1500)}
    return;
  }
  if(o.kind==='heart'){if(dx<k.r){o.dead=1;G.lives=Math.min(G.maxL,G.lives+1);say('Escudo recuperado');tone(400,.3,'triangle',.2,900)}return}
  if(o.kind==='orb'){if(dx<k.r){o.dead=1;addChain(2);if(G.boss&&!G.boss.die)hurtBoss(1)}return}
  if(o.kind==='mount'){
    if(dx<k.r&&G.jump<=.3){const m=MOUNTS[o.m];o.dead=1;G.stam=100;G.jump=.45;G.mount=m;G.armor=m.armor;see(m.id);G.rides++;G.score+=100*G.mult;addChain(3);say(m.say);
      boom(o.x,ZP,'#ffd873',16);tone(260,.35,'triangle',.22,780)}
    return;
  }
  if(G.air>0||G.land>0){if(G.air>0&&dx<k.r+.25){G.score+=25*G.mult;addChain(1)}return}
  if(dx<k.r+.25){
    if(G.burst>0){o.dead=1;G.score+=50*G.mult;addChain(2);boom(o.x,ZP,'#a9fff0',18);G.shake=.2;G.stop=.035;tone(200,.2,'sawtooth',.12,60);return}
    if(G.inv>0)return;
    if(G.armor){G.armor=0;o.dead=1;G.inv=1.2;G.shake=.25;boom(G.x,ZP,'#c4cccb',22);say('¡La coraza aguantó!');tone(420,.25,'square',.12,120);return}
    o.dead=1;G.lives--;G.chain=0;G.mult=1;G.inv=1.6;G.shake=.55;G.stop=.08;G.flash=.16;boom(G.x,ZP,'#ff8a5c',22);boom(G.x,ZP,'#fff6d0',16);if(G.wx==='muro'&&G.storm>0)G.stam=Math.max(8,G.stam-20);tone(160,.4,'sawtooth',.2,40);
    if(G.lives<=0)gameOver();
  }else if(dx<k.r+.7&&!G.inv){G.score+=25*G.mult;addChain(2);say('¡Por los pelos!');tone(900,.08,'triangle',.12,1300)}
}
function update(dt){
  G.speed=Math.min(50,20+G.dist*.006);
  const v=G.speed*G.mount.speed*(G.burst>0?1.35:1)*(G.wx==='muro'&&G.storm>0?1.18:1),step=v*dt,old=G.x;
  G.dist+=step;G.score+=step*G.mult*G.mount.pts*(G.storm>0&&(G.wx==='arena'||G.wx==='rayos')?1:.5);
  if(G.tomb>0){
    G.nextBoss+=step;G.zoneAt+=step;G.tomb-=dt;
    if(G.tomb<=0){G.tomb=0;G.objs=[];G.trail=[];G.nextRow=G.dist+4;G.inv=1;G.flash=.35;say('De vuelta al sol')}
  }
  G.sun+=(clamp((G.dist-G.zoneAt)/900,0,1)-G.sun)*Math.min(1,dt*2);
  G.trail.push({x:G.x,d:G.dist});while(G.trail.length&&G.dist-G.trail[0].d>2)G.trail.shift();
  G.pet=Math.max(0,G.pet-dt);G.petX+=(G.x+(G.side=G.x>2?-1.9:G.x<-1?1.9:G.side||1.9)-G.petX)*Math.min(1,dt*4);
  const was=G.stam;G.stam=Math.max(0,G.stam-(G.tomb>0?0:1)*dt*100/G.mount.dur/(1+.08*up('riendas'))*(zoneNow().name==='Oasis'?.7:1));
  if(was>=30&&G.stam<30){say('¡El casco se rompe!');tone(300,.4,'triangle',.18,140)}
  if(G.stam<=0){G.why='Tu velero se partió en las dunas.';G.shake=.3;boom(G.x,ZP,'#ffd9a0',30);tone(200,.7,'triangle',.2,40);gameOver();return}
  if(G.air>0){G.style+=Math.abs(G.x-old);G.air-=dt;if(G.air<=0){G.air=0;G.land=.55;G.shake=.22;tone(95,.3,'sine',.3,45);if(G.style>2){G.score+=150*G.mult;addChain(3);say('¡Aterrizaje con estilo! +'+150*G.mult)}}}
  G.land=Math.max(0,G.land-dt);
  if(G.route&&G.dist>G.routeEnd)G.route='';
  if(!G.boss&&!G.tomb&&!G.route&&!G.fork&&G.dist>G.nextFork&&G.nextBoss-G.dist>430&&G.stam>45&&G.storm<=0){ // el camino se divide
    G.fork=1;G.nextFork=1e9;const q=Math.random()<.5?-1:1;G.objs=G.objs.filter(o=>o.z<FAR-6);G.objs.push({kind:'fork',x:0,z:FAR,side:q});for(let i=0;i<9;i++)G.objs.push({kind:'shard',x:q*1.8,z:FAR-22+i*2.4});for(let i=0;i<3;i++)G.objs.push({kind:'shard',x:-q*1.8,z:FAR-14+i*4});say(q>0?'← Tranquilo · Cañón →':'← Cañón · Tranquilo →')}
  if(G.fork)G.nextRow=G.dist+9;
  if(!G.boss&&!G.tomb)G.nextStorm-=dt;
  if(!G.boss&&!G.tomb&&!G.fork&&!G.route&&G.nextStorm<=0&&G.storm<=0){ // el primer clima siempre es tormenta de arena
    const w=['arena','rayos','espejismo','eclipse','muro'].filter(w=>w!==G.wx);G.wx=G.wx?w[Math.random()*4|0]:'arena';
    G.storm=G.wx==='arena'?10:13;G.nextStorm=rnd(26,36);
    say({arena:'¡Tormenta de arena! Puntos x2',rayos:'¡Tormenta eléctrica! Puntos x2',espejismo:'Espejismos: no todo es real',eclipse:'¡Eclipse! Cristales x2',muro:'¡Un muro de tormenta te persigue!'}[G.wx]);
    tone(G.wx==='eclipse'?110:70,1.4,'sawtooth',.12,45);
  }
  const wxOn=G.storm>1?G.wx:'';
  G.haze+=((wxOn==='arena'?1:wxOn==='rayos'?.3:G.boss?.def.shot==='spark'&&!G.boss.die?.5:0)-G.haze)*(1-Math.exp(-1.6*dt));
  G.ecl+=((wxOn==='eclipse'?1:0)-G.ecl)*(1-Math.exp(-1.5*dt));
  if(G.wx==='muro'&&G.storm>0&&G.storm-dt<=0&&!G.boss){save.c+=20;G.crys+=20;say('¡Escapaste! +20 cristales')}
  for(const k of['burst','inv','shake','jump','mountCd','storm'])G[k]=Math.max(0,G[k]-dt);
  if(G.msgT>0&&(G.msgT-=dt)<=0)$('msg').style.opacity=0;
  if(keys.l||keys.r)G.target=clamp(G.target+(keys.r-keys.l)*7*dt,-3,3);
  G.x+=(G.target-G.x)*(1-Math.exp(-18*dt));
  G.lean+=(clamp((G.x-old)/dt*.07,-.55,.55)-G.lean)*(1-Math.exp(-12*dt));
  if(!G.boss&&!G.tomb&&G.dist>=G.nextBoss)startBoss();
  updateBoss(dt);
  while(G.dist>G.nextRow)spawnRow();
  for(const o of G.objs){
    const z0=o.z;o.z-=step;
    if(o.kind==='bolt'&&z0>26&&o.z<=26){tone(90,.35,'sawtooth',.16,30);G.shake=Math.max(G.shake,.12);boom(o.x,o.z,'#e9f5dc',12)}
    if(o.kind==='ray')o.x=o.tx+o.dir*Math.max(0,o.z-ZP)*.045;
    if(o.kind==='flare')o.x=o.tx+Math.sin((o.z-ZP)*.13)*2.4*clamp((o.z-ZP)/22,0,1);
    if(o.kind==='ram')o.x=o.tx+o.dir*Math.max(0,o.z-ZP)*.17;
    if(o.kind==='anchor')o.x=o.tx+Math.sin((o.z-ZP)*.09)*3.6*clamp((o.z-ZP)/24,0,1);
    if(o.kind==='spark')o.x=o.tx+o.dir*Math.max(0,o.z-ZP)*.07;
    if(o.kind==='shard'&&!o.h&&(G.burst>0||(up('iman')&&Math.abs(o.x-G.x)<.85+up('iman')*.35))&&o.z<16)o.x+=(G.x-o.x)*Math.min(1,dt*9);
    if(z0>ZP&&o.z<=ZP)touch(o);
  }
  G.objs=G.objs.filter(o=>!o.dead&&o.z>1.5);
  const zq=ZONES[(G.zone+1)%ZONES.length].c,zk=.42*clamp((G.sun-.5)*2,0,1),zc=zoneNow().c.map((c,i)=>c.map((v,j)=>lerp(v,zq[i][j],zk))),goal=G.tomb>0?TOMB:wxOn==='eclipse'?zc.map(c=>c.map((v,j)=>lerp(v,[30,20,48][j],.58))):zc;
  if(Math.abs(goal[1][0]-pal[1][0])+Math.abs(goal[4][2]-pal[4][2])>.5){
    pal.forEach((c,i)=>c.forEach((_,j)=>c[j]+=(goal[i][j]-c[j])*Math.min(1,dt*1.5)));
  }
}
function moveParts(dt){
  for(const p of G.parts){p.t-=dt;p.x+=p.vx*dt;p.y=Math.max(0,p.y+p.vy*dt);p.vy-=14*dt;p.z+=p.vz*dt}
  G.parts=G.parts.filter(p=>p.t>0&&p.z>1.5);
}
function gameOver(){
  G.state='over';persist();const s=Math.floor(G.score),rec=s>best;
  if(rec){best=s;store.set('best',s)}
  setTimeout(()=>{if(G.state==='over')showPanel(rec?'¡Nuevo récord!':'Fin de la carrera',`${G.why||'Te quedaste sin escudos.'} ${s} puntos en ${Math.floor(G.dist)} metros, con ${G.rides} ${G.rides===1?'velero':'veleros'}${G.kills?` y ${G.kills} ${G.kills===1?'barco de guerra hundido':'barcos de guerra hundidos'}`:''}. Ganaste ${G.crys} cristales.${G.memo||G.found?' Hay novedades en el diario o la bitácora.':''}`,'Otra vez')},700);
}

const shown={},put=(id,k,v)=>{if(shown[id+k]!==v){shown[id+k]=v;const e=$(id);if(k==='text')e.textContent=v;else if(k==='hidden')e.hidden=v;else if(k==='bar')e.querySelector('i').style.transform=`scaleX(${v})`;else if(k==='--c')e.style.setProperty(k,v);else e.classList.toggle(k,v)}};
function hud(){ // solo toca la página cuando algo cambia
  put('intro','on',G.intro>.25);put('boss','hidden',!G.boss);if(G.boss)put('boss','bar',(Math.max(0,G.boss.hp)/G.boss.max).toFixed(2));
  put('score','text',Math.floor(G.score/5)*5);put('mult','text','x'+G.mult);put('stam','bar',(G.stam/100).toFixed(2));put('stam','low',G.stam<30);
  put('lives','text','◆'.repeat(Math.max(0,G.lives))+'◇'.repeat(Math.max(0,G.maxL-Math.max(0,G.lives))));put('stamL','text','Casco · '+G.mount.tag+(G.armor?' · coraza':''));put('crys','text',save.c+' cristales');
  put('burst','--c',Math.round(G.burst>0?G.burst/(4+up('farol')*.6)*100:G.charge)+'%');put('burst','ready',G.charge>=100);
}
let last=0,step=1/60;
function frame(t,once){
  const raw=t-last;last=t;step+=(clamp(raw/1000,.001,.05)-step)*(Math.abs(raw/1000-step)>.012?1:.2);const dt=step; // paso suavizado: sin vibración
  if(G.state!=='pause')time+=dt;
  if(G.state==='play'){
    G.flash=Math.max(0,G.flash-dt);
    if(G.stop>0)G.stop-=dt; // pausa breve al golpear
    else{const slow=G.intro>0;if(slow)G.intro-=dt;if(G.state==='play')update(slow?dt*.35:dt)}
    music();hud();
  }else if(wind)wind.gain.setTargetAtTime(.03,ac.currentTime,.3);
  if(G.state==='menu'){G.dist+=12*dt;G.x=Math.sin(time*.6)*1.4;G.lean=Math.cos(time*.6)*.2}
  if(G.state==='over')G.shake=Math.max(0,G.shake-dt);
  if(G.state!=='pause')moveParts(dt);
  G.lens=up('lente');G.petOn=up('cria')>0;mundo.render(G,pal,(G.zone||0)%ZONES.length,G.state==='pause'?0:dt,time);if(G.state==='play')mundo.pace(raw);
  if(once!==1)requestAnimationFrame(frame);
}

/* ---------- Controles y menús ---------- */
const keys={l:0,r:0};let finger=null,lastX=0;
app.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,#sheet')||G.state!=='play')return;
  if(finger!==null&&e.pointerId!==finger){useBurst();return}
  finger=e.pointerId;lastX=e.clientX;try{app.setPointerCapture(finger)}catch{}
});
app.addEventListener('pointermove',e=>{
  if(e.pointerId!==finger||G.state!=='play')return;
  G.target=clamp(G.target+(e.clientX-lastX)/app.clientWidth*9,-3,3);lastX=e.clientX;
});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===finger)finger=null});
for(const n of['touchmove','gesturestart','contextmenu'])document.addEventListener(n,e=>{if(n!=='touchmove'||!e.target.closest?.('#sheet'))e.preventDefault()},{passive:false});
function key(e,v){
  if(e.key==='ArrowLeft'||e.key==='a')keys.l=v;
  if(e.key==='ArrowRight'||e.key==='d')keys.r=v;
  if(v&&!e.repeat&&e.key===' '&&G.state==='play'){e.preventDefault();useBurst()}
  if(v&&!e.repeat&&e.key==='Escape')G.state==='pause'?resume():pause();
}
addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));
function showPanel(title,text,btn){
  $('panel').classList.remove('cover');
  $('title').hidden=false;$('title').textContent=title;$('text').textContent=text;$('play').textContent=btn;
  $('best').textContent=best?'Récord: '+best:'';$('panel').hidden=false;$('hud').hidden=true;$('nav').hidden=G.state==='pause';
}
function openSheet(s){
  const list=$('list');list.replaceChildren();$('sheet').hidden=false;$('sheet').scrollTop=0;
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  $('sheetT').textContent={camp:'Campamento',beasts:'Bitácora',story:'Diario de Iru'}[s];
  if(s==='camp'){
    $('sheetP').textContent=`Tienes ${save.c} cristales. Las mejoras son permanentes.`;
    for(const u of CAMP){
      const n=up(u.id),full=n>=u.max,c=el('div','card'),b=el('button','buy',full?'Máximo':COST[n]+' cristales');
      b.disabled=full||save.c<COST[n];b.onclick=()=>{if(up(u.id)!==n||save.c<COST[n])return;save.c-=COST[n];save.up[u.id]=n+1;persist();audioOn();tone(400,.3,'triangle',.2,900);const y=$('sheet').scrollTop;openSheet('camp');$('sheet').scrollTop=y};
      c.append(el('h3','',`${u.name} ${n}/${u.max}`),b,el('p','',full?u.text(n):(n?'Ahora: '+u.text(n)+' ':'')+'Siguiente: '+u.text(n+1)));list.append(c);
    }
    for(const[title,key,set]of[['Capas','cloak',CLOAKS],['Bufandas','scarf',SCARVES]]){
      list.append(el('h2','',title));
      set.forEach(([name,ramp,cost],i)=>{
        const id=key+i,own=!cost||save.own[id],on=save[key]===i,c=el('div','card'),t=el('h3','swatch'),d=el('i'),R=ramp.split(' '),b=el('button','buy',on?'Puesta':own?'Usar':cost+' cristales');
        d.style.background=`linear-gradient(135deg,#${R[4]},#${R[2]} 55%,#${R[1]})`;t.append(d,name);b.style.gridRow='auto';b.disabled=on||(!own&&save.c<cost);
        b.onclick=()=>{if(!own){if(save.c<cost)return;save.c-=cost;save.own[id]=1}save[key]=i;dressUp();persist();const y=$('sheet').scrollTop;openSheet('camp');$('sheet').scrollTop=y};
        c.append(t,b);list.append(c);
      });
    }
    // Código para no perder el progreso al reinstalar
    const c=el('div','card tale'),inp=el('input'),row=el('div','row'),a=el('button','buy','Crear código'),z=el('button','buy','Recuperar'),note=el('p','','Crea un código, guárdalo en Notas y pégalo aquí si reinstalas el juego.');
    inp.id='code';inp.autocomplete='off';inp.setAttribute('aria-label','Código de progreso');
    a.onclick=()=>{persist();inp.value=btoa(JSON.stringify({v:1,best,save}));inp.select();const ok=()=>note.textContent='Código copiado. Pégalo en Notas para guardarlo.',no=()=>note.textContent='Mantén pulsado el código para copiarlo.';try{navigator.clipboard.writeText(inp.value).then(ok,no)}catch{no()}};
    z.onclick=()=>{try{
      const d=JSON.parse(atob(inp.value.trim())),q=d.save,num=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));if(d.v!==1||!q)throw 0;
      save.c=num(q.c,1e7);save.story=num(q.story,STORY.length);save.up={};for(const u of CAMP)save.up[u.id]=num(q.up?.[u.id],u.max);
      save.seen={};for(const b of BEASTS)if(q.seen?.[b.id])save.seen[b.id]=1;save.own={};for(const k of['cloak','scarf'])for(let i=0;i<5;i++)if(q.own?.[k+i])save.own[k+i]=1;
      for(const k of['cloak','scarf']){const i=num(q[k],4);save[k]=i===0||save.own[k+i]?i:0}
      best=Math.max(best,num(d.best,1e9));store.set('best',best);persist();dressUp();openSheet('camp');$('sheetP').textContent='Progreso recuperado. Tienes '+save.c+' cristales.';
    }catch{note.textContent='Ese código no es válido. Cópialo completo.'}};
    row.append(a,z);c.append(el('h3','','Guardar progreso'),note,inp,row);list.append(c);
  }else if(s==='beasts'){
    $('sheetP').textContent=`${BEASTS.filter(b=>save.seen[b.id]).length} de ${BEASTS.length} veleros, criaturas y barcos descubiertos.`;
    for(const b of BEASTS){
      const on=save.seen[b.id],c=el('div','card beast'+(on?'':' off')),v=el('canvas'),A=mundo.portrait(...b.art,!on);v.width=A.width;v.height=A.height;v.getContext('2d').drawImage(A,0,0);
      c.append(v,el('h3','',on?b.name:'Sin descubrir'),el('p','',on?b.text:'Aún navega por el desierto.'));list.append(c);
    }
  }else{
    const n=Math.max(1,save.story);$('sheetP').textContent=`${n} de ${STORY.length} recuerdos. Cada zona nueva revela otro.`;
    STORY.forEach(([t,x],i)=>{const on=i<n,c=el('div','card tale'+(on?'':' off'));c.append(el('h3','',on?t:'Recuerdo perdido'),el('p','',on?x:'Llega a '+ZONES[i].name+' para recordarlo.'));list.append(c)});
  }
}
$('nav').onclick=e=>{const s=e.target.dataset.s;if(s)openSheet(s)};
$('close').onclick=()=>{$('sheet').hidden=true};
function hidePanel(){$('panel').hidden=true;$('hud').hidden=false;document.activeElement?.blur()}
function pause(){if(G.state!=='play')return;G.state='pause';persist();finger=null;keys.l=keys.r=0;showPanel('Pausa','Tu carrera te espera.','Continuar')}
function resume(){G.state='play';hidePanel()}
$('play').onclick=()=>{audioOn();if(G.state==='pause')resume();else{reset();hidePanel()}};
$('pause').onclick=pause;
$('burst').addEventListener('pointerdown',useBurst);
const muteText=()=>$('mute').textContent='Sonido: '+(muted?'no':'sí');
$('mute').onclick=()=>{muted=!muted;store.set('mute',muted?'1':'0');audioOn();muteText()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();ac?.suspend?.()}});

muteText();$('best').textContent=best?'Récord: '+best:'';
try{
  mundo.init(cv,calm);dressUp();mundo.warm.pals=ZONES.map(z=>z.c);addEventListener('resize',mundo.resize);
  requestAnimationFrame(function load(t){ // carga completa antes de jugar
    if(!last)last=t;frame(t,1);const k=mundo.warm();$('load').textContent=`Preparando el desierto… ${Math.min(100,Math.round(k*100))} %`;
    if(k<=1)requestAnimationFrame(load);else{mundo.cooled();$('load').hidden=true;$('play').disabled=false;requestAnimationFrame(frame)}
  });
}catch(e){console.error(e);$('load').textContent='Este navegador no puede mostrar gráficos 3D.'}
window.vidria={G,update,moveParts,reset,startBoss,enterTomb,nextZone,zoneNow,touch,save,mundo,openSheet,hidePanel,get pal(){return pal},set pal(v){pal=v}};
if('serviceWorker'in navigator&&window.top===window)navigator.serviceWorker.register('sw.js').then(r=>setTimeout(()=>r.update().catch(()=>{}),2000)).catch(()=>{});
