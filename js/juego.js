// Vidria: aventura en el desierto, a pie y en velero. Dibujo 2D con sprites ya preparados (arte/).
import ATLAS from './atlas.js?v=12';
import {ZONES,MOUNTS,CLOAKS,SCARVES,BOSSES,COST,CAMP,BEASTS,STORY,HINTS} from './datos.js?v=12';
import {RW,POI,near,rock,zoneAt,tile,TS,CS,props,hash,vn,baseColor} from './mundo.js?v=12';
import {S as snd,audioOn,tone,music,crash,sleep} from './sonido.js?v=12';
const $=id=>document.getElementById(id),app=$('app'),cv=$('c'),ctx=cv.getContext('2d',{alpha:false});
const {sin,cos,atan2,hypot,abs,min,max,floor,round,PI,random}=Math,TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+random()*(b-a),angd=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const store={get(k){try{return localStorage.getItem('vidria.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('vidria.'+k,v)}catch{}}};
/* ---------- Progreso ---------- */
const FOG=40,FC=RW*2.1/FOG;
const num=(v,m)=>max(0,min(m,floor(+v)||0));
const cleanAdv=a=>a&&typeof a==='object'?{v:1,intro:num(a.intro,1),frag:num(a.frag,255),seal:num(a.seal,255),st:num(a.st,255),end:num(a.end,1),ch:(Array.isArray(a.ch)?a.ch:[]).map(v=>num(v,999)).slice(0,99),camps:(Array.isArray(a.camps)?a.camps:[]).map(v=>num(v,999)).slice(0,20),ship:num(a.ship,3),t:clamp(+a.t||0,0,1),fog:typeof a.fog==='string'&&/^[0-9a-f]{400}$/.test(a.fog)?a.fog:'0'.repeat(400),pos:Array.isArray(a.pos)&&a.pos.length===5&&a.pos.every(v=>Number.isFinite(+v)&&abs(+v)<RW+300)?a.pos.map(v=>round(+v)):null}:null;
const save=Object.assign({c:0,up:{},seen:{},story:0,own:{},cloak:0,scarf:0},(()=>{try{return JSON.parse(store.get('save'))}catch{return null}})());
save.adv=cleanAdv(save.adv);if(!save.adv&&save.cloak===0)save.cloak=5;
let best=+store.get('best')||0,fps30=store.get('fps')==='30';snd.muted=store.get('mute')==='1';
const fog=new Uint8Array(FOG*FOG);
const fogLoad=()=>{const h=save.adv?.fog||'0'.repeat(400);for(let i=0;i<FOG*FOG;i++)fog[i]=parseInt(h[i>>2],16)>>(i&3)&1},fogText=()=>{let s='';for(let i=0;i<FOG*FOG;i+=4)s+=(fog[i]|fog[i+1]<<1|fog[i+2]<<2|fog[i+3]<<3).toString(16);return s};
function persist(){const a=save.adv;if(a){a.fog=fogText();a.t=G.day;const p=G.tomb?{x:G.tomb.px,y:G.tomb.py}:P;a.pos=[G.mode==='nave'?1:0,...[p.x,p.y,N.x,N.y].map(round)]}store.set('save',JSON.stringify(save))}
const up=id=>save.up[id]||0,bits=n=>{let c=0;for(;n;n&=n-1)c++;return c};
const see=id=>{if(!save.seen[id]){save.seen[id]=1;const b=BEASTS.find(b=>b.id===id);if(b&&G.state==='play')toast('Bitácora: '+b.name)}};
/* ---------- Imágenes ---------- */
const IM={},SRC={},wait={};
function load(g){return wait[g]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[g]=SRC[g]=i;ok()};i.onerror=()=>{delete wait[g];no(Error(g))};i.src=`arte/${g}.png?v=12`})}
const drop=g=>{delete IM[g];delete SRC[g];delete wait[g]};
const B0=['161a20 2e3840 50606a 7d9095 b0c0bc dfe6da','35140f 6b291b a54a2c d47a4a f0ae78 ffd9a8'].map(s=>s.split(' ').map(h=>parseInt(h,16)));
let worn='';
function dress(){const k=save.cloak+'/'+save.scarf;if(k===worn||!SRC.naves)return;worn=k;const m=new Map(),P=[CLOAKS[save.cloak][1],SCARVES[save.scarf][1]];
  B0.forEach((r,i)=>{const t=P[i].split(' ');r.forEach((c,j)=>{const v=parseInt(t[min(j,t.length-1)],16);if(v!==c)m.set((c>>16|c&0xff00|(c&255)<<16|255<<24)>>>0,(v>>16|v&0xff00|(v&255)<<16|255<<24)>>>0)})});
  for(const g of['heroe','naves']){const s=SRC[g];if(!m.size){IM[g]=s;continue}const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s,0,0);const d=x.getImageData(0,0,c.width,c.height),p=new Uint32Array(d.data.buffer);let l=0,lv=0;for(let i=0;i<p.length;i++){const q=p[i];if(!q)continue;if(q!==l){l=q;lv=m.get(q)??q}if(lv!==q)p[i]=lv}
    const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').putImageData(d,0,0);IM[g]=o}}
/* ---------- Pantalla ---------- */
let VW=276,VH=597,cx=0,cy=0,camX=0,camY=0,shake=0;
function resize(){const d=window.devicePixelRatio||1,w=app.clientWidth*d,h=app.clientHeight*d,s=max(1,round(w/(G.mode==='nave'&&!G.tomb?402:276)));const a=Math.ceil(w/s),b=Math.ceil(h/s);if(a!==VW||b!==VH||cv.width!==a){VW=a;VH=b;cv.width=a;cv.height=b;cv.style.width=a*s/d+'px';cv.style.height=b*s/d+'px';lc.width=Math.ceil(a/4)+1;lc.height=Math.ceil(b/4)+1}ctx.imageSmoothingEnabled=false}
const lc=document.createElement('canvas'),lx=lc.getContext('2d'),glow=document.createElement('canvas');glow.width=glow.height=64;
{const g=glow.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,236,204,1)');r.addColorStop(.45,'rgba(255,206,156,.5)');r.addColorStop(1,'rgba(255,150,90,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
const mkc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
/* ---------- Estado ---------- */
const G={state:'menu',mode:'pie',tomb:null,t:0,day:.05,storm:-60,haze:0,zone:0,boss:null,act:null,shipHint:0,spawn:4,raid:20};
const P={x:0,y:640,vx:0,vy:0,a:PI/2,aim:0,hp:4,inv:0,dash:0,dcd:0,atk:0,shot:0,step:0,dead:0};
const N={x:70,y:690,a:0,v:0,hull:100,boost:0,bcd:0,hit:0,cd:0};
const Pet={x:0,y:0,a:0,cd:2};
let E=[],SH=[],IT=[],Q=[],Z=[],WV=[],TR=[],broken=new Map(),lights=[];
const maxHp=()=>4+up('amuleto'),ship=()=>MOUNTS[save.adv?.ship||0],maxHull=()=>round(ship().hull*(1+up('riendas')*.2)),dmg=()=>1+up('arco')*.3;
const NPC=[];for(const p of POI)if(p.k==='camp'){NPC.push({g:'mercader',x:p.x+58,y:p.y+22,act:'tienda',p});NPC.push({g:p.main?'anciana':'guia',x:p.x-44,y:p.y+26,act:p.main?'nara':'guia',p})}
const ZA=[0,1,2].map(i=>({i,a:i*2.1,r:1150+i*560,x:0,y:0,d:0,cd:0}));
/* ---------- Entrada ---------- */
const In={x:0,y:0,atk:false},K={};let joy=null;
const jb=$('joy'),jk=$('knob');
cv.addEventListener('pointerdown',e=>{if(G.state!=='play'||joy)return;audioOn();joy={id:e.pointerId,x:e.clientX,y:e.clientY};const r=app.getBoundingClientRect();jb.style.transform=`translate(${e.clientX-r.left-52}px,${e.clientY-r.top-52}px)`;jk.style.transform='';jb.hidden=false;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!joy||joy.id!==e.pointerId)return;let x=e.clientX-joy.x,y=e.clientY-joy.y;const d=hypot(x,y),m=44;if(d>m){x*=m/d;y*=m/d}jk.style.transform=`translate(${x}px,${y}px)`;const f=d<7?0:min(1,d/34);In.x=d?x/min(d,m)*f:0;In.y=d?y/min(d,m)*f:0});
const jend=e=>{if(joy&&joy.id===e.pointerId){joy=null;jb.hidden=true;In.x=In.y=0}};for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,jend);
const press=(b,on,off)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioOn();try{b.setPointerCapture(e.pointerId)}catch{}on()});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>off&&off());b.addEventListener('contextmenu',e=>e.preventDefault())};
press($('bA'),()=>In.atk=true,()=>In.atk=false);press($('bC'),()=>dash());press($('bB'),()=>act());
addEventListener('keydown',e=>{if(e.repeat&&e.code!=='Space')return;K[e.code]=1;if(G.state==='dialog'&&['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();return nextLine()}if(G.state!=='play')return;audioOn();if(e.code==='Space'){In.atk=true;e.preventDefault()}if(e.code==='KeyE')act();if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash();if(e.code==='KeyM')openSheet('map');if(e.code==='Escape')pause()});
addEventListener('keyup',e=>{delete K[e.code];if(e.code==='Space')In.atk=false});
const clearIn=()=>{In.x=In.y=0;In.atk=false;joy=null;jb.hidden=true;for(const k in K)delete K[k]};
/* ---------- Avisos y diálogos ---------- */
let toastT=0;function toast(t,s=2.6){$('msg').textContent=t;$('msg').classList.add('on');toastT=s}
let lines=null,after=null,lineT=0;
function talk(l,cb){clearIn();lines=l.slice();after=cb;G.state='dialog';$('talk').hidden=false;$('hud').classList.add('quiet');nextLine()}
function nextLine(){const l=lines&&lines.shift();if(!l){lines=null;$('talk').hidden=true;$('hud').classList.remove('quiet');G.state='play';const f=after;after=null;f&&f();return}
  lineT=performance.now();$('talkN').textContent=l[0];$('talkT').textContent=l[1];tone(330,.06,'triangle',.08,420);const c=$('face');c.hidden=!l[2];if(l[2]){const[g,n]=l[2],f=ATLAS[g][n],x=c.getContext('2d');x.clearRect(0,0,32,32);x.drawImage(IM[g],f[0]+f[4]-16,f[1],32,32,0,0,32,32)}}
$('talk').addEventListener('click',()=>{if(performance.now()-lineT>260)nextLine()});
function fade(f,ms=230){if(G.state==='fade')return;clearIn();const s=G.state;G.state='fade';$('fade').classList.add('on');setTimeout(()=>{G.state=s;f();setTimeout(()=>$('fade').classList.remove('on'),60)},ms)}
/* ---------- Choques ---------- */
const alive=o=>!(o.brk&&broken.has(o.x+','+o.y)),TW=272,TH=250;
function push(o,ry,pad,isShip){let hit=null;const i0=floor((o.x-110)/CS),i1=floor((o.x+110)/CS),j0=floor((o.y-110)/CS),j1=floor((o.y+110)/CS);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const p of props(i,j)){const r=(isShip?p.R:p.r+pad);if(!p.r||!alive(p))continue;const dx=o.x-p.x,dy=(o.y-p.y)*ry,d=hypot(dx,dy);if(d<r){const q=d||1;o.x=p.x+dx/q*r;o.y=p.y+dy/q*r/ry;hit=p}}return hit}
function tombFit(o,m=0){const T=G.tomb,k=clamp(floor(-o.y/TH),0,T.rooms.length-1),top=-(k+1)*TH,ly=o.y-top,R=T.rooms[k],door=abs(o.x-TW/2)<17;let bl=false;
  if(ly<62+m){if(!(m===0&&R.open&&k<T.rooms.length-1&&(door||ly<50))){if(ly<62+m){o.y=top+62+m;bl=true}}else o.x=clamp(o.x,TW/2-16,TW/2+16)}
  if(ly>TH-6&&k===0&&!(door&&m===0)){o.y=-6;bl=true}
  if(o.x<24+m){o.x=24+m;bl=true}if(o.x>TW-24-m){o.x=TW-24-m;bl=true}
  for(const p of T.props){if(!p.r)continue;const dx=o.x-p.x,dy=(o.y-p.y)*1.4,d=hypot(dx,dy),r=p.r+4;if(d<r){o.x=p.x+dx/(d||1)*r;o.y=p.y+dy/(d||1)*r/1.4;bl=true}}return bl}
/* ---------- Efectos ---------- */
const puff=(x,y,n,c,v=40,z=0)=>{for(let i=0;i<n&&Q.length<160;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;Q.push({x,y,z,vx:cos(a)*s,vy:sin(a)*s*.6,vz:rnd(10,v),t:0,T:rnd(.3,.75),c,s:random()<.4?2:1})}};
const boom=(x,y,n=16)=>{puff(x,y,n,'#ffb14a',90);puff(x,y,n>>1,'#ffe9a8',60);puff(x,y,n>>1,'#4a3a48',50);shake=max(shake,min(5,n/7));crash(.35,260,.5)};
const drops=(x,y,n,h=.12)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU);IT.push({k:'c',x,y,z:6,vx:cos(a)*rnd(20,70),vy:sin(a)*rnd(15,45),vz:rnd(50,90),t:0})}if(random()<h)IT.push({k:'h',x,y,z:6,vx:0,vy:0,vz:70,t:0})};
function gain(n){save.c+=n;$('cry').textContent=save.c}
/* ---------- Daño ---------- */
function hurt(n=1,x,y){if(G.state!=='play'||P.dead)return false;
  if(G.mode==='nave'&&!G.tomb){if(N.hit>0||N.boost>.35)return false;N.hull-=n*13;N.hit=.7;shake=4;crash(.4,500,.3);puff(N.x,N.y,8,'#a9683a',70,10);if(N.hull<=0){N.hull=0;boom(N.x,N.y,30);die('Tu velero se ha hecho astillas')}hud();return true}
  if(P.inv>0||P.dash>0)return false;P.hp-=n;P.inv=1.1;shake=4;tone(220,.25,'sawtooth',.14,70);puff(P.x,P.y,8,'#d0482e',60,14);if(x!==undefined){const a=atan2(P.y-y,P.x-x);P.vx+=cos(a)*190;P.vy+=sin(a)*140}if(P.hp<=0)die('Iru cae rendido');hud();return true}
function die(t){P.dead=1.5;clearIn();toast(t,2.4);tone(180,.9,'triangle',.2,50);setTimeout(()=>fade(()=>{const T=G.tomb;P.dead=0;P.hp=maxHp();N.hull=maxHull();G.boss=null;clearActors();
  if(T){enterTomb(T.z)}else{const L=save.adv.camps.map(i=>POI[i]);let b=POI[1],d=1e9;for(const p of L){const q=hypot(p.x-P.x,p.y-P.y);if(q<d){d=q;b=p}}arrive(b)}hud()},350),1300)}
const clearActors=()=>{E=[];SH=[];IT=[];Z=[];WV=[];Q=[];TR=[]};
function arrive(p){G.mode='pie';P.x=p.x+6;P.y=p.y+62;P.a=PI/2;P.vx=P.vy=0;N.x=p.x+84;N.y=p.y+128;N.a=0;N.v=0;clearActors();G.boss=null;resize();snap();hud()}
const snap=()=>{const o=who();camX=o.x;camY=o.y},who=()=>G.mode==='nave'&&!G.tomb?N:P;
/* ---------- Acciones ---------- */
function dash(){if(G.state!=='play'||P.dead)return;if(G.mode==='nave'&&!G.tomb){if(N.bcd>0)return;N.boost=1.25;N.bcd=5-up('farol')*.7+1.25;tone(160,.6,'sawtooth',.1,520);crash(.25,900,.5);puff(N.x,N.y,14,'#ffe9b8',80,6);return}
  if(P.dcd>0)return;P.dash=.27;P.dcd=.75;const m=hypot(P.ix||0,P.iy||0);if(m>.2)P.a=atan2(P.iy,P.ix);tone(420,.12,'triangle',.1,160);puff(P.x,P.y,6,'#f0d8a8',35)}
function findTarget(x,y,R,a){let b=null,s=1e9;const tryT=(o,r=0)=>{const d=hypot(o.x-x,o.y-y)-r;if(d>R)return;const v=d+abs(angd(a,atan2(o.y-y,o.x-x)))*28;if(v<s){s=v;b=o}};
  for(const e of E)if(!e.hid&&!e.calm)tryT(e);if(G.boss&&G.boss.on)tryT(G.boss,60);if(G.tomb&&!b)for(const p of G.tomb.props)if(p.k==='bras'&&!p.lit&&G.tomb.room===p.room)tryT(p);
  if(!b){for(const e of E)if(!e.hid)tryT(e)}
  if(!b&&!G.tomb&&G.mode!=='nave')for(let i=floor((x-120)/CS);i<=floor((x+120)/CS);i++)for(let j=floor((y-120)/CS);j<=floor((y+120)/CS);j++)for(const p of props(i,j))if(p.brk&&alive(p)&&hypot(p.x-x,p.y-y)<115)tryT(p);return b}
function attack(dt){const nav=G.mode==='nave'&&!G.tomb;
  if(nav){N.cd-=dt;if(In.atk&&N.cd<=0){N.cd=.42;const t=findTarget(N.x,N.y,250,N.a);let a=N.a;if(t){const l=hypot(t.x-N.x,t.y-N.y)/400;a=atan2(t.y+(t.vy||0)*l-N.y,t.x+(t.vx||0)*l-N.x)}SH.push({o:1,x:N.x+cos(a)*18,y:N.y+sin(a)*14,vx:cos(a)*400,vy:sin(a)*400,a,s:'arpon',d:2*dmg(),r:10,t:0,T:.75});tone(260,.12,'square',.07,110);crash(.12,1800,.12)}return}
  if(P.atk>0){P.atk-=dt;if(!P.shot&&P.atk<.26){P.shot=1;const a=P.aim;SH.push({o:1,x:P.x+cos(a)*9,y:P.y+sin(a)*7,vx:cos(a)*330,vy:sin(a)*330,a,s:'flecha',d:dmg(),r:7,t:0,T:.65});tone(720,.09,'triangle',.12,260);crash(.06,3500,.08)}}
  else if(In.atk&&P.dash<=0){P.atk=.42;P.shot=0;const t=findTarget(P.x,P.y,190,P.a);P.aim=t?atan2(t.y-P.y,t.x-P.x):P.a;P.a=P.aim}}
/* Acción según lo que haya cerca */
function findAct(){
  if(G.tomb){const T=G.tomb;for(const p of T.props)if(p.act&&hypot(p.x-P.x,p.y-P.y)<34)return[p.act==='cofre'?'Abrir':'Tomar',()=>tombAct(p)];return null}
  if(G.mode==='nave')return G.boss&&G.boss.on?null:['Bajar',leaveShip];
  let b=null,s=52;const tr=(x,y,l,f,r=0)=>{const d=hypot(x-P.x,(y-P.y)*1.2)-r;if(d<s){s=d;b=[l,f]}};
  for(const n of NPC)tr(n.x,n.y,n.act==='tienda'?'Comprar':'Hablar',()=>npc(n));
  for(let i=floor((P.x-150)/CS);i<=floor((P.x+150)/CS);i++)for(let j=floor((P.y-150)/CS);j<=floor((P.y+150)/CS);j++)for(const p of props(i,j)){if(!p.act)continue;
    if(p.act==='cofre'){if(!save.adv.ch.includes(p.id))tr(p.x,p.y,'Abrir',()=>chest(p))}
    else if(p.act==='estela'){if(!(save.adv.st>>p.z&1))tr(p.x,p.y,'Leer',()=>stele(p))}
    else if(p.act==='tumba')tr(p.x,p.y+34,save.adv.seal>>p.z&1?'Volver a entrar':'Entrar',()=>fade(()=>{enterTomb(p.z)}));
    else if(p.act==='reloj')tr(p.x,p.y+70,save.adv.frag===255&&!save.adv.end?'Girar el reloj':'Mirar',clock,30);
    else if(p.act==='pozo'&&P.hp<maxHp())tr(p.x,p.y,'Beber',()=>{P.hp=maxHp();hud();tone(500,.3,'sine',.15,900);toast('Agua fresca')})}
  for(const z of ZA)if(z.cd<=0)tr(z.x,z.y,'Beber',()=>{z.cd=60;P.hp=maxHp();hud();see('zancudo');toast('El zancudo te deja beber');tone(500,.3,'sine',.15,900)},30);
  tr(N.x,N.y,'Subir',board,20);return b}
function act(){if(G.state!=='play'||P.dead)return;const a=findAct();if(a)a[1]()}
function board(){fade(()=>{G.mode='nave';N.v=0;P.atk=0;resize();camX=N.x;camY=N.y;hud()},130)}
function leaveShip(){fade(()=>{G.mode='pie';let ok=false;for(let i=0;i<16&&!ok;i++){const a=N.a+PI/2+(i&1?1:-1)*(i>>1)*.4;P.x=N.x+cos(a)*36;P.y=N.y+sin(a)*30;const b={x:P.x,y:P.y};push(b,1.4,5);ok=hypot(b.x-P.x,b.y-P.y)<1}P.vx=P.vy=0;P.a=PI/2;N.v=0;resize();snap();hud()},130)}
/* ---------- Personajes, estelas y cofres ---------- */
const ORD=[0,1,2,3,4,5,6,7];
function goal(){const a=save.adv;if(!a)return null;if(!a.intro){const n=NPC.find(n=>n.act==='nara');return{x:n.x,y:n.y,t:'Habla con Nara'}}
  if(a.frag===255)return a.end?null:{x:0,y:80,t:'Gira el gran reloj'};const o=who(),pick=(k,f)=>{let b=null,d=1e9;for(const p of POI)if(p.k===k&&f(p.z)){const q=hypot(p.x-o.x,p.y-o.y);if(q<d){d=q;b=p}}return b};
  let p=pick('barco',z=>a.seal>>z&1&&!(a.frag>>z&1));if(p)return{x:p.x,y:p.y,t:'Hunde a '+BOSSES[ZONES[p.z].boss].name};
  if(!a.seal){p=POI.find(p=>p.k==='tumba'&&p.z===0)}else p=pick('tumba',z=>!(a.seal>>z&1));return p&&{x:p.x,y:p.y+40,t:'Tumba de '+ZONES[p.z].name}}
const FA={anciana:['gente','anciana0/2'],guia:['gente','guia0/2'],mercader:['gente','mercader0/2'],iru:['heroe','q0/2']};
function npc(n){const a=save.adv,f=bits(a.frag);
  if(n.act==='tienda'){openSheet('camp',true);return}
  if(n.act==='guia'){talk([['Guía',HINTS[(n.p.z*3+f+floor(G.t/40))%HINTS.length],FA.guia],['Guía','Estás en '+ZONES[n.p.z].name+'. '+(a.seal>>n.p.z&1?(a.frag>>n.p.z&1?'Desde que hundiste ese barco, dormimos tranquilos.':'He oído rugir a '+BOSSES[ZONES[n.p.z].boss].name+'. Repara antes de ir.'):'La tumba está sobre la losa grande, hacia fuera del mapa.'),FA.guia]]);return}
  if(!a.intro){talk([['Nara','Iru, por fin despiertas. El gran reloj sigue roto, y la noche cae grano a grano sobre las ciudades.',FA.anciana],['Nara','Sus ocho piezas viajan en ocho barcos de guerra. Duermen, y solo despiertan con el sello de su tumba.',FA.anciana],['Iru','Entonces buscaré los sellos, despertaré a los barcos… y los hundiré.',FA.iru],['Nara','Toma tu arco y tu velero. La arena se navega; la roca se camina. La primera tumba está al sur.',FA.anciana]],()=>{a.intro=1;persist();toast('Nueva aventura: las ocho piezas');hud()});return}
  talk([['Nara',a.end?'El reloj gira otra vez. El desierto es tuyo, Iru.':f===8?'Las ocho piezas… Ve al reloj y empuja.':f?`Llevas ${f} de 8 piezas. ${HINTS[(f+floor(G.t/40))%HINTS.length]}`:'Ve al sur en velero hasta la losa de la primera tumba. Allí, sigue a pie.',FA.anciana]])}
function chest(p){save.adv.ch.push(p.id);const n=25+floor(hash(p.id,3)*30);drops(p.x,p.y+16,8,1);gain(n);persist();tone(520,.15,'triangle',.15,780);tone(780,.3,'triangle',.12,1040,snd.now?.());toast(`Cofre: +${n} cristales`)}
const TIPS=['Atalaya dispara a donde vas a estar. Cambia de rumbo y fallará.','Los espejos de Solana giran despacio. Navega con ellos, no contra ellos.','El sonido del Carrillón tiene huecos. Busca el silencio entre dos campanadas.','Nácar suelta faroles sobre ti. No te pares y arderán detrás.','Salmira levanta sal en línea recta. Crúzala de lado.','Cornisa embiste recto. Apártate en el último instante.','Las anclas de Marea Muerta vuelven. Mira también a tu espalda.','Las semillas de Loto Viejo te siguen, pero un arpón las rompe.'];
function stele(p){save.adv.st|=1<<p.z;reveal(p.x,p.y,1150);see(BOSSES[ZONES[p.z].boss].name);talk([['Estela de '+ZONES[p.z].name,TIPS[ZONES[p.z].boss]],['Estela de '+ZONES[p.z].name,'El dibujo de la piedra completa tu mapa de la zona.']],()=>{gain(20);persist()})}
function clock(){const a=save.adv,f=bits(a.frag);if(f<8||a.end){talk([['El gran reloj',a.end?'La arena vuelve a subir, grano a grano.':`Faltan ${8-f} piezas. El vidrio vibra cuando te acercas.`]]);return}
  talk([['Iru','Ocho piezas. Ocho barcos. Y un grano de luz.',FA.iru],['El gran reloj','Iru abre su farol. El primer grano que cayó vuelve a casa.'],['El gran reloj','Empuja. Durante un instante no pasa nada. Luego, muy despacio, el reloj gira.'],['El gran reloj','La noche sube por el vidrio como arena al revés. Amanece sobre las ocho tierras.'],['Fin','Has completado Vidria. El desierto sigue abierto: quedan cofres, estelas y dunas sin nombre.']],()=>{a.end=1;G.day=.02;gain(500);save.story=8;boom(0,-60,40);persist();toast('+500 cristales',4)})}
/* ---------- Tumbas ---------- */
const spikes=[0,1].map(f=>mkc(24,24,g=>{g.fillStyle='#1c1420';g.fillRect(0,0,24,24);g.fillStyle='#4a3c48';g.fillRect(1,1,22,22);for(let i=0;i<9;i++){const x=4+(i%3)*7,y=5+floor(i/3)*7;g.fillStyle='#140d18';g.fillRect(x-1,y-(f?5:0),4,f?7:3);if(f){g.fillStyle='#a8a4b8';g.fillRect(x,y-4,2,5);g.fillStyle='#f0ecf4';g.fillRect(x,y-4,1,4)}}}));
function enterTomb(z){
  const e=POI.find(p=>p.k==='tumba'&&p.z===z),done=save.adv.seal>>z&1,n=bits(save.adv.seal),O=[['guardia','braseros','puas'],['braseros','guardia','puas'],['puas','braseros','guardia'],['guardia','puas','braseros']][z%4],rooms=[...O,...(n>=3?['guardia']:[]),'altar'].map((k,i)=>({k,i,open:done||false,live:false}));
  clearActors();G.boss=null;const T=G.tomb={z,rooms,props:[],sp:[],room:0,px:e.x,py:e.y+70,n};const add=(k,s,x,y,o)=>T.props.push({k,s,x,y,...o});
  for(const R of rooms){const Y=-(R.i+1)*TH,h=(a,b=0)=>hash(z*31+R.i,a,b);
    if(R.k==='guardia'){for(const[x,y]of h(1)>.5?[[70,120],[202,120],[70,195],[202,195]]:[[136,150],[62,185],[210,185]])add('pil',h(x)>.5?'column0':'column2',x,Y+y,{r:12});for(const x of[42,230])add('bras','brasero1',x,Y+76,{r:9,lit:1,light:1,room:-1})}
    if(R.k==='braseros'){const c=3+(n>=4?1:0);for(let i=0;i<c;i++)add('bras','brasero0',lerp(52,220,i/(c-1))+(c===3&&i===1?34:0),Y+(i&1?112:182)+h(i)*20,{r:9,lit:done?1:0,light:1,room:R.i})}
    if(R.k==='puas'){for(let j=0;j<4;j++)for(let i=0;i<9;i++)if(h(i,j)<.8)T.sp.push({x:28+i*24,y:Y+92+j*30,ph:(j%2?i*.22:-i*.22)+j*.9});add('bras','brasero1',42,Y+76,{r:9,lit:1,light:1,room:-1});R.open=true}
    if(R.k==='altar'){add('altar','column2',136,Y+120,{r:14,act:done?null:'sello',light:1});for(const x of[60,212])add('bras','brasero1',x,Y+100,{r:9,lit:1,light:1,room:-1});if(!save.adv.ch.includes(900+z))add('cofre','cofre0',136,Y+186,{r:15,act:'cofre'})}}
  const H=TH*rooms.length+70;T.img=mkc(TW,H,g=>{const im=g.createImageData(TW,H),d=new Uint32Array(im.data.buffer),[a,b]=ZONES[z].c,C=(t,v)=>{const c=[0,1,2].map(i=>lerp(lerp(a[i],[70,54,70][i],.55),b[i],t)*v);return(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0},F=[C(.0,.62),C(.12,.8),C(.3,.88),C(.42,.95),C(.6,1.02)],BL=C(0,.22),oy=TH*rooms.length;
    for(let y=0;y<H;y++)for(let x=0;x<TW;x++){const wy=y-oy,k=floor(-wy/TH),ly=((wy%TH)+TH)%TH,dr=abs(x-TW/2+.5)<21;let c;if(wy>=0)c=dr&&wy<40?F[wy<8?1:0]:BL;else if(ly<56&&!(dr&&k<rooms.length-1)){if(ly<14||x<18||x>=TW-18)c=BL;else{const r=floor((ly-14)/10),bx=(x+(r&1?9:0))%18,by=(ly-14)%10;c=by===0||bx===0?F[0]:by===1?F[3]:F[hash(floor((x+(r&1?9:0))/18),r+k*9)>.7?1:2];if(ly>52)c=F[0]}}
      else if(x<18||x>=TW-18)c=x===17||x===TW-18?F[0]:BL;else{const r=floor(wy/20),bx=(x+(r&1?14:0))%28,by=((wy%20)+20)%20,q=hash(floor((x+(r&1?14:0))/28),r,z);c=by===0||bx===0?F[0]:by===1||bx===1?F[3]:F[q>.75?1:2];if(ly>=56&&ly<62&&!dr)c=F[0];if(hash(x,wy)>.992)c=F[1]}d[y*TW+x]=c}
    g.putImageData(im,0,0)});
  P.x=TW/2;P.y=-26;P.a=-PI/2;P.vx=P.vy=0;P.inv=1;resize();snap();hud();toast('Tumba de '+ZONES[z].name);see('centinela')}
function leaveTomb(){const T=G.tomb;fade(()=>{G.tomb=null;clearActors();P.x=T.px;P.y=T.py;P.a=PI/2;P.vx=P.vy=0;resize();snap();hud();persist()})}
function tombAct(p){const T=G.tomb;if(p.act==='cofre'){p.act=null;p.s='cofre1';save.adv.ch.push(900+T.z);const n=40+T.n*8;gain(n);drops(p.x,p.y+14,6,1);tone(520,.3,'triangle',.15,1040);toast(`Cofre: +${n} cristales`);persist();return}
  p.act=null;save.adv.seal|=1<<T.z;tone(330,.5,'triangle',.2,660);tone(660,.8,'sine',.15,1320);boom(p.x,p.y-20,14);const b=BOSSES[ZONES[T.z].boss];load('boss'+ZONES[T.z].boss).catch(()=>{});talk([['Sello de '+ZONES[T.z].name,'La piedra late en tu mano. Muy lejos, algo enorme responde.'],['Sello de '+ZONES[T.z].name,`${b.name}, ${b.title.toLowerCase()}, ha despertado. Búscalo con tu velero.`]],leaveTomb)}
function updTomb(dt){const T=G.tomb;if(P.y>-4){leaveTomb();return}T.room=clamp(floor(-P.y/TH),0,T.rooms.length-1);const R=T.rooms[T.room],Y=-(T.room+1)*TH;
  if(!R.live&&P.y-Y<TH-26){R.live=true;if(!(save.adv.seal>>T.z&1)){const mk=(k,x,y)=>E.push(foe(k,x,Y+y,T.room));if(R.k==='guardia'){mk('centinela',90,95);mk('centinela',182,95);if(T.n>1)mk('thorn',136,110);if(T.n>4)mk('centinela',136,85)}if(R.k==='braseros')mk(T.n>2?'centinela':'thorn',136,82)}}
  if(R.live&&!R.open){const foes=E.some(e=>e.room===R.i),unlit=T.props.some(p=>p.k==='bras'&&p.room===R.i&&!p.lit);if(!foes&&!unlit){R.open=true;IT.push({k:'h',x:TW/2,y:Y+92,z:20,vx:0,vy:20,vz:60,t:0});tone(130,.8,'sawtooth',.1,60);crash(.4,200,.8);shake=3;if(R.i<T.rooms.length-1)toast('Se abre la puerta')}}
  for(const s of T.sp){s.up=sin(G.t*2.1+s.ph)>.6;if(s.up&&abs(P.x-s.x-12)<13&&P.y>s.y-1&&P.y<s.y+25)hurt(1)}}
/* ---------- Criaturas ---------- */
const HP={thorn:3,ray:2,rock:9,centinela:5,saqueador:12};
function foe(k,x,y,room){const f=1+bits(save.adv?.frag||0)*.14;return{k,x,y,vx:0,vy:0,a:rnd(0,TAU),hp:HP[k]*f,t:0,s:0,w:rnd(.8,1.8),hid:k==='thorn',calm:k==='rock',flash:0,r:{thorn:20,ray:18,rock:26,centinela:15,saqueador:30}[k],room}}
function updFoe(e,dt){const o=who(),dx=o.x-e.x,dy=o.y-e.y,d=hypot(dx,dy)||1,a=atan2(dy,dx),nav=G.mode==='nave'&&!G.tomb;e.t+=dt;e.w-=dt;e.flash=max(0,e.flash-dt);let sp=0;
  if(e.k==='thorn'){if(e.hid){if(d<(nav?150:100)&&e.t>.4){e.hid=false;e.w=.7;e.s=0;puff(e.x,e.y,14,'#e8c48a',70);tone(90,.4,'sawtooth',.14,200);see('thorn')}}
    else if(e.s===2){sp=230;if(d<e.r+(nav?20:4))hurt(1,e.x,e.y);if(e.w<=0){e.s=0;e.w=rnd(1,1.7)}}
    else if(e.s===1){if(e.w<=0){e.s=2;e.w=.28}}else{e.a+=clamp(angd(e.a,a),-3*dt,3*dt);sp=d>34?(nav?95:52):0;if(d<78&&e.w<=0){e.s=1;e.w=.5;e.a=a;tone(300,.2,'square',.06,500)}}}
  if(e.k==='ray'){const tgt=e.s?a:a+PI/2.2;e.a+=clamp(angd(e.a,tgt),-2.4*dt,2.4*dt);sp=e.s?150:72;if(e.w<=0){e.s=e.s?0:1;e.w=e.s?1.1:rnd(1.8,3.2)}if(d<17+(nav?16:0)&&e.s)hurt(1,e.x,e.y);if(d<150)see('ray')}
  if(e.k==='rock'){if(!e.calm){e.a+=clamp(angd(e.a,a),-1.6*dt,1.6*dt);sp=34;if(d<34&&e.w<=0){e.w=1.4;hurt(2,e.x,e.y);shake=4}}else if(d<140)see('rock')}
  if(e.k==='centinela'){e.a+=clamp(angd(e.a,a),-4*dt,4*dt);if(e.s===1){if(e.w<=0){e.s=0;e.w=rnd(1.9,2.9);const n=G.tomb&&G.tomb.n>3?3:1;for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.32;SH.push({x:e.x+cos(q)*12,y:e.y+sin(q)*9,vx:cos(q)*125,vy:sin(q)*125,s:'bala',r:7,t:0,T:3})}tone(500,.18,'square',.07,180)}}else{sp=d>105?36:d<62?-30:0;if(e.w<=0){e.s=1;e.w=.6;tone(700,.3,'sine',.07,1100)}}if(d<16)hurt(1,e.x,e.y)}
  if(e.k==='saqueador'){const ta=d>170?a:a+PI/2*(e.r2??=random()<.5?1:-1);e.a+=clamp(angd(e.a,ta),-1.7*dt,1.7*dt);sp=d>330?170:112;if(e.w<=0&&d<270){e.w=rnd(1.7,2.5);const l=d/190,q=atan2(dy+(o.vy||0)*l*.7,dx+(o.vx||0)*l*.7);SH.push({x:e.x,y:e.y,vx:cos(q)*190,vy:sin(q)*190,s:'bala',r:9,t:0,T:1.9});tone(200,.2,'square',.09,80);puff(e.x,e.y,5,'#ddd0c0',40,12)}see('saqueador')}
  e.vx=cos(e.a)*sp;e.vy=sin(e.a)*sp;if(e.k==='centinela'&&!e.s){const q=(e.r2??=random()<.5?1:-1)*24;e.vx-=sin(a)*q;e.vy+=cos(a)*q;if(random()<dt*.5)e.r2*=-1}e.x+=e.vx*dt;e.y+=e.vy*dt;e.mv=sp;
  if(G.tomb){const k=e.room,Y=-(k+1)*TH;tombFit(e,8);e.y=clamp(e.y,Y+72,Y+TH-14)}else if(e.k!=='ray'&&!e.hid)push(e,1.4,8);
  if(!G.tomb&&d>620)e.gone=true;
  if(nav&&N.boost>0&&!e.hid&&d<e.r+20&&!(e.ram>G.t)){e.ram=G.t+.6;hitFoe(e,6*dmg(),N.a)}}
function hitFoe(e,n,a){e.hp-=n;e.flash=.12;if(e.calm){e.calm=false;e.w=.6}if(e.k==='thorn'&&e.s===0){e.x+=cos(a)*6;e.y+=sin(a)*5}tone(190,.08,'square',.09,90);puff(e.x,e.y,4,'#ffe0a0',50,12);if(e.hp<=0){e.gone=true;boom(e.x,e.y,12);drops(e.x,e.y,{thorn:4,ray:3,rock:14,centinela:5,saqueador:12}[e.k],e.k==='saqueador'?1:.22);if(e.k==='saqueador')toast('Saqueador hundido')}}
/* ---------- Barcos de guerra ---------- */
function updBoss(dt){const a=save.adv,z=G.zone;let B=G.boss;
  if(!B){const[p,d]=near(who().x,who().y,'barco');if(!p||d>900)return;const i=ZONES[p.z].boss;if(d<900)load('boss'+i).catch(()=>{});if(a.frag>>p.z&1||!IM['boss'+i])return;
    B=G.boss={i,z:p.z,x:p.x,y:p.y,hx:p.x,hy:p.y,a:hash(p.z,9)*TAU,on:false,vx:0,vy:0,r:52};B.max=B.hp=85+bits(a.frag)*19;return}
  const o=who(),D=BOSSES[B.i],dx=o.x-B.x,dy=o.y-B.y,d=hypot(dx,dy)||1,an=atan2(dy,dx);
  if(!B.on){if(hypot(o.x-B.hx,o.y-B.hy)>980){G.boss=null;return}
    if(d<270){if(!(a.seal>>B.z&1)){if(!B.said){B.said=1;toast(`${D.name} duerme. Falta su sello.`,3.5)}}else if(G.mode!=='nave'){if(!B.said||G.t-B.said>8){B.said=G.t;toast('Demasiado grande: vuelve en velero',3)}}
      else{B.on=true;B.t=0;B.w=2.2;B.n=0;E=E.filter(e=>false);see(D.name);$('bossN').textContent=D.name;const t=$('intro');$('introN').textContent=D.name;$('introT').textContent=D.title;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2100);tone(D.f,1.6,'sawtooth',.2,D.f*.7);crash(.5,180,1.4);shake=6;hud()}}
    if(!B.on&&d<74){const k=74/d;o.x=B.x+dx*k;o.y=B.y+dy*k}return}
  if(hypot(o.x-B.hx,o.y-B.hy)>1150){toast(D.name+' vuelve a dormir');G.boss=null;SH=SH.filter(s=>s.o);Z=[];WV=[];hud();return}
  if(B.dying){B.dying-=dt;if(random()<dt*9)boom(B.x+rnd(-60,60),B.y+rnd(-40,30),10);B.x+=B.vx*dt*.2;if(B.dying<=0){boom(B.x,B.y,46);boom(B.x+30,B.y-10,30);IT.push({k:'e',x:B.x,y:B.y,z:10,vx:0,vy:0,vz:120,t:0,z8:B.z});drops(B.x,B.y,26,1);drop('boss'+B.i);G.boss=null;hud()}return}
  B.t+=dt;B.w-=dt;const rage=B.hp<B.max*.5;let sp=D.v*(rage?1.25:1),ta=d>230?an:d<120?an+PI:an+PI/2*(B.dir??=random()<.5?1:-1);
  if(B.ch>0){B.ch-=dt;sp=350;ta=B.a;if(random()<.5)puff(B.x,B.y,2,'#e8c48a',50)}else if(B.aim>0){B.aim-=dt;sp=8;if(B.aim>.3)B.a=an;ta=B.a;if(B.aim<=0){B.ch=1;crash(.5,150,.9)}}
  B.a+=clamp(angd(B.a,ta),-1.3*dt,1.3*dt);B.sp=lerp(B.sp||0,sp,min(1,dt*3));B.vx=cos(B.a)*B.sp;B.vy=sin(B.a)*B.sp;B.x+=B.vx*dt;B.y+=B.vy*dt;
  const hd=hypot(B.x-B.hx,B.y-B.hy);if(hd>520){B.x=B.hx+(B.x-B.hx)/hd*520;B.y=B.hy+(B.y-B.hy)/hd*520;B.dir*=-1}
  if(d<62){hurt(B.ch>0?2:1);if(N.boost>0&&!(B.ram>G.t)){B.ram=G.t+1.5;hitBoss(12*dmg());shake=6}const k=64/d;o.x=B.x+dx*k;o.y=B.y+dy*k}
  if(B.w<=0&&!(B.ch>0)&&!(B.aim>0)){B.n++;fire(B,D.shot,an,d,o,rage)}}
function hitBoss(n){const B=G.boss;if(!B||!B.on||B.dying)return;B.hp-=n;B.flash=.1;tone(150,.08,'square',.1,70);$('bossB').style.transform=`scaleX(${max(0,B.hp/B.max)})`;if(B.hp<=0){B.dying=2.2;B.vx=cos(B.a)*60;SH=SH.filter(s=>s.o);Z=[];WV=[];toast(BOSSES[B.i].name+' se hunde',3);tone(110,2,'sawtooth',.2,30)}}
const drop1=(x,y,r,T,s,up)=>Z.push({x,y,r,t:0,T,s,up});
function fire(B,k,an,d,o,rage){const vx=o.vx||0,vy=o.vy||0;
  if(k==='shell'){B.w=rage?1.7:2.3;for(let i=0;i<(rage?5:3);i++)drop1(o.x+vx*1.1+(i?rnd(-75,75):0),o.y+vy*1.1+(i?rnd(-60,60):0),30,1.15+i*.12,'shell');tone(90,.4,'square',.14,40);puff(B.x,B.y-30,10,'#ddd0c0',50,30)}
  if(k==='flare'){B.w=rage?1.15:1.6;const n=rage?9:7,b=B.t*.8;for(let i=0;i<n;i++){const a=b+i*TAU/n;SH.push({x:B.x+cos(a)*40,y:B.y+sin(a)*26,vx:cos(a)*115,vy:sin(a)*115,s:'flare',f:2,r:11,t:0,T:3.4})}tone(900,.25,'sine',.08,500)}
  if(k==='wave'){B.w=rage?1.8:2.6;WV.push({x:B.x,y:B.y,r:40,g:an+rnd(-1.1,1.1),n:3,w:rage?.42:.52});tone(196,1.4,'sine',.22,194);tone(392,1,'triangle',.08,390)}
  if(k==='spark'){B.w=rage?.55:.8;const l=rnd(.3,1.1);drop1(o.x+vx*l+rnd(-30,30),o.y+vy*l+rnd(-30,30),27,1.05,'spark');if(B.n%5===0)for(let i=0;i<6;i++){const a=i*TAU/6;drop1(o.x+cos(a)*90,o.y+sin(a)*70,25,1.5,'spark')}tone(1200,.12,'sine',.04,800)}
  if(k==='prism'){B.w=rage?1.5:2.1;for(const q of rage?[-.32,0,.32]:[0])for(let i=1;i<8;i++)drop1(B.x+cos(an+q)*(38+i*40),B.y+sin(an+q)*(30+i*40),21,.55+i*.13,'prism',1);tone(1400,.4,'triangle',.06,600)}
  if(k==='ram'){if(B.n%2){B.aim=rage?.75:1;B.w=2.3;tone(70,.9,'sawtooth',.18,150)}else{B.w=1.4;for(const q of[-.35,0,.35])SH.push({x:B.x,y:B.y,vx:cos(an+q)*150,vy:sin(an+q)*150,s:'ram',f:2,r:13,t:0,T:2.6})}}
  if(k==='anchor'){B.w=rage?1.5:2.1;for(const q of rage?[-.5,0,.5]:[-.25,.25])SH.push({x:B.x,y:B.y,vx:cos(an+q)*245,vy:sin(an+q)*245,s:'anchor',f:2,r:15,t:0,T:3,back:1});crash(.2,1500,.3)}
  if(k==='seed'){B.w=rage?1.3:1.9;for(let i=0;i<(rage?4:3);i++){const a=an+(i-1)*.9;SH.push({x:B.x+cos(a)*30,y:B.y+sin(a)*24,vx:cos(a)*95,vy:sin(a)*95,s:'seed',f:2,r:11,t:0,T:5,home:1,hp:1})}tone(240,.3,'triangle',.1,480)}}
/* ---------- Bucle de juego ---------- */
function reveal(x,y,r){const n=Math.ceil(r/FC),i=floor(x/FC+FOG/2),j=floor(y/FC+FOG/2);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<FOG&&v<FOG&&hypot(a,b)*FC<=r)fog[v*FOG+u]=1}}
let slowT=0,actT=0,saveT=0;
function update(dt){
  G.t+=dt;const nav=G.mode==='nave'&&!G.tomb;let ix=In.x+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),iy=In.y+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const m=hypot(ix,iy);if(m>1){ix/=m;iy/=m}if(P.dead){ix=iy=0;In.atk=false}const mag=min(1,m);P.ix=ix;P.iy=iy;
  if(nav){const s=ship();N.hit=max(0,N.hit-dt);N.boost=max(0,N.boost-dt);N.bcd=max(0,N.bcd-dt);if(mag>.12){N.a+=clamp(angd(N.a,atan2(iy,ix)),-3.3*dt,3.3*dt)}const vt=N.boost>0?330*s.speed:mag>.12?158*s.speed*mag:0;N.v+=(vt-N.v)*min(1,dt*(vt>N.v?2.4:1.5));if(N.v<2)N.v=0;N.vx=cos(N.a)*N.v;N.vy=sin(N.a)*N.v;
    const ox=N.x,oy=N.y;N.x+=N.vx*dt;N.y+=N.vy*dt;const R=18,bl=(x,y)=>rock(x+cos(N.a)*R,y+sin(N.a)*R*.7)>0||rock(x,y)>0;
    if(bl(N.x,N.y)&&!bl(ox,oy)){if(!bl(N.x,oy))N.y=oy;else if(!bl(ox,N.y))N.x=ox;else{N.x=ox;N.y=oy}N.v*=1-min(1,dt*7);if(G.t>G.shipHint){G.shipHint=G.t+14;toast('Roca: baja y sigue a pie')}}
    else if(bl(ox,oy)){const g=30,e=9,gx=rock(ox+e,oy)-rock(ox-e,oy),gy=rock(ox,oy+e)-rock(ox,oy-e),l=hypot(gx,gy)||1;N.x=ox-gx/l*g*dt+N.vx*dt*.5;N.y=oy-gy/l*g*dt+N.vy*dt*.5}
    const h=push(N,1.35,0,true);if(h&&N.v>105&&N.hit<=0&&N.boost<=0){N.v*=.35;N.hull-=5;N.hit=.6;shake=3;crash(.3,400,.25);if(N.hull<=0){N.hull=0;die('Tu velero se ha hecho astillas')}hud()}
    if(N.v>30){const l=TR[TR.length-1];if(!l||hypot(l.x-N.x,l.y-N.y)>9){TR.push({x:N.x,y:N.y,a:N.a,t:G.t,n:1});if(random()<N.v/260)puff(N.x-cos(N.a)*26,N.y-sin(N.a)*18,1,'#f3dcae',26)}}P.x=N.x;P.y=N.y}
  else{P.inv=max(0,P.inv-dt);P.dcd=max(0,P.dcd-dt);const sp=78*(P.atk>0?.45:1);if(P.dash>0){P.dash-=dt;P.vx=cos(P.a)*250;P.vy=sin(P.a)*210}else{const f=min(1,dt*13);P.vx+=(ix*sp-P.vx)*f;P.vy+=(iy*sp*.88-P.vy)*f;if(mag>.15&&P.atk<=0)P.a=atan2(iy,ix)}
    P.x+=P.vx*dt;P.y+=P.vy*dt;P.mv=hypot(P.vx,P.vy);P.step+=P.mv*dt/46;if(G.tomb)tombFit(P);else{push(P,1.4,5);if(P.mv>25){const l=TR[TR.length-1];if((!l||hypot(l.x-P.x,l.y-P.y)>9)&&rock(P.x,P.y)<0)TR.push({x:P.x,y:P.y,a:P.a,t:G.t,n:0,q:TR.length&1})}}
    if(P.x!==P.x)P.x=0}
  while(TR.length>70||TR[0]&&G.t-TR[0].t>7)TR.shift();
  if(!P.dead)attack(dt);
  const o=who();
  if(!G.tomb){const d=hypot(o.x,o.y);if(d>RW-60){const k=(d-(RW-60))/60;o.x-=o.x/d*k*140*dt*3;o.y-=o.y/d*k*140*dt*3;if(k>.6&&G.t>(G.edge||0)){G.edge=G.t+6;toast('El muro de tormenta no deja pasar')}}
    const z=zoneAt(o.x,o.y);if(z!==G.zone){G.zone=z;if(G.t-(G.zt||-99)>9){G.zt=G.t;const t=$('intro');if(!(G.boss&&G.boss.on)){$('introN').textContent=ZONES[z].name;$('introT').textContent='';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1700)}}}
    G.day=(G.day+dt/480)%1;G.storm+=dt;if(G.storm>150)G.storm=-rnd(20,90);const st=!(G.boss&&G.boss.on)&&G.storm>112&&hypot(o.x,o.y)>1000;G.haze+=((st?1:max(0,(d-RW+420)/420))-G.haze)*dt*.7;if(st&&!G.sw){G.sw=1;toast('Se levanta una tormenta')}if(!st)G.sw=0;
    world(dt,o);updBoss(dt)}
  else{G.haze=0;updTomb(dt);if(!G.tomb)return}
  for(const e of E)updFoe(e,dt);E=E.filter(e=>!e.gone);
  // disparos
  for(const s of SH){s.t+=dt;if(s.back&&s.t>.9&&G.boss){const a=atan2(G.boss.y-s.y,G.boss.x-s.x);s.vx+=cos(a)*430*dt;s.vy+=sin(a)*430*dt;if(s.t>1.5&&hypot(G.boss.x-s.x,G.boss.y-s.y)<40)s.t=99}
    if(s.home){const a=atan2(s.vy,s.vx),b=a+clamp(angd(a,atan2(o.y-s.y,o.x-s.x)),-1.5*dt,1.5*dt);s.vx=cos(b)*100;s.vy=sin(b)*100}
    s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t>s.T){s.gone=1;continue}
    if(s.o){for(const e of E)if(!e.hid&&hypot(e.x-s.x,(e.y-s.y)*1.15)<e.r+s.r*.5){hitFoe(e,s.d,s.a);s.gone=1;break}if(s.gone)continue;
      if(G.boss&&G.boss.on&&hypot(G.boss.x-s.x,(G.boss.y-s.y)*1.25)<56){hitBoss(s.d);puff(s.x,s.y,5,'#ffe0a0',60,14);s.gone=1;continue}
      for(const q of SH)if(q.hp&&!q.gone&&hypot(q.x-s.x,q.y-s.y)<20){q.gone=s.gone=1;puff(q.x,q.y,8,'#e2808e',60,14);break}
      if(G.tomb)for(const p of G.tomb.props)if(p.r&&!(p.k==='bras'&&p.lit)&&hypot(p.x-s.x,p.y-s.y)<p.r+5){if(p.k==='bras'&&!p.lit){p.lit=1;p.s='brasero1';puff(p.x,p.y,10,'#ffb14a',50,20);tone(300,.4,'triangle',.14,700)}s.gone=1}
      if(!G.tomb)for(const p of props(floor(s.x/CS),floor(s.y/CS)))if(p.brk&&alive(p)&&hypot(p.x-s.x,p.y-s.y)<p.r+12){s.gone=1;p.dmg=(p.dmg||0)+1;puff(p.x,p.y,5,p.brk>1?'#ffbf3c':'#a9683a',55,12);tone(p.brk>1?900:200,.1,'triangle',.12,p.brk>1?1300:90);if(p.dmg>=p.brk){broken.set(p.x+','+p.y,1);p.dmg=0;drops(p.x,p.y,p.brk>1?8:3,.15);crash(.3,700,.3)}}}
    else if(hypot(o.x-s.x,(o.y-s.y)*1.15)<s.r+(nav?17:6)){if(nav||P.inv<=0&&P.dash<=0){hurt(1,s.x,s.y);s.gone=1}}
    if(G.tomb&&!s.gone){const k=floor(-s.y/TH),ly=s.y+(k+1)*TH;if(s.x<20||s.x>TW-20||ly<48&&!(abs(s.x-TW/2)<18)||s.y>0)s.gone=1}}
  SH=SH.filter(s=>!s.gone);
  for(const z of Z){z.t+=dt;if(z.t>=z.T&&!z.hit){z.hit=1;if(hypot(o.x-z.x,(o.y-z.y)*1.5)<z.r+(nav?9:2))hurt(1,z.x,z.y);if(!z.up)boom(z.x,z.y,9);else{puff(z.x,z.y,5,'#f4f2ff',60);tone(1100,.08,'triangle',.05,700)}}}Z=Z.filter(z=>z.t<z.T+(z.up?.45:0));
  for(const w of WV){w.r+=118*dt;const d=hypot(o.x-w.x,(o.y-w.y)/.7);if(abs(d-w.r)<9){const a=atan2((o.y-w.y)/.7,o.x-w.x);let free=false;for(let i=0;i<w.n;i++)if(abs(angd(a,w.g+i*TAU/w.n))<w.w)free=true;if(!free)hurt(1)}}WV=WV.filter(w=>w.r<460);
  // objetos
  const mag2=(16+up('iman')*18)+(nav?22:0);for(const i of IT){i.t+=dt;i.vz-=260*dt;i.z+=i.vz*dt;if(i.z<0){i.z=0;i.vz*=-.45;i.vx*=.6;i.vy*=.6}i.x+=i.vx*dt;i.y+=i.vy*dt;const d=hypot(o.x-i.x,o.y-i.y);if(i.t>.35&&d<mag2+(i.k==='e'?20:14)+min(40,i.t*3)){const v=min(1,dt*9);i.x+=(o.x-i.x)*v;i.y+=(o.y-i.y)*v;if(d<14+(nav?12:0)){i.gone=1;if(i.k==='c'){gain(1);tone(880+random()*200,.07,'triangle',.07,1300)}if(i.k==='h'){P.hp=min(maxHp(),P.hp+1);N.hull=min(maxHull(),N.hull+18);tone(500,.25,'sine',.14,900);hud()}if(i.k==='e')fragment(i.z8)}}if(i.k!=='e'&&i.t>25)i.gone=1}IT=IT.filter(i=>!i.gone);
  if(up('cria')&&!P.dead){const a=G.t*1.3,tx=o.x+cos(a)*34,ty=o.y+sin(a)*22-6;const px=Pet.x,py=Pet.y,f=min(1,dt*3.2);if(hypot(tx-px,ty-py)>400){Pet.x=tx;Pet.y=ty}Pet.x+=(tx-Pet.x)*f;Pet.y+=(ty-Pet.y)*f;if(hypot(Pet.x-px,Pet.y-py)>.05)Pet.a=atan2(Pet.y-py,Pet.x-px);Pet.cd-=dt;if(Pet.cd<=0){Pet.cd=.3;let t=null,d=170;for(const e of E)if(!e.hid&&!e.calm){const q=hypot(e.x-Pet.x,e.y-Pet.y);if(q<d){d=q;t=e}}if(!t&&G.boss?.on&&hypot(G.boss.x-Pet.x,G.boss.y-Pet.y)<240)t=G.boss;if(t){Pet.cd=[0,2.4,1.7,1.1][up('cria')];const q=atan2(t.y-Pet.y,t.x-Pet.x);SH.push({o:1,x:Pet.x,y:Pet.y,vx:cos(q)*260,vy:sin(q)*260,a:q,s:'runa',d:1,r:8,t:0,T:.9})}}}
  for(const q of Q){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z=max(0,q.z+q.vz*dt);q.vz-=150*dt}Q=Q.filter(q=>q.t<q.T);
  shake=max(0,shake-dt*11);
  actT-=dt;if(actT<=0){actT=.12;G.act=findAct();$('bB').hidden=!G.act;if(G.act&&$('bBt').textContent!==G.act[0])$('bBt').textContent=G.act[0];const c=nav?1-N.bcd/(6.25-up('farol')*.7):1-P.dcd/.75;$('bC').style.setProperty('--c',clamp(c,0,1)*100+'%');goalText()}
  saveT+=dt;if(saveT>12){saveT=0;if(!P.dead&&!(G.boss&&G.boss.on))persist()}}
function fragment(z){const a=save.adv;a.frag|=1<<z;const n=bits(a.frag);save.story=max(save.story,n);gain(40);G.boss=null;P.hp=maxHp();N.hull=maxHull();tone(440,.6,'triangle',.2,880);tone(660,1,'sine',.15,1320);const m=MOUNTS.findIndex(m=>m.need===n&&n);const l=[['Pieza del reloj '+n+' de 8','Una rueda dentada, todavía tibia. Al tocarla, vuelve un recuerdo.'],[STORY[n-1][0],STORY[n-1][1]]];if(m>0){a.ship=m;N.hull=maxHull();see(MOUNTS[m].id);l.push(['Nuevo barco',`${MOUNTS[m].name}: ${MOUNTS[m].say.toLowerCase()}. Ya es tuyo; puedes cambiarlo en cualquier campamento.`])}if(n===8)l.push(['Iru','Son todas. Hora de volver al reloj.',FA.iru]);talk(l,()=>{persist();hud()})}
function world(dt,o){
  reveal(o.x,o.y,420);const[c,d]=near(o.x,o.y,'camp');
  if(d<190){if(G.camp!==c.id){G.camp=c.id;const a=save.adv,first=!a.camps.includes(c.id);if(first)a.camps.push(c.id);if(P.hp<maxHp()||N.hull<maxHull()||first)toast(c.name+(first?': nuevo punto de viaje':': descansas y reparas'));P.hp=maxHp();N.hull=maxHull();persist();hud()}}else if(d>260)G.camp=null;
  for(const z of ZA){const f=.011*dt*(1-z.i*.15);z.a+=f;const x=cos(z.a)*z.r,y=sin(z.a)*z.r*.95;z.d=x>=z.x?0:1;z.x=x;z.y=y;z.cd-=dt}
  if(G.boss&&G.boss.on||d<430)return;const nav=G.mode==='nave';
  G.spawn-=dt;if(G.spawn<=0){G.spawn=nav?rnd(3,6):rnd(4,8);const n=E.filter(e=>!e.calm).length;if(n<(nav?3:3)){const a=nav?N.a+rnd(-.7,.7):rnd(0,TAU),r=nav?330:hypot(VW,VH)*.36+60,x=o.x+cos(a)*r,y=o.y+sin(a)*r;if(hypot(x,y)<RW-100&&near(x,y,'camp')[1]>400){const h=random();if(h<.12)E.push(foe('rock',x,y));else if(h<.62||G.zone===7&&h<.8){if(nav||rock(x,y)<0)E.push(foe('thorn',nav?x:o.x+cos(a)*150,nav?y:o.y+sin(a)*150))}else E.push(foe('ray',x,y))}}}
  if(nav){G.raid-=dt;if(G.raid<=0){G.raid=rnd(28,50);if(save.adv.intro&&hypot(o.x,o.y)>1300&&!E.some(e=>e.k==='saqueador')){const a=N.a+rnd(-1,1);E.push(foe('saqueador',o.x+cos(a)*430,o.y+sin(a)*430));toast('¡Saqueador a la vista!')}}}}
/* ---------- Dibujo ---------- */
const spr=(g,n,x,y)=>{const f=ATLAS[g][n],i=IM[g];if(f&&i)ctx.drawImage(i,f[0],f[1],f[2],f[3],round(x)-f[4]-cx,round(y)-f[5]-cy,f[2],f[3])};
const D8=a=>round(a/(PI/4))+16&7,D16=a=>round(atan2(sin(a)/.5736,cos(a))/(PI/8))+32&15,light=(x,y,r,k=1)=>{if(lights.length<40)lights.push(x,y,r,k)};
const KEY=[[0,250,214,214],[.06,255,250,240],[.5,255,255,255],[.6,255,226,196],[.68,236,160,140],[.75,104,96,160],[.8,72,82,146],[.93,72,82,146],[1,250,214,214]];
function ambient(){let c=[255,255,255];if(G.tomb)return[92,76,112];const t=G.day;for(let i=1;i<KEY.length;i++)if(t<=KEY[i][0]){const A=KEY[i-1],B=KEY[i],f=(t-A[0])/(B[0]-A[0]);c=[1,2,3].map(j=>lerp(A[j],B[j],f));break}G.nz=lerp(G.nz||0,G.zone===6?1:0,.03);if(G.nz>.02)c=c.map((v,i)=>min(v,lerp(255,[96,108,172][i],G.nz)));return c}
let list=[];const put=(y,f)=>list.push(y,f);
function draw(dt){
  const o=who(),nav=G.mode==='nave'&&!G.tomb,la=nav?.62:.25;let tx=o.x+(nav?N.vx||0:P.vx)*la,ty=o.y+(nav?N.vy||0:P.vy)*la;if(G.boss&&G.boss.on){tx=lerp(tx,G.boss.x,.28);ty=lerp(ty,G.boss.y,.28)}if(G.state==='menu'){tx=30+sin(G.t*.12)*46;ty=600+(VH-560)*.1}if(G.tomb)tx=TW/2;
  const f=1-Math.exp(-dt*(nav?3:6));camX+=(tx-camX)*f;camY+=(ty-camY)*f;cx=round(camX-VW/2+(shake?rnd(-shake,shake)*.6:0));cy=round(camY-VH*.47+(shake?rnd(-shake,shake)*.6:0));
  lights.length=0;list.length=0;ctx.globalAlpha=1;
  if(G.tomb)drawTomb();else{
    const x0=floor(cx/TS),x1=floor((cx+VW)/TS),y0=floor(cy/TS),y1=floor((cy+VH)/TS);let bud=G.fresh?99:2;G.fresh=0;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){let c=tile(i,j,false);if(!c&&bud>0){c=tile(i,j,true);bud--}if(c)ctx.drawImage(c,i*TS-cx,j*TS-cy);else{ctx.fillStyle=baseColor[zoneAt(i*TS+64,j*TS+64)];ctx.fillRect(i*TS-cx,j*TS-cy,TS,TS)}}
    if(bud===2){const vx=nav?N.vx:P.vx,vy=nav?N.vy:P.vy;out:for(let j=y0-1;j<=y1+1;j++)for(let i=x0-1;i<=x1+1;i++){if(vx<-5&&i>x1||vx>5&&i<x0||vy<-5&&j>y1||vy>5&&j<y0)continue;if(!tile(i,j,false)){tile(i,j,'poco');break out}}}
    ctx.fillStyle='rgba(52,24,44,.26)';for(const t of TR){const k=(G.t-t.t)/7;if(k>.75&&(round(t.x)&1))continue;if(t.n){const c=cos(t.a+PI/2)*15,s=sin(t.a+PI/2)*9;for(const q of[-1,1])ctx.fillRect(round(t.x+c*q)-cx-2,round(t.y+s*q)-cy-1,5,2)}else ctx.fillRect(round(t.x+cos(t.a+PI/2)*(t.q?3:-3))-cx,round(t.y+sin(t.a+PI/2)*(t.q?2:-2))-cy,3,2)}
    const i0=floor((cx-170)/CS),i1=floor((cx+VW+170)/CS),j0=floor((cy-60)/CS),j1=floor((cy+VH+300)/CS);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const p of props(i,j)){if(!alive(p))continue;let n=p.s;if(p.b==='palm')n+=[0,1,2,1][floor(G.t*2.2+p.ph)&3];else if(p.b==='hoguera'||p.b==='bandera')n+=floor(G.t*7+p.ph)%3;else if(p.cofre)n+=save.adv&&save.adv.ch.includes(p.id)?1:0;
      const F=ATLAS.cosas[n];if(!F)continue;const X=p.x-F[4]-cx,Y=p.y-F[5]-cy;if(X>VW||Y>VH||X+F[2]<0||Y+F[3]<0)continue;if(p.light)light(p.x,p.y-20,p.b==='spire'?60:p.b==='hoguera'?130+sin(G.t*9)*6:74,p.light);
      const big=F[5]>60&&p.y>o.y&&o.x>p.x-F[4]+4&&o.x<p.x+F[4]-4&&o.y-20>p.y-F[5]&&G.state!=='menu';put(p.y,()=>{if(big)ctx.globalAlpha=.5;spr('cosas',n,p.x,p.y);ctx.globalAlpha=1})}
    for(const n of NPC){if(abs(n.x-camX)>VW||abs(n.y-camY)>VH)continue;const a=atan2(P.y-n.y,P.x-n.x),d=clamp(round((a<-PI/2?PI:max(0,a))/(PI/4)),0,4);put(n.y,()=>{spr('gente',n.g+(floor(G.t*1.6+n.x)&1)+'/'+d,n.x,n.y);if(n.act==='nara'&&save.adv&&!save.adv.intro)mark(n.x,n.y-56)})}
    for(const z of ZA)if(abs(z.x-camX)<VW&&abs(z.y-camY)<VH+150)put(z.y,()=>spr('criaturas','zancudo'+(floor(G.t*2.4)&7)+'/'+z.d,z.x,z.y));
    const B=G.boss;if(B&&IM['boss'+B.i]){if(B.aim>0){ctx.fillStyle='rgba(208,60,40,.5)';for(let i=2;i<22;i++)if((i+floor(G.t*12))%3)ctx.fillRect(round(B.x+cos(B.a)*i*18)-cx-3,round(B.y+sin(B.a)*i*18)-cy-2,7,4)}put(B.y+18,()=>{ctx.globalAlpha=B.dying&&floor(G.t*16)&1?.5:1;const y=B.on?sin(G.t*5)*(BOSSES[B.i].name==='Nácar'?4:1):0;spr('boss'+B.i,'b/'+D16(B.a),B.x,B.y+y);ctx.globalAlpha=1;if(!B.on)zz(B.x,B.y-90)});if(B.on)light(B.x,B.y-20,150,.8)}
    if(G.state!=='menu'||1){const id=ship().id,go=N.v>12||nav;put(N.y+4,()=>{if(nav&&N.hit>0&&floor(G.t*22)&1)ctx.globalAlpha=.45;spr('naves',id+(nav?(N.v>30?floor(G.t*5)&1:0):2)+'/'+D16(N.a),N.x,N.y);ctx.globalAlpha=1});if(nav)light(N.x,N.y-16,120)}}
  for(const z of Z){const k=min(1,z.t/z.T),X=round(z.x)-cx,Y=round(z.y)-cy;if(z.t<z.T){ell(X,Y,z.r,z.r*.62,'rgba(196,48,36,.85)',10);ctx.fillStyle='rgba(196,48,36,.22)';const w=z.r*k;for(let y=-floor(w*.62);y<w*.62;y+=2)ctx.fillRect(X-round(Math.sqrt(max(0,1-(y/(w*.62))**2))*w),Y+y,round(Math.sqrt(max(0,1-(y/(w*.62))**2))*w)*2,1)}if(z.up){if(z.t>=z.T)put(z.y,()=>spr('cosas','prism',z.x,z.y))}else if(z.t<z.T)put(z.y+400,()=>spr('cosas',z.s+(floor(G.t*8)&1),z.x,z.y-(1-k)*(1-k)*0-(1-k)*230))}
  for(const w of WV)for(let i=0;i<72;i++){const a=i*TAU/72;let free=false;for(let q=0;q<w.n;q++)if(abs(angd(a,w.g+q*TAU/w.n))<w.w)free=true;if(free)continue;const X=round(w.x+cos(a)*w.r)-cx,Y=round(w.y+sin(a)*w.r*.7)-cy;ctx.fillStyle='#2a1c24';ctx.fillRect(X-4,Y-3,9,6);ctx.fillStyle=i&1?'#ffd9a0':'#f0a860';ctx.fillRect(X-3,Y-2,7,4)}
  for(const e of E)put(e.y,()=>drawFoe(e));
  if(!nav)put(P.y,drawHero);
  if(up('cria')&&G.state!=='menu')put(o.y+60,()=>spr('criaturas','cria'+(floor(G.t*6)&1)+'/'+D8(Pet.a),Pet.x,Pet.y));
  for(const i of IT)put(i.y,()=>{const n=i.k==='c'?'shard'+(floor(G.t*8+i.x)&3):i.k==='h'?'heart':'engranaje';if(i.k==='c'&&i.t>22&&floor(G.t*10)&1)return;spr('cosas',n,i.x,i.y-i.z);if(i.k==='e')light(i.x,i.y,90)});
  for(const s of SH)put(s.y+6,()=>{spr('cosas',s.s==='flecha'||s.s==='arpon'?s.s+'/'+D16(s.a):s.f?s.s+(floor(G.t*9)&1):s.s,s.x,s.y);if(!s.o)light(s.x,s.y-18,38,.8)});
  const n=list.length/2,ord=Array.from({length:n},(_,i)=>i).sort((a,b)=>list[a*2]-list[b*2]);for(const i of ord)list[i*2+1]();
  for(const q of Q){ctx.fillStyle=q.c;const s=q.t>q.T*.7?1:q.s;ctx.fillRect(round(q.x)-cx,round(q.y-q.z)-cy,s,s)}
  if(!nav&&G.state!=='menu')light(P.x,P.y-14,G.tomb?104:92);
  // luz ambiente
  const a=ambient();if(a[0]+a[1]+a[2]<750){const k=(a[0]+a[1]+a[2])/765;lx.globalCompositeOperation='source-over';lx.fillStyle=`rgb(${a.map(round)})`;lx.fillRect(0,0,lc.width,lc.height);if(k<.8){lx.globalCompositeOperation='lighter';for(let i=0;i<lights.length;i+=4){const r=lights[i+2]/4;lx.globalAlpha=min(1,lights[i+3]*(1-k)*1.35);lx.drawImage(glow,(lights[i]-cx)/4-r,(lights[i+1]-cy)/4-r,r*2,r*2)}lx.globalAlpha=1}
    ctx.globalCompositeOperation='multiply';ctx.imageSmoothingEnabled=true;ctx.drawImage(lc,0,0,lc.width*4,lc.height*4);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='source-over'}
  // tormenta
  if(G.haze>.03){const h=G.haze*(1-up('lente')*.25),c=ZONES[G.zone].c;ctx.globalAlpha=h*.42;ctx.fillStyle=`rgb(${c[1]})`;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=h*.75;for(let i=0;i<70*G.haze;i++){const s=1.5+hash(i,1)*2,x=((hash(i,2)*VW*2+G.t*190*s-cx)%(VW+80)+VW+80)%(VW+80)-60,y=((hash(i,3)*VH+G.t*34*s-cy)%VH+VH)%VH;ctx.fillStyle=i&1?`rgb(${c[2]})`:`rgb(${c[0]})`;ctx.fillRect(round(x),round(y),round(10+s*9),1)}ctx.globalAlpha=1}
  else if(!G.tomb)for(let i=0;i<10;i++){const x=((hash(i,2)*VW*2+G.t*46*(1+hash(i,4))-cx)%(VW+20)+VW+20)%(VW+20)-10,y=((hash(i,3)*VH+G.t*9-cy)%VH+VH)%VH;ctx.fillStyle='rgba(255,240,200,.45)';ctx.fillRect(round(x),round(y+sin(G.t+i)*5),2,1)}
  if(G.state==='play'){const g=G.goal;if(g&&!G.tomb&&!(G.boss&&G.boss.on)){const dx=g.x-o.x,dy=g.y-o.y,d=hypot(dx,dy);if(d>120){const a=atan2(dy,dx),R=VW*.39,X=o.x-cx+cos(a)*R,Y=o.y-14-cy+sin(a)*R;arrow(X,Y,a)}else if(d>30)mark(g.x,g.y-70)}}}
const ell=(X,Y,a,b,c,n)=>{ctx.fillStyle=c;for(let i=0;i<n*4;i++){const t=i*TAU/(n*4)+G.t;ctx.fillRect(round(X+cos(t)*a)-1,round(Y+sin(t)*b),3,2)}};
const arrow=(X,Y,a)=>{for(const[c,s]of[['#1c1218',11],['#ffcf70',8]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(round(X+cos(a)*s),round(Y+sin(a)*s));ctx.lineTo(round(X+cos(a+2.4)*s),round(Y+sin(a+2.4)*s));ctx.lineTo(round(X-cos(a)*s*.25),round(Y-sin(a)*s*.25));ctx.lineTo(round(X+cos(a-2.4)*s),round(Y+sin(a-2.4)*s));ctx.fill()}};
const mark=(x,y)=>{const X=round(x)-cx,Y=round(y+sin(G.t*4)*2)-cy;ctx.fillStyle='#1c1218';ctx.fillRect(X-2,Y-1,6,14);ctx.fillStyle='#ffcf70';ctx.fillRect(X-1,Y,4,7);ctx.fillRect(X-1,Y+9,4,3)};
const zz=(x,y)=>{ctx.fillStyle='#f7e6c0';for(let i=0;i<3;i++){const k=(G.t*.4+i/3)%1,X=round(x+k*16+sin(k*9)*3)-cx,Y=round(y-k*26)-cy,s=2+i;ctx.fillRect(X,Y,s+1,1);ctx.fillRect(X,Y+s,s+1,1);for(let q=1;q<s;q++)ctx.fillRect(X+s-q,Y+q,1,1)}};
function drawHero(){if(P.dead)return spr('heroe','muerto',P.x,P.y);if(P.inv>0&&floor(G.t*20)&1)return;const d='/'+D8(P.a);let n;if(P.dash>0)n='r0';else if(P.atk>0)n='t'+(P.atk>.34?0:P.atk>.24?1:2);else if((P.mv||0)>14)n='c'+(floor(P.step*8)&7);else n='q'+(floor(G.t*1.7)&1);spr('heroe',n+d,P.x,P.y)}
function drawFoe(e){const d='/'+D8(e.a);if(e.hid){ctx.fillStyle='rgba(60,28,44,.34)';const X=round(e.x)-cx,Y=round(e.y)-cy,w=9+(sin(G.t*6)>0?1:0);ctx.fillRect(X-w,Y,w*2,4);ctx.fillRect(X-w+3,Y-2,w*2-6,8);ctx.fillStyle='rgba(255,236,190,.5)';ctx.fillRect(X-w+3,Y-3,w*2-8,1);return}
  if(e.flash>0&&floor(G.t*30)&1)ctx.globalAlpha=.4;let n;if(e.k==='thorn')n=e.s?'thorn4':'thorn'+(floor(e.t*8)&3);else if(e.k==='ray')n='ray'+(floor(e.t*(e.s?9:5))&3);else if(e.k==='rock')n=e.calm?null:'rock'+(floor(e.t*5)&3);else if(e.k==='centinela')n='centinela'+(e.s||floor(e.t*3)&1);
  if(e.k==='saqueador')spr('naves','saqueador/'+D16(e.a),e.x,e.y);else spr('criaturas',n?n+d:'duerme0',e.x,e.y);ctx.globalAlpha=1;
  if(e.k==='rock'&&e.calm)zz(e.x,e.y-50);if(e.k==='centinela')light(e.x,e.y-20,e.s?60:34);if(e.s===1&&e.k!=='ray')mark(e.x,e.y-(e.k==='thorn'?46:62));if(e.k==='saqueador'&&e.hp<HP.saqueador){ctx.fillStyle='#1c1218';ctx.fillRect(round(e.x)-15-cx,round(e.y)-72-cy,30,4);ctx.fillStyle='#d0482e';ctx.fillRect(round(e.x)-14-cx,round(e.y)-71-cy,round(28*clamp(e.hp/(HP.saqueador*(1+bits(save.adv.frag)*.14)),0,1)),2)}}
function drawTomb(){const T=G.tomb;ctx.fillStyle='#0c0810';ctx.fillRect(0,0,VW,VH);ctx.drawImage(T.img,-cx,-TH*T.rooms.length-cy);for(const s of T.sp)ctx.drawImage(spikes[s.up?1:0],s.x-cx,s.y-cy);
  for(const R of T.rooms)if(R.i<T.rooms.length-1){const y=-(R.i+1)*TH+56;put(y,()=>spr('cosas','puerta'+(R.open?1:0),TW/2,y));light(TW/2,y-50,40,.7)}
  for(const p of T.props){if(p.y<cy-90||p.y>cy+VH+90)continue;put(p.y,()=>{spr('cosas',p.s,p.x,p.y);if(p.k==='altar'&&p.act)spr('cosas','orb'+(floor(G.t*5)&3),p.x,p.y-24+sin(G.t*2.4)*3)});if(p.light&&(p.lit||p.act))light(p.x,p.y-20,p.k==='altar'?110:104+sin(G.t*11+p.x)*5)}}
/* ---------- Marcador y objetivo ---------- */
let icons={};
const icon=(g,n)=>{const f=ATLAS[g][n];return mkc(f[2],f[3],x=>x.drawImage(IM[g],f[0],f[1],f[2],f[3],0,0,f[2],f[3])).toDataURL()};
const heartPx=c=>mkc(11,10,g=>{const R=['.kkk.kkk.','kabkkabbk','kaabbbbbk','kabbbbbbk','.kbbbbck.','..kbbck..','...kck...','....k....'];R.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.'){g.fillStyle={k:'#1c1218',a:c[0],b:c[1],c:c[2]}[q];g.fillRect(x+1,y+1,1,1)}}))}).toDataURL();
function hud(){const nav=G.mode==='nave'&&!G.tomb,h=$('hp');$('hull').hidden=!nav;h.hidden=nav;if(nav)$('hullB').style.transform=`scaleX(${clamp(N.hull/maxHull(),0,1)})`;else{while(h.children.length<maxHp())h.append(new Image(33,30));while(h.children.length>maxHp())h.lastChild.remove();[...h.children].forEach((e,i)=>{const s=i<P.hp?icons.h1:icons.h0;if(e.src!==s)e.src=s;e.alt=''});h.setAttribute('aria-label',P.hp+' corazones')}
  $('cry').textContent=save.c;$('bAt').textContent=nav?'Arpón':'Arco';$('bCt').textContent=nav?'Ráfaga':'Rodar';const B=G.boss&&G.boss.on;$('boss').hidden=!B;if(B)$('bossB').style.transform=`scaleX(${max(0,G.boss.hp/G.boss.max)})`;goalText()}
function goalText(){const g=G.goal=goal(),o=who();let t='';if(G.tomb){const R=G.tomb.rooms[G.tomb.room];t=save.adv.seal>>G.tomb.z&1?'Sal por abajo':{guardia:R.open?'Sigue hacia arriba':'Vence a los centinelas',braseros:R.open?'Sigue hacia arriba':'Enciende los braseros con flechas',puas:'Cruza las púas',altar:'Toma el sello'}[R.k]}else if(G.boss&&G.boss.on)t='';else if(g)t=g.t+' · '+round(hypot(g.x-o.x,g.y-o.y)/16)+' m';if($('goal').textContent!==t)$('goal').textContent=t}
/* ---------- Bucle principal ---------- */
let last=0,acc=0,slow=0,okT=0;
function frame(t){requestAnimationFrame(frame);if(document.hidden||G.state==='pause'||G.state==='boot'||!$('sheet').hidden)return;const el=(t-last)/1000,half=fps30||G.auto30||G.state==='menu'||G.state==='dialog';if(el<(half?.030:.0125))return;last=t;const dt=min(.05,el);
  if(G.state==='play'&&!half&&el<.3){if(el>.024){slow+=el;okT=0}else{okT+=el;if(okT>2)slow=0}if(slow>4)G.auto30=true}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('msg').classList.remove('on')}
  if(G.state==='play')update(dt);else G.t+=dt;draw(dt);
  snd.zone=G.zone;snd.boss=!!(G.boss&&G.boss.on);snd.tomb=!!G.tomb;snd.haze=G.haze;snd.calm=G.mode==='pie';music()}
/* ---------- Menús ---------- */
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function pic(g,n,w=96,h=76){const c=el('canvas','pic');c.width=w;c.height=h;const f=ATLAS[g][n],go=()=>{const k=min(1,w/f[2],h/f[3]),x=c.getContext('2d');x.imageSmoothingEnabled=k<1;x.drawImage(IM[g]||SRC[g],f[0],f[1],f[2],f[3],round((w-f[2]*k)/2),round((h-f[3]*k)/2),round(f[2]*k),round(f[3]*k))};if(IM[g])go();else load(g).then(go,()=>{});return c}
let shop=false;
function openSheet(s,buy){if(G.state==='dialog'||G.state==='fade')return;clearIn();shop=buy??(G.state==='menu'||shop&&s==='camp');const L=$('list');L.replaceChildren();$('sheet').hidden=false;$('sheet').scrollTop=0;$('sheetT').textContent={camp:'Mercader',beasts:'Bitácora',story:'Diario',map:'Mapa'}[s];
  if(s==='map')return mapSheet(L);
  if(s==='beasts'){const n=BEASTS.filter(b=>save.seen[b.id]).length;$('sheetP').textContent=`${n} de ${BEASTS.length} encontrados.`;for(const b of BEASTS){const on=save.seen[b.id],c=el('div','card beast'+(on?'':' off')),p=pic(...b.art);if(!on)p.style.filter='brightness(0)';c.append(p,el('h3','',on?b.name:'¿?'),el('p','',on?b.text:'Aún no lo has encontrado.'));L.append(c)}return}
  if(s==='story'){const n=max(1,save.story);$('sheetP').textContent=`${n} de ${STORY.length} recuerdos. Cada pieza del reloj revela otro.`;STORY.forEach(([t,x],i)=>{const on=i<n,c=el('div','card tale'+(on?'':' off'));c.append(el('h3','',on?t:'Recuerdo perdido'),el('p','',on?x:'Hunde otro barco de guerra para recordarlo.'));L.append(c)});return}
  $('sheetP').textContent=`Tienes ${save.c} cristales.`+(shop?'':' Para comprar, habla con el mercader de un campamento.');
  const again=()=>{persist();const y=$('sheet').scrollTop;openSheet('camp',shop);$('sheet').scrollTop=y;hud()},btn=(t,off,f)=>{const b=el('button','buy',t);b.disabled=off;b.onclick=f;return b};
  L.append(el('h2','','Mejoras'));for(const u of CAMP){const n=up(u.id),full=n>=u.max,c=el('div','card');c.append(el('h3','',`${u.name} ${n}/${u.max}`),btn(full?'Completo':COST[n]+' cristales',full||!shop||save.c<COST[n],()=>{if(up(u.id)!==n||save.c<COST[n])return;save.c-=COST[n];save.up[u.id]=n+1;P.hp=maxHp();N.hull=maxHull();audioOn();tone(400,.3,'triangle',.2,900);again()}),el('p','',(full?'':'Siguiente nivel: ')+u.text(full?n:n+1)));L.append(c)}
  if(save.adv){L.append(el('h2','','Veleros'));MOUNTS.forEach((m,i)=>{const on=bits(save.adv.frag)>=m.need,use=save.adv.ship===i,c=el('div','card beast');const p=pic('naves',m.id+'0/2');if(!on)p.style.filter='brightness(0)';c.append(p,el('h3','',on?m.name:'Barco perdido'));const r=el('div');r.append(el('p','',on?m.say+'.':`Consigue ${m.need} piezas del reloj.`));if(on)r.append(btn(use?'En uso':'Usar',use||!shop,()=>{save.adv.ship=i;N.hull=maxHull();again()}));c.append(r);L.append(c)})}
  for(const[ti,A,key,pre]of[['Capas',CLOAKS,'cloak','c'],['Pañuelos',SCARVES,'scarf','s']]){L.append(el('h2','',ti));A.forEach(([n,ramp,cost],i)=>{const id=pre+i,own=!cost||save.own[id],use=save[key]===i,c=el('div','card'),h=el('h3','swatch'),d=el('i');const r=ramp.split(' ');d.style.background=`linear-gradient(#${r[3]} 50%,#${r[2]} 50%)`;h.append(d,el('span','',n));c.append(h,btn(use?'Puesto':own?'Poner':cost+' cristales',use||!own&&(!shop||save.c<cost),()=>{if(!own){if(save.c<cost)return;save.c-=cost;save.own[id]=1}save[key]=i;dress();again()}));L.append(c)})}
  L.append(el('h2','','Guardar progreso'));const c=el('div','card tale'),inp=el('input'),note=el('p','','Copia el código y guárdalo en Notas. Pégalo aquí para recuperarlo.');inp.id='code';inp.setAttribute('aria-label','Código de progreso');inp.autocomplete='off';const row=el('div','row'),a=el('button','small','Copiar código'),b=el('button','small','Recuperar');
  a.onclick=()=>{persist();inp.value=btoa(JSON.stringify({v:1,best,save}));inp.select();const ok=()=>note.textContent='Código copiado. Pégalo en Notas para guardarlo.',no=()=>note.textContent='Mantén pulsado el código para copiarlo.';try{navigator.clipboard.writeText(inp.value).then(ok,no)}catch{no()}};
  b.onclick=()=>{try{const d=JSON.parse(atob(inp.value.trim())),q=d.save;if(d.v!==1||!q)throw 0;save.c=num(q.c,1e7);save.story=num(q.story,STORY.length);save.up={};for(const u of CAMP)save.up[u.id]=num(q.up?.[u.id],u.max);save.seen={};for(const e of BEASTS)if(q.seen?.[e.id])save.seen[e.id]=1;save.own={};CLOAKS.forEach((_,i)=>{if(q.own?.['c'+i])save.own['c'+i]=1});SCARVES.forEach((_,i)=>{if(q.own?.['s'+i])save.own['s'+i]=1});const w=(v,A,p)=>{v=num(v,A.length-1);return!A[v][2]||save.own[p+v]?v:0};save.cloak=w(q.cloak,CLOAKS,'c');save.scarf=w(q.scarf,SCARVES,'s');save.adv=cleanAdv(q.adv);best=max(best,num(d.best,1e9));store.set('best',best);store.set('save',JSON.stringify(save));dress();$('sheet').hidden=true;title();toMenu();$('text').textContent='Progreso recuperado.'}catch{note.textContent='Ese código no es válido. Cópialo entero, sin espacios.'}};
  row.append(a,b);c.append(note,inp,row);L.append(c)}
function mapSheet(L){const a=save.adv,S=168,c=el('canvas','map');c.width=c.height=S;const x=c.getContext('2d'),im=x.createImageData(S,S),k=RW*2.1/S;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const X=(i-S/2)*k,Y=(j-S/2)*k,d=hypot(X,Y),o=(j*S+i)*4;let q=[30,20,32];const fx=floor(X/FC+FOG/2+(hash(i,j)-.5)*.5),fy=floor(Y/FC+FOG/2+(hash(j,i)-.5)*.5);if(d<RW){const z=ZONES[zoneAt(X,Y)].c,on=fog[clamp(fy,0,FOG-1)*FOG+clamp(fx,0,FOG-1)];if(on){q=rock(X,Y)>0?z[0]:vn(X/260,Y/260,6)>.52?z[2]:z[1]}else q=z[0].map((v,n)=>v*.34+[22,14,26][n])}else if(d<RW+90)q=[20,13,24];im.data.set([q[0],q[1],q[2],255],o)}x.putImageData(im,0,0);
  const at=(X,Y)=>[round(X/k+S/2),round(Y/k+S/2)],seen=p=>{const i=floor(p.x/FC+FOG/2),j=floor(p.y/FC+FOG/2);return fog[j*FOG+i]},dot=(X,Y,c,s=2)=>{const[u,v]=at(X,Y);x.fillStyle='#1c1218';x.fillRect(u-s-1,v-s-1,s*2+3,s*2+3);x.fillStyle=c;x.fillRect(u-s,v-s,s*2+1,s*2+1)};
  if(a){for(const p of POI){const s=seen(p);if(p.k==='camp'&&(s||a.camps.includes(p.id)))dot(p.x,p.y,'#ff9a4a');if(p.k==='tumba'&&(s||a.seal>>p.z&1))dot(p.x,p.y,a.seal>>p.z&1?'#6a5a68':'#b48cff');if(p.k==='barco'&&(s||a.seal>>p.z&1))dot(p.x,p.y,a.frag>>p.z&1?'#6a5a68':'#e0402c');if(p.k==='estela'&&s&&!(a.st>>p.z&1))dot(p.x,p.y,'#7cf0dc',1);if(p.k==='cofre'&&s&&!a.ch.includes(p.id))dot(p.x,p.y,'#ffcf3c',1);if(p.k==='reloj')dot(0,0,'#f4ecd8')}
    const g=goal();if(g){const[u,v]=at(g.x,g.y);x.strokeStyle='#fff';x.strokeRect(u-5.5,v-5.5,11,11)}const o=G.tomb?{x:G.tomb.px,y:G.tomb.py}:who();if(G.mode!=='nave')dot(N.x,N.y,'#c98a4c',1);const[u,v]=at(o.x,o.y);x.fillStyle='#1c1218';x.fillRect(u-2,v-3,5,7);x.fillStyle='#8ff56a';x.fillRect(u-1,v-2,3,5)}
  const g=a&&goal();$('sheetP').textContent=(a?`Piezas del reloj: ${bits(a.frag)} de 8. `:'')+(g?'Objetivo: '+g.t+'.':'');L.append(c);const lg=el('ul','legend');for(const[co,t]of[['#8ff56a','Tú'],['#c98a4c','Velero'],['#ff9a4a','Campamento'],['#b48cff','Tumba'],['#e0402c','Barco de guerra'],['#7cf0dc','Estela'],['#ffcf3c','Cofre']]){const i=el('li'),b=el('i');b.style.background=co;i.append(b,t);lg.append(i)}L.append(lg);
  if(a&&a.camps.length&&G.state!=='menu'){L.append(el('h2','','Viajar'));const bad=G.tomb||G.boss&&G.boss.on;if(bad)L.append(el('p','','No puedes viajar desde una tumba ni en pleno combate.'));for(const id of a.camps){const p=POI[id];if(!p||p.k!=='camp')continue;const c=el('div','card'),b=el('button','buy',G.camp===id?'Aquí':'Ir');b.disabled=!!bad||G.camp===id;b.onclick=()=>{closeSheet();G.state='play';$('panel').hidden=true;fade(()=>{arrive(p);G.camp=null;G.fresh=1})};c.append(el('h3','',p.name),b,el('p','',p.main?'Junto al gran reloj':ZONES[p.z].name));L.append(c)}}}
const closeSheet=()=>{$('sheet').hidden=true;last=0};$('close').onclick=closeSheet;
$('nav').onclick=e=>{const s=e.target.dataset.s;if(s)openSheet(s,s==='camp'&&G.state!=='pause')};$('mapB').onclick=()=>{if(G.state==='play')openSheet('map')};
function pause(){if(G.state!=='play')return;clearIn();G.state='pause';persist();sleep();panel('Pausa','','Seguir')}
function panel(t,x,b){$('panel').hidden=false;$('panel').classList.remove('cover');$('title').hidden=false;$('title').textContent=t;$('text').textContent=x;$('play').textContent=b;$('home').hidden=false;$('fresh').hidden=true;$('hud').hidden=true}
$('pause').onclick=pause;$('home').onclick=()=>{persist();toMenu()};
function toMenu(){G.state='menu';G.tomb=null;G.boss=null;clearActors();G.mode='pie';P.x=6;P.y=632;P.a=PI/2;P.mv=0;P.atk=0;P.dead=0;P.inv=0;N.x=84;N.y=700;N.a=.3;N.v=0;G.fresh=1;G.haze=0;resize();title()}
function title(){$('panel').hidden=false;$('panel').classList.add('cover');$('title').hidden=true;$('hud').hidden=true;$('home').hidden=true;const a=save.adv;$('play').textContent=a?'Continuar':'Jugar';$('fresh').hidden=!a;$('fresh').textContent='Nueva aventura';$('text').textContent=a?`Piezas del reloj: ${bits(a.frag)} de 8`:'Explora el desierto a pie y en velero'}
function begin(){const a=save.adv??=cleanAdv({});fogLoad();clearActors();broken.clear();G.boss=null;G.tomb=null;G.day=a.t;G.storm=-50;G.haze=0;G.spawn=5;G.raid=22;P.hp=maxHp();N.hull=maxHull();G.camp=null;arrive(POI[1]);if(a.pos){const[m,x,y,nx,ny]=a.pos;P.x=x;P.y=y;N.x=nx;N.y=ny;if(m)G.mode='nave';resize();snap()}G.zone=zoneAt(who().x,who().y);G.zt=0;G.fresh=1;G.state='play';see(ship().id);$('panel').hidden=true;$('hud').hidden=false;hud()}
$('play').onclick=()=>{audioOn();if(G.state==='pause'){G.state='play';$('panel').hidden=true;$('hud').hidden=false;last=0;hud();return}begin()};
let sure=0;$('fresh').onclick=()=>{if(!sure){sure=1;$('fresh').textContent='¿Borrar aventura y empezar? Toca otra vez';setTimeout(()=>{sure=0;if(!$('fresh').hidden)$('fresh').textContent='Nueva aventura'},3500);return}sure=0;save.adv=null;audioOn();begin()};
const setText=()=>{$('mute').textContent='Sonido: '+(snd.muted?'no':'sí');$('fps').textContent='Batería: '+(fps30?'ahorro':'normal')};
$('mute').onclick=()=>{snd.muted=!snd.muted;store.set('mute',snd.muted?'1':'0');audioOn();setText()};$('fps').onclick=()=>{fps30=!fps30;G.auto30=false;store.set('fps',fps30?'30':'60');setText()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.state==='play')pause();else sleep()}else last=0});addEventListener('pagehide',()=>{if(save.adv&&['play','pause','dialog'].includes(G.state))persist()});
addEventListener('resize',()=>{resize();G.fresh=1});for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());
/* ---------- Arranque ---------- */
function logo(){const p=new Path2D($('lt').getAttribute('d')),w=176,h=56,c=$('logo');c.width=w;c.height=h;const t=mkc(w,h,g=>{g.scale(.272,.272);g.translate(14,12);g.fill(p,'evenodd')}),s=t.getContext('2d').getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>120,g=c.getContext('2d'),R=['#fff6dc','#ffe6ae','#ffd07c','#f4ac5c','#dd8246','#b8573a'];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(on(x,y)){let v=(y-4)/46*5.4+([0,2,3,1][(y&1)*2+(x&1)]/4-.4)*.9;if(!on(x,y-1)||!on(x-1,y))v-=1.6;if(!on(x,y+1)||!on(x+1,y))v+=1.2;g.fillStyle=R[clamp(round(v),0,5)];g.fillRect(x,y,1,1)}else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)||on(x,y-2)||on(x,y-3)){g.fillStyle='#1c1218';g.fillRect(x,y,1,1)}}}
function step(n,t){$('load').textContent=`Cargando… ${round(n/t*100)} %`}
(async()=>{logo();setText();title();$('play').disabled=true;icons={h1:heartPx(['#ffb0a0','#e0483c','#8c2436']),h0:heartPx(['#5a4450','#443040','#30202e'])};
  const L=['heroe','gente','cosas','naves','criaturas'];let n=0;const go=async()=>{for(let k=0;;k++)try{return await Promise.all(L.map(g=>load(g).then(()=>step(++n,L.length))))}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,700))}};
  try{await go()}catch{$('load').textContent='No se pudo cargar. Comprueba la conexión y vuelve a abrir el juego.';return}
  dress();$('gem').src=icon('cosas','shard0');toMenu();snap();$('load').hidden=true;$('play').disabled=false;$('fade').classList.remove('on');requestAnimationFrame(frame)})();
window.vidria={G,P,N,save,In,POI,get E(){return E},get SH(){return SH},get IT(){return IT},get Z(){return Z},get WV(){return WV},update,draw,arrive,enterTomb,findAct,act,begin,rock,zoneAt,hud,resize,snap,persist,dash,nextLine,foe,openSheet,goal,hitBoss,frameless(v){G.state=v}};
if('serviceWorker'in navigator&&window.top===window)navigator.serviceWorker.register('sw.js').then(r=>r&&setTimeout(()=>r.update().catch(()=>{}),2000)).catch(()=>{});
