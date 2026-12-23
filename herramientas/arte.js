// Genera los iconos y las portadas: un cristal con el desierto dentro, sobre fondo negro.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const word=fs.readFileSync(R+'/index.html','utf8').match(/id="lt" d="([^"]+)"/)[1];
const rider=(c,s)=>`<g fill="${c}"><path d="M-27 1Q0 8 29 -5Q24 9 14 11H-16Q-25 9 -27 1Z"/><path d="M-24 16H20Q28 16 31 10L33 12Q30 20 20 20H-24Z"/><path d="M-14 10H-11L-13 18H-16ZM11 10H14L16 18H13Z"/><rect x="3" y="-46" width="2.6" height="50"/><path d="M-17 2L-15 -9L-12 -14L-9 -9L-7 2Z"/></g><path d="M7 -44Q27 -26 24 -7L7 -3Z" fill="${s}"/><path d="M1.500 -40Q-4 -22 -6 -5L1.500 -3Z" fill="${s}"/>`;
const crystal=`<defs><clipPath id="sh"><path d="M0 -98L46 -28L30 62L0 98L-34 58L-46 -22Z"/></clipPath><linearGradient id="a1" x2="0" y2="1"><stop stop-color="#fff3cf"/><stop offset="1" stop-color="#f0a050"/></linearGradient><radialGradient id="ag"><stop stop-color="#f0a050" stop-opacity=".38"/><stop offset="1" stop-color="#f0a050" stop-opacity="0"/></radialGradient></defs>
<circle r="130" fill="url(#ag)"/><g clip-path="url(#sh)"><rect x="-60" y="-100" width="120" height="200" fill="url(#a1)"/><circle cx="6" cy="-18" r="17" fill="#fffdf2"/><path d="M-60 26Q-20 4 8 22T60 14V100H-60Z" fill="#c4623c"/><path d="M8 22Q34 30 60 14V100H-10Q34 56 8 22Z" fill="#8a3a34"/><path d="M-60 66Q0 44 60 66V100H-60Z" fill="#4a1e28"/><path d="M0 -98L-14 -24L-34 58L-46 -22Z" fill="#fff" opacity=".3"/><path d="M0 -98L46 -28L30 62L22 -20Z" fill="#5a2430" opacity=".22"/></g><g transform="translate(-6 17) scale(.36)">${rider('#33141f','#33141f')}</g>`;
const cover=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><rect width="390" height="844" fill="#000"/>
<g transform="translate(195 380) scale(1.35)">${crystal}</g><svg x="100" y="606" width="190" height="59" viewBox="0 0 612 190"><path d="${word}" fill="#fff3d6" fill-rule="evenodd"/></svg></svg>`;
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="-122 -122 244 244"><rect x="-122" y="-122" width="244" height="244" fill="#000"/>${crystal}</svg>`;
const D=[[320,568,2],[375,667,2],[414,736,3],[375,812,3],[390,844,3],[393,852,3],[402,874,3],[414,896,2],[414,896,3],[420,912,3],[428,926,3],[430,932,3],[440,956,3]];
(async()=>{
  const b=await chromium.launch(),p=await b.newPage();
  const shot=async(svg,w,h,file)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0;overflow:hidden">${svg}`);await p.screenshot({path:R+'/'+file})};
  for(const n of[180,192,512])await shot(icon,n,n,`velero-${n}.png`);
  for(const[w,h,r]of D)await shot(cover,w*r,h*r,`portada-velero/${w*r}x${h*r}.png`);
  await b.close();
})();
