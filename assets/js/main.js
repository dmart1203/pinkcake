/* Rosa Pastel: interacciones.
   - Portada: la fachada se fija y, al bajar, entramos por la puerta.
   - Tu ciclo: la rueda gira según el día que corresponde a lo que estás leyendo.
   - La carta: cada mundo cambia de sabor con sus pastillas.
   Sin GSAP (o con movimiento reducido) todo sigue funcionando, solo que sin animar. */
(() => {
  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileMq = matchMedia('(max-width: 899px)');
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !!(gsap && ST) && !reduce;

  /* ---------------------------------------------------------- abierto o cerrado (hora de Lima) */
  const statusEl = $('#status');
  function updateStatus() {
    if (!statusEl) return;
    const now = new Date();
    const lima = new Date(now.getTime() + (now.getTimezoneOffset() - 300) * 60000); // Lima es UTC-5 todo el año
    const m = lima.getHours() * 60 + lima.getMinutes();
    const open = m >= 570 && m < 1260; // 9:30 a. m. a 9 p. m.
    statusEl.classList.toggle('is-open', open);
    statusEl.textContent = open
      ? 'Abierto ahora en Pueblo Libre'
      : m < 570 ? 'Hoy abrimos a las 9:30 a. m.' : 'Mañana abrimos a las 9:30 a. m.';
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------------------------------------------------------- menú */
  const nav = $('#nav');
  const toggle = $('.nav-toggle');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  d.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

  /* nav con fondo apenas se baja, y botón flotante de WhatsApp después de la portada */
  const sentinel = d.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
  d.body.prepend(sentinel);
  new IntersectionObserver(([en]) => nav.classList.toggle('is-solid', !en.isIntersecting)).observe(sentinel);

  const waFloat = $('.wa-float');
  const heroEl = $('#inicio');
  const visitCtas = $('.visit-ctas');
  let pastHero = false, atVisit = false;
  const syncFloat = () => waFloat.classList.toggle('is-shown', pastHero && !atVisit);
  new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting && en.boundingClientRect.top < 0; syncFloat(); }).observe(heroEl);
  if (visitCtas) new IntersectionObserver(([en]) => { atVisit = en.isIntersecting; syncFloat(); }).observe(visitCtas);

  /* ---------------------------------------------------------- scroll suave */
  let lenis = null;
  if (motion && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (motion) {
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
  }

  /* anclas: compensan la barra fija y cierran el menú en celular */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = d.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      setMenu(false);
      const offset = id === '#inicio' ? 0 : -(nav.offsetHeight - 1);
      if (lenis) lenis.scrollTo(target, { offset, duration: 1.2 });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? 'auto' : 'smooth' });
      if (id !== '#inicio') history.replaceState(null, '', id);
    });
  });

  /* ---------------------------------------------------------- la rueda del ciclo */
  const cycle = $('#ciclo');
  const rot = $('.wheel-rot');
  const dayLabel = $('#wheel-day');
  const phases = $$('.phase');
  const segs = $$('.seg');
  const STEP = 360 / 28;
  let shownDay = 0, activePhase = '', youDay = 0;
  const pointerAngle = () => (mobileMq.matches ? 180 : 270); // celular: abajo; escritorio: a la izquierda
  const rotFor = (D) => pointerAngle() - (D - 1) * STEP;
  let currentD = 1.5;

  const applyRot = (r) => rot && rot.setAttribute('transform', `rotate(${r.toFixed(2)})`);
  const proxy = { r: rotFor(currentD) };
  applyRot(proxy.r);
  const rotTo = motion
    ? gsap.quickTo(proxy, 'r', { duration: 0.7, ease: 'power3.out', onUpdate: () => applyRot(proxy.r) })
    : (r) => { proxy.r = r; applyRot(r); };

  function setDay(D, phaseId) {
    currentD = D;
    rotTo(rotFor(D));
    const day = Math.min(28, Math.max(1, Math.floor(D)));
    if (day !== shownDay) {
      shownDay = day;
      if (dayLabel) dayLabel.textContent = day === youDay ? `Hoy, día ${day}` : `Día ${day}`;
      segs.forEach((s) => s.classList.toggle('is-day', +s.dataset.day === day));
    }
    if (phaseId && phaseId !== activePhase) {
      activePhase = phaseId;
      cycle.dataset.active = phaseId;
    }
  }
  // los números quedan derechos justo donde está el puntero
  const dayTexts = $$('.day');
  function orientDays() {
    const k = -pointerAngle();
    dayTexts.forEach((t) => t.setAttribute('transform', `rotate(${(+t.dataset.a + k).toFixed(2)} ${t.getAttribute('x')} ${t.getAttribute('y')})`));
  }
  orientDays();
  setDay(currentD, 'menstruacion');
  mobileMq.addEventListener('change', () => { orientDays(); proxy.r = rotFor(currentD); applyRot(proxy.r); if (motion) rotTo(proxy.r); });

  const phaseST = {};
  if (motion) {
    // continuo: el puntero recorre de la mitad del primer día a la mitad del último de cada fase
    phases.forEach((ph) => {
      const d1 = +ph.dataset.d1, d2 = +ph.dataset.d2, id = ph.dataset.phase;
      phaseST[id] = ST.create({
        trigger: ph, start: () => (mobileMq.matches ? 'top 66%' : 'top 55%'), end: () => (mobileMq.matches ? 'bottom 66%' : 'bottom 55%'),
        onUpdate: (self) => setDay(d1 + 0.5 + self.progress * (d2 - d1), id),
        onToggle: (self) => { if (self.isActive) setDay(d1 + 0.5 + self.progress * (d2 - d1), id); },
      });
    });
  } else {
    // sin animación: salta a la mitad de cada fase cuando la fase ocupa el centro de la pantalla
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const ph = en.target, d1 = +ph.dataset.d1, d2 = +ph.dataset.d2;
        const mine = youDay && youDay >= d1 && youDay <= d2;
        setDay(mine ? youDay + 0.5 : (d1 + d2) / 2 + 0.5, ph.dataset.phase);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    phases.forEach((ph) => io.observe(ph));
  }

  /* ---------------------------------------------------------- tu día: la rueda se para donde estás */
  const form = $('#myday');
  if (form) {
    const dateIn = $('#myday-date'), lenIn = $('#myday-len');
    const errEl = $('#myday-error'), resEl = $('#myday-result');
    const DAY = 86400000;
    const localMidnight = (dt) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const today = localMidnight(new Date());
    dateIn.max = iso(today);
    dateIn.min = iso(new Date(today.getTime() - 365 * DAY));

    // día real de un ciclo de L días -> día equivalente en la rueda de 28:
    // la regla dura lo mismo, la fase lútea mide unos 14 días y lo que se estira o encoge es la folicular
    function toWheel(dReal, L) {
      if (dReal <= 5) return dReal;
      const ov = L - 14; // ovulación aproximada
      if (dReal >= ov) return Math.min(28, Math.max(6, dReal + 28 - L));
      const span = ov - 6; // días foliculares reales (del 6 a ov - 1)
      return span <= 0 ? 13 : Math.min(13, 6 + Math.floor(((dReal - 6) / span) * 8));
    }
    const showError = (msg) => {
      errEl.textContent = msg; errEl.hidden = !msg;
      dateIn.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    const phaseOf = (w) => phases.find((p) => w >= +p.dataset.d1 && w <= +p.dataset.d2);

    function scrollToDay(w) {
      const ph = phaseOf(w);
      if (!ph) return;
      const d1 = +ph.dataset.d1, d2 = +ph.dataset.d2, st = phaseST[ph.dataset.phase];
      if (st) {
        const p = Math.min(1, Math.max(0, (w - d1) / (d2 - d1)));
        const y = st.start + p * (st.end - st.start);
        if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: 'smooth' });
      } else {
        ph.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
        setDay(w + 0.5, ph.dataset.phase);
      }
    }

    function markYou(w) {
      segs.forEach((sg) => sg.classList.toggle('is-you', +sg.dataset.day === w));
      dayTexts.forEach((t, i) => t.classList.toggle('is-you', i + 1 === w));
      phases.forEach((ph) => {
        const mine = ph === phaseOf(w);
        let tag = $('.phase-you', ph);
        if (!tag) {
          tag = d.createElement('span'); tag.className = 'phase-you'; tag.textContent = 'Estás aquí';
          $('.phase-days', ph).after(tag);
        }
        tag.hidden = !mine;
      });
    }

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!dateIn.value) { showError('Elige la fecha en que empezó tu última regla.'); dateIn.focus(); return; }
      const [y, m, dd] = dateIn.value.split('-').map(Number);
      const diff = Math.round((today - new Date(y, m - 1, dd)) / DAY);
      if (diff < 0) { showError('La fecha no puede ser después de hoy.'); dateIn.focus(); return; }
      if (diff > 365) { showError('Pon una fecha de este último año.'); dateIn.focus(); return; }
      showError('');
      const L = +lenIn.value || 28;
      const dReal = (diff % L) + 1;
      const w = toWheel(dReal, L);
      youDay = w; shownDay = 0;
      markYou(w);

      const ph = phaseOf(w);
      const phaseName = $('h3', ph).textContent;
      const prods = $$('.pcard', ph).map((c) => ({ name: $('h4', c).textContent, wa: $('.link-wa', c).href }));
      const names = prods.map((x) => x.name.replace(/ para la menstruación$/, ''));
      const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}` : names[0];

      resEl.textContent = '';
      const p1 = d.createElement('p'); p1.className = 'myday-day';
      const b1 = d.createElement('b'); b1.textContent = `día ${dReal}`;
      const b2 = d.createElement('b'); b2.textContent = phaseName.charAt(0).toLowerCase() + phaseName.slice(1);
      p1.append('Hoy vas en el ', b1, ' de tu ciclo, en ', b2, '.');
      if (w !== dReal) { const sp = d.createElement('span'); sp.textContent = ` En la rueda de 28 días equivale al día ${w}.`; p1.append(sp); }
      const p2 = d.createElement('p'); p2.className = 'myday-tip';
      p2.textContent = `Te conviene: ${list}.`;
      resEl.append(p1, p2);
      if (diff >= L * 2) {
        const p3 = d.createElement('p'); p3.className = 'myday-note';
        p3.textContent = 'Como la fecha es de hace más de dos ciclos, el cálculo supone que tus ciclos son regulares.';
        resEl.append(p3);
      }
      const row = d.createElement('div'); row.className = 'myday-ctas';
      const go = d.createElement('button'); go.type = 'button'; go.className = 'btn btn-ghost'; go.textContent = 'Ver mi fase en la rueda';
      go.addEventListener('click', () => scrollToDay(w));
      const wa = d.createElement('a'); wa.className = 'btn btn-accent'; wa.href = prods[0].wa; wa.target = '_blank'; wa.rel = 'noopener';
      wa.innerHTML = '<svg class="ico"><use href="#i-wa"/></svg>';
      wa.append(`Pedir: ${prods[0].name.replace(/ para la menstruación$/, '')}`);
      row.append(go, wa);
      resEl.append(row);
      resEl.hidden = false;
      if (motion) gsap.from(resEl.children, { y: 14, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
      setDay(currentD, activePhase); // refresca la etiqueta si ya estás mirando tu día
    });
  }

  /* ---------------------------------------------------------- mundos de la carta */
  $$('.world[data-world]').forEach((world) => {
    const pills = $$('.pill', world);
    const img = $('.hero-prod', world);
    const name = $('.pick-name', world), desc = $('.pick-desc', world);
    const price = $('.pick-price', world), waBtn = $('.pick-wa', world);
    pills.forEach((p, i) => p.setAttribute('tabindex', i === 0 ? '0' : '-1'));

    function select(pill, focus) {
      if (pill.getAttribute('aria-selected') === 'true') return;
      pills.forEach((p) => { const on = p === pill; p.setAttribute('aria-selected', String(on)); p.setAttribute('tabindex', on ? '0' : '-1'); });
      if (focus) pill.focus();
      const swap = () => {
        img.src = pill.dataset.img; img.alt = pill.dataset.name;
        name.textContent = pill.dataset.name; desc.textContent = pill.dataset.desc;
        price.textContent = pill.dataset.price; waBtn.href = pill.dataset.wa;
      };
      if (!motion) { swap(); return; }
      gsap.timeline()
        .to(img, { scale: 0.82, rotate: -10, opacity: 0, duration: 0.22, ease: 'power2.in' })
        .add(swap)
        .fromTo(img, { scale: 0.82, rotate: 10, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' })
        .fromTo([name, desc, price], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }, '<');
    }
    pills.forEach((p, i) => {
      p.addEventListener('click', () => select(p));
      p.addEventListener('keydown', (ev) => {
        const k = ev.key;
        let j = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % pills.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + pills.length) % pills.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = pills.length - 1;
        if (j !== null) { ev.preventDefault(); select(pills[j], true); }
      });
    });
  });

  if (!motion) return;

  /* ---------------------------------------------------------- portada: entrada y puerta */
  const facade = $('#facade');
  if (!facade) return;
  const heroCopy = $('.hero-copy');
  const doorLight = $('.door-light');
  const overlays = $$('.facade-logo, .facade-banner, .facade-num, .facade-box, .facade-board', facade);

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from(heroCopy.children, { y: 34, opacity: 0, duration: 0.9, stagger: 0.09 })
    .from(facade, { y: 40, scale: 0.96, duration: 1.1 }, 0)
    .from(overlays, { opacity: 0, y: 8, duration: 0.6, stagger: 0.07 }, 0.35);

  // el centro del vidrio de la puerta, en % de la fachada
  const DOOR = { x: 0.499, y: 0.721 };
  const pinEl = $('.hero-pin');
  function doorShift() {
    // medimos contra la portada fijada (que queda pegada arriba), y quitamos la transformación actual;
    // la puerta es el origen de la escala, así que escalar no la mueve
    const r = facade.getBoundingClientRect(), p = pinEl.getBoundingClientRect();
    const tx = gsap.getProperty(facade, 'x') || 0, ty = gsap.getProperty(facade, 'y') || 0;
    const ox = r.left - p.left + r.width * DOOR.x - tx;
    const oy = r.top - p.top + r.height * DOOR.y - ty;
    return { x: window.innerWidth / 2 - ox, y: window.innerHeight * 0.5 - oy };
  }

  const heroTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero-pin', start: 'top top', end: () => '+=' + Math.round(window.innerHeight * (mobileMq.matches ? 1.5 : 1.8)),
      pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 10,
    },
  });
  // 1) nos acercamos a la puerta, 2) las hojas se abren hacia adentro, 3) entramos
  const leafL = $('.leaf-l', facade), leafR = $('.leaf-r', facade), doorInside = $('.door-inside', facade);
  heroTl
    .to(heroCopy, { xPercent: () => (mobileMq.matches ? 0 : -18), yPercent: () => (mobileMq.matches ? -20 : 0), duration: 0.24, ease: 'power1.in' }, 0)
    .to(heroCopy, { opacity: 0, duration: 0.14, ease: 'none' }, 0)
    .to(facade, { x: () => doorShift().x, y: () => doorShift().y, duration: 0.5, ease: 'power1.inOut' }, 0)
    .to(facade, { scale: () => (mobileMq.matches ? 2.6 : 2.2), duration: 0.5, ease: 'power1.inOut' }, 0)
    .to(leafL, { rotationY: 84, '--shade': 0.38, duration: 0.55, ease: 'power2.inOut' }, 0.32)
    .to(leafR, { rotationY: -84, '--shade': 0.38, duration: 0.55, ease: 'power2.inOut' }, 0.32)
    .to(doorInside, { '--glow': 1, duration: 0.4, ease: 'none' }, 0.5)
    .to(facade, { scale: () => (mobileMq.matches ? 10.5 : 13), duration: 0.7, ease: 'power2.in' }, 0.88)
    .to(doorLight, { opacity: 1, duration: 0.3, ease: 'power1.in' }, 1.28);

  /* video de la fachada: los faroles se encienden. Va calzado sobre la ilustración, así que al
     bajar solo se desvanece. Sin video si hay ahorro de datos o si el navegador no deja reproducir. */
  const fv = $('.facade-video', facade);
  const fvVideo = fv && $('video', fv);
  const saveData = navigator.connection && navigator.connection.saveData;
  if (fvVideo && !saveData) {
    heroTl.to(fv, { opacity: 0, duration: 0.1, ease: 'none' }, 0.2);
    const LOOP_AT = 37 / 24; // el archivo va y vuelve desde este cuadro, así el bucle no salta
    const tryPlay = () => { const p = fvVideo.play(); if (p) p.catch(() => {}); };
    const fvST = ST.create({
      start: () => heroTl.scrollTrigger.start, end: () => heroTl.scrollTrigger.start + Math.round(window.innerHeight * 0.6),
      onLeave: () => fvVideo.pause(), onEnterBack: tryPlay,
    });
    fvVideo.addEventListener('playing', () => fv.classList.add('is-on'), { once: true });
    fvVideo.addEventListener('ended', () => { fvVideo.currentTime = LOOP_AT; tryPlay(); });
    const startVideo = () => {
      fvVideo.muted = true;
      const ext = fvVideo.canPlayType('video/webm; codecs="vp9"') === 'probably' ? 'webm' : 'mp4';
      fvVideo.src = 'assets/video/facade-hero' + (facade.clientWidth > 560 ? '' : '-sm') + '.' + ext;
      if (fvST.progress < 1) tryPlay();
    };
    if (document.readyState === 'complete') startVideo();
    else window.addEventListener('load', startVideo, { once: true });
  }

  /* ---------------------------------------------------------- revelados al entrar */
  const revealSel = [
    '.inside-copy', '.polaroid', '.proof p',
    '.cycle-intro > *', '.carta-intro > *',
    '.world-copy > *', '.world-stage', '.brownie-copy > *',
    '.board-title', '.board-cols > div',
    '.reviews-score', '.reviews-themes > *',
    '.visit-art', '.visit-info > *', '.foot-row > *',
  ].join(',');
  const revealEls = $$(revealSel);
  gsap.set(revealEls, { opacity: 0, y: 28 }); // queda en JS para no pisar las rotaciones propias (polaroid)
  ST.batch(revealEls, {
    start: 'top 88%', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out', overwrite: true }),
  });

  // cada fase entra por partes: título, explicación, nutrientes y productos
  phases.forEach((ph) => {
    const parts = [$('.phase-head', ph), $('.phase-what', ph), $('.phase-helps', ph), ...$$('.pcard', ph)];
    gsap.from(parts, {
      y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: ph, start: 'top 70%', once: true },
    });
  });

  /* ---------------------------------------------------------- profundidad: ingredientes y pared */
  $$('.float[data-speed]').forEach((el) => {
    const s = parseFloat(el.dataset.speed) || 0.5;
    gsap.fromTo(el, { yPercent: s * 60, rotate: -s * 12 }, {
      yPercent: -s * 60, rotate: s * 12, ease: 'none',
      scrollTrigger: { trigger: el.closest('.world') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
  const wall = $('.inside-wall img');
  if (wall) gsap.fromTo(wall, { yPercent: -6, scale: 1.08 }, { yPercent: 6, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.inside', start: 'top bottom', end: 'bottom top', scrub: true } });
  const brownie = $('.brownie-img');
  if (brownie) gsap.fromTo(brownie, { y: 90, rotate: -7 }, { y: -10, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.world-brownie', start: 'top bottom', end: 'center center', scrub: true } });
  const big = $('.brownie-big');
  if (big) gsap.fromTo(big, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.world-brownie', start: 'top bottom', end: 'bottom top', scrub: true } });

  window.addEventListener('load', () => ST.refresh());
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ST.refresh());
})();
