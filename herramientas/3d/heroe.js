// Personajes estilizados: cabeza grande con capucha en punta, capa, túnica con cinturón y botas vueltas.
import * as T from './three.min.js';
import {Kit,M,box,cyl,cone,ball,torus,grid,lerp} from './modelos.js';
const PI=Math.PI,{sin,cos,abs,max,min}=Math;
// p: paso (0..1) o null · tiro: 0..1 tensión del arco o null · viento: cuánto vuela la capa · arco: lo lleva en la mano
export function persona(o={}){
  const {paso=null,tiro=null,viento=0,rueda=0,resp=0,arco=true,ropa='cloak',borde='cloakL',barba=0,cap=true,farol=true,sentado=0,baston=0}=o;
  const k=new Kit(),R=M[ropa],L=M[borde],a=paso===null?0:paso*PI*2,w=paso===null?0:1,bob=w?abs(sin(a))*.05:resp*.018,inc=w*.12+rueda*.7;
  const y=v=>v+bob-(sentado?.22:0)-rueda*.3;
  // piernas y botas
  for(const q of[-1,1]){
    const s=sin(a+(q>0?0:PI))*w,lift=max(0,cos(a+(q>0?0:PI)))*w*.17,z=sentado?-.3:-s*.33,fy=sentado?.12:lift;
    k.rod(M.pants,[q*.12,y(.56),0],[q*.135,.3+fy+bob*.5,z*.62-w*.04],.115,.1,10);k.rod(M.pants,[q*.135,.32+fy,z*.62-w*.04],[q*.14,.16+fy,z],.1,.095,10);
    k.add(M.boot,cyl(.125,.105,.2,12),[q*.14,.17+fy,z]);k.add(M.bootL,torus(.118,.042,PI*2,14),[q*.14,.28+fy*.98,z*.94],[PI/2,0,0]);k.add(M.boot,ball(.12,12,8),[q*.145,.085+fy,z-.075],[0,0,0],[.92,.72,1.42]);
  }
  // túnica y cinturón
  const t=new Kit('torso');
  t.add(M.tunic,new T.LatheGeometry([[.315,-.2],[.29,-.1],[.235,.06],[.225,.16],[.235,.28],[.2,.4],[.1,.46]].map(p=>new T.Vector2(...p)),20),[0,0,0],[0,0,0],[1,1,.82]);
  t.add(M.tunicL,torus(.305,.03,PI*2,20),[0,-.19,0],[PI/2,0,0],[1,.82,1]);t.add(M.belt,cyl(.25,.262,.085,18),[0,.07,0],[0,0,0],[1,1,.84]);t.add(M.brass,box(.1,.09,.04),[0,.07,-.22]);t.add(M.belt,box(.1,.14,.08),[.21,-.02,-.08]);
  if(farol){t.add(M.lamp,ball(.07,10,8),[-.27,-.08,-.06]);t.add(M.brass,cone(.075,.07,8),[-.27,.0,-.06])}
  t.add(M.scarf,torus(.17,.075,PI*2,16),[0,.43,-.01],[PI/2,0,0],[1,.92,1]);
  // cabeza
  const h=new Kit('head');h.add(M.skin2,ball(.215,16,12),[0,.165,-.075],[0,0,0],[.98,1.04,.95]);h.add(M.skin2,ball(.035,8,6),[0,.13,-.285]);
  for(const q of[-1,1]){h.add(M.dark0,ball(.036,8,6),[q*.085,.175,-.262],[0,0,0],[.8,1.5,.6]);h.add(M.hair,box(.09,.028,.04),[q*.088,.25,-.255],[0,0,-q*.15])}
  h.add(M.hair,ball(.2,12,8),[0,.27,-.07],[.25,0,0],[1.02,.5,.95]);
  if(barba){h.add(M.beard,ball(.17,12,10),[0,.03,-.14],[0,0,0],[1,1.15,.75])}
  if(cap){const ring=[[-.135,.235,.262,.0],[-.11,.262,.29,.0],[-.02,.285,.312,.0],[.1,.272,.3,.012],[.2,.215,.235,.05],[.3,.125,.14,.1],[.39,.055,.06,.15],[.47,.008,.01,.165]];
    h.add(R,grid(20,14,(u,v)=>{const f=v*(ring.length-1.001),i=f|0,g=f-i,A=ring[i],B=ring[i+1],r=u*PI*2,e=lerp(A[2],B[2],g);return[cos(r)*lerp(A[1],B[1],g),.17+lerp(A[3],B[3],g)+sin(r)*e*(sin(r)<0?.94:1.02),lerp(A[0],B[0],g)-(sin(r)>0?.03:0)]}));
    h.add(L,grid(20,2,(u,v)=>{const r=u*PI*2,e=lerp(.222,.285,v);return[cos(r)*e,.17+sin(r)*(e+.03),-.175-(sin(r)>0?.045:0)+v*.075]}))}
  else h.add(M.wrap,ball(.255,14,10),[0,.27,.02],[0,0,0],[1.05,.8,1.05]);
  t.sub(h,[0,.45,0],[rueda*.5-(tiro!==null?.02:0)+inc*-.6,0,0]);
  // capa sobre los hombros
  const vi=viento+w*.45;
  t.add(R,grid(16,12,(u,v)=>{const s=(u-.5)*2,W=lerp(.29,.47+vi*.05,Math.pow(v,.7)),wrap=lerp(1.35,.55,v),ang=s*wrap,fold=sin(s*7.5+v*2+a*2)*.028*v;return[sin(ang)*W/Math.sin(max(.6,wrap))*.95+0,lerp(.47,-.36+vi*.17,v)+abs(s)*.03,cos(ang)*lerp(.235,.36,v)*(1-.25*(1-v))+v*v*(vi*.62+.07)+fold+sin(a*2+v*4)*.05*v*(w+viento*.4)]}));
  t.add(R,new T.LatheGeometry([[.3,.25],[.285,.34],[.2,.44],[.14,.47]].map(p=>new T.Vector2(...p)),18,PI*-.62,PI*1.24),[0,0,.02],[0,0,0],[1.04,1,.98]);
  // brazos
  const brazo=(q,H)=>{const S=[q*.25,.33,-.01],E=[(S[0]+H[0])/2+q*.075,(S[1]+H[1])/2-.05,(S[2]+H[2])/2+.03];t.add(M.tunicL,ball(.1,10,8),S);t.rod(M.tunicL,S,E,.092,.078,10);t.rod(M.bracer,E,H,.078,.066,10);t.add(M.belt,torus(.076,.018,PI*2,10),[(E[0]+H[0]*2)/3,(E[1]+H[1]*2)/3,(E[2]+H[2]*2)/3],[PI/2,0,0]);t.add(M.skin2,ball(.08,10,8),H)};
  const sw=sin(a)*w;
  const arc=(H,rx,tens)=>{const b=new Kit('bow'),P=[];for(let i=0;i<=14;i++){const u=i/14*2-1;P.push([0,u*.66,-.2*(1-u*u)+.09*Math.pow(abs(u),6)*2])}b.tube(M.bow,P,.036,30,7);b.add(M.belt,cyl(.05,.05,.16,8),[0,0,-.2]);for(const q of[-1,1])b.add(M.brass,ball(.045,8,6),[0,q*.66,.0]);b.rod(M.rope,[0,.66,.15],[0,0,.15+tens*.42],.012,.012,4);b.rod(M.rope,[0,-.66,.15],[0,0,.15+tens*.42],.012,.012,4);if(tens>.1){b.rod(M.pale,[0,0,.15+tens*.42],[0,0,-.5],.018,.018,5);b.add(M.gold,cone(.05,.14,5),[0,0,-.55],[-PI/2,0,0])}t.sub(b,[H[0],H[1],H[2]+.2],rx)};
  if(tiro!==null){const HL=[-.1,.33,-.62],HR=[.1,.33,-.27+tiro*.36];brazo(-1,HL);brazo(1,HR);arc(HL,[0,0,.12],tiro)}
  else if(sentado){brazo(-1,[-.2,.1,-.34]);brazo(1,[.2,.12,-.34])}
  else{const HL=[-.34,.02+abs(sw)*.05,-.1+sw*.22],HR=[.34,.02+abs(sw)*.05,-.1-sw*.22];if(baston){HR[1]=.2;HR[2]=-.25}brazo(-1,HL);brazo(1,HR);if(arco)arc(HL,[-.35+sw*.25,0,.1],0);if(baston){t.rod(M.bow,[.36,-.62,-.28],[.34,.95,-.3],.03,.03,6);t.add(M.lamp,ball(.09,10,8),[.34,1.02,-.3])}}
  k.sub(t,[0,y(.62),0],[-inc,0,0]);return k.build();
}
