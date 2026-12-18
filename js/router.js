/* ============================================================
   PHOTO SQUARE — Hash Router (lightweight)
   ============================================================ */

export function initRouter() {
  const updateFromHash = () => {
    const hash = window.location.hash;
    // #photo=<slug> links are handled by the gallery, not by scrolling
    if (!hash || hash === '#' || hash.startsWith('#photo=')) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  window.addEventListener('hashchange', updateFromHash);
  updateFromHash();
}
