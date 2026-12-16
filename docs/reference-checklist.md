# Control de fidelidad por zona — R60
Fuentes: fotos reales aportadas, Street View julio 2026 y vídeo de proyecto de 124 s. Prevalece lo construido; cotas estimadas.

| Zona | Aplicado | Por confirmar |
|---|---|---|
| Matta / Sur exterior | Explanada, pilares, celosía, cerca, módulo blanco, divisiones y marcos R42 | Modulación exacta y cierres |
| Norte | IMC, protección superior, estructura posterior abierta aproximada | Posición de pilares y color por asiento |
| Sur | Marcador, barandas y arcada | Mosaico exacto y cierres |
| Andes | Pórticos posteriores, juntas y remates, CALAMA conservado | Sección y ritmo exactos |
| Pacífico / VIP | Geometría anterior conservada, pasarela y retornos de baranda R42, vidrio angular R47 | Planta de palcos y escaleras de servicio |
| Cubiertas | Canto continuo de prolongaciones y retícula de dos paños por módulo R42 | Espesor y retícula exactos |
| Iluminación | Halo moderado | Luz exterior lineal conceptual no confirmada |
| Móvil | Perfiles y ahorro, materiales ligeros R47, animación reducida R48, presupuesto táctil e índices diferidos R49 | R53: 482 duplicados, WebKit aprobado en emulación; R54: LOD de público y butacas, build y 25 pruebas aprobadas; R55: culling exterior, caché y comparación controlada; resultados de navegador, FPS físicos y despliegue pendientes |

| Entorno Bilbao / parque | Piscinas, pavimentos, rejas azules, toboganes y áreas de descanso R43 | Cotas, ubicación interna, accesos y cierres del recinto exactos |
| Calles y veredas | Bandas continuas, juntas y alumbrado ilustrativo R44 | Trazado georreferenciado, cruces y luminarias reales |

| Materiales | Desgaste de hormigón, acero y pátina cobriza R47 | Comparación visual WebGL con fotos y rendimiento real |

| Ambiente de partido | Movimientos de público y futbolistas, pases y sonido sintético R48 | Pruebas visuales, audio y FPS en dispositivos; cánticos auténticos no incluidos |

| Usabilidad | Búsqueda, categorías y pantalla completa R49, minimapa y enlaces a cámara/butaca R50, tres visitas guiadas y fichas de interés R51, modo cine y captura PNG R52 | Pruebas táctiles, enlaces, captura PNG, cine y fullscreen en Android/iOS |

Puntos dependientes de medición real o renderizado siguen abiertos. Navegación R46: modo A pie con suelo, escalones, descenso controlado y obstáculos estáticos. Faltan pruebas integrales en navegador, cobertura exterior completa y ajuste de rutas reales.


R56: corrección del apoyo y continuidad de plataforma central de Pacífico, conexión de pilares y vidrio enmarcado, anclaje del público a peldaños y asientos. Pendiente revisar en capturas de navegador y cotejar dimensiones reales.

R57: acabado de graderías con sombra vertical por tramo, vidrio por profundidad/altura, reducción de aliasing de microtextura y perfiles de iluminación. Integración de intradós y marcos en Pacífico. Pendiente comparar capturas reales.

R58: césped con franjas menos contrastadas y pintura apoyada, público lejano de silueta redondeada, variación cromática y sombra de contacto dentro de peldaño. R57 CI completa aprobada; falta inspección visual R58.

R59: soportes de escritorios en palcos, zócalos, luminarias existentes con suspensión y luz indirecta simulada por horario. R58 CI completa aprobada. Pendiente inspección de imágenes reales R59.

R60: accesos de cancha y bancas hundidas, corredor bajo VIP según fotos del usuario. Medidas aproximadas; revisión visual pendiente.

R61: interfaz simplificada, ocho localidades principales y 42 detalles bajo demanda, joystick analógico y paneles plegables. R60 CI aprobada. Pendiente prueba táctil física y revisión visual.


## Auditoría posterior a R62
[Plan de fidelidad visual y criterios de aceptación](fidelity-roadmap-r62.md): 18 tareas contrastadas con fotos 8044/8045/8057/8062 y video 10017; diferencia entre ajustes pendientes y elementos ya implementados.

R63: atardecer direccional según fotos, noche más oscura, focos orientados a cancha y serie de capturas reproducibles. F06/F07 implementación; F15 protocolo, pendientes imágenes y comparación.

R64: continuidad de escaleras y puertas, remate de bancas y acceso despejado, apoyo de corredor bajo VIP y cierres de esquina permeables. F01–F05 ajustados parcialmente; falta inspección visual y recorrido.

R65: identidad y exclusión reversible del ocupante de butaca seleccionada, encuadre adaptado, césped y hormigón refinados. F08–F11 implementados parcialmente, pendiente inspección visual y pruebas físicas.

R66: ambiente de partido agrupado, ocupación de palcos, personal de apoyo, banderas y paños con huecos libres; hasta 5 lotes adicionales. F12–F14 parcialmente implementados; selector de aforo lleno y validación visual pendientes.

R67: revisión visual de capturas reales R65, ajuste de césped/luz/pasillo, PNG directo, optimización de extras y ciclos de memoria, manifest y verificación HTTP del despliegue. F15–F18 intervenidos; faltan resultados R67 y verificación física/pública.

R68: pruebas aisladas de subida y bajada de escaleras y banca, ajuste de marco y voladizo, auditoría de colisiones del modelo completo en CI. R67 CI aprobada; comprobación pública 404 en manifiesto, diagnóstico ampliado.

R69: corredor posterior elevado de Pacífico, pórticos, nervios de hormigón, reja permeable, paneles naranjos, conductos, escalinatas y faldón cobrizo siguiendo las referencias 99869/99871/99872/99873. Cuatro accesos existentes conservados; medidas aproximadas. Pendiente cotejar capturas WebGL.
