# Vidria

Juego arcade para móvil que funciona sin conexión. Pilotas un velero de arena por un planeta desértico.

- **Desliza el dedo** para moverte (flechas en el ordenador).
- **Cristales dorados:** dan puntos y cargan la ráfaga.
- **Ráfaga:** botón, segundo dedo o barra espaciadora. Durante 4 segundos atraviesas los obstáculos.
- **Pasar rozando** un obstáculo da puntos extra y sube el multiplicador.
- Tienes 3 escudos. La velocidad aumenta con la distancia.

## Archivos

- `index.html`: el juego completo (motor gráfico, dibujos, sonido y reglas), sin dependencias.
- `sw.js`: guarda el juego para usarlo sin conexión.
- `manifest.webmanifest` e `icon-*.png`: instalación en la pantalla de inicio.
- `portada/`: portadas que muestra el iPhone al abrir el juego, una por tamaño de pantalla.

## Probarlo en un ordenador

`python3 -m http.server`, y abre `http://localhost:8000`.
