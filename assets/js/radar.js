/* Actualidad Salesforce: fechas que marcar y noticias (data/actualidad_salesforce.json).
     Radar.dates(caja, fechas, idioma, máx)   banda con las próximas fechas; las pasadas no se muestran
     Radar.news(caja, noticias, idioma, base) una noticia abierta y el resto en corto
     Radar.short(noticias, idioma, máx)       solo filas cortas (portada)
   Los datos van dentro de cada página; aquí solo está la lógica. Estilos en assets/css/radar.css. */
(function(){
  "use strict";
  const TX = {
    es:{ locale:"es-ES", dT:"Fechas que marcar", dD:"Cambios con fecha que afectan a nuestros proyectos y clientes, y qué hacer antes.", act:"Actuar", today:"Hoy", tomorrow:"Mañana", inD:n=>`En ${n} días`, now:"En curso", src:"Fuente",
      nT:"Lo que importa ahora", nD:"Pocas noticias, elegidas por lo que cambian en nuestro trabajo.", why:"Por qué nos importa", read:s=>`Leer en ${s} ↗`, also:"La compra de Braze se sigue en", alsoL:"Actualidad Braze", st:{disponible:"Disponible",parcial:"Disponible en parte",beta:"Beta",anunciado:"Previsto"} },
    en:{ locale:"en-GB", dT:"Dates to mark", dD:"Dated changes that affect our projects and clients, and what to do beforehand.", act:"Act", today:"Today", tomorrow:"Tomorrow", inD:n=>`In ${n} days`, now:"Under way", src:"Source",
      nT:"What matters now", nD:"Few news items, chosen for what they change in our work.", why:"Why it matters", read:s=>`Read on ${s} ↗`, also:"The Braze acquisition is tracked in", alsoL:"Braze news", st:{disponible:"Available",parcial:"Partly available",beta:"Beta",anunciado:"Planned"} },
    fr:{ locale:"fr-FR", dT:"Dates à retenir", dD:"Changements datés qui touchent nos projets et nos clients, et ce qu’il faut faire avant.", act:"Agir", today:"Aujourd’hui", tomorrow:"Demain", inD:n=>`Dans ${n} jours`, now:"En cours", src:"Source",
      nT:"Ce qui compte maintenant", nD:"Peu d’actualités, choisies pour ce qu’elles changent dans notre travail.", why:"Pourquoi c’est important", read:s=>`Lire sur ${s} ↗`, also:"Le rachat de Braze est suivi dans", alsoL:"Actualités Braze", st:{disponible:"Disponible",parcial:"Disponible en partie",beta:"Bêta",anunciado:"Prévu"} },
    it:{ locale:"it-IT", dT:"Date da segnare", dD:"Cambiamenti con una data che toccano i nostri progetti e clienti, e cosa fare prima.", act:"Agire", today:"Oggi", tomorrow:"Domani", inD:n=>`Tra ${n} giorni`, now:"In corso", src:"Fonte",
      nT:"Cosa conta adesso", nD:"Poche notizie, scelte per ciò che cambiano nel nostro lavoro.", why:"Perché ci interessa", read:s=>`Leggi su ${s} ↗`, also:"L’acquisizione di Braze si segue in", alsoL:"Attualità Braze", st:{disponible:"Disponibile",parcial:"Disponibile in parte",beta:"Beta",anunciado:"Previsto"} }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const X = l => TX[l] || TX.es, tr = (o,l) => (o||{})[l] || (o||{}).es || "";
  const at = d => new Date(d + "T12:00:00Z");
  const day = (d,l,o) => at(d).toLocaleDateString(X(l).locale, Object.assign({timeZone:"UTC"}, o)).replace(".", "");
  const today = () => new Date().toLocaleDateString("sv-SE", {timeZone:"Europe/Madrid"});
  const upcoming = list => (list || []).filter(f => (f.until || f.date) >= today()).sort((a,b) => a.date.localeCompare(b.date));

  function dates(box, list, lang, max){
    const T = X(lang), items = upcoming(list).slice(0, max || 5), short = {day:"numeric", month:"short"};
    box.hidden = !items.length;
    if(!items.length){ box.innerHTML = ""; return; }
    const left = f => { const n = Math.round((at(f.date) - at(today())) / 864e5); return n < 0 ? T.now : n === 0 ? T.today : n === 1 ? T.tomorrow : T.inD(n); };
    box.innerHTML = `<div class="wrap"><div class="dates-head"><h2>${T.dT}</h2><p>${T.dD}</p></div>
      <ol class="dline" style="--n:${items.length}">${items.map(f => `<li class="dstop${f.tipo==="accion"?" act":""}"><i class="hex" aria-hidden="true"></i>
        <span class="day num">${day(f.date,lang,short)}</span>
        <span class="left">${f.tipo==="accion"?`<b>${T.act}</b>`:""}${left(f)}</span>
        <h3>${esc(tr(f.title,lang))}</h3><p>${esc(tr(f.do,lang))}</p>
        <a href="${esc(f.url)}" target="_blank" rel="noopener">${T.src}: ${esc(f.source)} ↗</a></li>`).join("")}</ol></div>`;
  }

  const order = list => (list || []).slice().sort((a,b) => (!!b.destacada - !!a.destacada) || (b.date||"").localeCompare(a.date||""));
  const meta = (n,l) => `<div class="meta"><span class="area">${esc(n.area)}</span>${n.status?`<span class="pill ${esc(n.status)}">${esc(X(l).st[n.status]||n.status)}</span>`:""}<span>${day(n.date,l,{day:"numeric",month:"long",year:"numeric"})}</span></div>`;
  const body = (n,l) => `${meta(n,l)}<h3>${esc(tr(n.title,l))}</h3><p><b>${X(l).why}.</b> ${esc(tr(n.why,l))}</p>
      <a class="go" href="${esc(n.url)}" target="_blank" rel="noopener">${X(l).read(esc(n.source))}</a>`;
  const short = (list, l, max) => order(list).slice(0, max).map(n => `<article class="pick">${body(n,l)}</article>`).join("");
  function ilus(n, base){
    const cat = ["producto","casos","mercado","eventos","corporativo"].includes(n.cat) ? n.cat : "mercado";
    let h = 0; for(const c of String(n.url||"")) h = (h*31 + c.charCodeAt(0)) >>> 0;
    return `${base}assets/ilustraciones/${cat}-${h%3+1}.svg`;
  }
  function news(box, list, lang, base){
    const T = X(lang), items = order(list);
    box.hidden = !items.length;
    if(!items.length){ box.innerHTML = ""; return; }
    const [first, ...rest] = items;
    box.innerHTML = `<div class="wrap"><div class="picks-head"><h2>${T.nT}</h2><p>${T.nD}</p></div>
      <article class="top-pick"><div class="pic" aria-hidden="true" style="background-image:url('${esc(first.image||ilus(first,base))}')"></div><div>${body(first,lang)}</div></article>
      <div class="pgrid">${rest.map(n => `<article class="pick">${body(n,lang)}</article>`).join("")}</div>
      <p class="also">${T.also} <a href="${base}braze/actualidad/">${T.alsoL}</a>.</p></div>`;
  }
  window.Radar = {dates, news, short};
})();
