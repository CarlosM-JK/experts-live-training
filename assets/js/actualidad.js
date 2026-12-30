/* Página «Actualidad» de cada herramienta (braze/, salesforce/, adobe/). Las tres son la misma página:
   fechas que marcar, noticias, seguimiento de la compra (solo Braze) y «Voces del sector».
     Actualidad.start({tool, name, lead, fuente, datos, voces, news, compra})
   fuente y voces son las direcciones de los datos para la vista previa local. En la web publicada los datos
   van dentro de cada página, cifrados; aquí solo está la lógica. Un apartado sin contenido no se muestra. */
(function(){
  "use strict";
  const TX = {
    es:{ locale:"es-ES", home:"Inicio", skip:"Ir al contenido", nav1:"Formación", nav2:"Producto", nav3:"Actualidad", soon:"Próximamente", title:n=>`Actualidad ${n}`,
      noData:"Todavía no hay publicaciones. Llegarán con la próxima selección.", src:(n,d)=>`Selección de ${n} Experts Iberia · Actualizado el ${d}` },
    en:{ locale:"en-GB", home:"Home", skip:"Skip to content", nav1:"Training", nav2:"Product", nav3:"News", soon:"Coming soon", title:n=>`${n} news`,
      noData:"No posts yet. They will arrive with the next selection.", src:(n,d)=>`Selected by ${n} Experts Iberia · Updated on ${d}` },
    fr:{ locale:"fr-FR", home:"Accueil", skip:"Aller au contenu", nav1:"Formation", nav2:"Produit", nav3:"Actualités", soon:"Bientôt", title:n=>`Actualités ${n}`,
      noData:"Pas encore de publications. Elles arriveront avec la prochaine sélection.", src:(n,d)=>`Sélection de ${n} Experts Iberia · Mis à jour le ${d}` },
    it:{ locale:"it-IT", home:"Home", skip:"Vai al contenuto", nav1:"Formazione", nav2:"Prodotto", nav3:"Attualità", soon:"Prossimamente", title:n=>`Attualità ${n}`,
      noData:"Ancora nessuna pubblicazione. Arriveranno con la prossima selezione.", src:(n,d)=>`Selezione di ${n} Experts Iberia · Aggiornato il ${d}` }
  };
  const $ = id => document.getElementById(id);

  function start(cfg){
    const mismo = cfg.fuente.endsWith("/actualidad.json");   /* en Braze, noticias y voces comparten archivo */
    let datos = cfg.datos, voces = mismo ? datos : cfg.voces, LANG = "es";
    try { const s = localStorage.getItem("blt-lang"); if(TX[s]) LANG = s; else { const n = (navigator.language||"").slice(0,2); if(TX[n]) LANG = n; } } catch(e) {}
    function render(){
      const T = TX[LANG], text = Object.assign({}, T, {title:T.title(cfg.name), lead:cfg.lead[LANG]});
      document.documentElement.lang = LANG;
      document.querySelectorAll("[data-t]").forEach(el => el.textContent = text[el.dataset.t]);
      document.querySelectorAll("[data-t-title]").forEach(el => el.title = text[el.dataset.tTitle]);
      document.querySelectorAll(".hub-langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang===LANG));
      Radar.dates($("dates"), datos && datos.fechas, LANG, 5);
      Radar.news($("picks"), datos && datos.noticias, LANG, "../../", cfg.news);
      if(cfg.compra) Radar.track($("compra"), datos && datos.salesforce, LANG);
      Voces.section($("voces"), voces && voces.voces, cfg.tool, LANG, 4);
      $("noneBox").hidden = !datos || ["dates","picks","voces"].some(id => !$(id).hidden);
      $("src").textContent = datos && datos.updated ? T.src(cfg.name, new Date(datos.updated+"T12:00:00Z").toLocaleDateString(T.locale, {day:"numeric", month:"long", year:"numeric", timeZone:"UTC"})) : "";
    }
    document.querySelectorAll(".hub-langs button").forEach(b => b.onclick = () => { LANG = b.dataset.lang; try { localStorage.setItem("blt-lang", LANG); } catch(e) {} render(); });
    render();
    /* Enlaces a un apartado (#compra): se colocan cuando ya hay contenido */
    if(location.hash === "#compra" && cfg.compra && datos) requestAnimationFrame(() => $("compra").scrollIntoView());
    if(!datos) fetch(cfg.fuente).then(r => r.json()).then(j => { datos = j; if(mismo) voces = j; render(); }).catch(() => {});
    if(!voces && !mismo) fetch("../../data/actualidad.json").then(r => r.json()).then(j => { voces = j; render(); }).catch(() => {});
  }
  window.Actualidad = {start};
})();
