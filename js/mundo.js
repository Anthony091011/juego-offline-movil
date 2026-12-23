// Mundo 3D de Vidria: lee el estado de la partida (G) y lo dibuja. No contiene reglas.
import * as T from './three.min.js?v=11';
import {U,M,hash,initMaterials,SHIPS,WARSHIPS,KINDS,LANDMARKS,CITY,bird,weed,tombArch,splinters,strider,clock,farMat,worn} from './modelos.js?v=11';
const ZP=4,PI=Math.PI,{sin,cos,abs,min,max}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const back=t=>{const u=t-1;return 1+2.4*u*u*u+1.4*u*u}; // rebote al llegar
const trail=[];
let frameN=0;
let R,scene,cam,sun,hemi,lamp,terrain,sky,skyU,envScene,pm,envRT=null,envKey='',envAt=-9;
let player,pet,boss=null,halo,tomb,wallTex,trails,points,winds,D=0,time=0,flat=0,bolt=0,calm=false,lastState='';
const TR=26,tu={uG0:{value:-9},uG1:{value:-8},uTr:{value:new Float32Array(TR).fill(99)},uSand:{value:null},uHeat:{value:0},uSky:{value:new T.Color()},uD:{value:0},uM:{value:0},uFlat:{value:0},uSalt:{value:0},uC0:{value:new T.Color()},uC1:{value:new T.Color()},uC2:{value:new T.Color()},uGlow:{value:0}};
const hex=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;

/* ---------- Dunas: la misma fórmula en la tarjeta gráfica y aquí ---------- */
const glassAt=(x,d)=>ease(tu.uG0.value,tu.uG0.value+12,d)*(1-ease(tu.uG1.value-12,tu.uG1.value,d))*(1-ease(13,20,abs(x)));
export function height(x,d){
  const a=abs(x),s=ease(5.2,17,a),r=1-abs(sin(d*.031+x*.055)),q=1-abs(sin(d*.053-x*.083+1.7));
  return((.22*sin(d*.12+sin(x*.35)*.8)+.1*sin(d*.31+x*.6))*(1-s*.5)+s*(r*r*6.2+q*q*3-.9)+ease(20,60,a)*5*(.5+.5*sin(d*.017+x*.05)))*(1-flat)*(1-.94*glassAt(x,d));
}
const GLSL=`uniform float uD,uM,uFlat,uG0,uG1;
float gls(vec2 p){return smoothstep(uG0,uG0+12.,p.y)*(1.-smoothstep(uG1-12.,uG1,p.y))*(1.-smoothstep(13.,20.,abs(p.x)));}
float hgt(vec2 p){float a=abs(p.x),s=smoothstep(5.2,17.,a),r=1.-abs(sin(p.y*.031+p.x*.055)),q=1.-abs(sin(p.y*.053-p.x*.083+1.7));
return((.22*sin(p.y*.12+sin(p.x*.35)*.8)+.1*sin(p.y*.31+p.x*.6))*(1.-s*.5)+s*(r*r*6.2+q*q*3.-.9)+smoothstep(20.,60.,a)*5.*(.5+.5*sin(p.y*.017+p.x*.05)))*(1.-uFlat)*(1.-.94*gls(p));}`;
const CELL=1.6;
// Arena de 8 m calculada una vez: pendiente de las ondas (rg), altura (b) y grano (a)
function sandTexture(){
  const n=256,H=new Float32Array(n*n),d=new Uint8Array(n*n*4),W=2*PI/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*W,v=y*W,w=1.1*sin(u*2+sin(v)*1.3)+.7*sin(u*3-v*2+1)+.45*sin(u*5+v*3+2)+.3*sin(v*4-u*7),s=sin(v*13+u*2+w),a=.62+.38*sin(u*2-v+sin(v*2));H[y*n+x]=(s+.32*cos(2*(v*13+u*2+w)))*a}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const h=(a,b)=>H[((b+n)%n)*n+(a+n)%n],i=(y*n+x)*4;d[i]=128+clamp((h(x+1,y)-h(x-1,y))*90,-127,127);d[i+1]=128+clamp((h(x,y+1)-h(x,y-1))*90,-127,127);d[i+2]=128+clamp(h(x,y)*80,-127,127);d[i+3]=Math.random()*255}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}
function makeTerrain(){
  tu.uSand.value=sandTexture();
  const nx=72,nz=126,P=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1;P.push(Math.sign(u)*(abs(u)*14+Math.pow(abs(u),3)*76),0,12-j*CELL)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);
  const m=new T.MeshStandardMaterial({roughness:.92,metalness:0});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,tu,{uT:U.time});
    s.vertexShader=GLSL+'varying vec2 vS;varying float vH,vG;varying vec3 vW;\n'+s.vertexShader
      .replace('#include <beginnormal_vertex>','vec3 wq=(modelMatrix*vec4(position,1.)).xyz;vec2 gp=vec2(wq.x,uD-wq.z);float hh=hgt(gp);vec3 objectNormal=normalize(vec3(hh-hgt(gp+vec2(.35,0.)),.35,hgt(gp+vec2(0.,.35))-hh));vS=vec2(wq.x,uM-wq.z);vH=hh;vG=gls(gp);vW=vec3(wq.x,wq.y+hh,wq.z);')
      .replace('#include <begin_vertex>','vec3 transformed=vec3(position.x,position.y+hh,position.z);');
    s.fragmentShader=`uniform vec3 uC0,uC1,uC2,uSky;uniform float uSalt,uT,uGlow,uHeat,uFlat,uTr[${TR}];uniform sampler2D uSand;varying vec2 vS;varying float vH,vG;varying vec3 vW;float gGls,gEdge,gCk;vec2 gN;
float h2(vec2 p){p.y=mod(p.y,640.);p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec2 crack(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),q=n+g;vec2 o=vec2(h2(q),h2(q+vec2(37.,11.)))*.7+.15;float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
`+s.fragmentShader
      .replace('#include <color_fragment>',`float vz=vViewPosition.z,far=smoothstep(46.,10.,vz),big=ns(vS*.25);
        vec4 sa=texture2D(uSand,vS/8.),sb=texture2D(uSand,vec2(vS.x*.31,vS.y/20.)),sc=texture2D(uSand,vS*1.25);
        float spec=0.,edge=0.,rp=(sa.b-.5)*2.*far;gGls=vG;gN=(sa.xy-.5)*2.*far*.62+(sb.xy-.5)*.5*far+(sc.xy-.5)*.35*smoothstep(16.,5.,vz);gN*=(1.-uSalt*.85)*(1.-vG);
        vec3 sand=mix(uC1,uC2,clamp(.2+vH*.075+(big-.5)*.3+rp*.13,0.,.9));sand=mix(sand,uC0,smoothstep(.6,-.7,vH)*.14*(1.-uSalt)+(1.-sb.b)*.1);
        sand*=.86+.28*mix(.5,sc.a,smoothstep(26.,6.,vz));
        if(uSalt>.01){vec2 ck=crack(vS*.5);edge=(1.-smoothstep(.0,.09,ck.y))*uSalt;sand=mix(sand,uC2*.96,uSalt*.55*far);sand=mix(sand,uC2*1.15,edge*.8*far);sand*=1.-uSalt*far*.12*smoothstep(.09,.3,ck.y)*(1.-smoothstep(.3,.6,ck.y));}
        float bk=vW.z+4.6;if(bk>0.&&bk<${((TR-1)*.5).toFixed(1)}&&abs(vW.x)<5.&&uFlat<.5&&vG<.5){int ti=int(bk*2.);float t0=uTr[ti],t1=uTr[ti+1];if(t0<50.&&t1<50.){float o=abs(vW.x-mix(t0,t1,fract(bk*2.)))-.74,g=exp(-o*o*95.),l=exp(-(abs(o)-.2)*(abs(o)-.2)*140.),w=1.-bk*.035;sand*=1.-.34*g*w;sand=mix(sand,uC2,l*.3*w);gN.x+=sign(vW.x-t0)*o*g*9.*w;gN.y+=g*sin(vS.y*24.)*.12;}}
        gCk=0.;if(vG>.01){vec3 V=normalize(vW-cameraPosition);vec2 pb=vS+vec2(V.x,-V.z)/max(-V.y,.2)*1.7;vec2 cs=vec2(9.,20.),id=floor(pb/cs),q=(fract(pb/cs)-.5)*cs;float ra=(h2(id)-.5)*1.6;q=mat2(cos(ra),-sin(ra),sin(ra),cos(ra))*(q-vec2(h2(id+3.)-.5,0.)*2.);
          float hw=1.75*(1.-pow(abs(q.y)/6.,2.4)),ins=smoothstep(.12,-.12,abs(q.x)-hw)*step(abs(q.y),6.)*step(.35,h2(id+7.)),rib=max(smoothstep(.2,1.,sin(q.y*5.+ns(q*2.)*.9)),max(smoothstep(.16,.05,abs(q.x)),smoothstep(.22,.1,abs(abs(q.x)-hw))));
          vec3 deep=mix(uC1*vec3(.12,.3,.3),vec3(.015,.11,.12),.6);deep=mix(deep,deep*1.9+uC2*.05,ins*(.35+.65*rib)*(.55+.45*ns(q*1.7+id)));deep+=uC2*.05*ns(pb*.9);vec2 wp=vec2(ns(vS*.9),ns(vS*.9+31.))*1.5+vec2(ns(vS*3.2),ns(vS*3.2+17.))*.35;vec2 k=crack(vS*.2+wp*.22);float km=smoothstep(.28,.62,ns(vS*.16+9.));gCk=(1.-smoothstep(.0,.022+.02*km,k.y))*km*smoothstep(60.,12.,vz);deep+=uC2*.3*gCk;
          float fr=pow(1.-max(0.,-V.y),4.);deep=mix(deep,uSky,fr*.55);sand=mix(sand,deep,smoothstep(.25,.75,vG+(sa.b-.5)*.4));}
        float spk=step(.9955,h2(floor(vS*24.)))*smoothstep(26.,8.,vz)*(1.-vG)*(.4+.6*sin(uT*4.+vS.x*90.+vS.y*40.));
        float mir=uHeat*smoothstep(48.,95.,vz)*smoothstep(.1,.7,sin(vW.z*.5+sin(uT*2.3+vW.x*.4)*1.6)*.5+.5)*smoothstep(12.,3.,abs(vW.x));sand=mix(sand,uSky,mir*.5);gEdge=edge;
        diffuseColor.rgb=sand;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.42,uSalt*(1.-gEdge)),.27+gCk*.4,smoothstep(.3,.8,gGls));')
      .replace('#include <normal_fragment_maps>','gN+=gEdge*.25*vec2(h2(floor(vS*9.))-.5);gN+=gCk*.3;normal=normalize(normal+(viewMatrix*vec4(-gN.x,0.,gN.y,0.)).xyz*.55);')
      .replace('#include <emissivemap_fragment>',`{vec3 vv=normalize(cameraPosition-vW);float rim=pow(1.-max(0.,vv.y),5.)*.16*(1.-gGls)*far;totalEmissiveRadiance+=uC2*(max(0.,spk)*(.8+uGlow*2.)+rim*(1.-uGlow))+vec3(.1,.7,.65)*gCk*(.12+uGlow*.8)*gGls;}`);
  };
  terrain=new T.Mesh(g,m);terrain.receiveShadow=true;terrain.frustumCulled=false;scene.add(terrain);
}

/* ---------- Cielo ---------- */
function makeSky(){
  skyU={uTop:{value:new T.Color()},uHaze:{value:new T.Color()},uLight:{value:new T.Color()},uSun:{value:new T.Vector3(0,.2,-1)},uT:U.time,uNight:{value:0},uEcl:{value:0},uStorm:{value:0},uFl:{value:0},uSh:{value:0},uLin:{value:0},uM1:{value:new T.Vector3(0,.4,-1)},uM2:{value:new T.Vector3(0,.4,-1)},uHeat:tu.uHeat};
  const mat=new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
    vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform vec3 uTop,uHaze,uLight,uSun,uM1,uM2;uniform float uHeat,uT,uNight,uEcl,uStorm,uFl,uSh,uLin;varying vec3 vD;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7)*.08;}
vec3 moon(vec3 c,vec3 d,vec3 m,float r,vec3 tint){float a=distance(d,m)/r;if(a>1.02||uNight<.02)return c+tint*exp(-a*1.3)*.22*uNight;vec3 x=normalize(cross(m,vec3(0.,1.,0.))),yy=cross(x,m);vec2 q=vec2(dot(d,x),dot(d,yy))/r;float s=clamp(dot(vec3(q,sqrt(max(0.,1.-a*a))),normalize(vec3(-.6,.35,.75))),0.,1.),cr=smoothstep(.42,.68,n(q*4.+m.xy*90.))*.22+n(q*11.)*.12;return mix(c,mix(uTop*.8,tint*(1.-cr),.1+s*.9),smoothstep(1.,.96,a)*smoothstep(0.,.35,uNight)*(1.-uStorm*.8));}
void main(){vec3 d=normalize(vD);float y=d.y,az=atan(d.x,-d.z);if(uLin<.5)az+=sin(y*230.-uT*6.)*.0022*uHeat*smoothstep(.13,.02,y);
  vec3 c=mix(uHaze,uTop,pow(smoothstep(.0,.62,y),.72));
  float a=distance(d,uSun),nt=max(uNight,uEcl);
  c+=uLight*(exp(-a*5.)*.34+exp(-a*17.)*.3)*(1.-uEcl*.7)*(1.-uStorm*.6)*smoothstep(-.2,.02,uSun.y);
  vec2 sp=vec2(az*46.,y*52.);float st=h(floor(sp)),sf=length(fract(sp)-.5-(vec2(h(floor(sp)+3.),h(floor(sp)+9.))-.5)*.6);
  c+=vec3(.9,.95,1.)*step(.86,st)*smoothstep(.11,.0,sf)*(.55+.45*sin(uT*2.+st*300.))*nt*smoothstep(.05,.25,y);
  float bd=fb(vec2(az*1.6+y*2.6,y*5.-az));c+=mix(uLight,uTop*2.,.4)*pow(max(0.,bd-.42),1.5)*nt*.9;
  vec3 pl=normalize(vec3(-.2,.47,-1.));vec3 px=normalize(cross(pl,vec3(.28,1.,0.))),py=cross(px,pl);vec2 q=vec2(dot(d,px),dot(d,py))/.072;float pr=length(q);
  if(dot(d,pl)>0.){float disc=smoothstep(1.,.97,pr),sh=clamp(dot(normalize(vec3(q,sqrt(max(0.,1.-pr*pr)))),normalize(vec3(.75,.1,.6))),0.,1.);
    vec3 pc=mix(uTop,mix(uLight,uHaze,.35+.2*sin(q.y*14.+n(q*4.)*3.)),.16+sh*.84);c=mix(c,pc,disc*(.72+.28*nt)*(1.-uStorm));
    float rr=length(q*vec2(1.,3.6)),rg=smoothstep(1.32,1.38,rr)*smoothstep(2.15,2.05,rr)*(.55+.45*sin(rr*34.));if(q.y>0.)rg*=1.-disc;c=mix(c,uLight,rg*.55*(1.-uStorm));}
  float cl=fb(vec2(az*2.2+uT*.008,y*13.+n(vec2(az*3.,y*4.))));float cm=smoothstep(.5,.78,cl)*smoothstep(.02,.12,y)*smoothstep(.62,.2,y);
  c=mix(c,mix(uHaze,uLight,.55+.4*exp(-a*3.)),cm*.55*(1.-nt*.6));
  c=moon(c,d,uM1,.06,mix(vec3(.93,.96,1.),uLight,.25));c=moon(c,d,uM2,.028,mix(vec3(1.,.74,.6),uLight,.2));float disk=smoothstep(.056,.052,a);c=mix(c,vec3(1.,.985,.93)*mix(vec3(1.),vec3(.88,.95,1.),uNight),disk*(1.-uStorm*.7));
  float ea=distance(d,normalize(uSun+vec3(.05*(1.-uEcl),.0,0.)));c=mix(c,vec3(.02,.015,.05),smoothstep(.06,.056,ea)*smoothstep(.0,.35,uEcl));c+=vec3(1.,.8,.55)*exp(-abs(ea-.06)*55.)*uEcl*.95;
  for(int i=0;i<3;i++){float f=float(i),m=.018+.03*(2.-f)+(.05-.012*f)*fb(vec2(az*(3.+f*2.)+f*17.+uSh*(.0004+f*.0005),f*5.));float t=fb(vec2(az*(2.2+f)+f*31.+uSh*(.0004+f*.0005),2.));m+=(smoothstep(.5,.525,t)+.55*smoothstep(.6,.62,t))*.026;
    vec3 mc=mix(uHaze,mix(uTop,uHaze,.45),.52-f*.13);mc=mix(mc,uHaze,smoothstep(.075,-.005,y)*.85);c=mix(c,mc,smoothstep(m+.0025,m-.0025,y)*(1.-uStorm*.8));}
  c=mix(c,uHaze,uStorm*.82);c+=uFl*vec3(.75,.85,1.)*(.35+cl*.6);if(y<0.)c=uLin>.5?mix(uHaze,uLight,.35)*.6:uHaze;
  gl_FragColor=vec4(mix(c,pow(max(c,0.),vec3(2.2))*(1.+disk*14.),uLin),1.);}`});
  sky=new T.Mesh(new T.SphereGeometry(300,40,24),mat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
  envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(20,40,24),mat));pm=new T.PMREMGenerator(R);
}
const envs=new Map();
function refreshEnv(key){
  if(envs.has(key)){scene.environment=envs.get(key).texture;return}
  const o=skyU.uStorm.value,f=skyU.uFl.value;skyU.uLin.value=1;skyU.uFl.value=0;
  const rt=pm.fromScene(envScene,.02,.1,60);skyU.uLin.value=0;skyU.uStorm.value=o;skyU.uFl.value=f;
  scene.environment=rt.texture;envs.set(key,rt);
}

/* ---------- Partículas ---------- */
const PN=1000;
let cityNow=null;const cityAt=d=>!!cityNow&&d>cityNow[0]&&d<cityNow[1];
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
const VAR={ramp:1,fork:1,rock:3,spire:3,salt:3,prism:3,hull:2,mast:3,palm:3,cliff:3,column:3,geyser:1,mount:4};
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
    case'shard':y+=o.h||0;p.spin.position.y=.7+sin(t*3+d*.4)*.12;p.spin.rotation.y=t*3;dot(x,y+.7,-z,1.5,1,.8,.4,.2);break;
    case'heart':p.spin.position.y=.95+sin(t*3)*.12;p.spin.rotation.y=t*2.4;dot(x,y+.95,-z,2.4,.45,1,.88,.34);break;
    case'ramp':p.flag.rotation.y=p.flag2.rotation.y=-.5+sin(t*4)*.3;p.chev.position.y=.03+.05*sin(t*6);break;
    case'fork':p.danger.rotation.y=o.side>0?0:PI;p.danger.position.z=o.side>0?0:3.8;p.calm.rotation.y=o.side>0?PI:0;p.calm.position.z=o.side>0?3.8:0;dot(x+o.side*2.3,y+4.9,-z+1.9,3,1,.4,.15,.5);dot(x-o.side*2.3,y+3.8,-z+1.9,2.4,.4,1,.85,.4);break;
    case'mount':sails(p,t,sin(t)*.1);g.rotation.y=sin(t*.6)*.22;g.rotation.z=sin(t*1.3)*.06;if(p.ring)p.ring.scale.setScalar(1+.1*sin(t*4));if(o.kind==='mount'){dot(x,y+1.2,-z,4.6,.6,.95,1,.2);for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;dot(x+sin(i*2+t)*.9,y+u*3.6,-z,.25,.7,1,1,.8*(1-u))}}break;
  }
  if(o.kind==='ghost'&&d<16)g.scale.multiplyScalar(max(.02,ease(3,16,d)));
  g.position.set(x,y,-z);
}
function sails(p,t,turn){for(const n of['sail','sail2','sail3'])if(p[n]){p[n].rotation.y=turn+sin(t*1.7+n.length)*.045;p[n].scale.z=1+sin(t*2.6+n.length)*.16}if(p.scarf)p.scarf.rotation.y=-1.2+sin(t*5)*.25;if(p.flag)p.flag.rotation.y=-.6+sin(t*2)*.2}

/* ---------- Inicio ---------- */
let clockG,giant,caravan=[],city=[],rays,old={},wood=[],sandC=[1,.9,.7],marks=[],flock=[],weeds=[],arches=[],pr=2,prMax=2;
export function init(canvas,quiet){
  calm=quiet;R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;prMax=pr=min(devicePixelRatio||1,(innerWidth*(devicePixelRatio||1)>1100)?1.8:1.7);R.setPixelRatio(pr);
  initMaterials();scene=new T.Scene();scene.fog=new T.Fog('#f7b38a',30,170);cam=new T.PerspectiveCamera(62,.46,.2,420);
  hemi=new T.HemisphereLight('#fff','#a86',.5);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:26,bottom:-16,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
  lamp=new T.PointLight('#ffb860',0,26,1.6);scene.add(hemi,sun,sun.target,lamp);
  makeSky();makeTerrain();makePoints();ringGeo=new T.RingGeometry(1.75,2,40);
  player={ships:{},g:new T.Group(),y:0,vy:0,heel:0,pitch:0};scene.add(player.g);
  for(const[i,id]of Object.keys(SHIPS).entries()){const s=index(proto('mount:'+i).clone());s.visible=!i;player.ships[id]=s;player.g.add(s);const m=new Map();s.traverse(o=>{if(!o.isMesh)return;const sail=['sail','sail2'].includes(o.parent.name)&&o.material.side===T.DoubleSide,hull=[M.wood,M.dark,M.pale,M.iron].includes(o.material)&&!/arm|leg|torso/.test(o.parent.name);if(!sail&&!hull)return;if(!m.has(o.material)){const c=sail?worn(o.material):o.material.clone();m.set(o.material,c);if(hull)wood.push([c,c.color.clone()])}o.material=m.get(o.material)});const f=index(proto('mount:'+i).clone());f.visible=false;old[id]=f;scene.add(f)}
  player.g.scale.setScalar(.88);player.dano=splinters();player.g.add(player.dano);player.id='comun';
  farMat.uniforms.uH.value=skyU.uHaze.value;farMat.uniforms.uT.value=skyU.uTop.value;farMat.uniforms.uL.value=skyU.uLight.value;clockG=clock();clockG.traverse(o=>{o.frustumCulled=false;if(o.isMesh)o.renderOrder=-5});scene.add(clockG);
  giant=index(strider());scene.add(giant);
  for(let i=0;i<4;i++){const s=index(proto('mount:'+[2,0,2,1][i]).clone());s.traverse(o=>{o.castShadow=false});s.scale.setScalar(1.5);caravan.push(s);scene.add(s)}
  const kinds=CITY.map(f=>f());for(let i=0;i<10;i++){const g=kinds[i%5===4?2:i%2].clone();g.scale.setScalar(i%5===4?1:1.1+hash(i)*.35);city.push(g);scene.add(g)}
  rays=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{uP:{value:new T.Vector2()},uA:{value:.5},uI:{value:0},uC:{value:new T.Color()},uT:U.time},transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform vec2 uP;uniform vec3 uC;uniform float uA,uI,uT;varying vec2 vP;float h(float x){return fract(sin(x*127.1)*43758.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){vec2 d=vP-uP;d.x*=uA;float r=length(d),a=atan(d.x,-d.y);float s=n(a*5.+uT*.1+20.)*.6+n(a*11.-uT*.16+50.)*.4;gl_FragColor=vec4(uC*(smoothstep(.45,.95,s)*exp(-r*1.5)*smoothstep(.02,.35,r)*.34+exp(-r*3.2)*.16)*uI,1.);}'}));rays.frustumCulled=false;rays.renderOrder=9;scene.add(rays);
  halo=new T.Mesh(new T.SphereGeometry(2.1,24,16),new T.ShaderMaterial({uniforms:{uA:{value:0},uT:U.time},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec3 vN,vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;vS=position;gl_Position=projectionMatrix*p;}'.replace('vN,vV;','vN,vV,vS;'),
    fragmentShader:'uniform float uA,uT;varying vec3 vN,vV,vS;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));float w=.5+.5*sin(vS.z*7.+uT*22.+sin(vS.x*4.+vS.y*3.)*1.5);gl_FragColor=vec4(mix(vec3(.2,.85,.78),vec3(.85,1.,.96),f),uA*(pow(f,2.2)*(.75+.35*w)+w*.05));}'}));halo.position.set(0,1.1,0);player.g.add(halo);
  pet=index(proto('ray:0').clone());pet.scale.setScalar(.36);scene.add(pet);
    for(let i=0;i<7;i++){const q=i%2?1:-1,g=new T.Group();g.userData={q,i,off:i*36};marks.push(g);scene.add(g)}
  for(let i=0;i<7;i++){const b=index(bird());b.scale.setScalar(2.2);flock.push(b);scene.add(b)}
  for(let i=0;i<3;i++){const w=weed();weeds.push(w);scene.add(w)}
  tomb=new T.Group();for(let i=0;i<8;i++){const a=tombArch();arches.push(a);tomb.add(a)}
  for(const q of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(110,14),M.brick);w.rotation.y=-q*PI/2;w.position.set(q*6.4,5,-42);w.receiveShadow=true;tomb.add(w)}tomb.visible=false;scene.add(tomb);
  canvas.addEventListener('webglcontextrestored',()=>{envAt=-9});resize();
}
export function resize(){const c=R.domElement,w=c.clientWidth||390,h=c.clientHeight||844;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();points.material.uniforms.uH.value=h*pr/(2*Math.tan(cam.fov*PI/360))}
export function setCloth(cloak,scarf){M.cloak.color.set('#'+cloak.split(' ')[2]).lerp(new T.Color('#'+cloak.split(' ')[3]),.35);M.cape.color.copy(M.cloak.color);M.scarf.color.set('#'+scarf.split(' ')[2])}
// Prepara y sube a la gráfica todos los modelos antes de jugar: así no hay tirones en la carrera
const queue=[],shown=[];let total=0;
export function warm(){
  for(const g of shown.splice(0)){scene.remove(g);g.scale.setScalar(1);g.position.set(0,0,0)}
  if(!total){
    for(const k of[...Object.keys(KINDS),'mount'])for(let v=0;v<(VAR[k]||1);v++){const key=k+':'+v,n=['shard'].includes(k)?26:['rock','spire','geyser','salt','prism','wave','column','cliff'].includes(k)?4:3;queue.push(()=>{const L=[];for(let i=0;i<n;i++)L.push(take(key));pools.set(key,[...(pools.get(key)||[]),...L]);return L[0]})}
    for(const k of['rock','spire','salt','hull','palm','mount'])queue.push(()=>{const g=take('!'+k+':0');pools.set('!'+k+':0',[g]);return g});
    for(let i=0;i<8;i++)queue.push(()=>bossOf(i));for(const n in LANDMARKS)for(const v of[0,1])queue.push(()=>mark(n,v));
    for(const g of[city[0],city[1],city[4],giant,player.dano,tomb.children[0],weeds[0],weeds[1],weeds[2],flock[0],pet,...Object.values(player.ships)])queue.push(()=>{const u=g.userData;g.userData={};const c=g.clone();g.userData=u;c.visible=true;return c});for(let i=0;i<8;i++)queue.push(()=>{warm.env=i});total=queue.length;
  }
  const t=performance.now();while(queue.length&&performance.now()-t<14){const g=queue.shift()();if(g){g.traverse(o=>{o.frustumCulled=false});g.scale.setScalar(.04);g.position.set(0,-3,-9);scene.add(g);shown.push(g)}else break}
  return shown.length||queue.length?1-queue.length/total:1.01;
}
export const cooled=()=>{for(const g of[...bosses,...Object.values(mk)])g.traverse(o=>{o.frustumCulled=true})};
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
const tmp=new T.Color(),v3=new T.Vector3(),look3=new T.Vector3(0,1,-14),camP=new T.Vector3(3,3,4),sunV=new T.Vector3();
const rgb=(c,o)=>o.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace),raw=(c,o)=>o.setRGB(c[0]/255,c[1]/255,c[2]/255,T.NoColorSpace);
// Altura del sol al empezar y al acabar cada zona: un día entero por vuelta
const DAY=[[.07,.24],[.24,.36],[.36,.42],[.42,.24],[.24,.045],[.045,-.14],[-.2,-.05],[-.05,.07]];
let grass=null;
function ride(p,G,now,lean){ // Iru maneja el velero con el cuerpo
  const P=p.pilot,j=clamp((G.jump||0)/.45,0,1),air=G.air>0?1:0,cr=max((G.haze||0)*.9,G.wx==='muro'&&G.storm>0?.7:0,air*.5,clamp((G.land||0)*2,0,1));
  player.cr=lerp(player.cr||0,cr,.12);const c=player.cr,y0=P.userData.y,z0=P.userData.z??=P.position.z;
  P.position.set(-lean*.3+(j?(player.fromX-G.x)*j:0),y0-c*.1+sin(j*PI)*1.9,z0+j*1.2);P.rotation.set(0,-lean*.7+.18,0);
  p.torso.position.y=p.torso.userData.y-c*.05;p.torso.rotation.set(-.14-c*.5-(j?.3:0),lean*.35,lean*.62+sin(now*1.7)*.025);
  p.legL.rotation.set(j?-.9*j:c*.35+.08,0,-.1-c*.12);p.legR.rotation.set(j?.8*j:-c*.35-.08,0,.1+c*.12);p.legL.scale.y=p.legR.scale.y=1-c*.14;
  p.armR.rotation.set(j?1.6*j:.35+abs(lean)*.75+sin(now*3.1)*.06,0,j?.8*j:.12);p.armL.rotation.set(j?1.4*j:-.15+lean*.6-c*.3,0,j?-.8*j:-.18-max(0,-lean)*.5);
  p.head.rotation.set(c*.3+sin(now*.9)*.04,-lean*.7+sin(now*.43)*.22*(1-c),-lean*.25);p.cape.rotation.set(-.12-clamp((G.speed-20)/60,0,.45)-abs(lean)*.25-air*.4+sin(now*5.3)*.07,0,-lean*.5+sin(now*3.7)*.05);
}
export function render(G,pal,zone,dt,now){
  time=now;U.time.value=calm?now*.4:now;D=G.dist;pc=0;bolt=max(0,bolt-dt*3.5);
  const inTomb=G.tomb>0,play=G.state!=='menu',haze=G.haze||0,ecl=G.ecl||0,q0=DAY[zone],sn=play?G.sun||0:.3,E=lerp(q0[0],q0[1],sn),night=inTomb?0:1-ease(-.06,.11,E);
  flat+=((inTomb?1:0)-flat)*min(1,dt*9);if(inTomb)flat=1;tu.uFlat.value=flat;tu.uD.value=D;tu.uM.value=((D%640)+640)%640;
  tu.uG0.value=play&&G.glass?G.glass[0]:-9;tu.uG1.value=play&&G.glass?G.glass[1]:-8;const onGlass=glassAt(G.x,D+ZP);
  tu.uSalt.value+=((zone===1&&!inTomb?1:0)-tu.uSalt.value)*min(1,dt*.8);tu.uGlow.value+=(max(night,ecl)-tu.uGlow.value)*min(1,dt);
  tu.uHeat.value+=(([.15,.8,1,.7,.25,0,0,.1][zone])*(inTomb?0:1)*(1-haze)-tu.uHeat.value)*min(1,dt);
  rgb(pal[0],tu.uC0.value);rgb(pal[1],tu.uC1.value);rgb(pal[2],tu.uC2.value);for(let i=0;i<3;i++)sandC[i]=lerp(pal[2][i],pal[1][i],.35)/255;
  terrain.position.z=((D%CELL)+CELL)%CELL;
  // cielo, niebla y luz
  const nt=skyU.uNight;nt.value+=(night-nt.value)*min(1,dt*1.5);skyU.uEcl.value=ecl;skyU.uStorm.value=haze;skyU.uSh.value=D;skyU.uFl.value=bolt*.7;
  const hz=pal[3].map((v,i)=>lerp(v,pal[1][i],haze*.45));raw(hz,skyU.uHaze.value);raw(pal[4],skyU.uTop.value);raw(pal[2],skyU.uLight.value);rgb(hz,tu.uSky.value).lerp(rgb(pal[4],tmp),.3);
  const az=lerp(.16,-.09,sn);skyU.uSun.value.set(sin(az)*cos(E),sin(E),-cos(az)*cos(E));
  const m1=.06+night*.2,m2=.02+night*.1;skyU.uM1.value.set(sin(-.13)*cos(m1),sin(m1),-cos(-.13)*cos(m1));skyU.uM2.value.set(sin(.17)*cos(m2),sin(m2),-cos(.17)*cos(m2));
  rgb(hz,scene.fog.color);const lens=G.lens||0,see=haze*(1-lens*.15)*(G.boss&&zone===6?.35:1);scene.fog.near=inTomb?14:lerp(34,3,see);scene.fog.far=inTomb?74:lerp(185,60,see);
  R.toneMappingExposure=inTomb?1.15:1.04;
  v3.set(lerp(.7,-.55,sn),lerp(.62,1.2,clamp(E/.4,0,1)),.24).normalize();
  sun.target.position.set(G.x*.4,0,-14);sun.position.copy(sun.target.position).addScaledVector(v3,55);
  rgb(pal[2],sun.color).lerp(tmp.set('#fff'),.45);sun.intensity=inTomb?0:lerp(3.8,1.6,max(nt.value,ecl*.75))*(1-haze*.55);
  rgb(pal[4],hemi.color).lerp(rgb(pal[3],tmp),.55);rgb(pal[1],hemi.groundColor);hemi.intensity=(inTomb?.5:.7)+nt.value*.5+bolt*3;scene.environmentIntensity=inTomb?.16:.55*(1-ecl*.5);
  sky.visible=clockG.visible=!inTomb;scene.background=inTomb?scene.fog.color:null;
  if(warm.env!==undefined){const i=warm.env,z=warm.pals[i];warm.env=undefined;raw(z[3],skyU.uHaze.value);raw(z[4],skyU.uTop.value);raw(z[2],skyU.uLight.value);refreshEnv(i);envKey='';raw(hz,skyU.uHaze.value);raw(pal[4],skyU.uTop.value);raw(pal[2],skyU.uLight.value)}
  if(envKey!==zone){envKey=zone;refreshEnv(zone)}
  // rayos de sol
  tmpV.copy(night>.6?skyU.uM1.value:skyU.uSun.value).multiplyScalar(200).add(cam.position).project(cam);const ru=rays.material.uniforms;ru.uP.value.set(tmpV.x,tmpV.y);ru.uA.value=cam.aspect;ru.uI.value=inTomb||calm?0:(night>.6?.3:.62*ease(-.05,.05,E))*(1-ecl)*(.75+haze*.6);raw(pal[2],ru.uC.value);rays.visible=ru.uI.value>.02;
  // velero
  const px=G.x,wx=glassAt(px,D+ZP),py=height(px,D+ZP),slope=(height(px,D+ZP+1.6)-height(px,D+ZP-1.6))/3.2,j=clamp((G.jump||0)/.45,0,1),sh=player.g,aT=G.air>0?1-G.air/1.25:0,fly=G.air>0?4*aT*(1-aT)*3.3+1.25*(1-aT)*ease(0,.08,aT):0;
  player.y+=(py-player.y)*min(1,dt*16);player.pitch+=(slope-player.pitch)*min(1,dt*9);
  const wearK=play?ease(62,3,G.stam):0,worn_=play?ease(32,4,G.stam):0,lean=G.lean||0,dead=G.state==='over';player.sink=dead?min(1.5,(player.sink||0)+dt*1.4):0;
  U.wear.value+=(wearK-U.wear.value)*min(1,dt*3);const hurt=play?1-G.lives/G.maxL:0;for(const[m,c]of wood)m.color.copy(c).multiplyScalar(1-.38*wearK-.12*hurt);player.dano.visible=wearK>.35||hurt>.6;player.dano.scale.y=.6+wearK*.6;
  const id=G.mount?.id||'comun';
  if(id!==player.id||(G.jump>.4&&!player.was)){const o=old[player.id];for(const n in old)old[n].visible=false;if(play&&G.jump>0){o.visible=true;player.old=o;player.oldT=0;o.position.copy(sh.position);o.rotation.copy(sh.rotation);o.scale.setScalar(.88);o.userData.p.pilot.visible=false;player.fromX=player.lastX??px}player.id=id}
  player.was=G.jump>.4;player.lastX=px;
  if(player.old){player.oldT+=dt;const o=player.old;o.position.z+=dt*(G.speed||20);o.position.y-=dt*player.oldT*2;o.rotation.z+=dt*1.6;o.rotation.y+=dt;if(player.oldT>1){o.visible=false;player.old=null}}
  sh.position.set(px+(worn_?sin(now*42)*.03*worn_:0),player.y+.08+fly+sin(now*7)*.02-player.sink*.7,-ZP);
  sh.rotation.set(Math.atan(player.pitch)+sin(now*3.1)*.02+(G.air>0?(.5-aT)*.62:0)+player.sink*.2,-lean*.75,-lean*(G.air>0?1.1:.68)+cos(now*2.3)*.025+worn_*sin(now*9)*.05+player.sink*.35);
  for(const n in player.ships){const s=player.ships[n];s.visible=n===id;if(s.visible){sails(s.userData.p,now*(1+(G.burst>0?1:0)),lean*.9);ride(s.userData.p,G,now,lean)}}
  sh.visible=!(G.inv>0&&!dead&&(now*14|0)%2)||calm;
  {const a=halo.material.uniforms.uA;a.value=G.burst>0?min(1,G.burst*2):max(0,a.value-dt*3);halo.visible=a.value>.01}
  if(worn_>.02)for(let i=0;i<6;i++){const u=(now*.9+i/6)%1;dot(px+sin(i*5)*.4-lean*u*2,player.y+.9+u*1.8,-ZP+.5+u*2,.35+u*.9,.3,.22,.2,.6*worn_*(1-u))}
  if(G.burst>0)for(let i=0;i<14;i++){const u=(now*2.4+i/14)%1,a=i*2.4;dot(px+cos(a)*1.3,player.y+1.1+sin(a)*1.1,-ZP-1.5+u*6,.35,.5,1,.9,.8*(1-u))}
  // cortina de arena al girar y estela de los patines
  if(play&&!dead&&!(G.air>0)){const k=clamp(abs(lean)*2.4,.12,1)*(1-onGlass*.8),q=lean>0?-1:1;for(let i=0;i<26;i++){const u=(now*1.9+i*.0385)%1,s=abs(lean)>.12?q:i%2?1:-1,e=hash(i,3);dot(px+s*(.7+u*(.5+k*1.9)*(.5+e)),player.y+.1+sin(u*PI*.8)*(.25+k*1.5)*(.4+e*.8),-ZP+1.1-hash(i,5)*1.6+u*3.4,.28+u*(.5+k*.7),sandC[0],sandC[1],sandC[2],.62*k*(1-u))}}
  if(G.land>0)for(let i=0;i<30;i++){const u=1-G.land/.55,a=i*.21;dot(px+cos(a)*(.6+u*3),player.y+.2+sin(u*PI)*1*hash(i),-ZP+sin(a)*(.6+u*2.4),.7+u,sandC[0],sandC[1],sandC[2],.6*(1-u))}
  lamp.position.set(px,player.y+(inTomb?4.2:1.6),-ZP+(inTomb?1.8:-1.4));lamp.intensity=inTomb?70:(nt.value*15+ecl*9)*(1+.08*sin(now*13));
  pet.visible=!!(play&&G.petOn);if(pet.visible){const go=G.pet>0?min(1,G.pet):0;pet.position.set(G.petX,height(G.petX,D+6)+1.5+sin(now*3)*.25,-6-go*2);pet.rotation.set(0,PI,sin(now*2)*.2);const pp=pet.userData.p;pp.wingL.rotation.z=-sin(now*8)*.6;pp.wingR.rotation.z=sin(now*8)*.6}
  // surcos: posición del velero cada medio metro
  const T0=trail,tr=tu.uTr.value;if(D<(T0[0]?.d??0)||D-(T0[0]?.d??D)>9)T0.length=0;if(!T0.length||D-T0[0].d>.5){const n=T0.length>34?T0.pop():{};n.x=G.air>0||onGlass>.4||inTomb?99:px;n.d=D;T0.unshift(n)}
  for(let i=0,k=0;i<TR;i++){const d=D-i*.5;while(k<T0.length-1&&T0[k+1].d>d)k++;const a=T0[k],b=T0[k+1];tr[i]=!a||(i&&!b)?99:i===0||a.x>50?(i===0&&G.air>0?99:i?a.x:a.x>50?99:px):b.x>50?99:lerp(b.x,a.x,clamp((d-b.d)/max(.01,a.d-b.d),0,1))}
  // objetos
  frameN++;for(const o of G.objs){let g=live.get(o);if(!g){g=take(keyOf(o));live.set(o,g);scene.add(g)}g.userData.seen=frameN;animate(o,g,G,dt)}
  for(const[o,g]of live)if(g.userData.seen!==frameN){live.delete(o);scene.remove(g);const k=g.userData.key;if(!pools.has(k))pools.set(k,[]);pools.get(k).push(g)}
  drawBoss(G,dt);
  for(const s of G.shots||[]){const u=min(1,s.t),x=lerp(s.x,G.boss?.x??0,u),y=1.5+u*7+sin(u*PI)*4,z=-lerp(ZP+2,57,u);for(let k=0;k<6;k++)dot(x,y-k*.12,z+k*.8,(s.d>1?3:2)-k*.25,1,.85-k*.07,.4,.9-k*.14)}
  // horizonte cercano: ruinas, bandada y matojos
  const names=['ruin','obelisk','mesa','arch','mesa','ribs','obelisk','ruin'],step=252;
  for(const g of marks){const u=g.userData,zz=250-((D*.8+u.off)%step+step)%step,lap=Math.floor((D*.8+u.off)/step),want=(u.i%3===2?'mesa':names[zone])+(u.i%2);if(u.lap!==lap||!g.children.length){u.lap=lap;g.clear();g.add(mark(want.slice(0,-1),+want.slice(-1)).clone());g.rotation.y=hash(lap,u.i)*2-1;u.x=u.q*(34+hash(u.i,lap)*30)}g.position.set(u.x,height(u.x,D+zz)*.6-2-ease(205,250,zz)*30,-zz);g.visible=!inTomb&&zz>-10&&!(abs(u.x)<45&&cityAt(D+zz))}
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
  // el reloj roto crece en el horizonte
  if(!inTomb){const pr0=play?((G.zone||0)%8+sn)/8:.55,s=lerp(.6,1.22,pr0);clockG.scale.setScalar(s);clockG.position.set(cam.position.x+(play?lerp(-42,-50,pr0):-40),-9,cam.position.z-262);clockG.rotation.set(.04,.5,-.13);farMat.uniforms.uK.value=lerp(.72,1,pr0)*(1-haze*.9)}
  // zancudos
  {const c=(D*.35+now*1.5)%900,z=165-c*.22,x=70-c*.3;giant.visible=play&&!inTomb&&haze<.6&&!G.boss&&zone!==6&&c<470;if(giant.visible){giant.position.set(x,height(x,D+z)*.4-3+sin(now*1.1)*.5,-z-22);giant.rotation.y=1.2;giant.scale.setScalar(.8);const p=giant.userData.p;p.body.rotation.z=sin(now*.55)*.025;for(let i=0;i<6;i++){const f=now*1.1+(i%2?PI:0)+(i>>1)*2.1;p['leg'+i].rotation.x=sin(f)*.2;p['leg'+i].position.y=p['leg'+i].userData.y+max(0,cos(f))*2}}}
  // caravana: viaja contigo, saluda con faroles y huye de los barcos de guerra
  {player.flee=lerp(player.flee||0,G.boss?1:0,min(1,dt*.5));const c=(now*.6)%90,z=38+c,q=((now*.6/90)|0)%2?-1:1;caravan.forEach((s,i)=>{const zz=z+i*7,x=q*(15+i*2.2+sin(now*.3+i)*1.5+player.flee*60);s.visible=play&&!inTomb&&!G.route&&!cityAt(D+zz)&&zone!==3&&c<84;if(!s.visible)return;s.position.set(x,height(x,D+zz)+.1,-zz);s.rotation.set((height(x,D+zz+2)-height(x,D+zz-2))/4,-q*(.12+player.flee*1.1),sin(now*1.4+i)*.05);sails(s.userData.p,now+i,.2);s.userData.p.armR.rotation.x=1.2+sin(now*5+i)*.5;const b=.35+.65*max(0,sin(now*3-i*.9));dot(x,s.position.y+2.2,-zz+2,2.6,1,.75,.35,b*.75);for(let k=0;k<3;k++){const u=(now*.8+k/3)%1;dot(x+(k-1),s.position.y+.3+u,-zz+3+u*3,1+u*2,sandC[0],sandC[1],sandC[2],.35*(1-u))}})}
  // ciudad enterrada
  city.forEach((g,i)=>{const br=i%5===4,stp=230,off=i*23,lap=Math.floor((D+190-off)/stp),d=lap*stp+off,zz=d-D;g.visible=play&&!inTomb&&cityAt(d)&&zz>-14;if(!g.visible)return;const q=i%2?1:-1,x=br?0:q*(12.5+hash(i,lap)*9);g.position.set(x,(br?0:height(x,d)*.75-1.5)-ease(150,190,zz)*24,-zz);g.rotation.set(0,br?0:-q*(.35+hash(lap,i)*.5),br?0:q*.06);if(!br)dot(x,g.position.y+7,-zz+4,7,1,.68,.3,.13+night*.2)});
  // arena que el viento arranca de las crestas
  if(!inTomb&&!calm)for(let i=0;i<34;i++){const z=((i*5.9-D)%78+78)%78+3,q=i%2?1:-1,u=(now*.45+hash(i))%1,x0=q*(10+hash(i,2)*12),h=height(x0,D+z);if(h>2.4)dot(x0+u*5.5,h+.25+u*.9,-z,1.1+u*2.6,sandC[0]*1.06,sandC[1]*1.06,sandC[2]*1.06,.34*sin(u*PI)*min(1,(h-2.4)))}
  const g=points.geometry;g.setDrawRange(0,pc);for(const a of['position','aC','aS'])g.attributes[a].needsUpdate=true;
  // cámara
  cityNow=G.city;const wide=G.boss?1:0,fov=lerp(60,58,wide)+(G.burst>0?9:0)+clamp((G.speed-20)/30,0,1)*5;cam.fov+=(fov-cam.fov)*min(1,dt*4);cam.updateProjectionMatrix();
  if(play)v3.set(px*.66,6.3+player.y*.6+fly*.45+(inTomb?-1.4:0),9.2);else v3.set(3.1+sin(now*.22)*.7,1.75+player.y,.9);
  if(lastState==='menu'&&play){}lastState=G.state;const kk=1-Math.exp(-dt*(play?7:2));camP.x+=(v3.x-camP.x)*(play?1-Math.exp(-dt*12):kk);camP.y+=(v3.y-camP.y)*kk;camP.z+=(v3.z-camP.z)*(1-Math.exp(-dt*3.2));
  cam.position.copy(camP);if(G.shake>0&&!calm)cam.position.add(tmpV.set((Math.random()-.5)*G.shake*.9,(Math.random()-.5)*G.shake*.7,0));
  v3.set(play?px*.5:G.x*.9-.2,play?(G.boss?2.8:1.4)+player.y*.5+fly*.3:2.7+player.y,play?-17:-6);look3.lerp(v3,1-Math.exp(-dt*6));cam.lookAt(look3);if(!calm)cam.rotation.z+=-lean*.045;
  sky.position.copy(cam.position);R.render(scene,cam);
}
const tmpV=new T.Vector3();
// Baja la resolución si el móvil no llega a 60 imágenes por segundo, y la recupera si no sirve de nada
let acc=0,cnt=0,base=0,locked=0;
export function pace(ms){
  if(ms>120||locked)return;acc+=ms;if(++cnt<75)return;const a=acc/cnt;acc=cnt=0;
  if(base){if(a>base*.92){pr=pace.old;locked=1;R.setPixelRatio(pr);resize();return}base=0}
  if(a>19.5&&pr>1.1){pace.old=pr;base=a;pr=max(1.1,pr-.3);R.setPixelRatio(pr);resize()}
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
export const stats=()=>({calls:R.info.render.calls,tris:R.info.render.triangles,geos:R.info.memory.geometries,tex:R.info.memory.textures,prog:R.info.programs.length,pr,particles:pc});
