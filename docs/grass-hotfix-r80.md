# R80 · Corrección del césped (4.0.63)
La captura del usuario mostró suelo gris con líneas de cancha. WebGL2 rechazaba el shader por usar `patch`, palabra reservada de GLSL; por eso el campo no se dibujaba. Se renombra el identificador y se conserva el resto del tratamiento de césped R79.

La regresión se reproduce con un compilador WebGL2 real y se verifica con `npm run test:turf`: dos franjas de césped, modo ligero y detallado, lectura de píxeles RGB, contraste de franjas y cero errores de shader. La prueba se ejecuta antes del smoke de Chromium. Se corrige además la verificación web de número de cámaras y se permite esperar al despliegue de Cloudflare.
