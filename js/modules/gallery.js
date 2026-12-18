/* ============================================================
   PHOTO SQUARE — "Our Work" spotlight showcase + lightbox
   - Category filters (aria-pressed); an item may carry several
     categories, e.g. data-category="collage wedding"
   - Showcase: 3D cover-flow stage, spotlight, gold dust, caption
     with Order link, thumbnail strip, swipe / keys, autoplay with
     a pause button (stops off-screen, on hover/focus, and for
     reduced motion)
   - Accessible lightbox: keyboard, swipe, focus return,
     neighbour preloading, per-photo WhatsApp "Order" link
   Without JS the items stay a plain framed grid.
   ============================================================ */

const WA_BASE = 'https://wa.me/919832008268?text=';

export function initGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  const lightbox = initLightbox(grid);
  const showcase = initShowcase(grid, lightbox);
  initFilters(grid, showcase);
  initFilterBar(grid);

  // Shared links like photosquare.co.in/#photo=<slug> open that photo
  const openFromHash = () => {
    const m = location.hash.match(/^#photo=([a-z0-9-]+)/);
    if (!m) return;
    const all = Array.from(grid.querySelectorAll('.g-item'));
    const idx = all.findIndex(a => a.dataset.slug === m[1]);
    if (idx < 0) return;
    showcase.show(all[idx]);
    document.getElementById('portfolio')?.scrollIntoView({ block: 'start' });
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
const inCat = (item, f) => f === 'all' || (item.dataset.category || '').split(/\s+/).includes(f);

function initFilters(grid, showcase) {
  const buttons = document.querySelectorAll('.portfolio__filters .filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      grid.querySelectorAll('.g-item').forEach(item => { item.hidden = !inCat(item, filter); });
      moveInk(btn);
      showcase.refresh();
    });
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


/* ── Filter bar: count badges + sliding gold ink ── */
function moveInk(btn) {
  const bar = btn && btn.parentElement;
  if (!bar) return;
  bar.style.setProperty('--ink-x', `${btn.offsetLeft}px`);
  bar.style.setProperty('--ink-y', `${btn.offsetTop}px`);
  bar.style.setProperty('--ink-w', `${btn.offsetWidth}px`);
  bar.style.setProperty('--ink-h', `${btn.offsetHeight}px`);
  bar.classList.add('has-ink');
  // keep the active pill in view when the bar scrolls sideways on phones
  if (bar.scrollWidth > bar.clientWidth) {
    const target = btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }
}

function initFilterBar(grid) {
  const items = Array.from(grid.querySelectorAll('.g-item'));
  const bar = document.querySelector('.portfolio__filters');
  if (!bar) return;
  bar.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.querySelector('.filter-btn__n')) return;
    const b = document.createElement('span');
    b.className = 'filter-btn__n';
    b.textContent = items.filter(i => inCat(i, btn.dataset.filter)).length;
    b.setAttribute('aria-hidden', 'true');
    btn.appendChild(b);
  });
  const edge = () => bar.classList.toggle('is-end', bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 4);
  bar.addEventListener('scroll', edge, { passive: true });
  edge();
  const place = () => moveInk(bar.querySelector('.filter-btn.active') || bar.querySelector('.filter-btn'));
  place();
  window.addEventListener('resize', place, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  // labels change length when the language switches
  new MutationObserver(place).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

/* ── Spotlight showcase ── */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const isBn = () => document.documentElement.getAttribute('lang') === 'bn';
const num = n => {
  const s = String(n).padStart(2, '0');
  return isBn() ? s.replace(/\d/g, d => BN_DIGITS[d]) : s;
};

function initShowcase(grid, lightbox) {
  const root = document.getElementById('showcase');
  const none = { refresh() {}, show() {} };
  if (!root) return none;

  const stage   = root.querySelector('.showcase__stage');
  const prevBtn = root.querySelector('.showcase__nav--prev');
  const nextBtn = root.querySelector('.showcase__nav--next');
  const capBox  = root.querySelector('.showcase__caption');
  const countEl = root.querySelector('.showcase__count');
  const catEl   = root.querySelector('.showcase__cat');
  const titleEl = root.querySelector('.showcase__title');
  const viewBtn = root.querySelector('.showcase__view');
  const orderEl = root.querySelector('.showcase__order');
  const playBtn = root.querySelector('.showcase__play');
  const bar     = root.querySelector('.showcase__progress span');
  const strip   = root.querySelector('.showcase__strip');
  const reduce  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const probe = document.createElement('span');
  probe.className = 'showcase__probe';
  probe.setAttribute('aria-hidden', 'true');
  root.append(probe);
  root.classList.add('is-live');
  grid.classList.remove('is-collapsed');
  [prevBtn, nextBtn, capBox, strip].forEach(el => { if (el) el.hidden = false; });
  grid.querySelectorAll('.g-item img').forEach(img => { img.draggable = false; });

  let list = [];
  let active = 0;

  const ratio = el => {
    const img = el.querySelector('img');
    const w = +img?.getAttribute('width') || 4;
    const h = +img?.getAttribute('height') || 3;
    return w / h;
  };

  /* ── geometry ── */
  function layout() {
    const n = list.length;
    if (!n) return;
    const W = stage.clientWidth;
    const mobile = W < 700;
    const H = probe.offsetHeight || 420;
    const maxW = Math.min(W * (mobile ? 0.84 : 0.54), 1000);
    const ROT = mobile ? 36 : 48;
    const cos = Math.cos(ROT * Math.PI / 180);
    const SCALE = [1, 0.74, 0.6, 0.5, 0.42];
    const SHADE = [1, 0.6, 0.44, 0.34, 0.26];
    const sizes = list.map(el => {
      const r = ratio(el);
      let h = H, w = h * r;
      if (w > maxW) { w = maxW; h = w / r; }
      return { w, h };
    });
    // x position for every offset, packed outward from the centre piece
    const xAt = { 0: 0 };
    for (const dir of [1, -1]) {
      let edge = sizes[active].w / 2;
      for (let k = 1; k <= 4; k++) {
        const idx = ((active + dir * k) % n + n) % n;
        const vis = sizes[idx].w * SCALE[k] * cos;
        const gap = k === 1 ? (mobile ? 10 : 28) : -vis * 0.38;
        const x = edge + gap + vis / 2;
        xAt[dir * k] = dir * x;
        edge = x + vis / 2;
      }
    }
    list.forEach((el, i) => {
      let o = ((i - active) % n + n) % n;
      if (o > n / 2) o -= n;
      const a = Math.abs(o);
      const k = Math.min(a, 4);
      const { w, h } = sizes[i];
      const x = a <= 4 ? xAt[o] : Math.sign(o) * (W / 2 + w);
      const jump = el._o !== undefined && Math.abs(o - el._o) > 2;
      if (jump) el.style.transition = 'none';
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.transform = `translateX(-50%) translateX(${x.toFixed(1)}px) translateZ(${-k * 220}px) rotateY(${o === 0 ? 0 : -Math.sign(o) * ROT}deg) scale(${SCALE[k]})`;
      el.style.filter = a ? `brightness(${SHADE[k]}) saturate(${1 - k * 0.12})` : '';
      el.style.opacity = a <= 3 ? '1' : '0';
      el.style.zIndex = String(20 - a);
      el.style.pointerEvents = a <= 3 ? '' : 'none';
      el.classList.toggle('is-active', a === 0);
      el.tabIndex = a === 0 ? 0 : -1;
      if (jump) {
        void el.offsetWidth;
        el.style.transition = '';
        if (a <= 3 && el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
      }
      el._o = o;
    });
  }

  /* ── caption + strip ── */
  function caption() {
    const el = list[active];
    if (!el) return;
    countEl.textContent = `${num(active + 1)} / ${num(list.length)}`;
    catEl.textContent = el.querySelector('.g-item__cat')?.textContent || '';
    titleEl.textContent = el.querySelector('.g-item__title')?.textContent || '';
    if (el.dataset.order) orderEl.href = WA_BASE + el.dataset.order;
    capBox.classList.remove('is-in');
    void capBox.offsetWidth;
    capBox.classList.add('is-in');
    const thumbs = strip.children;
    for (let i = 0; i < thumbs.length; i++) {
      const on = i === active;
      thumbs[i].classList.toggle('is-active', on);
      if (on) thumbs[i].setAttribute('aria-current', 'true'); else thumbs[i].removeAttribute('aria-current');
    }
    const t = thumbs[active];
    if (t && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  const thumbSrc = el => {
    const src = el.querySelector('source');
    if (src) return src.getAttribute('srcset').split(',')[0].trim().split(/\s+/)[0];
    return el.querySelector('img').getAttribute('src');
  };
  const titleOf = el => el.querySelector('.g-item__title')?.textContent || '';

  function buildStrip() {
    strip.textContent = '';
    list.forEach((el, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'showcase__thumb';
      b.setAttribute('aria-label', titleOf(el));
      const im = document.createElement('img');
      im.src = thumbSrc(el);
      im.alt = '';
      im.loading = 'lazy';
      im.decoding = 'async';
      im.draggable = false;
      b.append(im);
      b.addEventListener('click', () => go(i, true));
      strip.append(b);
    });
    strip.classList.toggle('is-scroll', strip.scrollWidth > strip.clientWidth + 2);
  }

  function go(i, byUser) {
    const n = list.length;
    if (!n) return;
    active = ((i % n) + n) % n;
    layout();
    caption();
    restart();
    if (byUser) hold('user', 6000);
  }

  function refresh() {
    list = Array.from(grid.querySelectorAll('.g-item')).filter(el => !el.hidden);
    list.forEach(el => { el._o = undefined; });
    active = 0;
    buildStrip();
    root.classList.remove('is-swap');
    void root.offsetWidth;
    root.classList.add('is-swap');
    layout();
    caption();
    restart();
    const multi = list.length > 1;
    prevBtn.hidden = nextBtn.hidden = !multi;
  }

  /* ── autoplay: the progress bar's animation is the timer ── */
  let paused = reduce;
  const holds = new Map();
  function setPlaying() {
    const held = holds.size > 0 || document.getElementById('lightbox')?.classList.contains('active');
    root.classList.toggle('is-playing', !paused && list.length > 1);
    root.classList.toggle('is-held', !!held);
    playBtn.setAttribute('aria-label', isBn()
      ? (paused ? 'স্লাইডশো চালান' : 'স্লাইডশো থামান')
      : (paused ? 'Play slideshow' : 'Pause slideshow'));
    playBtn.classList.toggle('is-paused', paused);
    titleEl.setAttribute('aria-live', paused ? 'polite' : 'off');
  }
  function hold(reason, ms) {
    clearTimeout(holds.get(reason));
    holds.set(reason, ms ? setTimeout(() => { holds.delete(reason); setPlaying(); }, ms) : 0);
    setPlaying();
  }
  function release(reason) {
    clearTimeout(holds.get(reason));
    holds.delete(reason);
    setPlaying();
  }
  function restart() {
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = '';
    setPlaying();
  }
  bar.addEventListener('animationend', () => {
    if (document.getElementById('lightbox')?.classList.contains('active')) { restart(); return; }
    go(active + 1);
  });
  playBtn.addEventListener('click', () => { paused = !paused; release('user'); restart(); });

  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold('hover'); });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') release('hover'); });
  root.addEventListener('focusin', () => hold('focus'));
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) release('focus'); });
  document.addEventListener('visibilitychange', () => (document.hidden ? hold('tab') : release('tab')));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? release('offscreen') : hold('offscreen')), { threshold: 0.35 }).observe(stage);
  }

  /* ── navigation ── */
  prevBtn.addEventListener('click', () => go(active - 1, true));
  nextBtn.addEventListener('click', () => go(active + 1, true));
  viewBtn.addEventListener('click', () => lightbox.open(list, active, viewBtn));
  root.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, true); }
  });

  // A side piece comes to the centre; the centre piece opens full size
  // (the lightbox's own click handler, which runs after this one).
  let dragged = false;
  grid.addEventListener('click', e => {
    const item = e.target.closest('.g-item');
    if (!item) return;
    if (dragged || item !== list[active]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!dragged) go(list.indexOf(item), true);
    }
  }, true);

  // Swipe / drag
  let x0 = null, y0 = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.showcase__nav')) return;
    x0 = e.clientX; y0 = e.clientY; dragged = false;
  });
  stage.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      dragged = true;
      go(active + (dx < 0 ? 1 : -1), true);
      setTimeout(() => { dragged = false; }, 50);
    }
  });
  stage.addEventListener('pointercancel', () => { x0 = null; });

  // Re-measure on resize; re-read texts when the language changes
  let raf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      layout();
      strip.classList.toggle('is-scroll', strip.scrollWidth > strip.clientWidth + 2);
    });
  }, { passive: true });
  new MutationObserver(() => {
    caption();
    Array.from(strip.children).forEach((b, i) => list[i] && b.setAttribute('aria-label', titleOf(list[i])));
    setPlaying();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  initDust(root.querySelector('.showcase__dust'), stage, reduce);
  refresh();

  return {
    refresh,
    show(el) {
      if (el.hidden) {
        document.querySelector('.portfolio__filters .filter-btn[data-filter="all"]')?.click();
      }
      const i = list.indexOf(el);
      if (i >= 0) go(i, true);
    },
  };
}

/* ── Drifting gold dust in the spotlight (paused off-screen) ── */
function initDust(canvas, stage, reduce) {
  if (!canvas || reduce || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, parts = [], raf = 0, visible = false;
  const rnd = Math.random;
  const spawn = y => ({
    x: w / 2 + (rnd() + rnd() + rnd() - 1.5) * w * 0.42,
    y: y ?? rnd() * h,
    r: 0.5 + rnd() * 1.6,
    vy: 0.1 + rnd() * 0.32,
    vx: (rnd() - 0.5) * 0.12,
    t: rnd() * 6.28,
    ts: 0.008 + rnd() * 0.03,
  });
  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = stage.clientWidth; h = stage.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 700 ? 22 : 48;
    parts = Array.from({ length: count }, () => spawn());
  }
  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.vy; p.x += p.vx + Math.sin(p.t) * 0.12; p.t += p.ts;
      if (p.y < -6) Object.assign(p, spawn(h + 6));
      const a = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(p.t * 1.7));
      ctx.fillStyle = `rgba(240, 206, 120, ${(a * 0.22).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(255, 236, 190, ${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  const run = () => { cancelAnimationFrame(raf); if (visible && !document.hidden) raf = requestAnimationFrame(tick); };
  size();
  window.addEventListener('resize', () => { size(); }, { passive: true });
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(stage);
  } else { visible = true; run(); }
}
