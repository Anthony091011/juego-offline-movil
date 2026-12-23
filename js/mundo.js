// Mundo 3D de Vidria: lee el estado de la partida (G) y lo dibuja. No contiene reglas.
import * as T from './three.min.js?v=10';
import {U,M,hash,initMaterials,SHIPS,WARSHIPS,KINDS,LANDMARKS,bird,weed,tombArch} from './modelos.js?v=10';
const ZP=4,PI=Math.PI,{sin,cos,abs,min,max}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const back=t=>{const u=t-1;return 1+2.4*u*u*u+1.4*u*u}; // rebote al llegar
let R,scene,cam,sun,hemi,lamp,terrain,sky,skyU,envScene,pm,envRT=null,envKey='',envAt=-9;
let player,pet,boss=null,halo,tomb,wallTex,trails,points,winds,D=0,time=0,flat=0,bolt=0,calm=false,lastState='';
const tu={uD:{value:0},uM:{value:0},uFlat:{value:0},uSalt:{value:0},uC0:{value:new T.Color()},uC1:{value:new T.Color()},uC2:{value:new T.Color()},uGlow:{value:0}};
const hex=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;

/* ---------- Dunas: la misma fórmula en la tarjeta gráfica y aquí ---------- */
export function height(x,d){
  const a=abs(x),s=ease(5.2,17,a),r=1-abs(sin(d*.031+x*.055)),q=1-abs(sin(d*.053-x*.083+1.7));
  return((.22*sin(d*.12+sin(x*.35)*.8)+.1*sin(d*.31+x*.6))*(1-s*.5)+s*(r*r*6.2+q*q*3-.9)+ease(20,60,a)*5*(.5+.5*sin(d*.017+x*.05)))*(1-flat);
}
const GLSL=`uniform float uD,uM,uFlat;
float hgt(vec2 p){float a=abs(p.x),s=smoothstep(5.2,17.,a),r=1.-abs(sin(p.y*.031+p.x*.055)),q=1.-abs(sin(p.y*.053-p.x*.083+1.7));
return((.22*sin(p.y*.12+sin(p.x*.35)*.8)+.1*sin(p.y*.31+p.x*.6))*(1.-s*.5)+s*(r*r*6.2+q*q*3.-.9)+smoothstep(20.,60.,a)*5.*(.5+.5*sin(p.y*.017+p.x*.05)))*(1.-uFlat);}`;
const CELL=1.6;
function makeTerrain(){
  const nx=72,nz=126,P=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1;P.push(Math.sign(u)*(abs(u)*14+Math.pow(abs(u),3)*76),0,12-j*CELL)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);
  const m=new T.MeshStandardMaterial({roughness:.92,metalness:0});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,tu,{uT:U.time});
    s.vertexShader=GLSL+'varying vec2 vS;varying float vH;\n'+s.vertexShader
      .replace('#include <beginnormal_vertex>','vec3 wq=(modelMatrix*vec4(position,1.)).xyz;vec2 gp=vec2(wq.x,uD-wq.z);float hh=hgt(gp);vec3 objectNormal=normalize(vec3(hh-hgt(gp+vec2(.35,0.)),.35,hgt(gp+vec2(0.,.35))-hh));vS=vec2(wq.x,uM-wq.z);vH=hh;')
      .replace('#include <begin_vertex>','vec3 transformed=vec3(position.x,position.y+hh,position.z);');
    s.fragmentShader=`uniform vec3 uC0,uC1,uC2;uniform float uSalt,uT,uGlow;varying vec2 vS;varying float vH;
float h2(vec2 p){p.y=mod(p.y,640.);p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float rip(vec2 p){float w=ns(p*.5)*3.2+ns(p*1.)*1.1;return sin(p.y*6.2832*1.75+p.x*2.2+w*2.4);}
vec2 crack(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),q=n+g;vec2 o=vec2(h2(q),h2(q+vec2(37.,11.)))*.7+.15;float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
`+s.fragmentShader
      .replace('#include <color_fragment>',`float far=smoothstep(42.,12.,vViewPosition.z),big=ns(vS*.25),rp=rip(vS)*far;
        vec3 sand=mix(uC1,uC2,clamp(.18+vH*.07+big*.32+rp*.09,0.,.85));sand=mix(sand,uC0,smoothstep(.6,-.7,vH)*.16*(1.-uSalt)+(1.-big)*.08);
        vec2 ck=uSalt>.01?crack(vS*.5):vec2(0.,1.);float edge=(1.-smoothstep(.0,.09,ck.y))*uSalt;sand=mix(sand,uC2*.96,uSalt*.55*far);sand=mix(sand,uC2*1.15,edge*.8*far);sand*=1.-uSalt*far*.12*smoothstep(.09,.3,ck.y)*(1.-smoothstep(.3,.6,ck.y));
        float spk=step(.9965,h2(floor(vS*26.)))*far*(.4+.6*sin(uT*4.+vS.x*90.+vS.y*40.));
        diffuseColor.rgb=sand*(.94+.1*ns(vS*13.));`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.42,uSalt*(1.-edge));')
      .replace('#include <normal_fragment_maps>',`{float e=.03;float k=.13*far*(1.-uSalt*.85);vec2 g=vec2(rip(vS+vec2(e,0.))-rip(vS),rip(vS+vec2(0.,e))-rip(vS))/e*.075*k;g+=edge*far*.25*vec2(h2(floor(vS*9.))-.5);normal=normalize(normal+(viewMatrix*vec4(-g.x,0.,g.y,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uC2*max(0.,spk)*(.7+uGlow*2.);');
  };
  terrain=new T.Mesh(g,m);terrain.receiveShadow=true;terrain.frustumCulled=false;scene.add(terrain);
}

/* ---------- Cielo ---------- */
function makeSky(){
  skyU={uTop:{value:new T.Color()},uHaze:{value:new T.Color()},uLight:{value:new T.Color()},uSun:{value:new T.Vector3(0,.2,-1)},uT:U.time,uNight:{value:0},uEcl:{value:0},uStorm:{value:0},uFl:{value:0},uSh:{value:0},uLin:{value:0}};
  const mat=new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
    vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform vec3 uTop,uHaze,uLight,uSun;uniform float uT,uNight,uEcl,uStorm,uFl,uSh,uLin;varying vec3 vD;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}
void main(){vec3 d=normalize(vD);float y=d.y,az=atan(d.x,-d.z);
  vec3 c=mix(uHaze,uTop,pow(smoothstep(.0,.62,y),.72));
  float a=distance(d,uSun),nt=max(uNight,uEcl);
  c+=uLight*(exp(-a*5.)*.34+exp(-a*17.)*.3)*(1.-uEcl*.7)*(1.-uStorm*.6);
  vec2 sp=vec2(az*46.,y*52.);float st=h(floor(sp)),sf=length(fract(sp)-.5-(vec2(h(floor(sp)+3.),h(floor(sp)+9.))-.5)*.6);
  c+=vec3(.9,.95,1.)*step(.86,st)*smoothstep(.11,.0,sf)*(.55+.45*sin(uT*2.+st*300.))*nt*smoothstep(.05,.25,y);
  float bd=fb(vec2(az*1.6+y*2.6,y*5.-az));c+=mix(uLight,uTop*2.,.4)*pow(max(0.,bd-.42),1.5)*nt*.9;
  vec3 pl=normalize(vec3(-.2,.47,-1.));vec3 px=normalize(cross(pl,vec3(.28,1.,0.))),py=cross(px,pl);vec2 q=vec2(dot(d,px),dot(d,py))/.072;float pr=length(q);
  if(dot(d,pl)>0.){float disc=smoothstep(1.,.97,pr),sh=clamp(dot(normalize(vec3(q,sqrt(max(0.,1.-pr*pr)))),normalize(vec3(.75,.1,.6))),0.,1.);
    vec3 pc=mix(uTop,mix(uLight,uHaze,.35+.2*sin(q.y*14.+n(q*4.)*3.)),.16+sh*.84);c=mix(c,pc,disc*(.72+.28*nt)*(1.-uStorm));
    float rr=length(q*vec2(1.,3.6)),rg=smoothstep(1.32,1.38,rr)*smoothstep(2.15,2.05,rr)*(.55+.45*sin(rr*34.));if(q.y>0.)rg*=1.-disc;c=mix(c,uLight,rg*.55*(1.-uStorm));}
  float cl=fb(vec2(az*2.2+uT*.008,y*13.+n(vec2(az*3.,y*4.))));float cm=smoothstep(.5,.78,cl)*smoothstep(.02,.12,y)*smoothstep(.62,.2,y);
  c=mix(c,mix(uHaze,uLight,.55+.4*exp(-a*3.)),cm*.55*(1.-nt*.6));
  float disk=smoothstep(.056,.052,a);c=mix(c,vec3(1.,.985,.93)*mix(vec3(1.),vec3(.88,.95,1.),uNight),disk*(1.-uStorm*.7));
  if(uNight>.4)c-=disk*.13*smoothstep(.45,.6,n(d.xy*70.));
  float ea=distance(d,normalize(uSun+vec3(.05*(1.-uEcl),.0,0.)));c=mix(c,vec3(.02,.015,.05),smoothstep(.06,.056,ea)*smoothstep(.0,.35,uEcl));c+=vec3(1.,.8,.55)*exp(-abs(ea-.06)*55.)*uEcl*.95;
  for(int i=0;i<3;i++){float f=float(i),m=.018+.03*(2.-f)+(.05-.012*f)*fb(vec2(az*(3.+f*2.)+f*17.+uSh*(.0004+f*.0005),f*5.));float t=fb(vec2(az*(2.2+f)+f*31.+uSh*(.0004+f*.0005),2.));m+=(smoothstep(.5,.525,t)+.55*smoothstep(.6,.62,t))*.026;
    vec3 mc=mix(uHaze,mix(uTop,uHaze,.45),.52-f*.13);mc=mix(mc,uHaze,smoothstep(.075,-.005,y)*.85);c=mix(c,mc,smoothstep(m+.0025,m-.0025,y)*(1.-uStorm*.8));}
  c=mix(c,uHaze,uStorm*.82);c+=uFl*vec3(.75,.85,1.)*(.35+cl*.6);if(y<0.)c=uLin>.5?mix(uHaze,uLight,.35)*.6:uHaze;
  gl_FragColor=vec4(mix(c,pow(max(c,0.),vec3(2.2))*(1.+disk*14.),uLin),1.);}`});
  sky=new T.Mesh(new T.SphereGeometry(300,40,24),mat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
  envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(20,40,24),mat));pm=new T.PMREMGenerator(R);
}
function refreshEnv(){
  const o=skyU.uStorm.value,f=skyU.uFl.value;skyU.uLin.value=1;skyU.uFl.value=0;
  const rt=pm.fromScene(envScene,.02,.1,60);skyU.uLin.value=0;skyU.uStorm.value=o;skyU.uFl.value=f;
  scene.environment=rt.texture;envRT?.dispose();envRT=rt;
}

/* ---------- Partículas ---------- */
const PN=700;
function makePoints(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(PN*3),3));g.setAttribute('aC',new T.BufferAttribute(new Float32Array(PN*4),4));g.setAttribute('aS',new T.BufferAttribute(new Float32Array(PN),1));
  const m=new T.ShaderMaterial({uniforms:{uH:{value:800}},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'attribute vec4 aC;attribute float aS;uniform float uH;varying vec4 vC;void main(){vC=aC;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aS*uH/-p.z,uH*.6);}',
    fragmentShader:'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=vC.a*pow(max(0.,1.-d),vC.a<.4?1.4:.55);if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);}'});
  points=new T.Points(g,m);points.frustumCulled=false;points.renderOrder=5;scene.add(points);
}
let pc=0;const cc=new Map();
const parse=c=>{let v=cc.get(c);if(!v){if(c[0]==='#')v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).concat(1);else{const n=c.match(/[\d.]+/g).map(Number);v=[n[0]/255,n[1]/255,n[2]/255,n[3]??1]}if(cc.size>400)cc.clear();cc.set(c,v)}return v};
function dot(x,y,z,s,r,g,b,a){
  if(pc>=PN)return;const A=points.geometry.attributes,i=pc++;A.position.array.set([x,y,z],i*3);A.aC.array.set([r,g,b,a],i*4);A.aS.array[i]=s;
}

/* ---------- Copias de modelos ---------- */
const protos=new Map(),pools=new Map(),live=new Map();
const VAR={rock:3,spire:3,salt:3,prism:3,hull:2,mast:3,palm:3,cliff:3,column:3,geyser:1,mount:4};
function proto(key){
  let p=protos.get(key);if(!p){const[k,v]=key.split(':');p=k==='mount'?SHIPS[Object.keys(SHIPS)[v]]():KINDS[k](+v);protos.set(key,p)}return p;
}
const index=g=>{const p={};g.traverse(o=>{if(o.name&&!p[o.name])p[o.name]=o});g.userData.p=p;for(const n in p)p[n].userData.y=p[n].position.y;return g};
function take(key){
  const L=pools.get(key);if(L?.length)return L.pop();
  const ghost=key[0]==='!',g=index(proto(ghost?key.slice(1):key).clone());
  if(ghost)g.traverse(o=>{if(o.isMesh){o.material=M.ghost;o.castShadow=o.receiveShadow=false}});
  if(key.startsWith('mount')){const r=new T.Mesh(ringGeo,M.ring);r.rotation.x=-PI/2;r.position.y=.12;r.name='ring';g.add(r);g.userData.p.ring=r;g.userData.p.pilot.visible=false}
  g.userData.key=key;return g;
}
let ringGeo;
const keyOf=o=>{const k=o.kind==='ghost'?o.look:o.kind;return(o.kind==='ghost'?'!':'')+k+':'+(k==='mount'?o.m||0:(o.v||0)%(VAR[k]||1))};
const flap=(b,t,f=9)=>{for(const w of b.children){const s=w.name==='wl'?-1:1;w.rotation.z=s*sin(t*f)*.75}};
function animate(o,g,G,dt){
  const p=g.userData.p,k=o.kind==='ghost'?o.look:o.kind,z=o.z,d=z-ZP,t=time+(o.x*7+(o.v||0)*3),near=ease(40,14,d),wind=1+(G.haze||0)*2;
  g.rotation.set(0,0,0);g.scale.setScalar(o.s||1);let y=height(o.x,D+z)-.05,x=o.x;
  const rise=ease(92,80,z);if(!G.boss&&!G.tomb)y-=(1-rise)*5;
  const look=Math.atan2(G.x-o.x,max(3,d));
  switch(k){
    case'rock':{const w=ease(42,26,d),s=sin(t*7)*w;p.body.position.y=-.55+.75*back(w)+abs(s)*.07;p.body.rotation.z=s*.05;p.head.position.z=.4+.95*w;p.head.rotation.y=look*w+sin(t*1.3)*.12;p.head.rotation.x=sin(t*2.2)*.08;for(let i=0;i<4;i++){p['leg'+i].position.y=-.35+w*1.1;p['leg'+i].rotation.x=sin(t*7+(i===0||i===3?0:PI))*.4*w}g.rotation.y=o.deco?o.v*2:look*.5*w;break}
    case'spire':p.grow.rotation.z=sin(t*1.4)*.05*wind;p.grow.rotation.x=sin(t*1.1)*.04;p.grow.scale.set(1,.8+.2*near+sin(t*3)*.02,1);p.orbit.rotation.y=t*(1+near*2.5);p.orbit.position.y=sin(t*2)*.25;break;
    case'salt':case'prism':for(let i=0;i<8;i++){const q=p['petal'+i];q.rotation.order='YXZ';q.rotation.x=.12+near*.52+sin(t*2+i)*.05}p.core.scale.setScalar(.4+near+sin(t*6)*.12);p.core.position.y=near*.5;break;
    case'hull':p.body.rotation.x=.12+sin(t*.8)*.02;for(let i=0;i<5;i++){const b=p['bird'+i];if(!b)continue;const f=ease(34,8,d);b.position.set(b.userData.x??=b.position.x,b.userData.y+f*(3+i),b.position.z);b.position.x=b.userData.x+f*(i-2)*1.6;flap(b,t+i,f>.02?14:.6)}break;
    case'mast':p.lean.rotation.z=sin(t*.9)*.05*wind+(o.x>0?.1:-.1);p.sail.rotation.x=.12+sin(t*2.3)*.14*wind;if(p.bird0){p.bird0.position.y=p.bird0.userData.y+ease(30,8,d)*4;flap(p.bird0,t,d<30?14:1)}break;
    case'palm':p.crown.rotation.z=sin(t*1.5)*.1*wind;p.crown.rotation.x=sin(t*1.2)*.08*wind;g.rotation.z=sin(t*.8)*.025*wind;break;
    case'cliff':g.rotation.y=(o.v||0)*2;y-=1;break;
    case'thorn':{const w=clamp((38-d)/9,0,1),e=back(w);p.body.position.y=-1.9+e*1.9;for(const n of['clawL','clawR'])p[n].position.y=p[n].userData.y-1.9+e*1.9;for(let i=0;i<6;i++){p['leg'+i].position.y=p['leg'+i].userData.y-1.9+e*1.9;p['leg'+i].rotation.z=sin(t*13+i*2)*.22}
      const sn=max(0,sin(t*(5+near*7)));p.clawL.rotation.y=-.15-sn*.55;p.clawR.rotation.y=.15+sn*.55;p.clawL.rotation.x=p.clawR.rotation.x=-.45*near;p.body.rotation.x=-.12*near+sin(t*9)*.03;g.rotation.y=look*w;
      if(w>0&&w<1)for(let i=0;i<2;i++)dot(x+(Math.random()-.5)*2.6,y+Math.random()*1.1,-z,.8,...sandC,.5);break}
    case'geyser':for(let i=0;i<3;i++){const j=p['jet'+i],u=(t*1.3+i/3)%1;j.scale.set(.55+u*.6,.55+.6*sin(u*PI)+.15*sin(t*17),.55+u*.6);j.rotation.y=t*(2+i)}for(let i=0;i<(d<45?11:6);i++){const u=(t*1.1+i*.37)%1;dot(x+sin(i*9+t)*(.12+u*u*1.1),y+.7+sin(u*PI*.62)*4.3,-z+cos(i*7)*u*.6,.75+u*1.5,...sandC.map(v=>min(1,v*1.08)),.62*(1-u*u))}break;
    case'ray':y+=1.15+sin(t*2.4)*.22;for(const n of['wingL','wingR'])p[n].rotation.z=(n==='wingL'?-1:1)*(sin(t*5.5)*.55+.1);g.rotation.z=-(o.dir||1)*.18;g.rotation.y=(o.dir||1)*.25;break;
    case'bolt':{const hit=z<=26;p.ring.visible=!hit;p.ring.scale.setScalar(1+.18*sin(t*14));p.flash.visible=hit&&z>22.5;p.flash.rotation.y=(z*3|0)*2;p.spike.visible=hit;p.spike.scale.set(1,ease(26,23,z)||.01,1);if(p.flash.visible)bolt=max(bolt,.8);break}
    case'shell':p.spin.position.y=.95;p.spin.rotation.x=d*-1.05;p.spin.children.forEach(c=>c.position.y=-.95);dot(x,y+1.2,-z-.7,1.2,1,.55,.2,.3);dot(x,y+1.6,-z-1.5,1.5,.35,.25,.22,.25);break;
    case'flare':p.spin.rotation.z=t*7;p.spin.rotation.y=look;dot(x,y+1.2,-z,4,1,.75,.3,.28);break;
    case'ram':p.spin.rotation.x=d*-.95;g.rotation.y=-(o.dir||1)*.17;dot(x+(Math.random()-.5),y+.2,-z-.8,1,...sandC,.4);break;
    case'anchor':p.swing.rotation.z=sin(d*.09)*-.5*ease(0,20,d)+sin(t*2)*.12;p.swing.rotation.y=.4*sin(t);dot(x,y+.15,-z,1.1,...sandC,.35);break;
    case'seed':y+=abs(sin(t*4.5))*.55;p.spin.rotation.y=t*3;p.spin.scale.y=.9+abs(sin(t*4.5))*.15;break;
    case'spark':y+=.3+sin(t*2.6)*.3;p.chute.scale.x=p.chute.scale.z=1+sin(t*3)*.07;g.rotation.z=sin(t*1.7)*.14;dot(x,y+1,-z,3.4,1,.8,.45,.34);break;
    case'wave':g.scale.setScalar(1+.12*sin(t*11+o.x*2));g.position.y=y;break;
    case'tomb':p.glow.scale.y=1+.03*sin(t*4);dot(x,y+2.4,-z+.8,5,1,.75,.35,.3);break;
    case'orb':p.spin.position.y=.95+sin(t*3)*.15;p.spin.rotation.set(t*1.6,t*2.3,0);dot(x,y+.95,-z,3.2,1,.72,.25,.42);break;
    case'shard':p.spin.position.y=.7+sin(t*3+d*.4)*.12;p.spin.rotation.y=t*3;dot(x,y+.7,-z,1.5,1,.8,.4,.2);break;
    case'heart':p.spin.position.y=.95+sin(t*3)*.12;p.spin.rotation.y=t*2.4;dot(x,y+.95,-z,2.4,.45,1,.88,.34);break;
    case'mount':sails(p,t,sin(t)*.1);g.rotation.y=sin(t*.6)*.22;g.rotation.z=sin(t*1.3)*.06;if(p.ring)p.ring.scale.setScalar(1+.1*sin(t*4));if(o.kind==='mount'){dot(x,y+1.2,-z,4.6,.6,.95,1,.2);for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;dot(x+sin(i*2+t)*.9,y+u*3.6,-z,.25,.7,1,1,.8*(1-u))}}break;
  }
  if(o.kind==='ghost'&&d<16)g.scale.multiplyScalar(max(.02,ease(3,16,d)));
  g.position.set(x,y,-z);
}
function sails(p,t,turn){for(const n of['sail','sail2','sail3'])if(p[n]){p[n].rotation.y=turn+sin(t*1.7+n.length)*.045;p[n].scale.z=1+sin(t*2.6+n.length)*.16}if(p.scarf)p.scarf.rotation.y=-1.2+sin(t*5)*.25;if(p.flag)p.flag.rotation.y=-.6+sin(t*2)*.2}

/* ---------- Inicio ---------- */
let sandC=[1,.9,.7],marks=[],flock=[],weeds=[],arches=[],pr=2,prMax=2;
export function init(canvas,quiet){
  calm=quiet;R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;prMax=pr=min(devicePixelRatio||1,2);R.setPixelRatio(pr);
  initMaterials();scene=new T.Scene();scene.fog=new T.Fog('#f7b38a',30,170);cam=new T.PerspectiveCamera(62,.46,.2,420);
  hemi=new T.HemisphereLight('#fff','#a86',.5);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-13,right:13,top:26,bottom:-16,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
  lamp=new T.PointLight('#ffb860',0,26,1.6);scene.add(hemi,sun,sun.target,lamp);
  makeSky();makeTerrain();makePoints();ringGeo=new T.RingGeometry(1.75,2,40);
  player={ships:{},g:new T.Group(),y:0,vy:0,heel:0,pitch:0};scene.add(player.g);
  for(const[i,id]of Object.keys(SHIPS).entries()){const s=index(proto('mount:'+i).clone());s.visible=!i;player.ships[id]=s;player.g.add(s)}
  halo=new T.Mesh(new T.SphereGeometry(2.1,24,16),new T.ShaderMaterial({uniforms:{uA:{value:0},uT:U.time},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec3 vN,vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;vS=position;gl_Position=projectionMatrix*p;}'.replace('vN,vV;','vN,vV,vS;'),
    fragmentShader:'uniform float uA,uT;varying vec3 vN,vV,vS;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float w=.5+.5*sin(vS.z*7.+uT*22.+sin(vS.x*4.+vS.y*3.)*1.5);gl_FragColor=vec4(mix(vec3(.2,.85,.78),vec3(.85,1.,.96),f),uA*(pow(f,2.2)*(.75+.35*w)+w*.05));}'}));halo.position.set(0,1.1,0);player.g.add(halo);
  pet=index(proto('ray:0').clone());pet.scale.setScalar(.36);scene.add(pet);
  // surcos en la arena
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(40*4*3),3).setUsage(35048));const I=[];for(let i=0;i<39;i++)for(let s=0;s<2;s++){const a=i*4+s*2;I.push(a,a+4,a+1,a+1,a+4,a+5)}tg.setIndex(I);
  trails=new T.Mesh(tg,new T.MeshBasicMaterial({color:'#5a2f1c',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));trails.frustumCulled=false;trails.pts=[];scene.add(trails);
  for(let i=0;i<7;i++){const q=i%2?1:-1,g=new T.Group();g.userData={q,i,off:i*36};marks.push(g);scene.add(g)}
  for(let i=0;i<7;i++){const b=index(bird());b.scale.setScalar(2.2);flock.push(b);scene.add(b)}
  for(let i=0;i<3;i++){const w=weed();weeds.push(w);scene.add(w)}
  tomb=new T.Group();for(let i=0;i<8;i++){const a=tombArch();arches.push(a);tomb.add(a)}
  for(const q of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(110,14),M.brick);w.rotation.y=-q*PI/2;w.position.set(q*6.4,5,-42);w.receiveShadow=true;tomb.add(w)}tomb.visible=false;scene.add(tomb);
  canvas.addEventListener('webglcontextrestored',()=>{envAt=-9});resize();
}
export function resize(){const c=R.domElement,w=c.clientWidth||390,h=c.clientHeight||844;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();points.material.uniforms.uH.value=h*pr/(2*Math.tan(cam.fov*PI/360))}
export function setCloth(cloak,scarf){M.cloak.color.set('#'+cloak.split(' ')[2]).lerp(new T.Color('#'+cloak.split(' ')[3]),.35);M.scarf.color.set('#'+scarf.split(' ')[2])}
// Prepara los modelos poco a poco para que no haya tirones durante la carrera
const queue=[];
export function warm(){
  if(!queue.length){if(warm.on)return false;warm.on=1;for(const k of Object.keys(KINDS))for(let v=0;v<(VAR[k]||1);v++)queue.push(()=>proto(k+':'+v));for(let i=0;i<8;i++)queue.push(()=>bossOf(i));for(const n in LANDMARKS)queue.push(()=>mark(n,0))}
  const g=queue.shift()();if(g&&!g.parent){g.position.set(0,-200,0);scene.add(g);R.compile(scene,cam);scene.remove(g);g.position.set(0,0,0)}return queue.length>0;
}
const bosses=[],mk={};
const bossOf=i=>bosses[i]||(bosses[i]=index(WARSHIPS[i]()));
const mark=(n,v)=>mk[n+v]||(mk[n+v]=LANDMARKS[n](v));

/* ---------- Barcos de guerra ---------- */
const BY=[2.45,.75,2.5,2.45,2.55,PI,2.6,.95];
function drawBoss(G,dt){
  const b=G.boss;if(!b){if(boss){scene.remove(boss);boss=null}return}
  const i=b.i,g=bossOf(i);if(boss!==g){if(boss)scene.remove(boss);boss=g;scene.add(g)}
  const p=g.userData.p,t=b.t,die=b.die,z=60,up=back(ease(0,1,b.rise)),hy=height(b.x,D+z);
  g.position.set(b.x+(b.hit?sin(t*90)*.35:0),hy*.4-1+(i===3?sin(t*1.1)*1.1:sin(t*1.6)*.25)-(1-up)*(i===3?-26:24)-die*die*(i===3?5:4.5),-z-2);
  g.rotation.set(sin(t*1.2)*.025+die*.16,BY[i]+sin(t*.45)*.28,cos(t*.9)*.04+cos(t*.7)*-.05+die*.22);
  sails(p,t,sin(t*.6)*.12);const yaw=g.rotation.y;
  if(p.spin)p.spin.rotation.set(0,-yaw,t*.55);
  for(const n of['bell0','bell1','bell2'])if(p[n])p[n].rotation.x=sin(t*2.6+n.charCodeAt(4))*.5;
  for(const n of['propL','propR'])if(p[n])p[n].rotation.z=t*9;for(const n of['anchorL','anchorR'])if(p[n])p[n].rotation.x=sin(t*1.9+n.length)*.35;
  if(p.bloom)p.bloom.scale.set(1+.07*sin(t*1.3),1+.05*sin(t*1.3+1),1+.07*sin(t*1.3));
  const c=parse(b.def.tint),fire=max(0,b.fire||0);
  if(fire>.02)for(let k=0;k<3;k++){const x=b.x+(k-1)*4.2+sin(t*3|0)*1.5,f=max(0,fire-.4)*5;if(f)dot(x,5,-z+7,3.4*f,1,.82,.5,f);dot(x,5+(.6-fire)*4,-z+7,3+(.6-fire)*6,.8,.7,.62,fire*.7)}
  for(let k=0;k<12;k++){const u=(t*.55+k/12)%1;dot(b.x+(hash(k)-.5)*24*(1+u*.4),.6+u*3.4,-z+4+hash(k,2)*4,4+u*4,...sandC,.36*(1-u)*min(1,b.rise*2))} // polvo de las ruedas
  if(i===5||i===0||die)for(let k=0;k<9;k++){const u=(t*.35+k/9)%1;dot(b.x+sin(k*2.4+t)*1.4,15+u*13,-z-2,3+u*6,...(die?[.25,.18,.16]:[.42,.34,.32]),.4*(1-u))}
  if(b.hit)dot(b.x,9,-z+6,18,...c.slice(0,3),b.hit*2.4);
  const w=b.hp/b.max;if(w<.5&&!die)for(let k=0;k<5;k++){const u=(t*.8+k/5)%1;dot(b.x+hash(k)*8-4,6+u*6,-z+4,2+u*2.5,1,.45-.2*u,.12,.5*(1-u))}
}

/* ---------- Cuadro ---------- */
const tmp=new T.Color(),v3=new T.Vector3(),look3=new T.Vector3(0,1,-14),camP=new T.Vector3(3,3,4);
const rgb=(c,o)=>o.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace),raw=(c,o)=>o.setRGB(c[0]/255,c[1]/255,c[2]/255,T.NoColorSpace);
export function render(G,pal,zone,dt,now){
  time=now;U.time.value=calm?now*.4:now;D=G.dist;pc=0;bolt=max(0,bolt-dt*3.5);
  const inTomb=G.tomb>0,play=G.state!=='menu',haze=G.haze||0,ecl=G.ecl||0,night=zone===6&&!inTomb?1:0;
  flat+=((inTomb?1:0)-flat)*min(1,dt*9);if(inTomb)flat=1;tu.uFlat.value=flat;tu.uD.value=D;tu.uM.value=((D%640)+640)%640;
  tu.uSalt.value+=((zone===1&&!inTomb?1:0)-tu.uSalt.value)*min(1,dt*.8);tu.uGlow.value+=(max(night,ecl)-tu.uGlow.value)*min(1,dt);
  rgb(pal[0],tu.uC0.value);rgb(pal[1],tu.uC1.value);rgb(pal[2],tu.uC2.value);sandC=pal[2].map((v,i)=>lerp(v,pal[1][i],.35)/255);
  terrain.position.z=((D%CELL)+CELL)%CELL;
  // cielo, niebla y luz
  const nt=skyU.uNight;nt.value+=(night-nt.value)*min(1,dt);skyU.uEcl.value=ecl;skyU.uStorm.value=haze;skyU.uSh.value=D;skyU.uFl.value=bolt*.7;
  const hz=pal[3].map((v,i)=>lerp(v,pal[1][i],haze*.45));raw(hz,skyU.uHaze.value);raw(pal[4],skyU.uTop.value);raw(pal[2],skyU.uLight.value);
  const sn=play?G.sun||0:.25,az=lerp(.17,-.1,sn),el=zone===2?lerp(.62,.5,sn):lerp(.42,.13,zone===4?.5+sn*.5:sn*.75);
  skyU.uSun.value.set(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
  rgb(hz,scene.fog.color);const lens=G.lens||0,see=haze*(1-lens*.15)*(G.boss&&zone===6?.35:1);scene.fog.near=inTomb?14:lerp(34,3,see);scene.fog.far=inTomb?74:lerp(185,60,see);
  R.toneMappingExposure=inTomb?1.15:1.02;
  const lx=lerp(.62,-.5,sn),ly=zone===2?1.25:lerp(.85,.62,sn);v3.set(lx,ly,.38).normalize();
  sun.target.position.set(G.x*.4,0,-14);sun.position.copy(sun.target.position).addScaledVector(v3,55);
  rgb(pal[2],sun.color).lerp(tmp.set('#fff'),.45);sun.intensity=inTomb?0:lerp(3.7,1.5,max(nt.value,ecl*.75))*(1-haze*.55);
  rgb(pal[4],hemi.color).lerp(rgb(pal[3],tmp),.55);rgb(pal[1],hemi.groundColor);hemi.intensity=(inTomb?.5:.75)+nt.value*.5+bolt*3;scene.environmentIntensity=inTomb?.16:.55;
  sky.visible=!inTomb;scene.background=inTomb?scene.fog.color:null;
  const key=[pal[3],pal[4],pal[2]].map(c=>c.map(v=>v/9|0)).join();if(key!==envKey&&now-envAt>.9||envAt<0){envKey=key;envAt=now;refreshEnv()}
  // velero
  const px=G.x,py=height(px,D+ZP),slope=(height(px,D+ZP+1.6)-height(px,D+ZP-1.6))/3.2,j=clamp((G.jump||0)/.45,0,1),sh=player.g;
  player.y+=(py-player.y)*min(1,dt*16);player.pitch+=(slope-player.pitch)*min(1,dt*9);
  const worn=play?ease(32,4,G.stam):0,lean=G.lean||0,dead=G.state==='over';player.sink=dead?min(1.5,(player.sink||0)+dt*1.4):0;
  sh.position.set(px+(worn?sin(now*42)*.03*worn:0),player.y+.1+sin(j*PI)*2.3+sin(now*7)*.025-player.sink*.7,-ZP);
  sh.rotation.set(Math.atan(player.pitch)+sin(now*3.1)*.02+(j?(j-.5)*.5:0)+player.sink*.2,-lean*.75,-lean*.72+cos(now*2.3)*.025+worn*sin(now*9)*.05+player.sink*.35);
  const id=G.mount?.id||'comun';for(const n in player.ships){const s=player.ships[n];s.visible=n===id;if(s.visible){sails(s.userData.p,now*(1+(G.burst>0?1:0)),lean*.9);s.userData.p.pilot.rotation.set(0,-lean*.8,lean*.5)}}
  sh.visible=!(G.inv>0&&!dead&&(now*14|0)%2)||calm;
  {const a=halo.material.uniforms.uA;a.value=G.burst>0?min(1,G.burst*2):max(0,a.value-dt*3);halo.visible=a.value>.01}
  if(worn>.02)for(let i=0;i<6;i++){const u=(now*.9+i/6)%1;dot(px+sin(i*5)*.4-lean*u*2,player.y+.9+u*1.8,-ZP+.5+u*2,.35+u*.9,.3,.22,.2,.6*worn*(1-u))}
  if(G.burst>0)for(let i=0;i<14;i++){const u=(now*2.4+i/14)%1,a=i*2.4;dot(px+cos(a)*1.3,player.y+1.1+sin(a)*1.1,-ZP-1.5+u*6,.35,.5,1,.9,.8*(1-u))}
  lamp.position.set(px,player.y+(inTomb?4.2:1.6),-ZP+(inTomb?1.8:-1.4));lamp.intensity=inTomb?70:(nt.value*15+ecl*9)*(1+.08*sin(now*13));
  pet.visible=!!(play&&G.petOn);if(pet.visible){const go=G.pet>0?min(1,G.pet):0;pet.position.set(G.petX,height(G.petX,D+6)+1.5+sin(now*3)*.25,-6-go*2);pet.rotation.set(0,PI,sin(now*2)*.2);const pp=pet.userData.p;pp.wingL.rotation.z=-sin(now*8)*.6;pp.wingR.rotation.z=sin(now*8)*.6}
  // surcos
  const T0=trails.pts;if(D<(T0[0]?.d??0))T0.length=0;if(!T0.length||D-T0[0].d>.42)T0.unshift({x:px,d:D,k:j>0?0:1});if(T0.length>39)T0.length=39;
  const A=trails.geometry.attributes.position;for(let i=0;i<40;i++){const q=i?T0[min(i-1,T0.length-1)]:{x:px,d:D,k:1},z=-ZP+.4+D-q.d;for(let s=0;s<4;s++){const x=q.x+(s<2?-1:1)*.86+(s%2?.1:-.1);A.setXYZ(i*4+s,x,height(x,q.d+ZP)+(q.k?.035:-1),z)}}A.needsUpdate=true;trails.visible=!inTomb;rgb(pal[0],trails.material.color).lerp(rgb(pal[1],tmp),.35);
  // objetos
  const seen=new Set();for(const o of G.objs){let g=live.get(o);if(!g){g=take(keyOf(o));live.set(o,g);scene.add(g)}seen.add(o);animate(o,g,G,dt)}
  for(const[o,g]of live)if(!seen.has(o)){live.delete(o);scene.remove(g);const k=g.userData.key;if(!pools.has(k))pools.set(k,[]);pools.get(k).push(g)}
  drawBoss(G,dt);
  for(const s of G.shots||[]){const u=min(1,s.t),x=lerp(s.x,G.boss?.x??0,u),y=1.5+u*7+sin(u*PI)*4,z=-lerp(ZP+2,57,u);for(let k=0;k<6;k++)dot(x,y-k*.12,z+k*.8,(s.d>1?3:2)-k*.25,1,.85-k*.07,.4,.9-k*.14)}
  // horizonte cercano: ruinas, bandada y matojos
  const names=['ruin','obelisk','mesa','arch','mesa','ribs','obelisk','ruin'],step=252;
  for(const g of marks){const u=g.userData,zz=250-((D*.8+u.off)%step+step)%step,lap=Math.floor((D*.8+u.off)/step),want=(u.i%3===2?'mesa':names[zone])+(u.i%2);if(u.lap!==lap||!g.children.length){u.lap=lap;g.clear();g.add(mark(want.slice(0,-1),+want.slice(-1)).clone());g.rotation.y=hash(lap,u.i)*2-1;u.x=u.q*(34+hash(u.i,lap)*30)}g.position.set(u.x,height(u.x,D+zz)*.6-2-ease(205,250,zz)*30,-zz);g.visible=!inTomb&&zz>-10}
  flock.forEach((b,i)=>{b.visible=!inTomb&&haze<.4;const u=((now*2.2+i*1.1)%90)-45;b.position.set(u,17+abs(i-3)*-.9+sin(now+i)*.4,-62-abs(i-3)*1.6);b.rotation.y=-PI/2;flap(b,now+i*.4,7)});
  weeds.forEach((w,i)=>{const z=100-((D*1.12+i*47)%118),q=i%2?1:-1,x=q*(7.5+i*1.8)+sin(now*.7+i)*1.3;w.visible=!inTomb&&zone!==1;w.position.set(x,height(x,D+z)+.55+abs(sin(now*4+i))*.6,-z);w.rotation.set(-now*5,0,now*2)});
  tomb.visible=inTomb;if(inTomb)arches.forEach((a,i)=>{const z=80-((D+i*11)%88+88)%88;a.position.z=-z+4;for(const q of[-1,1])dot(q*4.8,4+sin(now*11+i)*.06,-z+4,2.6,1,.62,.22,.5)});
  if(inTomb){const uv=(D/16)%1;M.brick.map.offset.x=0;tomb.children.slice(-2).forEach((w,i)=>w.position.z=-42+(D%2))}
  // partículas del juego, motas y tormenta
  for(const p of G.parts){const c=parse(p.color),s=p.s||.34;dot(p.x,p.y+height(p.x,D+p.z),-p.z,s*(1.3-p.t*.6),c[0],c[1],c[2],min(1,p.t*3)*c[3])}
  const n=calm?20:G.burst>0?90:60,v=D*1.05;
  for(let i=0;i<n;i++){const z=((i*7.37-v)%44+44)%44-5,x=((i*5.13+now*(1.2+haze*9))%26)-13;dot(x,.3+(i%7)*.55+sin(now*1.3+i)*.2,-z,.07+(i%3)*.03,...(inTomb?[1,.75,.4]:sandC),.75)}
  if(night||ecl>.3)for(let i=0;i<26;i++){const z=((i*9.1-D)%60+60)%60,x=hash(i)*22-11;dot(x,.6+sin(now*1.1+i)*.4+hash(i,2)*2,-z,.34,.5,1,.9,.5+.5*sin(now*2+i*2))}
  if(haze>.02)for(let i=0;i<46;i++){const z=((i*6.3-D*1.1)%52+52)%52-2,x=((i*8.7+now*(9+i%5*2))%44)-22;dot(x,.8+(i%6)*1.1,-z,5+i%4*1.6,...hz.map(q=>q/255),.24*haze)}
  if(G.wx==='muro'&&G.storm>0){const k=clamp(min(G.storm,13-G.storm)/1.5,0,1);for(let i=0;i<60;i++){const q=i%2?1:-1,u=hash(i),a=now*(1.4+u);dot(px*.6+q*(2.2+u*3.2+sin(a)*.5)-(1-k)*q*-4,-.4+hash(i,2)*5*k+cos(a)*.3,1.6-hash(i,3)*4,2.6+u*1.8,...pal[i%3?0:1].map(c=>c/255*1.1),.34*k)}}
  const g=points.geometry;g.setDrawRange(0,pc);for(const a of['position','aC','aS'])g.attributes[a].needsUpdate=true;
  // cámara
  const wide=G.boss?1:0,fov=lerp(62,60,wide)+(G.burst>0?9:0)+clamp((G.speed-20)/30,0,1)*5;cam.fov+=(fov-cam.fov)*min(1,dt*4);cam.updateProjectionMatrix();
  if(play)v3.set(px*.62,5.7+player.y*.6+(inTomb?-1:0),7.3);else v3.set(2.9+sin(now*.22)*.7,2.3+player.y,1.8);
  if(lastState==='menu'&&play){}lastState=G.state;const kk=1-Math.exp(-dt*(play?7:2));camP.x+=(v3.x-camP.x)*(play?1-Math.exp(-dt*12):kk);camP.y+=(v3.y-camP.y)*kk;camP.z+=(v3.z-camP.z)*(1-Math.exp(-dt*3.2));
  cam.position.copy(camP);if(G.shake>0&&!calm)cam.position.add(tmpV.set((Math.random()-.5)*G.shake*.9,(Math.random()-.5)*G.shake*.7,0));
  v3.set(play?px*.5:G.x*.9-.2,play?(G.boss?2.6:.9)+player.y*.5:3.1+player.y,play?-17:-6);look3.lerp(v3,1-Math.exp(-dt*6));cam.lookAt(look3);if(!calm)cam.rotation.z+=-lean*.045;
  sky.position.copy(cam.position);R.render(scene,cam);
}
const tmpV=new T.Vector3();
// Baja la resolución si el móvil no llega a 60 imágenes por segundo, y la recupera si no sirve de nada
let acc=0,cnt=0,base=0,locked=0;
export function pace(ms){
  if(ms>120||locked)return;acc+=ms;if(++cnt<75)return;const a=acc/cnt;acc=cnt=0;
  if(base){if(a>base*.92){pr=pace.old;locked=1;R.setPixelRatio(pr);resize();return}base=0}
  if(a>19.5&&pr>1){pace.old=pr;base=a;pr=max(1,pr-.35);R.setPixelRatio(pr);resize()}
}
// Retratos para el bestiario
const photo=new Map();let ps,pcam;
export function portrait(kind,i,dark){
  const id=kind+i+dark;if(photo.has(id))return photo.get(id);
  if(!ps){ps=new T.Scene();ps.background=new T.Color();const l=new T.DirectionalLight('#fff0d0',3.4);l.position.set(3,5,4);ps.add(l,new T.HemisphereLight('#cfd8ff','#a06a48',1.5));pcam=new T.PerspectiveCamera(30,1.2,.1,200)}
  ps.environment=scene.environment;const g=kind==='boss'?bossOf(i):index(proto(kind==='mount'?'mount:'+i:kind+':0').clone()),par=g.parent,pos=g.position.clone(),rot=g.rotation.clone();
  ps.background.set(dark?'#8d6b5c':'#e9b98a');ps.overrideMaterial=dark?M.dark0:null;ps.add(g);
  if(kind==='boss'){g.position.set(0,-9.3,0);g.rotation.set(0,[2.45,.6,2.5,2.3,2.2,2.5,2.2,2.3][i],0);if(g.userData.p.spin)g.userData.p.spin.rotation.set(0,-.3,0);pcam.position.set(0,3,52)}
  else if(kind==='mount'){g.position.set(0,-1.35,0);g.rotation.set(0,2.2,0);pcam.position.set(0,1,8.4)}
  else{g.position.set(0,kind==='ray'?0:-.9,0);g.rotation.set(kind==='ray'?.5:0,.35,0);pcam.position.set(0,1.4,6.4)}
  pcam.lookAt(0,0,0);const w=220,h=184,c=document.createElement('canvas');c.width=w;c.height=h;const q=R.getPixelRatio(),H=R.domElement.height;
  R.setViewport(0,0,w/q,h/q);R.setScissor(0,0,w/q,h/q);R.setScissorTest(true);R.render(ps,pcam);c.getContext('2d').drawImage(R.domElement,0,H-h,w,h,0,0,w,h);R.setScissorTest(false);
  const s=R.getSize(new T.Vector2());R.setViewport(0,0,s.x,s.y);ps.remove(g);g.position.copy(pos);g.rotation.copy(rot);if(par)par.add(g);photo.set(id,c);return c;
}
export const stats=()=>({calls:R.info.render.calls,tris:R.info.render.triangles,geos:R.info.memory.geometries,tex:R.info.memory.textures,pr,particles:pc});
