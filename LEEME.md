# Set Club · Cuatro pistas

Descomprime el ZIP y abre index.html en Chrome o Edge con WebGL 2. El juego funciona sin conexión. Si la pestaña pierde el foco durante el punto, pulsa P para volver.

## Elige la sede antes de empezar

| Tecla | Pista | Superficie |
|---|---|---|
| 1 | Rod Laver Arena, Melbourne | Dura |
| 2 | Philippe-Chatrier, París | Arcilla |
| 3 | Centre Court, Londres | Césped |
| 4 | Arthur Ashe Stadium, Nueva York | Dura, sesión nocturna |

Cambiar de sede o formato empieza un partido nuevo. Las cuatro recreaciones son interpretaciones 3D de las pistas centrales. Las gradas, cubiertas, marcas, público y alrededores se han simplificado. Las cubiertas son fijas.

## Partido

- G antes del saque cambia entre desempate, mejor de tres y mejor de cinco sets.
- B alterna entre rival agresivo, defensivo, táctico y de saque y red. El rival tiene en cuenta la dirección y la profundidad que repites durante el partido.
- C inicia o detiene el recorrido del estadio.
- V reproduce los últimos segundos en cámara lenta y vuelve al partido. Puedes salir antes con la misma tecla.
- P pausa, M silencia y R reinicia el partido.

## Golpes

Inicia el saque con Espacio, J o K. Para arriesgar con el saque plano, vuelve a pulsar Espacio cuando el lanzamiento alcance su punto más alto. Cuando saca la IA, pulsa Espacio para empezar.

Muévete con WASD. Puedes apuntar con las flechas mientras corres con WASD. Si usas solo las flechas también moverán al jugador. Arriba da profundidad y abajo acorta la pelota.

| Tecla | Golpe |
|---|---|
| Espacio | Plano o remate si la pelota está por encima de la cabeza |
| J | Topspin |
| K | Cortado |
| I | Dejada |
| L | Globo |
| Shift + Espacio o J | Potencia adicional en un golpe de fondo |

Pulsa al ver el aro verde o mantén el golpe desde antes y suelta cuando llegue la bola. Acércate a la red para volear. El contacto descentrado pierde potencia. Un impacto contra el marco puede cambiar de dirección. La trayectoria se calcula con una aproximación de la resistencia al aire, el efecto Magnus y la fricción. Los parámetros de velocidad y bote son ajustes de juego.

## Créditos

Los estadios se generaron con Blender y se distribuyen como geometría comprimida con Draco. Se usan Three.js, Rapier, Howler y Simplex Noise. Las licencias están en build.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

Ciclo de carrera de CMU 09_01, conversión BVH de Bruce Hahne. Se tomaron curvas de movimiento de la carrera. Los golpes se animan mediante cinemática inversa y cálculo del contacto en tiempo real.

Referencias de las sedes
- https://ausopen.com/visit/tournament-info/venue
- https://stade.rolandgarros.com/en/places/court-philippe-chatrier
- https://www.wimbledon.com/pdf/Centre%20Court.pdf
- https://www.usopen.org/pdf/2024-Arthur-Ashe-Chart.pdf

