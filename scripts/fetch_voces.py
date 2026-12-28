"""Lee los canales (RSS o Atom) de los expertos de data/voces_fuentes.json y deja los artículos
recientes en data/voces_candidatas.json. No publica nada: la tarea diaria de Claude elige de ahí
cuáles entran en «Voces del sector» y escribe el resumen.

Solo lee canales públicos pensados para suscribirse. No entra en LinkedIn ni en webs con acceso.
Si un canal falla, se conservan sus candidatas anteriores.
"""
import datetime as dt
import email.utils
import html
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
FUENTES = ROOT / "data" / "voces_fuentes.json"
SALIDA = ROOT / "data" / "voces_candidatas.json"
DIAS, POR_FUENTE, EXTRACTO = 21, 15, 600


def nombre(el) -> str:
    return el.tag.rsplit("}", 1)[-1]


def campo(entrada, *nombres) -> str:
    for n in nombres:
        for h in entrada:
            if nombre(h) == n and "".join(h.itertext()).strip():
                return "".join(h.itertext()).strip()
    return ""


def limpio(texto: str) -> str:
    texto = re.sub(r"(?is)<(script|style|figure).*?</\1>", " ", texto)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html.unescape(texto)))).strip()


def fecha(texto: str) -> str:
    try:
        d = email.utils.parsedate_to_datetime(texto)
    except (TypeError, ValueError):
        d = dt.datetime.fromisoformat(texto.replace("Z", "+00:00"))
    return d.date().isoformat()


def enlace(entrada) -> str:
    for h in entrada:
        if nombre(h) == "link":
            url = (h.get("href") or h.text or "").strip()
            if url:
                p = urllib.parse.urlsplit(url)
                return urllib.parse.urlunsplit((p.scheme, p.netloc, p.path, "", ""))
    return ""


def leer(fuente: dict, desde: str) -> list:
    pet = urllib.request.Request(fuente["canal"], headers={"User-Agent": "Mozilla/5.0 (compatible; ExpertsIberiaHub/1.0; lector RSS)"})
    with urllib.request.urlopen(pet, timeout=30) as r:
        raiz = ET.fromstring(r.read())
    salida = []
    for e in (x for x in raiz.iter() if nombre(x) in ("item", "entry")):
        url, titulo = enlace(e), limpio(campo(e, "title"))
        cuando = campo(e, "pubDate", "published", "updated")
        if not (url.startswith("https://") and titulo and cuando):
            continue
        dia = fecha(cuando)
        if dia >= desde:
            salida.append({"date": dia, "autor": fuente["autor"], "tool": fuente["tool"], "source": fuente["source"], "url": url,
                           "title": titulo, "extracto": limpio(campo(e, "encoded", "content", "description", "summary"))[:EXTRACTO]})
    return sorted(salida, key=lambda x: x["date"], reverse=True)[:POR_FUENTE]


def main() -> None:
    fuentes = json.loads(FUENTES.read_text(encoding="utf-8"))["fuentes"]
    antes = json.loads(SALIDA.read_text(encoding="utf-8"))["candidatas"] if SALIDA.exists() else []
    desde = (dt.date.today() - dt.timedelta(days=DIAS)).isoformat()
    todas, fallos = [], 0
    for f in fuentes:
        try:
            nuevas = leer(f, desde)
            print(f"{f['autor']}: {len(nuevas)} artículos desde {desde}")
        except Exception as e:  # un canal caído no debe parar a los demás
            fallos += 1
            nuevas = [c for c in antes if c["autor"] == f["autor"] and c["date"] >= desde]
            print(f"::warning::{f['autor']}: no se pudo leer {f['canal']} ({e}); se conservan {len(nuevas)}")
        todas += nuevas
    todas.sort(key=lambda x: x["date"], reverse=True)
    SALIDA.write_text(json.dumps({"_ayuda": "Lo escribe el robot (scripts/fetch_voces.py). No editar.", "candidatas": todas}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if fuentes and fallos == len(fuentes):
        sys.exit("No se ha podido leer ningún canal")


if __name__ == "__main__":
    main()
