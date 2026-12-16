# Plan de fidelidad visual — auditoría de referencias posteriores a R62

Base revisada: 4.0.45 / R62, commit d97f0dfe63794f61ad4a24181ac0c92998ee98ef. Fuentes primarias: fotografías 8045.jpg y 8044.jpg (atardecer desde Andes), 8057.jpg (detalle de Pacífico en partido), 8062.jpg (noche) y video 10017.mp4 (10,86 s; fotogramas muestreados cada segundo). Las referencias anteriores de escaleras, bancas y pasillo bajo VIP siguen siendo válidas. No usar imágenes generadas como evidencia de medidas. La tribuna opuesta a Andes en estas fotos es Pacífico, con VIP y palcos.

## P0 — fidelidad arquitectónica y continuidad física
- [ ] F01 — Pacífico: contrastar frontal de cancha con 8057 y panorámicas. Verificar la altura relativa de grada baja, balcones intermedios, VIP, palcos acristalados y pasarela técnica. Revisar `vipIntegration()`, plataforma central y módulos en `src/stadium.js` y `src/seat-contact.js`. R56–R60 ya agregaron apoyos; no duplicarlos. Aceptación: ninguna losa suspendida, ningún pilar atravesando asiento o vano, ningún cerramiento opaco donde la foto muestra interior. Conservar la numeración.
- [ ] F02 — Escaleras: unificar centros de hueco, descanso, puerta y pasillo; el código actual usa u+2.45 como centro del desembarco, con un generador separado para Sur. Revisar ambos sistemas de cierres. En `src/field-access.js` y `src/stadium.js`, alinear cota superior de 1,14 m del modelo y borde de grada; evitar malla atravesando la trayectoria. Comprobar anchura libre de paso en coordenadas de modelo y continuidad de suelo; no certificar cumplimiento normativo. No añadir escaleras donde no existen.
- [ ] F03 — Bancas: ya existen dos excavaciones a -0,62 m del modelo; validar que suelo, borde, voladizo, acceso descendente y asientos no colisionen con capas del terreno o publicidad. Contrastar fotos de bancas y 8057. No añadir ambulancia permanente ni copiar la emergencia de la foto.
- [ ] F04 — Cierres de esquinas: conservar los dos enlaces diagonales ya modelados; revisar paneles superiores cobrizos oscuros, malla/estructura visible a contraluz y vacío inferior. `src/canopy-details.js`, `galleryScreen`. Evitar tanto pared totalmente opaca como eliminación completa del cierre. Comparar panorámicas y video 0–3 s.
- [ ] F05 — Pasillo y palcos: comparar proporciones de franjas acristaladas, marcos, barandas y escalones con las fotos del pasillo y 8057. Mantener vanos, banda amarilla en vidrio y puertas de servicio; detalles de planta fuera de vista son aproximados.

## P1 — iluminación, materiales y campo
- [ ] F06 — Cielo: el perfil evening de `src/atmosphere.js` hoy emplea azul y naranja claro. Introducir gradiente direccional violeta superior, magenta/rosado intermedio, naranja/rojo en el horizonte hacia Pacífico; conservar azul más neutro en dirección opuesta. Usar perfil separado si se mantiene tarde diurna. No convertir todo el mundo en cielo rosa ni teñir el césped de magenta. Comparar 8045/8044.
- [ ] F07 — Luz nocturna: `src/stadium-lights.js` ya usa ocho focos amplios (cuatro pares por tribuna larga), halos y dos sombras HD. Mantener la configuración de mástiles; verificar proporciones y filas de lámparas mediante foto, sin inferir número exacto a partir de sobreexposición. Ajustar caída, orientación hacia cancha, fondo más oscuro y ventanas cálidas. Halo radial moderado, sin imponer los destellos de lente de una fotografía a todas las vistas. No agregar un foco dinámico por luminaria.
- [ ] F08 — Césped: mantener dimensiones y líneas de cancha; refinar diferencias de franjas, variación de color de baja frecuencia y contraste por hora. `src/pitch-finish.js`, `src/weathering.js`, `src/visual-finish.js`. No reproducir el verde neón de 8057 como color base (exposición distinta). No copiar confeti como parte permanente del césped.
- [ ] F09 — Materiales: acero gris mate, hormigón con juntas y desgaste localizado, vidrio claro con reflejos angulares, panel cobrizo más oscuro en sombra. Preservar alphaTest, malla y sombras de contacto. Validar legibilidad a distancia y no añadir texturas que parpadeen.

## P1 — cámaras y experiencia de butaca
- [ ] F10 — Cámara de asiento: `seatAnchor()` usa y+1.18 m y la posición del asiento. El público se genera a partir del mismo plano; comprobar si el espectador de la butaca elegida invade la cámara. Excluir únicamente ese ocupante en vista de asiento (restaurar al salir y conservar el resto); verificar todos los LOD. No ocultar barandas ni la fila de delante para forzar visibilidad. Comparar centro, extremo y primera/última fila de Andes, Pacífico y VIP.
- [ ] F11 — Encuadre: conservar 8 localidades principales y 42 detalles plegados. Usar las cámaras existentes Andes, frente Pacífico, banca hundida, escalera cancha y pasillo VIP para validación. No añadir cámaras al selector principal. Comprobar joystick, modo a pie y retorno desde una butaca enlazada.

## P2 — partido y ambiente (no arquitectura fija)
- [ ] F12 — Público: ajustar ocupación por sectores y grupos; hoy la probabilidad base de `src/atmosphere.js` es 0,86 Sur, 0,45 Norte, 0,49 VIP y 0,59 laterales (más agrupación). Ofrecer ambiente lleno como opción, no asumir todos los partidos llenos. Aumentar mezcla de naranja/negro y ropa casual, variedad de alturas y gestos en grupos, sin colocar público en escaleras.
- [ ] F13 — Palcos durante partido: incorporar ocupación discreta de módulos acristalados solo en modo partido y en posiciones con suelo; no duplicar espectadores VIP numerados. Comparar 8057; no hacer todos los módulos idénticos.
- [ ] F14 — Banderas, paños y personal: `src/match-details.js` ya crea hasta 12 banderas en galerías y publicidad ilustrativa; ampliar distribución a sectores de hinchada observados (video 1–10 s), preservar accesos libres. Personal de apoyo de chaleco amarillo en borde de cancha, no obstruir escaleras. Paños, publicidad y confeti opcionales de partido, sin afirmar vigencia de marcas o reproducir un incidente médico.

## P0 transversal — verificación y rendimiento
- [ ] F15 — Establecer capturas de referencia de R62 y de cada revisión: mismas cámaras, orientación, FOV, tamaño de canvas, calidad, hora y partido; comparar las vistas Andes a Pacífico de día, tarde y noche, frontal Pacífico, escalera, banca y pasillo. Añadir PNG por vista seleccionada a los artefactos de Playwright; las pruebas actuales registran métricas por cámara pero no una captura visual por cada vista.
- [ ] F16 — Regresión: 6685 butacas numeradas; 50 cámaras válidas, 8 principales; conservar mosaicos, enlaces antiguos y portada sin Three.js. Validar arranque y cambios de horario y partido en Chromium, Firefox y WebKit; errores JS/GLSL y primitivas inválidas = 0. Pruebas de suelo y accesos, no solo sintaxis.
- [ ] F17 — Rendimiento: mantener LOD, instancias, culling y caché existentes. Presupuesto auto móvil de 1,35 M píxeles y sombras 1024; ahorro de 30 FPS con perfil bajo. Comparar triángulos, llamadas, memoria y primer frame en la misma configuración. Objetivo de fluidez a medir en teléfono físico: al menos 30 FPS sostenidos, no garantía. No interpretar FPS de GPU software de CI como benchmark móvil. Revisar cinco minutos de recorrido y cambios de partido; no crecimiento sostenido de caché. Si una mejora eleva llamadas/triángulos notablemente, justificar y medir antes de conservarla.
- [ ] F18 — Despliegue: verificar versión publicada en Cloudflare y enlaces de portada, visor y butacas; capturas reales en Android/iPhone. La aprobación de CI no prueba fidelidad visual ni despliegue.

## Orden de ejecución propuesto
1. R63: F15 (base visual) y F06–F07 (atardecer y noche).
2. R64: F01–F05 (Pacífico, escaleras, bancas y esquinas).
3. R65: F10–F11 (experiencia desde asiento) y F08–F09 (materiales).
4. R66: F12–F14 (ambiente de partido).
5. F16–F18 en cada revisión; auditoría final con dispositivos reales.

Los 18 puntos son tareas pendientes de ajuste o confirmación, no 18 fallos demostrados. Las fotos no permiten obtener cotas exactas, distribución interna completa, fotometría ni aforo real. No se modificó la geometría en esta revisión documental.

## Seguimiento R63 (4.0.46)
- F06: aplicado cielo direccional, validación visual pendiente.
- F07: ajustado perfil y orientación de ocho focos existentes; contraste y halos, pendiente comparación visual nocturna. No se alteran los mástiles.
- F15: automatizada serie de 8 capturas PNG por perfil y motor con metadatos de cámara y render. Pendiente ejecución y revisión; no existe serie base completa R62 bajo este protocolo.
- F16: pruebas matemáticas adicionales; R62 CI aprobada, R63 pendiente.
- R64: siguiente prioridad F01–F05. No se dan por resueltos los puntos estructurales sin inspección visual.

## Seguimiento R64 (4.0.47)
- F01/F05: soporte del tramo posterior del corredor y junta superior de puertas. No se cambian proporciones generales ni posiciones de butacas. Pendiente cotejo de capturas.
- F02: hueco, puerta y descanso comparten referencia; solape del descanso con muro, eliminación de dintel bajo fijo y separación de barreras en Sur. Prueba de cotas y ausencia de dintel; aún falta prueba de recorrido completo a pie.
- F03: voladizo retranqueado para liberar descenso, asientos redondeados y borde rematado. Pendiente cotejo fotográfico de profundidad.
- F04: material específico más oscuro para cierres de esquina, misma permeabilidad y geometría; vacío inferior intacto.
- F15/F16: R63 build y Firefox aprobados al iniciar R64. Capturas R63 no inspeccionadas aún. R64 utiliza el mismo protocolo de capturas.

## Seguimiento R65 (4.0.48)
- F08/F09: refinadas franjas y desgaste del césped, retirada del anillo artificial, variación moderada de hormigón y eliminación de juntas shader repetidas; las juntas geométricas permanecen. Pendiente comparación visual.
- F10: identidad exacta de asiento, exclusión reversible del ocupante y sombra en LOD lejano/cercano; cota de ojo y FOV aproximados. Pruebas de 6685 identidades y restauración de matrices; CI añade selección de un asiento ocupado de cada localidad y cambio de vista.
- F11: sin cambios de catálogo, conserva ocho vistas principales, controles, enlaces y reset. Encuadre de butaca responde al aspecto. Pendiente validación física.
- F12–F14: siguiente prioridad. F15–F18 continúan abiertos hasta inspección de capturas, pruebas completas y despliegue.

## Seguimiento R66 (4.0.49)
- F12: distribución de ocupación y personas de pie por sectores/grupos, paleta y constitución variadas. Se conserva LOD y exclusión de asiento seleccionado. Selector de aforo lleno todavía pendiente.
- F13: ocupación ilustrativa de palcos con suelo, fuera de escritorios y asientos VIP numerados. Solo modo partido.
- F14: guardias genéricos con chalecos reflectantes y dos personas de apoyo técnico fuera de campo; banderas por galería y paños limitados por accesos; publicidad ficticia solo en partido. No se reproduce el incidente de las fotos.
- F15–F18: pendientes inspección de capturas y auditoría comparativa, pruebas físicas, despliegue. F12–F14 no se consideran validados visualmente por el mero push.

## Seguimiento R67 (4.0.50)
- F15: inspección real de 8 capturas WebKit escritorio R65 y metadatos, contra fotografías 8044/8045/8057/8062 y 99767–99769. Césped excesivamente verde, iluminación nocturna demasiado blanca, pasillo claro. Se ajustan dichos acabados; captura directa de canvas sin espera de estabilidad DOM. Comparación posterior R67 pendiente.
- F16: R65 37 regresiones y Firefox/WebKit aprobados, Chromium timeout de captura con errors: []; R66 build aprobado al iniciar. Se cambia el mecanismo de captura y se exige una muestra nueva tras cada cambio de partido. La CI R67 deberá confirmar el resultado.
- F17: WebKit R65 calidad baja, cámara Andes, móvil emulado, 237120 px: vacío 540588 triángulos/188 llamadas, partido 1026892/246; escritorio 737280 px: vacío 743382/356, partido 1640430/494. Caché detallada vacía tras apagar partido. R67 reduce segmentos de extras y frecuencia de telas; añade tres ciclos repetidos con control de geometrías/texturas. Pendiente benchmark A/B y 5 minutos/dispositivos físicos.
- F18: comprobación de URL pública bloqueada por conectividad/DNS del entorno. Manifest y workflow HTTP independientes incorporados; pendiente resultado de verificación pública y prueba en teléfono.

## Seguimiento R68 (4.0.51)
- F02/F03/F11: prueba aislada de subida/descenso de las cuatro orientaciones de escalera y de acceso a banca; dintel alto ajustado 60 a 50 mm y voladizo retranqueado 26 cm. Se mantiene colisión y geometría principal. Las cotas siguen siendo aproximadas.
- F16: R67 run 49818782674 aprobado en los tres motores; 39 pruebas. R68 incorpora un diagnóstico adicional que registra cada recorrido del estadio completo y su bloqueo, si existe; falta ejecutar e inspeccionar el artefacto walking.json.
- F18: run 49818782818 recibió HTTP 404 de /version.json. Diagnóstico mejorado para continuar y reconocer la versión visible, sin falsear éxito. No se dispone de acceso de despliegue Cloudflare. Pendiente confirmación pública.
- F17 y F15: sin nueva comparación física ni visual en R68; siguen pendientes.
