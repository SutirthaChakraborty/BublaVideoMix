/* ============================================================
   PHOTO SQUARE — Smooth Scroll + Nav
   ============================================================ */

export function initSmoothScroll() {
  let lastScrollY = window.scrollY;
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

  // ── In-page links: land the section's heading just under the nav ──
  // Sections have ~4–8rem top padding; scrolling to the raw section edge
  // left a big empty band and pushed the content below the fold.
  const navEl = document.querySelector('.nav');
  let autoScrolling = false;
  let settleTimer = null;

  function targetY(el) {
    // Home / hero always means the very top of the page (shows the seasonal banner too)
    if (el.id === 'hero' || el.id === 'home' || el === document.body) return 0;
    const navH = navEl ? navEl.offsetHeight : 72;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const isSection = el.matches('section, .section');
    const pad = isSection ? parseFloat(getComputedStyle(el).paddingTop) || 0 : 0;
    const breathing = isSection ? Math.min(window.innerHeight < 920 ? 18 : 32, pad) : 16;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, Math.round(top + pad - breathing - navH)));
  }

  function goTo(el, smooth) {
    autoScrolling = true;
    if (navEl) navEl.classList.remove('nav--hidden');
    window.scrollTo({ top: targetY(el), behavior: smooth && !reduceMotion.matches ? 'smooth' : 'instant' });
    // Images/videos above may finish loading mid-scroll and shift the layout:
    // once the scroll settles, correct the position.
    const settle = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        const y = targetY(el);
        if (Math.abs(window.scrollY - y) > 4) window.scrollTo({ top: y, behavior: 'instant' });
        lastScrollY = window.scrollY;
        autoScrolling = false;
      }, 140);
    };
    if ('onscrollend' in window) {
      window.addEventListener('scrollend', settle, { once: true });
      setTimeout(settle, 1600); // in case no scroll happened
    } else {
      setTimeout(settle, 900);
    }
  }

  document.addEventListener('click', e => {
    const link = e.target.closest && e.target.closest('a[href^="#"]');
    if (!link || e.defaultPrevented) return;
    const href = link.getAttribute('href');
    if (href === '#' || href.startsWith('#photo=')) return;
    let target = null;
    try { target = document.querySelector(href); } catch (err) { return; }
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    goTo(target, true);
    if (history.replaceState) history.replaceState(null, '', href);
  });

  // Opening photosquare.co.in/#services directly: same placement after load
  const initialHash = location.hash;
  if (initialHash && initialHash.length > 1 && !initialHash.startsWith('#photo=')) {
    window.addEventListener('load', () => {
      let el = null;
      try { el = document.querySelector(initialHash); } catch (err) { return; }
      if (el) setTimeout(() => goTo(el, false), 60);
    }, { once: true });
  }

  // Nav scroll behavior
  const nav = navEl;
  if (!nav) return;

  let ticking = false;
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const links = new Map(sections.map(s => [s, document.querySelector(`.nav__link[href="#${s.id}"]`)]));

  function update() {
    ticking = false;
    const scrollY = window.scrollY;
    const menuOpen = mobileMenu && mobileMenu.classList.contains('open');

    nav.classList.toggle('nav--solid', scrollY > 100);

    // The nav stays visible at all times (owner request) — never auto-hide.
    nav.classList.remove('nav--hidden');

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
