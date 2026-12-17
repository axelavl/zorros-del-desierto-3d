# R95 — Composición fotográfica de los mosaicos
## Referencias entregadas
- 100743: Galería Norte, IMC, frontal. I de fuste recto sin remates,
  M de brazos diagonales anchos, C cuadrada abierta. Zona superior blanca
  y zona inferior naranja, con la misma letra en positivo y negativo.
- 100742: Andes, frontal desde Pacífico. CA | LA | MA en tres sectores,
  con A de dintel horizontal, C y L rectangulares, M con diagonales.
  No se oscurece artificialmente el color bajo el techo.
- 100741: Galería Sur, aéreo oblicuo. Z diagonal y D ancha, con remates
  horizontales blancos en el tramo inferior; DEL más compacto, íntegro
  en el campo blanco y separado de la base naranja.
- Referencias complementarias: 
  https://commons.wikimedia.org/wiki/File:Zorrosdeldesiertostadium7.jpg
  y https://estadiosdb.com/estadios/chi/estadio_zorros_del_desierto.
## Implementación
- Máscaras explícitas por fila y columna, sin tipografía genérica 5x7.
  Colores comunes para fondo, positivo y negativo, sin rojo artificial.
- En las 21 filas del modelo (0 corresponde a la más baja), Andes
  ocupa 5–16 e invierte en 9/10; Norte 7–18 e invierte en 11/12;
  Sur Z/D 5–17 e invierte en 10/11; DEL 10–17, completamente naranja.
  Los límites se estimaron visualmente al rectificar las fotografías.
- Solo usa asientos existentes y columnas comunes a la altura del trazo.
  Verificación de la orientación desde cancha, escaleras y vomitorios.
- Los extremos de tribunas, parcialmente fuera de encuadre, conservan
  bandas dominantes y grupos menores de color; no se afirma una medición
  individual de cada butaca ni la exactitud de esas áreas no visibles.
- Los 6685 identificadores numerados, las butacas no numeradas, la
  arquitectura de R94 y el selector actual no cambian.
- Pruebas geométricas específicas + capturas de las tres vistas sin hinchas.
