# Auditoría técnica R53
- Césped: 13 materiales de franjas -> 2; pieza perimetral independiente.
- Sombreaderos: 20 mallas -> 2 instanciadas; losas comparten geometría y materiales.
- Arquitectura: deduplicación exacta por grupo, perfiles invertidos equivalentes, contadores antes/después e inválidos.
- Diagnóstico: window.__zdd.geometryAudit, firstFrameMs, performance (FPS, llamadas, triángulos, geometrías/texturas y resolución).
## Validación
npm test; ZDD_SKIP_PBR=1 npm run build; npx playwright install chromium; npm run test:browser. El smoke comprueba arranque WebGL, 48 cámaras, partido, horario, calidad, minimapa y ahorro; guarda PNG y JSON. Firefox/WebKit se evalúan si el runner ofrece WebGL2; sin soporte se declara explícitamente. No sustituye Safari/iOS ni Android reales.
## Pendientes
Confirmar CI y Cloudflare; comparar R52/R53 con hardware, vistas y calidad equivalentes; validar navegación, captura, audio y shaders; reducir llamadas de público según perfil medido; generar lockfile reproducible con npm disponible.

## Primera ejecución CI
Run 49722940852: npm install, npm test y compilación Vite aprobados. La instalación de navegadores no se ejecutó correctamente porque ubuntu-latest resolvió a Ubuntu 26.04, que Playwright 1.51.1 no soporta. Se fija Ubuntu 24.04 para el siguiente intento. No se atribuye el fallo de instalación al visor.
