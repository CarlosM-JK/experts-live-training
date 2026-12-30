/* Voces del sector: artículos de expertos (lista «voces» de data/actualidad.json), repartidos por herramienta.
     Voces.list(todas, tool)                              las de una herramienta, de más nueva a más antigua
     Voces.rows(lista, idioma)                            solo las filas (portadas)
     Voces.section(caja, todas, tool, idioma, a la vista) apartado completo; el resto se despliega. Vacío = oculto.
                                                          Con una consulta al final (Buscador.consulta), solo lo que coincide
   Los datos van dentro de cada página; este archivo solo contiene la lógica. Estilos en assets/css/voces.css. */
(function(){
  "use strict";
  const TX = {
    es:{ locale:"es-ES", t:"Voces del sector", why:"Por qué nos importa", read:s=>`Leer en ${s} ↗`, more:n=>`Ver ${n} más`, less:"Ver menos" },
    en:{ locale:"en-GB", t:"Voices from the field", why:"Why it matters", read:s=>`Read on ${s} ↗`, more:n=>`Show ${n} more`, less:"Show fewer" },
    fr:{ locale:"fr-FR", t:"Les voix du secteur", why:"Pourquoi c’est important", read:s=>`Lire sur ${s} ↗`, more:n=>`Voir ${n} de plus`, less:"Voir moins" },
    it:{ locale:"it-IT", t:"Voci del settore", why:"Perché ci interessa", read:s=>`Leggi su ${s} ↗`, more:n=>n===1?"Mostra un altro":`Mostra altri ${n}`, less:"Mostra meno" }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const initials = n => String(n || "").split(/\s+/).map(x => x[0] || "").slice(0,2).join("").toUpperCase();
  const DOWN = "M6 9L12 15L18 9", UP = "M6 15L12 9L18 15";
  const list = (all, tool) => (all || []).filter(v => v.tool === tool).sort((a,b) => (b.date||"").localeCompare(a.date||""));

  function rows(items, lang, q){
    const hl = q && q.on ? q.hl : esc;
    const T = TX[lang] || TX.es, tr = o => (o||{})[lang] || (o||{}).es || "";
    const day = d => new Date(d + "T12:00:00Z").toLocaleDateString(T.locale, {day:"numeric", month:"long", year:"numeric", timeZone:"UTC"});
    return items.map(v => `<article class="voz" data-k="v${esc(v.url)}"><span class="who hex" aria-hidden="true">${esc(initials(v.autor))}</span><div>
      <div class="meta"><b>${hl(v.autor)}</b><span>${day(v.date)}</span></div>
      <h3>${hl(tr(v.title))}</h3><p><b>${T.why}.</b> ${hl(tr(v.why))}</p>
      <a class="go" href="${esc(v.url)}" target="_blank" rel="noopener">${T.read(esc(v.source))}</a></div></article>`).join("");
  }

  function section(box, all, tool, lang, visible, q){
    const on = q && q.on; if(on) visible = Infinity;
    const pick = o => [(o||{})[lang], (o||{}).en];
    const items = list(all, tool).filter(v => !on || q.test([...pick(v.title), ...pick(v.why), v.autor, v.source])), T = TX[lang] || TX.es, open = !!box.querySelector(".fold.open"), rest = items.slice(visible);
    box.hidden = !items.length;
    if(!items.length){ box.innerHTML = ""; return 0; }
    box.innerHTML = `<div class="wrap">
      <div class="voces-head"><h2 id="vocesT">${T.t}</h2></div>
      <div class="vgrid">${rows(items.slice(0, visible), lang, q)}</div>
      ${rest.length ? `<div class="fold${open?" open":""}" id="vFold"><div class="fold-in"><div class="vgrid">${rows(rest, lang)}</div></div></div>
      <button type="button" class="vmore" aria-expanded="${open}" aria-controls="vFold"><span>${open?T.less:T.more(rest.length)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="${open?UP:DOWN}"/></svg></button>` : ""}
    </div>`;
    const b = box.querySelector(".vmore"); if(!b) return items.length;
    b.onclick = () => {
      const on = box.querySelector(".fold").classList.toggle("open");
      b.setAttribute("aria-expanded", on); b.firstElementChild.textContent = on ? T.less : T.more(rest.length);
      Motion.morph(b.querySelector("path"), on ? UP : DOWN);
    };
    return items.length;
  }
  window.Voces = {list, rows, section};
})();
