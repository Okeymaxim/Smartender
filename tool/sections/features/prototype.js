'use strict';

(() => {
  if (document.documentElement.dataset.version !== 'v4') return;

  const workspace = document.querySelector('.workflow');
  const stage = workspace.querySelector('.workflow-stage');
  const demo = stage.querySelector('.assembly-demo');
  const visual = demo.querySelector('.assembly-visual');
  const folder = demo.querySelector('.assembly-folder');
  const inputs = [...demo.querySelectorAll('.assembly-input')];
  const options = [...workspace.querySelectorAll('[data-assembly-scenario]')];
  const manifest = demo.querySelector('.assembly-manifest');
  const manifestList = document.getElementById('assembly-manifest-list');
  const packageName = document.getElementById('assembly-package');
  const status = document.getElementById('assembly-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let language = document.documentElement.lang;
  let scenario = 'ict';
  let state = 'idle';
  let revision = 0;
  let activeAnimations = [];

  workspace.setAttribute('aria-labelledby', 'assembly-title');
  stage.removeAttribute('aria-hidden');

  function setState(next) {
    state = next;
    demo.dataset.state = next;
    const words = assemblyLabels[language];
    status.textContent = words[next];
  }

  function render() {
    const words = assemblyLabels[language];
    const example = assemblyScenarios[scenario][language];
    for (const element of workspace.querySelectorAll('[data-assembly-copy]')) {
      element.textContent = words[element.dataset.assemblyCopy];
    }
    workspace.querySelector('.assembly-picker').setAttribute('aria-label', words.chooser);
    for (const option of options) {
      option.setAttribute('aria-pressed', String(option.dataset.assemblyScenario === scenario));
    }
    inputs.forEach((input, index) => { input.querySelector('small').textContent = example.inputs[index]; });
    packageName.textContent = example.name;
    manifestList.replaceChildren(...example.files.map(file => {
      const item = document.createElement('li');
      item.textContent = file;
      return item;
    }));
    setState(state);
  }

  function stopMotion() {
    for (const animation of activeAnimations) animation.cancel();
    activeAnimations = [];
    for (const file of visual.querySelectorAll('.assembly-flying-file')) file.remove();
  }

  function assemble(next) {
    const current = ++revision;
    stopMotion();
    scenario = next;
    manifest.open = false;
    state = reduced.matches ? 'ready' : 'preparing';
    render();
    window.dispatchEvent(new CustomEvent('smartender:assembly-scenario', { detail: scenario }));
    if (reduced.matches || !folder.animate) {
      setState('ready');
      return;
    }

    const origin = visual.getBoundingClientRect();
    const destination = folder.getBoundingClientRect();
    const targetX = destination.left + destination.width * .56 - origin.left;
    const targetY = destination.top + destination.height * .56 - origin.top;
    inputs.forEach((input, index) => {
      const bounds = input.querySelector('.assembly-file').getBoundingClientRect();
      const x = bounds.left - origin.left + bounds.width * .5;
      const y = bounds.top - origin.top + bounds.height * .5;
      const curveX = x + (targetX - x) * .48;
      const curveY = y + (targetY - y) * .45 - (24 + index * 8);
      const file = document.createElement('span');
      file.className = 'assembly-flying-file';
      file.setAttribute('aria-hidden', 'true');
      visual.append(file);
      const move = (left, top, angle, scale) => 'translate(' + left + 'px,' + top + 'px) translate(-50%,-50%) rotate(' + angle + 'deg) scale(' + scale + ')';
      activeAnimations.push(file.animate([
        { transform: move(x, y, -14, .9), opacity: 0 },
        { transform: move(curveX, curveY, 13, 1.16), opacity: 1, offset: .48 },
        { transform: move(targetX, targetY, 0, .4), opacity: 0 },
      ], { duration: 650, delay: index * 135, easing: 'cubic-bezier(.3,0,.25,1)', fill: 'both' }));
    });
    activeAnimations.push(folder.animate([
      { transform: 'rotate(0) scale(1)' },
      { transform: 'rotate(-4deg) scale(.95)', offset: .35 },
      { transform: 'rotate(2deg) scale(1.07)', offset: .7 },
      { transform: 'rotate(0) scale(1)' },
    ], { duration: 360, delay: 760, easing: 'ease-out' }));

    Promise.allSettled(activeAnimations.map(animation => animation.finished)).then(() => {
      if (current !== revision) return;
      stopMotion();
      setState('ready');
    });
  }

  for (const option of options) option.addEventListener('click', () => assemble(option.dataset.assemblyScenario));
  window.addEventListener('smartender:section-language', event => {
    language = event.detail;
    render();
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches || state !== 'preparing') return;
    ++revision;
    stopMotion();
    setState('ready');
  });
  render();
})();
