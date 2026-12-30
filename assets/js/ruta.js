/* La ruta: las sesiones en horario ES de los próximos 14 días, cada una en su día (estilos en assets/css/ruta.css).
     Ruta.render(caja, sesiones, idioma, texto)
       sesiones: [{title, url, ts, y, m, d, hh}] · texto: de dónde salen, a la derecha del título
   Los datos van dentro de cada página; aquí solo está la lógica. */
(function(){
  "use strict";
  const TX = {
    es:{ t:"Las próximas dos semanas", today:"Hoy", empty:"No hay sesiones en horario ES en los próximos 14 días.", more:n=>`+${n} más`, dow:["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"] },
    en:{ t:"The next two weeks", today:"Today", empty:"No sessions in Spain hours in the next 14 days.", more:n=>`+${n} more`, dow:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"] },
    fr:{ t:"Les deux prochaines semaines", today:"Aujourd'hui", empty:"Aucune session en horaire Espagne dans les 14 prochains jours.", more:n=>`+${n} autres`, dow:["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"] },
    it:{ t:"Le prossime due settimane", today:"Oggi", empty:"Nessuna sessione in orario Spagna nei prossimi 14 giorni.", more:n=>`+${n} altre`, dow:["Dom","Lun","Mar","Mer","Gio","Ven","Sab"] }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const DAY = 864e5;

  function render(sec, sessions, lang, sub){
    const T = TX[lang] || TX.es, first = sec.hidden;
    const t0 = Date.parse(new Date().toLocaleDateString("sv-SE", {timeZone:"Europe/Madrid"}) + "T00:00:00Z");
    const byDay = {};
    sessions.filter(e => e.ts >= Date.now() - 36e5).sort((a,b) => a.ts - b.ts)
      .forEach(e => { const k = Math.round((Date.UTC(e.y,e.m-1,e.d) - t0) / DAY); if(k >= 0 && k < 14) (byDay[k] = byDay[k] || []).push(e); });
    let n = 0, html = "", deep = false;
    const free = [-1,-1,-1];
    for(let k = 0; k < 14; k++){
      const d = new Date(t0 + k*DAY), dow = d.getUTCDay(), evs = byDay[k] || [];
      const cls = ["rday"]; if(dow===0 || dow===6) cls.push("we"); if(k===0) cls.push("today"); if(k>=12) cls.push("end"); if(evs.length) cls.push("has");
      let stop = "";
      if(evs.length){
        /* Cada etiqueta ocupa dos días; se reparte entre tres alturas para que no se pisen */
        const e = evs[0]; n++;
        const a = k>=12 ? k-2 : k, b = k>=12 ? k : k+1;
        let lv = free.findIndex(x => x < a), tight = "";
        if(lv < 0){ lv = free.indexOf(Math.min(...free)); tight = " tight"; free[lv] = k; } else free[lv] = b;
        if(lv === 2) deep = true;
        stop = `<a class="rstop ${["near","far","deep"][lv]}${tight}${n===1?" next":""}" href="${esc(e.url)}" target="_blank" rel="noopener" style="--i:${k}">
          <span class="rnode hex" aria-hidden="true"></span>
          <span class="rlbl"><b class="num">${esc(e.hh)}</b> ${esc(e.title)}${evs.length>1?` <small>${T.more(evs.length-1)}</small>`:""}</span></a>`;
      }
      html += `<li class="${cls.join(" ")}"><span class="rtick"><small>${k===0?T.today:T.dow[dow]}</small><b class="num">${d.getUTCDate()}</b></span>${stop}</li>`;
    }
    const draw = first && !Motion.still();
    sec.innerHTML = `<div class="wrap"><div class="route-head"><h2 id="routeT">${T.t}</h2><p>${esc(sub)}</p></div>
      <div class="route-scroll"><ol class="route-track${n?"":" empty-route"}${deep?" three":""}${draw?" draw":""}" data-empty="${esc(T.empty)}">${html}</ol></div></div>`;
    sec.hidden = false;
    if(draw) requestAnimationFrame(() => requestAnimationFrame(() => sec.querySelector(".route-track").classList.add("drawn")));
  }
  window.Ruta = {render};
})();
