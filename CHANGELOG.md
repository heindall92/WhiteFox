# Cambios

## 2.7.1 · diciembre de 2026

- Con una letra del sistema más ancha que la habitual (DejaVu en muchos Linux, Verdana) se cortaban las pestañas de resultados y algún botón, y «Más» se salía de la barra del móvil. Ahora las pestañas se aprietan antes de cortarse, los botones parten línea y la barra reparte el ancho según cada etiqueta.
- En el móvil, «Siguiente paso» quedaba medio tapado por la barra inferior.
- Al cambiar de pantalla, el contenido se pintaba un instante encima de la barra inferior.
- Cinco reglas de letra no eran CSS válido y el navegador las ignoraba: las etiquetas de la barra del móvil salían más grandes de lo previsto.
- `pruebas/v27.js` pasa de 220 a 233 comprobaciones: repite los anchos extremos con una letra ancha.

## 2.7.0 · diciembre de 2026

### Corregido

- **Seguridad: una copia de seguridad manipulada podía ejecutar código** al restaurarla (la frecuencia de la programación se pintaba sin escapar y la copia se aceptaba tal cual). Ahora todo lo que entra, también lo ya guardado en el navegador, se reconstruye campo a campo.
- **KEV y EPSS no cuadraban con las fuentes.** Contrastados con CISA KEV 2026.12.22 y con FIRST. OpenSSH (179072) figuraba «sin exploit» cuando hay pruebas de concepto públicas; los textos del laboratorio hablan ahora de «sin explotación conocida». Redis sin contraseña ya no lleva EPSS, porque no tiene CVE. El detalle muestra la fecha de alta en KEV y la de consulta.
- Los borrados eran definitivos. Mover a la papelera, vaciarla, y borrar reglas, políticas o ejecuciones se puede **deshacer** durante 10 segundos; vaciar la papelera pide además confirmación.
- **Teclado:** las filas no se podían abrir sin ratón, el foco se perdía cada vez que la pantalla se repintaba y se escapaba por detrás de las ventanas.
- En inglés y en español, la pestaña Historial quedaba cortada a 1440 px. El panel de Entrenamiento tapaba la barra superior en pantallas anchas.
- La hoja «Más» del móvil no tenía la animación ni el asa que estaban escritas: dos saltos de línea literales anulaban ese CSS.
- El tema guardado se aplica antes de pintar: se acabó el parpadeo.
- La zona horaria del editor era fija (Europe/Madrid); ahora es la tuya.
- Una celda de CSV que empieza por `=`, `+`, `-` o `@` ya no se abre como fórmula.

### Nuevo

- **Importar `.nessus`** (v2, hasta 40 MB) y el `.db` cifrado de WhiteFox, con zona de soltar y vista previa. Usa los datos del archivo: VPR, EPSS, KEV, CVE, salidas y credenciales. Es de solo lectura y no cuenta para la licencia ni para los ejercicios.
- **La programación lanza de verdad** mientras la aplicación está abierta, y al abrirla recupera la última ejecución perdida. El editor enseña las tres próximas.
- **Mi plan:** calendario con ejercicios, tareas, escaneos programados y reglas que caducan; reparto automático por días y exportación `.ics`.
- **Buscador** (Ctrl K o ⌘ K) de escaneos, equipos, hallazgos, ejercicios, manual, glosario y ajustes. Solo enseña lo que tú ya has escaneado.
- **Avisos:** escaneos terminados, programados que salen o fallan, reglas que caducan e insignias.
- **Restaurar una copia** enseña antes qué cambia, y se puede deshacer.
- **Siete colores de acento**, con contraste AA en claro y en oscuro.
- **Móvil:** tablas como tarjetas, selector de orden, acciones secundarias en «⋯» y botones de 44 px.
- Respeta «reducir transparencia» y «aumentar contraste».
- El `.nessus` exportado incluye sinopsis, descripción, solución, vectores, EPSS, KEV, fechas y referencias.

### Pruebas

- `pruebas/v27.js`, con 220 comprobaciones. La CI corre las tres suites en paralelo y fija Ubuntu 24.04.

## 2.6.2 · noviembre de 2026

- Primera visita en orden: en la portada se abre primero «Antes de empezar: ¿quién eres?» y, al guardar los datos o pulsar «Ahora no» (o cerrar la ventana), se abre la bienvenida. Antes la bienvenida no salía sola después de los datos. Solo ocurre la primera vez: al recargar no se repite ninguna de las dos.

## 2.6.1 · noviembre de 2026

- **El perfil ya no viene con los datos del autor.** Hasta ahora, quien abría WhiteFox por primera vez (por ejemplo, la web publicada en una ventana privada) aparecía como «Yoandy Ramírez Delgado». Ahora:
  - el perfil empieza vacío y la primera vez se abre «Antes de empezar: ¿quién eres?», con el nombre y, si quieres, el puesto o el objetivo. Se guarda con Enter o con «Guardar y empezar», y el usuario se deduce del nombre;
  - «Ahora no» deja un perfil de invitado, con un icono genérico, y no vuelve a preguntar. Todo se puede cambiar después en Mi cuenta;
  - las tarjetas de logros piden el nombre antes de generarse;
  - si un navegador ya tenía guardado el perfil por defecto antiguo sin cambios, se vacía al abrir la aplicación y se piden los datos.
- Mi cuenta muestra textos de ayuda en los campos vacíos.

## 2.6.0 · noviembre de 2026

- **Acerca de WhiteFox**, como en Rosetta y Blue-Jr, desde la ayuda (?), desde Configuración ▸ Laboratorio y desde «Más» en el móvil:
  - autor: nombre, perfil, GitHub, LinkedIn, portafolio, Hack The Box y correo;
  - sobre WhiteFox: versión, qué es, privacidad y enlaces a la versión publicada, el código y los cambios;
  - aviso de independencia de Tenable;
  - licencia y crédito de Lucide;
  - las otras 7 herramientas del autor (Blue-Jr, Rosetta, Atlas GRC, CTEM-Nexus, ARGOS, KAIROS y Astrolabio), con su web publicada y su código (comprobadas una a una);
  - «¿Sigues con dudas?»: abrir una incidencia o escribir al autor.
- **Diagramas en el README**: el bucle de un ejercicio, sus estados, qué pasa al lanzar un escaneo, el mapa de contenidos y la arquitectura.
- El texto para compartir una tarjeta incluye el enlace a la versión publicada.
- La versión de la aplicación se comprueba en el e2e contra `pruebas/package.json`, para que no se desajusten.

## 2.5.1 · noviembre de 2026

- **Tarjetas rediseñadas con el estilo del zorro polar**: blancas y limpias, sin cuadrícula, con la huella de WhiteFox, verde para lo conseguido y texto alineado a la izquierda (guía de diseño de Apple).
  - Tarjeta de logros: las 7 insignias en una fila uniforme, con margen para que ninguna se corte, y «Lo que sé hacer» con marcas de verificación verdes.
  - Tarjeta por insignia: la insignia a la izquierda y, a la derecha, el nombre, el módulo, lo que sabes hacer y la fecha.
  - El texto de las tarjetas pasa por el traductor: ya no sale «scan» ni «Policies».
- **Compartir**:
  - en WhatsApp, LinkedIn, X, Telegram y correo, con el texto ya escrito;
  - «Copiar texto»;
  - en el móvil, «Compartir con la imagen», que la envía directamente con el menú del sistema.

  Las redes no aceptan una imagen desde un enlace: al pulsar una, se descarga la imagen y se abre la red en una pestaña nueva para adjuntarla. La aplicación no hace ninguna petición por su cuenta.
- **«Guardar cambios» borraba la foto de perfil.** El perfil se guardaba de nuevo sin ella; ahora se conserva.
- El avatar de Mi cuenta pasa de 48 a 88 px.
- La rejilla de insignias es de 4 + 3, centrada (2 columnas en el móvil), y las conseguidas llevan el nombre y el recuento en verde.
- Los enlaces con aspecto de botón («Descargar PNG», compartir) ya no salen subrayados.

## 2.5.0 · noviembre de 2026

- **Insignias por módulo.** Al terminar un módulo (práctica y quiz de todos sus ejercicios) se consigue su insignia. Hay siete: Explorador de red, Analista de hallazgos, Escaneo autenticado, Especialista en plantillas, Gestor del riesgo, Configurador experto y Risk Manager en práctica. Son hexagonales, con el color y el icono de cada módulo. Salen en Mi cuenta y en el panel de Entrenamiento, junto a «Lo que ya sabes»; las pendientes se ven en gris con su progreso.
- **Foto de perfil** en Mi cuenta. Se recorta en cuadrado, se guarda como JPEG ligero solo en este navegador y aparece en el avatar, las insignias y la tarjeta. Se rechaza lo que no sea una imagen, y una «foto» manipulada en una copia de seguridad no se usa.
- **Tarjeta de logros descargable**, para LinkedIn o el portfolio:
  - una tarjeta general de 1200 × 1200 con tu foto, nombre, puesto, ejercicios hechos, las 7 insignias y «Lo que sé hacer»;
  - una tarjeta por insignia de 1080 × 1080, con la fecha en que la conseguiste.
  
  Se dibujan en el navegador (SVG y canvas), sin conexión, en el idioma de la interfaz y con el aviso de que no hay afiliación con Tenable. Hay vista previa antes de descargar.

## 2.4.0 · noviembre de 2026

- **Copiar un escaneo**, como «More ▸ Copy to» de Nessus. Hay un botón «Copiar» en la pantalla del escaneo, junto a «Configurar», y en cada fila de Mis escaneos. La copia se llama «Copia de …» y hereda plantilla, objetivos, credenciales y ajustes, pero no los resultados. Se abre en el editor para cambiar lo que haga falta. Sirve para los ejercicios que repiten el mismo escaneo con otra configuración.
- En el ejercicio de escaneo con credenciales, «Dónde se hace» ofrece «Copiar «tu escaneo de los equipos vivos»»: así comparas el mismo escaneo con y sin credenciales.
- Con un filtro activo, el botón «Clear Filters» salía en inglés con la interfaz en español; ahora dice «Quitar filtros».
- Imágenes del manual regeneradas: muestran «Desagrupar» junto a «Filtro» y el botón «Copiar».
- Accesibilidad del editor de escaneos y políticas. Las etiquetas de los campos (Descripción, Carpeta, Subir objetivos…) no estaban asociadas a su control, y un lector de pantalla no decía qué campo era. Ahora cada etiqueta apunta a su campo. Los títulos del menú del editor pasan de h6 a h2, para no saltar niveles. axe sin infracciones en el editor, que antes no se comprobaba.

## 2.3.4 · noviembre de 2026

- La práctica del ejercicio 7 nunca se marcaba en español. El filtro «Exploit disponible · es igual a · sí» devolvía siempre una lista vacía: la opción no tenía valor propio y, al traducir «true» por «sí», el navegador tomaba «sí» como valor. Pasaba lo mismo con las familias de plugins («Servidores web» frente a «Web Servers»). Ahora cada opción lleva su valor fijo y la traducción solo cambia el texto.
- La condición del ejercicio 7 decía «Cumplir: All»; ahora, «Cumplir: Todas».

## 2.3.3 · noviembre de 2026

- Algunas prácticas no se marcaban aunque se hubieran hecho:
  - Ejercicio 1: «haber leído la bienvenida» solo contaba si se cerraba con sus botones de abajo; con la X, Esc o pulsando fuera, no. Ahora cuenta al abrirla.
  - Ejercicio 4: exigía además haber chocado antes con el aviso de licencia escaneando toda la /24. Ahora lo que cuenta es lo que enseña: un Basic Network Scan completado solo contra los equipos vivos. El aviso queda como paso opcional.
  - Ejercicio 8: ordenar por VPR solo contaba si antes se había pulsado «Desagrupar». Ahora también cuenta si se desagrupa después, con la tabla ya ordenada por VPR. Si se ordena con los grupos puestos, un aviso explica qué falta.
- Los 15 ejercicios cuya práctica tiene varias condiciones (1, 4, 7, 8, 11, 13 a 17, 22, 26 y 28 a 30) muestran la lista de lo que piden, con ✓ en lo que ya está hecho. Así se ve qué falta, en lugar de un «pendiente» sin más.
- Botón «Comprobar ahora» en cada práctica pendiente.
- Cada ejercicio dice **dónde se hace**: en qué escaneo, contra qué equipos y en qué pantalla. Antes un objetivo como «En Vulnerabilities pulsa Desagrupar» no aclaraba de qué escaneo, y con uno de un solo equipo (por ejemplo, solo 192.168.56.20) no hay nada que comparar. El recuadro mira dónde estás y lo dice:
  - «Estás en el sitio correcto», o
  - «El escaneo «192.168.56.20» no sirve para este ejercicio: hace falta un escaneo de los equipos vivos», con un botón «Llévame allí» que abre el escaneo que sirve, o «Ir al ejercicio 4» si aún no lo tienes.
  - En los ejercicios que crean un escaneo, «Crear el escaneo» abre el editor con la plantilla y los objetivos ya puestos.
- «Desagrupar» estaba en la esquina derecha de la tabla, justo debajo del panel de Entrenamiento: con los dos abiertos no se veía. Ahora está junto a «Filtro». Además, en pantallas de 1360 px o más, el panel abierto empuja el contenido en vez de taparlo.
- El botón «Agrupar / Desagrupar» parecía no hacer nada en español. En español, la tabla de vulnerabilidades agrupada no formaba los grupos SSL, SSH y Microsoft Windows (20 filas agrupada frente a 21 sin agrupar): la agrupación miraba el nombre del plugin, y en español ya está traducido. Ahora agrupa por el nombre original y la tabla tiene las mismas filas en los dos idiomas.

## 2.3.2 · noviembre de 2026

- El botón «Continuar» se quedaba en el ejercicio 1. La regla de la 2.3.1 seguía el último ejercicio abierto: al pulsar «Continuar con el ejercicio 1» ese pasaba a ser el último abierto, y vuelta a empezar. Además, el recuadro «Siguiente paso» usaba otra regla. Ahora la regla es una sola, en la portada, el panel y «Siguiente paso»: tu sitio es el último ejercicio cuyo quiz has respondido. Si está a medias, sigues en él; si está completo, pasas al siguiente sin terminar. Las prácticas que el simulador marca solas no te cambian de sitio.
- La línea de progreso de la portada dice «2 de 32 completados» en vez de «2 de 32 ejercicios», para no confundirlo con el ejercicio en el que vas.
- El botón azul de la portada, con el ratón encima, no llegaba al contraste mínimo (4,04:1); ahora tiene 5,9:1.

## 2.3.1 · noviembre de 2026

- El progreso parecía perderse. Se guardaba, pero un ejercicio solo cuenta como completado con la práctica y el quiz, y los que tenían una sola de las dos partes no se marcaban. Además, la portada y el panel volvían siempre al ejercicio 1. Ahora:
  - cada ejercicio a medias se marca «en curso», con «Quiz hecho · falta la práctica» o «Práctica hecha · falta el quiz»;
  - el panel resume «N completados · M en curso» y tiene un botón «Continuar» con el ejercicio en el que ibas;
  - el botón de la portada avanza con los ejercicios: te lleva al último que abriste si no está terminado o, si no, al siguiente después del último completado. La línea de progreso dice «siguiente: ejercicio N».
- Copia de seguridad en Configuración ▸ Simulador: descarga el progreso en un `.json` y restáuralo en otro navegador o en otra copia de `index.html`. Los navegadores guardan los datos por ubicación del archivo, así que una copia nueva en otra carpeta empieza vacía. Un archivo que no es una copia se rechaza sin tocar nada.
- Si el navegador no deja guardar (modo privado o sin espacio), se avisa en vez de fallar en silencio.

## 2.3.0 · noviembre de 2026

- En español, todo en español. La parte imitada de Nessus también: menús, botones, pestañas, tablas, plantillas, severidades, Configuración, ventanas y avisos. Los 74 plugins tienen nombre, sinopsis, descripción, solución y acción de remediación en español, y la salida del escáner se traduce línea a línea. En inglés se ve el texto original.
- El contenido didáctico usa los mismos nombres que los botones («pulsa Guardar y lanzar», «la pestaña Equipos»). En la prosa, «scan» pasa a «escaneo» y «host» a «equipo».
- La prueba de idioma vigila los dos sentidos: falla si queda español con la interfaz en inglés o inglés con la interfaz en español. Los únicos textos iguales en los dos idiomas son nombres propios (equipos, sistemas operativos, productos), revisados en `pruebas/idioma-iguales.json`.
- Ajustes al estilo de Apple: control segmentado con el texto centrado y una pastilla que se desliza a la opción elegida, e interruptor para el modo oscuro.
- Perfil editable en Configuración ▸ Mi cuenta: nombre, usuario, correo y puesto, con validación. El avatar y el usuario de la barra superior salen de ahí, y al pulsarlos se abre Mi cuenta.
- Recorridos guiados: «Atrás» funcionaba mal. Volvía al paso anterior, pero si ese paso ya estaba hecho el recorrido avanzaba solo otra vez. Ahora se queda en el paso y muestra «Siguiente».
- Las tarjetas de Recorridos guiados alinean sus botones abajo.
- Más separación entre «Entrenamiento» y el selector de idioma.
- Fechas en español («Hoy a las 13:46», «14 de noviembre a las 16:53»).

## 2.2.1 · noviembre de 2026

- Licencia: «Todos los derechos reservados» a nombre de Yoandy Ramírez Delgado, en `LICENSE` (en español y en inglés). Sin licencia abierta.
- `THIRD-PARTY-NOTICES.md` recoge las licencias de terceros. El aviso ISC completo de Lucide va también dentro de `index.html`, como exige su licencia.
- `index.html` lleva el aviso de copyright y las etiquetas `author` y `copyright`.
- `pruebas/package.json` pasa a `UNLICENSED` y corrige el campo `version`, que estaba vacío.

## 2.2.0 · noviembre de 2026

- Inglés completo. El selector ES · EN está en la barra superior, en Ajustes y en «Más» (móvil). El cambio es inmediato y se guarda; la primera vez sigue el idioma del navegador. Están traducidos los 32 ejercicios, los 12 capítulos del manual, los 6 recorridos, el glosario, la entrevista, la guía, las 14 notas del instructor, los avisos y el informe descargado. Las capturas del manual siguen en español; su texto alternativo sale en inglés.
- Prueba nueva `npm run idioma`: recorre unas 700 pantallas en los dos idiomas y falla si con la interfaz en inglés queda un texto en español. Detecta marcadores del español y textos que salen idénticos en ES y EN sin ser datos de Nessus.
- Móvil: barra de pestañas abajo (Scans, Aprender, Práctica, Settings, Más). «Más» es una hoja que se cierra deslizando hacia abajo, con Policies, Plugin Rules, Trash, recorridos, glosario, idioma y tema.
- Tableta: con la barra lateral plegada, al pasar el ratón o el foco por un icono aparece su nombre.
- Manual: los pasos se partían en una columna de 28 px y se leían palabra a palabra. Ahora cada paso es una tarjeta junto a la imagen, y «Errores típicos» y «Qué le dirías a dirección» van lado a lado.
- Portada: el texto se separa del borde izquierdo y queda en una columna más estrecha.
- Estados vacíos con icono, explicación y acción (Plugin Rules, Policies, carpetas, scan sin lanzar, notas, remediaciones, VPR, filtros sin resultados). Si una vista falla, se explica y hay un botón para volver a My Scans.
- Pulido según la skill unslop de @heydamir: etiquetas en tipo frase en vez de mayúsculas espaciadas, logo de un solo color, títulos a peso 600, tarjetas de cifras sin iconos de relleno y ninguna exclamación en la interfaz.
- Tokens de tipografía (base 14, ratio 1,2) y de espaciado (múltiplos de 4).
- Se corrige: el editor se salía de su tarjeta a 820 px, y el aviso y el recuadro «Siguiente paso» se pisaban en tableta. En móvil el aviso legal ocupa una línea.
- Diseño: `docs/designs/2.2-idioma-y-diseno.md`.

## 2.1.0 · noviembre de 2026

- **El laboratorio se llama WhiteFox.** Logo con el icono paw-print de Lucide (no hay zorro en Lucide) y portada con el título «WhiteFox · Aprende a escanear, priorizar y decidir».
- **Manual** en la barra lateral (Aprender ▸ Manual, o la tecla `?`): 12 capítulos con una imagen numerada de la pantalla real, los pasos, los errores típicos y «Qué le dirías a dirección». Las imágenes se generan desde la propia aplicación (`npm run manual`) y se amplían con un clic.
- **Recorridos guiados** (Aprender ▸ Recorridos guiados): 6 recorridos que señalan el botón real y avanzan cuando haces la acción. Botón «Muéstrame dónde» en los ejercicios y «Recorrido de 60 s» en la bienvenida.
- **8 ejercicios nuevos** (32 en 7 módulos): puertos no estándar, Audit Trail, credenciales que fallan, Accuracy, pruebas web, familias de plugins, ordenar la cola de remediación (pregunta de arrastrar) y un caso final de una semana.
- **Ruta**: tiempo estimado por módulo, módulo técnico opcional para el perfil de riesgo, «Lo que ya sabes» al cerrar un módulo y pistas que se abren solas tras dos fallos.
- **Fluidez**: transición entre vistas (View Transitions), entrada coreografiada, esqueletos mientras un scan está en marcha, avisos apilados y píldora en la barra lateral. Con «reducir movimiento», solo fundidos.
- **Portada** sin el interruptor de tema (ya está en la barra superior) y con el zorro entero también en el móvil y la tableta.
- **README** con un banner como el de Blue-Jr (pata de cristal y ondas; logo con el icono paw-print de Lucide).
- **Barra superior** con dos menús nuevos: **«?»** (manual, recorridos, la consola en 60 segundos, glosario, cómo funciona y atajos de teclado) y **Ajustes** (tema, velocidad de simulación, licencia del laboratorio, bienvenida, más ajustes y restablecer). `Esc` cierra el menú y devuelve el foco a su botón. En el móvil el botón de tema se queda dentro de Ajustes.
- **Portada** con un zorro ártico sobre la nieve (WebP de 35 KB incrustado; la anterior pesaba unos 84 KB). El encuadre deja cielo sobre las orejas y la roca entera desde 1100 px.
- **Rendimiento**: durante un scan la vista ya no se redibuja 4 veces por segundo, solo cuando aparece un host.
- Se corrige: las pestañas de resultados se partían en varias líneas y el icono de ayuda de la licencia se salía de su sitio.
- Diseño revisado con el método Elephant-Goldfish: `docs/designs/2.1-pedagogia.md`.

## 2.0.0 · noviembre de 2026

- Simula Nessus Essentials Plus (20 IPs, informes HTML y PDF) y permite cambiar a Essentials (5 IPs, solo CSV y `.nessus`). La licencia cuenta hosts distintos.
- Las 11 plantillas de la 10.x. Nuevas: Ping-Only Discovery, Credential Validation, Advanced Dynamic Scan, Malware Scan, Active Directory Starter, Find AI y Remote Monitoring and Management. Las de pago aparecen bloqueadas con la versión que las incluye.
- Hallazgos nuevos de Active Directory, malware, IA y acceso remoto (IDs 900000+, inventados).
- Pestaña VPR Top Threats y barra de severidades en History.
- «Simular parche» en Remediations para practicar remediar y verificar.
- Bienvenida, recuadro «Siguiente paso», ayuda contextual, glosario, preguntas de entrevista y 24 ejercicios en 5 módulos.
- Nessus DB cifrado (AES-256-GCM) y PDF con el diálogo de impresión.
- Iconos de Lucide, movimiento con los criterios de Emil Kowalski y vista móvil.
- Se corrigen contrastes, pestañas y barra lateral plegada (axe).
- Prueba e2e con 55 comprobaciones y CI en GitHub Actions.

## 1.0.0 · noviembre de 2026

- Primera versión: 5 plantillas, red de 9 equipos, 15 ejercicios, Plugin Rules, informes HTML y CSV y exportación `.nessus`.
