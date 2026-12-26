import {normalizeModel} from './planner-models.mjs';

const quantity = new Intl.NumberFormat('vi-VN');
const order = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
const locations = {
  av: ['Phòng họp nhỏ', 'Phòng họp lớn', 'Phòng hội thảo'],
  uc: ['Lễ tân', 'Bàn làm việc', 'Sảnh khách', 'Phòng khách sạn', 'Khu kỹ thuật'],
  network: ['Tầng 1', 'Tầng 2', 'Tủ mạng trung tâm', 'Kho'],
  pa: ['Sảnh', 'Hành lang', 'Khu sản xuất', 'Ngoài trời'],
  intercom: ['Cửa chính', 'Quầy trực', 'Phòng bệnh', 'Nhà vệ sinh'],
  headset: ['Chăm sóc khách hàng', 'Văn phòng', 'Quầy lễ tân'],
  software: ['Trụ sở chính', 'Chi nhánh'],
  radio: ['Bảo vệ', 'Kho', 'Đội vận hành'],
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function boqRows(plan) {
  return plan.rows.flatMap(item => {
    const lines = plan.allocations?.[item.key];
    return lines === undefined ? [item] : lines.map(line => ({ ...item, ...line }));
  }).filter(line => line.qty > 0);
}

function modelOptions(catalog, preferred) {
  const brands = new Map();
  const sorted = [...catalog].sort((a, b) => order.compare(a.brand, b.brand) || order.compare(a.model, b.model));
  for (const product of sorted) {
    if (!brands.has(product.brand)) brands.set(product.brand, []);
    brands.get(product.brand).push(product);
  }
  const option = product => '<option value="' + esc(product.slug) + '">' +
    esc(product.brand + ' ' + product.model) + '</option>';
  const related = preferred && sorted.filter(product =>
    product.product_kind === preferred || product.collection_ids?.includes(preferred));
  const preferredGroup = preferred && related.length < sorted.length && related.length ? related : [];
  const labels = [];
  if (preferredGroup.length) {
    labels.push('<optgroup label="Trong danh mục đang xem">' + preferredGroup.map(option).join('') + '</optgroup>');
  }
  const ids = new Set(preferredGroup.map(product => product.slug));
  for (const [brand, products] of brands) {
    const alternatives = products.filter(product => !ids.has(product.slug));
    if (alternatives.length) {
      labels.push('<optgroup label="' + esc(brand) + '">' + alternatives.map(option).join('') + '</optgroup>');
    }
  }
  return '<option value="">' + (catalog.length ? 'Chọn model (tùy chọn)' : 'Chưa có model tham khảo') + '</option>' + labels.join('');
}

function makeGroup(root, plan, item, catalog, onChange, preferred) {
  const lines = plan.allocations[item.key] ?? [{ location: '', model: item.model, qty: item.qty }];
  const options = modelOptions(catalog, preferred);
  const searchable = catalog.length > 12;
  const example = locations[plan.mode]?.[0] || 'Khu vực lắp đặt';
  const name = esc(item.name);
  const element = document.createElement('section');
  element.className = 'boq-config-group';
  element.setAttribute('aria-labelledby', 'boq-group-' + item.key);
  element.innerHTML = [
    '<div class="boq-config-head">',
    '<div><h4 id="boq-group-' + item.key + '">' + name + '</h4><p>' + esc(item.note) + '</p></div>',
    '<div class="boq-config-summary" role="status"><div><span>Nhu cầu đã tính</span><strong>' + quantity.format(item.qty) + ' <small>' + esc(item.unit || '') + '</small></strong></div>',
    '<div><span>Tổng BOQ</span><strong data-group-total></strong></div>',
    '<p data-group-balance class="boq-config-balance"></p></div></div>',
    searchable ? '<div class="boq-config-search"><label><span>Tìm model hoặc hãng</span>' +
      '<input type="search" maxlength="100" aria-label="Tìm model hoặc hãng cho ' + name + '"></label>' +
      '<span data-model-count aria-live="polite">' + quantity.format(catalog.length) + ' model</span></div>' : '',
    '<ul class="boq-config-lines" aria-label="Các dòng ' + name + '"></ul>',
    '<p class="boq-config-empty" hidden>Thêm một dòng để chọn model và nhập số lượng.</p>',
    '<div class="boq-config-foot"><button type="button" class="boq-config-add" aria-label="Thêm dòng ' + name + '"><span aria-hidden="true">+</span> Thêm dòng</button></div>',
  ].join('');
  root.append(element);

  const list = element.querySelector('.boq-config-lines');
  const total = element.querySelector('[data-group-total]');
  const balance = element.querySelector('[data-group-balance]');
  const addButton = element.querySelector('.boq-config-add');
  const search = element.querySelector('input[type="search"]');
  let lineNumber = 0;

  function applyModelOptions() {
    const term = normalizeModel(search?.value).trim();
    const hits = term ? catalog.filter(product => normalizeModel([
      product.brand, product.model, product.name, product.article_number,
    ].join(' ')).includes(term)) : catalog;
    for (const select of list.querySelectorAll('select')) {
      const selected = select.value;
      const current = catalog.find(product => product.slug === selected);
      const shown = current && !hits.includes(current) ? [current, ...hits] : hits;
      select.innerHTML = term ? modelOptions(shown, preferred) : options;
      select.value = selected;
    }
    if (search) element.querySelector('[data-model-count]').textContent =
      hits.length ? quantity.format(hits.length) + ' model' : 'Không tìm thấy model';
  }
  search?.addEventListener('input', applyModelOptions);

  function updateSummary() {
    const valid = [...list.querySelectorAll('input[type="number"]')].every(input => input.validity.valid);
    const allocated = lines.reduce((sum, line) => sum + line.qty, 0);
    total.textContent = valid ? quantity.format(allocated) : '—';
    const delta = allocated - item.qty;
    balance.dataset.state = valid && delta === 0 ? 'matched' : 'check';
    balance.textContent = !valid ? 'Kiểm tra số lượng'
      : delta === 0 ? 'Đủ số lượng theo nhu cầu'
      : (delta < 0 ? 'Còn thiếu ' : 'Vượt nhu cầu ') + quantity.format(Math.abs(delta));
    element.querySelector('.boq-config-empty').hidden = lines.length > 0;
  }

  function commit() {
    plan.allocations[item.key] = lines;
    updateSummary();
    onChange(item);
  }

  function append(line) {
    lineNumber += 1;
    const label = name + ', dòng ' + lineNumber;
    const row = document.createElement('li');
    row.className = 'boq-config-line';
    row.innerHTML = [
      '<label><span>Vị trí sử dụng</span><input type="text" maxlength="120" aria-label="Vị trí sử dụng ' + label + '"',
      ' list="boq-locations" placeholder="VD: ' + esc(example) + '"',
      '></label>',
      '<div class="boq-config-model"><label><span>Model</span><select aria-label="Model ' + label + '">' + options + '</select></label>',
      '<a class="boq-config-model-link" target="_blank" rel="noopener" hidden>Xem model</a></div>',
      '<label><span>Số lượng</span><input type="number" min="0" max="100000" step="1" required aria-label="Số lượng ' + label + '"></label>',
      '<button type="button" class="boq-config-remove" aria-label="Xóa dòng ' + lineNumber + ' của ' + name + '">Xóa</button>',
    ].join('');
    const location = row.querySelector('input[type="text"]');
    const select = row.querySelector('select');
    const qty = row.querySelector('input[type="number"]');
    const link = row.querySelector('.boq-config-model-link');
    location.value = line.location;
    select.value = line.model;
    qty.value = line.qty;

    function setProductLink() {
      const product = catalog.find(item => item.slug === select.value);
      link.hidden = !product;
      link.href = product ? product.url || '/san-pham/' + product.slug : '';
    }
    setProductLink();
    location.oninput = () => {
      line.location = location.value.trim();
      commit();
    };
    select.onchange = () => {
      line.model = select.value;
      setProductLink();
      commit();
    };
    qty.oninput = () => {
      if (qty.validity.valid) line.qty = qty.valueAsNumber;
      commit();
    };
    row.querySelector('button').onclick = () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      lines.splice(lines.indexOf(line), 1);
      row.remove();
      commit();
      (next?.querySelector('input') || addButton).focus();
    };
    list.append(row);
    if (search?.value.trim()) applyModelOptions();
    return location;
  }

  for (const line of lines) append(line);
  addButton.onclick = () => {
    const allocated = lines.reduce((sum, line) => sum + line.qty, 0);
    const line = { location: '', model: '', qty: Math.max(0, item.qty - allocated) };
    lines.push(line);
    append(line).focus();
    commit();
  };
  updateSummary();
}

export function renderBoqAllocations(root, plan, candidates, onChange, preferred) {
  root.innerHTML = '<datalist id="boq-locations">' +
    (locations[plan.mode] || []).map(location => '<option value="' + esc(location) + '"></option>').join('') +
    '</datalist>';
  for (const item of plan.rows) makeGroup(root, plan, item, candidates(item), onChange, preferred);
}
