'use strict';

const coverDataPattern = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const coverMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

function isSectionCover(cover) {
  return cover !== null && typeof cover === 'object' && typeof cover.name === 'string' &&
    typeof cover.src === 'string' && coverDataPattern.test(cover.src);
}

async function loadSectionCover(file) {
  if (!coverMimeTypes.includes(file.type)) throw new Error('Поддерживаются JPEG, PNG и WebP.');
  const src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const cover = { name: file.name, src };
  if (!isSectionCover(cover)) throw new Error('Не удалось прочитать изображение.');
  const photo = new Image();
  photo.src = src;
  await photo.decode();
  return cover;
}

function appendCoverGallery(card, section, version) {
  const covers = version === 'before' ? section.covers.slice(0, 1) : section.covers.slice(1);
  const gallery = create('div', 'spec-gallery');
  card.append(gallery);
  if (!covers.length) {
    const message = version === 'before' ? 'Обложка не добавлена' : 'Добавьте второй снимок, чтобы показать «Стало»';
    gallery.append(create('p', 'muted spec-cover-empty', message));
    return;
  }

  const image = create('img', 'spec-cover');
  image.alt = '';
  image.loading = 'lazy';
  image.src = covers[0].src;
  gallery.append(image);
  if (covers.length === 1) return;

  const controls = create('div', 'spec-cover-controls');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Обложки секции «' + section.title + '»');
  const thumbnails = covers.map((cover, index) => {
    const control = button('', '', () => {
      image.src = cover.src;
      thumbnails.forEach(item => item.setAttribute('aria-pressed', String(item === control)));
    });
    control.setAttribute('aria-label', 'Показать снимок ' + (index + 2) + ': ' + cover.name);
    control.setAttribute('aria-pressed', String(index === 0));
    const preview = create('img');
    preview.src = cover.src;
    preview.alt = '';
    control.append(preview);
    return control;
  });
  controls.append(...thumbnails);
  gallery.append(controls);
}

function renderCoverDraft() {
  get('cover-list').replaceChildren(...coverDraft.map((cover, index) => {
    const item = create('div', 'cover-preview');
    const image = create('img');
    image.src = cover.src;
    image.alt = '';
    const remove = button('Удалить', 'quiet', () => {
      coverDraft.splice(index, 1);
      renderCoverDraft();
      (get('cover-list').children[index]?.querySelector('button') ?? coverFiles).focus();
    });
    remove.setAttribute('aria-label', 'Удалить обложку «' + cover.name + '»');
    item.append(image, create('span', '', cover.name), remove);
    return item;
  }));
}

async function addSectionCovers() {
  const files = [...coverFiles.files];
  coverFiles.value = '';
  if (!files.length) return;
  const current = Symbol();
  coverUpload = current;
  coverFiles.disabled = true;
  form.querySelector('[type=submit]').disabled = true;
  coverFeedback.textContent = 'Подготавливаю обложки…';
  let failed = 0;
  for (const file of files) {
    try {
      const cover = await loadSectionCover(file);
      if (coverUpload !== current || !dialog.open) return;
      coverDraft.push(cover);
    } catch {
      if (coverUpload !== current || !dialog.open) return;
      failed++;
    }
  }
  renderCoverDraft();
  coverFiles.disabled = false;
  form.querySelector('[type=submit]').disabled = false;
  coverUpload = undefined;
  coverFeedback.textContent = failed ? 'Не удалось обработать файлов: ' + failed + '. Поддерживаются JPEG, PNG и WebP.' : '';
}
