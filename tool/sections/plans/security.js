(() => {
  if (document.documentElement.dataset.version !== 'v4') return;
  const grid = document.querySelector('#data-security .security-cards');
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const hues = { servers: 155, consent: 210, lock: 36, support: 333 };

  function clearGlow() { grid.removeAttribute('data-pointer'); }
  grid.addEventListener('pointermove', event => {
    const card = event.target.closest('.security-card');
    if (!motion.matches || event.pointerType === 'touch' || !card) { clearGlow(); return; }
    const bounds = grid.getBoundingClientRect();
    grid.style.setProperty('--glow-x', event.clientX - bounds.left + 'px');
    grid.style.setProperty('--glow-y', event.clientY - bounds.top + 'px');
    grid.style.setProperty('--glow-hue', hues[card.dataset.security]);
    grid.setAttribute('data-pointer', '');
  }, { passive: true });
  grid.addEventListener('pointerleave', clearGlow);
  motion.addEventListener('change', clearGlow);

  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => grid.toggleAttribute('data-visible', entry.isIntersecting))
    .observe(grid);
})();
