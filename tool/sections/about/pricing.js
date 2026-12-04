(() => {
  if (document.documentElement.dataset.version !== 'v4') return;
  const section = document.querySelector('#pricing');
  const grid = section.querySelector('.next-plans');
  const cards = [...grid.querySelectorAll('.plan-column')];
  for (const column of cards) {
    const card = column.querySelector('.plan-card');
    const action = column.querySelector('.plan-cta');
    card.addEventListener('click', () => {
      if (window.getSelection()?.isCollapsed === false) return;
      action.click();
    });
  }
})();
