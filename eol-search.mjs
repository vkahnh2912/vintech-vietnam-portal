export const normalizeEolModel = value => String(value ?? '').toLowerCase().normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]/gu, '');

export function matchEolModels(records, query = '', group = '') {
  const filtered = group ? records.filter(row => row.group === group) : records;
  const text = query.trim();
  if (!text) return filtered;
  const keys = text.split('/').map(key => normalizeEolModel(key).replace(/^fanvil/, ''));
  const exact = filtered.filter(row => keys.includes(row.key));
  if (exact.length && keys.every(key => exact.some(row => row.key === key))) return exact;
  const words = text.split(/\s+/).map(normalizeEolModel).filter(Boolean);
  return words.length ? filtered.filter(row => words.every(word => row.search.includes(word))) : [];
}

function initEolSearch() {
  const form = document.querySelector('#eol-search');
  if (!form) return;
  const search = form.elements.q;
  const group = form.elements.group;
  const status = document.querySelector('#eol-count');
  const clear = document.querySelector('#eol-clear');
  const empty = document.querySelector('#eol-empty');
  const emptyHelp = empty.querySelector('a');
  const list = document.querySelector('#eol-list');
  const more = document.querySelector('#eol-more');
  const rows = [...list.querySelectorAll('[data-eol-model]')].map(element => ({
    element,
    key: element.dataset.eolModel,
    group: element.dataset.group,
    search: element.dataset.search
  }));
  const pageSize = 12;
  let limit = pageSize;

  function render({ share = true, expand = false } = {}) {
    const query = search.value.trim();
    const matches = matchEolModels(rows, query, group.value);
    const visible = new Set(matches.slice(0, limit));
    for (const row of rows) row.element.hidden = !visible.has(row);
    status.textContent = matches.length + ' model phù hợp';
    list.hidden = matches.length === 0;
    empty.hidden = matches.length > 0;
    clear.hidden = !query && !group.value;
    more.hidden = matches.length <= limit;
    more.textContent = 'Xem thêm ' + Math.max(0, Math.min(pageSize, matches.length - limit)) + ' model';
    if (!matches.length) {
      const url = new URL(emptyHelp.href, location.origin);
      if (query) url.searchParams.set('model', query);
      else url.searchParams.delete('model');
      emptyHelp.href = url.pathname + url.search + url.hash;
    }
    if (expand && matches.length === 1) matches[0].element.querySelector('details').open = true;
    if (!share) return;
    const url = new URL(location.href);
    for (const [key, value] of [['q', query], ['group', group.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  search.addEventListener('input', () => { limit = pageSize; render({ share: false }); });
  search.addEventListener('change', () => render());
  group.addEventListener('change', () => { limit = pageSize; render(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    limit = pageSize;
    render({ expand: true });
  });
  clear.addEventListener('click', event => {
    event.preventDefault();
    search.value = '';
    group.value = '';
    limit = pageSize;
    render();
    search.focus();
  });
  more.addEventListener('click', () => {
    const previous = limit;
    limit += pageSize;
    render();
    const firstNew = matchEolModels(rows, search.value, group.value)[previous];
    firstNew?.element.querySelector('summary').focus({ preventScroll: true });
  });
  render({ share: false });
}

if (typeof document !== 'undefined') initEolSearch();
