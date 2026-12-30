# Experts Iberia · Sistema de diseño

Guía corta para que cualquier página nueva del hub (o cualquier cambio que pidas a Claude) salga coherente con el resto. Los estilos compartidos viven en `assets/css/hub.css`; cada página solo añade lo que es suyo.

## Idea

**Lo que viene, primero.** El hub sirve para saber qué sesión hay, qué ha salido y qué se mueve alrededor de cada herramienta. Cada página abre con información real (la próxima sesión, el último lanzamiento, la última noticia), no con decoración.

Una sola audacia por página: en las portadas es **«Fechas que marcar»**, y en las páginas de Sesiones, la **ruta de las próximas dos semanas**: líneas con nodos hexagonales que colocan cada fecha o sesión en su sitio, como un recorrido de marketing automation. El resto de la página es tranquilo y ordenado.

## Color

Solo colores de Jakala. Las variables están en `:root` de `hub.css`.

| Variable | Hex | Uso |
|---|---|---|
| `--navy` | `#040066` | Titulares, campos de color, botón principal, pie |
| `--signal` | `#1941fa` | Enlaces, foco, elementos interactivos, nodos activos |
| `--red` | `#f00a0a` | Solo «ahora / nuevo / hoy». Solo sobre blanco. Nunca de fondo grande |
| `--paper` | `#ffffff` | Fondo |
| `--mist` | `#eef1fb` | Superficies secundarias y cabeceras de página |
| `--sky` | `#8caaff` | Acentos sobre fondo navy |
| `--text` / `--text-2` / `--text-3` | `#1a1840` / `#4a4a63` / `#6b6b80` | Texto, texto secundario, metadatos |

Colores de áreas de formación (`--a-*`): solo como color de datos (chips, filetes de la izquierda), nunca decorativos.

## Tipografía

Una sola familia, **Archivo** variable (peso 100–900 y anchura 62–125 %), alojada en `assets/fonts/` (sin Google Fonts: carga más rápida y sin enviar la IP de nadie a terceros).

- **Titulares**: anchura expandida (`--wide`, 112 %), peso 800, interletraje ajustado.
- **Cifras** (días, horas, recuentos): condensada (`--narrow`, 72 %), peso 700, cifras tabulares (`.num`).
- **Texto**: anchura normal, 16 px / 1,6, líneas de 75 caracteres como máximo.
- Escala: 13 · 14 · 16 · 19 · 24 · 32 · 44 · display (48–96).

## Reglas

- Etiquetas en minúscula de frase. Nada de mayúsculas con espaciado ni rótulos encima de cada título.
- Sin «→» pegado a botones y enlaces; el texto dice lo que hace («Ver todas las sesiones»).
- Numeración (01, 02…) solo si el contenido es de verdad una secuencia.
- El hexágono es un **nodo**: marca puntos en rutas y cronologías. La malla hexagonal aparece una vez, en la cabecera de las portadas.
- Esquinas: superficies rectas; solo chips, interruptores y botones de idioma son redondeados.
- Movimiento: siempre como respuesta a una acción, según el apartado «Microinteracciones». Al cargar solo se dibuja la ruta (Sesiones), cuentan las cifras (páginas interiores) y entra la página según la dirección. Nada de tarjetas que suben al pasar el ratón. Siempre se respeta `prefers-reduced-motion`.
- Nada que rote solo: los carruseles automáticos se sustituyen por listas que se ven enteras.

## Microinteracciones

Son una norma del hub: se aplican a todo lo que ya existe y a todo lo nuevo. El código está en `assets/css/motion.css` y `assets/js/motion.js`; **las páginas lo usan, no lo copian**. Si una página necesita un movimiento nuevo, se añade ahí para que lo tengan todas.

| Microinteracción | Qué hace | Cómo se usa | Dónde está |
|---|---|---|---|
| Pulsación (*button press*) | El botón se encoge unos píxeles y vuelve con rebote | Automática en `button` y `.btn` | Toda la web |
| Indicador deslizante (*tab indicator*) | El resaltado viaja a la opción elegida | `data-ind="pill"`, `"line"` o `"row"` en el contenedor; la opción activa lleva `aria-pressed`, `aria-selected` o `aria-current` | Idioma, pestañas, Lista/Mes, filtros de una sola opción, titulares |
| Cifras que cuentan (*number counter*) | La cifra va de su valor anterior al nuevo | `Motion.stats` y `Motion.count` | Cabeceras, resultados de filtros y buscador |
| Tarjeta que crece (*expanding cards*) | Se abre desde su sitio, sin mover su cabecera | `.fold > .fold-in` y la clase `open` | Lanzamientos de Releases, «Voces del sector» |
| Luz bajo el ratón (*mouse spotlight*) | Ilumina el punto exacto del cursor | Selectores en `motion.css` y `SPOT` en `motion.js` | Malla de las portadas, herramientas, filas de sesiones y releases |
| Icono que se transforma (*icon morphing*) | Un trazo se convierte en otro | `Motion.morph`; los dos trazos necesitan los mismos comandos y el mismo número de puntos | Lupa y cruz del buscador, flecha de Releases |
| Botón que se expande (*expanding buttons*) | El texto aparece solo cuando hace falta | `.btn.peek`, siempre con `aria-label`; en táctil el texto se ve siempre | «Ver sesión», buscador de Releases y Actualidad |
| Dirección (*slide direction*) | Avanzar entra por la derecha; volver, por la izquierda | `Motion.slide(el, dir)` | Pestañas, meses, Lista/Mes, noticias y cambio de página |
| Reordenación visible (*animated sorting*) | Cada fila viaja a su nuevo sitio | `Motion.flip`, con un `data-k` único en cada elemento | Filtros de sesiones y noticias, buscador de Releases y Actualidad |
| Arrastrar y soltar (*drag and drop*) | Los demás elementos se apartan mientras se arrastra, no al soltar | Recolocar con `Motion.flip` en cada cambio de hueco; ofrecer también botones o teclado | Todavía no hay nada que ordenar |
| Deshacer (*animated undo*) | Lo borrado se ve salir y, al deshacer, vuelve al mismo sitio | `Motion.flip` al borrar y al restaurar, con un aviso «Deshacer» | Todavía no hay nada que borrar |
| Interrumpible (*interruptible*) | Si se cambia de idea a mitad, responde al momento | Transiciones CSS o funciones de `Motion`: parten de lo que se ve en ese instante. Nunca bloquear clics ni esperar a que termine una animación | Todas |

Normas comunes:

- **Moderación:** entre 90 y 350 ms (hasta 800 ms en las cifras de cabecera). Un solo rebote, y solo en los botones.
- **No crear funciones para lucir un efecto.** Drag and drop y Deshacer se aplican cuando haya algo que ordenar o borrar.
- **Accesibilidad:** con «reducir movimiento» todo cambia al instante. Nada depende solo del ratón: teclado y táctil llegan a lo mismo. Los lectores de pantalla reciben el valor final de las cifras, no la cuenta.
- **No redibujar de más:** al pulsar se cambia el atributo del botón y se actualiza solo la parte afectada. Si se rehace con `innerHTML` el control pulsado, se pierden el foco y la animación.

## Chroco

La mascota del grupo. Va siempre sobre fondo claro, en la cabecera de las portadas de cada herramienta, con sus cuatro estados (normal, dudando, idea, contento) y el saludo al pasar el ratón. No se recolorea ni se deforma. Las imágenes actuales miden unos 200 px: si se rehacen, conviene exportarlas al doble (≈ 520 px de alto) para que se vean nítidas en pantallas retina.

## Componentes compartidos (`hub.css`)

`hub-top` (cabecera con marca, navegación y idioma) · `hub-foot` (pie) · `wrap` (contenedor) · `btn` · `chip` · `pill` (GA, beta, early access) · `page-head` y `stat` (cabecera de páginas interiores) · `empty` · controles de filtro (`search`, `switch`, `select`, `seg`) · utilidades `num`, `hex`, `sr-only` · `voz` (artículo de un experto, en `voces.css`) · `dates` (fechas con nodos; las que obligan a actuar llevan el hexágono blanco y la etiqueta «Actuar») y `pick` (noticia corta con estado de disponibilidad), en `radar.css` · `track` (seguimiento por pasos, hoy la compra de Braze), en `radar.css`.

**Portada de cada herramienta:** después de la cabecera con Chroco va siempre «Fechas que marcar», y solo ahí: no se repite en Actualidad. Le siguen los resúmenes de Formación, Producto y Actualidad que ya existan. Cada resumen lleva a su página con el botón principal (`btn`), igual en todas las herramientas; nunca con un enlace subrayado.

**Página de Sesiones:** después de la cabecera va la ruta de las próximas dos semanas (`assets/css/ruta.css` y `assets/js/ruta.js`), solo con las sesiones en horario ES.

**Página «Actualidad»:** es la misma en todas las herramientas y en este orden: «Lo que importa ahora», seguimiento (solo si hay algo que seguir, como la compra de Braze) y «Voces del sector». La monta `assets/js/actualidad.js`; un cambio ahí llega a todas. Los títulos de estos apartados van solos, sin frase explicativa al lado, y un apartado sin contenido no se muestra.

### Requisito: buscador en Releases y Actualidad

**Toda página de Releases (o Producto) y de Actualidad, de cualquier herramienta actual o futura, lleva el buscador desplegable.** No hace falta que nadie lo pida: una de estas páginas sin buscador está incompleta.

- **Dónde:** en la cabecera, debajo del texto de introducción, y siempre cerrado al entrar. Es una lupa que se abre en un campo y se convierte en cruz.
- **Código:** `assets/js/buscador.js` y `assets/css/buscador.css`. Se monta con `Buscador.mount` y se filtra con `Buscador.consulta`; no se copia ni se hace otro.
- **Qué busca:** todo el contenido de la página, también lo que está plegado. Cada palabra cuenta desde su inicio y sin importar tildes ni mayúsculas. Si el contenido solo está en inglés, la lista `ALIAS` traduce los términos habituales.
- **Qué enseña:** el número de resultados, las coincidencias marcadas y solo los apartados con resultados. Si no hay ninguno, un mensaje que lo dice.
- **Cómo se cierra:** con la cruz, con Esc o al salir con el campo vacío; la página vuelve a su estado normal.
- **Textos** (etiqueta, ejemplo, resultados y sin resultados) en ES, EN, FR e IT.

Logos de herramientas: los oficiales, sin fondo ni placa. Salesforce usa el logo general (`salesforce-general.png`), nunca el de Marketing Cloud, porque el apartado cubre toda la plataforma.

## Al crear una página nueva

1. Enlaza `assets/css/hub.css` y `assets/css/motion.css`, carga `assets/js/motion.js` antes del script de la página y copia la cabecera y el pie de una página hermana.
2. Usa las variables; si necesitas un color o tamaño nuevo, añádelo aquí y en `hub.css`, no en la página.
3. Repasa la tabla de microinteracciones y aplica las que correspondan. Pruébala en escritorio, en móvil y con «reducir movimiento».
4. Si es de Releases o de Actualidad, comprueba que lleva el buscador (ver el requisito de arriba).
5. Añade la página a `PAGES` en `scripts/build_site.py` y a la comprobación del workflow.
