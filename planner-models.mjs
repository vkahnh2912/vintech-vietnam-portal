export const normalizeModel = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');

const inCollection = (product, ...ids) => ids.some(id =>
  product.product_kind === id || product.collection_ids?.includes(id));
const isDevice = product => !product.is_accessory &&
  !/(?:^|-)(accessory|accessories|ptt)$/.test(product.product_kind || '');
const nameOf = product => normalizeModel(product.name + ' ' + product.model);
const detailsOf = product => normalizeModel([
  product.name, product.model, product.desc, ...Object.entries(product.specs || {}).flat(),
].join(' '));
const named = (product, label) => nameOf(product).includes(label);
const hasHeadset = product => product.category === 'Tai nghe doanh nghiệp' &&
  /tai nghe|headset/.test(nameOf(product)) && !inCollection(product, 'uc-headset-accessory', 'uc-headset-ptt');
const hasPoE = product => /\bpoe\b|802\.3(?:af|at|bt)/.test(detailsOf(product)) &&
  !/\b(?:khong (?:co |ho tro )?|non[- ]|without )poe\b/.test(detailsOf(product));
const switchDevice = product => inCollection(product, 'network-switch') || /switch|chuyen mach/.test(nameOf(product));
const isPhone = product => {
  const name = nameOf(product);
  return /dien thoai/.test(name) &&
    !/^(tong dai|khung tong dai)|gateway|bo chuyen doi|module|mo.dun|card |tram phat|phu kien|ky thuat so|lap trinh|analog|2.?wire/.test(name) &&
    (/\b(ip|sip|voip|android)\b/.test(name) || /\b(sip|voip)\b/.test(detailsOf(product)));
};
const isAnalogPhone = product => /dien thoai/.test(nameOf(product)) &&
  !/tong dai|gateway|card |module/.test(nameOf(product)) &&
  (inCollection(product, 'uc-phone-analog', 'uc-phone-hotel-analog') || /\banalog\b/.test(nameOf(product))) &&
  !/\b(ip|sip|voip)\b/.test(nameOf(product));
const isPbx = product => !isPhone(product) && !/dien thoai.*tong dai|module|mo.dun|card |gateway/.test(nameOf(product));
const line100V = product => {
  const output = Object.entries(product.specs || {}).filter(([key]) =>
    !/nguon|power supply|voltage ac|tieu thu|dien ap vao/.test(normalizeModel(key)));
  const text = normalizeModel([product.name, product.desc, ...output.flat()].join(' '));
  return /\b100\s*v(?!ac)(?:\b|\/)/.test(text.replace(/\b100\s*v\s*ac\b/g, ''));
};
function availablePorts(product, port) {
  if (!inCollection(product, 'uc-gateway', 'uc-module') && !/gateway|\bata\b|modul|mo.dun/.test(nameOf(product))) return 0;
  const countBefore = new RegExp('\\b(\\d+)\\s*(?:cong\\s+)?' + port + '\\b', 'g');
  const mentioned = [...detailsOf(product).matchAll(countBefore)].map(match => Number(match[1]));
  const specified = Object.entries(product.specs || {}).filter(([key]) =>
    new RegExp('\\bcong\\s+' + port + '\\b').test(normalizeModel(key)))
    .map(([, value]) => Number(String(value).match(/^\s*(\d+)\b/)?.[1] || 0));
  return Math.max(0, ...mentioned, ...specified);
}
const partNumber = (product, pattern) => pattern.test(normalizeModel(product.model));

const roles = {
  phone: isPhone,
  'analog-phone': isAnalogPhone,
  pbx: product => isPbx(product) && !inCollection(product, 'uc-pbx-analog') &&
    (inCollection(product, 'uc-pbx-ip') || /tong dai.*\b(ip|voip|sip)\b|\bip pbx\b/.test(nameOf(product))),
  'analog-pbx': product => isPbx(product) && inCollection(product, 'uc-pbx-analog'),
  fxs: (product, item) => availablePorts(product, 'fxs') >= (item.minimumPorts ?? 1),
  fxo: (product, item) => availablePorts(product, 'fxo') >= (item.minimumPorts ?? 1),
  integrated: product => inCollection(product, 'av-integrated') ||
    (!product.collection_ids && /all.in.one|ca400|neat bar|bo hoi nghi/.test(nameOf(product))),
  camera: product => inCollection(product, 'av-camera') ||
    (!product.collection_ids && /camera|webcam|ptz/.test(nameOf(product))),
  audio: product => inCollection(product, 'av-speakerphone') &&
    !/mo rong|gia do|cap noi/.test(nameOf(product)),
  display: product => inCollection(product, 'av-screen') && !inCollection(product, 'av-screen-accessory'),
  share: product => inCollection(product, 'av-share'),
  'conference-control': product => inCollection(product, 'av-conference') && /dieu khien.*hoi nghi|central.*control|scf-250/.test(nameOf(product)) && !named(product, 'micro'),
  'conference-chair': product => inCollection(product, 'av-conference') && /micro.*chu (toa|tich)|chairman/.test(nameOf(product)),
  'conference-delegate': product => inCollection(product, 'av-conference') && /micro.*dai bieu|delegate/.test(nameOf(product)),
  ap: product => inCollection(product, 'network-ap') || /access point|bo phat/.test(nameOf(product)),
  switch: switchDevice,
  'poe-switch': product => switchDevice(product) && hasPoE(product),
  router: product => inCollection(product, 'network-router') || /router|dinh tuyen|route10/.test(nameOf(product)),
  'ip-speaker': product => inCollection(product, 'audio-ip-speaker') && hasPoE(product),
  'speaker-100v': product => inCollection(product, 'audio-speaker') &&
    !inCollection(product, 'audio-ip-speaker', 'audio-speaker-accessory') && line100V(product),
  'amp-100v': product => inCollection(product, 'audio-pa-amp') && line100V(product),
  'ip-control': product => inCollection(product, 'software-pa') ||
    (inCollection(product, 'audio-ip-system') && /tong dai|phan mem|may chu|pa100|server|controller/.test(nameOf(product))),
  'pa-control': product => inCollection(product, 'audio-pa-control') && /phan vung|trung tam|ma tran|zone/.test(detailsOf(product)),
  'ip-mic': product => inCollection(product, 'audio-ip-mic'),
  'pa-mic': product => inCollection(product, 'audio-mic'),
  door: product => inCollection(product, 'intercom-outdoor', 'intercom-door') &&
    !inCollection(product, 'intercom-indoor', 'intercom-accessory') && !/bo kit|vik-|cap noi/.test(nameOf(product)),
  station: product => inCollection(product, 'intercom-indoor'),
  'nurse-console': product => partNumber(product, /\ba(?:320|330)i\b/),
  nurse: product => partNumber(product, /^y501(?:-y)?$/) || /tram goi dau giuong|bedside station/.test(nameOf(product)),
  'nurse-button': product => partNumber(product, /^kt30$/) || /nut goi.*giuong|bedside call button/.test(nameOf(product)),
  'nurse-bath': product => partNumber(product, /^kt31$/) || /nut goi.*(?:ve sinh|phong tam)|bathroom call/.test(nameOf(product)),
  lamp: product => partNumber(product, /^cl-?01$/) || /den bao.*(?:phong|hanh lang)/.test(nameOf(product)),
  headset: hasHeadset,
  'headset-usb': product => hasHeadset(product) && inCollection(product, 'uc-headset-usb') &&
    /\busb\b|usb[ac -]|\busb\d/.test(detailsOf(product)),
  'headset-wireless': product => hasHeadset(product) && inCollection(product, 'uc-headset-wireless'),
  'headset-command': product => hasHeadset(product) && inCollection(product, 'uc-headset-command'),
  software: product => inCollection(product, 'software-pa', 'software-device', 'software-ai'),
  'software-pa': product => inCollection(product, 'software-pa'),
  'software-device': product => inCollection(product, 'software-device'),
  'software-ai': product => inCollection(product, 'software-ai'),
  radio: product => inCollection(product, 'uc-radio') && /bo dam/.test(nameOf(product)),
};

const allCategories = new Set(['nurse-console', 'nurse', 'nurse-button', 'nurse-bath', 'lamp',
  'software', 'software-pa', 'software-device', 'software-ai', 'ip-control', 'radio']);
const allowComponents = new Set(['fxs', 'fxo', 'software', 'software-pa', 'ip-control', 'pa-mic']);

export function candidates(products, item) {
  if (!item.category && !Object.hasOwn(roles, item.kind)) return [];
  const match = Object.hasOwn(roles, item.kind) ? roles[item.kind] : () => true;
  return products.filter(product => (product.category === item.category || allCategories.has(item.kind)) &&
    (isDevice(product) || allowComponents.has(item.kind)) && match(product, item));
}
