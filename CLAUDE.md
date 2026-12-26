# Visión 2027

Vision board que se convierte en plan de acción: mandala (1 meta, 8 áreas, 64 acciones), hábitos diarios, diagnóstico semanal, rueda de la vida y recompensas. Todo el texto va en español de Colombia, corto y directo.

## Estado
Funcional en un solo archivo, `index.html` (HTML, CSS y JS sin dependencias ni compilación). Las imágenes de muestra están en `img/`. `manifest.webmanifest`, `sw.js` y los íconos permiten instalarlo en la pantalla de inicio.

Probar: `python3 -m http.server 8000` y abrir http://localhost:8000

## Pestañas, en este orden
1. **Visión**: 5 vistas del avance, acciones por área, plan de la meta, foto "en mi visión" y "en la vida real", cierre del 2026.
2. **Hoy**: banner deslizable (meta y 8 áreas), 5 hábitos, diario de gratitud, recompensa, paso grande con momento elegido.
3. **Semana**: diagnóstico (%, área más y menos trabajada), un gesto por área, 3 pasos grandes, tabla de hábitos.
4. **Avance**: mi número (montaña), revisión del mes, rueda de la vida con historial, trimestres, comparación de áreas.

La primera vez del día abre en el vision board con los 5 hábitos de hoy abajo (`ehD()`), para marcarlos sin cambiar de pantalla; las demás, en Hoy, directo en los hábitos.

Áreas, rueda y trimestres se pasan deslizando a los lados (`desliza()`); la tira de 8 fotos (`#tira`) queda fija arriba en Visión. Nada debe obligar a subir para seguir.

Ajustes: orden de banner, recompensas y colores.

## Reglas del producto (no cambiarlas sin preguntar)
- El vision board arranca lleno: las 8 áreas con foto desde el día 1.
- Un día se cumple con 3 de 5 hábitos. El plan B (versión mínima) cuenta igual.
- 2 comodines por semana. Volver después de un día perdido vale doble.
- El total de días nunca vuelve a cero. No usar rachas que se rompan.
- Diagnóstico semanal = promedio de gestos por área, hábitos diarios y pasos grandes.
- Diario de gratitud: hasta 3 renglones por día. Con el día vacío sale una sola frase para agradecer (o un recuerdo, cada tercer día); al escribir, desaparece. No cuenta para cumplir el día ni para el avance, y no marca los días vacíos. Se guarda en `s.gr` (`{'2027-01-05-0': texto}`). Al cerrar la semana sale "la semana en gratitud" (`gzAbre()`): máximo 7 frases sobre las fotos de la visión; también el domingo, el lunes y desde el diario.
- Mi número: una sola meta que se mide, repartida a partes iguales por mes. La montaña solo avanza con resultados anotados (`s.nr`), nunca con hábitos ni acciones. Puede bajar (deuda, peso). Antes del 1 de enero de 2027 muestra la cuenta atrás.
- Recompensas: pequeña y mediana por días cumplidos; grande por acciones de las 64.

## Diseño
Negro, grafito o blanco de fondo. El color de acento (mostaza por defecto) se reserva para lo cumplido. Sobrio y masculino: sin estrellas ni emojis. Títulos en Barlow Condensed, texto en Barlow. Primero celular: botones de 44 px o más y nada se sale a 360 px de ancho.

En PC (desde 1000 px) hay una disposición propia, en el último bloque de estilos: menú a la izquierda y contenido en columnas. Los cambios de PC van ahí para no tocar el celular.

La bienvenida pide la meta, su número (se puede saltar) y los 5 hábitos que acercan a ella. Hoy resume el número (`nuHoy()`). Los hábitos se marcan solo en la app: nada de registros aparte que no sumen.

La cumbre del mes (`cmM()`): 20 días cumplidos en el mes, o menos si se empezó tarde, con campamentos a 5, 10 y 15. Sube con cada hábito de hoy y se ve en la entrada, en la barra de Visión, en Hoy y al cumplir el día. Es la constancia; la montaña de Avance es el resultado. Cada mes arranca una nueva y el total de días nunca se borra.

Cambiar de rumbo: si cambia una acción ya cumplida, `otra()` pregunta si es otra; si lo es, arranca sin marcar y la anterior pasa a `s.lg` ("Lo que ya logré", en Avance). Si cambia la meta, `rumbo()` ofrece revisar número y hábitos. Si cambia lo que se mide, los registros viejos no se mezclan con los nuevos. Nada logrado se pierde.

En celular la página no se desplaza: se mueve `#rollo` por dentro y el menú va debajo, sin `position:fixed`, porque en iPhone lo fijo queda corrido al cerrar el teclado. Para subir o bajar, usar `pgS()`, no `window`. Las fotos se cambian solo en Ajustes, Mis fotos (`fts()`): sin botones encima de las imágenes.

Bienvenida en pausa: al entrar, `invita()` dice cuántos pasos faltan y deja seguir; "Hoy no" la calla hasta mañana en ese aparato.

Al escribir en el celular, el botón de seguir o guardar va arriba: abajo lo tapa el teclado.

Poco texto: primero foto, número o figura; lo largo va plegado. Los números corren y las figuras se llenan una a una (`anima()`), y se respeta *reducir movimiento*.

## Datos en el código
`s` estado, guardado en localStorage con la clave `vision27` (`v:4`). `s.T` son los textos de la persona (nombre, meta, `A` áreas y acciones, `W` por qué, `O` obstáculo y respuesta, `H` hábitos y plan B, `G` gestos); `A`, `W`, `O`, `H` y `G` globales son su copia ya escapada para HTML, que refresca `sync()`. `roll()` pone la app en la fecha del celular y cierra las semanas pasadas; Las fotos (`s.ph`) van en IndexedDB (`vision27`, almacén `fotos`). `s.mp` guarda los días de semanas cerradas para el mapa del año. `limpia()` valida las copias que se importan. `BV` son los pasos de la bienvenida.

## Pendiente, en este orden
1. (Hecho) Quitar la simulación: botones Día 1 / 1 semana / 1 mes / 6 meses, "Simular el día siguiente" y los avances de ejemplo. Empezar en cero.
2. (Hecho) Usar la fecha real del celular (hora local) para hoy, semana, mes e historial de la rueda. Cerrar la semana los domingos o lunes y tolerar semanas sin abrir la app.
3. (Hecho) Poder editar desde la app el nombre, la meta, las áreas, las 64 acciones, los hábitos con su plan B, los gestos y el "por qué".
4. (Hecho) Bienvenida guiada: cerrar 2026, rueda inicial, meta central, áreas, acciones, fotos, primera recompensa. Una pregunta por pantalla, y se puede pausar.
5. (Hecho) Copia de seguridad: exportar e importar los datos. Pasar las fotos a IndexedDB, porque localStorage tiene poco espacio.
6. (Hecho) Publicar en un hosting con HTTPS: GitHub Pages. El repositorio es público: nunca subir nombre, metas, fotos ni copias de seguridad.
7. (Hecho) Cuenta con correo y contraseña en Firebase (proyecto `vision2027-623e8`), por REST y sin SDK. Es opcional: sin cuenta, todo sigue solo en el aparato.
8. Después, solo si se pide: recordatorios push.

## Cuenta y sincronización
`usuarios/{uid}/app/estado` guarda todo menos las fotos; `usuarios/{uid}/fotos/{clave-huella}`, cada foto. `base` es la última versión igual a la nube y viaja dentro de `localStorage` (`_b`). `junta()` une lo del aparato con lo de la nube; `SOLO` son los campos que no se sincronizan. Reglas que no se deben romper: una visión vacía nunca se sube, si hay dos visiones se pregunta, y cerrar sesión solo borra el aparato cuando todo está arriba. Reglas de Firestore: cada cuenta solo lee y escribe `usuarios/{su uid}`.

Sin cuenta, los datos personales no salen del aparato. Al cambiar archivos, subir la versión `V` en `sw.js`.
