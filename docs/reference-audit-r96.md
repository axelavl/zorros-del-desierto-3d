# R96 — Primera etapa de acabado fotorrealista

## Renderizado
- Tres perfiles: ligero, realista automático y fotorrealista, conservan los
  valores de URL low/auto/high, las vistas y los asientos de R95.
- El modo fotorrealista dibuja la escena a un búfer lineal HDR de 16 bits
  con profundidad. La pasada final calcula oclusión ambiental en espacio
  de pantalla, de corto radio basado en la posición reconstruida, y aplica
  el tonemapper a la imagen. No es una foto superpuesta ni un render offline.
  El cielo y las siluetas distantes no se oscurecen de forma artificial.
- Se comprueba soporte de HDR y muestras comunes de color/profundidad;
  cuando no está disponible se usa el camino de render directo.
- Se libera el búfer al salir del modo o activar eco. Presupuesto de
  1.8 MP móvil (sombra hasta 2048), 3 MP escritorio (sombra hasta 4096),
  y adaptación de la resolución con el rendimiento. No se promete un FPS
  concreto, ni en móvil ni en escritorio.
- Capturas PNG y modo cine pasan por el mismo renderizador y mantienen
  las estadísticas de ambas pasadas.

## Materiales, entorno e iluminación
- Mapas locales lineales de normales y rugosidad a partir de la textura
  de superficie; se comparten las texturas del hormigón, los pavimentos,
  la cubierta y el césped. No se alteran alpha ni perforaciones de cubierta.
- Cielo diurno direccional, dispersión hacia el horizonte y nubes sutiles
  generadas. Se utiliza la misma bóveda para reflejos PMREM. Se trata
  de una aproximación visual, no de un HDRI del estadio.
- La distribución de luz de día y atardecer reduce el predominio solar
  y equilibra reflejos y luz hemisférica; la protección antirreflejos de
  césped a nivel de cancha de R89/R93 se conserva.
- Descarga opcional en compilación de mapas CC0: concreto fotogramétrico
  [Concrete048](https://ambientcg.com/view?id=Concrete048), asfalto
  fotogramétrico [Asphalt023L](https://ambientcg.com/view?id=Asphalt023L)
  y césped procedural [Grass001](https://ambientcg.com/view?id=Grass001).
  Si la red falla, los mapas PBR locales están siempre disponibles.
  No son escaneos del estadio ni se afirma que estén descargados hasta
  que el manifiesto lo confirme.
- Las etapas posteriores corresponden a mallas humanas y vestuario,
  fotogrametría localizada de fachadas y terreno, y calibración de vistas
  con imágenes, no a una promesa de obtener fotografía real exacta.

## Pruebas
- 95 pruebas geométricas y numéricas específicas; prueba WebGL de salida
  HDR, oclusión de contacto, alphas y relieve, y retorno a eco.
- Captura del perfil fotográfico en los navegadores cuando se ejecuta
  la validación completa.
