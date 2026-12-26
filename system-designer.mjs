import {calculatePlan, defaultValues, MODES, PRESETS, usedField} from './planner-sizing.mjs';
import {plannerContext} from './planner-context.mjs';
import {candidates} from './planner-models.mjs';
import {boqRows, renderBoqAllocations} from './boq-allocations.mjs';

export {calculatePlan, defaultValues, MODES, PRESETS, candidates};

export function boqCsv(plan, products = []) {
  const safe = value => '"' + String(value ?? '')
    .replace(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/, "'$&").replace(/"/g, '""') + '"';
  const headers = ['STT','Hạng mục','Thương hiệu / Model','Số lượng','Đơn vị','Ghi chú / Điều kiện xác nhận','Nguồn'];
  const hasLocations = Boolean(plan.allocations) || plan.mode === 'uc';
  if (hasLocations) headers.push('Vị trí sử dụng');
  const rows = boqRows(plan).map((line, index) => {
    const product = products.find(product => product.slug === line.model);
    return [
      index + 1, line.name, product ? product.brand + ' ' + product.model : 'Chưa chọn model',
      line.qty, line.unit || 'Chiếc / Bộ', line.note, product?.source_url || product?.source || '',
      ...(hasLocations ? [line.location || ''] : []),
    ];
  });
  const notes = [
    'PHƯƠNG ÁN SƠ BỘ — CẦN KHẢO SÁT VÀ XÁC NHẬN KỸ THUẬT',
    ...(plan.inputs || Object.entries(plan.values).map(([key, value]) => ({ key, value })))
      .map(input => 'Đầu vào: ' + (input.label || MODES[plan.mode]?.fields.find(field => field[0] === input.key)?.[1] || input.key) + ' = ' + input.value),
    ...(plan.formulas || []),
    ...plan.assumptions,
  ];
  rows.push(...notes.map(note => Array.from({ length: headers.length }, (_, index) => index === 5 ? note : '')));
  return '\ufeff' + [headers, ...rows].map(row => row.map(safe).join(',')).join('\r\n');
}
const scalePresets = {
  'av-conference': [
    ['Hội thảo 16 chỗ', { layout: 3, rooms: 1, seats: 16 }, 'Một micro chủ tọa và 15 micro đại biểu'],
    ['Hội thảo 32 chỗ', { layout: 3, rooms: 1, seats: 32 }, 'Một micro chủ tọa và 31 micro đại biểu'],
  ],
  'uc-pbx-analog': [
    ['Văn phòng 20 máy', { telephony: 1, users: 20, calls: 4, analogBuy: 20, headsets: 0, fxo: 4 }, 'Hai thông số cần chọn là số máy nhánh và đường dây nhà mạng'],
    ['Văn phòng 50 máy', { telephony: 1, users: 50, calls: 10, analogBuy: 50, headsets: 0, fxo: 8 }, 'Cộng cổng dự phòng theo tỷ lệ nhập'],
  ],
  'uc-phone-hotel-sip': [
    ['Khách sạn 50 phòng', { users: 60, calls: 10, phones: 50, headsets: 2 }, 'Điện thoại SIP tại phòng'],
    ['Khách sạn 150 phòng', { users: 170, calls: 20, phones: 150, headsets: 4 }, 'Điện thoại SIP tại phòng và dự trù máy nhánh vận hành'],
  ],
  'uc-phone-hotel-analog': [
    ['Khách sạn 50 phòng', { telephony: 1, users: 60, calls: 10, analogBuy: 50, headsets: 0 }, 'Điện thoại analog tại phòng'],
    ['Khách sạn 150 phòng', { telephony: 1, users: 170, calls: 20, analogBuy: 150, headsets: 0 }, 'Điện thoại analog tại phòng và máy nhánh vận hành'],
  ],
  'network-wired': [
    ['Văn phòng 2 tầng', { wifi: 0, floors: 2, wired: 24 }, 'Cổng mạng cho máy tính, máy in và thiết bị có dây'],
    ['Camera và điện thoại IP', { wifi: 0, floors: 2, wired: 20, cameras: 12, phones: 20 }, 'Cộng cổng và nguồn PoE theo tầng'],
  ],
  'audio-ip': [
    ['4 khu, 6 loa mỗi khu', { architecture: 1, zones: 4, points: 6 }, 'Thông báo qua loa PoE'],
    PRESETS.pa[2],
  ],
  'intercom-door': [
    ['Một sảnh đón khách', { system: 0, doors: 1, stations: 1, locks: 1 }, 'Điểm gọi cửa và quầy tiếp nhận'],
    PRESETS.intercom[0],
  ],
  'intercom-health': PRESETS.intercom.slice(1),
};

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function initDesigner(products, onImport, context = {}) {
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const home = $('#smart-designer-home');
  if (home) {
    home.elements.mode.innerHTML = Object.entries(MODES).map(([key, spec]) =>
      '<option value="' + key + '">' + esc(spec.title) + '</option>').join('');
    home.addEventListener('submit', event => {
      event.preventDefault();
      location.href = '/smart-system-designer/?mode=' + encodeURIComponent(home.elements.mode.value);
    });
  }
  const form = $('#system-designer');
  if (!form) return;

  const mode = $('#designer-mode');
  const fields = $('#designer-fields');
  const results = $('#designer-results');
  const message = $('#designer-message');
  const embed = form.closest('[data-planner-embed]');
  const catalog = $('#catalog-experience');
  const catalogLayout = embed?.closest('.catalog-pro-layout');
  catalogLayout?.after(embed);
  const category = params.has('category') ? params.get('category') : catalog?.dataset.defaultCategory;
  const collection = params.get('collection') ?? catalog?.dataset.defaultCollection ?? '';
  const resolve = (id, name) => plannerContext(id, name, context.collections);
  const selectedCategory = category ? context.categories?.[Number(category)] ?? '' : '';
  const standalone = Object.hasOwn(MODES, params.get('mode')) ? params.get('mode') : 'network';
  let profile = resolve(collection, selectedCategory);
  let plan = null;
  let currentPreset = -1;
  const savedAllocations = new Map();
  const allocatedKey = item => [plan.mode, item.key, item.kind, item.minimumPorts].join(':');

  mode.innerHTML = Object.entries(MODES).map(([value, spec]) =>
    '<option value="' + value + '">' + esc(spec.title) + '</option>').join('');
  mode.closest('label').hidden = true;
  mode.value = embed ? (profile?.mode || 'network') : standalone;
  if (!embed && profile?.mode !== mode.value) profile = null;
  form.querySelector('.home-kicker')?.remove();
  form.querySelector('h2').textContent = 'Nhập nhu cầu sử dụng';

  const modes = document.createElement('nav');
  modes.className = 'planner-modes';
  modes.setAttribute('aria-label', 'Chọn lĩnh vực cần tính');
  modes.innerHTML = Object.entries(MODES).map(([key, spec]) =>
    '<button type="button" data-planner-mode="' + key + '" aria-pressed="false">' + esc(spec.short) + '</button>').join('');
  (embed?.querySelector('.planner-embed-content') || form.closest('.wrap')).prepend(modes);

  const presets = document.createElement('div');
  presets.className = 'planner-presets';
  fields.before(presets);
  const sharedPresets = { 'uc-phone-analog': 'uc-pbx-analog', 'network-switch': 'network-wired', 'network-router': 'network-wired' };
  const getPresets = () => scalePresets[sharedPresets[profile?.profile] || profile?.profile] || PRESETS[mode.value];

  function inputHtml(field, value) {
    const [key, label, , min, max, options, hint] = field;
    const control = options
      ? '<select name="' + key + '">' + options.map(([option, text]) =>
        '<option value="' + option + '"' + (Number(value) === option ? ' selected' : '') + '>' + esc(text) + '</option>').join('') + '</select>'
      : '<input type="number" inputmode="numeric" name="' + key + '" min="' + min +
        '" max="' + max + '" step="1" value="' + esc(value) + '" required>';
    return '<div class="planner-input" data-planner-field="' + key + '"><label><span>' + esc(label) +
      '</span>' + control + '</label>' +
      (hint ? '<p class="planner-field-hint" id="planner-hint-' + key + '">' + esc(hint) + '</p>' : '') + '</div>';
  }

  function updateFields() {
    const currentMode = mode.value;
    const spec = MODES[currentMode];
    const inputs = Object.fromEntries(spec.fields.map(([key]) => [key, Number(form.elements[key].value)]));
    for (const [key, , , , , , hint] of spec.fields) {
      const active = usedField(currentMode, key, inputs);
      const control = form.elements[key];
      control.disabled = !active;
      control.closest('[data-planner-field]').hidden = !active;
      if (hint) control.setAttribute('aria-describedby', 'planner-hint-' + key);
    }
    const next = form.elements.analogBuy?.closest('[data-planner-field]');
    if (next) {
      const advanced = fields.querySelector('.planner-advanced .form-grid');
      const primary = fields.querySelector('.planner-primary-fields');
      const target = inputs.telephony === 1 ? primary : advanced;
      if (next.parentElement !== target) target.append(next);
    }
    const details = fields.querySelector('.planner-advanced');
    if (details) details.hidden = !details.querySelector('[data-planner-field]:not([hidden])');
  }

  function initialValues() {
    return { ...defaultValues(mode.value), ...PRESETS[mode.value][profile?.preset]?.[1], ...profile?.values };
  }

  function setup(values) {
    const currentMode = mode.value;
    const spec = MODES[currentMode];
    const data = values || initialValues();
    if (embed) {
      embed.querySelector('.planner-embed-title').textContent = 'Tính cấu hình ' + spec.title;
      const description = embed.querySelector('.planner-embed-heading p');
      if (description) description.textContent = 'Chọn mẫu, nhập nhu cầu và lập danh sách thiết bị theo từng vị trí.';
    }
    modes.hidden = Boolean(embed && profile);
    modes.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.plannerMode === currentMode)));
    presets.innerHTML = '<p class="planner-preset-label">Mẫu để bắt đầu</p><div class="planner-preset-grid">' +
      getPresets().map(([name, , description], i) =>
        '<button type="button" data-planner-preset="' + i + '" aria-pressed="' + (currentPreset === i) +
        '"><strong>' + esc(name) + '</strong><span>' + esc(description) + '</span></button>').join('') + '</div>';
    fields.className = 'planner-field-sections';
    fields.innerHTML = '<p class="planner-form-intro">' + esc(spec.subtitle) +
      '</p><div class="form-grid planner-primary-fields">' + spec.fields.filter(([key]) => !spec.advanced.includes(key))
        .map(field => inputHtml(field, data[field[0]])).join('') + '</div>' +
      (spec.advanced.length ? '<details class="planner-advanced"><summary>Thông số kỹ thuật và dự phòng</summary><div class="form-grid">' +
        spec.fields.filter(([key]) => spec.advanced.includes(key)).map(field => inputHtml(field, data[field[0]])).join('') + '</div></details>' : '');
    updateFields();
    calculate();
  }

  function serialise() {
    const url = new URL(embed ? '/smart-system-designer/' : location.href, location.origin);
    url.search = '';
    url.searchParams.set('mode', mode.value);
    if (profile?.id) url.searchParams.set('collection', profile.id);
    for (const { key } of plan.inputs) url.searchParams.set(key, plan.values[key]);
    if (params.has('lang')) url.searchParams.set('lang', params.get('lang'));
    const address = new URL(url);
    if (params.has('editor_preview')) address.searchParams.set('editor_preview', params.get('editor_preview'));
    if (!embed) history.replaceState(null, '', address.pathname + address.search + address.hash);
    else embed.querySelector('.planner-embed-open').href = address.pathname + address.search;
    return url.href;
  }

  function calculate() {
    try {
      plan = calculatePlan(mode.value, Object.fromEntries(new FormData(form)));
      plan.allocations = Object.fromEntries(plan.rows.filter(item => savedAllocations.has(allocatedKey(item)))
        .map(item => [item.key, savedAllocations.get(allocatedKey(item))]));
      message.textContent = '';
      render();
      serialise();
      return true;
    } catch (error) {
      message.textContent = error.message;
      results.hidden = true;
      plan = null;
      return false;
    }
  }

  function render() {
    const info = MODES[plan.mode];
    const metrics = plan.metrics.map(metric =>
      '<div><span>' + esc(metric.label) + '</span><strong>' + esc(metric.value) + ' <small>' + esc(metric.unit) + '</small></strong></div>').join('');
    const formulas = plan.formulas.map(value => '<p>' + esc(value) + '</p>').join('');
    const assumptions = plan.assumptions.map(value => '<li>' + esc(value) + '</li>').join('');

    results.hidden = false;
    results.classList.remove('planner-stale');
    results.setAttribute('aria-live', 'off');
    results.innerHTML = [
      '<div class="designer-result-heading"><div><h2 tabindex="-1">Phương án ' + esc(plan.title) + '</h2>',
      '<p class="note">Kết quả sơ bộ để chọn thiết bị và trao đổi báo giá.</p></div></div>',
      '<div class="planner-metrics">' + metrics + '</div>',
      '<div class="planner-boq-heading"><h3>Danh sách thiết bị (BOQ)</h3><span data-boq-count></span></div>',
      '<div class="boq-help"><strong>Cách chọn thiết bị</strong><p>' + esc(info.guide) + '</p>',
      '<p>Danh sách gợi ý theo loại thiết bị. Thêm dòng nếu dùng nhiều model hoặc lắp ở nhiều vị trí. Có thể xuất Excel khi chưa chọn model.</p></div>',
      '<div id="designer-allocations" class="boq-config-groups"></div>',
      '<details class="planner-method"><summary>Cách tính và điều kiện cần xác nhận</summary>' +
        '<p>' + esc(plan.chain.join(' → ')) + '</p>' + formulas +
        '<ul>' + assumptions + '</ul></details>',
      '<div class="planner-result-actions actions">',
      '<button class="btn" type="button" id="designer-export">Xuất BOQ Excel (.xlsx)</button>',
      '<button class="btn outline" type="button" id="designer-export-csv">Xuất CSV</button>',
      '<button class="btn outline" type="button" id="designer-quote">Thêm model vào báo giá</button>',
      '<a class="btn outline" id="designer-presales" href="/presales/">Nhờ Vintech kiểm tra</a>',
      '<button type="button" class="text-link" id="planner-share">Sao chép đầu vào</button>',
      '<button type="button" class="text-link" id="planner-print">In phương án</button></div>',
      '<p id="designer-feedback" class="note" aria-live="polite"></p>',
    ].join('');

    const feedback = $('#designer-feedback');
    const count = results.querySelector('[data-boq-count]');
    function updateCount() {
      count.textContent = plan.rows.length + ' hạng mục · ' + boqRows(plan).length + ' dòng BOQ';
      feedback.textContent = '';
    }
    renderBoqAllocations($('#designer-allocations'), plan, item => candidates(products, item), item => {
      savedAllocations.set(allocatedKey(item), plan.allocations[item.key]);
      updateCount();
    }, profile?.id);
    updateCount();
    bindResultActions(feedback);
  }

 function bindResultActions(feedback) {
   function valid() {
     if (results.classList.contains('planner-stale')) return false;
     return [...results.querySelectorAll('input')].every(input => input.reportValidity());
   }

   const excelButton = $('#designer-export');
   excelButton.onclick = async () => {
     if (!valid()) return;
     const snapshot = structuredClone(plan);
     excelButton.disabled = true;
     feedback.textContent = 'Đang tạo file Excel…';
     try {
       const { downloadBoqExcel } = await import('./boq-excel.mjs');
       await downloadBoqExcel(snapshot, products, MODES[snapshot.mode].fields);
       feedback.textContent = 'Đã xuất BOQ Excel và thông số tính toán.';
     } catch {
       feedback.textContent = 'Chưa xuất được Excel. Vui lòng thử lại hoặc chọn Xuất CSV.';
     } finally {
       excelButton.disabled = false;
     }
   };

   $('#designer-export-csv').onclick = () => {
     if (!valid()) return;
     const url = URL.createObjectURL(new Blob([boqCsv(plan, products)], { type: 'text/csv;charset=utf-8' }));
     const link = document.createElement('a');
     link.href = url;
     link.download = 'VINTECH_BOQ_' + plan.mode + '.csv';
     link.click();
     setTimeout(() => URL.revokeObjectURL(url), 1000);
     feedback.textContent = 'Đã xuất BOQ CSV.';
   };

   $('#designer-quote').onclick = () => {
     if (!valid()) return;
     const selected = boqRows(plan).filter(line => line.model);
     if (!selected.length) {
       feedback.textContent = 'Chọn ít nhất một model có số lượng từ 1 để thêm vào báo giá.';
       return;
     }
     const result = onImport(selected);
     if (result === true) {
       feedback.innerHTML = 'Đã thêm model đã chọn. <a class="text-link" href="/bao-gia/">Mở danh sách báo giá</a>';
     } else {
       feedback.textContent = typeof result === 'string' ? result : 'Không lưu được báo giá. Anh/chị vẫn có thể xuất BOQ Excel hoặc CSV.';
     }
   };

   const presales = $('#designer-presales');
   presales.onclick = event => {
     if (!valid()) {
       event.preventDefault();
       return;
     }
     const values = plan.inputs.map(({ label, value }) => label + '=' + value).join(' · ');
     const lines = boqRows(plan).map(line => {
       const product = products.find(product => product.slug === line.model);
       const position = line.location ? ' (' + line.location + ')' : '';
       const model = product ? product.brand + ' ' + product.model : 'chưa chọn model';
       return line.name + position + ': ' + model + ' × ' + line.qty + ' ' + (line.unit || 'bộ');
     });
     const text = ['Yêu cầu kiểm tra ' + plan.title, 'Đầu vào: ' + values, ...lines, ...plan.assumptions].join('\n');
     const encoded = encodeURIComponent(text);
     if (encoded.length > 6500) {
       event.preventDefault();
       feedback.textContent = 'BOQ dài. Xuất Excel để gửi đầy đủ danh sách.';
       const link = document.createElement('a');
       link.className = 'text-link';
       link.href = '/presales/';
       link.textContent = ' Mở trang Presales';
       feedback.append(link);
       return;
     }
     presales.href = '/presales/?plan=' + encoded;
   };

   $('#planner-share').onclick = async () => {
     try {
       await navigator.clipboard.writeText(serialise());
       feedback.textContent = 'Đã sao chép liên kết đầu vào tính toán. Xuất BOQ để lưu các dòng thiết bị.';
     } catch {
       feedback.textContent = 'Sao chép địa chỉ của bộ tính để mở lại đầu vào tính toán.';
     }
   };
   $('#planner-print').onclick = () => {
     if (valid()) window.print();
   };
 }

  modes.addEventListener('click', event => {
    const button = event.target.closest('[data-planner-mode]');
    if (!button || button.dataset.plannerMode === mode.value) return;
    mode.value = button.dataset.plannerMode;
    profile = null;
    currentPreset = -1;
    setup();
  });

  presets.addEventListener('click', event => {
    const button = event.target.closest('[data-planner-preset]');
    if (!button) return;
    currentPreset = Number(button.dataset.plannerPreset);
    setup({ ...initialValues(), ...getPresets()[currentPreset][1] });
    presets.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  });

  fields.addEventListener('input', () => {
    updateFields();
    results.classList.add('planner-stale');
    results.hidden = true;
    currentPreset = -1;
    presets.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    message.textContent = 'Chọn “Tính phương án & Cập nhật BOQ” để áp dụng số liệu mới.';
  });

  form.addEventListener('invalid', event => {
    const advanced = event.target.closest('details');
    if (advanced) advanced.open = true;
  }, true);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.reportValidity() && calculate()) {
      results.querySelector('h2').focus({ preventScroll: true });
      results.scrollIntoView({ block: 'start' });
    }
  });

  if (embed) {
    document.addEventListener('vintech:category-change', event => {
      const next = resolve(event.detail?.collection, event.detail?.category);
      if (next?.id === profile?.id) return;
      profile = next;
      currentPreset = -1;
      if (profile) mode.value = profile.mode;
      setup();
    });
    setup();
    if (catalogLayout && location.hash === '#category-system-planner') {
      requestAnimationFrame(() => embed.scrollIntoView({ block: 'start' }));
    }
  } else {
    const restored = Object.fromEntries(MODES[mode.value].fields.filter(([key]) => params.has(key))
      .map(([key]) => [key, params.get(key)]));
    setup({ ...initialValues(), ...restored });
  }
}
