# Refugio Petivale

Herramienta personal, privada y utilizable sin internet para momentos de sobrecarga, crisis, duelo, conflicto o bloqueo. Inspirada en la estética visual de Petilú (`Quicksand`, paleta rosa pastel/frambuesa y botones píldora suaves) con modo noche automático para madrugada y lenguaje 100% en español claro, concreto y sin tecnicismos.

## Privacidad y funcionamiento
- **100% en tu teléfono:** no utiliza servidores ni bases de datos externas; los contactos, códigos de ayuda, tarjetas y registros quedan únicamente en el navegador del dispositivo.
- **Instalable en iPhone:** abrir en Safari → **Compartir** → **Agregar a inicio**. Funciona incluso sin conexión a internet gracias al `manifest.webmanifest` y `sw.js`.

## Prueba local
```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory "g:\Mi unidad\DIAGRAMAS\refugio-app"
```
Abrir `http://127.0.0.1:8765/`.

## Publicación gratuita ($0)
- **Cloudflare Pages** (arrastrar la carpeta `refugio-app` o conectar a repositorio privado).
- **GitHub Pages** (subir la carpeta y activar Pages).
- **Firebase Hosting** (plan gratuito Spark).
