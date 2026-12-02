(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const updateHeader = () => header.toggleAttribute('data-scrolled', window.scrollY > 8);

  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('pageshow', updateHeader);
  updateHeader();
})();
