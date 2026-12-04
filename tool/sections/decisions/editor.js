(() => {
  const section = document.querySelector('#drafting');
  if (!section || document.documentElement.dataset.version !== 'v4') return;

  const copy = {
    en: {
      title: "Intelligence briefings", accent: "Working drafts", end: "in minutes",
      score: 'Chance of success', tender: 'Internal audit panel',
      requirements: 'What the tender asks for', statuses: ['Drafted in your style', 'Matched from your Vault', 'Written in your style'], drafting: 'Drafting now', waiting: 'Waiting', assistant: 'Smartender assistant', approve: 'Approve draft',
      edit: 'Edit by hand', save: 'Save changes', approved: 'Draft approved in demo', saved: 'Changes saved in demo',
      warnings: ["○ Key personnel CVs (4) · Next · matched from your team", "⚠ B-BBEE certificate · Expires before closing date", "⚠ SBD 4 declaration · Original signature required", "○ Pricing schedule · Step 5 · Bid calculator"],
      tags: ['Read the RFP', 'Extract key requirements', 'Generate briefings', 'Build a work plan', 'Work with your approval', 'Draft in your style', 'Edit at any time', 'Catch errors and omissions', 'Verify documents and certificates', 'Adjust approach and resources', 'Check CIDB, PSIRA and B-BBEE'],
      names: ["Cover letter", "Company profile & experience", "Methodology & approach"],
      badges: [['Written in your style', 'Ready for review'], ['From your Vault', '5 projects matched'], ['Written in your style', 'Edited by you']],
      review: 'Review changes →',
      requests: ["Draft the cover letter in our usual tone.", "Add our audit track record for public-sector clients.", "Make section 3 concise and use our four-phase structure."],
      replies: ["Done. Cover letter drafted in your style, based on your last three proposals.", "Added. I matched five projects from your Vault and listed the strongest three.", "Done: Plan, Fieldwork, Report, Follow-up — as in your last audit proposals.\n\nNote: SBD 4 needs an original signature."],
      letter: "Dear Bid Evaluation Committee,\n\nWe are pleased to submit our proposal for the appointment of a panel of internal auditors (36 months).\n\nOur firm brings fourteen years of internal audit work for national and provincial departments, state-owned entities and municipalities, delivered by a stable team of chartered accountants and certified internal auditors.\n\nWe propose a risk-based approach aligned with the IIA Standards and the PFMA, with clear quarterly reporting to the Audit Committee and senior management.\n\nWe confirm our B-BBEE Level 1 status and look forward to discussing our proposal with you.\n\nYours faithfully,\nManaging Partner\nSigned by you before submission",
      profile: "We have delivered internal audit services to public-sector clients for more than a decade. Relevant engagements:\n\n✓ Provincial department · internal audit · 2024\n✓ State-owned entity · risk-based review · 2023\n✓ Metropolitan municipality · IT audit · 2023\n\nOur team of 42 includes 11 chartered accountants and 9 certified internal auditors, led by partners with more than 20 years of public-sector experience.\n\nWe hold valid B-BBEE, tax compliance and CSD registration, and our quality-control procedures are reviewed every year by an independent firm.",
      method: "Our approach follows a risk-based internal audit methodology in four phases, consistent with the engagements we have delivered for public-sector clients.\n\nPhase 1 — Plan\nAgree the audit universe and risk register with management, then set the three-year rolling plan and the first year’s coverage.\n\nPhase 2 — Fieldwork\nTest key controls in finance, supply chain and IT, with findings discussed with process owners as they arise.\n\nPhase 3 — Report\nIssue draft and final reports within ten working days, rated by risk and agreed with management.\n\nPhase 4 — Follow-up\nTrack every agreed action and confirm its implementation in quarterly follow-up reviews.",
      addition: "You added: ”...with quarterly reports to the Audit Committee.”",
    },
    ru: {
      title: "Аналитические сводки", accent: "Рабочие черновики", end: "за минуты",
      score: 'Шанс на успех', tender: 'Услуги внутреннего аудита',
      requirements: 'Что требует тендер', statuses: ['Написано в вашем стиле', 'Подобрано из Vault', 'Написано в вашем стиле'], drafting: 'Готовится черновик', waiting: 'В ожидании', assistant: 'Ассистент Smartender', approve: 'Утвердить черновик',
      edit: 'Править вручную', save: 'Сохранить изменения', approved: 'Черновик утверждён в демо', saved: 'Изменения сохранены в демо',
      warnings: ["○ Резюме специалистов (4) · Далее · подобраны из вашей команды", "⚠ Сертификат B-BBEE · Истекает до закрытия тендера", "⚠ Декларация SBD 4 · Требуется оригинал подписи", "○ Таблица цен · Шаг 5 · Калькулятор заявки"],
      tags: ['Чтение RFP', 'Выделение требований', 'Аналитические сводки', 'План работ', 'Действия после одобрения', 'Черновики в вашем стиле', 'Правки в любое время', 'Поиск ошибок и пропусков', 'Проверка документов и сертификатов', 'Уточнение подхода и ресурсов', 'Проверка CIDB, PSIRA и B-BBEE'],
      names: ["Сопроводительное письмо", "Профиль и опыт компании", "Методология и подход"],
      badges: [['Написано в вашем стиле', 'Готово к проверке'], ['Из вашего Vault', 'Найдено 5 проектов'], ['Написано в вашем стиле', 'Отредактировано вами']],
      review: 'Проверить изменения →',
      requests: ["Подготовь сопроводительное письмо в нашем обычном тоне.", "Добавь наш опыт аудита для клиентов из госсектора.", "Сократи раздел 3 и используй нашу структуру из четырёх этапов."],
      replies: ["Готово. Письмо составлено в вашем стиле на основе трёх последних предложений.", "Добавил. Я подобрал пять проектов из Vault и перечислил три наиболее подходящих.", "Готово: планирование, полевые работы, отчёт и контроль исполнения — как в ваших последних предложениях по аудиту.\n\nДля SBD 4 требуется оригинал подписи."],
      letter: "Уважаемые члены конкурсной комиссии!\n\nПредставляем предложение на включение в перечень поставщиков услуг внутреннего аудита на 36 месяцев.\n\nНаша компания имеет четырнадцать лет опыта внутреннего аудита для национальных и провинциальных ведомств, государственных организаций и муниципалитетов. Услуги оказывает постоянная команда дипломированных бухгалтеров и сертифицированных внутренних аудиторов.\n\nПредлагаем риск-ориентированный подход в соответствии со стандартами IIA и PFMA с ежеквартальной отчётностью перед комитетом по аудиту и высшим руководством.\n\nПодтверждаем статус B-BBEE уровня 1 и готовы обсудить с вами наше предложение.\n\nС уважением,\nУправляющий партнёр\nВы подписываете письмо перед подачей",
      profile: "Мы оказываем услуги внутреннего аудита клиентам из госсектора более десяти лет. Подходящие проекты:\n\n✓ Провинциальное ведомство · внутренний аудит · 2024\n✓ Государственная организация · риск-ориентированная проверка · 2023\n✓ Столичный муниципалитет · ИТ-аудит · 2023\n\nВ нашей команде из 42 человек — 11 дипломированных бухгалтеров и 9 сертифицированных внутренних аудиторов. Ею руководят партнёры с опытом работы в госсекторе более 20 лет.\n\nУ нас действующие документы B-BBEE, подтверждение соблюдения налоговых требований и регистрация в CSD. Независимая компания ежегодно проверяет наши процедуры контроля качества.",
      method: "Наша методология внутреннего аудита основана на оценке рисков и включает четыре этапа, как в проектах для клиентов из госсектора.\n\nЭтап 1 — Планирование\nСогласовать с руководством перечень объектов аудита и реестр рисков. Утвердить скользящий трёхлетний план и охват первого года.\n\nЭтап 2 — Полевые работы\nПроверить ключевые контрольные процедуры в финансах, поставках и ИТ. Обсуждать выявленные проблемы с ответственными по мере их обнаружения.\n\nЭтап 3 — Отчёт\nВыпустить предварительный и итоговый отчёты в течение десяти рабочих дней, оценив выводы по риску и согласовав их с руководством.\n\nЭтап 4 — Контроль исполнения\nОтслеживать согласованные действия и подтверждать их выполнение на ежеквартальных проверках.",
      addition: "Вы добавили: «…с ежеквартальными отчётами комитету по аудиту».",
    },
  };

  const get = selector => section.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = get('.draft-steps');
  const paper = get('.draft-text');
  const input = get('.draft-input');
  const edit = get('.draft-edit');
  const approve = get('.draft-approve');
  const feedback = get('.draft-feedback');
  const edits = new Map();
  const buttons = [];
  let language = document.documentElement.lang === 'ru' ? 'ru' : 'en';
  let stage = 0;
  let timer;
  let typing;
  let playing = false;
  const logo = document.querySelector('.brand img');
  if (logo) get('.draft-avatar').src = logo.src;
  get('.draft-avatar').hidden = !logo;
  const log = get('.draft-chat-log');
  const composer = get('.draft-composer');
  const prompt = composer.querySelector('input');
  const send = composer.querySelector('button');

  function scrollChat() {
    log.scrollTop = log.scrollHeight;
  }

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    clearInterval(typing);
    playing = false;
    log.querySelector('.draft-thinking')?.remove();
    paper.querySelector('.draft-caret')?.classList.remove('draft-caret');
  }

  function typeText(text, duration, update, done) {
    const started = performance.now();
    update('');
    typing = setInterval(() => {
      const fraction = Math.min(1, (performance.now() - started) / duration);
      update(text.slice(0, Math.ceil(fraction * text.length)));
      if (fraction < 1) return;
      clearInterval(typing);
      done();
    }, 24);
  }

  function paintDraft(chapter, pending) {
    const c = copy[language];
    const edited = edits.get(`${language}-${Math.min(stage, 2)}`);
    const slots = [];
    paper.replaceChildren();

    function paragraph(text, generated = false, className = '') {
      const node = document.createElement('p');
      node.className = className;
      if (generated && pending) {
        node.textContent = '';
        slots.push({ node, text });
      } else node.textContent = text;
      paper.append(node);
      return node;
    }

    if (edited !== undefined) {
      paragraph(edited);
      return slots;
    }

    if (chapter === 0) {
      const paragraphs = c.letter.split('\n\n');
      paragraphs.slice(0, 2).forEach(text => paragraph(text));
      paragraphs.slice(2, -1).forEach(text => paragraph(text, true));
      const [salutation, name, note] = paragraphs.at(-1).split('\n');
      const signature = paragraph(salutation);
      const signer = document.createElement('strong');
      signer.textContent = name;
      signature.append('\n', signer, '\n', note);
    } else if (chapter === 1) {
      const [intro, projects, ...details] = c.profile.split('\n\n');
      paragraph(intro);
      const list = document.createElement('ul');
      list.className = 'draft-projects';
      projects.split('\n').forEach(project => {
        const item = document.createElement('li');
        item.textContent = project.slice(2);
        list.append(item);
      });
      paper.append(list);
      details.forEach(text => paragraph(text, true));
    } else {
      const [intro, ...phases] = c.method.split('\n\n');
      paragraph(intro);
      phases.forEach(phase => {
        const [title, body] = phase.split('\n');
        const heading = document.createElement('h4');
        heading.className = 'draft-phase';
        heading.textContent = title;
        paper.append(heading);
        paragraph(body, true, 'draft-phase-body');
      });
    }

    return slots;
  }

  function animateDraft(slots, duration, done) {
    if (!slots.length) { done(); return; }
    const total = slots.map(slot => slot.text).join('');
    typeText(total, duration, visible => {
      let remaining = visible.length;
      let caretPlaced = false;
      slots.forEach(({ node, text }) => {
        const length = Math.min(Math.max(remaining, 0), text.length);
        node.textContent = text.slice(0, length);
        const active = !caretPlaced && length < text.length;
        node.classList.toggle('draft-caret', active);
        if (active && !node.classList.contains('draft-following')) {
          if (node.offsetTop + node.offsetHeight > paper.scrollTop + paper.clientHeight) {
            paper.scrollTop = node.offsetTop + node.offsetHeight - paper.clientHeight;
          }
          node.classList.add('draft-following');
        }
        caretPlaced ||= active;
        remaining -= text.length;
      });
    }, done);
  }

  function addMessage(className, message = '') {
    const bubble = document.createElement('p');
    bubble.className = className;
    bubble.textContent = message;
    log.append(bubble);
    scrollChat();
    return bubble;
  }
  let editing = false;

  function renderTags(labels) {
    const activeTags = [
      [0, 1, 2, 5],
      [7, 8, 10],
      [3, 9],
      [4, 6],
    ][stage];
    get('.draft-tags').replaceChildren(...labels.map((label, index) => {
      const item = document.createElement('li');
      item.textContent = label;
      item.toggleAttribute('data-active', activeTags.includes(index));
      return item;
    }));
  }

  function stepText(title, detail) {
    const text = document.createElement('span');
    const status = document.createElement('small');
    status.textContent = detail;
    text.append(title, status);
    return text;
  }

  function setStepState(button, index, state) {
    const c = copy[language];
    const detail = state === 'done' ? c.statuses[index] : state === 'active' ? c.drafting : c.waiting;
    button.dataset.state = state;
    button.replaceChildren(stepText(c.names[index], detail));
  }

  function paintProgress() {
    const progress = get('.draft-progress');
    const completed = buttons.filter(button => button.dataset.state === 'done').length;
    progress.setAttribute('aria-valuenow', String(completed));
    [...progress.children].forEach((bar, index) => {
      bar.dataset.state = buttons[index]?.dataset.state ?? ([4, 5].includes(index) ? 'warning' : 'waiting');
    });
  }

  function renderChecklist(c, chapter) {
    buttons.forEach((button, index) => {
      setStepState(button, index, index < stage ? 'done' : index === stage ? 'active' : 'waiting');
      if (index === chapter) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    const score = [7.2, 7.5, 7.8][chapter];
    const delta = ['0.2', '0.3', '0.4'][chapter];
    get('.draft-score strong').textContent = score.toFixed(1);
    get('.draft-checklist').style.setProperty('--draft-score-green', `${Math.round((score - 6) / 4 * 100)}%`);
    get('.draft-score-value span').textContent = `/ 10 ▲ ${delta} ${language === 'en' ? 'today' : 'сегодня'}`;
    get('.draft-gauge-fill').style.strokeDasharray = `${score} 10`;
    paintProgress();
    get('.draft-requirements').replaceChildren(...c.warnings.map(label => {
      const item = document.createElement('li');
      const [title, ...details] = label.slice(2).split(' · ');
      item.dataset.icon = label[0];
      item.append(stepText(title, details.join(' · ')));
      return item;
    }));
  }

  function render(pending = false) {
    editing = false;
    const c = copy[language];
    const chapter = Math.min(stage, 2);
    section.querySelectorAll('[data-draft]').forEach(node => { node.textContent = c[node.dataset.draft]; });
    renderChecklist(c, chapter);
    renderTags(c.tags);
    get('.draft-document-title').textContent = `${chapter + 1}. ${c.names[chapter]}`;
    const placeholder = language === 'en' ? 'Ask Smartender…' : 'Спросите Smartender…';
    prompt.placeholder = placeholder;
    prompt.setAttribute('aria-label', placeholder);
    send.setAttribute('aria-label', language === 'en' ? 'Send message' : 'Отправить сообщение');
    input.hidden = true;
    input.setAttribute('aria-label', c.names[chapter]);
    paper.hidden = false;
    paper.scrollTop = 0;
    feedback.textContent = '';
    get('.draft-badges').replaceChildren(...c.badges[chapter].map(label => {
      const badge = document.createElement('span');
      badge.textContent = label;
      return badge;
    }));
    const note = get('.draft-addition');
    note.textContent = c.addition;
    note.hidden = chapter !== 2;
    return paintDraft(chapter, pending);
  }

  function addReview(reply, chapter) {
    const review = document.createElement('button');
    review.type = 'button';
    review.className = 'draft-review';
    review.textContent = copy[language].review;
    review.addEventListener('click', () => {
      stop();
      stage = chapter === 2 ? 3 : chapter;
      render();
      paper.focus({ preventScroll: true });
    });
    reply.after(review);
    scrollChat();
  }

  function respond(message, chapter) {
    const c = copy[language];
    let slots;
    if (chapter >= 0) {
      if (stage !== chapter || !playing) {
        stage = chapter;
        slots = render(!motion.matches);
      } else {
        slots = pendingSlots;
      }
    }
    prompt.value = '';
    addMessage('draft-request', message);
    const loader = addMessage('draft-reply draft-thinking', '•••');
    loader.setAttribute('aria-label', language === 'en' ? 'Smartender is thinking' : 'Smartender обрабатывает запрос');
    const response = c.replies[chapter] ?? (language === 'en'
      ? 'This demo supports the prompts shown in the walkthrough.'
      : 'В демо доступны запросы из сценария.');
    timer = setTimeout(() => {
      loader.remove();
      const reply = addMessage('draft-reply');
      const showReply = text => { reply.textContent = text; scrollChat(); };
      const complete = () => {
        if (chapter < 0) return;
        if (chapter === 2) {
          const [body, warning] = response.split('\n\n');
          const note = document.createElement('span');
          note.className = 'draft-chat-warning';
          note.textContent = warning;
          reply.replaceChildren(body, '\n\n', note);
          scrollChat();
        }
        const finish = () => {
          paper.querySelector('.draft-caret')?.classList.remove('draft-caret');
          setStepState(buttons[chapter], chapter, 'done');
          paintProgress();
          addReview(reply, chapter);
          if (!playing) return;
          timer = setTimeout(() => {
            stage = chapter + 1;
            showStage();
          }, 500);
        };
        animateDraft(slots, chapter === 2 ? 4400 : 3100, finish);
      };
      if (motion.matches) { showReply(response); complete(); return; }
      typeText(response, 1500, showReply, complete);
    }, 500);
  }

  let pendingSlots;
  function showStage() {
    pendingSlots = render(stage < 3);
    if (stage === 3) {
      timer = setTimeout(play, 8500);
      return;
    }
    const chapter = stage;
    const message = copy[language].requests[chapter];
    typeText(message, 1450, text => { prompt.value = text; }, () => respond(message, chapter));
  }

  function play() {
    stop();
    stage = 0;
    playing = !motion.matches;
    log.replaceChildren();
    if (playing) showStage();
    else render();
  }

  composer.addEventListener('submit', event => {
    event.preventDefault();
    const message = prompt.value.trim();
    if (!message) return;
    stop();
    render();
    const chapter = copy[language].requests.findIndex(example => example.toLowerCase() === message.toLowerCase());
    respond(message, chapter);
  });
  prompt.addEventListener('focus', () => {
    if (!playing && !timer) return;
    stop();
    render();
  });

  for (let index = 0; index < 3; index += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'draft-step';
    button.addEventListener('click', () => {
      stop();
      stage = index === 2 ? 3 : index;
      render();
    });
    steps.append(button);
    buttons.push(button);
  }

  edit.addEventListener('click', () => {
    stop();
    if (editing) {
      edits.set(`${language}-${Math.min(stage, 2)}`, input.value);
      render();
      feedback.textContent = copy[language].saved;
      return;
    }
    render();
    editing = true;
    input.value = [...paper.children].map(block => block.matches('ul')
      ? [...block.children].map(item => `✓ ${item.textContent}`).join('\n')
      : block.textContent).join('\n\n');
    input.hidden = false;
    paper.hidden = true;
    get('.draft-addition').hidden = true;
    edit.textContent = copy[language].save;
    input.focus();
  });
  approve.addEventListener('click', () => {
    stop();
    if (editing) edits.set(`${language}-${Math.min(stage, 2)}`, input.value);
    render();
    feedback.textContent = copy[language].approved;
  });
  window.addEventListener('smartender:section-language', event => {
    stop();
    language = event.detail === 'ru' ? 'ru' : 'en';
    render();
  });
  motion.addEventListener('change', () => {
    stop();
    render();
  });

  const heading = get('.draft-heading');
  function sizeEditor() {
    section.style.setProperty('--draft-heading-height', `${heading.offsetHeight}px`);
  }
  if ('ResizeObserver' in window) new ResizeObserver(sizeEditor).observe(heading);
  sizeEditor();

  const editorFrame = get('.draft-frame');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  function resetTilt() {
    editorFrame.style.removeProperty('--draft-tilt-x');
    editorFrame.style.removeProperty('--draft-tilt-y');
    editorFrame.style.removeProperty('--draft-light-x');
    editorFrame.style.removeProperty('--draft-light-y');
  }
  editorFrame.addEventListener('pointermove', event => {
    if (!finePointer.matches || motion.matches || event.pointerType === 'touch') return;
    const bounds = editorFrame.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    editorFrame.style.setProperty('--draft-tilt-x', `${(1 - 2 * y) * 4}deg`);
    editorFrame.style.setProperty('--draft-tilt-y', `${(2 * x - 1) * 5}deg`);
    editorFrame.style.setProperty('--draft-light-x', `${x * 100}%`);
    editorFrame.style.setProperty('--draft-light-y', `${y * 100}%`);
  }, { passive: true });
  editorFrame.addEventListener('pointerleave', resetTilt);
  finePointer.addEventListener('change', resetTilt);
  motion.addEventListener('change', resetTilt);

  render();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      editorFrame.toggleAttribute('data-visible', visible);
      if (visible) {
        if (!playing && !editing && !composer.contains(document.activeElement)) play();
      } else if (playing) {
        stop();
        render();
      }
    }, { threshold: .3 });
    observer.observe(editorFrame);
  }
})();
