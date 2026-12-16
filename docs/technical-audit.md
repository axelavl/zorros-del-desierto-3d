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

## R53: segunda ejecución (49723124061)
- Build y 24 pruebas aprobadas.
- WebKit escritorio/táctil emulado: pasó las 48 selecciones, controles de partida, hora y ahorro. En móvil emulado, estadio vacío/baja: 146 llamadas, 750736 triángulos; con partido/ahorro: 395 llamadas, 1655544 triángulos. Son perfiles distintos, no un A/B controlado.
- Arquitectura: 14991 cajas y 8337 perfiles antes; 14736 cajas y 8110 perfiles después. 482 duplicados, cero inválidos.
- Chromium: timeout del control de partido, sin errores JS registrados. Firefox: WebGL2 no disponible en runner.
## R54
- Carcasa lejana 32 triángulos frente a 116 de carcasa intermedia (-72,4% por carcasa); LOD cercano y VIP conservados.
- Público: tres poses distantes por bloque en lugar de hasta 16 variantes; paleta de camiseta individual. Construcción de detalle bajo demanda, no se elimina público ni butacas.
- Pruebas de cámaras: frame posterior a cada selección, resultados por cámara; Firefox con Xvfb.
- Pendiente: comparar métricas de R54 en las mismas condiciones, revisión visual individual, WebGL de Firefox y Chromium, dispositivos físicos y Cloudflare.

- Corrección preventiva R54: las cabezas lejanas utilizan una esfera indexada de pocos segmentos, compatible con las cajas indexadas que se fusionan. Se evita mezclar geometría indexada y no indexada en mergeGeometries.

## R55
- R54 (run 49774192900): 25/25 tests, Vite 1,55 s; navegadores aún en ejecución al revisar.
- Lotes exteriores en celdas de 75 m; la esfera real de cada lote incluye la extensión completa de sus instancias. Se conservan todas las transformaciones y materiales. Aumentan lotes potenciales, disminuye geometría enviada cuando hay lotes fuera de frustum; falta medir balance.
- Caché del público: descarta instancias detalladas tras 12 s lejos o inmediatamente al desactivar partido, sin destruir geometrías compartidas. Contadores cached/released.
- Pruebas: comparación vacío/lleno en Andes, día y calidad baja, igual resolución, y comprobación de liberación de caché. LOD invalidado al cambiar cámara. No hay todavía benchmark A/B entre versiones ni medición en equipos físicos.

## R56
Corrección solicitada por captura móvil R53 (63 FPS indicados en el visor, no benchmark). Se elimina el desplazamiento fijo de 19 cm del público sentado, se adapta la pelvis a la carcasa o cojín VIP, se preserva el apoyo de los pies y se cierra el desnivel visual de los soportes de Pacífico sin cerrar el acceso. Se conservan coordenadas y numeración. Apoyo simplificado añade instancias en LOD bajo; comprobar coste real y acabado. La geometría es aproximada, no cálculo estructural. 

## R57
R56 build aprobado al iniciar la revisión. R57 incorpora un lote adicional de sombra vertical (solo auto/HD), sombra superior existente conservada, alpha-to-coverage condicionado a MSAA, atenuación de ruido por huella del píxel y separación espacial de lotes de vidrio. La separación puede añadir llamadas de renderizado; se evita un postproceso de pantalla completa. Sin medición A/B física ni confirmación visual todavía. 

## R58
R57 run 49776540015: build, 28/28 regresiones y los tres motores de navegador aprobaron ambos perfiles. R58 reduce separación vertical pintura/césped, ajusta colores y textura del campo, sustituye torso lejano por esfera de pocos segmentos y añade cabello y variación de piel, con un lote adicional de sombras de contacto de público en auto/HD. El coste de los nuevos detalles debe medirse; no se presentan FPS de GPU software como FPS de un teléfono. 

## R59
R58 run 49778845022: build y 29/29 regresiones, Chromium/Firefox/WebKit aprobados. R59 aplica emisión localizada en tres materiales de palcos y la cara inferior de la cubierta mediante shader, sin nuevas luces dinámicas. Se agregan 180 soportes para escritorios y repisas existentes y alojamientos/suspensiones de luminarias. Se conserva la estructura de lotes por material. No hay aún resultados visuales ni de rendimiento R59.

## R60
Excavación de cuatro capas horizontales, geometría de escaleras con puertas, actualización de suelo peatonal y dos cámaras adicionales. Pruebas de área y cotas; falta validación WebGL y revisión visual.

## R63
R62 run 49807785148 completado con éxito. R63 modifica cielo y perfiles luminosos sin añadir luces dinámicas ni cambiar geometría. Smoke genera 8 capturas por perfil y navegador (hasta 48 PNG), metadatos de cámara y métricas, usando calidad baja y partido activo. No se dispone de una serie de referencia R62 equivalente; R63 será la primera base del nuevo protocolo. Pendientes ejecución, inspección y medición física.

## R64
R63 run 49811856003: compilación y 34/34 tests aprobados, Firefox completado al iniciar. R64 corrige continuidad geométrica de descansos y marcos de puertas bajas, alinea huecos de Galería Sur, libera descenso de bancas y mejora apoyos de corredor. Se introduce una geometría redondeada compartida para cojines técnicos. No se agregan cámaras ni luces. Pendiente CI, inspección de imágenes y navegación real; no se declara cumplimiento normativo.

## R65
R64 run 49813083972: build y Firefox aprobados al iniciar. Exclusión de una sola instancia por lote con restauración exacta de matriz/color; ninguna geometría adicional ni ocultación de la fila anterior. Pruebas de identidad y restauración más selección de tres localidades en CI. FOV vertical 50–82 grados según aspecto. Refinamiento de shader sin nuevas texturas ni luces. Pendientes resultados CI R65, revisión de capturas y dispositivos físicos.

## R66
R65 run 49814419346: build, 37 regresiones, Firefox y WebKit aprobados al iniciar; Chromium en ejecución. R66 reutiliza LOD del público, eleva ocupación sintética, añade hasta cinco lotes de personal/palcos sin sombras proyectadas, limita paños por huecos y reparte banderas por galería. Los nuevos lotes pueden elevar coste; falta comparación controlada. No se añade modo de aforo lleno independiente. Pendiente CI R66, capturas y dispositivos físicos.

## R67
R65 artifact 17008281198: ocho PNG desktop revisados, mobile y desktop controlados; arquitectura 492 duplicados descartados, 0 inválidos, 6685 asientos numerados. Chromium run 49814419346: timeout de locator.screenshot tras espera de estabilidad de elemento, errors []. R66 run 49817339277 build aprobado al iniciar. Se sustituye captura por render + toDataURL síncrono, no buffer persistente, datos del mismo frame y escritura incremental. Se añade contador de frame a snapshots para evitar comparar métricas antiguas. Extras de partido: 6x3 segmentos de esfera en low/auto móvil frente a 8x5 en otros perfiles (24 vs 64 triángulos por esfera, 62.5% menos; cajas sin cambio), telas actualizadas menos frecuentemente. Tres ciclos de activación controlan caché de instancias y estabilidad de contadores, no bytes GPU ni fuga de memoria certificada. Manifest y verificación HTTP separados; acceso externo desde sesión no disponible. Pendiente CI y comparación R67.

## R68
R67 build 39/39 y tres motores aprobados (49818782674). Pruebas aisladas de recorrido detectaron roce del dintel alto en ambas galerías. Ajuste del ancho de la pieza de 60 a 50 mm; cuatro recorridos de ida y vuelta pasan con el motor walkStep y canWalk. Retranqueo del borde de bancada 26 cm y prueba aislada de descenso/ascenso aprobada. Smoke generará walking.json del modelo completo; se distingue diagnóstico de garantía de paso. El sitio público devolvió 404 en version.json (49818782818); se mejora la comprobación sin desplegar. Pendiente CI R68, comparación visual y rendimiento físico.
