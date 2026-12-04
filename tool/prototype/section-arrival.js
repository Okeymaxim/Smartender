(() => {
  if (document.documentElement.dataset.version !== 'v4') return;

  // The Smartbot overview owns its entrance because it also drives the Hero particle handoff.
  const sections = [...document.querySelectorAll('.v4-section:not(.product-overview)')].map(section => ({
    section,
    elements: [...section.querySelectorAll('.arrival-fold')],
  }));
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 681px)');
  let frame;

  function offsetWithin(element, section) {
    let offset = 0;
    for (let node = element; node && node !== section; node = node.offsetParent) offset += node.offsetTop;
    return offset;
  }

  function paint() {
    frame = undefined;
    const viewport = innerHeight;
    for (const { section, elements } of sections) {
      section.toggleAttribute('data-sequenced', motion.matches);
      if (!motion.matches) continue;
      const bounds = section.getBoundingClientRect();
      const top = bounds.top + parseFloat(getComputedStyle(section).paddingTop);
      if (bounds.bottom < -viewport || top > viewport * 1.2) continue;

      const footerProgress = section.id === 'prototype-footer'
        ? 1 - (bounds.bottom - viewport) / (viewport * .28)
        : 0;
      const grid = section.querySelector('.next-plans, .security-cards');
      const gridTop = grid?.getBoundingClientRect().top;
      let previousRow = -1;
      let positionInRow = 0;
      elements.forEach((element, index) => {
        let start = top;
        let delay = index * .075;
        if (element.parentElement === grid) {
          const row = element.offsetTop;
          positionInRow = row === previousRow ? positionInRow + 1 : 0;
          previousRow = row;
          start = gridTop + row;
          delay = positionInRow * .065;
        } else if (!wide.matches) {
          start = bounds.top + offsetWithin(element, section);
          delay = 0;
        }
        const progress = Math.min(1, Math.max(0, footerProgress, (1.05 * viewport - start) / (.44 * viewport) - delay));
        const amount = progress ** 3 * (progress * (progress * 6 - 15) + 10);
        element.style.setProperty('--arrival-in', amount.toFixed(4));
      });
    }
  }

  function schedule() {
    frame ??= requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  window.addEventListener('smartender:section-language', schedule);
  motion.addEventListener('change', schedule);
  wide.addEventListener('change', schedule);
  schedule();
})();
