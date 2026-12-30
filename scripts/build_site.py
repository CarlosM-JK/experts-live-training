"""Monta la web en la carpeta _site antes de cifrarla.

- Copia las páginas (home del hub, apartado braze/ (sesiones, releases y actualidad) apartado salesforce/ (portada, sesiones y actualidad) y apartado adobe/ (portada y actualidad)) y la carpeta assets/.
- Inserta los datos (sesiones, releases, valoraciones del grupo y observatorio) dentro de
  cada página que los usa, para que queden cifrados junto con la página y no se publiquen sueltos.
- Añade a cada estilo y script propio su versión (?v=…, según su contenido): así el navegador nunca mezcla una
  página nueva con código antiguo guardado, que la dejaría vacía.
- Añade a cada página el contador de visitas de GoatCounter (ver README → "Analítica de visitas").
Lo ejecuta GitHub Actions (.github/workflows/update.yml).
"""
import hashlib
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "_site"
PAGES = [
    "index.html",
    "braze/index.html",
    "braze/sesiones/index.html",
    "braze/releases/index.html",
    "braze/actualidad/index.html",
    "salesforce/index.html",
    "salesforce/sesiones/index.html",
    "salesforce/actualidad/index.html",
    "adobe/index.html",
    "adobe/actualidad/index.html",
]
DATA = {
    "/*__SESSIONS__*/null": "sessions.json",
    "/*__SF_SESSIONS__*/null": "salesforce_sessions.json",
    "/*__RELEASES__*/null": "releases.json",
    "/*__RELNOTES__*/null": "releases_notas.json",
    "/*__ACTUALIDAD__*/null": "actualidad.json",
    "/*__ACT_SF__*/null": "actualidad_salesforce.json",
    "/*__ACT_AD__*/null": "actualidad_adobe.json",
    "/*__PODCASTS__*/null": "podcasts.json",
}

# Analítica de visitas con GoatCounter: sin cookies ni datos personales. Cuenta la visita a la página
# (solo se ejecuta una vez descifrada, es decir, tras entrar con la contraseña) y, la primera vez en cada
# pestaña, un evento con la forma de entrar que deja anotada la pantalla de contraseña (gc_via).
GOATCOUNTER = "https://jakala-experts.goatcounter.com/count"
ANALITICA = """<script>
/* Analítica de visitas (GoatCounter): ver README */
(function () {
  if (!/\\.github\\.io$/.test(location.hostname)) return;
  try {
    var via = sessionStorage.getItem("gc_via");
    sessionStorage.removeItem("gc_via");
    if (via && !sessionStorage.getItem("gc_entrada")) {
      sessionStorage.setItem("gc_entrada", "1");
      new Image().src = "%(url)s?e=true&p=" + encodeURIComponent("entrada-" + via) +
        "&t=" + encodeURIComponent(via === "contrasena" ? "Entrada con contraseña" : "Entrada recordada (Recordarme)") +
        "&rnd=" + Math.random().toString(36).slice(2);
    }
  } catch (e) {}
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "%(url)s");
  document.head.appendChild(s);
})();
</script>
""" % {"url": GOATCOUNTER}


def load(name: str) -> str:
    path = ROOT / "data" / name
    if not path.exists():
        return "null"
    data = json.loads(path.read_text(encoding="utf-8"))
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def versionar(src: str, page: str) -> str:
    """Añade ?v=<huella del contenido> a los .css y .js de assets/ que enlaza la página."""
    def con_version(m: re.Match) -> str:
        path = (ROOT / page).parent / m[2]
        if not path.exists():
            raise SystemExit(f"{page}: enlaza un archivo que no existe: {m[2]}")
        return f'{m[1]}{m[2]}?v={hashlib.sha256(path.read_bytes()).hexdigest()[:10]}"'
    return re.sub(r'((?:href|src)=")((?:\.\./)*assets/[^"?]+\.(?:css|js))"', con_version, src)


def main() -> None:
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir()
    shutil.copytree(ROOT / "assets", SITE / "assets")
    inline = {marker: load(name) for marker, name in DATA.items()}
    for page in PAGES:
        src = (ROOT / page).read_text(encoding="utf-8")
        src = versionar(src, page)   # antes de insertar los datos, para tocar solo la página
        for marker, value in inline.items():
            src = src.replace(marker, value, 1)
        if src.count("</head>") != 1:
            raise SystemExit(f"{page}: no encuentro un único </head> para añadir la analítica")
        src = src.replace("</head>", ANALITICA + "</head>", 1)
        out = SITE / page
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(src, encoding="utf-8")
    print("Web montada en _site: " + ", ".join(PAGES))


if __name__ == "__main__":
    main()
