# Zorros del Desierto 3D

Recorrido virtual independiente del Estadio Zorros del Desierto de Calama.

## Etapa inicial
Diagnóstico de WebGL 2 y Three.js, con despliegue mediante Vite y Cloudflare Pages. La reconstrucción completa y los recursos fotográficos se integrarán después de validar el motor y revisar los derechos de publicación.

Consulta DEPLOY.md para las instrucciones de despliegue.

## Beta 3.1
Visor Three.js con arquitectura preliminar, plano numerado recuperado (3.948 Andes, 2.523 Pacífico, 214 VIP), controles y cámaras. Estadio vacío; no se publican fotografías. El diagnóstico original permanece en /diagnostico.html. El despliegue usa Workers Static Assets (dist).

## Beta 3.2
Materiales procedurales, entorno desértico aproximado, reflejos, estructuras agrupadas, sombras estáticas, partido opcional con espectadores y jugadores sintéticos, lienzos y marcador simulado. Los personajes son prototipos geométricos, no modelos fotorrealistas. Sin imágenes de terceros.

## Beta 3.3
Público sintético sentado con ocho variantes, mallas fusionadas y dos niveles de detalle por bloque. Resolución adaptativa automática. Ajustes aproximados en VIP, ventanales y túnel. No se incluyen fotografías ni modelos humanos escaneados.

## Beta 3.4
Butacas con dos niveles de detalle, agrupadas espacialmente para descarte fuera de cámara; asientos VIP más gruesos y redondeados. Diagnóstico de triángulos, llamadas de render y asientos detallados. Se conserva íntegro el plano numerado. Pruebas visuales y medición de FPS pendientes.

## Beta 3.4.1
Cielo procedural día/tarde, terreno desértico con laderas y crestas, público con tres niveles de detalle por distancia y centros de bloque promediados, caras sintéticas más definidas de cerca. Se mantienen el LOD de butacas y diagnóstico gráfico de 3.4. No es un paisaje georreferenciado; pruebas visuales pendientes.

## Beta 3.5.0 · R04
25 figuras procedurales (22 jugadores y 3 árbitros), articulación de brazos y piernas, equipaciones de portero diferenciadas y mallas instanciadas compartidas. Pelota con textura procedural. Movimiento ambiental, no simulación de juego reglamentaria. Pendiente de pruebas visuales y rendimiento real.

## Beta 3.6.0 · R05
Revisión arquitectónica según fotografías de referencia: cubiertas con trama perforada, cuatro pares de postes de iluminación por lateral, escaleras metálicas de acceso, casetas y barandas VIP, bancos abiertos, túnel naranja revestido y soportes de marcador. Geometría y medidas aproximadas; no se publican fotografías ni se modifican posiciones numeradas. Pendiente de verificación visual en dispositivo.

## Beta 3.7.0 · R06
Tratamiento visual natural: iluminación solar, menor relleno ambiental, contraste, sombras de butacas y materiales PBR opcionales de ambientCG (CC0). El prebuild intenta descargar los paquetes Grass001 y Concrete034 a 1K, extrae Color, NormalGL y Roughness; si falla, se conserva el material procedural. Recursos: https://ambientcg.com/view?id=Grass001 y https://ambientcg.com/view?id=Concrete034. No representan escaneos del estadio. El diagnóstico muestra si se cargan los materiales PBR. Pendiente de validación visual y rendimiento en dispositivo.

## Beta 3.7.1 · R07
Butacas cercanas con paneles moldeados curvos y biselados, acabado microtexturizado de plástico y tapizado VIP diferenciado. Sombras de contacto instanciadas solo en bloques cercanos. Reflejos derivados del mismo cielo de día/tarde mediante PMREM; se conservan los LOD existentes y las 6.685 posiciones numeradas. Modelos procedurales aproximados, pendientes de verificación visual y medición de FPS.

## Beta 3.8.0 · R08
Modo noche basado en las nuevas referencias: ocho haces de focos agrupados, 16 postes con luminarias y resplandor generado, cielo nocturno, palcos con iluminación cálida y barandas superiores. Se conserva día y tarde; ?hora=noche abre directamente la vista nocturna. Las luces nocturnas no tienen mapas de sombras dinámicos para limitar el coste móvil; se conservan las sombras de contacto. Geometría y fotometría aproximadas. Sin publicación de las fotos de referencia. Pendiente de validación visual y FPS.

## Beta 3.8.1 · R09
Referencias de graderías y accesos: mosaicos de color invertido, huecos de circulación en filas con suficiente separación de butacas, escalones amarillos a media altura, paneles de malla con pasos libres, diagonales de cubierta, cerramientos laterales, bancas naranja, marcador apagado en modo vacío y concentración variable de público. Las 6685 posiciones numeradas no se alteran; los accesos son una aproximación, no planos de obra. Pendiente de comprobación visual.

## Beta 3.8.2 · R10
Butaca plástica continua con transición curva entre asiento y respaldo, dos LOD instanciados (una malla por bloque en ambos niveles), palcos con cristales semitransparentes y volumen interior, baranda VIP de malla, nervaduras inferiores de cubierta y focos encendidos al atardecer. Se mantienen asientos VIP independientes y plano numerado. Aproximaciones procedurales basadas en referencias; no se redistribuyen fotos. Pendiente de prueba visual y de rendimiento.

## Beta 3.8.3 · R11
Espectadores de pie y con brazos levantados en la galería, accesorios y variaciones de altura, césped con bandas y desgaste en coordenadas del mundo (compatible con PBR), extensión de césped fuera de las líneas, hormigón con manchas y variación superficial, vegetación y volúmenes urbanos aproximados fuera del recinto. Sin cambios al plano numerado ni nuevos controles. El entorno no es un levantamiento geográfico y las figuras siguen siendo procedurales. Pendiente de prueba de compilación, shaders y rendimiento en dispositivo.

## Beta 3.8.4 · R12
Publicidad perimetral ficticia con atlas único y estructuras instanciadas, banderas naranjas y negras situadas entre espectadores, movimiento de tela limitado en frecuencia, dorsales simulados para los 22 futbolistas en una malla compartida y recepción de sombras. No incluye logos de patrocinadores, fotografías ni identidades de jugadores reales. Plano numerado intacto. Pendiente de prueba visual y rendimiento en dispositivo.

## Beta 3.9.0 · R13
Recuperación de geometría y coordenadas del HTML aportado Zorros_del_Desierto_3D_v211_compatible.html. Comparación exacta de filas, números y primera fila de cada uno de los 17 sectores: coinciden las 6.685 posiciones. VIP vuelve a filas físicas 13–16 con puente abierto inferior, cámara a 1,18 m sobre piso. Mosaicos por panel, 16 escaleras frontales longitudinales de siete peldaños, muros y cercos con interrupciones, árbol Sur–Andes (-63,44), jardinera y portones, bancas a ±16, túnel bajo, marcador Sur desplazado a z=4,5, dimensiones de cubierta y altura de focos. Se conservan materiales y motor nuevos. Coordenadas aproximadas de la reconstrucción anterior, no un levantamiento oficial. Pendiente de pruebas visuales y compilación.

## Beta 3.9.1 · R14 — Recuperación de v2.11
Se verificó igualdad fila por fila de la numeración del HTML de referencia (3948 Andes, 2523 Pacífico, 214 VIP); se conserva el archivo de butacas. Se recuperan los voladizos de 12/18 unidades de cubierta, cinco filas de focos en postes según v2.11, dimensiones y posición de palcos/galería técnica, apoyabrazos VIP, árboles explícitos, accesos exteriores, rakers, piscina, trazado de calles y fachada aproximada Matta/Bilbao. No se publican fotos del HTML. El original declara dimensiones estimadas, numeraciones terminales VIP reconstruidas y entorno esquemático no GIS. Pendiente de prueba visual.

## Beta 3.9.2 · R15
Se conserva una ficha de coordenadas del HTML original en reference/v211-layout.json. Se verifica identidad de los 17 sectores, todas las filas y números, y se conservan rangos inicial/final. Se traslada la regla de recortes de accesos entre asientos y las medidas, costillas y asientos de las dos bancas. El motor moderno permanece. Las medidas son aproximadas; no se redistribuyen fotos.

## Beta 3.9.3 · R16
Regla de peldaños por columna vacía del HTML v2.11; galerías con gradas continuas y pasillos originales. Barandas segmentadas para evitar cruces con asientos numerados; accesos de nivel medio únicamente en huecos suficientes. Baranda VIP a 1.02 m, ancho 28.7 m y cámara de butaca centralizada en source-layout.js; acceso directo VIP. Verificación de datos: 731 posiciones de peldaño, 0 solapamientos horizontales con butacas según ancho de modelo, 6685 asientos numerados intactos. No es una verificación de colisión 3D ni de renderizado. Medidas de la fuente aproximadas.

## 4.0 · R17
Visor visual independiente en /visual.html con diez escenas ilustrativas IA, zoom, desplazamiento y puntos de navegación. No son panoramas 360 ni fotos auténticas. Subir los diez JPG del paquete a public/panos/ con sus nombres intactos; la portada pasa automáticamente al visor visual si general.jpg carga. /3d.html mantiene las 6685 butacas y controles existentes. Sin recursos publicados la portada conserva el 3D y /visual.html permite carga local temporal. No requiere dependencias adicionales.

## 4.0.1 · R18 — acceso patrimonial 3D
Plaza elevada, gradas y rampa, mural Cornejo (recorte de la imagen IA ya publicada), placa recreada, escultura de zorro de bronce procedural, roca mineral, baranda, cerramiento perforado superior, arcade abierto bajo Sur y árbol principal Sur–Andes de varios troncos con follaje por instancias. Vistas directas ?vista=acceso y ?vista=arbol. El modo visual enlaza a la vista 3D equivalente. Posiciones, dimensiones y esculturas aproximadas, sin medición en terreno; el mural no es una copia fotográfica auténtica. Sin cambios en el plano de 6685 butacas ni las diez imágenes. Pendiente de inspección visual y FPS.

## 4.0.2 · R19 — galerías según fotografías
Cuatro pasillos por galería con dos peldaños amarillos por fila, accesos hundidos en filas 6–10 y escaleras laterales, barandas segmentadas, malla frontal cobriza de 1.58 m sobre murete, pantalla LED Sur centrada aproximadamente en u=1, 6.65×4.25 m, celosías posteriores de 3.05 m y unión estructural con las prolongaciones de Pacífico/Andes. Vistas de inspección frontal ?vista=frontalSur y ?vista=frontalNorte. Las galerías no tienen plano numerado; su geometría y medidas son aproximaciones fotográficas. El plano numerado no cambia. Pendiente de comprobación de geometría y aspecto en WebGL.

## 4.0.3 · R20 — frente Sur a nivel de cancha
Referencia visual 99694.jpg. Reja fija gris oliva con malla rectangular, tres travesaños y remate inclinado de 0.40 m; altura total 3.38 m desde la cota del modelo. Barreras independientes naranjas de 1.32 m con pies y paños de malla; lienzos naranjas con franja clara y letras oscuras, originales. Cuatro accesos libres en planta (validación de intervalos de lienzos). Nueva cámara ?vista=pieSur. Medidas estimadas, inclinación hacia cancha asumida. Sin cambios en plano de 6685 butacas. Pendiente de revisión visual.

## 4.0.4 · R21 — tribuna Andes
Referencias 99711–99713. Seis accesos en filas 4–11 (índices desde cero), escaleras amarillas divididas a los lados, barandas según los huecos del plano, mosaico CALAMA de tres paneles con inversión cromática, cuatro escaleras frontales alineadas con los pasillos exteriores, fascia y entramado bajo techo, cuatro pares de postes más altos y separados. Vistas ?vista=frenteAndes y ?vista=pieAndes. Se verificaron 216 intervalos de escaleras/huecos contra el plano: 0 solapamientos horizontales; 6685 butacas numeradas intactas. Alturas y posición de las cuatro escaleras exteriores aproximadas. Pendiente de revisión WebGL.

## 4.0.5 · R22 — mosaico CALAMA y Pacífico
Mosaico CA/LA/MA ajustado a las 22 columnas comunes por panel de las filas 5–18, con 2×2 asientos por píxel; 924 posiciones de la matriz verificadas contra el plano. Rejas fijas y pasamanos de acero gris, rellenos verticales en accesos; las barreras portátiles de Sur mantienen los pies naranjas de la referencia. Losa central de hormigón bajo VIP, plataforma con reja, huecos de servicio y casetas centrales diferenciadas de palcos. Cámara frontal adaptada al ancho de pantalla. Medidas de la plataforma y distribución interior estimadas de las imágenes, no levantamiento oficial. Plano numerado sin cambios. Pendiente de prueba visual y compilación.

## 4.0.6 · R23
CALAMA se genera desde la intersección de columnas existentes en las 14 filas del dibujo; tres paneles de 23 columnas con separación de letras y contraste invertido inferior. 424 posiciones de letra, 0 posiciones ausentes. Encuadre frontal adaptado a relación de aspecto y opción ?partido=0 para inspeccionar sin público. Losa central Pacífico de hormigón visible, juntas y dos pequeñas escaleras de acceso con barandas grises (sin solapamientos con las butacas según planta); casetas centrales acristaladas diferenciadas del corredor técnico lateral; barandas traseras y laterales VIP grises, cubiertas cobrizas intactas. Posiciones de losa y escaleras estimadas de fotografías, no medición real. Plano de 6685 butacas sin cambios. Pendiente de renderizado y prueba visual.

## 4.0.7 · R24
Cuatro accesos exteriores de Pacífico con huecos derivados del plano en filas 5–10, escaleras amarillas y barandas grises. Se omiten tramos superiores sin ancho suficiente. 114 intervalos comprobados, 0 cruces con butacas en planta. Zona central VIP/losa y 6685 butacas numeradas intactas. Bancas con cubierta curva cobriza, costillas y laterales translúcidos. Fijaciones de asientos instanciadas en LOD cercano. Nuevas vistas ?vista=detallePacifico y ?vista=bancas. Medidas estimadas; pendiente de verificación visual y rendimiento WebGL.

## 4.0.8 · R25
Se eliminan los fondos opacos de 18 vomitorios de Andes, Pacífico y galerías. Las filas superiores conservan losas de asiento, con corredores inferiores abiertos, descansos y escaleras hacia la explanada. Se omiten soportes en la franja de los pasajes. Barandas grises continuas en ambos bordes de Andes. Cámaras de árbol y Sur a pie de reja corregidas, nuevas vistas de inspección salidaAndes y bordeAndes. Sintaxis comprobada y 80 particiones de losas verificadas; 6685 butacas intactas. No es comprobación de visibilidad WebGL ni levantamiento exacto de escaleras exteriores; dimensiones aproximadas.


## 4.0.9 · R26 — Pacífico y VIP
Dos nuevas vistas desde cancha: escaleras centrales amarillas con descansos, barandas grises en bordes y retornos, fachada acristalada retrasada, franja superior cobre/hormigón, pasarela trasera VIP y balcón técnico con malla. Se mantiene el puente VIP abierto por debajo, la losa central y el plano numerado. Nueva cámara detalleVIP. Medidas inferidas de fotografías; pendiente de verificación visual WebGL y compilación.


## 4.0.10 · R27 — Calidad gráfica
Portería cilíndrica y red fina tensada, más detalle del césped y acabado de butacas, reflejos de palcos, malla metálica de mayor resolución. Presupuestos de píxeles por perfil (auto 2,4 M; HD 5 M), sombras de hasta 4096 según GPU, adaptación automática y diagnóstico. Inicio 3D por defecto con enlace a Vista simple; las panorámicas antiguas no fueron regeneradas. Plano numerado intacto. Comprobación estática y del presupuesto de píxeles; compilación y render reales pendientes.


## 4.0.11 · R28 — detalles constructivos
Acabados de referencia: cantos y juntas de hormigón por tramo, narices de peldaños amarillos, placas y pernos de anclaje de barandas, perfiles y dinteles de accesos, remates de cubierta y estructura inferior en ambos laterales, marcos de palcos más finos, extremos abiertos de galería técnica, barandas traseras y luminarias de paso. Cámaras palcos y cubiertaAndes. Las posiciones y medidas son aproximadas; se conserva el plano numerado. Validación estática y prueba de generación de acabados, no render WebGL ni compilación.


## 4.0.12 · R29 — ambiente y acabados
Sombras de contacto por tramo de grada (sin cubrir huecos), cielo nocturno gradual, focos con distribución más contenida y dos mapas de sombra opcionales HD, público con variaciones de cuerpo/ropa/tono, detalles de calzado y cuello de jugadores, bordillos y marcas viales sobre las alineaciones existentes, cámara exterior. Entorno y público procedurales, no reconstrucción geográfica ni personas reales; distribución numerada intacta. Pruebas estáticas; despliegue y render pendientes.


## 4.0.13 · R30 — recorrido libre
Controles de desplazamiento por cámara en todas las vistas 3D y butacas numeradas: flechas táctiles mantenidas, WASD/flechas de teclado, Q/E de altura, Mayús para acelerar, tres velocidades, retorno a la vista original, rumbo relativo y altura. La vista general conserva órbita y admite traslación. El zoom no se reinicia con ajustes automáticos de resolución. Cámara libre con límites exteriores, sin colisiones ni malla peatonal; no garantiza rutas transitables. Se conservan las vistas y la geometría. Validación de sintaxis y matemática de movimiento; no se verificó WebGL ni Cloudflare.


## 4.0.14 · R31 — marcador y accesos exteriores
El cierre posterior de Sur (v=76.15) ocultaba la pantalla ubicada en v=76.55. Se desplaza la pantalla hacia cancha a v=75.70, manteniendo dimensiones y altura, con soportes separados. Vistas frontales con encuadre adaptable y margen adicional. Se corrige la superposición de acera con calzada y jardineras, continuidad de umbrales, marcos de los tres portones existentes, soleras y marcas en cruces, y cámara de fachada. Fuentes: https://cobreloa.cl/club/instalaciones/zorros-del-desierto/ ; https://www.enlalinea.cl/las-observaciones-urbanisticas-que-tienen-al-estadio-zorros-del-desierto-sin-recepcion-definitiva/ ; https://static.todolicitaciones.cl/licitacion/2384-48-LE26/mantenimiento-parque-acuatico-municipal-ano-2026-calama . Street View no accesible; las medidas y trazados siguen siendo aproximaciones del modelo previo, no verificación fotográfica. Sintaxis y separación geométrica comprobadas; render y despliegue pendientes.


## 4.0.15 · R32 — encuadre verificable y acceso
Se conserva la corrección física del marcador de R31, situado delante de la celosía. Encuadre de ambas galerías calculado mediante proyección de sus límites y las esquinas de la pantalla con margen de 12%; nuevas cámaras marcador y portones. Se une el umbral de los tres portones a la acera existente. Enlace de referencia al estadio real (coordenadas de OpenStreetMap https://www.openstreetmap.org/way/1057773844). Street View sigue sin estar disponible; no se modifican trazados ni se declaran medidas exactas. Pruebas de proyección y sintaxis; no render WebGL.


## 4.0.16 · R33 — bordes y accesos
Capturas 99727/99728: bordes Andes/Pacífico junto a última columna, sin franja escalonada sobrante; borde de galerías ajustado. Accesos de Norte/Sur sin altos muros rectangulares, conservando apoyo escalonado bajo peldaños. Barandas solo hacia huecos de salida, sin duplicación ni anclajes al lado de las butacas; protecciones perimetrales conservadas. Bloqueo de selección de texto en visor móvil. Medidas estimadas; pruebas estáticas y geométricas, render y despliegue pendientes.


## 4.0.17 · R34 — contraste con fotografías del estadio
Referencias 99711–99714, 99392, 99387, 99389, 99377, 99380 y 99366. Se afina el acabado cobrizo de las cubiertas, perforación y transparencia de las pantallas laterales y traseras, parejas de mástiles Pacífico y soportes de luminarias en ambas tribunas, franjas de césped y patrón circular sutil, escaleras metálicas de borde de cancha, anclajes de rejas al murete, números de la fila VIP superior según plano, apoyabrazos neutros y escalinatas de plaza patrimonial con bordes rojizos y piedra gris verdosa. Cámaras plaza y cubiertaVIP. Se conserva el plano numerado y las barandas de acceso R33. Las cotas y acabados son inferencias visuales, no medidas oficiales; pruebas estáticas y de disposición, no render WebGL ni despliegue.


## 4.0.18 · R35 — estructura y luz
Uniones diagonales de las dos cubiertas con celosías de galerías mediante módulos X conectados a los extremos geométricos existentes, sin diagonales sueltas que atraviesen la esquina. Cubierta perforada de una sola lámina y material de profundidad alfa para sombras, retícula inferior y arriostramiento lateral refinados. Palcos con perfiles interiores, cabecera cobriza continua, materiales emisivos cálidos interiores y luz nocturna recalibrada. Dos cámaras de inspección de las uniones. Se conserva plano numerado. Las medidas son estimadas; pruebas de sintaxis y continuidad geométrica, no render WebGL ni despliegue.


## 4.0.19 · R36 — butacas y mosaicos
Galerías con mosaicos aproximados J/M/C y Z/DEL/D confinados a columnas realmente presentes en todo el alto del carácter; no se modifica la cantidad ni posición de los asientos. Carcasa de plástico con perfil de borde y respaldo redondeado, placas de montaje visibles en LOD cercano, cojines VIP con geometría redondeada. Nueva cámara de inspección de butacas que desactiva el público. Numeración VIP alineada con su centro de plano. No se dispone de plano cromático oficial de galerías; se conservan las referencias interpretadas. Pruebas de sintaxis, continuidad de mosaicos y de posiciones; no render WebGL.


## 4.0.20 · R37 — IMC y referencias fotográficas
Corrección explícita del mosaico Norte de JMC a IMC, leído desde cancha, con las tres letras confinadas a bloques sin cortes de asientos. Diagnóstico de Sur ordenado según su lectura frontal. Marcos abiertos de accesos frontales de galerías, perfiles más definidos y reja Norte ajustada visualmente a las fotos 99339/99338; no son cotas oficiales. Cordones superiores de cubiertas según aérea 99358; marco del marcador sin alterar su posición. Distribución procedural del público más agrupada, sin afirmar ocupación real. Nuevas vistas de inspección IMC y aérea (desactivan partido al seleccionarlas). Se preserva plano numerado y los huecos de salida. Verificación estática y geométrica; no comprobación WebGL ni Cloudflare.


## 4.0.21 · R38 — entorno, materiales y circulación
Volúmenes urbanos ilustrativos de mayor altura inspirados en aérea 99358, con reserva de parcelas para evitar duplicar edificios existentes; no son edificios georreferenciados. Juntas y zócalos rasantes en pasillos inferiores, luminarias vinculadas al horario, cámaras de pasillo Andes/Norte y entorno aéreo. Césped exterior con escala de textura equivalente a franjas, tanto en material local como PBR, y microvariación mundial. Reflexiones nocturnas independientes del último horario diurno. Se añade npm test para regresiones geométricas de asientos, mosaicos, pasajes y entorno. Validación estática y comprobaciones equivalentes en JavaScript; no ejecución de npm build ni render WebGL/Cloudflare.


## 4.0.22 · R39 — partido, orientación y móvil
16 variantes de público con gestos asimétricos, detalle facial de futbolistas, actualización de animaciones a 20/30/60 Hz según calidad; ahorro opcional con render de aproximadamente 30 FPS. Bancas con apoyabrazos y refuerzos, túnel con luminarias, herrajes y luminarias de fachada sin cambiar el trazado. Cielo con bruma cálida direccional y nubes tenues. Guía virtual opcional de 14 sectores basada en el plano numerado, no señalética física verificada. Cámaras de banca y túnel. Detalles arquitectónicos inferidos, personas simuladas. Comprobaciones estáticas y de etiquetas; no render WebGL, medición real de FPS ni despliegue verificados.


## 4.0.23 · R40 — coronación de salidas y exterior Matta
Referencias aportadas por el usuario: 99730 (captura visor), 99407/99408/99409 (Street View julio 2026), vídeo 99383.mp4 (se revisaron fotogramas de la arcada y vuelos aéreos). Baranda horizontal con malla gris en el borde superior de las 18 aberturas, enlazada a las protecciones laterales; no ocupa la boca inferior ni añade rejas junto a las butacas. Galería Sur: pilares inclinados y vigas, cierres naranjas interiores fuera de las aberturas, banda inferior cobriza, celosía de barras verticales, explanada de hormigón, cerca clara y módulo blanco de ocho ventanas aproximadas. Se conserva la trama vial y fachada contigua; las medidas/ubicaciones son interpretaciones visuales, no levantamiento. Nuevas cámaras Matta y arcada Sur. Pruebas estáticas y geométricas; no render WebGL ni despliegue verificado.


## 4.0.24 · R41 — estructura posterior y remates
Vídeo Estadio Municipal de Calama.mp4 (124 s): animación del proyecto, contrastada con fotografías construidas. Rellenos macizos de nueve filas posteriores de Andes y Norte sustituidos por losas y pórticos con vigas inclinadas, fuera de huellas de accesos. Se preservan frente, 18 barandas superiores y Pacífico/VIP. Canto continuo en prolongaciones de cubierta, juntas de explanadas y halos nocturnos moderados. Cámaras posteriores Andes/Norte. No se incorpora iluminación lineal naranja ni salas interiores no verificadas. Pruebas estáticas y geométricas; no WebGL ni despliegue verificados. Véase docs/reference-checklist.md.


## 4.0.25 · R42 — retícula, pasarela y cerramientos
Retícula superior de cubiertas principales en dos paños X por módulo; se eliminan redundancias en vigas y barandas de pasarela técnica, completando retornos. Juntas de pilares, divisiones de cerramientos naranjas y marcos del módulo blanco refinados. Dos nuevas cámaras. Planta, asientos y accesos sin cambios. Cotas aproximadas; no se inventan escaleras de servicio. Comprobaciones estáticas y geométricas; sin verificación WebGL ni despliegue.


## 4.0.26 · R43 — parque acuático Bilbao
Se reemplazan los óvalos genéricos por piscina principal alargada de extremos redondeados y piscina infantil irregular contigua, a partir de fotografías aéreas de 2017 y 2019 de SoyChile y de 2023 de Timeline. Se añaden agua texturada, bordes claros, barandas azules, dos toboganes amarillos aproximados, zonas verdes y bancas en los sombreaderos existentes. Se reubican cinco árboles del fondo para liberar las piscinas y se conserva la trama vial aproximada. Cámaras de parque y paseo Bilbao. Fuentes: https://calamacultural.cl/index2/parqueacuatico.html ; https://www.timeline.cl/comenzo-la-temporada-de-verano-en-el-parque-acuatico-de-calama/ ; https://www.soychile.cl/Calama/Sociedad/2019/12/19/631005/Este-sabado-21-se-abre-la-temporada-del-Parque-Acuatico-de-Calama.aspx . Dimensiones y ubicación interna estimadas; sin plano georreferenciado ni verificación de WebGL/despliegue.


## 4.0.27 · R44 — calles, aceras y agua
Se conservan las alineaciones aproximadas y se reemplazan los tramos de calzada superpuestos por bandas continuas con uniones en curvas, aceras a nivel elevado, juntas y cruces. Se excluyen edificios procedurales y árboles nuevos de la huella vial; se añade alumbrado exterior ilustrativo con emisión horaria sin luces dinámicas adicionales. Se corrige la superficie del borde de piscina con un hueco real para que no tape el agua, y se alinean interrupciones de pasamanos y barrotes. Cámaras Matta y piscinas a pie. No es un levantamiento topográfico; no se han comprobado colisiones de cámara ni WebGL/despliegue.


## 4.0.28 · R45 — navegación protegida
Selector Protegido/Libre en todas las vistas, con protección predeterminada en cámaras interiores y libre en órbita. Índice espacial de cajas orientadas y perfiles de la arquitectura existente, más respaldos aproximados de butacas; evita atravesar obstáculos estáticos durante el desplazamiento, con subpasos y deslizamiento lateral. Permite salir de una posición inicial solapada si no aumenta la penetración. Sin gravedad, colisiones dinámicas de público ni cobertura completa de elementos exteriores ajenos a los lotes geométricos principales. No modifica geometría ni asientos. Pruebas matemáticas de muro, abertura, giro y perfiles; no prueba WebGL ni rendimiento móvil real.


## 4.0.29 · R46 — modo A pie
Cámara opcional a 1,62 m del suelo calculada sobre superficies de hormigón, césped, pavimentos y peldaños metálicos existentes. Subida hasta 34 cm y descenso hasta 55 cm con transición vertical y gravedad limitada; bloquea desniveles mayores y obstáculos mediante tres muestras corporales. Sin saltos, caídas largas ni colisiones dinámicas. Si no hay suelo próximo no se activa A pie; vistas aéreas conservadas. Q/E deshabilitados al caminar. Los módulos exteriores independientes no están completamente indexados. No modifica geometría ni asientos. Pruebas matemáticas de escalones y colisiones; sin comprobación WebGL/despliegue.


## 4.0.30 · R47 — materiales y ventanales
Hormigón con variación en escala mundial según cara dominante, acero gris con microvariación y estructura cobriza con pátina moderada. Perfiles visuales ligero/detallado: calidad baja o ahorro omiten ruido fino y clearcoat del vidrio. Vidrios de palcos con transparencia angular y opacidad ajustada al horario, agrupados en tramos de 12 m para ordenar mejor la transparencia sin una llamada por ventanal. Sin alterar geometría ni colores de butacas. Comprobaciones de JavaScript, generación de código shader y perfiles; GLSL/WebGL y mejora de FPS no verificados en dispositivo.


## 4.0.31 · R48 — ambiente de partido
Desplazamientos de futbolistas con orientación tangencial a su trayectoria, balón vinculado a una secuencia cíclica de pases ilustrativos, rasgos faciales adicionales en aficionados de pie y balanceo procedural sutil de instancias de público. En calidad baja o ahorro se desactiva el balanceo y se limita la frecuencia de actualización. Sonido ambiental sintético opcional mediante Web Audio, volumen y pausa al ocultar pestaña o desactivar partido; no se usan grabaciones ni cánticos reales. No es una simulación táctica ni una reproducción de un partido real. Pruebas matemáticas de pases y sintaxis; GLSL, reproducción de audio, FPS y despliegue pendientes de comprobación en navegador.


## 4.0.32 · R49 — usabilidad y presupuesto móvil
Se organizan las cámaras existentes en seis categorías con búsqueda sin tildes. Pantalla completa nativa cuando está disponible, alternativa CSS y selector de cámara dentro de la vista inmersiva. En calidad automática, dispositivos con puntero táctil/coarse tienen presupuesto de 1,35 megapíxeles, ratio máximo 1,5 y sombra de 1024; modo ahorro utiliza el perfil bajo completo y temporización de 30 FPS con acumulación de intervalos. Los índices CPU de colisión y suelo se construyen bajo demanda al primer desplazamiento protegido o modo A pie; la primera interacción puede tener una pequeña demora, no medida. Diagnóstico expone si el índice ya está listo. Se conservan todas las cámaras y posiciones de butacas. Comprobaciones matemáticas y estáticas; no compilación, WebGL, tiempos de carga ni FPS medidos en dispositivo.


## 4.0.33 · R50 — minimapa y enlaces compartibles
Minimapa esquemático opcional orientado al modelo (Norte arriba, Andes derecha), posición y rumbo a 10 Hz, indicador fuera del plano y siete destinos interactivos. Enlaces directos a 48 cámaras y 6.685 butacas numeradas, validados contra el plano de asientos; conservan calidad, horario y estado del partido. Copia por Clipboard API o campo seleccionable. No guardan posiciones arbitrarias ni son coordenadas geográficas. Sin cambios geométricos. Comprobaciones de campos y proyección; interacción, URL de navegador, WebGL y Cloudflare pendientes de prueba integral.


## 4.0.34 · R51 — visitas guiadas
Tres recorridos temáticos con 22 paradas sobre cámaras existentes: estadio general (8), arquitectura (7) y entorno (7). Fichas breves sobre el modelo, avance/retroceso manual, reproducción opcional de 12 s por parada, pausa al manipular cámara o cambiar de pestaña y cierre al elegir otra vista o butaca. Los cambios de cámara son directos: no se simula un itinerario peatonal continuo ni se certifica el acceso a áreas técnicas. No modifica arquitectura ni asientos. Comprobaciones de estado y destinos; WebGL, interacción móvil y despliegue pendientes.


## 4.0.35 · R52 — modo cine y captura PNG
Presentación limpia que oculta controles, minimapa y fichas durante el modo cine, con salida visible y Escape. Fundidos de 760 ms entre perspectivas sin interpolar la posición a través de muros; barrido angular suave de hasta 0,12 rad en cámaras no orbitales, cancelable al tomar control. Respeta reducción de movimiento. Compatible con visitas guiadas ya iniciadas; la visita puede seguir avanzando mientras sus fichas están ocultas. Captura PNG del canvas a su resolución de render actual mediante render explícito y toBlob; no usa preserveDrawingBuffer ni aumenta el presupuesto de píxeles. Enlace de descarga alternativo. Pruebas matemáticas y estáticas; captura, transiciones y funcionamiento WebGL en navegador pendientes de verificación.


## 4.0.36 · R53 — auditoría y rendimiento
Se reutilizan dos materiales para las 13 franjas de césped, se deduplican primitivas exactamente coincidentes por grupo de material/sombra, se excluyen geometrías inválidas con contador explícito y se comparten geometrías urbanas. Diez sombreaderos pasan de veinte mallas de poste/cubierta a dos instanciadas. Se registran FPS, llamadas, triángulos, geometrías, texturas, píxeles y tiempo hasta primer frame en window.__zdd. Pruebas Playwright sobre dist y workflow Node/Vite y Chromium, Firefox y WebKit con perfiles escritorio/táctil. Los FPS de GPU software no representan teléfonos reales. El entorno actual no puede descargar dependencias; CI y WebGL no se declaran aprobados sin resultados. Sin cambios intencionados en las 6.685 butacas, cámaras ni geometría distinta.


## 4.0.37 · R54 — LOD avanzado y auditoría de navegadores
R53 confirmó 482 duplicados eliminados y cero geometrías inválidas; WebKit superó escritorio y móvil emulado, Chromium agotó el tiempo de interacción y Firefox no obtuvo WebGL2. R54 agrega tercer nivel de butaca (32 triángulos por carcasa lejana frente a 116 intermedios), tres siluetas de público lejano instanciadas por bloque, color de camiseta individual y variantes detalladas creadas bajo demanda. El perfil táctil mantiene el detalle cerca y reduce el radio de mallas complejas. No cambia posiciones ni mosaicos; las siluetas lejanas simplifican anatomía, piel y ropa. Pruebas de cámaras requieren un frame después de cada cambio, con métricas por vista y sin esperar estabilidad de controles en software GPU. Firefox se intenta en pantalla virtual. No se considera aprobado un navegador sin WebGL2; resultados R54 y medición física pendientes.


## 4.0.38 · R55 — culling exterior y caché de público
Edificios, cubiertas urbanas, ventanas y vegetación se agrupan en celdas de 75 m, conservando matrices, colores y materiales. Cada lote calcula su propia esfera envolvente para descarte por frustum; no se ocultan manualmente objetos ni se cambia su geometría. El número de lotes puede aumentar en perspectivas que abarcan toda la ciudad, por lo que el beneficio debe medirse. Se liberan mallas detalladas de aficionados tras 12 s lejos de cámara o al apagar partido; las geometrías y materiales compartidos permanecen. Cambio de cámara invalida LOD para actualizar en el primer frame. Pruebas añaden comparación estadio vacío/lleno con misma cámara, hora, resolución y calidad; registro de caché y lotes. Build R54 aprobado con 25 pruebas; resultados de navegador R54 y R55 pendientes al publicar. No se afirma mejora de FPS sin medición.


## 4.0.39 · R56 — integración de Pacífico y contacto con asientos
Se corrige la discontinuidad del piso detrás de la plataforma central, con extensión hasta el cerramiento acristalado, vigas y apoyos alineados, unión de los pilares existentes al fondo de los peldaños VIP, marcos completos de vidrio transparente y luminarias de intradós. Se mantiene el paso central abierto. Es una aproximación arquitectónica basada en capturas del usuario y el modelo, no un plano estructural medido. Público sentado: pelvis alineada con el nivel de asiento normal o VIP y pies referidos al peldaño; se elimina el desplazamiento vertical fijo, se conservan variantes y se añaden zapatos/piernas a siluetas lejanas. Soporte simplificado visible en butacas lejanas y medias. Las 6.685 butacas numeradas no cambian. Referencias públicas: https://commons.wikimedia.org/wiki/Category:Estadio_Zorros_del_Desierto y https://www.tycsports.com/seleccion-argentina/estadio-zorros-del-desierto-seleccion-argentina-chile-eliminatorias--id407197.html (diferencia de asientos VIP). Las imágenes generadas de concepto no son fotografías del recinto. Verificación visual y despliegue pendientes.


## 4.0.40 · R57 — acabado visual e integración
Sombras suaves en la cara de los peldaños, siguiendo los tramos existentes sin cubrir aberturas; contacto horizontal conservado incluso en calidad baja, sombra vertical en auto/HD. Ajuste de luz ambiental, exposición y reflejos por horario; microtextura procedural atenuada según huella del píxel para reducir parpadeo; suavizado alpha-to-coverage en rejas y cubierta si el contexto tiene MSAA. Vidrios separados por profundidad y altura para mejorar orden de transparencia, con marcos, umbral e intradós y luminarias en la plataforma central de Pacífico, sin cerrar ventanas ni puerta. Brillo de plástico ajustado. Sin cambiar las coordenadas de butacas, accesos ni mosaicos. Las sombras de contacto son aproximaciones, no oclusión ambiental de pantalla completa. Validación visual y de rendimiento en navegador pendiente.


## 4.0.41 · R58 — césped, público y contacto visual
Se ajusta la altura de la pintura de cancha para que atraviese superficialmente la cota del césped y no quede suspendida; acabado mate con micrograno filtrado, verdes de franjas menos contrastados y textura direccional de hojas a corta distancia. El público lejano conserva sus tres poses y lotes, con torsos de baja resolución redondeados, cabello y variación de tonos de piel por instancia. Una sombra de contacto ligera de dos triángulos por espectador ocupado (un lote) se muestra en calidad auto/HD, no en baja/ahorro; se mantiene dentro del peldaño. No son sombras físicas proyectadas, ni anatomía fotorrealista. R57: 28 pruebas, build y Chromium/Firefox/WebKit escritorio y móvil emulado aprobados. R58 pendiente de comprobación WebGL y visual. No se cambian coordenadas de localidades ni numeración.


## 4.0.42 · R59 — interiores y luz bajo cubiertas
Se añaden carcasas y suspensiones de luminarias en las posiciones existentes bajo Andes y Pacífico, soportes de escritorios y repisas en los 20 módulos de palcos y zócalos interiores. Luz indirecta cálida aproximada y localizada en las superficies interiores y cara inferior de cubierta, regulada por horario mediante shader y sin nuevos focos dinámicos. Se reduce la emisión uniforme de las paredes de fondo. No se cierran los vanos ni se modifica la numeración de las butacas. Los apoyos, acabados y niveles de luz son interpretaciones del modelo, no mediciones del estadio. R58 superó build, 29 regresiones y tres motores en perfiles emulados. R59 requiere prueba de shader y revisión visual.


## 4.0.43 · R60 — accesos y bancas según fotos
Escaleras metálicas con malla, descansos apoyados y puertas amarillas abiertas; dos bancas realmente excavadas bajo las cuatro capas del terreno, asientos gris claro y negro, borde de hormigón, panel naranja con textos de la fotografía y voladizo conectado a la gradería. Pasillo bajo VIP con piso continuo, banda amarilla de vidrio, puertas y vigas. Dos vistas nuevas, 50 en total. Dimensiones y cantidad de asientos técnicos aproximadas, publicidad de referencia no necesariamente vigente. 6.685 butacas numeradas conservadas. Validación matemática; CI y revisión visual pendientes.


## 4.0.44 · R61 — visor simplificado
Ocho localidades principales en selector persistente y 42 vistas de detalle en panel plegable; enlaces previos, mapa y visitas guiadas conservados. Joystick táctil analógico con zona muerta, normalización radial y liberación por cancelación o pérdida de foco; controles verticales y ajustes de movimiento plegables. Arranque en vista general, controles de desplazamiento ocultos inicialmente, información técnica fuera del lienzo y paneles de butaca, detalle, presentación y configuración separados. Sin cambios de geometría ni numeración. R60 CI completa aprobada; R61 pendiente de verificación de interfaz real y despliegue.


## 4.0.45 · R62 — portada de bienvenida
La raíz muestra una portada ligera, sin Three.js, con imagen local ilustrativa desde Andes (no fotografía), degradado, identidad Calama y accesos al visor, modo avanzado (paneles técnicos abiertos) y selección de butacas. El visor completo está en /3d.html, y /visual.html conserva la vista ligera. Los enlaces antiguos con parámetros de cámara, asiento, hora, calidad o partido redirigen conservando sus parámetros. Se mantienen las 50 cámaras, 6.685 butacas y joystick. R61 CI aprobada; R62 pendiente de resultados en navegador y despliegue.


## 4.0.46 · R63 — atardecer y noche según referencias reales
El horario Tarde pasa a llamarse Atardecer (conserva parámetros compartidos). Cielo equirectangular direccional: violetas y magentas hacia Pacífico, horizonte cálido y lado opuesto más neutro; noche más oscura. Ocho focos amplios existentes reorientados hacia el campo, cono más acotado y luz ambiental nocturna reducida; no se modifica la cantidad ni la geometría de mástiles. Capturas CI de ocho combinaciones de vista/horario por perfil y navegador, con posición, orientación, FOV, resolución y métricas; se conserva calidad baja fija para comparar. R62 CI aprobada. No es fotometría calibrada ni se han obtenido todavía imágenes R63 o una serie equivalente R62. Pendiente evaluación visual y despliegue.


## 4.0.47 · R64 — continuidad de accesos y Pacífico
Descansos de escaleras prolongados hasta solapar el muro de grada; huellas metálicas sin microhuecos horizontales, risers abiertos. Puertas bajas sin dintel fijo a altura del pecho; puertas altas conservan marco, y huecos de Galería Sur comparten la anchura de las otras localidades. Se retranquea el voladizo de bancas para liberar el descenso y la circulación delantera, se redondean cojines y respaldos y se añade remate de hormigón. Apoyo del tramo posterior del pasillo bajo VIP en pilares laterales y viga transversal; sin columnas añadidas en el recorrido interior. Paneles diagonales de esquinas cobrizos más oscuros, conservando perforaciones y vacío inferior. Dimensiones aproximadas, no verificación normativa; R63 build y Firefox aprobados al comenzar. R64 pendiente de inspección visual y CI.


## 4.0.48 · R65 — vista individual de butaca y superficies
Cada butaca numerada recibe una identidad estable (localidad, sector, fila, número). Al seleccionarla, se excluye exclusivamente su ocupante sintético y su sombra de contacto de todos los lotes correspondientes mediante intercambio de instancia y reducción de count; al cambiar de vista se restauran matrices y colores. Los modelos cercanos generados posteriormente respetan la selección; la caché conserva su liberación. Ojos a 1,02 m sobre peldaño normal y 1,12 m VIP, desplazamiento de 6 cm hacia cancha y FOV adaptado al aspecto, aproximaciones para un adulto sentado, no mediciones antropométricas. No se ocultan espectadores delanteros ni barandas. Césped con verdes moderados y desgaste leve, sin anillos concéntricos artificiales; hormigón con variación de colada y polvo bajo, sin juntas falsas repetidas. Las 6685 butacas y 50 vistas (8 principales) se conservan. R64 build y Firefox aprobados al iniciar; pendiente CI y cotejo visual R65.


## 4.0.49 · R66 — ambiente de partido según referencias
Ocupación y proporción de personas de pie varían por sector y grupos, con paleta naranja, oscura y casual, y animación cercana con fase parcialmente compartida. Se añaden ocupantes de palcos sobre la losa existente, personal de chaleco reflectante y apoyo técnico en el césped perimetral fuera del campo, en hasta cinco lotes instanciados sin sombras proyectadas adicionales. Banderas repartidas por galería, paños ajustados a huecos reales de acceso; publicidad ficticia se oculta con el modo partido. No se añade ambulancia ni se reproduce una emergencia. No representa aforo, dotación de seguridad ni asistencia reales. No se añadió selector de aforo lleno en esta revisión; queda pendiente si aporta valor. Conserva 6685 localidades, 50 cámaras, ocho principales. R65: 37 regresiones y Firefox/WebKit aprobados; R66 pendiente CI y revisión visual.


## 4.0.50 · R67 — auditoría de capturas, rendimiento y despliegue
Se inspeccionaron ocho capturas reales de WebKit escritorio R65 (run 49814419346, artefacto browser-webkit 17008281198) frente a fotos del usuario: césped demasiado saturado, noche con cancha excesivamente clara, pasillo VIP demasiado blanco; el modelo conserva las estructuras principales, pero los ángulos no son idénticos a las fotos. Se neutraliza la textura base de césped, atenúan los focos nocturnos, refuerzan halos y oscurece acabado de piso interior. Captura PNG directa de WebGL tras render, sin preserveDrawingBuffer, sin depender de scroll/estabilidad DOM; metadatos del mismo render y registros parciales. R65 Chromium falló por timeout de locator.screenshot (sin errores JS registrados). Se reducen segmentos de personal/palcos en low y auto móvil, y frecuencia de actualización de telas. Se añaden tres ciclos de partido/vacío con muestras frescas y comprobación de caché y contadores de memoria, no medición de RAM. Manifest version.json generado por Vite y verificación HTTP independiente del sitio público; un fallo indica versión distinta, ruta/asset inválido o conectividad, no despliega. No se pudo acceder a Cloudflare desde el entorno de revisión. R67 necesita capturas posteriores y resultados de CI; no se afirma mejora de FPS física.


## 4.0.51 · R68 — continuidad peatonal y diagnóstico de publicación
R67 aprobó 39 tests, build y Chromium/Firefox/WebKit (run 49818782674). Se detectó en la simulación aislada de escaleras un roce del volumen de protección de cámara con el dintel alto de galerías; se mantiene el marco de puerta y se ajusta su sección a 50 mm en el modelo. El voladizo técnico retrocede 26 cm para liberar la llegada inferior de la escalera. La prueba aislada recorre las cuatro orientaciones y vuelve al suelo sin omitir colisiones; también baja y sube al foso de banca. El smoke registra por separado los recorridos del estadio completo, con obstáculos y alturas; no los declara aprobados antes de ejecutar CI. El workflow público R67 recibió HTTP 404 en /version.json. El nuevo diagnóstico continúa por las rutas y lee la versión visible del HTML, sin tratar la ausencia de manifiesto como éxito. No despliega Cloudflare ni modifica credenciales. Se conservan 6685 butacas y 50 cámaras.

## 4.0.52 · R69 — estructura posterior de Pacífico

Reconstrucción del corredor elevado, pórticos de hormigón, intradós escalonado, cerramiento naranja, malla metálica gris y escalinatas de extremo según las referencias 99869/99871/99872/99873. Se mantienen los cuatro ejes de acceso y 6.685 butacas; se añaden cámaras posteriorPacifico, pasilloPacifico y escaleraPosteriorPacifico. Cotas aproximadas. Pruebas locales focalizadas de geometría y navegación de cámaras; revisión WebGL y despliegue pendientes.


## Beta 4.0.55 · R72
Ocho escaleras de galerías Norte y Sur reconstruidas como vuelos directos de un solo nivel, retranqueadas bajo la gradería; recorrido de subida y bajada comprobado con el mismo motor de colisiones. Entorno interpretado de la fotografía 99358, dron 99383 y tomas de Matta: parcelas áridas abiertas, concentración irregular de árboles maduros, barrios bajos adosados, cubiertas variadas, instalaciones recreativas y vía local aproximada. Pavimento con textura procedural, juntas de acera y continuidad de cruces. Dos vistas nuevas de las escaleras. Se mantienen las 6.685 butacas numeradas. La disposición de parcelas y los elementos urbanos es orientativa, no un levantamiento georreferenciado ni plano de obra.

## Beta 4.0.56 · R73
Andes adopta el mismo acceso directo de Norte y Sur: seis vuelos rectos de un nivel, retranqueados bajo la tribuna, con umbral bajo en la explanada y pasamanos grises. Se conservan las salidas y escaleras interiores, Pacífico y las 6.685 butacas numeradas. Pruebas de subida y bajada en los seis accesos y nueva cámara de detalle. Dimensiones interpretativas.

## Beta 4.0.57 · R74
Reconstrucción de los paneles superiores de las galerías Norte y Sur según 99333, 99334, 99358, 99369 y las vistas exteriores del dron: cuarenta paños de chapa cobriza con perforaciones finas, nervaduras verticales, cuatro travesaños, perfiles y diagonales visibles. Borde inferior unido a la grada, continuidad con los dos cierres diagonales de esquina y marcador Sur rebajado respecto al coronamiento. Sin cubierta sobre las galerías. Las perforaciones permiten ver el cielo y el entorno con filtrado a distancia; la barrera física se conserva en navegación. Dos cámaras de detalle, sin alterar accesos ni asientos. Geometría, modulación, color y perforación interpretativos.

## Beta 4.0.58 · R75
Identidad loína: escudo de Cobreloa reproducido sin cambios desde Wikimedia Commons (Bdzu, CC BY-SA 4.0; [archivo fuente](https://commons.wikimedia.org/wiki/File:Escudo_cobreloa.svg), [licencia](https://creativecommons.org/licenses/by-sa/4.0/)). Visible en portada, visor, marcador, banderas y equipación. Las camisetas 2026 naranja y blanca son recreaciones procedurales según las fotografías [local](https://tienda-oficial-cobreloa.bclever.ai/camisetas/camiseta-oficial-naranja-2026/) y [visita](https://tienda-oficial-cobreloa.bclever.ai/camisetas/camiseta-oficial-visita-2026/) de la tienda; no se redistribuyen sus fotos. Selección de equipación, textura geométrica, nombres de auspiciadores observados, dorsales ficticios y rival genérico verde. Carteles con nombres y colores de marcas visibles en las referencias, recreados tipográficamente; la disposición no reproduce un partido concreto. Proyecto no oficial, no implica patrocinio ni afiliación. Se conservan geometría arquitectónica y 6.685 butacas.

## Beta 4.0.59 · R76
- Fotografías 100212, 99870, 100199 y 100198: pórticos de hormigón de ambas galerías, locales centrales de frente naranja con ventanilla corrida, baños en grupos laterales, puertas bajas con diagonales, extintores y explanada Norte.
- Boletería Norte blanca de cubierta plana retranqueada, ocho ventanillas pequeñas y continuidad de las rejas. Reordenación estimada del perímetro Norte sin invadir las calzadas modeladas.
- Mural de Puebla entre Sur y Andes: retrato y firma extraídos de la referencia del usuario (rectificación y reducción de la sombra), pared blanca, pilar, foco, borde inferior y panel lateral cobrizo. No se incorporaron personas ni interfaz de las capturas.
- Cámaras nuevas: muralPuebla y boleteriaNorte. Las posiciones, medidas y distribución de servicios son interpretaciones visuales, no un levantamiento arquitectónico; las hojas de reja de escaleras se representan abiertas para poder recorrerlas.
