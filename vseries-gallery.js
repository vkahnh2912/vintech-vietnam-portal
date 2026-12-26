document.querySelectorAll('[data-vs-gallery]').forEach(gallery => {
  const cover = gallery.querySelector('.vs-main-photo');
  const photo = cover.querySelector('img');
  const thumbnails = [...gallery.querySelectorAll('[data-photo]')];
  const sources = thumbnails.length ? thumbnails.map(button => button.dataset.photo) : [cover.dataset.cover];
  const description = photo.alt;
  let current = 0;

  const dialog = document.createElement('dialog');
  dialog.className = 'vs-lightbox';
  dialog.setAttribute('aria-label', 'Ảnh phóng to sản phẩm');
  const enlarged = document.createElement('img');
  const controls = document.createElement('div');
  controls.className = 'vs-lightbox-controls';

  const counter = document.createElement('span');
  counter.className = 'vs-photo-count';
  counter.setAttribute('role', 'status');
  function button(text, action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = text;
    control.addEventListener('click', action);
    return control;
  }

  function showEnlarged() {
    const displayed = photo.getAttribute('src');
    if (enlarged.getAttribute('src') !== displayed) enlarged.src = displayed;
    enlarged.alt = photo.alt;
    counter.textContent = `${current + 1} / ${sources.length}`;
  }

  function select(index) {
    current = (index + sources.length) % sources.length;
    if (photo.getAttribute('src') !== sources[current]) photo.src = sources[current];
    photo.alt = description;
    thumbnails.forEach((thumbnail, position) => {
      thumbnail.setAttribute('aria-pressed', String(position === current));
    });
    if (dialog.open) showEnlarged();
  }

  if (sources.length > 1) {
    controls.append(button('Ảnh trước', () => select(current - 1)), counter, button('Ảnh tiếp', () => select(current + 1)));
  }

  const close = button('Đóng', () => dialog.close());
  close.className = 'vs-close-photo';
  close.autofocus = true;
  controls.append(close);
  dialog.append(enlarged, controls);
  document.body.append(dialog);

  thumbnails.forEach((thumbnail, index) => {
    thumbnail.addEventListener('click', () => select(index));
  });
  cover.addEventListener('click', () => {
    showEnlarged();
    dialog.showModal();
  });
  dialog.addEventListener('keydown', event => {
    if (sources.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => cover.focus({ preventScroll: true }));
});
