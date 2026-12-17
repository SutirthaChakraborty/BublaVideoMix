/* ============================================================
   PHOTO SQUARE — Preloader
   ============================================================ */

export function initPreloader() {
  const loader = document.querySelector('.preloader');
  if (!loader) return;

  // Short brand flash only — don't block first paint on slow mobile networks
  const minTime = 700;
  const start = Date.now();

  function hide() {
    const elapsed = Date.now() - start;
    const wait = Math.max(0, minTime - elapsed);
    setTimeout(() => loader.classList.add('hidden'), wait);
  }

  let done = false;
  const once = () => { if (!done) { done = true; hide(); } };

  // DOM ready is enough: images below the fold load lazily
  if (document.readyState !== 'loading') {
    once();
  } else {
    document.addEventListener('DOMContentLoaded', once);
    // Failsafe
    setTimeout(once, 2500);
  }
}
