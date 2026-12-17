/* ============================================================
   PHOTO SQUARE — Testimonials
   ============================================================ */

export function initTestimonials() {
  const track = document.querySelector('.testimonials__track');
  if (!track) return;

  // Reduced motion: the CSS turns the marquee into a swipeable row,
  // so don't duplicate the cards.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Clone for infinite scroll (clones are hidden from assistive tech)
  const items = track.querySelectorAll('.testimonial-card');
  items.forEach(item => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a, button').forEach(el => el.setAttribute('tabindex', '-1'));
    track.appendChild(clone);
  });
}
