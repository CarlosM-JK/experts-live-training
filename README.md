# Experts Iberia · Hub

Web interna de los grupos de referentes de Marketing Automation de Jakala, protegida con contraseña.

- **Home** (`index.html`): elige herramienta. Braze, Salesforce y Adobe están activas. Logos oficiales en `assets/logos/`.
- **Braze · Portada** (`braze/index.html`): apartado del grupo Braze Experts Iberia con Chroco, «Fechas que marcar», próximas sesiones en horario ES, las últimas releases y Actualidad Braze.
- **Salesforce · Portada** (`salesforce/index.html`): apartado Salesforce Experts Iberia con Chroco, «Fechas que marcar», las próximas sesiones y lo último de Actualidad; Producto, «Próximamente».
- **Salesforce · Actualidad** (`salesforce/actualidad/index.html`): «Fechas que marcar» (cambios que obligan a actuar y calendario de releases), una selección corta de noticias y «Voces del sector» con los expertos en Salesforce.
- **Salesforce · Sesiones** (`salesforce/sesiones/index.html`): próximos webinars de Salesforce (webs global, Europa y España) en hora de Madrid, por área y producto, marcando los de horario ES.
- **Braze · Actualidad** (`braze/actualidad/index.html`): el mismo diseño, más el seguimiento de la compra por Salesforce.
- **Adobe · Portada** (`adobe/index.html`): apartado Adobe Experts Iberia. Abre con «Fechas que marcar», como las demás; Formación y Producto, «Próximamente».
- **Adobe · Actualidad** (`adobe/actualidad/index.html`): el mismo diseño. «Voces del sector» aparecerá sola cuando haya algún experto de Adobe.
- **Sesiones** (`braze/sesiones/index.html`): calendario de las sesiones en directo de [Braze Learning](https://learning.braze.com/calendar) en hora de Madrid.
- **Releases** (`braze/releases/index.html`): lanzamientos de Braze desde 2026 en una cronología con índice por meses; cada lanzamiento se despliega y muestra sus novedades en pestañas por sección, con la valoración del grupo. La portada muestra los cuatro últimos. Tiene un buscador desplegable (icono de lupa) que busca en todos los lanzamientos a la vez; como las fichas están en inglés, la lista `ALIAS` de `assets/js/buscador.js` traduce los términos habituales en español, francés e italiano.

## Cómo funciona

| Archivo | Qué hace |
|---|---|
| `index.html`, `braze/…/index.html` | Las páginas (diseño y textos en ES/EN/FR/IT). |
| `assets/css/hub.css` | Estilos compartidos por todas las páginas: colores, tipografía, cabecera, pie, botones, filtros. Las reglas de diseño están en `DESIGN.md`. |
| `DESIGN.md` | **Indicaciones de diseño de la web**: colores, tipografía, componentes y microinteracciones. Es la referencia para cualquier página actual o futura. |
| `CLAUDE.md` | Instrucciones que Claude lee al abrir el repositorio; le obligan a seguir `DESIGN.md`. |
| `assets/css/buscador.css`, `assets/js/buscador.js` | El buscador desplegable de Releases y de Actualidad. Es un requisito de `DESIGN.md` para todas esas páginas, también las futuras. |
| `assets/js/actualidad.js` | La página «Actualidad», común a todas las herramientas. |
| `assets/css/radar.css`, `assets/js/radar.js` | Sus piezas: fechas, noticias y seguimiento de la compra de Braze. |
| `assets/css/voces.css`, `assets/js/voces.js` | «Voces del sector». Cada experto sale en el apartado de su herramienta (campo `tool`); si una herramienta no tiene ninguno, no se muestra. |
| `assets/css/motion.css`, `assets/js/motion.js` | Microinteracciones compartidas por todas las páginas. |
| `assets/css/ruta.css`, `assets/js/ruta.js` | «Las próximas dos semanas», en las páginas de Sesiones. |
| `assets/css/portada.css`, `assets/js/portada.js` | Diseño y lógica de las portadas de cada herramienta (Chroco, agenda, releases y actualidad). Sin datos: los datos siguen dentro de cada página, cifrados. |
| `assets/fonts/` | Tipografía Archivo (licencia OFL), alojada aquí en vez de en Google Fonts. |
| `scripts/redirects/` | Redirigen las direcciones antiguas (`/sesiones/`, `/releases/`, `/actualidad/`) a `/braze/…`. |
| `assets/` | Logos de Jakala, logos de las herramientas (`logos/`), las tres poses de Chroco, ilustraciones, estilos, scripts y tipografía. |
| `data/sessions.json` | Sesiones de Braze Learning. Lo actualiza el robot. |
| `data/releases.json` | Release notes de Braze desde 2026. Lo actualiza el robot. |
| `data/actualidad_salesforce.json` | Fechas y noticias de Salesforce. Lo actualiza cada día la misma tarea de Claude que `data/actualidad.json`. |
| `data/actualidad_adobe.json` | Lo mismo para Adobe. |
| `data/voces_fuentes.json` | Expertos que sigue «Voces del sector» (nombre, herramienta y canal RSS). Se edita a mano para añadir o quitar a alguien. |
| `data/voces_candidatas.json` | Artículos recientes de esos expertos. Lo escribe el robot (`scripts/fetch_voces.py`); de ahí elige la tarea diaria de Claude. |
| `data/releases_notas.json` | Valoración del grupo por funcionalidad (casos de uso, si la tenemos, si pedirla, responsable). Se edita a mano. |
| `data/actualidad.json` | Actualidad Braze: `noticias` (categoría, fuente, "por qué nos importa") y `salesforce` (fase, hitos y noticias con estado anunciado / rumoreado / disponible / análisis), en ES/EN/FR/IT. También `fechas`. Lo prepara Claude cada día. |
| `scripts/fetch_images.py` | Cada día busca la imagen oficial de las noticias de Braze, Salesforce y Adobe. Si no hay, la web pone una ilustración de marca. |
| `scripts/fetch_sessions.py` | Descarga las sesiones del calendario público de Braze Learning. |
| `scripts/fetch_sessions_salesforce.py` | Descarga los próximos webinars de Salesforce (global, /eu/ y /es/) a `data/salesforce_sessions.json`. |
| `scripts/transcribe_podcast.py` | Transcribe cada pódcast nuevo con Whisper (`data/podcasts/transcripcion-AAAA-MM-DD.json`); con esa transcripción, `scripts/podcast_chapters.py` pide a NotebookLM los capítulos y los guarda en `data/podcasts.json`. Todo dentro del paso del pódcast del robot. |
| `scripts/fetch_releases.py` | Lee braze.com/docs/releases/history y cada release de 2026 en adelante. |
| `scripts/fetch_goatcounter.py` | Cada día guarda las estadísticas de visitas del día anterior en el repositorio privado `experts-live-stats`. |
| `scripts/build_site.py` | Monta la web, inserta las sesiones dentro de las páginas y les añade el contador de visitas. |
| `scripts/staticrypt_template.html` | Pantalla de contraseña con la imagen de Jakala. También avisa a la analítica cuando se muestra la pantalla o se falla la contraseña. |
| `.github/workflows/update.yml` | El robot: descarga, monta, cifra y publica. |

El robot se ejecuta cada día y cada vez que se sube un cambio a `main`:
1. Descarga las sesiones y las release notes de Braze (si algo falla, publica igualmente con los últimos datos buenos y avisa).
2. Monta la web e inserta los datos dentro de las páginas.
3. Cifra cada página con la contraseña del grupo (StatiCrypt). Sin contraseña, el contenido es ilegible.
4. Publica el resultado en GitHub Pages.

## Contraseña

- Se guarda como secreto del repositorio: **Settings → Secrets and variables → Actions → `STATICRYPT_PASSWORD`**. No es visible para nadie, tampoco en el repositorio público.
- Para cambiarla: edita el secreto y lanza el robot (**Actions → Actualizar y publicar la web → Run workflow**). Quien tuviera marcado "Recordarme" tendrá que volver a introducirla.
- Una sola contraseña para todo el hub; "Recordarme" la guarda 30 días en ese navegador.

## Importante

- **Este repositorio es público.** Las páginas publicadas están cifradas, pero los archivos del repositorio se pueden leer. No subas aquí información interna, de clientes ni contraseñas: eso va en SharePoint.
- El calendario de Braze no tiene una API documentada; si Braze cambia su web, el robot avisará con un error en Actions.
- GitHub desactiva las tareas programadas tras 60 días sin actividad: se reactivan en Actions → Enable workflow.

## Analítica de visitas

La web cuenta las visitas con [GoatCounter](https://www.goatcounter.com), en la cuenta `jakala-experts`. El panel está en <https://jakala-experts.goatcounter.com> (hay que entrar con la cuenta).

- **Sin cookies ni datos personales.** No se guarda quién entra: solo la página, el país y la región (calculados a partir de la IP, que no se almacena), el navegador, el tamaño de pantalla y de dónde llega la visita. No hace falta banner de consentimiento.
- **Qué se registra:**

| En el panel | Qué significa |
|---|---|
| `/experts-live-training/…` | Visita a una página, contada solo después de entrar con la contraseña. |
| `acceso-pantalla` (evento) | Se ha mostrado la pantalla de contraseña. |
| `acceso-fallido` (evento) | Alguien ha escrito una contraseña incorrecta. |
| `entrada-contrasena` (evento) | Primera entrada en una pestaña, escribiendo la contraseña. |
| `entrada-recordada` (evento) | Primera entrada en una pestaña, sin escribirla gracias a "Recordarme". |

- `entrada-contrasena` + `entrada-recordada` ≈ sesiones de uso. `acceso-pantalla` sin entrada después ≈ gente que llegó al enlace y no pasó de la contraseña.
- **Limitaciones:** los bloqueadores de anuncios (Brave, uBlock…) impiden el recuento, así que las cifras son un mínimo. Con la VPN o el proxy de Jakala, muchas visitas aparecen en la ubicación de salida de la red y no donde está la persona. Solo cuenta en `*.github.io`, no en pruebas locales.
- **Histórico diario (privado):** cada mañana el robot pide a la API de GoatCounter las cifras del día anterior (hora de Madrid) y las guarda en el repositorio privado [`CarlosM-JK/experts-live-stats`](https://github.com/CarlosM-JK/experts-live-stats): un archivo por día en `dias/AAAA/AAAA-MM-DD.json` (páginas, eventos de acceso, países y regiones, navegadores, sistemas, pantallas y procedencia) y `resumen-diario.csv` con una línea por día. Si un día falla, lo recupera en la siguiente ejecución. No se guardan aquí, porque este repositorio es público.
- **Secretos que necesita** (Settings → Secrets and variables → Actions): `GOATCOUNTER_TOKEN` (clave de API de GoatCounter, solo *Read statistics* y solo el sitio `jakala-experts`) y `STATS_REPO_TOKEN` (token *fine-grained* de GitHub con *Contents: Read and write* solo en `experts-live-stats`, creado sin caducidad). Si falta alguno, el paso se salta sin romper la publicación. Si se revoca o cambia alguno, basta con actualizar el secreto.
- **Dónde está el código:** el contador de las páginas está en `scripts/build_site.py` (`GOATCOUNTER`, `ANALITICA`) y los eventos de acceso, en `scripts/staticrypt_template.html` (`gcEvento`). Para cambiar de cuenta, cambia la dirección en los dos sitios.

## Actualidad Braze

Las noticias viven en `data/actualidad.json`. Para cambiarlas, sustituye el archivo por la versión nueva (o edítalo con el lápiz en GitHub) y la web se republica sola.

- `noticias`: `date` (AAAA-MM-DD), `cat` (`producto`, `mercado`, `eventos` o `corporativo`), `source` (nombre corto), `url`, `image` (déjalo vacío) y `title` / `why` en `es`, `en`, `fr` e `it`.
- `fechas`: «Fechas que marcar»: `date`, `until` si es un periodo, `mes: true` si la fuente solo da el mes, `tipo` (`accion` obliga a hacer algo; `hito`, `evento` o `release`), `source`, `url`, `title` y `do` (qué hacer).
- `destacada: true` en una sola noticia: la que se muestra en grande.
- `voces`: «Voces del sector», artículos de expertos: `date`, `autor`, `tool` (`salesforce`, `braze` o `adobe`), `source`, `url`, `title` y `why`. Siempre resumen propio con enlace al original, nunca el texto copiado.
- `salesforce.items`: igual, con `status` (`anunciado`, `rumoreado`, `disponible` o `analisis`) y `text` en lugar de `why`.
- `salesforce.hitos`: pasos de la operación con `state` (`done`, `next` o `todo`).
- Imágenes: solo se usan las oficiales de Braze, Salesforce y Adobe, que busca el robot. Nunca subas fotos de medios.

## Destacados de la portada

Por defecto, la portada muestra dos novedades de cada lanzamiento elegidas automáticamente (las primeras en GA de las secciones con más peso, sin SDK ni Partnerships). Para fijarlas a mano, añade en `data/releases_notas.json` dentro de `destacados` la fecha y los ids:

```json
"destacados": { "2026-11-12": ["account-objects", "send-to-destination"] }
```

## Valorar una release

Cada funcionalidad de la página de releases muestra "Pendiente de valorar por el grupo" hasta que se añade su valoración en `data/releases_notas.json`. La clave es la fecha de la release + `#` + el id de la funcionalidad (el id es lo que aparece tras `#` en el enlace "Ver en Braze Docs" de la ficha). Ejemplo:

```json
"items": {
  "2026-11-12#segment-reporting": {
    "casos_uso": "Medir el rendimiento de segmentos clave a lo largo del tiempo para clientes retail.",
    "en_instancia": "por_confirmar",
    "pedir": "si",
    "responsable": "Nombre",
    "comentario": "Revisar con el equipo de producto."
  }
}
```

## Pódcast de cada release (NotebookLM)

Cuando sale una release nueva (desde la del 12/11/2026), el robot diario:

1. Monta la ficha en `data/podcasts/ficha-AAAA-MM-DD.md` con las novedades y las valoraciones del grupo.
2. Con **notebooklm-py** (librería no oficial) crea un cuaderno en la cuenta de Google dedicada, sube la ficha y la página oficial de la release y genera el resumen de audio con las instrucciones de `scripts/podcast_instrucciones.txt`.
3. Guarda el audio en `assets/podcasts/` y lo apunta en `data/podcasts.json`. En la página de releases aparece un reproductor.

- Necesita el secreto `NOTEBOOKLM_MASTER_TOKEN_JSON` (sesión de la cuenta dedicada). Sin él, el paso se salta.
- Si falla (la librería no es oficial y puede romperse), la web se publica igual y se reintenta al día siguiente. Como plan B, la ficha se puede subir a mano a NotebookLM.
- Para cambiar el enfoque del audio, edita `scripts/podcast_instrucciones.txt`.
- Los audios no quedan protegidos por la contraseña de la web: quien tenga el enlace directo puede escucharlos.
