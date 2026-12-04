(() => {
  if (document.documentElement.dataset.version !== 'v4') return;
  const range = document.querySelector('#next-bid-range');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scenarios = [
    { price: 1180000, margin: 15, chance: 81 },
    { price: 1240000, margin: 19, chance: 74 },
    { price: 1320000, margin: 24, chance: 62 },
  ];
  const samples = [
    { price: 1100000, margin: 95600 / 1100000 * 100, chance: 88 },
    scenarios[0],
    { price: 1210000, margin: 205600 / 1210000 * 100, chance: 78 },
    scenarios[1],
    { price: 1280000, margin: 275600 / 1280000 * 100, chance: 69 },
    scenarios[2],
    { price: 1400000, margin: 395600 / 1400000 * 100, chance: 49 },
  ];
  const gauge = document.querySelector('.bid-calc-gauge');
  const scenarioButtons = [...document.querySelectorAll('[data-bid-option]')];
  const outcomes = Object.fromEntries([...document.querySelectorAll('[data-calc]')].map(el => [el.dataset.calc, el]));
  const rand = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 });
  function updateBid() {
    const price = Number(range.value);
    const upper = samples.findIndex((sample, index) => index > 0 && price <= sample.price);
    const [low, high] = samples.slice(upper - 1, upper + 1);
    const progress = (price - low.price) / (high.price - low.price);
    const margin = low.margin + (high.margin - low.margin) * progress;
    const chance = Math.round(low.chance + (high.chance - low.chance) * progress);
    outcomes.price.textContent = rand.format(price);
    outcomes.margin.textContent = Math.round(margin) + '%';
    outcomes.chance.textContent = chance + '%';
    outcomes.profit.textContent = rand.format(Math.round(price * margin / 100));
    range.setAttribute('aria-valuetext', rand.format(price));
    range.style.setProperty('--bid-range-fill', `${(price - Number(range.min)) / (Number(range.max) - Number(range.min)) * 100}%`);
    gauge.style.setProperty('--bid-chance', chance);
    const closest = scenarios.reduce((best, scenario, index) =>
      Math.abs(price - scenario.price) < Math.abs(price - scenarios[best].price) ? index : best, 0);
    scenarioButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === closest)));
  }
  const calculator = range.closest('.bid-calculator');
  let dragPointer = null;
  let previewFrame = null;
  let previewed = false;
  let interacted = false;
  let originalValue;

  function stopPreview(restore = false) {
    if (previewFrame === null) return;
    cancelAnimationFrame(previewFrame);
    previewFrame = null;
    calculator.removeAttribute('data-previewing');
    if (restore) {
      range.value = originalValue;
      updateBid();
    }
  }

  function startPreview() {
    if (previewed || interacted || motion.matches || document.hidden) return;
    previewed = true;
    originalValue = range.value;
    const min = Number(range.min);
    const span = Number(range.max) - min;
    const initial = (Number(originalValue) - min) / span;
    const path = [initial, .25, .75, .25, .75, initial];
    const durations = [440, 1400, 1400, 1400, 760];
    const started = performance.now();
    calculator.setAttribute('data-previewing', '');
    function tick(now) {
      let elapsed = now - started;
      for (let index = 0; index < durations.length; index += 1) {
        const duration = durations[index];
        if (elapsed > duration) { elapsed -= duration; continue; }
        const progress = .5 - .5 * Math.cos(Math.PI * Math.max(0, elapsed) / duration);
        range.value = min + span * (path[index] + (path[index + 1] - path[index]) * progress);
        updateBid();
        previewFrame = requestAnimationFrame(tick);
        return;
      }
      stopPreview(true);
    }
    previewFrame = requestAnimationFrame(tick);
  }

  function interruptPreview() {
    interacted = true;
    stopPreview();
  }
  if ('IntersectionObserver' in window) {
    const previewObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startPreview();
      else stopPreview(true);
    }, { threshold: .35 });
    previewObserver.observe(calculator);
  }
  motion.addEventListener('change', () => { if (motion.matches) stopPreview(true); });
  function endDrag(event) {
    if (event.pointerId !== undefined && event.pointerId !== dragPointer) return;
    dragPointer = null;
    calculator.removeAttribute('data-dragging');
  }
  range.addEventListener('pointerdown', event => {
    if (event.button !== 0 || dragPointer !== null) return;
    interruptPreview();
    dragPointer = event.pointerId;
    calculator.setAttribute('data-dragging', '');
  });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', endDrag);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { endDrag({}); stopPreview(true); }
  });
  range.addEventListener('input', () => { interruptPreview(); updateBid(); });
  scenarioButtons.forEach((button, index) => button.addEventListener('click', () => {
    interruptPreview();
    range.value = scenarios[index].price;
    updateBid();
  }));
  updateBid();

  const checklist = document.querySelector('.next-checks');
  const checkFrame = checklist.closest('.bid-check-frame');
  const rows = [...checklist.children].slice(2);
  function texts(element) {
    return [...element.querySelectorAll('[data-copy]')];
  }
  function fill(nodes, labels) {
    nodes.forEach((node, index) => { node.textContent = labels[index]; });
  }
  const details = rows.map(row => texts(row.querySelector('p')));
  const originals = details.map(nodes => nodes.map(node => node.textContent));
  const statuses = rows.map(row => row.dataset.state);
  const resolved = [
    ['Renewed certificate uploaded · valid to Nov 2027', 'Новый сертификат загружен · действует до ноября 2027'],
    ['Letter uploaded · valid for this tender', 'Справка загружена · подходит для этого тендера'],
    ['CIA-certified lead added · CV and certificate in your Vault', 'Руководитель с CIA добавлен · резюме и сертификат в Vault'],
  ];
  const note = texts(document.querySelector('#bid-check-note'));
  const notes = [
    note.map(node => node.textContent),
    ['B-BBEE certificate renewed. Two requirements remain.', 'Сертификат B-BBEE обновлён. Осталось два требования.'],
    ['COIDA letter uploaded. Check the lead’s qualification.', 'Справка COIDA загружена. Осталось проверить квалификацию руководителя.'],
    ['All key items met — ready for you to review, sign and submit.', 'Все ключевые требования выполнены. Проверьте, подпишите и подайте заявку.'],
  ];
  const count = texts(document.querySelector('#check-count'));
  const progress = document.querySelector('.bid-check-progress');
  let step = 0;
  let timer;
  let visible = false;

  function renderCheck() {
    const total = 12 + step;
    fill(count, [`${total} of 15 met`, `${total} из 15 выполнены`]);
    progress.setAttribute('aria-valuenow', total);
    progress.style.setProperty('--bid-check-fill', total / 15 * 100 + '%');
    rows.forEach((row, index) => {
      row.dataset.state = index < step ? 'ok' : statuses[index];
      row.toggleAttribute('data-checking', index === step);
      fill(details[index], index < step ? resolved[index] : originals[index]);
    });
    fill(note, notes[step]);
  }

  function syncPlayback() {
    clearTimeout(timer);
    const running = visible && !motion.matches && !document.hidden;
    checkFrame.toggleAttribute('data-running', running);
    if (!running) return;
    timer = setTimeout(() => {
      step = (step + 1) % notes.length;
      renderCheck();
      syncPlayback();
    }, step === 3 ? 4300 : 2600);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: .25 }).observe(checkFrame);
  }
  motion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  renderCheck();
  syncPlayback();
})();
