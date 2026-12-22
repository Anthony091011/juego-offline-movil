# Vidria

Juego arcade para móvil que funciona sin conexión. Un nómada encapuchado cabalga vidroras, bestias acorazadas de un planeta desértico original.

- **Desliza el dedo** para moverte (flechas en el ordenador).
- **Energía:** tu vidrora se cansa. Toca una con halo claro para saltar a ella antes de que caiga agotada.
- **Peligros:** rocas, agujas, géiseres, mantas voladoras y espinales que brotan de la arena.
- **Monturas:** parda (equilibrada), veloz, resistente y acorazada.
- **Zonas:** Alba, Salar, Mediodía, Cañón, Ocaso, Cementerio de barcos, Noche de vidrio y Oasis.
- **Clima:** tormentas de arena, rayos, espejismos, eclipses y persecuciones.
- **Tumbas secretas:** cruza una puerta iluminada para entrar.
- **Compañera y vestuario:** se consiguen en el campamento, donde también puedes guardar tu progreso con un código.
- **Campamento:** los cristales compran mejoras permanentes.
- **Bestiario y diario:** se completan al explorar.
- **Jefes:** cierran cada zona. Recoge orbes para herirlo; la ráfaga le quita el doble.
  - Atalaya (alba): lanza rocas.
  - Solana (mediodía): ruedas de fuego que serpentean.
  - Carrillón (ocaso): muros de sonido con un solo hueco.
  - Salmira (salar): pasillos de prismas.
  - Cornisa (cañón): rocas que cruzan de lado a lado.
  - Marea Muerta (cementerio): anclas que se balancean.
  - Loto Viejo (oasis): semillas que rebotan.
  - Nácar (noche): oscurece el mapa y deja caer esquirlas.
- **Tormentas:** reducen la visibilidad, pero la distancia da el doble de puntos.
- **Cristales dorados:** dan puntos y cargan la ráfaga.
- **Ráfaga:** botón, segundo dedo o barra espaciadora. Durante 4 segundos atraviesas los obstáculos.
- **Pasar rozando** un obstáculo da puntos extra y sube el multiplicador.
- Tienes 3 escudos. La velocidad aumenta con la distancia.

## Archivos

- `index.html`: el juego completo (motor gráfico, dibujos, sonido y reglas), sin dependencias.
- `sw.js`: guarda el juego para usarlo sin conexión.
- `manifest.webmanifest` e `cristal-*.png`: instalación en la pantalla de inicio.
- `portada-cristal/`: portadas que muestra el iPhone al abrir el juego, una por tamaño de pantalla.

## Probarlo en un ordenador

`python3 -m http.server`, y abre `http://localhost:8000`.

## Rehacer la portada y los iconos

`node herramientas/arte.js` (necesita Playwright).
