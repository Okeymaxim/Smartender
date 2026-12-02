(() => {
  'use strict';

  if (document.documentElement.dataset.version !== 'v4') return;
  const section = document.querySelector('.product-overview');
  const opening = document.querySelector('.opening');
  const network = document.getElementById('network');
  const canvas = document.querySelector('.overview-transfer');
  const context = canvas.getContext('2d');
  const icons = [...section.querySelectorAll('.overview-icon')];
  const title = section.querySelector('h2');
  const intro = section.querySelector('.overview-heading > p');
  const benefits = section.querySelector('.overview-benefits');
  const tracks = [...opening.querySelectorAll('[data-scroll-exit]')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const wide = matchMedia('(min-width: 821px)');
  const control = section.querySelector('.overview-motion');
  const cards = section.querySelector('.overview-cards');
  const panels = [...cards.children];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let pointer;
  let magnet;
  let cardPointer;
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value * value * (3 - 2 * value);
  const mix = (from, to, amount) => from + (to - from) * amount;
  const shapes = icons.map(icon => [...icon.querySelectorAll('[data-particle-path]')]
    .flatMap(path => {
      const length = path.getTotalLength();
      const samples = Math.max(4, Math.ceil(length / 6));
      return Array.from({ length: samples }, (_, index) => path.getPointAtLength(length * index / samples));
    }));
  const logo = readLogo();
  let points;
  let queued = false;

  function readLogo() {
    const source = document.querySelector('#site-header .brand img').getAttribute('src');
    const documentLogo = new DOMParser().parseFromString(atob(source.split(',')[1]), 'image/svg+xml');
    const svg = document.importNode(documentLogo.documentElement, true);
    svg.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:1px;height:1px';
    document.body.append(svg);
    const outlines = [...svg.querySelectorAll('path, circle')];
    const lengths = outlines.map(path => path.getTotalLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const size = shapes.reduce((sum, shape) => sum + shape.length, 0);
    const samples = Array.from({ length: size }, (_, index) => {
      let remaining = (index + .5) / size * total;
      let edge = 0;
      while (edge < lengths.length - 1 && remaining > lengths[edge]) remaining -= lengths[edge++];
      const point = outlines[edge].getPointAtLength(remaining);
      return { x: point.x / 1378 - .5, y: point.y / 1378 - .5 };
    });
    svg.remove();
    samples.sort((a, b) => a.x - b.x);
    return shapes.map((shape, group) => {
      const previous = shapes.slice(0, group).reduce((sum, item) => sum + item.length, 0);
      return samples.slice(previous, previous + shape.length);
    });
  }

  function reveal(progress, start, end) {
    return smooth(clamp((progress - start) / (end - start)));
  }

  function showContent(progress) {
    title.style.setProperty('--arrival-in', reveal(progress, .27, .64));
    intro.style.setProperty('--arrival-in', reveal(progress, .35, .70));
    panels.forEach((panel, index) => {
      const offset = index * .045;
      panel.style.setProperty('--arrival-in', reveal(progress, .43 + offset, .83 + offset));
    });
    benefits.style.setProperty('--arrival-in', reveal(progress, .62, .96));
    icons.forEach((icon, index) => {
      const t = reveal(progress, .65 + index * .035, .92 + index * .025);
      const overshoot = Math.sin(Math.PI * t) * t * .48;
      icon.style.setProperty('--icon-in', Math.max(.001, t + overshoot));
    });
  }

  function sampleMap() {
    const rect = network.getBoundingClientRect();
    const visible = (network.readOverviewPoints?.() ?? []).filter(point =>
      point.x > 0 && point.x < rect.width && point.y > 0 && point.y < rect.height);
    if (!visible.length) return;
    visible.sort((a, b) => a.x - b.x);
    points = shapes.map((_, group) => visible.slice(
      Math.floor(group * visible.length / shapes.length),
      Math.floor((group + 1) * visible.length / shapes.length),
    ));
    network.setOverviewPoints(points.flat().map(point => point.id));
  }

  function applyHeroExit(progress) {
    for (const element of tracks) {
      const start = Number(element.dataset.exitStart);
      const end = Number(element.dataset.exitEnd);
      const step = clamp((progress - start) / (end - start));
      element.toggleAttribute('data-scroll-exit-active', step > 0);
      element.style.setProperty('--exit-progress', smooth(step));
      element.style.setProperty('--exit-opacity', 1 - smooth(clamp((step - .22) / .78)));
    }
  }

  function paint() {
    queued = false;
    if (cardPointer) {
      const bounds = cards.getBoundingClientRect();
      const x = clamp((cardPointer.x - bounds.left) / bounds.width);
      cards.style.setProperty('--glow-x', x * 100 + '%');
      cards.style.setProperty('--glow-y', clamp((cardPointer.y - bounds.top) / bounds.height) * bounds.height + 'px');
      cards.style.setProperty('--glow-hue', x < .5 ? mix(150, 214, x * 2) : mix(214, 36 + 360, (x - .5) * 2));
    }
    const sectionRect = section.getBoundingClientRect();
    const viewport = innerHeight;
    const allowed = motion.matches && !section.hasAttribute('data-paused');
    section.toggleAttribute('data-in-view', sectionRect.top < viewport && sectionRect.bottom > 0);
    const scroll = allowed && wide.matches ? clamp((viewport - sectionRect.top) / (viewport * .86)) : 0;
    const sequenced = allowed && wide.matches;
    section.toggleAttribute('data-sequenced', sequenced);
    if (sequenced) showContent(scroll);
    applyHeroExit(scroll);
    if (!scroll && points) {
      points = undefined;
      network.setOverviewPoints([]);
    }
    if (context && scroll > 0 && scroll < 1 && !points) sampleMap();
    const transferring = Boolean(points && scroll > 0 && scroll < 1);
    opening.toggleAttribute('data-overview-handoff', Boolean(points && scroll > 0));
    canvas.hidden = !transferring;
    if (!transferring) {
      magnet = undefined;
      return;
    }
    if (pointer) {
      magnet ??= { x: pointer.x, y: pointer.y, strength: 0 };
      magnet.x = mix(magnet.x, pointer.x, .19);
      magnet.y = mix(magnet.y, pointer.y, .19);
    }
    if (magnet) magnet.strength = mix(magnet.strength, Number(Boolean(pointer)), .16);
    if (magnet && (pointer || magnet.strength > .01)) schedule();

    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(innerWidth * ratio);
    const height = Math.round(viewport * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, innerWidth, viewport);
    const origin = network.getBoundingClientRect();
    const collectedAt = .35;
    const collect = reveal(scroll, 0, collectedAt);
    const mixedAt = .57;
    const mixing = clamp((scroll - collectedAt) / (mixedAt - collectedAt));
    const disperse = reveal(scroll, mixedAt, .91);
    const twist = smooth(mixing) * Math.PI * 1.75;
    const spin = disperse * Math.PI * 2;
    const flare = Math.sin(disperse * Math.PI);
    const logoSize = Math.min(196, viewport * .34);
    const logoX = innerWidth * mix(.56, .43, smooth(mixing));
    const logoY = viewport * mix(.38, .32, smooth(mixing));
    const orbit = Math.sin(mixing * Math.PI * .67) * (1 - disperse);
    const tint = reveal(scroll, .05, .31);
    const tintFromMap = target => 'rgb(' + target.map((channel, index) =>
      Math.round(mix([73, 94, 96][index], channel, tint))).join(' ') + ')';
    const green = tintFromMap([36, 103, 80]);
    const amber = tintFromMap([218, 154, 57]);

    shapes.forEach((shape, group) => {
      const target = icons[group].getBoundingClientRect();
      const width = icons[group].offsetWidth;
      const scale = width / 120;
      const centerX = target.left + target.width / 2;
      const centerY = target.top + target.height / 2;
      const groupPoints = points[group];
      groupPoints.forEach((from, index) => {
        const slot = Math.floor(index * shape.length / groupPoints.length);
        const point = shape[slot];
        const mark = logo[group][slot];
        const spreadX = Math.sin(from.id * 2.37) * collect;
        const spreadY = Math.cos(from.id * 1.91) * collect;
        const radius = Math.hypot(mark.x, mark.y);
        const angle = Math.atan2(mark.y, mark.x) + twist * (1.52 - radius * 1.8) +
          Math.sin(from.id * 1.13) * 1.05 * mixing;
        const wave = Math.sin(from.id * 2.17) * .5 + .5;
        const spread = radius * logoSize * (1 - .20 * mixing) + orbit * (22 + wave * 45);
        const spiralX = Math.cos(angle) * spread;
        const spiralY = Math.sin(angle) * spread * (1 - orbit * .37);
        const gatheredX = mix(origin.left + from.x, logoX + spiralX + spreadX * 2.4, collect);
        const gatheredY = mix(origin.top + from.y, logoY + spiralY + spreadY * 2.4, collect);
        const depth = Math.cos(index * 1.14) * 16;
        const dx = point.x - 60;
        const dxTurned = mix(dx, dx * Math.cos(spin) + depth * Math.sin(spin), flare);
        let x = mix(gatheredX, centerX + dxTurned * scale + spreadX * 2, disperse) + (group - 1) * 70 * flare;
        let y = mix(gatheredY, centerY + (point.y - 52) * scale + spreadY * 2, disperse) - 54 * flare;
        let pull = 0;
        if (magnet) {
          const dx = magnet.x - x;
          const dy = magnet.y - y;
          pull = smooth(clamp(1 - Math.hypot(dx, dy) / 150)) * magnet.strength * reveal(scroll, 0, .13);
          x += (dx * .73 - dy * .17) * pull;
          y += (dy * .73 + dx * .17) * pull;
        }
        if (orbit > .04 && from.id % 7 === 0) {
          const trail = orbit * (9 + wave * 12);
          context.globalAlpha = orbit * .20;
          context.strokeStyle = from.id % 3 === 0 ? amber : green;
          context.lineWidth = .8;
          context.beginPath();
          context.moveTo(x + Math.sin(angle) * trail, y - Math.cos(angle) * trail * .68);
          context.quadraticCurveTo(x + Math.sin(angle) * trail * .45, y - Math.cos(angle) * trail * .46, x, y);
          context.stroke();
        }
        context.globalAlpha = (1 - reveal(scroll, .86, .99)) * (.64 + wave * .26);
        context.fillStyle = index % 9 === 0 ? amber : green;
        context.beginPath();
        context.arc(x, y, 1.22 + .57 * flare + .65 * pull, 0, Math.PI * 2);
        context.fill();
      });
    });
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }

  function syncMotion() {
    control.hidden = !motion.matches;
    if (!motion.matches) clearPointer();
    schedule();
  }

  cards.addEventListener('pointermove', event => {
    if (!finePointer.matches || !motion.matches || event.pointerType === 'touch' || section.hasAttribute('data-paused')) return;
    cardPointer = { x: event.clientX, y: event.clientY };
    cards.setAttribute('data-pointer', '');
    schedule();
  });
  function clearPointer() {
    cardPointer = undefined;
    cards.removeAttribute('data-pointer');
  }
  cards.addEventListener('pointerleave', clearPointer);
  window.addEventListener('pointermove', event => {
    if (!finePointer.matches || !motion.matches || event.pointerType === 'touch') return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!canvas.hidden) schedule();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = undefined;
    if (!canvas.hidden) schedule();
  });
  finePointer.addEventListener('change', clearPointer);
  control.addEventListener('click', () => {
    const paused = section.toggleAttribute('data-paused');
    if (paused) clearPointer();
    control.textContent = paused ? 'Resume animation' : 'Pause animation';
    schedule();
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', () => {
    if (points) network.setOverviewPoints([]);
    points = undefined;
    schedule();
  }, { passive: true });
  motion.addEventListener('change', syncMotion);
  wide.addEventListener('change', schedule);
  syncMotion();
})();
