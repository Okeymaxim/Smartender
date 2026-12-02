'use strict';

(() => {
  const header = document.getElementById('site-header');
  const languageControl = header.querySelector('.site-language');
  const switches = [...languageControl.querySelectorAll('[data-language]')];
  const observed = [header, document.querySelector('.opening'), document.querySelector('.product-overview')].filter(Boolean);
  const key = 'smartender.v4.sections.language';
  const russian = {
    'Let the platform inform your': 'Позвольте платформе помогать вам принимать',
    'decisions': 'решения',
    'Find tenders, draft responses and price your bids in a single Smartbot workspace.': 'Находите тендеры, готовьте ответы и рассчитывайте цену в едином рабочем пространстве Smartbot.',
    'Pick your play.': 'Выберите подходящий тендер',
    'Find relevant tenders based on your profile. Use concise briefings to decide which opportunities are worth pursuing.': 'Находите тендеры по профилю компании. Краткие сводки помогут решить, в каких закупках стоит участвовать.',
    'Draft authentic responses.': 'Подготовьте ответ в своём стиле',
    'Generate tailored documents in your company’s voice. Refine them with Smartbot or make your own edits.': 'Создавайте документы под требования закупки в стиле вашей компании. Уточняйте черновик в Smartbot или правьте вручную.',
    'Price it right.': 'Рассчитайте цену заявки',
    'Compare bid prices with machine-learning analysis informed by tender requirements, market conditions and your business profile.': 'Сравнивайте варианты цены. Машинное обучение учитывает требования закупки, рынок и профиль вашей компании.',
    'Pause animation': 'Приостановить анимацию',
    'Resume animation': 'Возобновить анимацию',
    'Smartender — Tender intelligence': 'Smartender — Поиск и анализ тендеров',
    'Site language': 'Язык сайта', 'Design version': 'Версия дизайна',
    'Log in': 'Войти', 'Sign Up': 'Регистрация', 'Start for free': 'Начать бесплатно',
    'Pause demo': 'Приостановить демо', 'Play demo': 'Продолжить демо',
    'Find the right tenders': 'Найдите нужные тендеры', 'in South Africa': 'в ЮАР',
    'Find the right tenders in South Africa': 'Найдите нужные тендеры в ЮАР',
    'Tell Smartender what your business does.': 'Расскажите Smartender, чем занимается ваша компания.',
    'See which opportunities fit.': 'Узнайте, какие закупки вам подходят.',
    'Tender search': 'Поиск тендеров', 'Prompt options': 'Параметры запроса',
    'Add attachment': 'Добавить вложение', 'Adjust search settings': 'Настроить поиск',
    'Run search': 'Запустить поиск', 'Create an account': 'Создать аккаунт',
    'Log in or create an account to search': 'Войдите или создайте аккаунт для поиска',
    'Log in or create an account to search for tenders.': 'Войдите или создайте аккаунт, чтобы найти тендеры.',
    'Demo screening stages': 'Этапы отбора в демо', 'Broad filter': 'Первичный отбор', Refinement: 'Уточнение',
    'Final review': 'Итоговая проверка', Matches: 'Совпадения',
    'Broad filter candidates': 'Кандидаты после первичного отбора',
    'Refinement candidates': 'Кандидаты после уточнения',
    'Final review candidates': 'Кандидаты после итоговой проверки',
    'Matching tenders': 'Подходящие тендеры', 'Demo metrics': 'Показатели демо',
    'Tender nodes': 'Тендеры на карте', 'Scan time': 'Время поиска',
    'Matches per search': 'Совпадения за поиск', 'Average score': 'Средний балл',
    'Move Smartender logo using arrow keys. Enter resets position. You can also drag the logo.': 'Перемещайте логотип Smartender стрелками или перетаскиванием. Enter возвращает его на место.',
    'Tender matches': 'Подходящие тендеры', 'Strong fit': 'Высокое соответствие', 'Good fit': 'Хорошее соответствие',
    'South African tender network with highlighted matching opportunities.': 'Карта тендеров ЮАР с выделенными совпадениями.',
    'South African tender network.': 'Карта тендеров ЮАР.',
    'South Africa tender network. Every tender connects to Smartender.': 'Карта тендеров ЮАР. Каждый тендер связан со Smartender.',
    'Ready to search': 'Готово к поиску', 'Writing a request…': 'Подготовка запроса…',
    'Searching the tender network…': 'Ищем тендеры…', 'Demo paused': 'Демо приостановлено',
    'Selection cleared': 'Выбор сброшен', 'Desktop sections': 'Разделы сайта',
    General: 'Главная', Demo: 'Демо', 'Watch Instruction': 'Смотреть инструкцию',
    'Smartender advantages': 'Преимущества Smartender',
    'Live official tender data.': 'Актуальные данные официальных закупок.',
    'Human in control.': 'Контроль остаётся у человека.',
    'South African servers.': 'Серверы в ЮАР.',
    'Built by SA procurement experts.': 'Создано экспертами ЮАР по закупкам.',
    'Smartbot workspace': 'Рабочее пространство Smartbot',
    'Make the next': 'Готовьте', bid: 'заявки', 'your best.': 'лучше.',
    'Use Smartbot to find, prepare and price your tenders in one workspace.': 'Находите тендеры, готовьте заявки и оценивайте цену в одном рабочем пространстве.',
    'Tender workflow': 'Этапы работы с тендером',
    'Find tenders worth pursuing': 'Выбирайте подходящие тендеры',
    'Find RFPs that match your business and use tailored briefings to decide where to bid.': 'Находите подходящие запросы предложений и решайте по сводке, куда подать заявку.',
    'Draft in your own voice': 'Готовьте ответы в своём стиле',
    'Generate tailored bid documents in minutes. Refine them with Smartbot or edit them directly to keep your own style.': 'Создавайте документы под закупку за несколько минут. Редактируйте их в Smartbot или вручную, сохраняя свой стиль.',
    'Price with context': 'Оценивайте цену с учётом контекста',
    'Use machine-learning pricing analysis informed by the RFP, market conditions and your business profile.': 'Оценивайте цену с помощью анализа требований, рынка и профиля компании.',
    'Workspace capabilities': 'Возможности рабочего пространства',
    'Chat-based workspace': 'Работа в чате', 'Tender briefings': 'Сводки по тендерам',
    'Consortium bids': 'Заявки консорциумов', 'Submission packages': 'Пакеты к подаче',
    'Tender discovery': 'Подбор тендеров', 'Response drafting': 'Подготовка ответа', 'Pricing analysis': 'Анализ цены',
    'Network maintenance and support': 'Обслуживание и поддержка сетей',
    ...buyerNames, ...regionNames,
  };
  for (const group of Object.values(shortlistData)) {
    for (const tender of group) russian[tender.title.en] = tender.title.ru;
  }
  const typed = [
    [heroScenarios[0].prompt, 'Мы оказываем ИТ-поддержку. Найдите открытые тендеры на поддержку пользователей и сетей в ЮАР. В приоритете Гаутенг.'],
    [heroScenarios[1].prompt, 'Найдите тендеры на установку солнечных панелей на крышах в ЮАР. В приоритете Западно-Капская провинция.'],
    [heroScenarios[2].prompt, 'Мы охранная компания. Найдите тендеры на круглосуточную охрану по всей ЮАР. В приоритете Квазулу-Натал.'],
    ['Log in or create an account to search for tenders.', russian['Log in or create an account to search for tenders.']],
  ];
  for (const [english, translation] of typed) russian[english] = translation;

  let language = 'en';
  try {
    if (localStorage.getItem(key) === 'ru') language = 'ru';
  } catch {}
  const texts = new WeakMap();
  const attributes = new WeakMap();
  const title = document.title;

  function translate(value, parent) {
    const text = value.trim();
    if (!text) return value;
    let translated = Object.hasOwn(russian, text) ? russian[text] : undefined;
    if (translated === undefined && text.includes(' · ')) {
      translated = text.split(' · ').map(part => Object.hasOwn(russian, part) ? russian[part] : part).join(' · ');
    }
    if (translated === undefined && text.startsWith('Selected ')) {
      const tender = text.slice(9);
      translated = 'Выбрано: ' + (russian[tender] ?? tender);
    }
    if (translated === undefined) {
      const count = /^(\d+) matching demo tenders$/.exec(text);
      const wave = /^Scoring wave (\d+) of 4\. (\d+) candidates\.$/.exec(text);
      const section = /^Section (\d)$/.exec(text);
      const version = /^(V\d) at 1024 px and wider$/.exec(text);
      if (count) translated = 'Подходящих тендеров в демо: ' + count[1];
      else if (wave) translated = 'Этап оценки ' + wave[1] + ' из 4. Кандидатов: ' + wave[2] + '.';
      else if (section) translated = 'Раздел ' + section[1];
      else if (version) translated = version[1] + ' от 1024 пикселей';
    }
    if (translated === undefined && (parent?.matches('#query.typing, #search-auth-message'))) {
      const pair = typed.find(([english]) => english.startsWith(text));
      if (pair) translated = pair[1].slice(0, Math.ceil(text.length / pair[0].length * pair[1].length));
    }
    return translated === undefined ? value : value.replace(text, () => translated);
  }

  function updateText(node) {
    if (node.parentElement?.id === 'query' && node.parentElement.isContentEditable && document.activeElement === node.parentElement) return;
    const current = node.nodeValue;
    const previous = texts.get(node);
    const source = previous?.localized === current ? previous.source : current;
    const localized = language === 'ru' ? translate(source, node.parentElement) : source;
    if (localized === current) return;
    texts.set(node, { source, localized });
    node.nodeValue = localized;
  }

  function updateAttribute(element, name) {
    const current = element.getAttribute(name);
    if (!current) return;
    let record = attributes.get(element);
    const previous = record?.[name];
    const source = previous?.localized === current ? previous.source : current;
    const localized = language === 'ru' ? translate(source) : source;
    if (localized === current) return;
    if (!record) {
      record = {};
      attributes.set(element, record);
    }
    record[name] = { source, localized };
    element.setAttribute(name, localized);
  }

  function updateSubtree(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      updateText(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) updateText(nodes.currentNode);
    for (const el of [root, ...root.querySelectorAll('[aria-label], [title]')]) {
      for (const name of ['aria-label', 'title']) updateAttribute(el, name);
    }
  }

  function applyLanguage() {
    document.documentElement.lang = language;
    document.title = language === 'ru' ? translate(title) : title;
    for (const root of observed) updateSubtree(root);
    for (const control of switches) control.setAttribute('aria-pressed', String(control.dataset.language === language));
    window.dispatchEvent(new CustomEvent('smartender:section-language', { detail: language }));
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') updateText(record.target);
      if (record.type === 'attributes') updateAttribute(record.target, record.attributeName);
      for (const added of record.addedNodes) updateSubtree(added);
    }
  });
  for (const root of observed) observer.observe(root, {
    attributes: true, attributeFilter: ['aria-label', 'title'], characterData: true, childList: true, subtree: true,
  });
  for (const control of switches) control.addEventListener('click', () => {
    language = control.dataset.language;
    try { localStorage.setItem(key, language); } catch {}
    applyLanguage();
  });
  applyLanguage();
})();
