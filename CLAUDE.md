# Instrucciones para trabajar en este repositorio

Web interna Experts Iberia (Jakala). El funcionamiento general está en `README.md`.

## Diseño: leer antes de tocar cualquier página

- **`DESIGN.md` es la única fuente de verdad del diseño** (color, tipografía, componentes y microinteracciones). Léelo entero antes de crear o cambiar una página, y aplica sus normas sin que haya que pedirlo.
- Reutiliza `assets/css/hub.css`, `assets/css/motion.css` y `assets/js/motion.js`. No copies esos estilos ni animaciones dentro de una página.
- Toda página de Releases o de Actualidad lleva el buscador desplegable (requisito en `DESIGN.md`).
- Si Carlos decide un criterio de diseño nuevo, añádelo a `DESIGN.md` en el mismo commit.
- `braze/sesiones/` y `salesforce/sesiones/` son páginas gemelas: los cambios de diseño van en las dos.

## Reglas

- El repositorio es público: nada confidencial, de clientes ni de competencia, tampoco en `data/`. Las contraseñas y claves van solo en los secretos de GitHub.
- Todo texto visible va en ES, EN, FR e IT. No se usa la sigla COE.
- Un push a `main` publica la web. Antes: `python scripts/build_site.py` y probar `_site/` en escritorio, en móvil y con movimiento reducido.
- El robot hace commits en `main`: `git pull --rebase` antes de subir.
