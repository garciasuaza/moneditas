# Mi tesoro de moneditas

Juego familiar para iPad. Cada actividad acordada con un adulto llena un cofre de diez espacios. Con 10 monedas se elige un premio, que un adulto confirma.

- Actividades, premios y bono se cambian en el modo adulto (el candado).
- Sin rachas ni castigos: nunca se quitan monedas por un accidente.
- Sin cuentas, analítica, publicidad ni servicios externos. El saldo, los premios y el historial se guardan solo en el navegador donde se juega.

Es una página estática: basta con publicar estos archivos tal como están. Para probarla en un computador, ejecuta `python3 -m http.server 8000` en esta carpeta y abre `http://localhost:8000`.

## Archivos

- `index.html`: pantallas
- `app.js`: reglas, guardado y modo adulto
- `dibujos.js`: ilustraciones
- `estilos.css`: diseño
- `fuente.woff2`: Baloo 2, licencia SIL OFL 1.1 (`LICENCIA-fuente.txt`)

Al cambiar un archivo, sube el número `?v=` en `index.html` para que los navegadores no mezclen versiones.
