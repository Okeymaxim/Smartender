'use strict';

(() => {
  if (document.documentElement.dataset.version !== 'v4') return;

  const workspace = document.querySelector('.workflow');
  const shortlist = document.getElementById('shortlist');
  const scenarioControl = document.getElementById('shortlist-scenario');
  const results = document.getElementById('shortlist-results');
  const desktopDetail = document.getElementById('shortlist-detail-desktop');
  const announcement = document.getElementById('shortlist-announcement');
  const heroResults = document.getElementById('results');
  const mobile = matchMedia('(max-width: 760px)');
  let language = document.documentElement.lang;
  let scenario = 'ict';
  let choice = shortlistData[scenario][0].id;
  let lastHeroMatch;
  let visited = false;
  let detail;
  let entries = [];

  function text(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function formatFit(score) {
    return new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(score);
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat(language === 'ru' ? 'ru-RU' : 'en-ZA', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(date));
  }

  function createBrief(record) {
    const labels = shortlistCopy[language];
    const panel = text('article', 'shortlist-brief');
    panel.id = 'shortlist-brief';
    const buyer = language === 'ru' ? buyerNames[record.buyer] : record.buyer;
    const region = language === 'ru' ? regionNames[record.region] : record.region;
    panel.append(text('p', 'shortlist-code', [record.id, record.method, labels.sampleOpen].join(' · ')),
                 text('h3', '', record.title[language]),
                 text('p', 'shortlist-meta', [buyer, region, labels.closes + ' ' + formatDate(record.closing)].join(' · ')));

    const metrics = text('dl', 'shortlist-metrics');
    for (const [label, value] of [[labels.fit, formatFit(record.score) + ' / 10'], [labels.estimate, record.estimate + '%']]) {
      const metric = text('div');
      metric.append(text('dt', '', label), text('dd', '', value));
      metrics.append(metric);
    }
    const findings = text('div', 'shortlist-findings');
    for (const [heading, body] of [[labels.reason, record.reason[language]], [labels.condition, record.condition[language]]]) {
      const item = text('div');
      item.append(text('h4', '', heading), text('p', '', body));
      findings.append(item);
    }
    const requirements = text('details', 'shortlist-requirement');
    requirements.append(text('summary', '', labels.requirement), text('p', '', labels.estimateNote), text('p', '', labels.demoSource));
    panel.append(metrics, findings, requirements);
    return panel;
  }

  function placeBrief() {
    if (!detail) return;
    const selected = entries.find(entry => entry.record.id === choice);
    const parent = mobile.matches ? selected.item : desktopDetail;
    if (detail.parentNode !== parent) parent.append(detail);
  }

  function choose(id, notify = true) {
    choice = id;
    for (const entry of entries) entry.button.setAttribute('aria-pressed', String(entry.record.id === id));
    const record = shortlistData[scenario].find(item => item.id === id);
    detail?.remove();
    detail = createBrief(record);
    placeBrief();
    if (notify) announcement.textContent = shortlistCopy[language].selected + ': ' + record.title[language];
  }

  function renderList() {
    scenarioControl.value = scenario;
    const records = shortlistData[scenario];
    document.getElementById('shortlist-count').textContent = String(records.length).padStart(2, '0');
    entries = records.map(record => {
      const item = text('div', 'shortlist-item');
      const button = text('button', 'shortlist-match');
      button.type = 'button';
      const dot = text('span', 'shortlist-node');
      dot.setAttribute('aria-hidden', 'true');
      const names = text('span');
      const region = language === 'ru' ? regionNames[record.region] : record.region;
      names.append(text('strong', '', record.title[language]), text('small', '', [record.method, region].join(' · ')));
      const score = text('span', 'shortlist-score', formatFit(record.score));
      score.setAttribute('aria-label', shortlistCopy[language].fit + ': ' + formatFit(record.score) + ' / 10');
      button.append(dot, names, score);
      button.addEventListener('click', () => choose(record.id));
      item.append(button);
      return { record, item, button, dot };
    });
    results.replaceChildren(...entries.map(entry => entry.item));
    choose(choice, false);
  }

  function setLanguage(next) {
    const disclosureOpen = detail?.querySelector('.shortlist-requirement').open;
    language = next;
    const labels = shortlistCopy[language];
    for (const section of [workspace, shortlist]) {
      section.lang = language;
      for (const element of section.querySelectorAll('[data-copy]')) element.textContent = labels[element.dataset.copy];
    }
    renderList();
    if (disclosureOpen) detail.querySelector('.shortlist-requirement').open = true;
  }

  function captureHero() {
    if (visited || heroResults.hidden) return;
    const first = heroResults.querySelector('.tender[aria-pressed="true"] .tender-name') ??
      heroResults.querySelector('.tender:not([data-pending]) .tender-name');
    if (!first) return;
    for (const [key, records] of Object.entries(shortlistData)) {
      const record = records.find(tender => tender.title.en === first.textContent || tender.title.ru === first.textContent);
      if (record) lastHeroMatch = { scenario: key, id: record.id };
    }
  }

  function adoptHeroSelection() {
    if (visited) return;
    captureHero();
    visited = true;
    if (!lastHeroMatch) return;
    scenario = lastHeroMatch.scenario;
    choice = lastHeroMatch.id;
    renderList();
  }

  const heroObserver = new MutationObserver(captureHero);
  heroObserver.observe(heroResults, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'data-pending', 'hidden'],
  });
  const viewport = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    adoptHeroSelection();
    heroObserver.disconnect();
    viewport.disconnect();
  }, { threshold: .14 });
  viewport.observe(shortlist);

  window.addEventListener('smartender:section-language', event => setLanguage(event.detail));
  workspace.querySelector('.workspace-shortlist').addEventListener('click', adoptHeroSelection);
  function selectScenario(next) {
    captureHero();
    visited = true;
    scenario = next;
    choice = shortlistData[scenario][0].id;
    renderList();
    announcement.textContent = shortlistCopy[language].selected + ': ' + shortlistData[scenario][0].title[language];
  }
  scenarioControl.addEventListener('change', () => selectScenario(scenarioControl.value));
  window.addEventListener('smartender:assembly-scenario', event => selectScenario(event.detail));
  mobile.addEventListener('change', placeBrief);
  setLanguage(language);
  captureHero();

  initPrototypeTransitions(workspace, shortlist, () => entries.map(entry => entry.dot));
})();
