// Genera los iconos y las portadas: un cristal con el desierto dentro, sobre fondo negro.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const word=fs.readFileSync(R+'/index.html','utf8').match(/id="lt" d="([^"]+)"/)[1];
const rider=(c,s)=>`<g fill="${c}"><path d="M-24 4C-24 -9 -14 -16 0 -16S24 -9 24 4L29 10H22L18 5H-18L-22 10H-29Z"/><path d="M19 -7C26 -9 31 -7 33 -2L28 2L18 1ZM28 -7Q35 -10 36 -17Q31 -13 25 -10Z"/><path d="M-13 -13L-17 -21L-9 -15ZM-20 -7L-27 -13L-17 -10Z"/><path d="M-6 -14L-4 -29L0 -36L5 -29L7 -14Z"/></g><path d="M-4 -26L-19 -30L-15 -25L-22 -22L-4 -22Z" fill="${s}"/>`;
const crystal=`<defs><clipPath id="sh"><path d="M0 -98L46 -28L30 62L0 98L-34 58L-46 -22Z"/></clipPath><linearGradient id="a1" x2="0" y2="1"><stop stop-color="#fff3cf"/><stop offset="1" stop-color="#f0a050"/></linearGradient><radialGradient id="ag"><stop stop-color="#f0a050" stop-opacity=".38"/><stop offset="1" stop-color="#f0a050" stop-opacity="0"/></radialGradient></defs>
<circle r="130" fill="url(#ag)"/><g clip-path="url(#sh)"><rect x="-60" y="-100" width="120" height="200" fill="url(#a1)"/><circle cx="6" cy="-18" r="17" fill="#fffdf2"/><path d="M-60 26Q-20 4 8 22T60 14V100H-60Z" fill="#c4623c"/><path d="M8 22Q34 30 60 14V100H-10Q34 56 8 22Z" fill="#8a3a34"/><path d="M-60 66Q0 44 60 66V100H-60Z" fill="#4a1e28"/><path d="M0 -98L-14 -24L-34 58L-46 -22Z" fill="#fff" opacity=".3"/><path d="M0 -98L46 -28L30 62L22 -20Z" fill="#5a2430" opacity=".22"/></g><g transform="translate(-6 17) scale(.36)">${rider('#33141f','#33141f')}</g>`;
const cover=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><rect width="390" height="844" fill="#000"/>
<g transform="translate(195 380) scale(1.35)">${crystal}</g><svg x="100" y="606" width="190" height="59" viewBox="0 0 612 190"><path d="${word}" fill="#fff3d6" fill-rule="evenodd"/></svg></svg>`;
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="-122 -122 244 244"><rect x="-122" y="-122" width="244" height="244" fill="#000"/>${crystal}</svg>`;
const D=[[320,568,2],[375,667,2],[414,736,3],[375,812,3],[390,844,3],[393,852,3],[402,874,3],[414,896,2],[414,896,3],[420,912,3],[428,926,3],[430,932,3],[440,956,3]];
(async()=>{
  const b=await chromium.launch(),p=await b.newPage();
  const shot=async(svg,w,h,file)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;overflow:hidden">${svg}`);await p.screenshot({path:R+'/'+file})};
  for(const n of[180,192,512])await shot(icon,n,n,`cristal-${n}.png`);
  for(const[w,h,r]of D)await shot(cover,w*r,h*r,`portada-cristal/${w*r}x${h*r}.png`);
  await b.close();
})();
