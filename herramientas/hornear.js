// Genera los sprites de arte/ a partir de los modelos 3D:  node herramientas/hornear.js [grupo...]
const zlib=require('zlib'),{chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..'),only=process.argv.slice(2);
const T={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,q.url.split('?')[0]);if(q.url==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!DOCTYPE html><body>')}fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0);
const GR=['heroe','gente','naves','criaturas','cosas','boss0','boss1','boss2','boss3','boss4','boss5','boss6','boss7'];
// PNG con paleta: hasta 256 colores, sin pérdida
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]);let c=~0;for(const v of b)c=CRC[(c^v)&255]^c>>>8;const o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(~c>>>0,b.length+4);return o};
function png(W,H,pal,idx){const h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(H,4);h[8]=8;h[9]=3;const raw=Buffer.alloc((W+1)*H);for(let y=0;y<H;y++)idx.copy(raw,y*(W+1)+1,y*W,y*W+W);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('PLTE',Buffer.from(pal.flatMap(c=>c.slice(0,3)))),chunk('tRNS',Buffer.from(pal.map(c=>c[3]))),chunk('IDAT',zlib.deflateSync(raw,{level:9,memLevel:9})),chunk('IEND',Buffer.alloc(0))])}
const A=(()=>{try{return JSON.parse(fs.readFileSync(ROOT+'/js/atlas.js','utf8').replace(/^[^]*?export default /,'').replace(/;\s*$/,''))}catch{return{}}})();
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  await Promise.all([0,1,2,3].map(async n=>{const mine=GR.filter((g,i)=>(!only.length||only.includes(g))).filter((g,i)=>i%4===n);if(!mine.length)return;
    const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))});await p.goto(`http://localhost:${srv.address().port}/`);await p.evaluate(async()=>{window.G=(await import('/herramientas/3d/grupos.js')).grupo});
    for(const g of mine){const t=Date.now(),r=await p.evaluate(g=>window.G(g),g);fs.writeFileSync(`${ROOT}/arte/${g}.png`,png(r.W,r.H,r.pal,Buffer.from(r.idx,'base64')));A[g]=r.F;console.log(g,r.W+'x'+r.H,Object.keys(r.F).length,'sprites',((Date.now()-t)/1000).toFixed(1)+'s',r.cut.length?'RECORTADOS '+r.cut.slice(0,6):'')}}));
  await b.close();srv.close();
  fs.writeFileSync(`${ROOT}/js/atlas.js`,'// Generado por herramientas/hornear.js: nombre → [x, y, ancho, alto, ancla x, ancla y]\nexport default '+JSON.stringify(A)+';\n');
})().catch(e=>{console.log(e.stack);process.exit(1)});
