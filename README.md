# Vidria

Aventura de exploración en el desierto, en pixel art, para móvil. Funciona sin conexión.

**Jugar:** https://anthony091011.github.io/juego-offline-movil/

## Cómo se juega

Iru busca las ocho piezas del gran reloj. Cada una viaja en un barco de guerra dormido.

1. Navega en velero hasta la tumba de una zona. La roca parte los patines: baja y sigue a pie.
2. Vence a los centinelas, enciende los braseros con flechas, cruza las púas y toma el sello.
3. El sello despierta al barco de guerra de esa zona. Húndelo desde tu velero y recoge la pieza.
4. Con las ocho piezas, gira el gran reloj, en el centro del mapa.

| | Móvil | Teclado |
|---|---|---|
| Moverse | Arrastra el dedo por la pantalla | WASD o flechas |
| Disparar | Arco / Arpón (mantener) | Espacio |
| Esquivar | Rodar / Ráfaga | Mayús |
| Hablar, subir, abrir | Botón que aparece | E |
| Mapa | Mapa | M |

En los campamentos te curas, reparas, compras mejoras y viajas a otros campamentos ya visitados.

## Instalar en iPhone

Abre el enlace en Safari, toca Compartir y luego «Añadir a pantalla de inicio». Ábrelo una vez con internet y ya funciona sin conexión.

## Archivos

- `js/juego.js`: reglas, controles, dibujo y menús (Canvas 2D).
- `js/mundo.js`: mapa, terreno y decorado.
- `js/datos.js`: zonas, barcos, mejoras y textos. `js/sonido.js`: música y efectos.
- `arte/`: sprites ya preparados. `js/atlas.js`: dónde está cada uno.
- `herramientas/`: convierte los modelos 3D en sprites pixel art con `node herramientas/hornear.js [grupo]`. No hace falta para jugar.

Al cambiar algo, sube el número de versión en `index.html`, `sw.js` y los `?v=` de `js/`.

Letra: [Jersey 15](https://github.com/scfried/soft-type-jersey), licencia OFL. Las herramientas usan three.js, licencia MIT.
