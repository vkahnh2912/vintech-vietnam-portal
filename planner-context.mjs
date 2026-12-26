const categoryRoots = {
  'Hội nghị & AV': 'av',
  'Tổng đài & Điện thoại IP': 'uc',
  'Mạng & Wi-Fi': 'network',
  'Âm thanh thông báo': 'audio',
  'Tòa nhà thông minh': 'intercom',
  'Tai nghe doanh nghiệp': 'uc-headset',
  'Bộ đàm & Thiết bị khác': 'uc-radio',
  'Phần mềm & Ứng dụng AI': 'software',
};

const profiles = {
  av: { mode: 'av' },
  'av-integrated': { mode: 'av', values: { layout: 0 } },
  'av-camera': { mode: 'av', values: { layout: 1 } },
  'av-speakerphone': { mode: 'av', values: { layout: 1 } },
  'av-conference': { mode: 'av', values: { layout: 3, seats: 16 } },
  'av-share': { mode: 'av', values: { share: 1 } },
  uc: { mode: 'uc' },
  'uc-pbx-analog': { mode: 'uc', values: { telephony: 1, phones: 0, analogBuy: 40, headsets: 0 } },
  'uc-phone-analog': { mode: 'uc', values: { telephony: 1, phones: 0, analogBuy: 40, headsets: 0 } },
  'uc-phone-hotel': { mode: 'uc', preset: 1 },
  'uc-phone-hotel-sip': { mode: 'uc', values: { users: 170, calls: 20, phones: 150, headsets: 4 } },
  'uc-phone-hotel-analog': { mode: 'uc', values: { telephony: 1, users: 170, calls: 20, phones: 0, analogBuy: 150, headsets: 0 } },
  'uc-headset': { mode: 'headset' },
  'uc-headset-usb': { mode: 'headset', values: { connection: 1 } },
  'uc-headset-wireless': { mode: 'headset', values: { connection: 2 } },
  'uc-headset-command': { mode: 'headset', values: { connection: 3 } },
  'uc-radio': { mode: 'radio' },
  network: { mode: 'network' },
  'network-switch': { mode: 'network', values: { wifi: 0 } },
  'network-router': { mode: 'network', values: { wifi: 0 } },
  audio: { mode: 'pa' },
  'audio-ip': { mode: 'pa', values: { architecture: 1 } },
  intercom: { mode: 'intercom' },
  'intercom-door': { mode: 'intercom', values: { system: 0 } },
  'intercom-health': { mode: 'intercom', values: { system: 1 } },
  software: { mode: 'software' },
  'software-audio': { mode: 'software', values: { application: 1 } },
  'software-platforms': { mode: 'software', values: { application: 2 } },
  'software-ai': { mode: 'software', values: { application: 3 } },
};

export function plannerContext(collection, category, collections = {}) {
  const id = Object.hasOwn(collections, collection) ? collection : categoryRoots[category];
  let key = id;
  const visited = new Set();
  while (key && !visited.has(key)) {
    visited.add(key);
    if (Object.hasOwn(profiles, key)) return { ...profiles[key], id, profile: key };
    key = collections[key]?.parent;
  }
  return null;
}

export function plannerProductLink(product, collections = {}) {
  // Catalog records list their parents before the leaf. Resolve the leaf first.
  for (const id of [...(product.collection_ids || [])].reverse()) {
    if (Object.hasOwn(collections, id) && plannerContext(id, '', collections)) {
      return '/san-pham?collection=' + encodeURIComponent(id) + '#category-system-planner';
    }
  }
  const context = plannerContext('', product.category, collections);
  return context ? '/san-pham?collection=' + encodeURIComponent(context.id) + '#category-system-planner' : '';
}
