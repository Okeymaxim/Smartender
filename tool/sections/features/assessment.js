(() => {
  'use strict';

  if (document.documentElement.dataset.version !== 'v4') return;
  const section = document.getElementById('assessment');
  const profile = document.getElementById('bid-profile');
  const board = section.querySelector('.bid-board');
  const ranking = document.getElementById('bid-ranking');
  const heading = section.querySelector('.bid-heading');
  const arrivals = [heading.querySelector('h2'), heading.querySelector('p'), board.querySelector('.bid-board-frame'), heading.querySelector('ul')];
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const wide = matchMedia('(min-width: 821px)');
  const initialOrder = [2, 0, 4, 1, 3];
  let frame;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const results = section.querySelector('.bid-results');
  const detail = document.getElementById('bid-detail');
  const copy = {
    en: {
      profile: 'Profile', example: 'Sample portfolio', opportunities: 'Opportunities', ranking: 'Ranking by profile match', ranked: 'Ranked by profile match', open: 'Brief me',
      matches: 'Tender matches', demo: 'Demo data', high: 'Strong fit', medium: 'Review the requirements', low: 'Low fit',
      addCV: 'Add 1 senior CV to improve', brief: 'Tender briefing', closes: 'Closes', estimate: 'Illustrative chance of success',
      why: 'Why it fits', next: 'What to improve or check',
    },
    ru: {
      titleStart: 'Знайте свои', titleAccent: 'шансы', titleEnd: 'до того, как ввяжетесь в тендер',
      subtitle: 'Оцените, насколько закупка подходит вашей компании, что может помешать и что улучшить до подготовки заявки.',
      find: 'Находите подходящие тендеры', rank: 'Сравнивайте закупки по профилю компании',
      briefings: 'Смотрите ключевые требования в сводке', explain: 'Узнавайте, из чего складывается балл', odds: 'Смотрите оценку шанса успеха', improve: 'Узнавайте, как усилить заявку',
      profile: 'Профиль', example: 'Пример портфеля', opportunities: 'Закупки', ranking: 'Сортировка по соответствию', ranked: 'По соответствию профилю', open: 'Сводка',
      matches: 'Подходящие тендеры', demo: 'Демо-данные', high: 'Высокое соответствие', medium: 'Проверьте требования', low: 'Низкое соответствие',
      addCV: 'Добавьте одно резюме старшего специалиста', brief: 'Сводка по тендеру', closes: 'Срок подачи',
      estimate: 'Демо-оценка шанса успеха', why: 'Почему подходит', next: 'Что улучшить или проверить',
    },
  };
  const sample = [
    {
      id: 'sample-audit', score: 8.1, estimate: 62, closing: '2027-02-18', method: 'RFP', region: 'Gauteng',
      title: { en: 'Appointment of a panel of internal auditors', ru: 'Формирование группы внутренних аудиторов' },
      reason: { en: 'The team has comparable public-sector audit experience.', ru: 'У команды есть сопоставимый опыт аудита в госсекторе.' },
      condition: { en: 'Check the independence declarations and include references for two similar projects.', ru: 'Проверьте декларации независимости и приложите рекомендации по двум похожим проектам.' },
    },
    {
      id: 'sample-ict', score: 7.4, estimate: 53, closing: '2027-02-24', method: 'RFQ',
      title: { en: 'ICT governance framework and policy review', ru: 'Проверка политики и системы управления ИТ' },
      reason: { en: 'The portfolio includes governance and policy assignments.', ru: 'В портфеле есть проекты по управлению и разработке политик.' },
      condition: { en: 'Add one example of a policy review delivered at a comparable scale.', ru: 'Добавьте пример проверки политики сопоставимого масштаба.' },
    },
    {
      id: 'sample-legal', score: 6.2, estimate: 37, closing: '2027-03-03', method: 'RFP', advice: 'addCV',
      title: { en: 'Legal advisory services for an infrastructure programme', ru: 'Юридическое сопровождение инфраструктурной программы' },
      reason: { en: 'The legal scope fits, but one senior specialist’s experience is missing from the profile.', ru: 'Задача соответствует профилю, но в нём не подтверждён опыт одного старшего специалиста.' },
      condition: { en: 'Add one senior specialist’s CV showing experience with comparable infrastructure projects.', ru: 'Добавьте одно резюме старшего специалиста с опытом сопоставимых инфраструктурных проектов.' },
    },
    {
      id: 'sample-records', score: 7.0, estimate: 47, closing: '2027-03-05', method: 'RFP',
      title: { en: 'Records digitisation and migration services', ru: 'Оцифровка и перенос архивов' },
      reason: { en: 'The team has experience migrating comparable document collections.', ru: 'У команды есть опыт переноса сопоставимых архивов.' },
      condition: { en: 'Add a migration plan that explains how restricted documents will be handled.', ru: 'Добавьте план переноса с описанием работы с документами ограниченного доступа.' },
    },
    {
      id: 'sample-hvac', score: 3.5, estimate: 14, closing: '2027-02-20', method: 'RFP', region: 'KwaZulu-Natal',
      title: { en: 'Supply and installation of HVAC systems', ru: 'Поставка и монтаж систем вентиляции и кондиционирования' },
      reason: { en: 'The required contractor grading is missing from the profile.', ru: 'В профиле отсутствует требуемая категория подрядчика.' },
      condition: { en: 'Verify the required CIDB grading before spending time on the bid.', ru: 'Проверьте обязательную категорию CIDB перед подготовкой заявки.' },
    },
  ];
  let language = document.documentElement.lang;
  let selected;
  let ranked = !motion.matches;
  let timer;
  const word = key => copy[language][key] ?? shortlistCopy[language][key];

  function node(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-ZA', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(value + 'T00:00:00Z'));
  }

  function showBrief(record) {
    selected = record.id;
    detail.hidden = false;
    for (const row of results.children) row.setAttribute('aria-pressed', String(row.dataset.id === selected));
    detail.replaceChildren(node('h4', word('brief')));
    for (const [label, value] of [['estimate', record.estimate + '%'], ['why', record.reason[language]], ['next', record.condition[language]]]) {
      const paragraph = node('p', '');
      paragraph.append(node('strong', word(label) + ' · '), document.createTextNode(value));
      detail.append(paragraph);
    }
  }

  function render() {
    const source = profile.value === 'example' ? sample
      : profile.value === 'ict' ? [...shortlistData.ict, sample[1]] : shortlistData[profile.value];
    const highest = Math.max(...source.map(record => record.score));
    const records = ranked ? [...source].sort((a, b) => b.score - a.score) : initialOrder.map(index => source[index]);
    const number = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    results.replaceChildren(...records.map(record => {
      const row = node('button', '', 'bid-match');
      row.type = 'button';
      row.dataset.id = record.id;
      row.dataset.score = record.score;
      row.dataset.initial = initialOrder.indexOf(source.indexOf(record));
      row.toggleAttribute('data-featured', record.score === highest);
      row.setAttribute('aria-controls', 'bid-detail');
      row.setAttribute('aria-pressed', String(record.id === selected));
      const level = record.score >= 8 ? 'high' : record.score >= 5 ? 'medium' : 'low';
      row.dataset.level = level;
      const score = node('span', number.format(record.score), 'bid-score');
      score.dataset.level = level;
      score.append(node('small', '/ 10'));
      const summary = node('span', '');
      const region = language === 'ru' ? regionNames[record.region] : record.region;
      const meta = [record.method, region, word('closes') + ' ' + formatDate(record.closing)].filter(Boolean).join(' · ');
      summary.append(node('strong', record.title[language], 'bid-match-title'), node('small', meta));
      const status = node('span', word(record.advice ?? level), 'bid-note');
      status.dataset.level = level;
      row.append(score, summary, node('span', word('open'), 'bid-action'), status);
      row.addEventListener('click', () => {
        if (record.id === selected) {
          selected = undefined;
          detail.hidden = true;
          row.setAttribute('aria-pressed', 'false');
        } else showBrief(record);
        queueRanking();
      });
      return row;
    }));
    const active = records.find(record => record.id === selected);
    if (active) showBrief(active);
    else detail.hidden = true;
    ranking.textContent = word(ranked ? 'ranked' : 'ranking');
  }

  function applyRanking(next, animate) {
    if (ranked === next) return;
    ranked = next;
    const rows = Array.from(results.children);
    const oldY = new Map(rows.map(row => [row, row.getBoundingClientRect().top]));
    const focused = document.activeElement;
    rows.sort((a, b) => ranked ? Number(b.dataset.score) - Number(a.dataset.score) : Number(a.dataset.initial) - Number(b.dataset.initial));
    for (const row of rows) results.append(row);
    if (rows.includes(focused)) focused.focus({ preventScroll: true });
    if (animate) {
      for (const row of rows) {
        const distance = oldY.get(row) - row.getBoundingClientRect().top;
        if (!distance) continue;
        row.animate([
          { transform: 'translateY(' + distance + 'px) scale(.985)' },
          { transform: 'translateY(0) scale(1)' },
        ], { duration: 660, easing: 'cubic-bezier(.2, .75, .23, 1)' });
      }
    }
    ranking.textContent = word(ranked ? 'ranked' : 'ranking');
  }

  function queueRanking() {
    clearTimeout(timer);
    if (!motion.matches || !board.hasAttribute('data-visible')) return;
    if (ranked && (selected || board.matches(':focus-within, :hover'))) return;
    timer = setTimeout(() => {
      applyRanking(!ranked, true);
      queueRanking();
    }, ranked ? 8000 : 1000);
  }

  function paintArrival() {
    frame = undefined;
    const enabled = motion.matches && wide.matches;
    section.toggleAttribute('data-sequenced', enabled);
    if (!enabled) return;
    const rect = heading.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight * .76)));
    arrivals.forEach((element, index) => {
      const local = Math.max(0, Math.min(1, (progress - index * .07) / .72));
      element.style.setProperty('--arrival-in', local ** 3 * (local * (local * 6 - 15) + 10));
    });
  }

  function scheduleArrival() {
    frame ??= requestAnimationFrame(paintArrival);
  }

  function resetTilt() {
    board.style.removeProperty('--bid-tilt-x');
    board.style.removeProperty('--bid-tilt-y');
  }

  board.addEventListener('pointermove', event => {
    if (!motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const rect = board.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    board.style.setProperty('--bid-tilt-x', (-y * 4) + 'deg');
    board.style.setProperty('--bid-tilt-y', (x * 5) + 'deg');
  }, { passive: true });
  board.addEventListener('pointerleave', resetTilt);
  for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    board.addEventListener(event, () => requestAnimationFrame(queueRanking));
  }
  finePointer.addEventListener('change', resetTilt);
  wide.addEventListener('change', scheduleArrival);
  window.addEventListener('scroll', scheduleArrival, { passive: true });
  window.addEventListener('resize', scheduleArrival);
  scheduleArrival();

  const observer = new IntersectionObserver(([entry]) => {
    board.toggleAttribute('data-visible', entry.isIntersecting);
    queueRanking();
  }, { threshold: .26 });
  observer.observe(board);
  motion.addEventListener('change', () => {
    if (!motion.matches) {
      applyRanking(true, false);
      resetTilt();
    }
    scheduleArrival();
    queueRanking();
  });
  profile.addEventListener('change', () => {
    selected = undefined;
    ranked = !motion.matches;
    render();
    queueRanking();
  });
  section.querySelector('.bid-capabilities').addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !motion.matches) return;
    const item = event.target.closest('li');
    if (!item) return;
    const rect = item.getBoundingClientRect();
    item.style.setProperty('--light-x', (event.clientX - rect.left) + 'px');
    item.style.setProperty('--light-y', (event.clientY - rect.top) + 'px');
  });

  window.addEventListener('smartender:section-language', ({ detail: nextLanguage }) => {
    language = nextLanguage;
    syncLanguage();
  });
  function syncLanguage() {
    for (const item of section.querySelectorAll('[data-bid]')) {
      const translation = word(item.dataset.bid);
      if (translation) item.textContent = translation;
      else if (language === 'en') item.textContent = item.dataset.english;
    }
    render();
  }
  for (const item of section.querySelectorAll('[data-bid]')) item.dataset.english = item.textContent;
  syncLanguage();
})();
