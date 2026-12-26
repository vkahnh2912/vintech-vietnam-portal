(async () => {
  const find = selector => document.querySelector(selector);
  const create = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const modelKey = text => normalize(text).replace(/[^a-z0-9]+/g, '');
  const params = new URLSearchParams(location.search);
  const labels = {guide: 'Hướng dẫn sử dụng', spec: 'Thông số kỹ thuật', catalog: 'Catalogue'};
  const sorts = ['recommended', 'az', 'za', 'brand'];
  const controls = [...document.querySelectorAll('[data-guide-type]')];
  const list = find('#guide-list');
  const form = find('#guide-form');
  const search = find('#guide-search');
  const brand = find('#guide-brand');
  const sort = find('#guide-sort');
  const count = find('#guide-count');
  const empty = find('#guide-empty');
  let type = params.get('type') ?? 'guide';
  let exactModel = params.get('exact') === '1' && !!params.get('q');
  if (type && !labels[type]) type = 'guide';

  function documentCard(item) {
    const card = create('article');
    const isDatasheet = item.kind === 'spec' && item.format === 'PDF' && !item.pending && item.url?.startsWith('/');
    card.className = 'guide-card' + (isDatasheet ? ' guide-datasheet-card' : '');
    const icon = create('div', item.format === 'PDF' ? 'PDF' : 'DOC');
    icon.className = 'guide-doc';
    icon.setAttribute('aria-hidden', 'true');
    const body = create('div');
    const meta = create('div');
    meta.className = 'guide-meta';
    meta.append(create('span', item.brand), create('span', isDatasheet ? 'Datasheet' : labels[item.kind]));
    const title = create('h2', item.title);
    body.append(meta, title);

    if (isDatasheet) {
      const facts = [item.publisher, item.language, item.pages && item.pages + ' trang']
        .filter(Boolean).join(' · ');
      if (facts) body.append(create('p', facts));
      else body.append(create('p', item.description));
      const actions = create('div');
      actions.className = 'guide-file-actions';
      const view = create('a', 'Mở datasheet PDF');
      view.className = 'btn outline small';
      view.href = item.url;
      view.target = '_blank';
      view.rel = 'noopener';
      view.setAttribute('aria-label', 'Mở datasheet ' + (item.model ? item.brand + ' ' + item.model : item.title) + ' trong tab mới');
      const download = create('a', 'Tải PDF');
      download.href = item.url;
      download.className = 'guide-file-download';
      download.download = item.filename || '';
      download.setAttribute('aria-label', 'Tải PDF ' + (item.model ? item.brand + ' ' + item.model : item.title));
      actions.append(view, download);
      card.append(icon, body, actions);
      return card;
    }

    body.append(create('p', item.description));
    const action = create(item.pending ? 'span' : 'a', item.pending ? 'Đang cập nhật'
      : item.internal && item.kind === 'spec' ? 'Xem thông số'
      : item.internal && item.kind === 'guide' ? 'Xem hướng dẫn'
      : item.format === 'PDF' ? 'Mở tài liệu PDF' : 'Xem tài liệu');
    action.className = item.pending ? 'guide-pending' : 'btn outline small';
    if (!item.pending) {
      action.href = item.url;
      if (!item.internal) {
        action.target = '_blank';
        action.rel = 'noopener noreferrer';
      }
    }
    card.append(icon, body, action);
    return card;
  }

  try {
    const preview = params.get('editor_preview');
    const response = await fetch('/api/documents' + (preview ? '?' + new URLSearchParams({editor_preview: preview}) : ''));
    if (!response.ok) throw new Error('Không tải được tài liệu');
    const documents = await response.json();
    const brands = [...new Set(documents.map(item => item.brand))].sort((a, b) => a.localeCompare(b, 'vi'));
    for (const name of brands) {
      const option = create('option', name);
      option.value = name;
      brand.append(option);
    }
    search.value = params.get('q') || '';
    brand.value = brands.includes(params.get('brand')) ? params.get('brand') : '';
    if (sorts.includes(params.get('sort'))) sort.value = params.get('sort');

    function render() {
      const query = search.value.trim();
      const key = modelKey(query);
      const matchesQuery = item => {
        if (!query) return true;
        const models = [item.model, ...(item.aliases || [])].filter(Boolean);
        if (exactModel && type === 'spec') return !!key && models.some(model => modelKey(model) === key);
        return normalize([item.title, item.brand, item.description, ...models].join(' ')).includes(normalize(query))
          || (key && models.some(model => modelKey(model).includes(key)));
      };
      const found = documents.filter(item =>
        (!type || item.kind === type) &&
        (!brand.value || item.brand === brand.value) &&
        matchesQuery(item)
      );
      if (sort.value !== 'recommended') {
        found.sort((a, b) => (sort.value === 'brand' ? a.brand.localeCompare(b.brand, 'vi') : 0) ||
          (sort.value === 'za' ? -1 : 1) * a.title.localeCompare(b.title, 'vi'));
      }
      list.replaceChildren(...found.map(documentCard));
      const spec = type === 'spec';
      find('.guide-page .page-head h1').textContent = spec ? 'Datasheet theo model' : 'Thư viện tài liệu Vintech';
      find('.guide-page .page-head p').textContent = spec
        ? 'Tra cứu, xem và tải file thông số kỹ thuật theo model và thương hiệu.'
        : 'Tra cứu hướng dẫn sử dụng, datasheet và catalogue theo model hoặc thương hiệu.';
      find('label[for="guide-search"]').textContent = spec ? 'Tìm datasheet' : 'Tìm tài liệu';
      count.textContent = found.length + (spec ? ' datasheet' : ' tài liệu') + (query ? ' phù hợp với “' + query + '”' : '');
      empty.hidden = found.length > 0;
      empty.querySelector('h2').textContent = spec ? 'Chưa tìm thấy datasheet phù hợp' : 'Chưa tìm thấy tài liệu phù hợp';
      empty.querySelector('p').textContent = spec ? 'Kiểm tra mã model hoặc bỏ bộ lọc thương hiệu.' : 'Thử rút gọn tên model hoặc đổi thương hiệu.';
      find('#guide-empty-reset').textContent = spec ? 'Xem tất cả datasheet' : 'Xem tất cả tài liệu';
      for (const control of controls) control.setAttribute('aria-pressed', String(control.dataset.guideType === type));
      const next = new URLSearchParams();
      if (preview) next.set('editor_preview', preview);
      if (type !== 'guide') next.set('type', type);
      if (query) next.set('q', query);
      if (brand.value) next.set('brand', brand.value);
      if (exactModel && type === 'spec' && query) next.set('exact', '1');
      if (sort.value !== 'recommended') next.set('sort', sort.value);
      history.replaceState(null, '', location.pathname + (next.size ? '?' + next : '') + location.hash);
    }

    function reset() {
      exactModel = false;
      search.value = '';
      brand.value = '';
      sort.value = 'recommended';
      render();
    }
    form.onsubmit = event => { event.preventDefault(); render(); };
    search.oninput = () => { exactModel = false; render(); };
    brand.onchange = sort.onchange = render;
    for (const control of controls) control.onclick = () => { type = control.dataset.guideType; if (type !== 'spec') exactModel = false; render(); };
    find('#guide-reset').onclick = find('#guide-empty-reset').onclick = reset;
    render();
  } catch {
    count.textContent = 'Chưa tải được tài liệu. Vui lòng tải lại trang hoặc liên hệ Vintech.';
  }
})();
