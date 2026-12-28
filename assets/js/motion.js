/* Experts Iberia · microinteracciones compartidas (estilos en assets/css/motion.css, normas en DESIGN.md).
   Funcionan solas: pulsación de botones, indicador deslizante (data-ind), luz bajo el ratón y entrada de página.
   Se llaman desde cada página:
     Motion.stats(el, [[cifra, etiqueta], …])   cifras que cuentan hasta su valor
     Motion.count(el, texto)                    igual, para un texto con cifras dentro
     Motion.slide(el, dir)                      entra por la derecha (1) o por la izquierda (-1)
     Motion.flip(caja, selector, cambio)        ejecuta «cambio» y deja ver cómo se mueve cada [data-k]
     Motion.morph(path, d)                      un trazo SVG se transforma en otro con la misma estructura
   Todas se pueden interrumpir (parten de lo que se ve en ese instante) y respetan prefers-reduced-motion. */
(function(){
  "use strict";
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => mq.matches || !Element.prototype.animate;
  const EASE = "cubic-bezier(.2,.7,.2,1)", SPRING = "cubic-bezier(.34,1.56,.64,1)";
  const out = t => 1 - Math.pow(1 - t, 3);
  const stop = (el, id) => el.getAnimations().forEach(a => { if(a.id === id) a.cancel(); });

  /* Recorre de 0 a 1; una llamada nueva sobre la misma clave sustituye a la anterior */
  const runs = new WeakMap();
  function tween(key, ms, step){
    cancelAnimationFrame(runs.get(key));
    const t0 = performance.now();
    (function tick(){
      const t = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
      step(out(t));
      if(t < 1) runs.set(key, requestAnimationFrame(tick));
    })();
  }

  /* ---- Pulsación: se encoge unos píxeles y vuelve con rebote ---- */
  const PRESS = "button:not(:disabled),.btn";
  let held = null;
  function squeeze(el){ const w = el.offsetWidth || 100; return Math.max(.88, 1 - 6 / w); }
  function release(){
    const el = held; held = null;
    if(!el || !el.isConnected) return;
    const from = Math.min(parseFloat(getComputedStyle(el).scale) || 1, (1 + squeeze(el)) / 2);
    stop(el, "press");
    el.animate([{scale:from},{scale:1}], {duration:320, easing:SPRING, id:"press"});
  }
  document.addEventListener("pointerdown", ev => {
    if(still() || ev.button) return;
    const el = ev.target.closest && ev.target.closest(PRESS); if(!el) return;
    const from = parseFloat(getComputedStyle(el).scale) || 1;
    stop(el, "press"); held = el;
    el.animate([{scale:from},{scale:squeeze(el)}], {duration:90, easing:"ease-out", fill:"forwards", id:"press"});
  });
  ["pointerup","pointercancel","dragend","blur"].forEach(n => addEventListener(n, release));
  document.addEventListener("click", ev => {            /* con teclado también se nota */
    if(ev.detail || still()) return;
    const el = ev.target.closest && ev.target.closest(PRESS);
    if(el){ held = el; release(); }
  });

  /* ---- Indicador deslizante: sigue al elemento activo de cada [data-ind] ---- */
  const ACTIVE = '[aria-pressed="true"],[aria-selected="true"],[aria-current="true"]';
  const seen = new WeakMap();
  const ro = window.ResizeObserver ? new ResizeObserver(queue) : null;
  function place(box){
    let ind = box.querySelector(":scope > .ind"), st = seen.get(box), fresh = false;
    if(!ind){
      ind = document.createElement(/^(OL|UL)$/.test(box.tagName) ? "li" : "span");
      ind.className = "ind"; ind.setAttribute("aria-hidden","true"); ind.setAttribute("role","presentation");
      box.append(ind); fresh = true;
      if(!st && ro) ro.observe(box);
    }
    const on = [...box.querySelectorAll(ACTIVE)].find(e => e !== ind);
    ind.hidden = !on; box.classList.toggle("has-ind", !!on);
    if(!on){ seen.delete(box); return; }
    const g = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight].join();
    const id = on.dataset.lang || on.dataset.c || on.dataset.f || on.dataset.s || on.dataset.k || on.id;
    if(!fresh && st && st.g === g && st.id === id) return;
    /* Solo se desliza al cambiar de elemento; si cambia el tamaño o el idioma, se recoloca sin más */
    const glide = !fresh && st && st.id !== id && !still();
    ind.classList.toggle("now", !glide);
    ind.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`;
    ind.style.width = on.offsetWidth + "px"; ind.style.height = on.offsetHeight + "px";
    seen.set(box, {g, id});
    if(glide && box.scrollWidth > box.clientWidth + 1) box.scrollTo({left:on.offsetLeft - 24, behavior:"smooth"});
  }
  let queued = false;
  function queue(){ if(queued) return; queued = true; requestAnimationFrame(() => { queued = false; document.querySelectorAll("[data-ind]").forEach(place); }); }
  new MutationObserver(queue).observe(document.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:["aria-pressed","aria-selected","aria-current"]});
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();

  /* ---- Luz bajo el ratón ---- */
  const SPOT = "a.tool,.arow,.rrow,.ev,.voz,.pick,a.card,.hero";
  if(matchMedia("(hover:hover)").matches) document.addEventListener("pointermove", ev => {
    for(let el = ev.target.closest && ev.target.closest(SPOT); el; el = el.parentElement && el.parentElement.closest(SPOT)){
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (ev.clientX - r.left) + "px"); el.style.setProperty("--my", (ev.clientY - r.top) + "px");
    }
  }, {passive:true});

  /* ---- Cifras ---- */
  const shown = new WeakMap(), NUM = /\d+/g;
  function count(el, text, ms){
    text = String(text);
    const to = (text.match(NUM) || []).map(Number), was = shown.get(el);
    if(was && was.text === text) return;
    let vis = el.querySelector(":scope > [aria-hidden]"), say = el.querySelector(":scope > .sr-only");
    if(!vis){ el.textContent = ""; vis = document.createElement("span"); vis.setAttribute("aria-hidden","true"); vis.append(""); say = document.createElement("span"); say.className = "sr-only"; el.append(vis, say); }
    say.textContent = text;                              /* el lector de pantalla recibe solo el valor final */
    const node = vis.firstChild || vis.appendChild(document.createTextNode(""));
    const from = was && was.now.length === to.length ? was.now : to.map(() => 0);
    const st = {text, now:from.slice()}; shown.set(el, st);
    const paint = p => { let i = 0; st.now = to.map((n,k) => Math.round(from[k] + (n - from[k]) * p)); node.nodeValue = text.replace(NUM, () => st.now[i++]); };
    if(still() || !text || !was && !ms || from.join() === to.join()){ cancelAnimationFrame(runs.get(el)); paint(1); return; }
    tween(el, ms || 380, paint);
  }
  function stats(box, rows){
    if(box.children.length !== rows.length) box.innerHTML = rows.map(() => '<div class="stat"><b class="num"></b><span></span></div>').join("");
    rows.forEach(([n, label], i) => { const s = box.children[i]; count(s.firstChild, n, 800); s.lastChild.textContent = label; });
  }

  /* ---- Dirección: avanzar entra por la derecha; volver, por la izquierda ---- */
  function slide(el, dir){
    if(!el || !dir || still()) return;
    if(el.parentElement) el.parentElement.classList.add("slide-box");
    stop(el, "slide");
    el.animate([{translate:(dir > 0 ? 44 : -44) + "px 0", opacity:0},{translate:"0 0", opacity:1}], {duration:280, easing:EASE, id:"slide"});
  }

  /* ---- Reordenar: cada fila viaja de donde estaba a donde queda ----
     «sel» no debe seleccionar elementos anidados entre sí. */
  function flip(box, sel, change){
    if(still()){ change(); return; }
    box.classList.add("flip-box");
    box.querySelectorAll(":scope > .ghost").forEach(g => g.remove());
    const vh = innerHeight, near = r => r.bottom > -200 && r.top < vh + 200, before = new Map();
    box.querySelectorAll(sel).forEach(el => { const r = el.getBoundingClientRect(); before.set(el.dataset.k, {r, el, o:+getComputedStyle(el).opacity}); });
    change();
    const base = box.getBoundingClientRect(), now = [...box.querySelectorAll(sel)], cap = v => Math.max(-420, Math.min(420, v));
    now.forEach(el => stop(el, "flip"));
    const rects = now.map(el => el.getBoundingClientRect());
    now.forEach((el, i) => {
      const a = before.get(el.dataset.k), r = rects[i]; before.delete(el.dataset.k);
      if(!near(r)) return;
      if(!a){ el.animate([{opacity:0, translate:"0 10px"},{}], {duration:260, easing:EASE, id:"flip"}); return; }
      const dx = cap(a.r.left - r.left), dy = cap(a.r.top - r.top);
      if(Math.abs(dx) > .5 || Math.abs(dy) > .5) el.animate([{translate:`${dx}px ${dy}px`},{translate:"0 0"}], {duration:340, easing:EASE, id:"flip"});
    });
    /* Lo que sale se desvanece en su sitio en lugar de desaparecer de golpe */
    let n = 0;
    before.forEach(({r, el, o}) => {
      if(!near(r) || n++ > 11) return;
      const g = el.cloneNode(true); g.classList.add("ghost"); g.removeAttribute("id"); g.inert = true; g.setAttribute("aria-hidden","true");
      g.querySelectorAll("[id]").forEach(x => x.removeAttribute("id"));
      Object.assign(g.style, {left:(r.left - base.left) + "px", top:(r.top - base.top) + "px", width:r.width + "px", height:r.height + "px"});
      box.append(g);
      g.animate([{opacity:o},{opacity:0, scale:.98}], {duration:150, easing:"ease-out", fill:"forwards"}).onfinish = () => g.remove();
    });
  }

  /* ---- Un icono se transforma en otro ---- */
  const FIG = /-?\d*\.?\d+/g;
  function morph(path, d){
    if(path.dataset.to === d) return;
    path.dataset.to = d;
    const a = path.getAttribute("d").match(FIG).map(Number), b = d.match(FIG).map(Number);
    if(still() || a.length !== b.length){ cancelAnimationFrame(runs.get(path)); path.setAttribute("d", d); return; }
    tween(path, 260, p => { let i = 0; path.setAttribute("d", d.replace(FIG, () => { const v = a[i] + (b[i] - a[i]) * p; i++; return +v.toFixed(2); })); });
  }

  /* ---- Entrada de página: según se avance o se retroceda en el menú ---- */
  const depth = p => { const s = p.replace(/index\.html$/, "").split("/").filter(Boolean); let n = 0;
    s.forEach(x => { n += /^(braze|salesforce|adobe)$/.test(x) ? 10 : x === "sesiones" ? 1 : x === "releases" ? 2 : x === "actualidad" ? 3 : 0; }); return n; };
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest("a[href]");
    if(!a || a.target === "_blank" || a.origin !== location.origin || a.pathname === location.pathname || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    try { sessionStorage.setItem("hub-dir", String(Math.sign(depth(a.pathname) - depth(location.pathname)))); } catch(e) {}
  });
  try { const dir = +sessionStorage.getItem("hub-dir"); sessionStorage.removeItem("hub-dir"); if(dir) slide(document.querySelector("main"), dir); } catch(e) {}

  window.Motion = {stats, count, slide, flip, morph, still};
})();
