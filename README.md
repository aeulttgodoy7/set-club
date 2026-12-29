# Set Club

Juego de tenis 3D para un jugador contra la IA. Incluye cuatro pistas, tres superficies, partidos a tres o cinco sets y repeticiones en cámara lenta.

## Jugar

Descarga el repositorio, descomprímelo y abre `index.html` en Chrome o Edge con WebGL 2. Los recursos necesarios están incluidos. Pulsa **Espacio** para sacar y usa **WASD** para moverte.

Consulta la [guía de controles, modos de juego y créditos](LEEME.md).

## Desarrollo

Con Node.js 22.12 o posterior y npm, ejecuta desde la raíz

```sh
npm ci
npm run dev
```

- `npm run build` genera el motor local en `build/motor.js` e incluye las cuatro sedes comprimidas.
- `node fuente/pasos.mjs` regenera las curvas de carrera.
- `blender -b --factory-startup -P fuente/estadios.py` regenera las gradas y cubiertas en formato GLB. Después vuelve a compilar el motor.
- `node fuente/probar.cjs 1` ejecuta pruebas y simulaciones sin renderizar. Cambia el último número de 1 a 4 para probar las otras sedes.

Los modelos se generaron con Blender 4.5.9. Los archivos precompilados permiten jugar sin instalar las herramientas de desarrollo.
