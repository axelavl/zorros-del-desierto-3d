# Despliegue de diagnóstico
Cloudflare Pages → conectar GitHub → axelavl/zorros-del-desierto-3d.
- Rama de producción: main
- Framework: Vite
- Build command: npm run build
- Build output directory: dist
- Variable NODE_VERSION: 22.16.0
El sitio inicial es una prueba de WebGL 2 y Three.js, no el estadio. No hay fotos de terceros. La etiqueta noindex no protege el acceso: usar Cloudflare Access si se requiere privacidad.

## Cloudflare Workers
Este proyecto usa el Worker existente zorros-del-desierto-3d. Compilar con npm run build y desplegar con npx wrangler deploy. wrangler.jsonc apunta a dist. El diagnóstico sigue disponible en /diagnostico.html.

## R62: rutas del sitio
/ es la portada estática; /3d.html es el visor WebGL; /visual.html es el recorrido ilustrativo; /diagnostico.html conserva el diagnóstico. Los enlaces históricos a / con parámetros del visor se redirigen en cliente. Los cuatro HTML se incluyen en el build de Vite. La portada usa /panos/andes.jpg local, un recurso ilustrativo generado previamente, no una fotografía real.
