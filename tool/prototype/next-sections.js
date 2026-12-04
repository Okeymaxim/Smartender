(() => {
  if (document.documentElement.dataset.version !== 'v4') return;
  const form = document.querySelector('#next-pilot-form');
  const options = [...form.querySelectorAll('option[data-ru]')];
  const english = options.map(option => option.textContent);
  function localizeOptions() {
    const russian = document.documentElement.lang === 'ru';
    options.forEach((option, index) => {
      option.textContent = russian ? option.dataset.ru : english[index];
    });
  }
  localizeOptions();
  window.addEventListener('smartender:section-language', localizeOptions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const fields = [
      ['Full name', 'name'], ['Work email', 'email'], ['Company', 'company'],
      ['Phone', 'phone'], ['Sector', 'sector'], ['Bid frequency', 'frequency'],
    ];
    const body = fields.map(([label, key]) => label + ': ' + data.get(key));
    body.push('', 'I agree that Smartender may contact me about the pilot in line with POPIA.');
    location.href = 'mailto:support@smartender.co.za?subject=' + encodeURIComponent('Smartender pilot request') + '&body=' + encodeURIComponent(body.join('\n'));
  });

  const canTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  for (const card of document.querySelectorAll('.next-section [data-tilt]')) {
    card.addEventListener('pointermove', event => {
      if (!canTilt.matches || event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--next-x', (0.5 - (event.clientY - rect.top) / rect.height) * 6 + 'deg');
      card.style.setProperty('--next-y', ((event.clientX - rect.left) / rect.width - 0.5) * 8 + 'deg');
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--next-x');
      card.style.removeProperty('--next-y');
    });
  }
})();
