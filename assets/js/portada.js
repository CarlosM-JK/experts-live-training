/* Portadas de cada herramienta (braze/, salesforce/): idioma, Chroco, la ruta de las
   próximas dos semanas, la agenda, las releases y la actualidad.
   Los datos van dentro de cada página (los inserta scripts/build_site.py y quedan cifrados);
   este archivo solo contiene la lógica, sin datos. */
(function(){
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = id => document.getElementById(id);
  const DAY = 864e5;

  function start(cfg){
    const I18N = cfg.I18N;
    let LANG = "es";
    try { const s = localStorage.getItem("blt-lang"); if (I18N[s]) LANG = s; else { const n=(navigator.language||"").slice(0,2); if (I18N[n]) LANG = n; } } catch(e) {}
    const T = () => I18N[LANG];
    const tr = o => (o||{})[LANG] || (o||{}).es || "";
    const todayKey = () => new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Madrid"});
    const mon = (m,style) => new Intl.DateTimeFormat(T().locale,{month:style||"short",timeZone:"UTC"}).format(new Date(Date.UTC(2026,m-1,15))).replace(".","");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---- Ruta: los próximos 14 días, cada sesión en su día ---- */
    function renderRoute(first){
      const box = $("route"); if(!box) return;
      const tk = todayKey(), t0 = Date.parse(tk+"T00:00:00Z");
      const list = cfg.sessions().filter(e => e.ts >= Date.now() - 36e5).sort((a,b)=>a.ts-b.ts);
      const byDay = {};
      list.forEach(e => { const k = Math.round((Date.UTC(e.y,e.m-1,e.d)-t0)/DAY); if(k>=0 && k<14) (byDay[k]=byDay[k]||[]).push(e); });
      let n = 0, html = "";
      const free = [-1,-1,-1]; let deep = false;
      for(let k=0;k<14;k++){
        const d = new Date(t0 + k*DAY), dow = d.getUTCDay(), evs = byDay[k] || [];
        const cls = ["day"]; if(dow===0||dow===6) cls.push("we"); if(k===0) cls.push("today"); if(k>=12) cls.push("end"); if(evs.length) cls.push("has");
        let stop = "";
        if(evs.length){
          /* Cada etiqueta ocupa dos días; se reparte entre dos alturas para que no se pisen */
          const e = evs[0]; n++;
          const a = k>=12 ? k-2 : k, b = k>=12 ? k : k+1;
          let lv = free.findIndex(x => x < a), tight = "";
          if(lv < 0){ lv = free.indexOf(Math.min(...free)); tight = " tight"; free[lv] = k; } else free[lv] = b;
          if(lv === 2) deep = true;
          const side = ["near","far","deep"][lv] + tight;
          stop = `<a class="stop ${side}${n===1?" next":""}" href="${esc(e.url)}" target="_blank" rel="noopener" style="--i:${k}">
            <span class="node hex" aria-hidden="true"></span>
            <span class="lbl"><b class="num">${e.hh}</b> ${esc(e.title)}${evs.length>1?` <small>${T().more(evs.length-1)}</small>`:""}</span></a>`;
        }
        html += `<li class="${cls.join(" ")}"><span class="tick"><small>${k===0?T().today:T().dow[dow]}</small><b class="num">${d.getUTCDate()}</b></span>${stop}</li>`;
      }
      box.innerHTML = html;
      box.classList.toggle("empty-route", !n);
      box.classList.toggle("three", deep);
      box.dataset.empty = T().routeEmpty;
      if(first && !reduce){ box.classList.add("draw"); requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add("drawn"))); }
      else box.classList.add("drawn");
    }

    /* ---- Agenda: las seis siguientes ---- */
    function renderAgenda(){
      const el = $("sessions"); if(!el) return;
      const list = cfg.sessions().filter(e => e.ts >= Date.now() - 36e5).sort((a,b)=>a.ts-b.ts).slice(0,6);
      el.innerHTML = list.length ? list.map(e => `
        <a class="arow" href="${esc(e.url)}" target="_blank" rel="noopener">
          <span class="date"><b class="num">${e.d}</b><span>${T().dow[e.dow]} ${mon(e.m)}</span></span>
          <span class="what"><span class="ttl">${esc(e.title)}</span>
            <span class="meta"><span class="area" style="--c:var(${e.c||"--a-"+e.area})">${esc(T().areas[e.area]||"")}</span><span>${esc(e.type)}</span></span></span>
          <span class="time num">${e.hh}</span>
        </a>`).join("") : `<div class="empty">${T().noSessions}</div>`;
    }

    /* ---- Releases: los cuatro últimos lanzamientos, con su volumen ---- */
    function highlights(r){
      const notes = cfg.relnotes && cfg.relnotes();
      const pick = notes && notes.destacados && notes.destacados[r.date];
      if(pick && pick.length) return pick.map(id=>r.items.find(i=>i.id===id)).filter(Boolean).slice(0,2);
      const cnt = {}; r.items.forEach(i=>cnt[i.section]=(cnt[i.section]||0)+1);
      const secs = Object.keys(cnt).filter(x=>!/^(sdk|partnerships)/i.test(x)).sort((a,b)=>cnt[b]-cnt[a]);
      const out = [];
      for(const sec of secs){ const it=r.items.find(i=>i.section===sec&&i.label==="ga")||r.items.find(i=>i.section===sec); if(it) out.push(it); if(out.length===2) break; }
      return out;
    }
    function renderReleases(){
      const box = $("relList"); if(!box || !cfg.releases) return;
      const R = cfg.releases(), rs = (R && R.releases || []).slice(0,4);
      if(!rs.length){ box.innerHTML = [0,1,2].map(()=>`<div class="rrow sk" aria-hidden="true"><span></span><span></span><span></span></div>`).join(""); return; }
      const max = Math.max(...rs.map(r=>r.items.length));
      box.innerHTML = rs.map((r,k)=>{
        const d = new Date(r.date+"T12:00:00Z");
        const m = d.toLocaleDateString(T().locale,{month:"long",timeZone:"UTC"});
        return `<a class="rrow${k===0?" latest":""}" href="releases/#${r.date}">
          <span class="when"><b>${esc(m)}</b><span class="num">${d.getUTCDate()} ${mon(d.getUTCMonth()+1)} ${d.getUTCFullYear()}</span>${k===0?`<em>${T().s2latest}</em>`:""}</span>
          <span class="hl"><small>${T().s2hl}</small>${highlights(r).map(i=>`<span>${esc(i.title)}</span>`).join("")}</span>
          <span class="vol"><b class="num">${r.items.length}</b><small>${T().s2nov}</small><i style="--w:${Math.round(r.items.length/max*100)}%"></i></span></a>`;
      }).join("");
    }

    /* ---- Actualidad: una noticia abierta y el resto en lista (sin rotación automática) ---- */
    const CATS = ["producto","casos","mercado","eventos","corporativo","salesforce"];
    function ilus(it){
      const cat = CATS.includes(it.cat) ? it.cat : "mercado";
      let h = 0; for(const ch of String(it.url||tr(it.title)||"")) h=(h*31+ch.charCodeAt(0))>>>0;
      return `${cfg.base}assets/ilustraciones/${cat}-${h%3+1}.svg`;
    }
    let fNews = "all", iNews = 0;
    const fmtDate = iso => new Date(iso+"T12:00:00Z").toLocaleDateString(T().locale,{day:"numeric",month:"long",timeZone:"UTC"});
    function newsItems(){
      const A = cfg.act && cfg.act(); if(!A) return [];
      const news = (A.noticias||[]).map(n => Object.assign({kind:"news"}, n));
      const sf = ((A.salesforce||{}).items||[]).map(n => Object.assign({kind:"sf", cat:"salesforce"}, n));
      const all = fNews==="news" ? news : fNews==="sf" ? sf : news.concat(sf);
      return all.sort((a,b) => (b.date||"").localeCompare(a.date||"")).slice(0,6);
    }
    function renderNews(){
      const sec = $("actualidad"); if(!sec || !cfg.act) return;
      const A = cfg.act();
      if(!A || !((A.noticias||[]).length || ((A.salesforce||{}).items||[]).length)){ sec.hidden = true; return; }
      sec.hidden = false;
      const items = newsItems(); if(iNews >= items.length) iNews = 0;
      const ch = $("chips");
      ch.innerHTML = ["all","news","sf"].map((f,k) => `<button type="button" class="chip" data-f="${f}" aria-pressed="${f===fNews}">${T().filters[k]}</button>`).join("");
      ch.querySelectorAll("button").forEach(b => b.onclick = () => {
        if(fNews === b.dataset.f) return;
        fNews = b.dataset.f; iNews = 0;
        ch.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x===b));
        Motion.flip($("headlines"), "li[data-k]", () => renderStory(items0()));
      });
      renderStory(items);
    }
    const items0 = () => { const l = newsItems(); if(iNews >= l.length) iNews = 0; return l; };
    /* dir: 1 al avanzar en la lista, -1 al volver; sin dir se redibuja también la lista */
    function renderStory(items, dir){
      const it = items[iNews]; if(!it) return;
      const badge = it.kind==="sf" ? `<span class="badge">${esc(T().st[it.status]||it.status||"")}</span>` : `<span class="cat">${esc(T().cats[it.cat]||it.cat||"")}</span>`;
      const body = it.kind==="sf" ? `<p>${esc(tr(it.text))}</p>` : `<p class="why"><b>${T().why}.</b> ${esc(tr(it.why))}</p>`;
      $("story").innerHTML = `<div class="pic" style="background-image:url('${esc(it.image||ilus(it))}')" role="presentation"></div>
        <div class="txt"><div class="tags">${badge}<span class="src">${fmtDate(it.date)}, ${esc(it.source||"")}</span></div>
        <h3>${esc(tr(it.title))}</h3>${body}
        ${it.url?`<a class="more" href="${esc(it.url)}" target="_blank" rel="noopener">${T().readMore}</a>`:""}</div>`;
      if(dir){
        $("headlines").querySelectorAll("button").forEach(b => b.setAttribute("aria-current", +b.dataset.k===iNews));
        [...$("story").children].forEach(c => Motion.slide(c, dir));
        return;
      }
      $("headlines").innerHTML = items.map((x,k) => `<li data-k="${esc(x.url||tr(x.title))}"><button type="button" data-k="${k}" aria-current="${k===iNews}">
        <span class="src">${fmtDate(x.date)}</span><span class="h">${esc(tr(x.title))}</span></button></li>`).join("");
      $("headlines").querySelectorAll("button").forEach(b => b.onclick = () => { const k = +b.dataset.k, d = Math.sign(k - iNews); if(d){ iNews = k; renderStory(items, d); } });
    }

    /* ---- Chroco: normal → dudando → normal → idea → contento ---- */
    (function mood(){
      const el = $("chroco"); if(!el) return;
      const seq = [["normal",2600],["doubt",3200],["normal",1800],["idea",3000],["happy",2200]];
      let k = 0;
      (function tick(){ el.dataset.mood = seq[k][0]; setTimeout(()=>{ k=(k+1)%seq.length; tick(); }, seq[k][1]); })();
    })();

    function renderAll(first){
      document.documentElement.lang = LANG;
      document.querySelectorAll("[data-t]").forEach(el => { const v=T()[el.dataset.t]; if(typeof v==="string") el.textContent = v; });
      document.querySelectorAll("[data-t-title]").forEach(el => el.title = T()[el.dataset.tTitle]);
      document.querySelectorAll("[data-t-aria]").forEach(el => el.setAttribute("aria-label", T()[el.dataset.tAria]));
      document.querySelectorAll(".hub-langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang===LANG));
      renderRoute(first); renderAgenda(); renderReleases(); renderNews();
      if(cfg.extra) cfg.extra(LANG);   /* bloques propios de una portada */
    }
    document.querySelectorAll(".hub-langs button").forEach(b => b.onclick = () => { LANG=b.dataset.lang; try{localStorage.setItem("blt-lang",LANG);}catch(e){} renderAll(false); });
    renderAll(true);

    /* Vista previa local: si la página no lleva los datos insertados, los lee de data/ */
    const need = cfg.need ? cfg.need() : {};
    Object.keys(need).filter(u=>need[u]).forEach(u => fetch(u).then(r=>r.json()).then(j=>{ cfg.load[u](j); renderAll(false); }).catch(()=>{}));
  }
  window.Portada = { start, esc };
})();
