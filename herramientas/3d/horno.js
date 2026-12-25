// Horno: convierte modelos 3D en sprites pixel art (rampas de color, contorno negro y sombra en el suelo).
import * as T from './three.min.js';
import {M,initMaterials} from './modelos.js';
initMaterials();
const add=(k,o={})=>{M[k]=new T.MeshStandardMaterial(o);return M[k]};
for(const k of['tunic','tunicL','belt','bootL','bracer','hair','skin2','beard','bow','wrap','cloakL','robeA','robeAL','robeB','robeBL','robeC','robeCL','cactus','bush','flor','agua','clock','clockL','sandR','magma','tela','telaR','vig'])add(k);
// Rampas de 6 tonos, de sombra a luz. Los tonos de sombra tiran a violeta y los de luz a amarillo.
const h2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const auto=(hex,c=1)=>{const b=h2(hex),D=[34,16,44],L=[255,240,190];return[mix(b,D,.78*c),mix(b,D,.56*c),mix(b,D,.3*c),b,mix(b,L,.3*c),mix(b,L,.62*c)].map(v=>v.map(Math.round))};
const hexes=s=>s.split(' ').map(x=>h2('#'+x));
const RAMP={cloak:hexes('161a20 2e3840 50606a 7d9095 b0c0bc dfe6da'),scarf:hexes('35140f 6b291b a54a2c d47a4a f0ae78 ffd9a8')};
RAMP.cape=RAMP.cloak;RAMP.cloakL=hexes('2f3a30 56634c 8a9670 b9c08e dcdcae f6f2cf');
for(const[k,c]of Object.entries({wood:'#a9683a',dark:'#6b4330',pale:'#d2a472',dead:'#7d7666',iron:'#66707e',rust:'#9a5636',brass:'#dfa040',mirror:'#ffdc8c',rope:'#cbab7c',stone:'#c08a60',strata:'#c8683e',brick:'#cf9a68',skin:'#9a6e50',chitin:'#b04a32',bone:'#e6d3aa',leaf:'#5d9446',petal:'#e2808e',pearl:'#c9c6e4',salt:'#cdd3ea',glass:'#52cfc0',gold:'#ffbf3c',teal:'#7cf0dc',lamp:'#ffe08a',ember:'#ff8138',ghostly:'#8cf5c0',black:'#2a1c24',dark0:'#1c1218',iris:'#f0b440',pants:'#5e4a3e',boot:'#54382a',bootL:'#80583a',hand:'#c98c64',skin2:'#eab78c',tunic:'#7c7a4c',tunicL:'#a39a60',belt:'#6a3e26',bracer:'#8a5a34',hair:'#4a2a1e',beard:'#e8e0d0',bow:'#935026',wrap:'#e6cf9c',robeA:'#b0503c',robeAL:'#efc070',robeB:'#4c74a0',robeBL:'#d8dcc0',robeC:'#c8923c',robeCL:'#f3e2b0',cactus:'#5f9a58',bush:'#8a8a48',flor:'#e86a7c',agua:'#48a8b8',clock:'#b08a5c',clockL:'#8fc8c4',sandR:'#e0a868',magma:'#ff6a2a',tela:'#c8502f',telaR:'#f0d8a4',vig:'#a8805c',c_ivory:'#efdcb4',c_red:'#d0482e',c_green:'#8fa05a',c_slate:'#64809c',c_sun:'#f0a636',c_wine:'#8a2f40',c_torn:'#5a5650',c_night:'#5c60a8',c_white:'#e6e6ee',bird:'#3a2630',ghost:'#ffffff',wave:'#ffd9a0',jet:'#f3cf98',bolt:'#e8f8ff',ring:'#a8e4ff'}))RAMP[k]=RAMP[k]||auto(c);
RAMP.dark0=RAMP.black=[[18,12,20],[18,12,20],[24,16,26],[34,24,34],[54,42,52],[90,76,84]];
const GLOW={lamp:1.6,ember:1.3,ghostly:1.5,gold:.8,teal:.9,glass:.35,iris:1.4,magma:1.4,mirror:.45,skin2:.42,cloakL:.25,bone:.12,agua:.4,salt:.2};
const names=Object.keys(M).filter(k=>M[k]?.isMaterial&&RAMP[k]),idOf=new Map(names.map((k,i)=>[M[k],i]));
const LINE=[20,13,24],SS=4;
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.localClippingEnabled=true;R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;
const clip=[new T.Plane(new T.Vector3(0,1,0),.001)];
const idM=names.map((k,i)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{i:{value:(i+1)/255}},vertexShader:'varying float d,wy;void main(){vec4 w=modelMatrix*vec4(position,1.);wy=w.y;vec4 p=projectionMatrix*viewMatrix*w;d=p.z*.5+.5;gl_Position=p;}',fragmentShader:'uniform float i;varying float d,wy;void main(){if(wy<-.001)discard;float v=d*255.;gl_FragColor=vec4(i,floor(v)/255.,fract(v),1.);}'}));
const litM=names.map(k=>{const s=M[k];return new T.MeshLambertMaterial({color:s.map&&!['skin','chitin','cloak','cape','scarf','pants'].includes(k)?'#fff':'#c4c4c4',map:s.map&&!['skin','chitin','cloak','cape','scarf','pants'].includes(k)?s.map:null,side:T.DoubleSide,flatShading:!!s.flatShading,clippingPlanes:clip})});
const shM=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,400),sun=new T.DirectionalLight('#fff',2.5),hemi=new T.HemisphereLight('#fff','#777',.62);
sun.castShadow=true;scene.add(sun,sun.target,hemi);
const floor=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshLambertMaterial({color:'#fff'}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.visible=false;scene.add(floor);
/* g: modelo · a: rumbo en pantalla (0 este, 90° sur) · ppu: píxeles por unidad · w,h: marco · oy: altura del origen en el marco */
export function hornear(g,o={}){const s=marco(g,o);if(!s.cut||(o.w||64)>700)return s;const w=o.w||64,h=o.h||64,n=Math.round(w*.18),m=Math.round(h*.18);return hornear(g,{...o,w:w+n*2,h:h+m*2,ox:(o.ox??w/2)+n,oy:(o.oy??h*.78)+m})}
function marco(g,{a=null,ppu=32,w=64,h=64,ox=w/2,oy=h*.78,edge=.16,sombra=true,dither=.35,gain=1,alza=0,pitch=35}={}){const P=pitch*Math.PI/180;
  const W=w*SS,H=h*SS;g.rotation.y=a===null?0:Math.atan2(-Math.cos(a),-Math.sin(a));g.position.y=alza;scene.add(g);g.updateMatrixWorld(true);
  const meshes=[];g.traverse(o=>{if(o.isMesh&&o.visible){o.userData.m??=o.material;const i=idOf.get(o.userData.m);if(i===undefined)o.visible=false;else meshes.push([o,i])}});
  cam.left=-ox/ppu;cam.right=(w-ox)/ppu;cam.top=oy/ppu;cam.bottom=-(h-oy)/ppu;cam.position.set(0,Math.sin(P)*200,Math.cos(P)*200);cam.lookAt(0,0,0);cam.updateProjectionMatrix();
  const ext=Math.max(w,h)/ppu*.95;Object.assign(sun.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:1,far:ext*6+60});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.002;sun.shadow.normalBias=ext*.0045;sun.position.set(-.55,1.5,.6).normalize().multiplyScalar(ext*3+20);
  const buf=()=>new Uint8Array(W*H*4),rt=new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),pass=(f,bg)=>{f();R.setRenderTarget(rt);R.setClearColor(bg,0);R.clear();R.render(scene,cam);const b=buf();R.readRenderTargetPixels(rt,0,0,W,H,b);return b};
  for(const[o]of meshes){o.castShadow=o.receiveShadow=false;o.frustumCulled=false}
  const A=pass(()=>meshes.forEach(([o,i])=>o.material=idM[i]),'#000');
  const B=pass(()=>meshes.forEach(([o,i])=>{o.material=litM[i];o.castShadow=o.receiveShadow=true}),'#000');
  let C=null;if(sombra){floor.visible=true;hemi.intensity=0;C=pass(()=>meshes.forEach(([o])=>o.material=shM),'#fff');floor.visible=false;hemi.intensity=.62}
  scene.remove(g);rt.dispose();
  // reducir por mayoría
  const N=w*h,ID=new Int16Array(N).fill(-1),DP=new Float32Array(N).fill(9),LU=new Float32Array(N),SH=new Uint8Array(N);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c={};let n=0,s=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const q=((H-1-(y*SS+j))*W+x*SS+i)*4;if(C&&C[q]<70)s++;if(!A[q])continue;n++;const e=c[A[q]]??=[0,0,0];e[0]++;e[1]+=(A[q+1]+A[q+2]/255)/255;e[2]+=B[q]*.35+B[q+1]*.45+B[q+2]*.2}
    const p=y*w+x;SH[p]=s>=8;if(n>=6){let b=null;for(const k in c)if(!b||c[k][0]>c[b][0])b=k;ID[p]=+b-1;DP[p]=c[b][1]/c[b][0];LU[p]=c[b][2]/c[b][0]/255}}
  // color
  const out=new Uint8ClampedArray(N*4),bay=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],un=399,put=(p,c,al=255)=>{out.set([c[0],c[1],c[2],al],p*4)};
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:y*w+x;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;
    if(ID[p]<0){let e=false;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(x+i,y+j);if(q>=0&&ID[q]>=0)e=true}if(e)put(p,LINE);else if(SH[p])put(p,[40,18,52],96);continue}
    const k=names[ID[p]],r=RAMP[k];let l=Math.sqrt(LU[p])*gain+(GLOW[k]||0)*.4,near=false,mat=false,rim=false;
    for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=at(x+i,y+j);if(q<0||ID[q]<0)continue;const dz=(DP[p]-DP[q])*un;if(dz>edge*2)near=true;else if(ID[q]!==ID[p]&&dz>-.02)mat=true}
    const up=at(x,y-1),lf=at(x-1,y);if((up>=0&&ID[up]<0)||(lf>=0&&ID[lf]<0))rim=true;
    if(near){put(p,GLOW[k]>1?r[2]:mix(r[0],LINE,.72).map(Math.round));continue}
    let v=(l-.29)*7.2+(bay[(y&3)*4+(x&3)]/16-.5)*dither;if(rim)v+=.55;if(mat)v-=1.1;put(p,r[Math.max(0,Math.min(5,Math.round(v)))]);
  }
  // recorte
  let x0=w,y0=h,x1=-1,y1=-1;for(let p=0;p<N;p++)if(out[p*4+3]){const x=p%w,y=p/w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<0)return{w:1,h:1,ax:0,ay:0,data:new Uint8ClampedArray(4)};
  const cut=x0===0||y0===0||x1===w-1||y1===h-1,cw=x1-x0+1,ch=y1-y0+1,d=new Uint8ClampedArray(cw*ch*4);for(let y=0;y<ch;y++)d.set(out.subarray(((y+y0)*w+x0)*4,((y+y0)*w+x0+cw)*4),y*cw*4);
  return{w:cw,h:ch,ax:Math.round(ox)-x0,ay:Math.round(oy)-y0,data:d,cut};
}
export function atlas(list,W=1024){ // list: [nombre, sprite]
  const o=list.map(([n,s])=>({n,s})).sort((a,b)=>b.s.h-a.s.h);let x=0,y=0,rh=0;const F={};
  for(const e of o){if(x+e.s.w>W){x=0;y+=rh+1;rh=0}e.x=x;e.y=y;x+=e.s.w+1;rh=Math.max(rh,e.s.h);F[e.n]=[e.x,e.y,e.s.w,e.s.h,e.s.ax,e.s.ay]}
  const H=y+rh,I=new Uint8Array(W*H),pal=[[0,0,0,0]],m=new Map([['0,0,0,0',0]]);
  for(const e of o)for(let j=0;j<e.s.h;j++)for(let i=0;i<e.s.w;i++){const q=(j*e.s.w+i)*4,c=[...e.s.data.subarray(q,q+4)];if(!c[3])continue;const k=c.join();let n=m.get(k);if(n===undefined){n=pal.length;if(n>255)throw Error('Más de 256 colores');m.set(k,n);pal.push(c)}I[(e.y+j)*W+e.x+i]=n}
  let bin='';for(let i=0;i<I.length;i+=8192)bin+=String.fromCharCode(...I.subarray(i,i+8192));
  return{idx:btoa(bin),pal,F,W,H,cut:list.filter(e=>e[1].cut).map(e=>e[0])};
}
export{M,RAMP};
