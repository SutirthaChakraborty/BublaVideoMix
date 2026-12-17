/* ============================================================
   PHOTO SQUARE — Smooth Scroll + Nav
   ============================================================ */

export function initSmoothScroll() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menuToggle = document.querySelector('.nav__menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      let target = null;
      try { target = document.querySelector(href); } catch (err) { return; }
      if (target) {
        e.preventDefault();
        setMenu(false);
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', href);
      }
    });
  });

  // Nav scroll behavior
  const nav = document.querySelector('.nav');
  if (!nav) return;

  let lastScrollY = window.scrollY;
  let ticking = false;
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links = new Map(sections.map(s => [s, document.querySelector(`.nav__link[href="#${s.id}"]`)]));

  function update() {
    ticking = false;
    const scrollY = window.scrollY;
    const menuOpen = mobileMenu && mobileMenu.classList.contains('open');

    nav.classList.toggle('nav--solid', scrollY > 100);

    if (menuOpen) nav.classList.remove('nav--hidden');
    else if (scrollY > lastScrollY + 10 && scrollY > 400) nav.classList.add('nav--hidden');
    else if (scrollY < lastScrollY - 5) nav.classList.remove('nav--hidden');

    lastScrollY = scrollY;

    // Active link
    sections.forEach(section => {
      const link = links.get(section);
      if (!link) return;
      const rect = section.getBoundingClientRect();
      link.classList.toggle('active', rect.top <= 120 && rect.bottom > 120);
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  // Hamburger
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      setMenu(!mobileMenu.classList.contains('open'));
    });

    // Close on Escape and when resizing up to desktop
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.matchMedia('(min-width: 1181px)').addEventListener?.('change', e => {
      if (e.matches) setMenu(false);
    });
  }
}
