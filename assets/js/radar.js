/* Actualidad de cada herramienta: fechas que marcar, noticias y seguimiento de la compra de Braze.
     Radar.dates(caja, fechas, idioma, máx)   banda con las próximas fechas; las pasadas no se muestran
     Radar.news(caja, noticias, idioma, base, {visible, also})  una noticia abierta y el resto en corto
     Radar.track(caja, compra, idioma)        pasos de la compra de Braze y sus noticias (solo Braze)
     Radar.short(noticias, idioma, máx)       solo filas cortas (portada)
   Las tres primeras admiten al final una consulta (Buscador.consulta): entonces enseñan solo lo que coincide, sin plegar nada,
   y devuelven cuántos resultados hay.
   Los datos van dentro de cada página; aquí solo está la lógica. Estilos en assets/css/radar.css. */
(function(){
  "use strict";
  const TX = {
    es:{ locale:"es-ES", dT:"Fechas que marcar", act:"Actuar", today:"Hoy", tomorrow:"Mañana", inD:n=>`En ${n} días`, now:"En curso", src:"Fuente",
      nT:"Lo que importa ahora", why:"Por qué nos importa", read:s=>`Leer en ${s} ↗`, also:"La compra de Braze se sigue en", alsoL:"Actualidad Braze", month:"Sin día exacto", more:n=>`Ver ${n} más`, less:"Ver menos", cats:{producto:"Producto",casos:"Casos de cliente",mercado:"Mercado",eventos:"Eventos",corporativo:"Corporativo"},
      kT:"La compra de Braze, paso a paso", kst:{anunciado:"Anunciado",rumoreado:"Rumoreado",disponible:"Disponible",analisis:"Análisis"},
      st:{limitada:"Disponibilidad limitada",disponible:"Disponible",parcial:"Disponible en parte",beta:"Beta",anunciado:"Previsto"} },
    en:{ locale:"en-GB", dT:"Dates to mark", act:"Act", today:"Today", tomorrow:"Tomorrow", inD:n=>`In ${n} days`, now:"Under way", src:"Source",
      nT:"What matters now", why:"Why it matters", read:s=>`Read on ${s} ↗`, also:"The Braze acquisition is tracked in", alsoL:"Braze news", month:"No exact day yet", more:n=>`Show ${n} more`, less:"Show fewer", cats:{producto:"Product",casos:"Customer stories",mercado:"Market",eventos:"Events",corporativo:"Corporate"},
      kT:"The Braze acquisition, step by step", kst:{anunciado:"Announced",rumoreado:"Rumoured",disponible:"Available",analisis:"Analysis"},
      st:{limitada:"Limited availability",disponible:"Available",parcial:"Partly available",beta:"Beta",anunciado:"Planned"} },
    fr:{ locale:"fr-FR", dT:"Dates à retenir", act:"Agir", today:"Aujourd’hui", tomorrow:"Demain", inD:n=>`Dans ${n} jours`, now:"En cours", src:"Source",
      nT:"Ce qui compte maintenant", why:"Pourquoi c’est important", read:s=>`Lire sur ${s} ↗`, also:"Le rachat de Braze est suivi dans", alsoL:"Actualités Braze", month:"Jour non précisé", more:n=>`Voir ${n} de plus`, less:"Voir moins", cats:{producto:"Produit",casos:"Cas clients",mercado:"Marché",eventos:"Événements",corporativo:"Entreprise"},
      kT:"Le rachat de Braze, étape par étape", kst:{anunciado:"Annoncé",rumoreado:"Rumeur",disponible:"Disponible",analisis:"Analyse"},
      st:{limitada:"Disponibilité limitée",disponible:"Disponible",parcial:"Disponible en partie",beta:"Bêta",anunciado:"Prévu"} },
    it:{ locale:"it-IT", dT:"Date da segnare", act:"Agire", today:"Oggi", tomorrow:"Domani", inD:n=>`Tra ${n} giorni`, now:"In corso", src:"Fonte",
      nT:"Cosa conta adesso", why:"Perché ci interessa", read:s=>`Leggi su ${s} ↗`, also:"L’acquisizione di Braze si segue in", alsoL:"Attualità Braze", month:"Giorno non indicato", more:n=>n===1?"Mostra un altro":`Mostra altri ${n}`, less:"Mostra meno", cats:{producto:"Prodotto",casos:"Casi cliente",mercado:"Mercato",eventos:"Eventi",corporativo:"Azienda"},
      kT:"L’acquisizione di Braze, passo dopo passo", kst:{anunciado:"Annunciato",rumoreado:"Indiscrezione",disponible:"Disponibile",analisis:"Analisi"},
      st:{limitada:"Disponibilità limitata",disponible:"Disponibile",parcial:"Disponibile in parte",beta:"Beta",anunciado:"Previsto"} }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const X = l => TX[l] || TX.es, tr = (o,l) => (o||{})[l] || (o||{}).es || "";
  /* Búsqueda: se mira el texto en el idioma de la página y también en inglés */
  const OFF = {on:false, hl:esc}, key = (p,o) => ` data-k="${p}${esc(tr(o.title,"es"))}"`;
  const words = (o,l,ks) => ks.flatMap(k => [tr(o[k],l), (o[k]||{}).en]);
  const at = d => new Date(d + "T12:00:00Z");
  const day = (d,l,o) => at(d).toLocaleDateString(X(l).locale, Object.assign({timeZone:"UTC"}, o)).replace(".", "");
  const today = () => new Date().toLocaleDateString("sv-SE", {timeZone:"Europe/Madrid"});
  const upcoming = list => (list || []).filter(f => (f.until || f.date) >= today()).sort((a,b) => a.date.localeCompare(b.date));

  function dates(box, list, lang, max, q){
    q = q || OFF;
    const T = X(lang), items = q.on ? upcoming(list).filter(f => q.test([...words(f,lang,["title","do"]), f.source, f.tipo==="accion"?T.act:""])) : upcoming(list).slice(0, max || 5), short = {day:"numeric", month:"short"};
    box.hidden = !items.length;
    if(!items.length){ box.innerHTML = ""; return 0; }
    const far = f => at(f.date) - at(today()) > 365 * 864e5;
    const big = f => f.mes ? day(f.date,lang,{month:"long"}) : far(f) ? day(f.date,lang,{month:"short", year:"numeric"}) : day(f.date,lang,short);
    const left = f => { if(f.mes) return T.month; if(far(f)) return day(f.date,lang,{day:"numeric", month:"long", year:"numeric"}); const n = Math.round((at(f.date) - at(today())) / 864e5); return n < 0 ? T.now : n === 0 ? T.today : n === 1 ? T.tomorrow : T.inD(n); };
    box.innerHTML = `<div class="wrap"><div class="dates-head"><h2>${T.dT}</h2></div>
      <ol class="dline" style="--n:${q.on ? Math.min(5, Math.max(3, items.length)) : items.length}">${items.map(f => `<li class="dstop${f.tipo==="accion"?" act":""}"${key("f",f)}><i class="hex" aria-hidden="true"></i>
        <span class="dnum num">${big(f)}</span>
        <span class="left">${f.tipo==="accion"?`<b>${T.act}</b>`:""}${left(f)}</span>
        <h3>${q.hl(tr(f.title,lang))}</h3><p>${q.hl(tr(f.do,lang))}</p>
        <a href="${esc(f.url)}" target="_blank" rel="noopener">${T.src}: ${esc(f.source)} ↗</a></li>`).join("")}</ol></div>`;
    return items.length;
  }

  const order = list => (list || []).slice().sort((a,b) => (!!b.destacada - !!a.destacada) || (b.date||"").localeCompare(a.date||""));
  const meta = (n,l,q) => `<div class="meta"><span class="area">${q.hl(n.area||X(l).cats[n.cat]||"")}</span>${n.status?`<span class="pill ${esc(n.status)}">${esc(X(l).st[n.status]||n.status)}</span>`:""}<span>${day(n.date,l,{day:"numeric",month:"long",year:"numeric"})}</span></div>`;
  const body = (n,l,q=OFF) => `${meta(n,l,q)}<h3>${q.hl(tr(n.title,l))}</h3><p><b>${X(l).why}.</b> ${q.hl(tr(n.why,l))}</p>
      <a class="go" href="${esc(n.url)}" target="_blank" rel="noopener">${X(l).read(esc(n.source))}</a>`;
  const short = (list, l, max) => order(list).slice(0, max).map(n => `<article class="pick">${body(n,l)}</article>`).join("");
  function ilus(n, base){
    const cat = ["producto","casos","mercado","eventos","corporativo"].includes(n.cat) ? n.cat : "mercado";
    let h = 0; for(const c of String(n.url||"")) h = (h*31 + c.charCodeAt(0)) >>> 0;
    return `${base}assets/ilustraciones/${cat}-${h%3+1}.svg`;
  }
  /* Lo que no cabe a la vista se despliega desde su sitio */
  const DOWN = "M6 9L12 15L18 9", UP = "M6 15L12 9L18 15";
  const fold = (id, html, n, T, open) => n ? `<div class="fold${open?" open":""}" id="${id}"><div class="fold-in"><div class="pgrid">${html}</div></div></div>
      <button type="button" class="vmore" aria-expanded="${open}" aria-controls="${id}"><span>${open?T.less:T.more(n)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="${open?UP:DOWN}"/></svg></button>` : "";
  function wire(box, n, T){
    const b = box.querySelector(".vmore"); if(!b) return;
    b.onclick = () => {
      const on = box.querySelector(".fold").classList.toggle("open");
      b.setAttribute("aria-expanded", on); b.firstElementChild.textContent = on ? T.less : T.more(n);
      Motion.morph(b.querySelector("path"), on ? UP : DOWN);
    };
  }
  function news(box, list, lang, base, opt, q){
    opt = opt || {}; q = q || OFF;
    const open = !!box.querySelector(".fold.open"), cards = l => l.map(n => `<article class="pick"${key("n",n)}>${body(n,lang,q)}</article>`).join("");
    const T = X(lang), items = order(list).filter(n => !q.on || q.test([...words(n,lang,["title","why"]), n.area, T.cats[n.cat], T.st[n.status], n.source]));
    box.hidden = !items.length;
    if(!items.length){ box.innerHTML = ""; return 0; }
    if(q.on){ box.innerHTML = `<div class="wrap"><div class="picks-head"><h2>${T.nT}</h2></div><div class="pgrid">${cards(items)}</div></div>`; return items.length; }
    const first = items[0], rest = items.slice(1, opt.visible || 7), extra = items.slice(opt.visible || 7);
    box.innerHTML = `<div class="wrap"><div class="picks-head"><h2>${T.nT}</h2></div>
      <article class="top-pick"${key("n",first)}><div class="pic" aria-hidden="true" style="background-image:url('${esc(first.image||ilus(first,base))}')"></div><div>${body(first,lang)}</div></article>
      <div class="pgrid">${cards(rest)}</div>${fold("nFold", cards(extra), extra.length, T, open)}
      ${opt.also ? `<p class="also">${T.also} <a href="${base}braze/actualidad/#compra">${T.alsoL}</a>.</p>` : ""}</div>`;
    wire(box, extra.length, T);
    return items.length;
  }

  function track(box, sf, lang, q){
    q = q || OFF;
    const T = X(lang), hitos = q.on ? [] : (sf||{}).hitos || [], items = ((sf||{}).items || []).filter(i => !q.on || q.test([...words(i,lang,["title","text"]), T.kst[i.status], i.source])).sort((a,b) => (b.date||"").localeCompare(a.date||"")), open = !!box.querySelector(".fold.open");
    box.hidden = !hitos.length && !items.length;
    if(box.hidden){ box.innerHTML = ""; return 0; }
    const row = it => `<article class="pick"${key("k",it)}><div class="meta"><span class="pill ${esc(it.status)}">${esc(T.kst[it.status]||it.status)}</span><span>${day(it.date,lang,{day:"numeric",month:"long",year:"numeric"})}</span></div>
      <h3>${q.hl(tr(it.title,lang))}</h3><p>${q.hl(tr(it.text,lang))}</p>${it.url?`<a class="go" href="${esc(it.url)}" target="_blank" rel="noopener">${T.read(esc(it.source))}</a>`:""}</article>`;
    const rest = q.on ? [] : items.slice(4), top = q.on ? items : items.slice(0,4);
    box.innerHTML = `<div class="wrap"><div class="picks-head"><h2>${T.kT}</h2>${sf.fase?`<p>${esc(tr(sf.fase,lang))}</p>`:""}</div>
      ${hitos.length ? `<ol class="steps" style="--n:${hitos.length}">${hitos.map(h => `<li class="step ${esc(h.state||"todo")}"${h.state==="next"?' aria-current="step"':""}><i class="hex" aria-hidden="true"></i><b>${esc(tr(h.title,lang))}</b><span>${esc(tr(h.note,lang))}</span></li>`).join("")}</ol>` : ""}
      <div class="pgrid pgrid--top">${top.map(row).join("")}</div>${fold("kFold", rest.map(row).join(""), rest.length, T, open)}</div>`;
    wire(box, rest.length, T);
    return items.length;
  }
  window.Radar = {dates, news, track, short};
})();
