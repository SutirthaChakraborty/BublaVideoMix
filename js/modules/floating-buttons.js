/* ============================================================
   PHOTO SQUARE — Floating Action Buttons (Always Visible)
   ============================================================ */

export function initFloatingButtons() {
  const bottomBar = document.querySelector('.mobile-bottom-bar');

  // The mobile bottom bar is always shown on small screens (CSS controls
  // display per breakpoint). It only slides away while a form field has
  // focus, so it never covers inputs above the on-screen keyboard.
  if (bottomBar) {
    bottomBar.style.removeProperty('display');
    const isField = el => el && el.matches && el.matches('input, textarea, select, [contenteditable="true"]');

    document.addEventListener('focusin', e => {
      if (isField(e.target)) bottomBar.classList.add('is-hidden');
    });
    document.addEventListener('focusout', e => {
      if (isField(e.target)) {
        // Wait a tick: focus may be moving to another field
        setTimeout(() => {
          if (!isField(document.activeElement)) bottomBar.classList.remove('is-hidden');
        }, 50);
      }
    });
  }

  // Track CTA clicks for analytics
  document.querySelectorAll('.floating-cta__btn, .mobile-bottom-bar a, .nav__cta').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('aria-label') || btn.textContent.trim();
      console.log(`[CTA Click] ${new Date().toISOString()} — ${label}`);
    });
  });
}
