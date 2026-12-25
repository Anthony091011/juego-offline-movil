// Vidria: zonas, barcos, mejoras y textos
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const ZONES=[
  {name:'Alba',boss:0,c:['#7d4650','#d19a66','#f6d79c']},
  {name:'Salar',boss:4,c:['#8a84a0','#cfc8d2','#f8f4f2']},
  {name:'Mediodía',boss:1,c:['#a5633a','#dcaa62','#f8e0a6']},
  {name:'Cañón',boss:5,c:['#5c2323','#b4562f','#ea9a5c']},
  {name:'Ocaso',boss:2,c:['#4c2c4a','#a8624f','#eba878']},
  {name:'Cementerio de barcos',boss:6,c:['#45484a','#948c70','#d0c698']},
  {name:'Noche de vidrio',boss:3,c:['#17204a','#35527f','#7fb4cc']},
  {name:'Oasis',boss:7,c:['#4a5a3c','#b8a262','#ecdc98']}].map(z=>({...z,c:z.c.map(hex)}));
// Los id se guardan en el progreso: no cambiarlos
export const MOUNTS=[
  {id:'comun',name:'Velero de duna',speed:1,hull:100,need:0,say:'Equilibrado'},
  {id:'veloz',name:'Velero veloz',speed:1.24,hull:80,need:2,say:'Muy rápido, casco fino'},
  {id:'resistente',name:'Velero carguero',speed:.92,hull:170,need:4,say:'Lento y muy resistente'},
  {id:'acorazada',name:'Velero acorazado',speed:1.05,hull:140,need:6,say:'Blindado y ágil'}];
export const CLOAKS=[['Gris de luna','161a20 2e3840 50606a 7d9095 b0c0bc dfe6da',0],['Añil de pozo','10142c 222c58 3c4c88 6878b0 9fb0d4 dae4f0',60],['Hueso','3a2c24 6e5a48 a08c70 cbb898 e8dcc0 fffbea',90],['Verde palmera','0f1f1a 234035 40694f 6d9670 a5c398 dfeccc',120],['Noche estelar','0a0a16 1c1a34 353058 5c5288 9488b8 e6d8ff',220],['Verde caminante','14201a 26382a 3f5a38 5f7f45 8ca35a c4cc80',0]];
export const SCARVES=[['Teja','35140f 6b291b a54a2c d47a4a f0ae78',0],['Azafrán','4a2a08 8c5410 cc8a20 f0b848 ffe49a',40],['Turquesa','0c2c30 1a5a5c 2f9088 66c4b0 c0f0dc',60],['Granate','2a0816 58102c 902444 c85468 f0a0a0',80],['Blanco sal','55505c 8c8894 bcb8c0 e2dee2 ffffff',120]];
export const BOSSES=[
  {name:'Atalaya',title:'La fortaleza rodante',shot:'shell',f:55,v:62},
  {name:'Solana',title:'El galeón de los espejos',shot:'flare',f:82,v:70},
  {name:'Carrillón',title:'El campanario de guerra',shot:'wave',f:65,v:58},
  {name:'Nácar',title:'El dirigible de la luna',shot:'spark',f:98,v:66},
  {name:'Salmira',title:'La rompesal',shot:'prism',f:87,v:72},
  {name:'Cornisa',title:'El ariete del cañón',shot:'ram',f:49,v:80},
  {name:'Marea Muerta',title:'El pecio que no se rinde',shot:'anchor',f:41,v:64},
  {name:'Loto Viejo',title:'La barcaza jardín',shot:'seed',f:58,v:52}];
export const COST=[60,180,400,800];
const n1=n=>n.toFixed(1).replace('.',',');
export const CAMP=[
  {id:'arco',name:'Arco de palma',max:4,text:n=>`Tus flechas y arpones hacen un ${n*30} % más de daño.`},
  {id:'amuleto',name:'Amuleto de cuarzo',max:4,text:n=>`Tienes ${4+n} corazones.`},
  {id:'riendas',name:'Casco reforzado',max:4,text:n=>`El casco de tus veleros aguanta un ${n*20} % más.`},
  {id:'farol',name:'Farol de ráfaga',max:4,text:n=>`La ráfaga se recarga en ${n1(5-n*.7)} segundos.`},
  {id:'iman',name:'Guante de ámbar',max:4,text:n=>`Atraes cristales a ${n1(1.2+n*.8)} m de distancia.`},
  {id:'lente',name:'Lente de tormenta',max:3,text:n=>`Las tormentas te tapan un ${n*25} % menos.`},
  {id:'cria',name:'Cría de velamanta',max:3,text:n=>n?`Tu compañera dispara a los enemigos cada ${['','2,4','1,7','1,1'][n]} segundos.`:'Una compañera que te sigue y te defiende.'}];
export const BEASTS=[
  ...MOUNTS.map((m,i)=>({id:m.id,name:m.name,art:['naves',m.id+'0/2'],text:['El de siempre. Una vela, dos patines y una quilla que ha visto demasiadas dunas.','Trimarán de casco fino. Corta el viento, pero la madera ligera se astilla antes.','Dos velas y la bodega llena. Va despacio y no hay duna que lo parta.','Forrado con planchas de barcos hundidos. Ha sobrevivido a todos sus dueños.'][i]})),
  {id:'thorn',name:'Espinal',art:['criaturas','thorn0/2'],text:'Espera enterrado a que algo pase por encima. Cuatro ojos y muy poca paciencia.'},
  {id:'ray',name:'Velamanta',art:['criaturas','ray0/2'],text:'Planea a ras de duna siguiendo corrientes de aire caliente. Nunca se posa.'},
  {id:'rock',name:'Galápago de roca',art:['criaturas','rock0/2'],text:'Duerme siglos enteros. Tranquilo, salvo que alguien lo use de diana.'},
  {id:'centinela',name:'Centinela',art:['criaturas','centinela0/2'],text:'Guarda las tumbas desde que se cerraron. Cuando su ojo brilla, apártate.'},
  {id:'zancudo',name:'Zancudo',art:['criaturas','zancudo0/0'],text:'Lleva un jardín en el lomo y gotea agua fresca. Acércate y bebe.'},
  {id:'saqueador',name:'Saqueador',art:['naves','saqueador/2'],text:'Vela de vino y pocos modales. Aborda a quien navega solo.'},
  ...BOSSES.map((b,i)=>({id:b.name,name:b.name,art:['boss'+i,'b/2'],text:['Un castillo sobre ruedas. Lleva siglos patrullando una frontera que ya nadie recuerda.','Enfoca el sol con cien espejos. Donde mira, la arena se vuelve vidrio.','Sus campanas marcaban la hora de zarpar. Ahora su sonido derriba barcos.','Flota sin hacer ruido y suelta faroles encendidos sobre quien navega de noche.','Rompía la costra del salar para abrir camino. La sal acabó por cubrirla entera.','Dos cuernos de hueso y tres calderas. No dispara primero: embiste.','Se hundió hace siglos. Su tripulación de luces sigue izando velas rotas.','Fue un huerto flotante. Las raíces tomaron el timón y no piensan devolverlo.'][i]}))];
export const STORY=[
  ['El reloj','Antes de las dunas hubo un reloj de arena más alto que las nubes. Arriba dormía la noche; abajo caminaba el día. Cuatro guardianes lo giraban a la vez.'],
  ['La grieta','Una mañana nadie giró el reloj. El vidrio se agrietó y la noche empezó a caer, grano a grano, sobre las ciudades. Así nació el desierto.'],
  ['Iru','Iru encendía los faroles de la última ciudad. Cuando la arena cubrió la puerta, se puso la capucha, tomó un farol y salió a buscar el reloj.'],
  ['Los veleros','Quedan veleros sin dueño a la deriva entre las dunas. La arena los lija hasta partirlos, así que nadie navega mucho tiempo en el mismo.'],
  ['Los guardianes','Los cuatro que giraban el reloj hicieron construir ocho barcos de guerra para proteger sus piezas. Se fueron los guardianes, se fueron las tripulaciones, y los barcos siguieron cumpliendo órdenes.'],
  ['Los barcos','Hubo un mar aquí. Sus capitanes siguieron navegando cuando ya solo quedaba arena, convencidos de que la marea volvería.'],
  ['El farol','En lo más hondo de la noche, Iru entendió por qué su farol nunca se apagaba: dentro ardía el primer grano que cayó del reloj.'],
  ['La vuelta','Con las ocho piezas en su sitio, solo falta devolver el grano y empujar. Algún día habrá que girarlo otra vez.']];
export const HINTS=['Los barcos de guerra duermen hasta que alguien toma el sello de su tumba.','La roca parte los patines: ancla el velero y sigue a pie.','Si ves un bulto moverse bajo la arena, no te quedes quieto.','Los zancudos gotean agua. Ponte debajo y bebe.','Los braseros de las tumbas se encienden con una flecha.','En el mapa puedes viajar a cualquier campamento que hayas visitado.','Las estelas enseñan los secretos de la zona. Búscalas.','Embestir con la ráfaga hace mucho daño, incluso a los barcos de guerra.','Las vetas doradas se rompen a flechazos.'];
