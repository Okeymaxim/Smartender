'use strict';

function initPrototypeTransitions(workspace, shortlist, getResultDots) {
  const experience = document.querySelector('.experience');

  function alignWorkspaceLink() {
    if (location.hash !== '#smartbot') return;
    requestAnimationFrame(() => {
      const anchor = document.getElementById('smartbot');
      if (location.hash !== '#smartbot' || !anchor) return;
      const target = window.scrollY + anchor.getBoundingClientRect().top;
      if (Math.abs(target - window.scrollY) > 2) window.scrollTo({ top: target, behavior: 'instant' });
    });
  }

  // The desktop workspace swaps in a measured anchor after the base preview loads.
  const workspaceAnchor = new MutationObserver(() => {
    alignWorkspaceLink();
    schedule();
  });
  workspaceAnchor.observe(experience, { attributes: true, attributeFilter: ['data-handoff'] });
  window.addEventListener('pageshow', alignWorkspaceLink);
  window.addEventListener('hashchange', alignWorkspaceLink);
  alignWorkspaceLink();

  const animation = document.getElementById('shortlist-bridge');
  const ctx = animation.getContext('2d');
  const stage = workspace.querySelector('.assembly-folder');
  const motion = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value ** 3 * (value * (value * 6 - 15) + 10);
  const readTracks = block => [...block.querySelectorAll('[data-scroll-exit]')].map(element => ({
    element, start: Number(element.dataset.exitStart), end: Number(element.dataset.exitEnd), last: 0,
  }));
  const heroTracks = readTracks(experience.querySelector('.opening'));
  const workspaceTracks = readTracks(workspace);
  let queued = false;
  const particles = Array.from({ length: 54 }, (_, i) => ({
    layer: i % 3, offset: Math.sin(i * 2.13), curve: Math.cos(i * 1.63), weight: (i % 5) / 4,
  }));

  function applyExit(tracks, progress) {
    for (const track of tracks) {
      const local = clamp((progress - track.start) / (track.end - track.start));
      if (local === track.last) continue;
      track.last = local;
      track.element.toggleAttribute('data-scroll-exit-active', local > 0);
      track.element.style.setProperty('--exit-progress', smooth(local).toFixed(4));
      track.element.style.setProperty('--exit-opacity', (1 - smooth(clamp((local - .23) / .77))).toFixed(4));
    }
  }

  function paint() {
    queued = false;
    const top = shortlist.getBoundingClientRect().top;
    const height = innerHeight;
    const progress = clamp((height * .99 - top) / (height * .89));
    const anchor = experience.querySelector('.handoff-anchor');
    const heroHandoff = motion.matches && experience.hasAttribute('data-handoff') && anchor;
    experience.toggleAttribute('data-directional-motion', Boolean(heroHandoff));
    applyExit(heroTracks, heroHandoff ? clamp(-experience.getBoundingClientRect().top / Math.max(1, anchor.offsetTop)) : 0);
    applyExit(workspaceTracks, motion.matches ? progress : 0);

    animation.hidden = !ctx || !motion.matches || progress <= 0 || progress >= 1;
    if (animation.hidden) return;

    const pixel = Math.min(devicePixelRatio || 1, 2);
    const width = innerWidth;
    if (animation.width !== Math.round(width * pixel) || animation.height !== Math.round(height * pixel)) {
      animation.width = Math.round(width * pixel);
      animation.height = Math.round(height * pixel);
    }
    ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const origin = stage.getBoundingClientRect();
    const destinations = getResultDots().map(dot => dot.getBoundingClientRect());
    const t = progress * progress * (3 - 2 * progress);
    const alpha = clamp(progress * 14) * clamp((1 - progress) * 10);
    particles.forEach((part, index) => {
      const target = destinations[index % destinations.length];
      const anchorX = origin.left + origin.width * (.49 + part.offset * .38);
      const anchorY = origin.top + origin.height * (.34 + part.layer * .11 + part.curve * .12);
      const x = anchorX + (target.x - anchorX) * t;
      const y = anchorY + (target.y - anchorY) * t + Math.sin(Math.PI * t) * part.curve * height * .13;
      const radius = (1.1 + part.weight * 2.2) * (1 - t * .28);
      ctx.globalAlpha = alpha * (.38 + part.weight * .52);
      ctx.fillStyle = index % 8 === 0 ? '#ba8425' : '#217457';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  motion.addEventListener('change', schedule);
  schedule();
}
