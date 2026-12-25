// Modelos 3D de Vidria: todo se construye por código. La proa mira hacia -Z y el suelo está en y=0.
import * as T from './three.min.js';
export const U={time:{value:0},wear:{value:0}};
const lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const hash=(x,y=0)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y,z)=>{ // ruido de valor 3D
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=x-i,g=y-j,h=z-k,s=t=>t*t*(3-2*t),H=(a,b,c)=>hash(i+a+(k+c)*57.3,j+b),a=s(f),b=s(g),c=s(h);
  return lerp(lerp(lerp(H(0,0,0),H(1,0,0),a),lerp(H(0,1,0),H(1,1,0),a),b),lerp(lerp(H(0,0,1),H(1,0,1),a),lerp(H(0,1,1),H(1,1,1),a),b),c)};

/* ---------- Texturas y materiales ---------- */
function tex(draw,rx=1,ry=1,color=true){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.scale(2,2);draw(g);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(color)t.colorSpace=T.SRGBColorSpace;return t;
}
const grain=(g,n,a,w=1,h=1)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;g.fillRect(Math.random()*256,Math.random()*256,w*(1+Math.random()*2),h*(1+Math.random()))}};
const planks=g=>{for(let i=0;i<8;i++){const v=205+hash(i)*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,i*32,256,32);g.fillStyle='#4a4a4a';g.fillRect(0,i*32,256,2.5);g.fillRect(hash(i,3)*256,i*32,2.5,32);for(const q of[8,-10]){g.fillStyle='#666';g.fillRect((hash(i,3)*256+q+256)%256,i*32+15,3,3)}}for(let i=0;i<420;i++){const v=hash(i,9)<.6?30:255;g.fillStyle=`rgba(${v},${v*.9|0},${v*.8|0},${.05+hash(i,8)*.13})`;g.fillRect(hash(i,5)*256,hash(i,6)*256,20+hash(i,7)*90,.6)}for(let i=0;i<16;i++){g.strokeStyle='rgba(25,15,10,.6)';g.lineWidth=.8;g.beginPath();let x=hash(i,11)*230,y=hash(i,12)*256;g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x+=5+hash(i,k)*9,y+=hash(k,i)*3-1.5);g.stroke()}for(let i=0;i<14;i++){g.fillStyle='rgba(235,205,160,.28)';g.fillRect(hash(i,21)*256,hash(i,22)*256,12+hash(i,23)*30,3+hash(i,24)*7)}grain(g,1600,.12,10,.7)};
const weave=g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='rgba(70,50,40,.035)';for(let i=0;i<256;i+=4){g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)}g.fillStyle='rgba(60,40,30,.42)';for(const x of[64,128,192])g.fillRect(x,0,2,256);for(const y of[84,170])g.fillRect(0,y,256,2);for(let i=0;i<9;i++){const x=hash(i,31)*220,y=hash(i,32)*220,w=16+hash(i,33)*26,h=14+hash(i,34)*22;g.save();g.translate(x,y);g.rotate(hash(i,35)*.6-.3);g.fillStyle=['rgba(190,150,110,.55)','rgba(150,120,100,.5)','rgba(225,205,170,.6)'][i%3];g.fillRect(0,0,w,h);g.strokeStyle='rgba(60,35,25,.75)';g.lineWidth=1;g.setLineDash([3,2.4]);g.strokeRect(1.5,1.5,w-3,h-3);g.restore()}for(let i=0;i<30;i++){g.fillStyle=`rgba(110,75,45,${hash(i,41)*.13})`;g.beginPath();g.ellipse(hash(i,42)*256,hash(i,43)*256,8+hash(i,44)*36,5+hash(i,45)*16,hash(i),0,7);g.fill()}grain(g,900,.09,5,5)};
const plates=g=>{g.fillStyle='#ddd';g.fillRect(0,0,256,256);grain(g,2600,.14,4,3);for(let i=0;i<46;i++){g.fillStyle=`rgba(${150+hash(i,3)*50|0},${80+hash(i,4)*30|0},45,${.12+hash(i,5)*.3})`;g.beginPath();g.ellipse(hash(i,1)*256,hash(i,2)*256,3+hash(i,6)*16,4+hash(i,7)*24,0,0,7);g.fill()}for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*64+(j&1)*32,y=j*64;g.strokeStyle='#555';g.lineWidth=3;g.strokeRect(x%256,y,64,64);g.fillStyle='#777';for(const[a,b]of[[8,8],[54,8],[8,54],[54,54]]){g.beginPath();g.arc((x+a)%256,y+b,3,0,7);g.fill()}}};
const rockT=g=>{g.fillStyle='#cfcfcf';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=2){const v=150+95*vn(1,y*.06,4)|0;g.fillStyle=`rgba(${v},${v},${v},.55)`;g.fillRect(0,y,256,2)}grain(g,3500,.17,5,2);g.strokeStyle='rgba(40,25,25,.5)';for(let i=0;i<9;i++){g.beginPath();let x=hash(i)*256,y=hash(i,2)*256;g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=hash(i,k)*40-20,y+=hash(k,i)*34);g.stroke()}};
const brick=g=>{g.fillStyle='#75695f';g.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=185+hash(i,j)*70|0;g.fillStyle=`rgb(${v},${v*.97|0},${v*.92|0})`;g.fillRect(i*64+(j&1)*32+2,j*32+2,60,28)}grain(g,2500,.15,4,3)};
const spots=g=>{g.fillStyle='#e2e2e2';g.fillRect(0,0,256,256);for(let i=0;i<260;i++){const v=120+hash(i)*135|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.beginPath();g.arc(hash(i,2)*256,hash(i,3)*256,2+hash(i,4)*9,0,7);g.fill()}grain(g,1200,.08,2,2)};
let tSkin,tWood,tCloth,tPlate,tRock,tBrick;
export const M={};
export function initMaterials(){
  tSkin=tex(spots);tWood=tex(planks);tCloth=tex(weave);tPlate=tex(plates);tRock=tex(rockT);tBrick=tex(brick);
  const m=(k,color,rough,metal=0,map=null,o={})=>{M[k]=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,map,bumpMap:map,bumpScale:map?1.2:0,...o});return M[k]};
  m('wood','#a8683c',.78,0,tWood);m('dark','#5c3a2a',.85,0,tWood);m('pale','#d3a878',.8,0,tWood);m('dead','#6f6a5c',.95,0,tWood);
  m('iron','#6b727c',.45,.75,tPlate);m('rust','#8d5338',.75,.45,tPlate);m('brass','#e0a64a',.26,.95);m('mirror','#ffd890',.08,1);
  m('rope','#c9a878',.95);m('stone','#c08a64',.92,0,tRock);m('strata','#c9764c',.95,0,tRock);m('brick','#d2a07a',.92,0,tBrick);
  m('skin','#94694f',.95,0,tSkin,{bumpScale:3});m('chitin','#98452f',.55,.05,tSkin,{bumpScale:3});m('iris','#d99a3a',.25,0,null,{emissive:'#a85a10',emissiveIntensity:.7});m('pants','#54463c',.95,0,tCloth);m('boot','#3a2a22',.8);m('hand','#8d5f45',.8);m('bone','#ecd9b0',.6);m('leaf','#5f8f48',.75,0,null,{side:T.DoubleSide});m('petal','#e58a9a',.6,0,null,{side:T.DoubleSide});m('pearl','#e6e3f4',.3,.1,null,{side:T.DoubleSide});
  m('salt','#eef0fa',.18,0,null,{flatShading:true});m('glass','#7fe0d0',.08,.1,null,{flatShading:true,emissive:'#1f8f88',emissiveIntensity:.55});
  m('gold','#ffc348',.12,.2,null,{flatShading:true,emissive:'#ff9a1f',emissiveIntensity:.75});m('teal','#8ff5e4',.15,.1,null,{flatShading:true,emissive:'#2fd6c0',emissiveIntensity:.8});
  m('lamp','#fff0c0',.5,0,null,{emissive:'#ffb347',emissiveIntensity:2.6});m('ember','#ff8a3c',.6,0,null,{emissive:'#ff4a12',emissiveIntensity:2});m('ghostly','#c8ffe0',.5,0,null,{emissive:'#3fe09a',emissiveIntensity:2.2});m('black','#17100f',.8);
  m('cloak','#5f7480',.9,0,tCloth);m('scarf','#c4552f',.9,0,tCloth);cloth(M.scarf,.35);cloth(m('cape','#5f7480',.92,0,tCloth,{side:T.DoubleSide}),.55);
  for(const[k,c]of[['ivory','#f6e6c4'],['red','#c8452c'],['green','#8a9a5c'],['slate','#6f8296'],['sun','#f0a83c'],['wine','#7c2f3c'],['torn','#4a4640'],['night','#5a5f9c'],['white','#ffffff']])cloth(m('c_'+k,c,.88,0,tCloth,{side:T.DoubleSide}),1);
  M.ghost=new T.MeshBasicMaterial({color:'#fff0d0',transparent:true,opacity:.35,depthWrite:false});
  M.wave=new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  M.jet=new T.MeshStandardMaterial({color:'#f3cf98',roughness:1,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide});
  M.bolt=new T.MeshBasicMaterial({color:'#e8f8ff',fog:false});M.ring=new T.MeshBasicMaterial({color:'#a8e4ff',transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide});
  M.dark0=new T.MeshBasicMaterial({color:'#0a0608'});M.bird=new T.MeshBasicMaterial({color:'#3a2630',side:T.DoubleSide});
}
// Tela que ondea: la amplitud crece lejos del borde sujeto
export const worn=src=>{const m=new T.MeshStandardMaterial().copy(src);cloth(m,1,true);return m};
function cloth(m,k,holes){
  m.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float cw=sin(uv.x*7.+uv.y*4.-uT*6.)*.6+sin(uv.x*13.-uv.y*9.-uT*9.)*.25;
    transformed+=normal*cw*${(.09*k).toFixed(3)}*(.35+uv.x)*(1.-abs(uv.y-.45));`);
    if(holes){s.uniforms.uW=U.wear;s.fragmentShader=`uniform float uW;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat hw=nn(vMapUv*7.)*.7+nn(vMapUv*22.)*.3,lim=uW*.52;if(hw<lim)discard;diffuseColor.rgb*=mix(1.,smoothstep(lim,lim+.12,hw),step(.01,uW)*.75);')}};
  m.customProgramCacheKey=()=>'cloth'+k+!!holes;
}

/* ---------- Herramientas de modelado ---------- */
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3();
class Kit{ // junta piezas por material para dibujar cada modelo con pocas llamadas
  constructor(name){this.parts=new Map();this.group=new T.Group();if(name)this.group.name=name}
  add(mat,geo,p=[0,0,0],r=[0,0,0],s=1){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    _s.set(...(Array.isArray(s)?s:[s,s,s]));g.applyMatrix4(_m.compose(_p.set(...p),_q.setFromEuler(_e.set(...r)),_s));
    if(!this.parts.has(mat))this.parts.set(mat,[]);this.parts.get(mat).push(g);return this;
  }
  rod(mat,a,b,r,r2=r,seg=6){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),seg);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));A.add(B).multiplyScalar(.5);return this.add(mat,g,A.toArray());
  }
  tube(mat,pts,r,seg=20,rs=6){return this.add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,rs))}
  sub(k,p=[0,0,0],r=[0,0,0]){const g=k.build();g.position.set(...p);g.rotation.set(...r);this.group.add(g);return this}
  build(shadow=true){
    for(const[mat,list]of this.parts){
      let n=0;for(const g of list)n+=g.attributes.position.count;
      const P=new Float32Array(n*3),N=new Float32Array(n*3),V=new Float32Array(n*2);let o=0;
      for(const g of list){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)V.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}
      const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('uv',new T.BufferAttribute(V,2));
      const me=new T.Mesh(G,mat);me.castShadow=me.receiveShadow=shadow;this.group.add(me);
    }
    this.parts.clear();return this.group;
  }
}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cyl=(a,b,h,s=12)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=8)=>new T.ConeGeometry(r,h,s),ball=(r,w=14,h=10)=>new T.SphereGeometry(r,w,h),torus=(r,t,a=PI*2,s=20)=>new T.TorusGeometry(r,t,7,s,a);
function grid(nu,nv,f,uvs=[1,1]){ // superficie paramétrica
  const P=[],V=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));V.push(i/nu*uvs[0],j/nv*uvs[1])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();return g;
}
function rocky(r,seed,amp=.35,fr=1.6,sq=[1,1,1]){
  const g=new T.SphereGeometry(r,22,16),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,n=1+(vn(x*fr+seed+9,y*fr+9,z*fr+9)-.5)*2*amp+(vn(x*fr*3+seed+9,y*fr*3+9,z*fr*3+9)-.5)*amp*.6;p.setXYZ(i,x*r*n*sq[0],y*r*n*sq[1],z*r*n*sq[2])}
  g.computeVertexNormals();return g;
}
const gem=(r,h,s=6)=>{const g=new T.LatheGeometry([[0,h],[r*.72,h*.72],[r,h*.1],[r*.8,0]].map(a=>new T.Vector2(...a)),s);return g};
// Casco: t va de popa a proa
const hullShape=(L,W,H,o)=>{const{stern=.72,rise=.5,back=.25,depth=H}=o;
  const w=t=>W/2*(t<.55?lerp(stern,1,sin(t/.55*PI/2)):Math.pow(Math.max(0,1-Math.pow((t-.55)/.45,2.1)),.72)),top=t=>H+rise*t*t*t+back*Math.pow(1-t,3),z=t=>L/2-t*L,keel=t=>top(t)-depth*(1-.55*Math.pow(t,5));return{w,top,z,keel}};
function hull(k,mat,L,W,H,o={}){
  const y0=o.y||0,s=hullShape(L,W,H,o);
  k.add(mat,grid(20,22,(u,v)=>{const a=(v-.5)*PI,w=s.w(u)+(u>.99?0:.02),d=s.top(u)-s.keel(u);return[Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.75)*w,y0+s.top(u)-d*Math.pow(cos(a),.8),s.z(u)]},[L/1.6,2]));
  k.add(o.deck||M.pale,grid(16,4,(u,v)=>[(.5-v)*2*s.w(u)*.97,y0+s.top(u)-.12*H,s.z(u)],[L/2,1]));
  k.add(mat,grid(1,8,(u,v)=>{const a=(v-.5)*PI;return[u*sin(a)*s.w(0)*1,y0+lerp(s.top(0)-.1,s.top(0)-(s.top(0)-s.keel(0))*Math.pow(cos(a),.8),u),L/2]}));
  for(const q of[-1,1]){const P=[];for(let i=0;i<=10;i++){const t=i/10*.985;P.push([q*s.w(t),y0+s.top(t)+.02,s.z(t)])}k.tube(o.rail||M.dark,P,o.railR||W*.035,24,5)}
  return s;
}
// Vela: esquinas en coordenadas u,v; se infla hacia la proa
const sail=(bw,tw,h,belly,shift=0)=>grid(10,10,(u,v)=>[(u-.5)*lerp(bw,tw,v)+shift*v,v*h,-belly*sin(u*PI)*sin((v*.85+.1)*PI)]);
const ski=(k,mat,x,L,r=.07)=>{const P=[[.09,L/2],[.05,L/4],[.05,-L/4],[.1,-L/2],[.3,-L/2-.3],[.62,-L/2-.42]];k.add(M.pale,grid(4,20,(u,v)=>{const t=v*(P.length-1.001),i=t|0,f=t-i,a=P[i],b=P[i+1];return[x+(u-.5)*r*4.6*(1-Math.pow(v,6)*.7),lerp(a[0],b[0],f)+.03,lerp(a[1],b[1],f)]}));k.add(M.pale,grid(4,20,(u,v)=>{const t=v*(P.length-1.001),i=t|0,f=t-i,a=P[i],b=P[i+1];return[x+(.5-u)*r*4.6*(1-Math.pow(v,6)*.7),lerp(a[0],b[0],f)-.03,lerp(a[1],b[1],f)]}));k.tube(mat,[[x,.12,L/2-.2],[x,.13,0],[x,.12,-L/2+.2]],r*.6,8,6)};
const flag=(mat,w,h)=>grid(8,4,(u,v)=>[u*w,(v-.5)*h*(1-u*.55),0]);

/* ---------- Iru, el piloto ---------- */
function pilot(){ // proporciones humanas: cabeza pequeña, piernas y brazos articulados
  const k=new Kit('pilot');
  for(const q of[-1,1]){const l=new Kit(q<0?'legL':'legR');l.rod(M.pants,[0,0,0],[q*.025,-.23,-.05],.05,.04,8);l.rod(M.pants,[q*.025,-.23,-.05],[q*.035,-.42,.03],.04,.03,8);l.add(M.boot,cyl(.036,.034,.13,8),[q*.034,-.37,.012]);l.add(M.boot,box(.062,.05,.15),[q*.036,-.445,-.012]);k.sub(l,[q*.055,.47,0])}
  const t=new Kit('torso');
  t.add(M.cloak,new T.LatheGeometry([[.135,-.19],[.118,-.08],[.086,.02],[.108,.17],[.128,.27],[.088,.325],[.042,.35]].map(a=>new T.Vector2(...a)),16),[0,0,0],[0,0,0],[1,1,.72]);
  t.add(M.boot,torus(.09,.013,PI*2,16),[0,.025,0],[PI/2,0,0],[1,.75,1]);t.add(M.brass,box(.03,.028,.012),[0,.025,-.075]);t.tube(M.boot,[[-.1,.29,-.05],[0,.17,-.09],[.09,.03,-.05]],.009,8,4);t.add(M.boot,box(.07,.075,.045),[.115,-.02,.01]);
  t.add(M.scarf,torus(.06,.026,PI*2,14),[0,.345,0],[PI/2,0,0],[1,.9,1]);
  const h=new Kit('head');h.add(M.cloak,ball(.066,14,12),[0,.065,.008],[0,0,0],[.95,1.2,1.12]);h.add(M.cloak,cone(.045,.12,10),[0,.115,.052],[1.05,0,0]);h.add(M.black,ball(.05,12,10),[0,.06,-.03],[0,0,0],[.88,1.12,.95]);h.add(M.hand,ball(.043,12,10),[0,.062,-.04],[0,0,0],[.85,1.1,.95]);h.add(M.scarf,ball(.046,12,8),[0,.035,-.042],[0,0,0],[.95,.62,.98]);for(const q of[-1,1]){h.add(M.brass,torus(.014,.004,PI*2,10),[q*.018,.075,-.081]);h.add(M.dark0,ball(.012,8,6),[q*.018,.075,-.078])}t.sub(h,[0,.36,0]);
  for(const q of[-1,1]){const a=new Kit(q<0?'armL':'armR');a.add(M.cloak,ball(.046,10,8));a.rod(M.cloak,[0,0,0],[q*.045,-.16,-.03],.04,.03,8);a.rod(M.cloak,[q*.045,-.16,-.03],[q*.01,-.2,-.19],.031,.022,8);a.add(M.boot,cyl(.025,.025,.05,8),[q*.013,-.196,-.17],[PI/2,0,0]);a.add(M.hand,ball(.023,8,6),[q*.008,-.202,-.21]);if(q>0)a.rod(M.rope,[.008,-.2,-.21],[-.05,.25,-1.1],.006,.006,4);t.sub(a,[q*.122,.285,0])}
  const c=new Kit('cape');c.add(M.cape,grid(12,12,(u,v)=>[(u-.5)*(.25+.2*v),-.66*v+.03*sin(u*PI),.055+.17*v+.022*sin(u*PI*5)*v-.05*Math.abs(u-.5)]));t.sub(c,[0,.32,0]);
  const s=new Kit('scarf');s.add(M.scarf,flag(M.scarf,.5,.08));t.sub(s,[.04,.35,.05],[0,-1.1,0]);return k.sub(t,[0,.47,0]);
}
/* ---------- Veleros ---------- */
export const SHIPS={
  comun(){
    const k=new Kit();hull(k,M.wood,3.6,1.15,.62,{y:.22,rise:.45});
    for(const q of[-1,1]){ski(k,M.dark,q*1.02,2.5);for(const z of[-.7,.7])k.rod(M.dark,[q*.4,.6,z],[q*1.02,.12,z],.045)}
    k.rod(M.dark,[0,.6,-.35],[0,2.75,-.35],.06,.035);
    const s=new Kit('sail');s.add(M.c_ivory,sail(2.1,.25,1.75,.42,.12),[0,.2,-.06]);s.rod(M.dark,[-1.08,.2,-.05],[1.08,.2,-.05],.035);s.add(M.scarf,flag(M.scarf,.6,.2),[0,2.02,0],[0,-.9,0]);k.sub(s,[0,.72,-.35]);
    k.rod(M.rope,[0,2.7,-.35],[0,1.2,-1.75],.012,.012,4);k.add(M.lamp,ball(.075),[.32,1,1.5]);k.rod(M.dark,[.32,.75,1.5],[.32,.95,1.5],.02);
    k.add(M.dark,box(.5,.24,.3),[0,.82,.35]);return k.sub(pilot(),[0,.74,1.05]).build();
  },
  veloz(){
    const k=new Kit();hull(k,M.dark,4.3,.72,.5,{y:.2,rise:.55,stern:.5,deck:M.wood,rail:M.brass});
    const f=new Kit();hull(f,M.dark,2.7,.26,.26,{rise:.3,stern:.3,rail:M.brass});const fl=f.build();for(const q of[-1,1]){const c=fl.clone();c.position.set(q*1.05,.02,.1);k.group.add(c);for(const z of[-.5,.8])k.tube(M.brass,[[q*.2,.55,z],[q*.65,.62,z],[q*1.05,.26,z]],.035,10)}
    k.rod(M.dark,[0,.5,-.4],[0,2.5,-.4],.05,.03);
    const s=new Kit('sail');for(const q of[-1,1])s.add(M.c_red,grid(10,10,(u,v)=>[q*(.05+u*1.05*sin(v*PI*.62+.35)),v*2+u*.35,-.3*sin(u*PI)*sin(v*PI)-.04]));for(const q of[-1,1])s.tube(M.brass,[[0,0,0],[q*.75,.75,0],[q*1.02,1.65,0],[q*.45,2.35,0]],.03,16);k.sub(s,[0,.6,-.4]);
    k.add(M.lamp,ball(.06),[0,.95,1.95]);return k.sub(pilot(),[0,.6,1.2]).build();
  },
  resistente(){
    const k=new Kit();hull(k,M.pale,3.7,1.65,.78,{y:.26,rise:.25,stern:.92,deck:M.wood,railR:.07});
    for(const q of[-1,1]){ski(k,M.dark,q*.72,3,.1);k.add(M.dark,cyl(.2,.2,.42,10),[q*.55,1.12,-.95]);k.add(M.rope,torus(.2,.025,PI*2,12),[q*.55,1.16,-.95],[PI/2,0,0])}
    for(const[z,w,h,n]of[[-.85,1.6,1.05,'sail'],[.1,1.95,1.3,'sail2']]){k.rod(M.dark,[0,.8,z],[0,1.3+h,z],.07,.05);const s=new Kit(n);s.add(M.c_green,sail(w,w*.86,h,.36),[0,0,-.08]);for(const y of[0,h])s.rod(M.dark,[-w*.52,y,-.05],[w*.52,y,-.05],.045);k.sub(s,[0,1.12,z])}
    k.add(M.leaf,ball(.16,8,6),[.6,1.12,.55]);k.add(M.leaf,ball(.13,8,6),[-.62,1.1,.4]);k.add(M.lamp,ball(.08),[-.5,1.3,1.65]);return k.sub(pilot(),[0,.92,1.25]).build();
  },
  acorazada(){
    const k=new Kit();hull(k,M.iron,3.8,1.35,.75,{y:.24,rise:.35,stern:.85,deck:M.dark,rail:M.brass,railR:.05});
    for(const q of[-1,1]){ski(k,M.iron,q*.98,2.7,.09);for(let i=0;i<4;i++){k.add(M.iron,cyl(.3,.3,.06,12),[q*(.68-(i===0?.12:0)),.92,-1+i*.68],[0,0,PI/2+q*.25]);k.add(M.brass,ball(.09,8,6),[q*(.72-(i===0?.12:0)),.93,-1+i*.68])}for(const z of[-.8,.8])k.rod(M.iron,[q*.5,.6,z],[q*.98,.14,z],.06)}
    k.add(M.brass,cone(.2,.9,8),[0,.72,-2.25],[-PI/2,0,0]);k.rod(M.iron,[0,.8,-.3],[0,2.45,-.3],.08,.06);
    const s=new Kit('sail');s.add(M.c_slate,sail(1.9,1.45,1.3,.34),[0,0,-.1]);for(const[y,w]of[[0,1],[1.3,.8]])s.rod(M.iron,[-w,y,-.05],[w,y,-.05],.045);s.add(M.brass,torus(.24,.05,PI*2,14),[0,.62,-.42]);k.sub(s,[0,1.02,-.3]);
    k.add(M.lamp,ball(.075),[0,1.05,1.85]);return k.sub(pilot(),[0,.88,1.1]).build();
  }
};
/* ---------- Barcos de guerra del desierto (unos 24 m de eslora) ---------- */
const cannon=(k,x,y,z,q,mat=M.iron)=>{k.add(mat,cyl(.34,.5,2.2,10),[x+q*.7,y,z],[0,0,-q*PI/2]);k.add(M.brass,torus(.4,.09,PI*2,12),[x+q*1.8,y,z],[0,PI/2,0]);k.add(M.dark0,cyl(.26,.26,.05,10),[x+q*1.86,y,z],[0,0,PI/2])};
const wheels=(k,W,L,n,r=1.6)=>{for(const q of[-1,1])for(let i=0;i<n;i++){const z=-L/2+i*L/(n-1);k.add(M.rust,torus(r,.3,PI*2,18),[q*W/2,r,z],[0,PI/2,0]);k.add(M.iron,cyl(.45,.45,.9,10),[q*W/2,r,z],[0,0,PI/2]);for(let s=0;s<4;s++)k.add(M.dark,box(.2,r*1.95,.2),[q*W/2,r,z],[s*PI/4,0,0])}};
export const WARSHIPS=[
  function atalaya(){ // fortaleza rodante
    const k=new Kit();hull(k,M.dark,25,9,5,{y:1.6,rise:3,back:1.5,stern:.9,railR:.25});wheels(k,9.4,17,5,1.8);
    const keep=(x,z,r,h)=>{k.add(M.brick,cyl(r*.88,r,h,16),[x,5.6+h/2,z]);k.add(M.brick,cyl(r*1.12,r*.95,1,16),[x,6+h,z]);for(let i=0;i<8;i++){const a=i*PI/4;k.add(M.brick,box(r*.42,.9,.5),[x+sin(a)*r*1.02,6.9+h,z+cos(a)*r*1.02],[0,a,0])}for(let i=0;i<4;i++){const a=i*PI/2+.4;k.add(M.lamp,box(.45,1.1,.2),[x+sin(a)*r*.96,5.6+h*.6,z+cos(a)*r*.96],[0,a,0])}};
    keep(0,3,3.1,9);keep(0,-6,2,4);keep(-2.6,9,1.5,5.5);keep(2.6,9,1.5,5.5);
    for(const q of[-1,1]){for(let i=0;i<4;i++)cannon(k,q*4,5,-5+i*3.6,q);const s=new Kit(q<0?'sail':'sail2');s.add(M.c_wine,sail(5.5,4,6,1.4),[0,0,0]);s.rod(M.dark,[-3,0,0],[3,0,0],.16);s.rod(M.dark,[-2.3,6,0],[2.3,6,0],.14);k.sub(s,[q*4.6,8,-1.4],[0,q*.35,0])}
    k.rod(M.dark,[0,15,3],[0,21,3],.2,.1);const f=new Kit('flag');f.add(M.c_wine,flag(0,4,1.8));return k.sub(f,[0,20,3]).build();
  },
  function solana(){ // galeón de espejos
    const k=new Kit();hull(k,M.wood,24,7.4,4.4,{y:1.4,rise:3.4,back:3.6,rail:M.brass,railR:.24});for(const q of[-1,1]){k.tube(M.brass,[[q*4,.3,9],[q*4.2,.2,0],[q*4,.3,-9],[q*4,2.4,-12]],.4,20,8);for(const z of[-6,0,6])k.rod(M.brass,[q*3,3,z],[q*4.1,.4,z],.24);for(let i=0;i<4;i++)cannon(k,q*3.2,4,-5+i*3.2,q,M.brass)}
    k.rod(M.brass,[0,5,0],[0,13,0],.6,.45,10);
    const s=new Kit('spin');for(let ring=0;ring<2;ring++)for(let i=0;i<14;i++){const a=(i+ring*.5)*PI/7,r=ring?4.3:6.4;s.add(M.mirror,ball(1,10,8),[cos(a)*r,sin(a)*r,ring*.5],[0,0,a],[ring?1.7:2.5,.78,.16])}s.add(M.brass,torus(3,.35,PI*2,28));s.add(M.mirror,ball(2.7,20,14),[0,0,.3],[0,0,0],[1,1,.3]);s.add(M.ember,ball(1.3,16,12),[0,0,.95],[0,0,0],[1,1,.4]);k.sub(s,[0,13,.8]);
    const f=new Kit('sail');f.add(M.c_sun,sail(6,2.5,5,1.2));f.rod(M.brass,[-3.2,0,0],[3.2,0,0],.15);k.rod(M.dark,[0,5,-7.5],[0,12,-7.5],.25,.15);return k.sub(f,[0,6.6,-7.6]).build();
  },
  function carrillon(){ // campanario navegante
    const k=new Kit();hull(k,M.dark,24,8.4,4.6,{y:1.5,rise:2.6,back:2,stern:.86,railR:.25});wheels(k,8.8,14,4,1.8);
    [[0,1,10,4.6],[0,-7,6,3.4],[0,8.6,7,3.6]].forEach(([x,z,h,w],i)=>{for(const q of[-1,1])k.add(M.brick,box(.95,h,2),[x+q*w/2,5.2+h/2,z]);k.add(M.brick,torus(w/2,.6,PI,16),[x,5.2+h,z]);k.add(M.brick,box(w+1.8,.7,2.4),[x,5.4,z]);k.add(M.brass,cone(.5,1.8,8),[x,6.4+h+w/2,z]);
      const b=new Kit('bell'+i),r=w*.34;b.add(M.brass,new T.LatheGeometry([[.05,0],[.45,-.08],[.6,-.5],[.7,-1.2],[1.05,-1.7],[1,-1.75],[.6,-1.2]].map(([a,c])=>new T.Vector2(a*r,c*r)),20));b.add(M.iron,ball(r*.24),[0,-r*1.7,0]);b.rod(M.iron,[0,.6,0],[0,-r*1.6,0],.08);k.sub(b,[x,5.2+h+w*.16,z])});
    for(const q of[-1,1]){for(let i=0;i<4;i++)cannon(k,q*3.8,4.6,-5+i*3.3,q);const s=new Kit(q<0?'sail':'sail2');s.add(M.c_red,sail(4.5,2.4,7,1.1),[0,0,0]);s.rod(M.dark,[-2.5,0,0],[2.5,0,0],.15);k.rod(M.dark,[q*5,5,3],[q*5.6,15,3],.2,.12);k.sub(s,[q*5.2,7,2.8],[0,q*.3,0])}
    return k.build();
  },
  function nacar(){ // dirigible lunar
    const k=new Kit();k.add(M.pearl,grid(30,24,(u,v)=>{const t=u*PI,a=v*PI*2,r=4.7*Math.pow(sin(t),.62)*(1+.035*Math.abs(sin(a*6)));return[cos(a)*r,15+sin(a)*r,-cos(t)*12]},[6,6]));
    for(const z of[-8,-4,0,4,8])k.add(M.brass,torus(4.72*Math.pow(Math.sqrt(1-z*z/144),.62),.13,PI*2,30),[0,15,z]);
    for(const a of[0,PI/2,PI,PI*1.5])k.add(M.c_night,grid(8,8,(u,v)=>[0,3+u*3.6*(1-v*.35),9+v*5-u*1.2]),[0,15,0],[0,0,a]);
    hull(k,M.dark,13,3.6,2.4,{y:5.4,rise:1.6,back:1,rail:M.brass,railR:.14});for(const q of[-1,1]){for(const z of[-4,0,4])k.rod(M.rope,[q*1.6,8,z],[q*3.2,11.8,z],.06,.06,4);for(let i=0;i<3;i++)cannon(k,q*1.3,7,-3+i*3,q,M.brass);
      const p=new Kit(q<0?'propL':'propR');for(let i=0;i<4;i++)p.add(M.brass,box(.4,3,.1),[0,0,0],[0,.4,i*PI/4]);p.add(M.brass,ball(.35));k.rod(M.brass,[q*1.6,7.4,5],[q*4,8,5.4],.15);k.sub(p,[q*4,8,5.7])}
    for(let i=0;i<8;i++){const x=(i%2?1:-1)*(1+hash(i)*2),z=-5+i*1.5,y=1.4+hash(i,2)*2.4;k.rod(M.rope,[x,6,z],[x,y,z],.05,.05,4);k.add(M.lamp,ball(.36,10,8),[x,y,z]);k.add(M.brass,cone(.42,.35,8),[x,y+.4,z])}
    k.add(M.lamp,ball(1.1,16,12),[0,15,-12.1]);return k.build();
  },
  function salmira(){ // rompehielos de sal
    const k=new Kit();hull(k,M.iron,24,8,4.4,{y:1,rise:3.6,back:1.4,deck:M.salt,rail:M.salt,railR:.4});
    for(let i=0;i<46;i++){const t=hash(i),q=i%2?1:-1,z=11-t*23,w=t<.55?3.9:3.9*(1-Math.pow((t-.55)/.45,2)),h=2+hash(i,2)*4.5;k.add(M.salt,gem(.55+hash(i,3)*.5,h),[q*w,2+hash(i,4)*3,z],[hash(i,5)*.5-.25,0,-q*(.35+hash(i,6)*.5)])}
    for(let i=0;i<9;i++)k.add(M.salt,gem(.7,6-Math.abs(i-4)*.7),[(i-4)*.55,4.6,-11.5],[-1.1+Math.abs(i-4)*.07,0,-(i-4)*.16]);
    for(let i=0;i<7;i++){const a=i/6*PI-PI/2;k.add(M.glass,gem(.8,8+cos(a)*6),[sin(a)*2.4,5.4,5+cos(a)],[.12,0,-sin(a)*.42])}
    for(const[z,h,n]of[[-3,9,'sail'],[1.2,11,'sail2']]){k.rod(M.iron,[0,5,z],[0,6+h,z],.3,.15);const s=new Kit(n);s.add(M.c_white,sail(7.6,4,h-1.5,1.5));s.rod(M.iron,[-4,0,0],[4,0,0],.18);s.rod(M.iron,[-2.2,h-1.5,0],[2.2,h-1.5,0],.15);k.sub(s,[0,6.2,z-.2])}
    for(const q of[-1,1])for(let i=0;i<3;i++)cannon(k,q*3.5,4,-3+i*3.6,q);return k.build();
  },
  function cornisa(){ // ariete del cañón
    const k=new Kit();hull(k,M.rust,23,9,5,{y:1.7,rise:1.2,back:1,stern:.95,rail:M.iron,railR:.35,deck:M.dark});wheels(k,9.6,16,4,2.2);
    for(const q of[-1,1]){const P=[];for(let i=0;i<=26;i++){const t=i/26,a=-1.2+t*7,r=4.6*(1-t*.7);P.push([q*(3+t*4.6),6.4+sin(a)*r,-8.5-cos(a)*r])}k.tube(M.bone,P,1.05,60,10);k.tube(M.bone,P.slice(17),.7,24,8);for(let i=2;i<22;i+=3)k.add(M.brass,torus(1.12,.13,PI*2,14),P[i],[0,(i/26*7-1.2)*0+PI/2,0]);for(let i=0;i<3;i++)cannon(k,q*4.1,5,-1+i*3.6,q)}
    k.add(M.iron,rocky(3.6,4,.16,1.4,[1.05,.95,1]),[0,6,-9]);for(const q of[-1,1]){k.add(M.ember,ball(.55),[q*1.5,6.9,-12.2]);k.add(M.iron,box(2,.5,1),[q*1.5,7.7,-12],[0,0,-q*.3])}
    k.add(M.iron,box(5.6,3.4,7),[0,8,4]);k.add(M.lamp,box(4.6,.7,.2),[0,8.4,.45]);k.add(M.lamp,box(4.6,.7,.2),[0,8.4,7.55]);
    for(const[x,z,h]of[[-1.6,3,6],[1.6,3,6],[0,6,8]]){k.add(M.rust,cyl(.7,.9,h,12),[x,9.6+h/2,z]);k.add(M.brass,torus(.75,.16,PI*2,14),[x,9.6+h,z],[PI/2,0,0]);k.add(M.ember,cyl(.55,.55,.1,12),[x,9.6+h,z])}
    return k.build();
  },
  function marea(){ // pecio que sigue navegando
    const k=new Kit(),s=hullShape(25,8.6,5,{rise:4.5,back:4,stern:.7});hull(k,M.dead,25,8.2,2.4,{y:1.2,rise:4,back:3.4,rail:M.dead,railR:.2,deck:M.dead});
    for(let i=0;i<13;i++){const t=.05+i*.072,w=s.w(t),h=hash(i)*1.6;for(const q of[-1,1])if(hash(i,q)>.14)k.tube(M.dead,[[q*w*.6,2.6,s.z(t)],[q*w*1.06,4.6,s.z(t)],[q*w*1.02,7+h,s.z(t)+.3]],.24,10)}
    for(const[z,h,n]of[[-5.5,11,'sail'],[1,15,'sail2'],[7.5,10,'sail3']]){k.rod(M.dead,[0,3,z],[hash(z)*1.4-.7,3+h,z],.34,.16);const c=new Kit(n);for(let i=0;i<6;i++){const u=(i-2.5)*1.25;c.add(M.c_torn,sail(1.35,1.2,h*(.35+hash(i,z)*.3),.4),[u,h*.72-h*(.35+hash(i,z)*.3),0])}c.rod(M.dead,[-4.2,h*.72,0],[4.2,h*.72,0],.2);k.sub(c,[0,3.4,z-.3])}
    for(const q of[-1,1]){for(let i=0;i<3;i++)cannon(k,q*3.6,3.6,-4+i*4,q,M.rust);k.add(M.ghostly,ball(.55),[q*3.2,8.2,10.6]);k.rod(M.iron,[q*3.2,6,10.6],[q*3.2,9,10.6],.12);const a=anchorKit('anchor'+(q<0?'L':'R'));k.sub(a,[q*4.6,5.4,-7]);}
    for(let i=0;i<7;i++)k.add(M.ghostly,ball(.2,8,6),[hash(i)*5-2.5,3.8+hash(i,2),9-i*3]);k.add(M.bone,rocky(1.3,8,.15,1.5,[1,1.2,1]),[0,7.6,-12.6]);for(const q of[-1,1])k.add(M.ghostly,ball(.28),[q*.5,7.9,-13.8]);return k.build();
  },
  function loto(){ // barcaza jardín
    const k=new Kit();hull(k,M.pale,24,10,3.6,{y:1.2,rise:1.8,back:1.8,stern:.92,railR:.3,rail:M.brass});for(const q of[-1,1])k.tube(M.dark,[[q*3.6,.3,10],[q*3.8,.2,0],[q*3.6,.3,-10],[q*3.6,2.2,-12.6]],.42,20,8);
    const p=new Kit('bloom');for(let r=0;r<3;r++)for(let i=0;i<10;i++){const a=(i+r*.5)*PI/5,tilt=.95-r*.33;p.add(M.petal,grid(6,8,(u,v)=>{const w=sin(Math.min(1,v*1.05)*PI*.82+.3)*1.35*(1-r*.13);return[(u-.5)*2*w,v*(6.4-r*.5)*cos(tilt*v*.8),-v*(6.4-r*.5)*sin(tilt*v*.8)-Math.pow((u-.5)*2,2)*-.6]}),[sin(a)*-1.3,0,cos(a)*-1.3],[0,a,0])}p.add(M.gold,ball(1.5,14,10),[0,1.8,0],[0,0,0],[1,.8,1]);k.sub(p,[0,4.6,2]);
    for(const[x,z]of[[-3,-6.5],[3,-6.5],[-3.4,9],[3.4,9]]){const g=palmKit(3+x);k.group.add(g);g.scale.setScalar(1.25);g.position.set(x,4,z);g.name='palm'}
    for(let i=0;i<26;i++){const t=i/26,q=i%2?1:-1,z=11-t*20,l=1+hash(i)*2.4;k.tube(M.leaf,[[q*4.5,4.5,z],[q*5.2,4.2,z],[q*5.2,4.2-l,z+.2]],.13,8,5);k.add(M.petal,ball(.24,8,6),[q*5.2,4.2-l,z+.2])}
    for(const q of[-1,1])for(let i=0;i<3;i++)cannon(k,q*4.4,3.6,-4+i*4,q,M.brass);k.rod(M.dark,[0,4,-9],[0,11,-9],.22,.14);const s=new Kit('sail');s.add(M.c_green,sail(6.4,4,5.4,1.3));s.rod(M.dark,[-3.4,0,0],[3.4,0,0],.16);return k.sub(s,[0,5.4,-9.2]).build();
  }];
/* ---------- Obstáculos vivos ---------- */
function anchorKit(n){const k=new Kit(n||'swing');k.add(M.iron,torus(.32,.09,PI*2,12),[0,-.2,0]);k.rod(M.iron,[0,-.5,0],[0,-2.4,0],.13);k.rod(M.iron,[-.6,-.85,0],[.6,-.85,0],.1);k.tube(M.iron,[[-1,-1.55,0],[-.8,-2.1,0],[0,-2.5,0],[.8,-2.1,0],[1,-1.55,0]],.16,18,7);for(const q of[-1,1])k.add(M.iron,cone(.26,.5,4),[q*1,-1.4,0]);return k}
function palmKit(v=0){
  const k=new Kit(),l=1+hash(v,3)*.5;k.tube(M.dead,[[0,0,0],[.15*l,1.4,0],[.1,2.8,.1],[-.1,4,.1]],.2,16,8);for(let i=0;i<8;i++)k.add(M.dark,torus(.2,.035,PI*2,8),[.13*sin(i*.45),.4+i*.45,0],[PI/2,0,0]);
  const c=new Kit('crown');for(let i=0;i<11;i++){const a=i*PI*2/11+v;c.add(M.leaf,grid(4,10,(u,t)=>{const r=t*2.5;return[(u-.5)*.75*sin(Math.min(1,t+.12)*PI*.95),sin(t*2.4)*.75-t*t*1.1-Math.abs(u-.5)*.3,-r]}),[0,0,0],[0,a,0])}for(let i=0;i<4;i++)c.add(M.gold,ball(.15,8,6),[sin(i*1.6)*.25,-.15,cos(i*1.6)*.25]);return k.sub(c,[-.1,4,.1]).build();
}
const eye=(k,x,y,z,r)=>{r*=.72;k.add(M.black,ball(r*1.2,10,8),[x,y,z]);k.add(M.iris,ball(r*.8,10,8),[x,y,z+r*.6]);k.add(M.dark0,ball(r*.4,6,6),[x,y,z+r*1.2],[0,0,0],[.35,1.4,.6]);k.add(M.skin,ball(r*1.5,10,6),[x,y+r*.75,z-r*.1],[.25,0,-Math.sign(x)*.3],[1.15,.55,1.1])}; // miran hacia el jugador (+Z)
export const KINDS={
  rock:v=>{ // galápago de roca: despierta y se pone en pie
    const k=new Kit(),b=new Kit('body');b.add(M.stone,rocky(1.35,v*7+1,.42,1.5,[1,1.05,.95]),[0,1.35,0]);b.add(M.stone,rocky(.8,v*5+3,.4,1.7),[.5-v*.4,2.45,-.2]);b.add(M.stone,rocky(.55,v+9,.4,1.8),[-.6+v*.3,3,.1]);for(let i=0;i<5;i++)b.add(M.leaf,cone(.07,.5,4),[hash(i,v)*1.6-.8,2.9+hash(v,i)*.5,.3],[hash(i)*.6-.3,0,hash(i,2)*.6-.3]);
    const h=new Kit('head');h.add(M.skin,rocky(.46,v,.15,1.6,[1.05,.85,1.2]));eye(h,-.24,.16,.36,.1);eye(h,.24,.16,.36,.1);b.sub(h,[0,.85,1.15]);k.sub(b);
    for(let i=0;i<4;i++){const l=new Kit('leg'+i);l.add(M.skin,cyl(.27,.34,.9,9),[0,-.35,0]);for(const q of[-1,0,1])l.add(M.bone,cone(.07,.2,5),[q*.17,-.78,.28],[1.4,0,0]);k.sub(l,[i%2?.95:-.95,.75,i<2?.65:-.65])}return k.build()},
  spire:v=>{const k=new Kit('grow');for(let i=0;i<9;i++){const a=i*2.4,r=i?.28+hash(i,v)*.42:0,h=i?1.2+hash(i,v+3)*2:4.6;k.add(M.glass,gem(i?.24:.5,h),[cos(a)*r,-.1,sin(a)*r],[sin(a)*r*.75,0,-cos(a)*r*.75])}const g=new Kit(),o=new Kit('orbit');for(let i=0;i<5;i++)o.add(M.teal,new T.OctahedronGeometry(.12),[cos(i*1.26)*1,2.2+sin(i*2)*.7,sin(i*1.26)*1]);return g.sub(k).sub(o).build()},
  salt:v=>{ // flor de sal: abre los prismas al acercarte
    const k=new Kit();k.add(M.salt,rocky(.8,v,.3,2,[1.3,.5,1.3]),[0,.2,0]);for(let i=0;i<8;i++){const p=new Kit('petal'+i),h=2+hash(i,v)*1.7;p.add(M.salt,gem(.36+hash(i,v+2)*.14,h));k.sub(p,[sin(i*PI/4)*.55,.1,cos(i*PI/4)*.55],[0,i*PI/4,0])}const c=new Kit('core');c.add(M.gold,ball(.32,8,6),[0,1,0]);return k.sub(c).build()},
  hull:v=>{const k=new Kit(),s=hullShape(7,3.6,2.6,{rise:2,stern:.6}),b=new Kit('body');for(let i=0;i<9;i++){const t=.12+i*.1,w=s.w(t);for(const q of[-1,1])if(hash(i,q+v)>.2)b.tube(M.dead,[[0,-.4,s.z(t)*.55],[q*w*.9,.7,s.z(t)*.55],[q*w*1.05,2.2+hash(i,v)*1.1,s.z(t)*.55]],.11,9,5)}for(let j=0;j<5;j++)for(const q of[-1,1])if(hash(j,q+v*3)>.25)b.tube(M.dead,[0,.25,.5,.75,.97].map(t=>[q*s.w(t)*(.72+j*.075),.2+j*.42+s.top(t)*.12,s.z(t)*.55]),.12,16,5);
    b.rod(M.dead,[0,.6,.3],[.6,4.2,.4],.15,.08);k.sub(b,[0,0,0],[.12,v?.7:-.6,.28]);const f=new Kit('sail');f.add(M.c_torn,sail(1.5,1,1.7,.35));k.sub(f,[.3,1.9,.45],[0,0,-.16]);
    for(let i=0;i<5;i++)k.sub(birdKit('bird'+i),[hash(i,v)*2-1,2.6+hash(i,2)*.8,hash(i,5)-.4]);return k.build()},
  mast:v=>{const k=new Kit('lean');k.rod(M.dead,[0,-.5,0],[.5,5.6,0],.2,.09);k.rod(M.dead,[-1.2,3.9,0],[1.7,4.5,0],.09);const f=new Kit('sail');for(let i=0;i<4;i++)f.add(M.c_torn,sail(.68,.62,1.5+hash(i,v)*1.6,.25),[-.85+i*.68,-1.5-hash(i,v)*1.6,0]);k.sub(f,[.3,4.2,0],[0,0,.2]);const w=new Kit();for(let i=0;i<3;i++)k.rod(M.rope,[.5,5.5,0],[cos(i*2.1)*1.6,0,sin(i*2.1)*1.6],.02,.02,4);return w.sub(k).sub(birdKit('bird0'),[.5,5.8,0]).build()},
  palm:palmKit,
  cliff:v=>{const k=new Kit();for(let i=0;i<5;i++)k.add(M.strata,rocky(2.6-i*.32,v*9+i,.26,1.3,[1.05,.62,1.05]),[hash(i,v)*1.3-.6,.8+i*2.3,hash(v,i)*1.2-.6]);return k.build()},
  thorn:v=>{ // espinal: salta de la arena y cierra las pinzas
    const k=new Kit(),b=new Kit('body');b.add(M.chitin,rocky(1,3,.12,2,[1.25,.62,1]),[0,.75,0]);for(let i=0;i<11;i++){const a=(i-5)*.27;b.add(M.bone,cone(.11,.85+cos(a)*.5,6),[sin(a)*1.05,1.05+cos(a)*.3,-.1-(i%2)*.35],[-.15,0,-a*.9])}
    for(const[x,y,r]of[[-.42,.98,.13],[.42,.98,.13],[-.16,1.12,.1],[.16,1.12,.1]])eye(b,x,y,.82,r,M.ember);b.add(M.black,ball(.42,12,8),[0,.6,.78],[0,0,0],[1.3,.45,.5]);for(let i=0;i<6;i++)b.add(M.bone,cone(.05,.2,5),[-.4+i*.16,.68,1],[PI,0,0]);k.sub(b);
    for(const q of[-1,1]){const c=new Kit(q<0?'clawL':'clawR');c.tube(M.chitin,[[0,0,0],[q*.5,.35,.2],[q*.75,.15,.7]],.17,10,7);c.add(M.chitin,ball(.32,10,8),[q*.72,.15,.95],[0,0,0],[.8,.7,1.3]);c.add(M.bone,cone(.12,.6,6),[q*.58,.2,1.4],[1.4,0,q*.2]);c.add(M.bone,cone(.12,.6,6),[q*.88,.1,1.4],[1.4,0,-q*.2]);k.sub(c,[q*.95,.7,.2]);for(let i=0;i<3;i++){const l=new Kit('leg'+(i+(q>0?3:0)));l.tube(M.chitin,[[0,0,0],[q*.6,.45,0],[q*1,-.55,0]],.08,10,6);k.sub(l,[q*.85,.6,-.5+i*.35])}}return k.build()},
  geyser:v=>{const k=new Kit();k.add(M.stone,new T.LatheGeometry([[1.25,0],[.95,.4],[.62,.75],[.5,.72],[.42,.2]].map(a=>new T.Vector2(...a)),14));for(let i=0;i<3;i++){const j=new Kit('jet'+i);j.add(M.jet,new T.CylinderGeometry(.95-i*.2,.34,4.4-i*.4,12,1,true),[0,2.4,0]);const g=j.build(false);k.group.add(g)}return k.build()},
  ray:v=>{const k=new Kit(),b=new Kit('body');b.add(M.skin,ball(.5,14,10),[0,0,0],[0,0,0],[1,.45,1.7]);b.tube(M.skin,[[0,0,-.7],[0,.05,-1.3],[0,.15,-2]],.05,10,5);eye(b,-.22,.14,.62,.075);eye(b,.22,.14,.62,.075);for(const q of[-1,1]){b.add(M.bone,cone(.06,.35,5),[q*.2,.05,.95],[1.4,0,0]);const w=new Kit(q<0?'wingL':'wingR');w.add(M.c_wine,grid(8,6,(u,t)=>[q*u*1.65,-.1*u*u,(t-.5)*1.5*(1-u*.85)-u*.35]));b.sub(w,[q*.25,0,0])}return k.sub(b).build()},
  bolt:v=>{const k=new Kit(),r=new Kit('ring');r.add(M.ring,new T.RingGeometry(.75,1.1,28),[0,.12,0],[-PI/2,0,0]);r.add(M.ring,new T.CircleGeometry(.4,20),[0,.12,0],[-PI/2,0,0]);const b=new Kit('flash');let p=[0,0,0];for(let i=0;i<9;i++){const n=[(hash(i,v)-.5)*3,(i+1)*3.4,(hash(v,i)-.5)*2];b.rod(M.bolt,p,n,.09,.09,5);p=n}const g=new Kit('spike');for(let i=0;i<6;i++){const a=i*1.1;g.add(M.glass,gem(.3,i?1.6+hash(i)*1.2:3.6,5),[cos(a)*.3*(i>0),0,sin(a)*.3*(i>0)],[sin(a)*.4*(i>0),0,-cos(a)*.4*(i>0)])}k.group.add(r.build(false),b.build(false));return k.sub(g).build()},
  shell:v=>{const k=new Kit('spin');k.add(M.iron,rocky(.85,2,.1,2),[0,.95,0]);for(let i=0;i<8;i++){const a=i*PI/4;k.add(M.ember,cone(.16,.5,6),[cos(a)*.9,.95+sin(a)*.9,0],[0,0,a-PI/2])}k.add(M.ember,torus(.86,.07,PI*2,20),[0,.95,0],[0,PI/2,0]);return new Kit().sub(k).build()},
  flare:v=>{const k=new Kit('spin');for(let i=0;i<10;i++){const a=i*PI/5;k.add(M.mirror,cone(.24,.75,4),[cos(a)*.95,sin(a)*.95,0],[0,0,a-PI/2])}k.add(M.ember,ball(.68,16,12),[0,0,0],[0,0,0],[1,1,.45]);k.add(M.brass,torus(.74,.1,PI*2,22));return new Kit().sub(k,[0,1.2,0]).build()},
  ram:v=>{const k=new Kit('spin');k.add(M.dark,cyl(.85,.85,1.5,16),[0,0,0],[0,0,PI/2]);for(const x of[-.7,0,.7]){k.add(M.iron,torus(.88,.09,PI*2,20),[x,0,0],[0,PI/2,0]);for(let i=0;i<8;i++){const a=i*PI/4+x;k.add(M.iron,cone(.13,.42,5),[x,cos(a)*1.05,sin(a)*1.05],[a,0,0])}}return new Kit().sub(k,[0,1.15,0]).build()},
  anchor:v=>{const k=new Kit(),s=anchorKit('swing');for(let i=0;i<9;i++)s.add(M.iron,torus(.17,.05,PI*2,8),[0,.1+i*.28,0],[0,i%2*PI/2,0],[.8,1.2,1]);return k.sub(s,[0,2.75,0]).build()},
  seed:v=>{const k=new Kit('spin');k.add(M.petal,rocky(.75,5,.08,2,[1,1.15,1]),[0,.9,0]);for(let i=0;i<7;i++){const a=i*.9;k.add(M.leaf,cone(.16,.8,4),[cos(a)*.35,1.75,sin(a)*.35],[sin(a)*.8,0,-cos(a)*.8])}k.add(M.gold,torus(.77,.08,PI*2,18),[0,.9,0],[PI/2,0,0]);return new Kit().sub(k).build()},
  spark:v=>{const k=new Kit();k.add(M.brass,cone(.42,.4,8),[0,1.5,0]);k.add(M.lamp,ball(.46,14,10),[0,1,0]);k.add(M.brass,torus(.47,.06,PI*2,16),[0,1,0]);k.add(M.brass,cone(.3,.45,8),[0,.45,0],[PI,0,0]);const c=new Kit('chute');c.add(M.c_night,new T.SphereGeometry(1,14,6,0,PI*2,0,PI*.42),[0,2.4,0]);for(let i=0;i<5;i++)c.rod(M.rope,[cos(i*1.26)*.9,2.7,sin(i*1.26)*.9],[0,1.6,0],.015,.015,3);return k.sub(c).build()},
  wave:v=>{const k=new Kit();for(let i=0;i<4;i++)k.add(M.wave,torus(.45+i*.28,.055,PI,18),[0,.1,0]);k.add(M.wave,new T.PlaneGeometry(1.7,.35),[0,.2,0]);const g=k.build(false);return g},
  tomb:v=>{const k=new Kit();for(let i=0;i<4;i++)k.add(M.brick,box(4.8-i*.4,.25,2.6-i*.35),[0,.12+i*.25,0]);for(const q of[-1,1]){k.add(M.brick,cyl(.42,.5,3.2,12),[q*1.35,2.4,.2]);k.add(M.brick,box(1.15,.35,1.1),[q*1.35,4.1,.2]);k.add(M.lamp,ball(.2),[q*1.35,2.6,.78]);k.add(M.brass,cone(.24,.4,8),[q*1.35,2.35,.75],[PI,0,0])}k.add(M.brick,box(4.2,.8,1.3),[0,4.6,.1]);k.add(M.brick,cone(2.5,1.3,4),[0,5.6,.1],[0,PI/4,0],[1,1,.4]);k.add(M.brass,ball(.45,14,10),[0,4.7,.75],[0,0,0],[1,1,.35]);const g=new Kit('glow');g.add(M.gold,new T.PlaneGeometry(1.9,3.1),[0,2.4,.1]);return k.sub(g).build()},
  column:v=>{const k=new Kit(),h=v===2?2.6:6.5;k.add(M.brick,cyl(.62,.72,h,14),[0,h/2,0]);k.add(M.brick,box(1.8,.45,1.8),[0,.22,0]);if(v<2)k.add(M.brick,box(1.7,.5,1.7),[0,h,0]);else k.add(M.stone,rocky(.7,6,.3,2,[1,.5,1]),[0,h,0]);return k.build()},
  orb:v=>{const k=new Kit('spin');k.add(M.gold,new T.IcosahedronGeometry(.5,0));k.add(M.brass,torus(.75,.05,PI*2,24),[0,0,0],[.6,0,0]);k.add(M.brass,torus(.75,.05,PI*2,24),[0,0,0],[-.6,.9,0]);return new Kit().sub(k,[0,.7,0]).build()},
  shard:v=>{const k=new Kit('spin');k.add(M.gold,new T.OctahedronGeometry(.4),[0,0,0],[0,0,0],[.72,1.25,.72]);return new Kit().sub(k,[0,.55,0]).build()},
  heart:v=>{const k=new Kit('spin');k.add(M.teal,new T.OctahedronGeometry(.45),[0,0,0],[0,0,0],[.9,1.1,.5]);k.add(M.brass,torus(.62,.06,PI*2,22));return new Kit().sub(k,[0,.8,0]).build()}
};
KINDS.prism=KINDS.salt;
KINDS.ramp=v=>{const k=new Kit();for(let i=0;i<7;i++){const a=i/6;k.add(i%2?M.wood:M.pale,box(2.7,.12,.62),[0,.12+a*a*1.15,1.7-i*.56],[.12+a*.5,0,hash(i)*.04-.02])}for(const q of[-1,1]){k.tube(M.dark,[[q*1.3,.1,1.9],[q*1.3,.35,.2],[q*1.3,1.4,-1.8]],.08,12,6);k.rod(M.dark,[q*1.2,0,-1.6],[q*1.2,1.2,-1.6],.08);k.rod(M.dark,[q*1.45,0,1.6],[q*1.45,2,1.6],.045);const f=new Kit(q<0?'flag':'flag2');f.add(M.c_sun,flag(0,.8,.42));k.sub(f,[q*1.45,1.8,1.6])}const g=new Kit('chev');for(let i=0;i<2;i++)for(const q of[-1,1])g.add(M.teal,box(.75,.05,.16),[q*.27,.32+i*.36,.65-i*1],[.35,q*.7,0]);return k.sub(g).build()};
KINDS.fork=v=>{const k=new Kit();for(let i=0;i<4;i++)k.add(M.strata,rocky(2-i*.32,i+3,.28,1.4,[.85,.75,2.2]),[0,.6+i*1.5,-2]);k.rod(M.dark,[0,0,1.8],[0,6,1.8],.12,.08);const c=new Kit('danger'),t=new Kit('calm');c.add(M.dark,box(2,.75,.12),[1.1,4.9,1.9],[0,0,.06]);for(let i=0;i<3;i++)c.add(M.gold,new T.OctahedronGeometry(.2),[.55+i*.5,4.9,2.05],[0,0,0],[.7,1.2,.7]);c.add(M.ember,ball(.26),[2.3,4.9,1.9]);t.add(M.pale,box(2,.75,.12),[1.1,3.8,1.9],[0,0,-.05]);t.add(M.leaf,cone(.24,.5,6),[.8,3.8,2.02]);t.add(M.leaf,cone(.2,.42,6),[1.3,3.8,2.02]);t.add(M.teal,ball(.2),[2.3,3.8,1.9]);return k.sub(c).sub(t).build()};
function birdKit(n){const k=new Kit(n);for(const q of[-1,1]){const w=new Kit(q<0?'wl':'wr'),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.12,0,0,.14,q*.5,.04,.1],3));g.computeVertexNormals();w.add(M.bird,g);k.sub(w)}return k}
export const bird=()=>birdKit('b').build();
// Paisaje lejano
export const LANDMARKS={
  mesa:v=>{const k=new Kit();k.add(M.strata,cyl(9+hash(v)*5,14+hash(v)*5,16+hash(v,2)*12,9,4),[0,7,0]);k.add(M.strata,cyl(5,9,9,8),[12,4,4]);return k.build(false)},
  ruin:v=>{const k=new Kit();for(let i=0;i<7;i++){const h=5+hash(i,v)*12;k.add(M.brick,cyl(1.1,1.3,h,10),[i*4-12,h/2,0]);k.add(M.brick,box(3.2,1,3.2),[i*4-12,h,0])}k.add(M.brick,box(9,1.4,3),[-8,13,0],[0,0,.05]);return k.build(false)},
  obelisk:v=>{const k=new Kit();k.add(M.brick,cyl(1.3,2.4,26,4),[0,13,0]);k.add(M.brass,cone(1.9,2.6,4),[0,27.2,0]);k.add(M.brick,box(8,2,8),[0,1,0]);return k.build(false)},
  arch:v=>{const k=new Kit();k.tube(M.strata,[[-13,-2,0],[-11,10,0],[-3,18,1],[6,16,0],[11,7,0],[13,-2,0]],3,26,9);return k.build(false)},
  ribs:v=>{const k=new Kit();for(let i=0;i<8;i++){const h=15-Math.abs(i-3)*2;for(const q of[-1,1])k.tube(M.bone,[[q*5,0,i*4-14],[q*8,h*.6,i*4-14],[q*3,h,i*4-14]],.55,14,6)}k.tube(M.bone,[[0,1,-18],[0,1.6,0],[0,1,18]],.9,16,7);return k.build(false)}
};
// Astillas que asoman cuando el casco está dañado
export const splinters=()=>{const k=new Kit('dano');for(let i=0;i<9;i++){const q=i%2?1:-1;k.add(M.dead,box(.5+hash(i)*.4,.05,.12),[q*(.42+hash(i,2)*.2),.55+hash(i,3)*.35,-1+i*.24],[hash(i,4)*1.4-.7,q*(.5+hash(i,5)*.8),q*(.3+hash(i,6))])}k.rod(M.dead,[.1,.8,-.3],[.75,1.5,-.1],.03,.012);return k.build()};
// Zancudo: gigante tranquilo de seis patas con un jardín en el lomo
export const strider=()=>{const k=new Kit(),b=new Kit('body');b.add(M.stone,rocky(9,11,.2,1.6,[1,.42,1.35]),[0,0,0]);b.add(M.skin,rocky(7,5,.1,1.4,[1,.45,1.3]),[0,-2.4,0]);for(let i=0;i<9;i++)b.add(M.leaf,rocky(1.6+hash(i)*1.4,i,.3,2,[1,.8,1]),[hash(i,2)*9-4.5,3.4+hash(i,3),hash(i,4)*14-7]);b.tube(M.skin,[[0,-1,-10],[0,1,-15],[0,-4,-19],[0,-12,-20]],1.1,24,8);b.add(M.skin,rocky(1.9,7,.12,1.6,[.8,.8,1.7]),[0,-13,-21]);for(let i=0;i<4;i++)b.tube(M.bone,[[i*.6-.9,-13.5,-22.5],[i*.7-1,-17,-23],[i*.8-1.2,-20-i,-22]],.12,8,4);
  for(let i=0;i<6;i++){const q=i%2?1:-1,l=new Kit('leg'+i);l.tube(M.skin,[[0,0,0],[q*5,6,0],[q*9,-6,0],[q*9.5,-22,.6],[q*9,-40,0]],.62,30,7);l.add(M.stone,ball(1.1,10,8),[q*8.2,-3,0]);b.sub(l,[q*6,-1.5,(((i/2)|0)-1)*8])}return k.sub(b,[0,40,0]).build(false)};
// El reloj roto de la historia
export const farMat=new T.ShaderMaterial({uniforms:{uH:{value:new T.Color()},uT:{value:new T.Color()},uL:{value:new T.Color()},uK:{value:.5}},toneMapped:false,side:T.DoubleSide,
  vertexShader:'varying vec3 vN;varying float vY;attribute float aK;varying float vK;void main(){vK=aK;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform vec3 uH,uT,uL;uniform float uK;varying vec3 vN;varying float vY,vK;void main(){float l=clamp(dot(normalize(vN),normalize(vec3(.7,.5,.5)))*.5+.5,0.,1.);vec3 c=mix(mix(uT,uH,.3)*.8,mix(uH,uL,.6),l*.75);c*=.93+.07*step(.12,fract(vY*.23))+.05*sin(vY*1.7);c=mix(uH,c,uK*smoothstep(-6.,34.,vY));gl_FragColor=vec4(mix(c,uL*1.08,vK),1.);}'});
export const clock=()=>{const k=new Kit(),L=new T.LatheGeometry([[26,4],[27,14],[22,28],[10,40],[3,47]].map(a=>new T.Vector2(...a)),28),H=new T.LatheGeometry([[3,49],[11,57],[23,69],[27,82],[25,93]].map(a=>new T.Vector2(...a)),24,.7,4.3),n={x:1};
  k.add(farMat,L);k.add(farMat,H);for(const[y,r]of[[2,31],[48,9],[96,31]])k.add(farMat,torus(r,2.6,y>90?PI*1.45:PI*2,40),[0,y,0],[PI/2,0,0]);k.add(farMat,cyl(32,34,5,30),[0,0,0]);
  for(let i=0;i<5;i++){const a=i*PI*2/5+.4,h=[94,94,38,94,61][i];k.add(farMat,cyl(1.6,2.2,h,8),[cos(a)*31,h/2,sin(a)*31]);for(let y=14;y<h;y+=20)k.add(farMat,torus(2.6,.8,PI*2,10),[cos(a)*31,y,sin(a)*31],[PI/2,0,0])}
  for(let i=0;i<7;i++)k.add(farMat,rocky(3+hash(i)*4,i,.4,1.5),[hash(i,2)*90-45,hash(i,3)*4,30+hash(i,4)*10]);const g=k.build(false),a=g.children[0].geometry;a.setAttribute('aK',new T.BufferAttribute(new Float32Array(a.attributes.position.count),1));
  const s=new T.CylinderGeometry(.9,.5,62,8,1,true);s.translate(0,34,0);s.setAttribute('aK',new T.BufferAttribute(new Float32Array(s.attributes.position.count).fill(.9),1));g.add(new T.Mesh(s,farMat));const p=new T.ConeGeometry(20,17,24,1,true);p.translate(0,12,0);p.setAttribute('aK',new T.BufferAttribute(new Float32Array(p.attributes.position.count).fill(.55),1));g.add(new T.Mesh(p,farMat));return g};
// Ciudad enterrada
const win=(k,x,y,z,a,s=1)=>{k.add(M.brick,torus(.55*s,.14,PI,10),[x,y+.5*s,z],[0,a,0]);k.add(M.lamp,box(.85*s,1.3*s,.12),[x,y,z],[0,a,0])};
export const CITY=[
  ()=>{const k=new Kit();k.add(M.brick,cyl(2.7,3.4,15,14),[0,6,0]);k.add(M.brick,cyl(3.4,2.9,1.2,14),[0,13.6,0]);k.add(M.c_sun,new T.SphereGeometry(2.9,18,9,0,PI*2,0,PI/2),[0,14.1,0],[0,0,0],[1,1.25,1]);k.add(M.brass,cone(.25,2.4,6),[0,18.6,0]);for(let i=0;i<9;i++){const a=i*2.1;if(i%4)win(k,sin(a)*3,3+i*1.1,cos(a)*3,a)}return k.build(false)},
  ()=>{const k=new Kit();k.add(M.brick,box(7,9,6),[0,3,0],[.05,0,.07]);k.add(M.brick,box(4.4,6,4),[-.8,9.5,0],[.05,0,.07]);k.add(M.pale,box(7.6,.5,6.6),[-.3,7.6,0],[.05,0,.07]);for(let i=0;i<6;i++)if(i!==2)win(k,(i%3-1)*2.1,i<3?2.6:5.4,3.15,0);win(k,-1,10,2.2,0,1.2);win(k,3.6,4,0,PI/2);k.add(M.c_wine,sail(3,2.8,1.6,-.3),[0,1.4,4.4],[-.9,0,0]);return k.build(false)},
  ()=>{const k=new Kit();for(const q of[-1,1]){k.add(M.brick,box(3,16,3.4),[q*12.5,6,0]);k.add(M.brick,cone(2.6,3.4,4),[q*12.5,15.7,0],[0,PI/4,0]);win(k,q*12.5,9,1.75,0);win(k,q*12.5,4.5,1.75,0)}k.add(M.brick,box(23,1.5,2.6),[0,13,0]);k.add(M.brick,torus(10.4,.6,PI,24),[0,3.4,0],[0,0,0],[1,.92,2]);for(let i=0;i<7;i++)k.add(M.brick,box(1,.8,2.8),[i*3-9,14.1,0]);for(const x of[-6,0,6]){k.rod(M.rope,[x,12.4,1.2],[x,11.4,1.2],.05,.05,4);k.add(M.lamp,ball(.36,10,8),[x,11.1,1.2])}return k.build(false)}];
export const weed=()=>{const k=new Kit();for(let i=0;i<13;i++)k.add(M.rope,torus(.45+hash(i)*.22,.018,PI*1.6,14),[0,0,0],[hash(i,1)*6,hash(i,2)*6,hash(i,3)*6]);return k.build()};
export const tombArch=()=>{const k=new Kit();for(const q of[-1,1])k.add(M.brick,box(1.2,6.4,1.4),[q*5.6,3.2,0]);k.add(M.brick,torus(5.6,.75,PI,18),[0,6.3,0]);for(const q of[-1,1]){k.add(M.brass,cone(.25,.6,8),[q*4.8,3.4,0],[PI,0,0]);k.add(M.lamp,ball(.24),[q*4.8,3.85,0])}return k.build(false)};
export {Kit,box,cyl,cone,ball,torus,grid,rocky,gem,flag,sail,hull,hullShape,anchorKit,lerp};
