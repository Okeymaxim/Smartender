'use strict';

(() => {
  const storageKey = 'smartender.planning.v1';
  const dayMs = 86_400_000;
  const jumpDays = 14;
  const windowDays = 84;
  const dayWidth = 46;
  const bufferDays = 35;
  const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const weekdayFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', timeZone: 'UTC' });
  const grid = get('gantt-grid');
  const scroller = get('gantt-scroll');
  grid.style.setProperty('--day-width', dayWidth + 'px');
  grid.style.setProperty('--window-days', windowDays);
  const list = get('task-list');
  const status = get('planning-status');
  const now = new Date();
  const today = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs);
  const weekStart = day => day - (new Date(day * dayMs).getUTCDay() + 6) % 7;
  const iso = day => new Date(day * dayMs).toISOString().slice(0, 10);
  const toDay = value => Math.floor(Date.parse(value + 'T00:00:00Z') / dayMs);
  const dateLabel = day => dateFormat.format(day * dayMs);
  const taskDuration = task => task.end === null ? 1 : task.end - task.start + 1;

  const initialTasks = [
    ['materials', 'Сбор материалов', '2026-11-27'],
    ['hero', 'Идеи к сайту и первый экран', '2026-11-28', '2026-11-30'],
    ['prototype-2-3', 'Прототип 2-3 секции', '2026-12-01'],
    ['prototype-rest', 'Прототип. Остальные секции', '2026-12-02', '2026-12-03'],
    ['figma', 'Шлифование в фигме и дизайн система', '2026-12-04'],
    ['admin', 'Создание админки', '2026-12-05'],
    ['layout', 'Верстка', '2026-12-05', '2026-12-06'],
    ['mobile', 'Адаптация в мобилку', '2026-12-07'],
    ['handoff', 'Рефакторинг и передача материалов', '2026-12-07'],
  ].map(([id, title, start, end = start]) => ({ id, title, start: toDay(start), end: toDay(end) }));
  let tasks = initialTasks;
  let firstDay = weekStart(today) - bufferDays;
  let pendingDay = weekStart(today);
  let pan;
  let editingId = null;
  let draggedId = null;
  let markedCell = null;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') ?? initialTasks;
    if (!Array.isArray(saved)) throw new Error();
    tasks = saved.filter(task => task && typeof task.id === 'string' && typeof task.title === 'string' &&
      ((task.start === null && task.end === null) ||
       (Number.isInteger(task.start) && Number.isInteger(task.end) && task.end >= task.start)));
  } catch {
    status.textContent = 'Не удалось загрузить сохранённые задачи.';
  }

  function save(message) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
      status.textContent = message;
    } catch {
      status.textContent = 'Браузер не сохранил задачи после закрытия страницы.';
    }
    render();
  }

  function markCell(cell) {
    if (cell === markedCell) return;
    if (markedCell) markedCell.hidden = true;
    markedCell = cell;
    if (markedCell) markedCell.hidden = false;
  }

  function makeDraggable(control, task) {
    control.draggable = true;
    control.addEventListener('dragstart', event => {
      draggedId = task.id;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', task.title);
    });
    control.addEventListener('dragend', () => {
      draggedId = null;
      markCell(null);
    });
  }

  function dropColumn(event, track) {
    const bounds = track.getBoundingClientRect();
    return Math.max(0, Math.min(windowDays - 1, Math.floor((event.clientX - bounds.left) / dayWidth)));
  }

  function makeTrack(head) {
    const track = create('div', 'gantt-track');
    if (head) {
      for (let index = 0; index < windowDays; index++) {
        const date = firstDay + index;
        const day = new Date(date * dayMs);
        const cell = create('div', 'gantt-day');
        if (day.getUTCDay() === 0 || day.getUTCDay() === 6) cell.classList.add('weekend');
        if (date === today) cell.classList.add('today');
        cell.setAttribute('aria-label', dateLabel(date));
        cell.append(create('span', '', weekdayFormat.format(day)), create('strong', '', String(day.getUTCDate())));
        track.append(cell);
      }
    }
    const marker = create('span', 'gantt-marker');
    marker.hidden = true;
    track.append(marker);
    if (today >= firstDay && today < firstDay + windowDays && !head) {
      const current = create('span', 'gantt-today-column');
      current.style.insetInlineStart = (today - firstDay) * dayWidth + 'px';
      track.append(current);
    }
    track.addEventListener('dragover', event => {
      if (!draggedId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      marker.style.insetInlineStart = dropColumn(event, track) * dayWidth + 'px';
      markCell(marker);
    });
    track.addEventListener('dragleave', event => {
      if (!track.contains(event.relatedTarget)) markCell(null);
    });
    track.addEventListener('drop', event => {
      const task = tasks.find(item => item.id === draggedId);
      if (!task) return;
      event.preventDefault();
      const start = firstDay + dropColumn(event, track);
      const duration = taskDuration(task);
      task.start = start;
      task.end = start + duration - 1;
      draggedId = null;
      markCell(null);
      save('«' + task.title + '» поставлена на ' + dateLabel(start) + '.');
    });
    return track;
  }

  function makeRow(label, head = false) {
    const row = create('div', 'gantt-row');
    const track = makeTrack(head);
    row.append(create('div', 'gantt-label', label), track);
    return { row, track };
  }

  function labelWidth() {
    return grid.querySelector('.gantt-label')?.offsetWidth ?? 0;
  }

  function updatePeriod() {
    const left = firstDay + Math.floor(scroller.scrollLeft / dayWidth);
    const visible = Math.max(1, Math.floor((scroller.clientWidth - labelWidth()) / dayWidth));
    const last = left + visible - 1;
    const year = new Date(last * dayMs).getUTCFullYear();
    const firstYear = new Date(left * dayMs).getUTCFullYear();
    get('gantt-period').textContent = dateLabel(left) + (year !== firstYear ? ' ' + firstYear : '') + ' — ' + dateLabel(last) + ' ' + year;
  }

  function renderGantt() {
    const lastDay = firstDay + windowDays - 1;
    grid.style.setProperty('--week-offset', -((new Date(firstDay * dayMs).getUTCDay() + 6) % 7) * dayWidth + 'px');
    const days = makeRow('Задача', true);
    const rows = [days.row];
    for (const task of tasks) {
      const { row, track } = makeRow(task.title);
      if (task.start !== null && task.end >= firstDay && task.start <= lastDay) {
        const bar = button(task.title, 'gantt-bar', () => {
          editingId = task.id;
          renderTasks();
          get('task-start-date').focus();
        });
        bar.title = task.title + ': ' + dateLabel(task.start) + ' — ' + dateLabel(task.end);
        const start = Math.max(firstDay, task.start);
        const end = Math.min(lastDay, task.end);
        bar.style.setProperty('--offset', (start - firstDay) * dayWidth + 'px');
        bar.style.setProperty('--span', (end - start + 1) * dayWidth + 'px');
        makeDraggable(bar, task);
        track.append(bar);
      }
      rows.push(row);
    }
    if (!tasks.length) rows.push(makeRow('Добавить на дату').row);
    grid.replaceChildren(...rows);
    updatePeriod();
  }

  function jumpTo(day) {
    if (!scroller.clientWidth) {
      pendingDay = day;
      return;
    }
    pendingDay = null;
    const offset = day - firstDay;
    const visible = Math.ceil((scroller.clientWidth - labelWidth()) / dayWidth);
    if (offset >= 9 && offset + visible <= windowDays - 9) {
      scroller.scrollLeft = offset * dayWidth;
    } else {
      firstDay = day - bufferDays;
      renderGantt();
      scroller.scrollLeft = bufferDays * dayWidth;
    }
    updatePeriod();
  }

  function followScroll() {
    if (!scroller.clientWidth || pendingDay !== null) return;
    const left = scroller.scrollLeft;
    const right = scroller.scrollWidth - scroller.clientWidth - left;
    if (left < 7 * dayWidth || right < 7 * dayWidth) {
      const shift = left < 7 * dayWidth ? -jumpDays : jumpDays;
      firstDay += shift;
      renderGantt();
      scroller.scrollLeft = left - shift * dayWidth;
      if (pan) pan.left -= shift * dayWidth;
    }
    updatePeriod();
  }

  function makeField(caption, type, value, id) {
    const label = create('label', '', caption);
    const input = create('input');
    input.type = type;
    input.value = value;
    if (id) input.id = id;
    label.append(input);
    return { label, input };
  }

  function makeTaskEditor(task) {
    const form = create('form', 'task-edit');
    const name = makeField('Название', 'text', task.title);
    name.input.required = true;
    name.input.maxLength = 160;
    const start = makeField('Начало', 'date', task.start === null ? '' : iso(task.start), 'task-start-date');
    const end = makeField('Окончание', 'date', task.end === null ? '' : iso(task.end));
    const dates = create('div', 'task-edit-fields');
    dates.append(start.label, end.label);
    const actions = create('div', 'task-edit-actions');
    const submit = create('button', 'primary', 'Сохранить');
    submit.type = 'submit';
    actions.append(submit, button('Отмена', '', () => { editingId = null; renderTasks(); focusTask(task.id); }));
    if (task.start !== null) actions.append(button('Снять с плана', 'quiet', () => {
      task.start = task.end = null;
      editingId = null;
      save('Задача снята с плана.');
      focusTask(task.id);
    }));
    actions.append(button('Удалить', 'danger quiet', () => {
      if (!confirm('Удалить задачу «' + task.title + '»?')) return;
      tasks = tasks.filter(item => item.id !== task.id);
      editingId = null;
      save('Задача удалена.');
      get('task-name').focus();
    }));
    form.append(name.label, dates, actions);
    const clearDateError = () => end.input.setCustomValidity('');
    start.input.addEventListener('input', clearDateError);
    end.input.addEventListener('input', clearDateError);
    name.input.addEventListener('input', () => name.input.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const title = name.input.value.trim();
      if (!title) {
        name.input.setCustomValidity('Введите название задачи.');
        name.input.reportValidity();
        return;
      }
      const startValue = start.input.value || end.input.value;
      const endValue = end.input.value || startValue;
      const startDay = startValue ? toDay(startValue) : null;
      const endDay = endValue ? toDay(endValue) : null;
      if (endDay < startDay) {
        end.input.setCustomValidity('Окончание должно быть в день начала или позже.');
        end.input.reportValidity();
        return;
      }
      Object.assign(task, { title, start: startDay, end: endDay });
      editingId = null;
      save('Задача сохранена.');
      if (startDay !== null) {
        const left = firstDay + Math.floor(scroller.scrollLeft / dayWidth);
        const visible = Math.ceil((scroller.clientWidth - labelWidth()) / dayWidth);
        if (startDay < left || startDay >= left + visible) jumpTo(weekStart(startDay));
      }
      focusTask(task.id);
    });
    return form;
  }

  function focusTask(id) {
    [...list.children].find(item => item.dataset.taskId === id)?.firstElementChild.focus();
  }

  function renderTasks() {
    if (tasks.length === 0) {
      list.replaceChildren(create('li', 'planning-note muted', 'Добавьте первую задачу.'));
      return;
    }
    list.replaceChildren(...tasks.map(task => {
      const item = create('li');
      item.dataset.taskId = task.id;
      const control = button('', 'task-item', () => {
        editingId = editingId === task.id ? null : task.id;
        renderTasks();
        if (editingId) get('task-start-date').focus();
        else focusTask(task.id);
      });
      control.setAttribute('aria-expanded', String(editingId === task.id));
      const grip = create('span', '', '⠿');
      grip.setAttribute('aria-hidden', 'true');
      const text = create('span');
      const dates = task.start === null ? 'Без даты' : dateLabel(task.start) + (task.end === task.start ? '' : ' — ' + dateLabel(task.end));
      text.append(create('strong', '', task.title), create('small', '', dates));
      control.append(grip, text);
      makeDraggable(control, task);
      item.append(control);
      if (editingId === task.id) item.append(makeTaskEditor(task));
      return item;
    }));
  }

  function render() {
    renderGantt();
    renderTasks();
  }

  get('task-add').addEventListener('submit', event => {
    event.preventDefault();
    const input = get('task-name');
    const title = input.value.trim();
    if (!title) return;
    tasks.push({ id: crypto.randomUUID(), title, start: null, end: null });
    input.value = '';
    save('Задача добавлена.');
    input.focus();
  });
  const leftDate = () => firstDay + Math.round(scroller.scrollLeft / dayWidth);
  get('gantt-prev').addEventListener('click', () => jumpTo(leftDate() - jumpDays));
  get('gantt-today').addEventListener('click', () => jumpTo(weekStart(today)));
  get('gantt-next').addEventListener('click', () => jumpTo(leftDate() + jumpDays));
  scroller.addEventListener('scroll', followScroll, { passive: true });
  new ResizeObserver(() => {
    if (pendingDay !== null) jumpTo(pendingDay);
    else if (scroller.clientWidth) updatePeriod();
  }).observe(scroller);

  scroller.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button') ||
        !event.target.closest('.gantt-track')) return;
    pan = { id: event.pointerId, x: event.clientX, left: scroller.scrollLeft, active: false };
    event.preventDefault();
    scroller.setPointerCapture(event.pointerId);
  });
  scroller.addEventListener('pointermove', event => {
    if (!pan || pan.id !== event.pointerId) return;
    const delta = event.clientX - pan.x;
    if (!pan.active && Math.abs(delta) < 4) return;
    pan.active = true;
    scroller.classList.add('is-panning');
    scroller.scrollLeft = pan.left - delta;
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    scroller.addEventListener(name, event => {
      if (pan?.id !== event.pointerId) return;
      pan = null;
      scroller.classList.remove('is-panning');
    });
  }

  get('quick-grid').replaceChildren(...tabs.map(tab => {
    const tile = button('', tab === prototypeTab ? 'quick-tile quick-prototype' : 'quick-tile', () => {
      navigateTab(tab);
      tab.focus();
    });
    const icon = tab.querySelector('svg');
    if (icon) tile.append(icon.cloneNode(true));
    tile.append(create('span', '', tab.getAttribute('aria-label')));
    return tile;
  }));
  render();
  jumpTo(pendingDay);
})();
