(() => {
  if (document.documentElement.dataset.version !== 'v4') return;
  const section = document.querySelector('#expertise');
  const board = section.querySelector('.expertise-board');
  const copy = section.querySelector('.expertise-copy');
  const desktop = matchMedia('(min-width: 901px)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  function resetTilt() {
    board.style.removeProperty('--bid-tilt-x');
    board.style.removeProperty('--bid-tilt-y');
  }

  board.addEventListener('pointermove', event => {
    if (!desktop.matches || !motion.matches || !pointer.matches || event.pointerType === 'touch') return;
    const bounds = board.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    board.style.setProperty('--bid-tilt-x', -y * 4 + 'deg');
    board.style.setProperty('--bid-tilt-y', x * 5 + 'deg');
  }, { passive: true });
  board.addEventListener('pointerleave', resetTilt);
  for (const query of [desktop, motion, pointer]) {
    query.addEventListener('change', resetTilt);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => board.toggleAttribute('data-visible', entry.isIntersecting))
      .observe(board);
  }
  function fitTable() {
    board.style.setProperty('--expertise-copy-height', copy.offsetHeight + 'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(fitTable).observe(copy);
  window.addEventListener('resize', fitTable);
  fitTable();
})();
