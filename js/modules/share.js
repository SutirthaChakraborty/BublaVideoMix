/* ============================================================
   PHOTO SQUARE — Share buttons
   Any element with .share-btn shares data-share-url /
   data-share-title via the native share sheet (phones), else
   opens a WhatsApp share (most-used app for our customers).
   ============================================================ */

export function initShare() {
  document.addEventListener('click', async e => {
    const btn = e.target.closest('.share-btn');
    if (!btn) return;
    e.preventDefault();
    const url = btn.dataset.shareUrl || location.href.split('#')[0];
    const title = btn.dataset.shareTitle || document.title;
    const text = `${title}`;
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank', 'noopener');
  });
}
