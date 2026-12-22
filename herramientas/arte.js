// Genera los iconos y las portadas. El emblema: cuernos colosales alrededor del sol y un jinete diminuto.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const logo=fs.readFileSync(R+'/index.html','utf8').match(/<svg id="logo"[\s\S]*?<\/svg>/)[0];
const defs=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#2b1430"/><stop offset=".42" stop-color="#8c3444"/><stop offset=".7" stop-color="#e8804e"/></linearGradient>
<radialGradient id="halo"><stop offset=".45" stop-color="#ffd58c" stop-opacity=".75"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>
<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff8e0"/><stop offset="1" stop-color="#ffc870"/></linearGradient>
<linearGradient id="horn" x2="1" y2="1"><stop stop-color="#fff0cc"/><stop offset=".5" stop-color="#d79a68"/><stop offset="1" stop-color="#6e3038"/></linearGradient></defs>`;
// Medio cuerno, con anillos; se refleja para el otro lado
const half=`<path d="M-26 118C-118 92 -132 -30 -46 -112C-78 -34 -84 40 -4 84Z" fill="url(#horn)"/><path d="M-26 118C-118 92 -132 -30 -46 -112C-110 -26 -100 70 -20 108Z" fill="#fff6dc" opacity=".5"/>`;
const horns=`${half}<g transform="scale(-1 1)">${half}</g>`;
const rider=`<g fill="#33141f"><path d="M-24 4C-24 -9 -14 -16 0 -16S24 -9 24 4L29 10H22L18 5H-18L-22 10H-29Z"/><path d="M19 -7C26 -9 31 -7 33 -2L28 2L18 1ZM28 -7Q35 -10 36 -17Q31 -13 25 -10Z"/><path d="M-13 -13L-17 -21L-9 -15ZM-20 -7L-27 -13L-17 -10Z"/><path d="M-6 -14L-4 -29L0 -36L5 -29L7 -14Z"/></g><path d="M-4 -26L-19 -30L-15 -25L-22 -22L-4 -22Z" fill="#e0603c"/>`;
const emblem=`<circle r="150" fill="url(#halo)"/><circle cy="-8" r="66" fill="url(#sun)"/>${horns}`;
const cover=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">${defs}
<rect width="390" height="844" fill="url(#sky)"/>${Array.from({length:40},(_,i)=>`<circle cx="${(i*97.3)%390}" cy="${(i*53.7)%300}" r="${i%6?.8:1.6}" fill="#ffe9c0" opacity="${.3+(i%5)*.13}"/>`).join('')}
<g transform="translate(195 452) scale(1.55)">${emblem}</g>
<path d="M0 604Q70 560 150 588T290 572T390 590V844H0Z" fill="#c4623c"/><path d="M150 588Q220 604 290 572Q340 640 390 640V844H120Q240 700 150 588Z" fill="#98423a"/>
<g transform="translate(192 582) scale(.95)">${rider}</g>
<path d="M0 680Q120 622 236 668T390 650V844H0Z" fill="#7c3038"/><path d="M236 668Q300 720 390 650V844H170Q300 760 236 668Z" fill="#5c2230"/><path d="M0 766Q170 704 390 756V844H0Z" fill="#33141f"/>
<svg x="45" y="112" width="300" height="93" viewBox="0 0 612 190">${logo.replace(/<svg[^>]*>|<\/svg>/g,'')}</svg></svg>`;
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100">${defs}<rect width="100" height="100" fill="url(#sky)"/>
<g transform="translate(50 47) scale(.385)">${emblem}</g><path d="M0 80Q26 68 50 73T100 72V100H0Z" fill="#c4623c"/><path d="M50 73Q76 77 100 72V100H36Q66 88 50 73Z" fill="#7c3038"/><g transform="translate(50 71) scale(.52)">${rider}</g></svg>`;
const D=[[320,568,2],[375,667,2],[414,736,3],[375,812,3],[390,844,3],[393,852,3],[402,874,3],[414,896,2],[414,896,3],[420,912,3],[428,926,3],[430,932,3],[440,956,3]];
(async()=>{
  const b=await chromium.launch(),p=await b.newPage();
  const shot=async(svg,w,h,file)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;overflow:hidden">${svg}`);await p.screenshot({path:R+'/'+file})};
  for(const n of[180,192,512])await shot(icon,n,n,`icon-${n}.png`);
  for(const[w,h,r]of D)await shot(cover,w*r,h*r,`portada/${w*r}x${h*r}.png`);
  await b.close();
})();
