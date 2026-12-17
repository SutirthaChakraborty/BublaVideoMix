/* ============================================================
   PHOTO SQUARE — Portfolio Bento Gallery + Lightbox
   - Category filters (aria-pressed)
   - Mobile "show all" collapse
   - Accessible lightbox: keyboard, swipe, focus return,
     neighbour preloading, per-photo WhatsApp "Order" link
   ============================================================ */

const WA_BASE = 'https://wa.me/919832008268?text=';

export function initGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  const lightbox = initLightbox(grid);
  initFilters(grid);
  initShowMore(grid);

  // Shared links like photosquare.co.in/#photo=<slug> open that photo
  const openFromHash = () => {
    const m = location.hash.match(/^#photo=([a-z0-9-]+)/);
    if (!m) return;
    const all = Array.from(grid.querySelectorAll('.g-item'));
    const idx = all.findIndex(a => a.dataset.slug === m[1]);
    if (idx < 0) return;
    grid.scrollIntoView({ block: 'start' });
    setTimeout(() => lightbox.open(all, idx, all[idx]), 300);
  };
  window.addEventListener('hashchange', openFromHash);
  if (document.readyState === 'complete') openFromHash();
  else window.addEventListener('load', openFromHash);

  // Signature-frame cards open the matching gallery photo
  document.querySelectorAll('[data-lightbox-open]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const all = Array.from(grid.querySelectorAll('.g-item'));
      const idx = all.findIndex(a => a.getAttribute('href') === link.getAttribute('href'));
      lightbox.open(all, Math.max(0, idx), link);
    });
  });
}

/* ── Filters ── */
function initFilters(grid) {
  const buttons = document.querySelectorAll('.portfolio__filters .filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      grid.querySelectorAll('.g-item').forEach(item => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.hidden = !show;
        if (show) {
          // restart entrance animation
          item.style.animation = 'none';
          void item.offsetWidth;
          item.style.animation = '';
        }
      });
      // A filtered view is short enough — never collapse it
      if (filter !== 'all') grid.classList.remove('is-collapsed');
    });
  });
}

/* ── Mobile collapse ("Show all photos") ── */
function initShowMore(grid) {
  const btn = document.getElementById('galleryMore');
  if (!btn) return;
  const total = grid.querySelectorAll('.g-item').length;
  const count = btn.querySelector('.gallery-more__count');
  if (count) count.textContent = `(${total})`;
  btn.addEventListener('click', () => {
    grid.classList.remove('is-collapsed');
    const ninth = grid.querySelectorAll('.g-item')[8];
    if (ninth) ninth.focus({ preventScroll: true });
  });
}

/* ── Lightbox ── */
function initLightbox(grid) {
  const box = document.getElementById('lightbox');
  const noop = { open() {} };
  if (!box) return noop;

  const img      = box.querySelector('.lightbox__img');
  const caption  = box.querySelector('.lightbox__caption');
  const counter  = box.querySelector('.lightbox__count');
  const orderBtn = box.querySelector('.lightbox__order');
  const closeBtn = box.querySelector('.lightbox__close');
  const prevBtn  = box.querySelector('.lightbox__prev');
  const nextBtn  = box.querySelector('.lightbox__next');
  const shareBtn = box.querySelector('.lightbox__share');

  let items = [];
  let index = 0;
  let returnFocus = null;

  function visibleItems() {
    return Array.from(grid.querySelectorAll('.g-item')).filter(el => !el.hidden);
  }

  function preload(i) {
    const el = items[(i + items.length) % items.length];
    if (el) { const p = new Image(); p.src = el.getAttribute('href'); }
  }

  function show(i) {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    const el = items[index];
    const thumb = el.querySelector('img');
    img.classList.add('is-loading');
    img.onload = () => img.classList.remove('is-loading');
    img.src = el.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    const title = el.dataset.title ? decodeEntities(el.dataset.title) : '';
    caption.textContent = title;
    if (counter) counter.textContent = `${index + 1} / ${items.length}`;
    if (orderBtn && el.dataset.order) orderBtn.href = WA_BASE + el.dataset.order;
    if (shareBtn) {
      shareBtn.dataset.shareUrl = `https://photosquare.co.in/#photo=${el.dataset.slug || ''}`;
      shareBtn.dataset.shareTitle = `${title} — Photo Square, Maynaguri 💛`;
    }
    const multi = items.length > 1;
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;
    preload(index + 1);
    preload(index - 1);
  }

  function open(list, i, opener) {
    items = list;
    returnFocus = opener || document.activeElement;
    show(i);
    box.classList.add('active');
    box.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    box.classList.remove('active');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    img.removeAttribute('src');
    if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
  }

  grid.addEventListener('click', e => {
    const item = e.target.closest('.g-item');
    if (!item) return;
    e.preventDefault();
    const list = visibleItems();
    open(list, list.indexOf(item), item);
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => {
    if (e.target === box || e.target.classList.contains('lightbox__figure')) close();
  });

  document.addEventListener('keydown', e => {
    if (!box.classList.contains('active')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'Tab') trapFocus(e);
  });

  function trapFocus(e) {
    const f = Array.from(box.querySelectorAll('button, a[href]')).filter(el => !el.hidden && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // Swipe
  let x0 = null, y0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close(); // swipe down to close
    x0 = y0 = null;
  }, { passive: true });

  return { open };
}

function decodeEntities(s) {
  const t = document.createElement('textarea');
  t.innerHTML = s;
  return t.value;
}
