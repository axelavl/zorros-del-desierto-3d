# R89 – correcciones directas de las dos capturas del usuario

Las capturas muestran el cerramiento diagonal atravesando una escalera de la esquina del modelo y el césped casi blanco desde la vista de cancha al atardecer o por la noche.

- Se corrige la esquina Norte–Pacífico: la línea diagonal deja una interrupción en todo el acceso, rematada con postes. No se dibuja una reja ni un zócalo cruzando las escaleras. El ancho y ubicación exactos del portón real no están documentados; la interrupción se deduce de la geometría virtual y del error mostrado. No supone un plano real del perímetro.
- Las tres terrazas de esquina que usaban el mismo algoritmo pasan a tener gradas continuas, desde la cota del suelo hasta la plataforma existente, con barandas laterales. Se conservan las contrahuellas y narices de color. La escalera de la esquina diagonal se desplaza ligeramente dentro del modelo para no ocupar la calle.
- Césped: se eleva el mínimo de rugosidad incluso con mapas PBR opcionales. Se atenúa el reflejo especular a poca altura de cámara y se comprimen las altas luces difusas sin alterar iluminación de jugadores y tribunas. El horario sigue controlando los focos, no se reducen sus bancos o su potencia.
- Navegación móvil: se compacta el retorno a vista aérea, conservando su etiqueta accesible, para evitar que el selector y los botones salgan del encuadre.
- Regresiones: intersección horizontal cerramiento/escalones, recorrido de subida/bajada, límites de calles, comprobación shader PBR/no-PBR y muestras RGB reales a nivel de cancha en tarde/noche, ambas calidades y estrés con mapa de rugosidad artificialmente brillante.
