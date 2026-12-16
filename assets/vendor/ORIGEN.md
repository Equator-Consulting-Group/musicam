# Librerías externas

## Motion 14.14.0 (motion.dev)
- Paquete npm `motion@14.14.0`, de Matt Perry (motiondivision/motion), licencia MIT.
- Bajado el 2026-12-15 con `npm pack --ignore-scripts`. Integridad del tarball igual a la de npm:
  sha512-a306U6sV5VKq1abtzKiinB+UQjiY88jrsvQzWORP3WPv/DFANyoYVlPbdnmJPMEbusyPXB4GyQJVANaq/pSIYQ==
- Archivo usado: `dist/motion.js` (UMD, expone `window.Motion`).
  sha256 521cfef8910fdd997463ea9881d4b790e017331e3d2f79c02adfc4d5fe1f2cae
- Revisado: sin fetch, XMLHttpRequest, sendBeacon, WebSocket, eval ni new Function.
  Única URL dentro: https://motion.dev/troubleshooting/ (texto de error).
- No se usó la 15.0.3 porque salió el mismo día (2026-12-15) y es mayor nueva.
- Límite de la revisión: búsqueda de patrones en el archivo minificado, no lectura línea a línea.
