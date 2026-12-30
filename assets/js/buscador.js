/* Buscador desplegable, común a Releases y Actualidad de todas las herramientas (estilos en assets/css/buscador.css).
     const b = Buscador.mount(caja, {texts, onChange})
         texts()      devuelve {find, findEx, findClose} en el idioma actual
         onChange(q)  se llama al escribir; la página filtra y redibuja con Motion.flip
         b.refresh()  al cambiar de idioma · b.close()  vacía y recoge el campo
     const q = Buscador.consulta(texto)
         q.on         hay algo que buscar
         q.test(x)    x (texto o lista de textos) contiene todas las palabras, desde el inicio de palabra y sin importar tildes
         q.hl(x)      x como HTML seguro, con las coincidencias marcadas */
(function(){
  "use strict";
  /* Parte del contenido está solo en inglés: ALIAS traduce los términos habituales en ES/FR/IT */
  const ALIAS={carrusel:"carousel",carrousel:"carousel",carosello:"carousel",correo:"email",courriel:"email",electronico:"email",catalogo:"catalog",catalogue:"catalog",segmento:"segment",segmentacion:"segment",segmentazione:"segment",plantilla:"template",modele:"template",modello:"template",encuesta:"survey",enquete:"survey",sondaggio:"survey",campana:"campaign",campagne:"campaign",campagna:"campaign",informe:"report",rapport:"report",datos:"data",donnees:"data",dati:"data",agente:"agent",tarjeta:"card",carte:"card",contenido:"content",contenu:"content",contenuto:"content",producto:"product",produit:"product",prodotto:"product",pedido:"order",commande:"order",ordine:"order",carrito:"cart",panier:"cart",carrello:"cart",mensaje:"messag",messaggio:"messag",usuario:"user",utilisateur:"user",utente:"user",evento:"event",evenement:"event",idioma:"language",langue:"language",lingua:"language",traduccion:"translation",traduction:"translation",traduzione:"translation",imagen:"image",immagine:"image",boton:"button",bouton:"button",pulsante:"button",panel:"dashboard",permiso:"permission",permesso:"permission",integracion:"integration",integrazione:"integration",personalizacion:"personaliz",personnalisation:"personaliz",personalizzazione:"personaliz",recomendacion:"recommend",recommandation:"recommend",raccomandazione:"recommend",audiencia:"audience",pubblico:"audience",ia:"ai"};
  const STOP=/^(de|del|la|el|los|las|en|y|para|con|un|una|the|of|in|and|for|to|du|des|le|les|et|pour|di|il|per|e|a)$/;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fold = s => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const camel = s => String(s || "").replace(/([a-z])([A-Z])/g, "$1 $2");
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  /* Cada letra acepta mayúscula y tildes, para marcar «migración» al buscar «migracion» */
  const VAR = {a:"áàâäãå", c:"ç", e:"éèêë", i:"íìîï", n:"ñ", o:"óòôöõ", u:"úùûü"};
  const loose = w => [...w].map(c => { if(!/[a-z]/.test(c)) return rx(c); const v = c + (VAR[c] || ""); return `[${v}${v.toUpperCase()}]`; }).join("");

  function terms(q){
    const all = fold(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean), t = all.filter(w => !STOP.test(w));
    return (t.length ? t : all).map(w => {
      const one = w.replace(/e?s$/, ""), alt = new Set([w]);
      Object.keys(ALIAS).forEach(k => { if(k===w || (w.length>=5 && k.startsWith(w)) || (one.length>=4 && (k===one || k===w.slice(0,-1)))) alt.add(ALIAS[k]); });
      return [...alt];
    });
  }
  let last = null;
  function consulta(q){
    q = q || "";
    if(last && last.q === q) return last;
    const ts = terms(q), on = ts.length > 0;
    const each = ts.map(alts => new RegExp("(?<![\\p{L}\\p{N}])(?:" + alts.map(rx).join("|") + ")", "u"));
    const mark = on && new RegExp("((?:(?<![\\p{L}\\p{N}])|(?<=[a-z])(?=[A-Z]))(?:" + ts.flat().sort((a,b) => b.length - a.length).map(loose).join("|") + "))", "gu");
    return last = { q, on,
      test: x => { const s = [].concat(x).filter(Boolean).join(" \n "), h = fold(s + " \n " + camel(s)); return each.every(r => r.test(h)); },
      hl: x => on ? String(x == null ? "" : x).normalize("NFC").split(mark).map((p,i) => i%2 ? `<mark>${esc(p)}</mark>` : esc(p)).join("") : esc(x) };
  }

  const LUPA = ["M7 2C9.76 2 12 4.24 12 7C12 9.76 9.76 12 7 12C4.24 12 2 9.76 2 7C2 4.24 4.24 2 7 2", "M11 11L15 15"];
  const CRUZ = ["M13 3C13 3 8 8 8 8C8 8 3 13 3 13C3 13 8 8 8 8C8 8 13 3 13 3", "M3 3L13 13"];
  /* El campo se despliega y la lupa se convierte en cruz; Esc, la cruz o salir con el campo vacío lo recogen */
  function mount(slot, cfg){
    slot.innerHTML = `<form class="find" role="search">
      <button type="button" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${LUPA.map(d => `<path d="${d}"/>`).join("")}</svg></button>
      <input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"></form>`;
    const form = slot.firstElementChild, btn = form.querySelector("button"), input = form.querySelector("input");
    let q = "";
    const open = () => form.classList.contains("open");
    function refresh(){
      const T = cfg.texts(), t = open() ? T.findClose : T.find;
      input.placeholder = T.findEx; input.setAttribute("aria-label", T.find);
      btn.setAttribute("aria-label", t); btn.title = t;
    }
    function toggle(on){
      form.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); refresh();
      form.querySelectorAll("path").forEach((p,i) => Motion.morph(p, (on ? CRUZ : LUPA)[i]));
    }
    function set(v){ if(input.value !== v) input.value = v; if(q !== v){ q = v; cfg.onChange(v); } }
    function close(){ if(open()){ set(""); toggle(false); } }
    form.addEventListener("submit", e => e.preventDefault());
    form.addEventListener("pointerdown", e => { if(e.target.closest("button")) e.preventDefault(); });  /* no perder el foco del campo al pulsar el botón */
    btn.onclick = () => { if(open()){ close(); input.blur(); } else { toggle(true); input.focus(); } };
    input.addEventListener("input", () => set(input.value));
    input.addEventListener("keydown", e => { if(e.key === "Escape"){ e.preventDefault(); close(); btn.focus(); } });
    form.addEventListener("focusout", e => { if(!input.value.trim() && !form.contains(e.relatedTarget)) close(); });
    return {refresh, close};
  }
  window.Buscador = {mount, consulta};
})();
