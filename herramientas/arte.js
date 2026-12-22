// Genera los iconos y las portadas. El emblema (reloj de arena gigante) no aparece en el juego.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const logo=fs.readFileSync(R+'/index.html','utf8').match(/<svg id="logo"[\s\S]*?<\/svg>/)[0];
const stars=Array.from({length:34},(_,i)=>`<circle cx="${-66+(i*47.3)%132}" cy="${-150+(i*31.7)%104}" r="${i%5?.9:1.9}" fill="#fff4d6"/>`).join('');
const defs=`<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#2d2838"/><stop offset=".38" stop-color="#7b4f50"/><stop offset=".62" stop-color="#d79a6c"/></linearGradient>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#141a30"/><stop offset="1" stop-color="#3f4a68"/></linearGradient>
<linearGradient id="day" x2="0" y2="1"><stop stop-color="#e9bd86"/><stop offset="1" stop-color="#c98558"/></linearGradient>
<linearGradient id="br" x2="1"><stop stop-color="#a47a52"/><stop offset=".4" stop-color="#6e4c3c"/><stop offset="1" stop-color="#35242a"/></linearGradient>
<clipPath id="top"><path d="M-72 -158H72C76 -88 34 -40 7 -6H-7C-34 -40 -76 -88 -72 -158Z"/></clipPath>
<clipPath id="bot"><path d="M-72 158H72C76 88 34 40 7 6H-7C-34 40 -76 88 -72 158Z"/></clipPath></defs>`;
// Arriba, la noche; abajo, el desierto: la noche cae convertida en arena
const glass=`<g clip-path="url(#top)"><rect x="-90" y="-170" width="180" height="170" fill="url(#night)"/>${stars}
<path d="M-18 -128A26 26 0 1 0 12 -92A21 21 0 1 1 -18 -128Z" fill="#f3e2b8"/><path d="M-80 -58Q-30 -42 0 -30Q34 -46 80 -60V0H-80Z" fill="#e8c78e"/></g>
<g clip-path="url(#bot)"><rect x="-90" y="0" width="180" height="170" fill="url(#day)"/><circle cx="34" cy="78" r="15" fill="#fff0c9"/>
<path d="M-90 128Q-40 110 0 72Q36 112 90 124V170H-90Z" fill="#a8643f"/><path d="M0 72Q36 112 90 124V170H10Q26 120 0 72Z" fill="#7c4635"/><path d="M-90 150Q-20 128 90 148V170H-90Z" fill="#5d3530"/></g>
<rect x="-2" y="-34" width="4" height="108" fill="#fff0c9"/>
<path d="M-72 -158C-76 -88 -34 -40 -7 -6V6C-34 40 -76 88 -72 158M72 -158C76 -88 34 -40 7 -6V6C34 40 76 88 72 158" fill="none" stroke="#e9f0dc" stroke-width="5"/>
<path d="M-58 -146C-58 -98 -38 -66 -22 -44M-58 146C-58 112 -46 84 -32 62" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>
<g fill="url(#br)"><rect x="-96" y="-180" width="192" height="24" rx="4"/><rect x="-82" y="-194" width="164" height="14" rx="3"/><rect x="-96" y="156" width="192" height="24" rx="4"/><rect x="-94" y="-158" width="10" height="316"/><rect x="84" y="-158" width="10" height="316"/></g>
<path d="M-84 -168H84" stroke="#dcb27a" stroke-width="3" stroke-dasharray="3 9"/>`;
const nomad=`<path d="M0 0L120 26L118 32L-6 4Z" fill="#2d1c24" opacity=".35"/><path d="M-9 2L-6 -20L-5 -28L0 -35L5 -28L6 -20L10 2Z" fill="#2b2028"/><path d="M-6 -21H6V-17H-6Z" fill="#c4603f"/><path d="M5 -20L20 -15L15 -11L5 -16Z" fill="#c4603f"/><path d="M8 -12H15V-9" fill="none" stroke="#2b2028" stroke-width="2"/><circle cx="15" cy="-4" r="9" fill="#ffd98a" opacity=".35"/><rect x="12.500" y="-9" width="5" height="8" fill="#ffe9ad"/>`;
const cover=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">${defs}
<rect width="390" height="844" fill="url(#sky)"/><circle cx="195" cy="455" r="178" fill="#f0c08a" opacity=".45"/><circle cx="195" cy="455" r="136" fill="#f8dcaa" opacity=".6"/>
<path d="M0 560Q90 520 190 552T390 530V844H0Z" fill="#b9744f"/>
<g transform="translate(200 460) rotate(9) scale(.98)">${glass}</g>
<path d="M0 640Q110 575 235 618T390 596V844H0Z" fill="#93553f"/><path d="M235 618Q310 640 390 596V844H150Q290 720 235 618Z" fill="#6d3d36"/>
<path d="M0 712Q120 668 230 706T390 690V844H0Z" fill="#54303180"/><path d="M0 770Q160 706 390 762V844H0Z" fill="#38232b"/>
<g transform="translate(112 676) scale(1.05)">${nomad}</g><svg x="50" y="104" width="290" height="76" viewBox="0 0 612 160">${logo.replace(/<svg[^>]*>|<\/svg>/g,'')}</svg></svg>`;
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100">${defs}<rect width="100" height="100" fill="url(#sky)"/><circle cx="50" cy="50" r="38" fill="#f8dcaa" opacity=".55"/>
<path d="M0 74Q30 64 60 72T100 68V100H0Z" fill="#a8643f"/><g transform="translate(52 48) rotate(9) scale(.225)">${glass}</g><path d="M0 88Q40 76 100 86V100H0Z" fill="#4a2a2e"/><g transform="translate(20 85) scale(.5)">${nomad}</g></svg>`;
const D=[[320,568,2],[375,667,2],[414,736,3],[375,812,3],[390,844,3],[393,852,3],[402,874,3],[414,896,2],[414,896,3],[420,912,3],[428,926,3],[430,932,3],[440,956,3]];
(async()=>{
  const b=await chromium.launch(),p=await b.newPage();
  const shot=async(svg,w,h,file)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;overflow:hidden">${svg}`);await p.screenshot({path:R+'/'+file})};
  for(const n of[180,192,512])await shot(icon,n,n,`icon-${n}.png`);
  for(const[w,h,r]of D)await shot(cover,w*r,h*r,`portada/${w*r}x${h*r}.png`);
  await b.close();
})();
