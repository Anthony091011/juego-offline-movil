// Vidria: mundo abierto. Terreno, lugares y decorado, siempre iguales a partir de números fijos.
import {ZONES} from './datos.js?v=12';
export const RW=4650; // radio del mundo; el centro (0,0) es el gran reloj
const {sin,cos,floor,abs,max,min,hypot,atan2,PI}=Math;
export const hash=(x,y=0,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647^0x5bd1e995);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t);
export function vn(x,y,s=0){const i=floor(x),j=floor(y),u=sm(x-i),v=sm(y-j),a=hash(i,j,s),b=hash(i+1,j,s),c=hash(i,j+1,s),d=hash(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const zf=(x,y)=>((atan2(y,x)-PI/2+PI/8+(vn(x/330,y/330,7)-.5)*.42*min(1,hypot(x,y)/900))/(PI*2)*8+16)%8;
export const zoneAt=(x,y)=>floor(zf(x,y));
/* ---------- Lugares ---------- */
export const POI=[];const at=(r,a)=>[Math.round(cos(a)*r),Math.round(sin(a)*r)];
const poi=(k,z,x,y,rock,o={})=>{const p={k,z,x,y,rock,id:POI.length,...o};POI.push(p);return p};
poi('reloj',0,0,0,250);poi('camp',0,0,560,0,{main:1,name:'Campamento del Reloj'});
const CN=['Pozo del Alba','Tiendas de Sal','Mirador del Sol','Refugio Rojo','Ciudad del Ocaso','Puerto Varado','Farol Azul','Aldea del Loto'];
for(let i=0;i<8;i++){const a=PI/2+i*PI/4,P=(k,r,d,rock,o)=>poi(k,i,...at(r,a+d),rock,o);
  P('camp',1500,.02,0,{name:CN[i]});P('tumba',2500,.17,235);P('barco',3650,-.05,0);P('estela',2120,-.27,105);P('hito',2950,-.24,215);
  P('cofre',1950,.31,115);P('cofre',2980,.33,115);P('cofre',3300,.13,115);P('cofre',4050,.22,115)}
export const near=(x,y,k)=>{let b=null,d=1e9;for(const p of POI)if(p.k===k){const q=hypot(p.x-x,p.y-y);if(q<d){d=q;b=p}}return[b,d]};
// >0: roca (solo a pie) · <0: arena (el velero navega)
export function rock(x,y,L=POI){
  let v=(vn(x/210,y/210,3)*.7+vn(x/70,y/70,4)*.3-.735)*3.2,free=1;
  for(const p of L){const d=abs(p.x-x)>720||abs(p.y-y)>720?999:hypot(p.x-x,p.y-y);if(p.rock){if(d<p.rock*1.5)v=max(v,(p.rock-d)/60+(vn(x/38,y/38,5)-.5)*.9)}else free=min(free,(d-(p.k==='camp'?250:560))/110)}
  if(free<1&&v>0&&free<v)v=free;return v;
}
/* ---------- Suelo: baldosas de 128 px dibujadas una vez y guardadas ---------- */
const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),u32=c=>(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0;
const RP=ZONES.map(({c:[d,m,l]})=>[mix(d,m,.3),mix(d,m,.62),mix(d,m,.86),m,mix(m,l,.38),mix(m,l,.72),l].map(u32));
const RK=ZONES.map(({c:[d,m,l]})=>[mix(d,[24,14,30],.62),mix(d,[30,18,34],.28),mix(mix(d,m,.34),[90,80,96],.22),mix(mix(d,m,.55),[110,98,108],.24),mix(mix(d,m,.8),[150,136,130],.24),mix(m,l,.35)].map(u32));
const hx=s=>u32([1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
const GLASS=['#12284e','#1c4068','#2f6d8c','#62b6c4','#c2f4ee'].map(hx),WATER=['#1f5a6a','#2f8390','#48a8b0','#7fd0c8','#d8f6e4'].map(hx),GRASS=['#3e5a34','#5c7c42','#84a052'].map(hx);
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
export const TS=128;const tiles=new Map(),pool=[],gx=TS/4+1,gy=TS/4+3;
const F=[0,1,2,3].map(()=>new Float32Array(gx*gy)),Z=new Float32Array(gx*gy),img=new ImageData(TS,TS),px=new Uint32Array(img.data.buffer);
const cell=new Float64Array(2);
function voro(x,y,s,seed){const i=floor(x/s),j=floor(y/s);let a=1e9,b=1e9,id=0;for(let n=-1;n<2;n++)for(let m=-1;m<2;m++){const cx=(i+m+.12+hash(i+m,j+n,seed)*.76)*s-x,cy=(j+n+.12+hash(i+m,j+n,seed+1)*.76)*s-y,d=cx*cx+cy*cy*1.5;if(d<a){b=a;a=d;id=hash(i+m,j+n,seed+2)}else if(d<b)b=d}cell[0]=Math.sqrt(b)-Math.sqrt(a);cell[1]=id}
let job=null;
function grid(X,Y){const L=POI.filter(p=>abs(p.x-X-64)<800&&abs(p.y-Y-64)<800);
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const x=X+i*4,y=Y+j*4-8,p=j*gx+i;F[0][p]=rock(x,y,L);F[1][p]=y*.0072+x*.0021+vn(x/230,y/230,1)*1.9+vn(x/75,y/75,2)*.28;F[2][p]=vn(x/260,y/260,6);F[3][p]=vn(x/150,y/150,8)*.8+vn(x/46,y/46,9)*.2;Z[p]=zf(x,y)}}
function rows(X,Y,y0,y1){
  const S=(f,x,y)=>{const i=x>>2,j=y>>2,u=(x&3)/4,v=(y&3)/4,p=j*gx+i,A=F[f],a=A[p],b=A[p+1],c=A[p+gx];return a+(b-a)*u+(c-a)*v+(a-b-c+A[p+gx+1])*u*v};
  for(let y=y0;y<y1;y++)for(let x=0;x<TS;x++){
    const wx=X+x,wy=Y+y,q=BY[(wy&3)*4+(wx&3)],z=floor(Z[((y+8)>>2)*gx+(x>>2)]+q*.045+8)&7,rk=S(0,x,y+8);let c;
    if(rk>0){voro(wx,wy,24,11);const L=cell[0]<1.5;let v=L?1.3:2.75+cell[1]*1.5+q*.7;if(rk<.045)v=5;if(!L&&cell[0]<2.6)v+=.7;c=RK[z][max(0,min(5,floor(v)))]}
    else if(S(0,x,y+1)>0){c=RK[z][y&1&&hash(wx>>1,wy)>.6?1:0]} // canto de la losa
    else{
      const ph=S(1,x,y+8),f=ph-floor(ph),am=min(1,max(0,(S(2,x,y+8)-.24)*2.3)),n=S(3,x,y+8);
      let v=3.05+am*(f<.8?-.55+f*1.95:-1.75+(f-.8)*5),R=RP[z];
      if(f<.8)v+=sin(wy*1.05+wx*.16+n*17)*.42*(1-am*.3);
      if(S(0,x,y-0)>-.0)v-=.8;
      if(z===1&&n<.62){voro(wx,wy,38,21);if(cell[0]<1.7)v=1.4;else v=4+cell[1]*.9+(cell[0]<3?.9:0)}
      if(z===3)v+=((wy+floor(n*60))%23<3?-.8:0);
      v=floor(v+q*.95);c=R[max(0,min(6,v))];
      if(z===6&&n>.6){const s=(wx+wy*2+floor(n*80))%46;c=GLASS[n<.615?4:s<2?4:s<7?3:floor(1.5+q+(n-.6)*4)]}
      if(z===7){if(n>.66){const s=sin(wy*.7+sin(wx*.09)*3);c=WATER[n<.672?4:s>.93?3:floor(max(0,min(2,2.6-(n-.66)*14+q)))]}else if(n+q*.12>.57)c=GRASS[floor(max(0,min(2,1.3+q*1.6+hash(wx>>1,wy)*.6)))]}
      const h=hash(wx,wy,33);if(h<.0011)c=R[0];else if(h>.9994)c=R[6];
    }
    px[y*TS+x]=c;
  }
}
export function tile(tx,ty,make){const k=tx*4096+ty;let t=tiles.get(k);if(t){t.u=++use;return t.c}if(!make)return null;
  const X=tx*TS,Y=ty*TS;
  // las baldosas que aún no se ven se dibujan por partes, para no dar tirones
  if(make==='poco'){if(!job||job.k!==k){job={k,n:0};grid(X,Y);return null}if(job.n<2){rows(X,Y,job.n*43,job.n*43+43);job.n++;return null}rows(X,Y,86,TS)}else{grid(X,Y);rows(X,Y,0,TS)}job=null;
  let c=pool.pop();if(!c){c=document.createElement('canvas');c.width=c.height=TS}
  if(tiles.size>130){let o=null,ok;for(const[q,e]of tiles)if(!o||e.u<o.u){o=e;ok=q}tiles.delete(ok);pool.push(o.c)}
  c.getContext('2d',{alpha:false}).putImageData(img,0,0);tiles.set(k,{c,u:++use});return c}
let use=0;
export const baseColor=ZONES.map(z=>`rgb(${z.c[1]})`);
/* ---------- Decorado ---------- */
// sprite → radio de choque a pie y en velero, y si se rompe
export const SOLID={spire:[13,24],salt:[17,30],cliff:[40,54],mast:[7,18],column:[11,24],cactus:[7,16],piedra0:[42,56],piedra1:[30,44],piedra2:[17,30],hull:[34,50],torre:[58,76],puente:[0,0],ruina:[0,0],obelisco:[24,40],tienda:[40,56],pozo:[22,36],estela:[16,32],entrada:[0,0],reloj:[96,120],palm:[7,18],barril:[9,20],caja:[14,24],poste:[5,14],hoguera:[14,26],veta:[9,20],bandera:[4,12]};
export const CS=192;const cells=new Map(),fixed=new Map();
const ck=(i,j)=>i*4096+j,mk=(s,x,y,o)=>{const b=s.replace(/\d+$/,''),so=SOLID[s]||SOLID[b]||[0,0];return{s,b,x,y,r:so[0],R:so[1],ph:hash(x,y,5)*9,...o}};
const fix=(s,x,y,o)=>{x=Math.round(x);y=Math.round(y);const k=ck(floor(x/CS),floor(y/CS)),e=mk(s,x,y,o);fixed.has(k)?fixed.get(k).push(e):fixed.set(k,[e]);return e};
for(const p of POI){const{x,y,z}=p;
  if(p.k==='reloj'){fix('reloj',x,y,{act:'reloj'});for(let i=0;i<7;i++){const a=i*.9+2;fix('column'+i%3,x+cos(a)*190,y+sin(a)*150)}}
  if(p.k==='camp'){fix('hoguera',x,y,{light:1});fix('tienda',x-88,y-52);fix('poste',x+112,y+52,{light:.6});fix('bandera',x-46,y-84);fix('barril',x+92,y-38,{brk:1});fix('caja',x+62,y-78);if(z%2===0||p.main)fix('pozo',x+118,y-86,{act:'pozo'});if(p.main){fix('tienda',x+20,y-130);fix('tienda',x-150,y+30);fix('caja',x-60,y+70)}
    if([2,4,7].includes(z)&&!p.main){fix('torre0',x-190,y-150);fix('torre1',x+205,y-140);fix('torre'+(z&1),x+20,y-235);if(z===4)fix('puente',x+20,y-330)}if(z===7||z===2)for(let i=0;i<5;i++)fix('palm'+i%3,x+cos(i*1.3+1)*175,y+sin(i*1.3+1)*150)}
  if(p.k==='tumba'){fix('entrada',x,y-20,{act:'tumba',z});for(const q of[-1,1]){fix('column0',x+q*92,y+30);fix('column2',x+q*98,y+100);fix('brasero1',x+q*52,y+66,{light:.9})}}
  if(p.k==='estela')fix('estela',x,y,{act:'estela',z,light:.4});
  if(p.k==='cofre'){fix('cofre',x,y,{act:'cofre',id:p.id,cofre:1});for(let i=0;i<4;i++){const a=hash(p.id,i)*6.3,s=['piedra2','column1','huesos','veta0','cactus1','piedra2'][floor(hash(p.id,i,2)*6)];fix(s,x+cos(a)*72,y+sin(a)*58,s==='veta0'?{brk:3}:{})}}
  if(p.k==='hito'){const s=['ruina','costillas','obelisco','arco'][z%4];fix(s,x,y);fix('veta1',x+70,y+62,{brk:3});fix('veta2',x-64,y+84,{brk:3})}
}
const T=[['piedra0','piedra1','piedra2','piedra2','spire0','cactus0','cactus1','mata0','mata1','mata0','huesos'],['salt0','salt1','salt2','salt1','salt2','spire2','mata0'],['cactus0','cactus1','cactus2','cactus0','piedra1','piedra2','palm0','mata0','mata1','huesos'],['cliff0','cliff1','cliff2','piedra0','piedra1','piedra2','mata0','cactus1'],['spire1','piedra1','piedra2','cactus2','mata1','mata0','huesos','mast1'],['hull0','hull1','mast0','mast1','mast2','barril','caja','huesos','mata0','mata0'],['spire0','spire1','spire2','spire1','salt2','piedra2','mata2'],['palm0','palm1','palm2','palm0','palm1','mata2','mata2','mata1','cactus1','piedra2']];
export function props(i,j){const k=ck(i,j);let L=cells.get(k);if(L)return L;L=(fixed.get(k)||[]).slice();
  const X=i*CS,Y=j*CS;for(let n=0;n<4;n++){const h=hash(i*4+n,j,40);if(h>.42)continue;const x=floor(X+((n&1)*.5+.08+hash(i,j,50+n)*.34)*CS),y=floor(Y+((n>>1)*.5+.08+hash(i,j,60+n)*.34)*CS),d=hypot(x,y);if(d>RW+250)continue;
    let ok=true,lair=false;for(const p of POI){const q=hypot(p.x-x,p.y-y);if(q<({reloj:300,camp:290,tumba:190,barco:560,estela:80,hito:170,cofre:105})[p.k]){if(p.k==='barco')lair=true;else ok=false}}if(!ok)continue;
    const z=zoneAt(x,y),r=rock(x,y),l=T[z];let s=l[floor(hash(i,j,70+n)*l.length)];if(r>-.25&&r<.12)continue;if(r>0)s=['piedra2','veta'+n%3,'column2','mata1','piedra1','huesos'][floor(hash(i,j,80+n)*6)];if(r<=0&&h>.24&&!/^(mata|huesos|barril|caja)/.test(s))s=hash(i,j,90+n)<.5?'mata'+(z===7?2:n%2):'huesos';if(lair){if(h>.2)continue;s='mata0'}
    L.push(mk(s,x,y,s.startsWith('veta')?{brk:3}:s==='barril'?{brk:1}:s==='spire0'||s==='spire1'||s==='spire2'?{light:z===6?.45:0}:{}))}
  if(cells.size>900)cells.clear();cells.set(k,L);return L}
