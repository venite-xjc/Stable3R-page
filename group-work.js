"use strict";
// Native horizontal browsing only: no automatic scrolling or animation.
(() => {
  const gallery = document.getElementById('group-work-gallery');
  const controls = document.getElementById('group-work-controls');
  const previous = document.getElementById('group-work-prev');
  const next = document.getElementById('group-work-next');
  if (!gallery || !controls || !previous || !next) return;

  function sync() {
    const end = gallery.scrollWidth - gallery.clientWidth;
    controls.hidden = end <= 2;
    previous.disabled = gallery.scrollLeft <= 2;
    next.disabled = gallery.scrollLeft >= end - 2;
  }
  function step(direction) {
    const first = gallery.firstElementChild;
    if (!first) return;
    const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
    gallery.scrollBy({left: direction * (first.getBoundingClientRect().width + gap), behavior: 'auto'});
    sync();
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  gallery.addEventListener('scroll', sync, {passive: true});
  gallery.addEventListener('keydown', event => {
    if (event.target !== gallery) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(gallery);
  else window.addEventListener('resize', sync);
  sync();
})();
