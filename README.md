# Vidria

Juego arcade para móvil que funciona sin conexión. Iru, un nómada encapuchado, pilota veleros de arena en un planeta desértico original. Gráficos 3D en tiempo real.

- **Desliza el dedo** para moverte (flechas en el ordenador).
- **Casco:** la arena desgasta tu velero. Toca uno con halo claro para saltar a él antes de que el tuyo se rompa.
- **Peligros vivos:** galápagos de roca que se ponen en pie, cristales que se mecen, flores de sal que se abren, géiseres, velamantas y espinales que saltan de la arena.
- **Veleros:** de duna (equilibrado), veloz, carguero y acorazado.
- **Zonas:** Alba, Salar, Mediodía, Cañón, Ocaso, Cementerio de barcos, Noche de vidrio y Oasis.
- **Clima:** tormentas de arena, rayos, espejismos, eclipses y persecuciones.
- **Rampas:** vuela sobre los obstáculos; muévete en el aire para aterrizar con estilo.
- **Caminos que se dividen:** cañón con más peligro y cristales, o ruta tranquila.
- **Mundo:** un día entero por vuelta con dos lunas, el reloj roto que crece en el horizonte, mares de vidrio, ciudades enterradas, caravanas y zancudos gigantes.
- **Tumbas secretas:** cruza una puerta iluminada para entrar.
- **Compañera y vestuario:** se consiguen en el campamento, donde también puedes guardar tu progreso con un código.
- **Campamento:** los cristales compran mejoras permanentes.
- **Bitácora y diario:** se completan al explorar.
- **Barcos de guerra:** cierran cada zona. Recoge orbes para dañarlos; la ráfaga les quita el doble.
  - Atalaya (alba), fortaleza rodante: dispara bolas de hierro al rojo.
  - Solana (mediodía), galeón de espejos: ruedas de fuego que serpentean.
  - Carrillón (ocaso), campanario de guerra: muros de sonido con un solo hueco.
  - Salmira (salar), rompesal: pasillos de prismas.
  - Cornisa (cañón), ariete: barriles con púas que cruzan de lado a lado.
  - Marea Muerta (cementerio), pecio fantasma: anclas que se balancean.
  - Loto Viejo (oasis), barcaza jardín: semillas que rebotan.
  - Nácar (noche), dirigible: trae niebla y suelta faroles en paracaídas.
- **Tormentas:** reducen la visibilidad, pero la distancia da el doble de puntos.
- **Cristales dorados:** dan puntos y cargan la ráfaga.
- **Ráfaga:** botón, segundo dedo o barra espaciadora. Durante 4 segundos atraviesas los obstáculos.
- **Pasar rozando** un obstáculo da puntos extra y sube el multiplicador.
- Tienes 3 escudos. La velocidad aumenta con la distancia.

## Archivos

- `index.html`: página, estilos y menús.
- `js/juego.js`: reglas, sonido y menús.
- `js/mundo.js`: motor 3D (dunas, cielo, luces, clima, cámara y animaciones).
- `js/modelos.js`: veleros, barcos de guerra y criaturas, construidos por código.
- `js/three.min.js`: biblioteca three.js 0.188 (licencia MIT, en `js/three.LICENSE.txt`), incluida para jugar sin conexión.
- Al publicar cambios hay que subir el número `?v=` en las importaciones, en `index.html` y en `sw.js`.
- `sw.js`: guarda el juego para usarlo sin conexión.
- `manifest.webmanifest` e `velero-*.png`: instalación en la pantalla de inicio.
- `portada-velero/`: portadas que muestra el iPhone al abrir el juego, una por tamaño de pantalla.

## Probarlo en un ordenador

`python3 -m http.server`, y abre `http://localhost:8000`.

## Rehacer la portada y los iconos

`node herramientas/arte.js` (necesita Playwright).
