// Qué se hornea y con qué tamaño
import {hornear,atlas,M} from './horno.js';
import {SHIPS,WARSHIPS,KINDS,LANDMARKS,CITY,strider,Kit} from './modelos.js';
import {persona} from './heroe.js';
import {C} from './cosas.js';
const PI=Math.PI,{sin,cos,abs,max}=Math,find=(g,n)=>{let r;g.traverse(o=>{if(!r&&o.name===n)r=o});return r},D=(n,i)=>i*PI*2/n;
const bakeDirs=(L,name,make,n,o)=>{for(let d=0;d<n;d++)L.push([name+'/'+d,hornear(make(),{...o,a:D(n,d)})])};
const hero={ppu:30,w:96,h:96,oy:70,pitch:28};
export function grupo(g){
  const L=[];
  if(g==='heroe'){
    for(let f=0;f<2;f++)bakeDirs(L,'q'+f,()=>persona({resp:f}),8,hero);
    for(let f=0;f<8;f++)bakeDirs(L,'c'+f,()=>persona({paso:f/8,viento:.3}),8,hero);
    [.35,1,0].forEach((t,f)=>bakeDirs(L,'t'+f,()=>persona({tiro:t}),8,hero));bakeDirs(L,'r0',()=>persona({rueda:1,viento:1.1,paso:.2,arco:false}),8,hero);
    L.push(['muerto',(()=>{const m=persona({viento:.1,arco:false}),k=new Kit();k.group.add(m);m.rotation.z=1.45;m.position.y=.25;return hornear(k.group,{...hero,a:.6})})()]);
    return atlas(L,1024);
  }
  if(g==='gente'){const P={mercader:{ropa:'robeC',borde:'robeCL',cap:false,barba:1,arco:false},anciana:{ropa:'robeB',borde:'robeBL',arco:false,baston:1},guia:{ropa:'robeA',borde:'robeAL',arco:false}};for(const n in P)for(let f=0;f<2;f++)for(const d of[0,1,2,3,4])L.push([n+f+'/'+d,hornear(persona({...P[n],resp:f}),{...hero,a:d*PI/4})]);return atlas(L,512)}
  if(g==='naves'){
    const make=(id,f)=>{const s=SHIPS[id](),p=find(s,'pilot'),k=new Kit();if(f<2){const h=persona({arco:false,farol:false,viento:.35+f*.3,resp:f});h.scale.setScalar(.72);h.position.copy(p.position);h.position.y-=.02;h.position.z+=.05;p.parent.add(h)}p.parent.remove(p);for(const n of['sail','sail2']){const v=find(s,n);if(!v)continue;if(f===2)v.scale.y=.22;else v.scale.z=1+f*.45}s.scale.setScalar(1.18);k.group.add(s);return k.group};
    const o={ppu:26,w:190,h:190,oy:125,edge:.2};for(const id of Object.keys(SHIPS))for(let f=0;f<3;f++)bakeDirs(L,id+f,()=>make(id,f),16,o);
    bakeDirs(L,'saqueador',()=>{const s=SHIPS.acorazada(),p=find(s,'pilot'),k=new Kit(),h=persona({ropa:'robeA',borde:'robeAL',arco:false,farol:false,viento:.4});h.scale.setScalar(.72);h.position.copy(p.position);p.parent.add(h);p.parent.remove(p);find(s,'sail').traverse(q=>{if(q.isMesh&&q.material===M.c_slate)q.material=M.c_wine});s.scale.setScalar(1.18);k.group.add(s);return k.group},16,o);
    return atlas(L,2048);
  }
  if(g==='criaturas'){
    const c={ppu:25,w:130,h:120,oy:78};
    for(let f=0;f<5;f++)bakeDirs(L,'thorn'+f,()=>{const m=KINDS.thorn(0),k=new Kit(),t=f<4?f*PI/2:0,at=f===4;for(let i=0;i<6;i++)find(m,'leg'+i).rotation.z=sin(t+i*2)*.3;for(const[n,q]of[['clawL',-1],['clawR',1]]){const w=find(m,n);w.rotation.y=at?q*.5:q*(.1+sin(t)*.12);w.rotation.x=at?-.7:-.12;if(at)w.position.z+=.25}m.rotation.y=PI;m.position.y=f<4?abs(sin(t))*.05:0;k.group.add(m);return k.group},8,c);
    for(let f=0;f<4;f++)bakeDirs(L,'ray'+f,()=>{const m=KINDS.ray(0),k=new Kit();for(const[n,q]of[['wingL',-1],['wingR',1]])find(m,n).rotation.z=q*sin(f*PI/2)*.6;m.rotation.y=PI;m.position.y=1.3;k.group.add(m);return k.group},8,c);
    for(let f=0;f<2;f++)bakeDirs(L,'cria'+f,()=>{const m=KINDS.ray(0),k=new Kit();for(const[n,q]of[['wingL',-1],['wingR',1]])find(m,n).rotation.z=q*(f?.55:-.45);m.rotation.y=PI;m.scale.setScalar(.42);m.position.y=1.3;k.group.add(m);return k.group},8,c);
    for(let f=0;f<4;f++)bakeDirs(L,'rock'+f,()=>{const m=KINDS.rock(0),k=new Kit(),t=f*PI/2;for(let i=0;i<4;i++){const l=find(m,'leg'+i);l.rotation.x=sin(t+(i===0||i===3?0:PI))*.4;l.position.y=.75}find(m,'body').position.y=.12+abs(sin(t))*.07;m.rotation.y=PI;k.group.add(m);return k.group},8,{...c,ppu:22});
    for(let v=0;v<2;v++)L.push(['duerme'+v,hornear((()=>{const m=KINDS.rock(v);for(let i=0;i<4;i++)find(m,'leg'+i).visible=false;find(m,'head').visible=false;find(m,'body').position.y=-.5;const k=new Kit();k.group.add(m);return k.group})(),{...c,ppu:22})]);
    for(let f=0;f<2;f++)bakeDirs(L,'centinela'+f,()=>C.centinela(f),8,{...c,ppu:24});
    for(let f=0;f<8;f++)for(const d of[0,1])L.push(['zancudo'+f+'/'+d,hornear((()=>{const m=strider();for(let i=0;i<6;i++){const q=find(m,'leg'+i),a=f*PI/4+(i%2?PI:0)+(i>>1)*2.1;q.rotation.x=sin(a)*.22;q.position.y+=max(0,cos(a))*2}return m})(),{a:d*PI,ppu:3.6,w:330,h:300,oy:215,edge:1.4})]);
    return atlas(L,2048);
  }
  if(g==='cosas'){
    const o=(ppu,w,h,oy,x)=>({ppu,w,h,oy,...x}),P=(n,m,q)=>L.push([n,hornear(m,q)]),wrap=(m,f)=>{const k=new Kit();f(m);k.group.add(m);return k.group};
    for(let v=0;v<3;v++){P('spire'+v,KINDS.spire(v),o(24,130,170,140));P('salt'+v,wrap(KINDS.salt(v),m=>{for(let i=0;i<8;i++){const p=find(m,'petal'+i);p.rotation.order='YXZ';p.rotation.x=.25+v*.12}}),o(24,150,150,115));P('cliff'+v,KINDS.cliff(v),o(20,190,300,240));P('mast'+v,KINDS.mast(v),o(22,150,190,160));P('column'+v,C.pilar(v===2?1:0),o(24,90,140,110));P('cactus'+v,C.cactus(v),o(25,80,100,75));P('mata'+v,C.mata(v),o(25,60,60,42));P('veta'+(v),C.veta(v),o(25,70,70,50));for(let f=0;f<3;f++)P('palm'+v+f,wrap(KINDS.palm(v),m=>{find(m,'crown').rotation.z=(f-1)*.09;find(m,'crown').rotation.x=(f-1)*.05;m.rotation.z=(f-1)*.025}),o(23,170,190,150))}
    for(let v=0;v<3;v++){const s=[1.5,1.05,.6][v];P('piedra'+v,wrap(KINDS.rock(v),m=>{for(let i=0;i<4;i++)find(m,'leg'+i).visible=false;find(m,'head').visible=false;find(m,'body').position.y=-.6;m.scale.setScalar(s)}),o(22,170,170,120))}
    for(let v=0;v<2;v++){P('hull'+v,KINDS.hull(v),o(22,220,210,140));P('torre'+v,CITY[v](),o(12,170,330,280,{edge:.5}))}
    P('puente',CITY[2](),o(11,380,300,240,{edge:.5}));P('ruina',LANDMARKS.ruin(1),o(9,330,220,170,{edge:.5}));P('obelisco',LANDMARKS.obelisk(0),o(9,130,330,280,{edge:.5}));P('arco',LANDMARKS.arch(0),o(9,340,260,190,{edge:.5}));P('costillas',LANDMARKS.ribs(0),{...o(9,320,240,150,{edge:.5}),a:-.3});
    for(const n of['tienda','pozo','estela','huesos','barril','caja','poste'])P(n,C[n](),o(24,170,170,115));P('entrada',C.entrada(),o(21,200,200,140));P('reloj',C.reloj(),o(24,330,370,280,{edge:.3}));
    for(const v of[0,1]){P('cofre'+v,C.cofre(v),o(25,80,80,55));P('brasero'+v,C.brasero(v),o(25,80,90,65));P('puerta'+v,C.puerta(v),o(22,110,110,85))}for(let f=0;f<3;f++){P('hoguera'+f,C.hoguera(f),o(25,80,80,55));P('bandera'+f,C.bandera(f),o(25,120,120,100))}
    for(let f=0;f<4;f++){P('shard'+f,wrap(KINDS.shard(0),m=>{find(m,'spin').rotation.y=f*PI/8;find(m,'spin').position.y=.55}),o(22,40,50,36));P('orb'+f,wrap(KINDS.orb(0),m=>{find(m,'spin').rotation.y=f*.8;find(m,'spin').rotation.x=f*.4}),o(22,60,70,48))}
    P('heart',KINDS.heart(0),o(23,60,60,44));P('engranaje',C.engranaje(),o(23,70,70,52));P('gota',C.gota(),o(23,50,60,42));P('bala',C.bala(),o(23,50,60,42));P('runa',C.runa(),o(23,50,60,42));
    bakeDirs(L,'flecha',C.flecha,16,o(24,60,70,46));bakeDirs(L,'arpon',C.arpon,16,o(24,90,90,60));
    for(let f=0;f<2;f++){P('shell'+f,wrap(KINDS.shell(0),m=>{find(m,'spin').rotation.z=f*.4}),o(20,80,80,54));P('flare'+f,wrap(KINDS.flare(0),m=>{find(m,'spin').rotation.z=f*.32}),o(18,80,80,54));P('ram'+f,wrap(KINDS.ram(0),m=>{find(m,'spin').rotation.x=f*.4}),o(20,90,80,54));P('seed'+f,wrap(KINDS.seed(0),m=>{find(m,'spin').scale.y=f?.85:1.05}),o(21,70,80,54));P('anchor'+f,wrap(KINDS.anchor(0),m=>{find(m,'swing').rotation.y=f*1.2}),o(19,90,140,110));P('spark'+f,wrap(KINDS.spark(0),m=>{m.rotation.z=f?.1:-.1}),o(20,80,110,85))}
    P('prism',wrap(KINDS.salt(1),m=>{for(let i=0;i<8;i++){const p=find(m,'petal'+i);p.rotation.order='YXZ';p.rotation.x=.35}m.scale.setScalar(.62)}),o(22,90,100,70));
    return atlas(L,2048);
  }
  const i=+g.slice(4),fl=i===3;bakeDirs(L,'b',()=>{const m=WARSHIPS[i](),k=new Kit();for(const n of['sail','sail2'])if(find(m,n))find(m,n).scale.z=1.2;k.group.add(m);if(fl)m.position.y=-1;return k.group},16,{ppu:8.4,w:380,h:380,oy:250,edge:.45,dither:.25});return atlas(L,2048);
}
