// Gemeinsame UI-Bausteine: mobiles Menü und Overlays.

export function initNav() {
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;
  const setOpen = open => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  };
  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
}

export function initModals() {
  let opener = null;
  const open = (id, trigger) => {
    const m = document.getElementById(id);
    if (!m) return;
    opener = trigger || null;
    m.hidden = false;
    // erst im nächsten Frame öffnen, damit der Übergang greift
    requestAnimationFrame(() => m.classList.add('open'));
    document.body.style.overflow = 'hidden';
    m.querySelector('.modal-close')?.focus({ preventScroll: true });
  };
  const closeAll = () => {
    const openOnes = document.querySelectorAll('.modal-overlay.open');
    if (!openOnes.length) return;
    openOnes.forEach(m => {
      m.classList.remove('open');
      const done = () => { if (!m.classList.contains('open')) m.hidden = true; };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) done(); else setTimeout(done, 180);
    });
    document.body.style.overflow = '';
    opener?.focus({ preventScroll: true });
    opener = null;
  };
  document.querySelectorAll('[data-modal]').forEach(el => {
    el.addEventListener('click', () => open(el.dataset.modal, el));
  });
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) closeAll(); });
    // Fokus bleibt im offenen Fenster
    m.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...m.querySelectorAll('button, a[href], iframe')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeAll));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
}
