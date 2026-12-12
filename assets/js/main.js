(() => {
  const root = document.documentElement;
  root.classList.add('js');

  // Menú del celular
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('menu');
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      toggle.querySelector('.sr-only').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // Abierto o cerrado según la hora de Lima (9:30 a 21:00, todos los días)
  const status = document.querySelector('[data-status]');
  if (status) {
    try {
      const parts = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const h = Number(parts.find((p) => p.type === 'hour').value) % 24;
      const m = Number(parts.find((p) => p.type === 'minute').value);
      const mins = h * 60 + m;
      const open = mins >= 570 && mins < 1260;
      status.querySelector('span').textContent = open
        ? 'Abierto ahora, hasta las 9 p.m.'
        : 'Cerrado ahora, abrimos a las 9:30 a.m.';
      status.classList.toggle('is-open', open);
    } catch (_) { /* se queda el horario fijo */ }
  }

  // Pestañas de la carta
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !on;
        if (on) panel.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
        if (on && !panel.classList.contains('reveal')) panel.classList.add('is-in');
      }
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });

  // Barra de WhatsApp del celular: aparece cuando los botones de la portada salen de pantalla
  const bar = document.querySelector('.wa-bar');
  const heroActions = document.querySelector('.hero-actions');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-shown', !entry.isIntersecting);
    }).observe(heroActions);
  } else if (bar) {
    bar.classList.add('is-shown');
  }

  // Aparición al entrar en pantalla
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach((el) => io.observe(el));
})();
