"""Guarda las estadísticas diarias de visitas (GoatCounter) en el repositorio privado experts-live-stats.

Uso: python scripts/fetch_goatcounter.py CARPETA_DEL_REPO_DE_ESTADISTICAS [--dia AAAA-MM-DD]

- Pide a la API de GoatCounter las cifras de cada día completo (hora de Madrid) que aún no esté guardado,
  desde el arranque de la analítica hasta ayer, y escribe un archivo por día en dias/AAAA/AAAA-MM-DD.json.
- Rehace resumen-diario.csv con una línea por día, para leer la evolución de un vistazo.
- Solo cifras agregadas (visitantes por página, país, región, navegador…): GoatCounter no guarda datos personales.
- Necesita la variable GOATCOUNTER_TOKEN (clave de API de solo lectura). Lo ejecuta GitHub Actions
  (.github/workflows/update.yml), que después sube los archivos nuevos al repositorio privado.
"""
import csv
import datetime as dt
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

API = os.environ.get("GOATCOUNTER_API", "https://jakala-experts.goatcounter.com/api/v0")
TZ = ZoneInfo("Europe/Madrid")
INICIO = dt.date(2026, 12, 16)  # día en que se activó la analítica
MAX_DIAS_POR_EJECUCION = 31
PAGINAS_DETALLE = {  # apartado de la API -> clave en el archivo
    "locations": "ubicaciones",
    "browsers": "navegadores",
    "systems": "sistemas",
    "sizes": "pantallas",
    "toprefs": "procedencias",
    "campaigns": "campanas",
}
FORMATO = 2  # si cambia la forma de los archivos, se vuelven a pedir los días guardados con un formato anterior
TAMANOS = {  # GoatCounter da los tamaños de pantalla como códigos
    "phone": "Móvil", "largephone": "Móvil grande", "tablet": "Tableta",
    "desktop": "Ordenador", "desktophd": "Ordenador HD", "unknown": "Desconocido",
}
EVENTOS = ["acceso-pantalla", "acceso-fallido", "entrada-contrasena", "entrada-recordada"]


NO_DISPONIBLES = set()  # consultas que esta versión de GoatCounter no tiene (404): se avisan una vez y se siguen las demás


def pedir(ruta: str, params: dict, opcional: bool = True):
    """GET a la API con la clave; respeta el límite de 4 peticiones por segundo y reintenta si hace falta.
    Si la consulta no existe (404) y es opcional, devuelve None en lugar de parar."""
    query = urllib.parse.urlencode(params, doseq=True)
    req = urllib.request.Request(
        f"{API}{ruta}?{query}",
        headers={"Authorization": f"Bearer {os.environ['GOATCOUNTER_TOKEN']}", "Content-Type": "application/json"},
    )
    for intento in range(5):
        time.sleep(0.3)
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404 and opcional:
                base = ruta.split("/stats/locations/")[0] if "/stats/locations/" in ruta else ruta
                if base not in NO_DISPONIBLES:
                    NO_DISPONIBLES.add(base)
                    print(f"Aviso: GoatCounter no tiene {ruta} (404); se guarda el resto.")
                return None
            if e.code == 429 or e.code >= 500:
                time.sleep(2 + 3 * intento)
                continue
            if e.code in (401, 403) or (e.code == 404 and ruta == "/stats/hits"):
                raise SystemExit(
                    f"GoatCounter no acepta la clave GOATCOUNTER_TOKEN (respuesta {e.code}). La clave se ha borrado, "
                    "o el usuario o el sitio al que pertenece han cambiado. Crea una clave nueva en GoatCounter "
                    "(User → API, solo 'Read statistics', solo el sitio jakala-experts) y sustituye el secreto "
                    "GOATCOUNTER_TOKEN en GitHub. Los días que falten se recuperarán en la siguiente ejecución."
                )
            raise SystemExit(f"GoatCounter respondió {e.code} en {ruta}: {e.read()[:300]!r}")
    raise SystemExit(f"GoatCounter no respondió bien en {ruta} tras varios intentos")


def etiqueta(apartado: str, fila: dict) -> str:
    """Nombre legible: GoatCounter deja vacío el nombre en algunos apartados (tamaños, entradas directas)."""
    nombre = (fila.get("name") or "").strip()
    codigo = str(fila.get("id") or "").strip()
    if apartado == "sizes":
        return TAMANOS.get(codigo, nombre or codigo or "Desconocido")
    if nombre:
        return nombre
    if apartado == "toprefs":
        return "Directo (sin web de procedencia)"
    if apartado == "locations":
        return "Sin región identificada"
    return codigo or "Desconocido"


def rango_utc(dia: dt.date) -> dict:
    """Del 00:00 al 00:00 del día siguiente, hora de Madrid, expresado en UTC."""
    ini = dt.datetime.combine(dia, dt.time(), TZ).astimezone(dt.timezone.utc)
    fin = dt.datetime.combine(dia + dt.timedelta(days=1), dt.time(), TZ).astimezone(dt.timezone.utc)
    return {"start": ini.strftime("%Y-%m-%dT%H:%M:%SZ"), "end": fin.strftime("%Y-%m-%dT%H:%M:%SZ")}


def lista_completa(ruta: str, rango: dict) -> list:
    """Recorre las páginas de resultados de /stats/{apartado} (de 100 en 100)."""
    todo, offset = [], 0
    while True:
        r = pedir(ruta, {**rango, "limit": 100, "offset": offset})
        if r is None:
            return todo
        todo += r.get("stats") or []
        if not r.get("more"):
            return todo
        offset += 100


def visitas_por_ruta(rango: dict) -> list:
    """/stats/hits trae como mucho 100 rutas; para las siguientes se excluyen las ya recibidas."""
    todo, vistos = [], []
    while True:
        r = pedir("/stats/hits", {**rango, "limit": 100, "exclude_paths": vistos}, opcional=False)
        lote = r.get("hits") or []
        todo += lote
        vistos += [str(h["path_id"]) for h in lote if "path_id" in h]
        if not r.get("more") or not lote:
            return todo


def dia_de_estadisticas(dia: dt.date) -> dict:
    rango = rango_utc(dia)
    total = pedir("/stats/total", rango) or pedir("/stats/totals", rango) or {}
    hits = visitas_por_ruta(rango)
    datos = {
        "formato": FORMATO,
        "fecha": dia.isoformat(),
        "zona_horaria": "Europe/Madrid",
        "rango_utc": rango,
        "generado": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "nota": "Visitantes únicos aproximados por día según GoatCounter. Sin datos personales.",
        "total": {"visitantes": total.get("total"), "visitantes_en_eventos": total.get("total_events")},
        "paginas": [
            {"ruta": h.get("path"), "titulo": h.get("title"), "visitantes": h.get("count")}
            for h in hits if not h.get("event")
        ],
        "eventos": {h.get("path"): h.get("count") for h in hits if h.get("event")},
    }
    for apartado, clave in PAGINAS_DETALLE.items():
        filas = lista_completa(f"/stats/{apartado}", rango)
        salida = []
        for f in filas:
            fila = {"nombre": etiqueta(apartado, f), "visitantes": f.get("count")}
            if apartado == "locations" and f.get("id"):
                regiones = lista_completa(f"/stats/locations/{urllib.parse.quote(str(f['id']))}", rango)
                fila["codigo"] = f.get("id")
                fila["regiones"] = [{"nombre": etiqueta("locations", g), "visitantes": g.get("count")} for g in regiones]
            salida.append(fila)
        datos[clave] = salida
    return datos


def rehacer_resumen(raiz: pathlib.Path) -> None:
    filas = []
    for f in sorted((raiz / "dias").glob("*/*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        ev = d.get("eventos") or {}
        paises = sorted(d.get("ubicaciones") or [], key=lambda u: -(u.get("visitantes") or 0))
        filas.append({
            "fecha": d["fecha"],
            "visitantes": (d.get("total") or {}).get("visitantes"),
            "vistas_paginas": sum(p.get("visitantes") or 0 for p in d.get("paginas") or []),
            **{e.replace("-", "_"): ev.get(e, 0) for e in EVENTOS},
            "paises": "; ".join(f"{u['nombre']} ({u['visitantes']})" for u in paises),
        })
    with (raiz / "resumen-diario.csv").open("w", newline="", encoding="utf-8") as fh:
        campos = ["fecha", "visitantes", "vistas_paginas"] + [e.replace("-", "_") for e in EVENTOS] + ["paises"]
        w = csv.DictWriter(fh, fieldnames=campos)
        w.writeheader()
        w.writerows(filas)


def comprobar_acceso() -> None:
    """Primera llamada: confirma que la clave funciona y a qué sitio pertenece (sin mostrar la clave)."""
    try:
        yo = pedir("/me", {}, opcional=True)
    except SystemExit as e:  # /me solo es una comprobación: si falla, se intentan igualmente las estadísticas
        print(f"Aviso: falló la comprobación inicial (/me): {e}. Se intentan igualmente las estadísticas.")
        return
    if yo is None:
        print("Aviso: GoatCounter no responde a /me; se intentan igualmente las estadísticas.")
        return
    print(f"Conectado a GoatCounter (API {API})")


def al_dia(archivo: pathlib.Path) -> bool:
    try:
        return json.loads(archivo.read_text(encoding="utf-8")).get("formato", 1) >= FORMATO
    except (FileNotFoundError, ValueError):
        return False


def main() -> None:
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    raiz = pathlib.Path(args[0])
    if not os.environ.get("GOATCOUNTER_TOKEN"):
        raise SystemExit("Falta GOATCOUNTER_TOKEN")
    ayer = dt.datetime.now(TZ).date() - dt.timedelta(days=1)
    if "--dia" in args:
        dias = [dt.date.fromisoformat(args[args.index("--dia") + 1])]
    else:
        dias, d = [], INICIO
        while d <= ayer and len(dias) < MAX_DIAS_POR_EJECUCION:
            if not al_dia(raiz / "dias" / str(d.year) / f"{d}.json"):
                dias.append(d)
            d += dt.timedelta(days=1)
    comprobar_acceso()
    for d in dias:
        destino = raiz / "dias" / str(d.year) / f"{d}.json"
        destino.parent.mkdir(parents=True, exist_ok=True)
        datos = dia_de_estadisticas(d)
        destino.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"{d}: {datos['total']['visitantes']} visitantes")
    rehacer_resumen(raiz)
    print(f"Días guardados: {len(dias)}")
    if NO_DISPONIBLES:
        print("Consultas no disponibles en GoatCounter: " + ", ".join(sorted(NO_DISPONIBLES)))


if __name__ == "__main__":
    main()
