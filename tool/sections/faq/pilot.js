(() => {
  if (document.documentElement.dataset.version !== 'v4') return;

  const mark = document.querySelector('.next-pilot-mark');
  const brand = document.querySelector('#site-header .brand img');
  const image = mark.querySelector('img');
  const canvas = mark.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!brand) return;
  image.src = brand.src;
  image.hidden = false;
  if (!context || !('IntersectionObserver' in window)) return;

  const size = 144;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = false;
  let frame;
  let started;
  let points = [];

  function sampleMark() {
    const source = document.createElement('canvas');
    source.width = source.height = size;
    const sampler = source.getContext('2d');
    sampler.drawImage(image, 8, 8, 128, 128);
    const pixels = sampler.getImageData(0, 0, size, size).data;
    for (let y = 8; y < 136; y += 3) {
      for (let x = 8; x < 136; x += 3) {
        if (pixels[(y * size + x) * 4 + 3] < 140) continue;
        const angle = (points.length * 2.39996) % (Math.PI * 2);
        const spread = 24 + (points.length % 19) * 2;
        points.push({ x, y, angle, spread });
      }
    }
    canvas.width = canvas.height = size;
    sync();
  }

  function paint(now) {
    started ??= now;
    const phase = ((now - started) % 4800) / 4800;
    const clamp = value => Math.max(0, Math.min(1, value));
    const t = clamp(phase < .41 ? phase / .41 : (1 - phase) / .21);
    const gather = t * t * (3 - 2 * t);
    const orbit = 1 - gather;
    const fade = clamp((gather - .8) / .2);
    image.style.opacity = fade;
    context.clearRect(0, 0, size, size);
    context.globalAlpha = 1 - fade;
    points.forEach((point, index) => {
      const spin = point.angle + orbit * 2.4;
      const x = point.x * gather + (72 + Math.cos(spin) * point.spread) * orbit;
      const y = point.y * gather + (72 + Math.sin(spin) * point.spread) * orbit;
      context.fillStyle = index % 7 === 0 ? '#bd8627' : '#126c4c';
      context.beginPath();
      context.arc(x, y, index % 4 === 0 ? 1.8 : 1.25, 0, Math.PI * 2);
      context.fill();
    });
    frame = requestAnimationFrame(paint);
  }

  function sync() {
    if (visible && motion.matches && points.length && !document.hidden) {
      canvas.hidden = false;
      frame ??= requestAnimationFrame(paint);
      return;
    }
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    started = undefined;
    canvas.hidden = true;
    image.style.removeProperty('opacity');
  }

  if (image.complete && image.naturalWidth) sampleMark();
  else image.addEventListener('load', sampleMark, { once: true });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: .15 }).observe(mark);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
