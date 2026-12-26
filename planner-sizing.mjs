const field = (key, label, initial, min = 0, max = 10000, options = null, hint = '') =>
  [key, label, initial, min, max, options, hint];
const yesNo = [[1, 'Có'], [0, 'Không']];
const categories = {
  av: 'Hội nghị & AV',
  uc: 'Tổng đài & Điện thoại IP',
  headset: 'Tai nghe doanh nghiệp',
  network: 'Mạng & Wi-Fi',
  pa: 'Âm thanh thông báo',
  intercom: 'Tòa nhà thông minh',
  radio: 'Bộ đàm & Thiết bị khác',
};

export const MODES = {
  av: {
    title: 'Hội họp & Nghe nhìn', short: 'Hội họp',
    subtitle: 'Dùng một mẫu cho các phòng có cùng quy mô. Anh/chị có thể lập riêng BOQ cho phòng có cách bố trí khác.',
    fields: [
      field('rooms', 'Có bao nhiêu phòng cùng loại?', 2, 1, 100, null, 'Ví dụ 2 phòng họp đều dùng cho 8 người.'),
      field('seats', 'Mỗi phòng thường có bao nhiêu người?', 8, 1, 500, null, 'Tính số người ngồi trực tiếp tại phòng.'),
      field('layout', 'Cách sử dụng phòng', 2, 0, 3, [[2, 'Gợi ý theo số người'], [0, 'Họp trực tuyến · Bộ tích hợp'], [1, 'Họp trực tuyến · Camera và âm thanh rời'], [3, 'Hội thảo · Micro tại từng chỗ']]),
      field('screens', 'Số màn hình cần mua mỗi phòng', 1, 0, 4, null, 'Nhập 0 nếu dùng lại màn hình hiện có.'),
      field('micseats', 'Số người dùng chung một cụm micro', 6, 1, 50),
      field('share', 'Bộ chia sẻ không dây rời mỗi phòng', 0, 0, 4, null, 'Nhập 0 nếu dùng chức năng sẵn có của bộ họp.'),
    ],
    advanced: ['micseats', 'share'],
    chain: ['Máy tính / Ứng dụng họp', 'Camera và âm thanh', 'Màn hình & Người tham dự'],
    guide: 'Ưu tiên kích thước phòng và ứng dụng họp đang dùng. Với hội thảo, chọn bộ điều khiển và micro cùng hệ.',
  },
  uc: {
    title: 'Tổng đài & Điện thoại', short: 'Tổng đài',
    subtitle: 'Tính dung lượng tổng đài từ số máy nhánh và số cuộc gọi cùng lúc. Sau đó chia điện thoại theo từng khu vực.',
    fields: [
      field('users', 'Tổng số máy nhánh', 50, 1, 100000, null, 'Tính tất cả số nội bộ cần cấp, gồm điện thoại và ứng dụng gọi.'),
      field('calls', 'Số cuộc gọi cùng lúc cần đáp ứng', 10, 1, 10000, null, 'Ví dụ cùng lúc có 10 cuộc gọi thì nhập 10.'),
      field('telephony', 'Loại tổng đài', 0, 0, 1, [[0, 'Tổng đài IP / Kết hợp'], [1, 'Tổng đài analog']]),
      field('phones', 'Điện thoại IP cần mua', 40, 0, 100000),
      field('headsets', 'Người cần tai nghe', 10, 0, 100000),
      field('analogBuy', 'Điện thoại analog cần mua', 0, 0, 100000),
      field('analog', 'Điện thoại analog giữ lại', 0, 0, 10000),
      field('reserve', 'Dự phòng dung lượng (%)', 20, 0, 100),
      field('fxsPorts', 'Số cổng điện thoại analog mỗi gateway', 8, 1, 128),
      field('fxsBuiltIn', 'Cổng điện thoại analog có sẵn trên tổng đài', 0, 0, 100000),
      field('fxo', 'Số đường dây analog của nhà mạng', 0, 0, 1000),
      field('fxoPorts', 'Số cổng trung kế analog mỗi bộ', 4, 1, 128),
      field('fxoBuiltIn', 'Cổng trung kế analog có sẵn trên tổng đài', 0, 0, 1000),
    ],
    advanced: ['analog', 'analogBuy', 'reserve', 'fxsPorts', 'fxsBuiltIn', 'fxo', 'fxoPorts', 'fxoBuiltIn'],
    chain: ['Nhà mạng', 'Tổng đài & Cổng kết nối', 'Điện thoại / Ứng dụng gọi / Tai nghe'],
    guide: 'Đối chiếu số máy nhánh và số cuộc gọi đồng thời trước khi chọn tổng đài. Thêm riêng điện thoại lễ tân, bàn làm việc và khu vực khách.',
  },
  network: {
    title: 'Mạng & Wi-Fi', short: 'Mạng',
    subtitle: 'Tính số điểm Wi-Fi, cổng mạng và nguồn cấp cho thiết bị theo từng tầng.',
    fields: [
      field('floors', 'Có bao nhiêu tầng cần kết nối?', 2, 1, 100),
      field('wifi', 'Cần lắp điểm Wi-Fi mới?', 1, 0, 1, yesNo, 'Chọn Không nếu chỉ cần hạ tầng mạng có dây.'),
      field('area', 'Diện tích mỗi tầng (m²)', 300, 10, 100000),
      field('clients', 'Thiết bị dùng Wi-Fi cùng lúc', 60, 0, 100000, null, 'Tổng số điện thoại, laptop và thiết bị dùng Wi-Fi trên tất cả tầng.'),
      field('wired', 'Thiết bị cắm dây mạng thường', 24, 0, 100000, null, 'Ví dụ máy tính, máy in. Nhập tổng toàn công trình.'),
      field('cameras', 'Camera cấp điện qua dây mạng', 0, 0, 10000),
      field('phones', 'Điện thoại cấp điện qua dây mạng', 0, 0, 10000),
      field('coverage', 'Diện tích dự trù mỗi điểm Wi-Fi (m²)', 150, 10, 1000),
      field('capacity', 'Thiết bị đồng thời mỗi điểm Wi-Fi', 30, 1, 1000),
      field('reserve', 'Dự phòng cổng và nguồn (%)', 20, 0, 100),
      field('ports', 'Số cổng mạng vật lý mỗi switch', 24, 4, 128),
      field('uplinks', 'Cổng dự trù kết nối lên mỗi switch', 1, 1, 8),
      field('apWatts', 'Công suất mỗi điểm Wi-Fi (W)', 20, 1, 100),
      field('cameraWatts', 'Công suất mỗi camera (W)', 12, 1, 100),
      field('phoneWatts', 'Công suất mỗi điện thoại (W)', 7, 1, 100),
      field('poeBudget', 'Ngân sách PoE đã biết của mỗi switch (W)', 0, 0, 2000, null, 'Để 0 nếu chưa chọn model.'),
      field('poePorts', 'Số cổng cấp điện PoE của mỗi switch', 0, 0, 128, null, 'Để 0 nếu chưa chọn model.'),
    ],
    advanced: ['coverage','capacity','reserve','ports','uplinks','apWatts','cameraWatts','phoneWatts','poeBudget','poePorts'],
    chain: ['Internet / Router', 'Switch theo tầng', 'Wi-Fi & Thiết bị có dây'],
    guide: 'Nếu có thiết bị dùng PoE, đối chiếu cả số cổng cấp điện lẫn tổng công suất ghi trên switch.',
  },
  pa: {
    title: 'Âm thanh thông báo', short: 'Âm thanh',
    subtitle: 'Nhập số khu vực cần phát riêng. Anh/chị có thể nhập số loa đã dự kiến hoặc lập dự trù theo diện tích.',
    fields: [
      field('architecture', 'Cách kết nối loa', 0, 0, 1, [[0, 'Dây loa 100 V và bộ khuếch đại'], [1, 'Loa IP cấp nguồn qua dây mạng (PoE)']]),
      field('zones', 'Số khu vực cần phát riêng', 4, 1, 1000, null, 'Ví dụ sảnh, hành lang và kho cần phát riêng là 3 khu vực.'),
      field('estimatePoints', 'Đã biết số loa cần lắp?', 0, 0, 1, [[0, 'Đã có số vị trí lắp loa'], [1, 'Dự trù theo diện tích']]),
      field('points', 'Số vị trí lắp loa ở mỗi khu vực', 6, 1, 1000, null, 'Gộp các khu vực có nhu cầu tương tự vào cùng một BOQ.'),
      field('zoneArea', 'Diện tích mỗi khu vực (m²)', 300, 1, 100000, null, 'Nhập diện tích trung bình để lập dự trù.'),
      field('areaPerPoint', 'Diện tích dự trù mỗi vị trí loa (m²)', 50, 1, 10000, null, 'Giả định cho dự toán. Đối chiếu khoảng cách, độ cao, tiếng ồn và loại loa sau khảo sát.'),
      field('mic', 'Số vị trí cần micro thông báo', 0, 0, 1000),
      field('tap', 'Công suất tap mỗi loa 100 V (W)', 6, 1, 1000, null, 'Mức công suất đặt trên mỗi loa.'),
      field('headroom', 'Dự phòng công suất khuếch đại (%)', 25, 0, 100),
      field('ampZones', 'Số khu vực độc lập mỗi bộ khuếch đại', 1, 1, 32),
      field('spares', 'Loa dự phòng bảo trì (%)', 5, 0, 100),
      field('ipWatts', 'Công suất điện dự trù mỗi loa IP (W)', 20, 1, 100),
      field('micWatts', 'Công suất mỗi micro IP dùng PoE (W)', 0, 0, 100, null, 'Nhập mức tiêu thụ theo tài liệu của micro nếu dùng PoE.'),
      field('ports', 'Cổng vật lý mỗi switch tham chiếu', 24, 4, 128),
      field('poeBudget', 'Ngân sách PoE đã biết của mỗi switch (W)', 0, 0, 2000, null, 'Để 0 nếu chưa chọn model.'),
      field('poeReserve', 'Dự phòng công suất PoE (%)', 20, 0, 100),
    ],
    advanced: ['areaPerPoint','tap','headroom','ampZones','spares','ipWatts','micWatts','ports','poeBudget','poeReserve'],
    chain: ['Micro / Nguồn âm', 'Điều khiển theo khu vực', 'Loa 100 V hoặc loa IP'],
    guide: 'Loa 100 V cần bộ khuếch đại đúng đường dây. Loa IP cần đối chiếu nguồn PoE và hệ thống điều khiển.',
  },
  intercom: {
    title: 'Intercom & Gọi y tá', short: 'Intercom / Gọi y tá',
    subtitle: 'Chọn bài toán gọi cửa hoặc gọi hỗ trợ để tính đúng thiết bị tại từng vị trí.',
    fields: [
      field('system', 'Nhu cầu sử dụng', 1, 0, 1, [[0, 'Gọi cửa và tiếp nhận khách'], [1, 'Gọi y tá và hỗ trợ tại phòng']]),
      field('doors', 'Số cửa cần lắp intercom', 2, 0, 10000),
      field('stations', 'Số vị trí trực tiếp nhận cuộc gọi', 2, 1, 10000, null, 'Ví dụ bàn bảo vệ, quầy lễ tân hoặc trạm điều dưỡng.'),
      field('beds', 'Số giường cần gọi hỗ trợ', 20, 1, 10000),
      field('rooms', 'Số phòng cần đèn báo', 10, 0, 10000),
      field('bathrooms', 'Số nhà vệ sinh cần điểm gọi', 10, 0, 10000),
      field('bedButton', 'Mua thêm nút gọi rời ở mỗi giường?', 1, 0, 1, yesNo, 'Chọn Không nếu đã có nút gọi trong bộ trạm đầu giường.'),
      field('locks', 'Bộ khóa và nguồn cần mua', 2, 0, 10000),
    ],
    advanced: ['locks', 'bedButton'],
    chain: ['Cửa / Điểm gọi', 'Hệ thống kết nối', 'Người trực tiếp nhận'],
    guide: 'Chọn thiết bị cùng hệ với trạm tiếp nhận. Kiểm tra bộ trạm đầu giường trước khi cộng nút gọi rời.',
  },
  headset: {
    title: 'Tai nghe doanh nghiệp', short: 'Tai nghe',
    subtitle: 'Tính số tai nghe theo người dùng rồi chọn loại kết nối phù hợp.',
    fields: [
      field('users', 'Có bao nhiêu người cần tai nghe?', 30, 1, 100000),
      field('connection', 'Loại tai nghe cần tham khảo', 0, 0, 3, [[0, 'Tất cả kết nối'], [1, 'Có dây cho máy tính / USB'], [2, 'Không dây / Bluetooth hoặc DECT'], [3, 'Tai nghe điều hành chuyên dụng']]),
      field('reserve', 'Tai nghe dự phòng (%)', 10, 0, 100),
    ],
    advanced: ['reserve'],
    chain: ['Người sử dụng', 'Loại kết nối', 'Tai nghe'],
    guide: 'Chọn theo cổng trên máy tính hoặc điện thoại. Tai nghe bàn cần đối chiếu loại giắc và dây chuyển.',
  },
  software: {
    title: 'Phần mềm & Tích hợp', short: 'Phần mềm',
    subtitle: 'Lập danh sách nhu cầu để kiểm tra nền tảng, phiên bản và cách cấp quyền.',
    fields: [
      field('application', 'Phần mềm dùng để làm gì?', 0, 0, 3, [[0, 'Tham khảo các nền tảng'], [1, 'Quản lý và phát âm thanh IP'], [2, 'Quản lý thiết bị và liên lạc'], [3, 'Ứng dụng AI & Tích hợp']]),
      field('sites', 'Có bao nhiêu cơ sở cần triển khai?', 1, 1, 1000),
      field('endpoints', 'Có bao nhiêu thiết bị hoặc người dùng?', 20, 0, 100000, null, 'Nhập tổng dự kiến toàn dự án.'),
    ],
    advanced: [],
    chain: ['Nhu cầu vận hành', 'Phần mềm & Tích hợp', 'Người dùng / Thiết bị'],
    guide: 'Dùng số cơ sở và số đầu cuối để yêu cầu hãng xác nhận gói phần mềm và số giấy phép.',
  },
  radio: {
    title: 'Bộ đàm', short: 'Bộ đàm',
    subtitle: 'Tính số máy theo người dùng cùng ca và lượng máy dự phòng.',
    fields: [
      field('users', 'Số người dùng bộ đàm trong cùng ca', 15, 1, 100000),
      field('reserve', 'Máy dự phòng (%)', 10, 0, 100),
    ],
    advanced: ['reserve'],
    chain: ['Nhân sự theo ca', 'Bộ đàm sử dụng', 'Máy dự phòng'],
    guide: 'Đối chiếu khu vực sử dụng, loại kết nối, pin và số bộ sạc trước khi chọn model.',
  },
};

export const PRESETS = {
  av: [
    ['Họp nhóm 6 người', { rooms: 1, seats: 6, layout: 0, screens: 1 }, 'Bộ camera, mic và loa tích hợp'],
    ['Họp 12 người', { rooms: 2, seats: 12, layout: 1, micseats: 6, screens: 1 }, 'Camera và cụm âm thanh rời'],
    ['Họp 24 người', { rooms: 1, seats: 24, layout: 1, micseats: 6, screens: 2 }, 'Phòng lớn với hai màn hình'],
  ],
  uc: [
    ['Văn phòng 50 máy', { users: 50, calls: 10, phones: 40, headsets: 10 }, 'Điện thoại bàn và tai nghe'],
    ['Khách sạn 150 phòng', { users: 180, calls: 20, phones: 30, headsets: 5, analog: 150 }, 'Giữ 150 điện thoại analog tại phòng'],
    ['Chăm sóc khách hàng', { users: 40, calls: 30, phones: 10, headsets: 30 }, '30 người dùng tai nghe'],
  ],
  network: [
    ['Văn phòng 2 tầng', { area: 300, floors: 2, clients: 60, wired: 24 }, 'Wi-Fi và kết nối máy tính'],
    ['Khách sạn 4 tầng', { area: 400, floors: 4, clients: 160, wired: 32, cameras: 16, phones: 40, coverage: 80 }, 'Wi-Fi, camera và điện thoại PoE'],
    ['Trường học 3 tầng', { area: 600, floors: 3, clients: 360, wired: 60, cameras: 24, coverage: 100 }, 'Nhiều thiết bị dùng Wi-Fi cùng lúc'],
  ],
  pa: [
    ['Văn phòng 4 khu vực', { zones: 4, points: 6, tap: 6, architecture: 0 }, 'Loa đường dây 100 V'],
    ['Nhà xưởng 8 khu vực', { zones: 8, points: 10, tap: 15, architecture: 0 }, 'Thông báo theo khu vực'],
    ['Phát thanh IP 6 khu vực', { zones: 6, points: 4, architecture: 1, ipWatts: 20 }, 'Loa mạng cấp nguồn PoE'],
  ],
  intercom: [
    ['Tòa nhà 4 cửa', { system: 0, doors: 4, stations: 2, locks: 4 }, 'Gọi cửa về quầy trực'],
    ['Khoa 20 giường', { system: 1, beds: 20, rooms: 10, bathrooms: 10, stations: 2, doors: 0 }, 'Điểm gọi tại giường và nhà vệ sinh'],
    ['Khoa 40 giường', { system: 1, beds: 40, rooms: 20, bathrooms: 20, stations: 3, doors: 0 }, 'Nhiều trạm tiếp nhận'],
  ],
  headset: [
    ['Nhóm 10 người', { users: 10, connection: 1 }, 'Tai nghe USB cho máy tính'],
    ['Tổng đài viên 30 người', { users: 30 }, 'Tính thêm tai nghe dự phòng'],
    ['Làm việc linh hoạt', { users: 15, connection: 2 }, 'Tai nghe không dây'],
  ],
  software: [
    ['Phát âm thanh IP', { application: 1, sites: 1, endpoints: 24 }, 'Máy chủ hoặc ứng dụng phát theo vùng'],
    ['Quản lý nhiều cơ sở', { application: 2, sites: 3, endpoints: 60 }, 'Theo dõi thiết bị và cấu hình'],
    ['Tích hợp ứng dụng', { application: 3, sites: 1, endpoints: 20 }, 'Trao đổi phạm vi và đầu cuối'],
  ],
  radio: [
    ['Đội vận hành 15 người', { users: 15 }, 'Một máy cho mỗi người dùng cùng ca'],
    ['Đội an ninh 30 người', { users: 30 }, 'Tính cả máy dự phòng'],
  ],
};

export const defaultValues = mode => Object.fromEntries(MODES[mode].fields.map(([key, , value]) => [key, value]));

export function usedField(mode, key, values) {
  if (mode === 'av' && key === 'micseats') return avLayout(values) === 1;
  if (mode === 'uc' && values.telephony === 1) return !['phones','fxsPorts','fxsBuiltIn','fxoPorts','fxoBuiltIn'].includes(key);
  if (mode === 'network' && !values.wifi) return !['area','clients','coverage','capacity','apWatts'].includes(key);
  if (mode === 'pa') {
    if (key === 'points') return values.estimatePoints === 0;
    if (key === 'zoneArea' || key === 'areaPerPoint') return values.estimatePoints === 1;
    if (key === 'micWatts') return values.architecture === 1 && values.mic > 0;
    if (['tap','headroom','ampZones'].includes(key)) return values.architecture === 0;
    if (['ipWatts','ports','poeBudget','poeReserve'].includes(key)) return values.architecture === 1;
  }
  if (mode === 'intercom') {
    if (key === 'locks') return values.system === 0;
    if (['beds','rooms','bathrooms','bedButton'].includes(key)) return values.system === 1;
  }
  return true;
}

const row = (key, name, qty, category, note, kind = key, unit = 'bộ') =>
  ({ key, name, qty, category, note, kind, unit, model: '' });
const metric = (label, value, unit = '') => ({ label, value, unit });
const reserveFor = (count, pct) => Math.ceil(count * (100 + pct) / 100);

function avLayout(values) {
  return values.layout === 2 ? (values.seats <= 10 ? 0 : 1) : values.layout;
}

function avPlan(v) {
  const layout = avLayout(v);
  const rows = [
    row('display', 'Màn hình cho phòng họp', v.rooms * v.screens, categories.av, 'Chọn kích thước theo nội dung và khoảng cách nhìn.', 'display', 'màn hình'),
    row('share', 'Bộ chia sẻ màn hình không dây rời', v.rooms * v.share, categories.av, 'Đối chiếu tính năng chia sẻ có sẵn trên thiết bị hội họp.'),
  ];
  const formulas = ['Màn hình = Số phòng × Số màn hình mỗi phòng.'];
  let system = 'Bộ tích hợp';
  let audio = 0;
  if (layout === 3) {
    system = 'Hội thảo';
    audio = v.rooms * v.seats;
    rows.unshift(
      row('conference-control', 'Bộ điều khiển hội thảo', v.rooms, categories.av, 'Dự trù một bộ mỗi phòng. Kiểm tra số micro hỗ trợ.'),
      row('conference-chair', 'Micro chủ tọa', v.rooms, categories.av, 'Dự trù một vị trí chủ tọa mỗi phòng.', 'conference-chair', 'chiếc'),
      row('conference-delegate', 'Micro đại biểu', audio - v.rooms, categories.av, 'Các chỗ ngồi còn lại. Chọn cùng hệ với bộ điều khiển.', 'conference-delegate', 'chiếc'),
    );
    formulas.push('Micro đại biểu = Số phòng × (Số chỗ mỗi phòng − 1 vị trí chủ tọa).');
  } else {
    const modular = layout === 1;
    system = modular ? 'Camera + âm thanh rời' : 'Bộ tích hợp';
    audio = modular ? Math.ceil(v.seats / v.micseats) * v.rooms : 0;
    rows.unshift(
      row('video', modular ? 'Camera hội nghị' : 'Bộ hội nghị tích hợp camera, micro và loa', v.rooms, categories.av, 'Một bộ mỗi phòng. Kiểm tra góc nhìn và nền tảng họp.', modular ? 'camera' : 'integrated'),
      row('audio', 'Cụm micro và âm thanh', audio, categories.av, 'Dự trù ' + v.micseats + ' người dùng chung một cụm. Đối chiếu tầm thu tại phòng.'),
    );
    if (modular) formulas.push('Cụm âm thanh = Làm tròn lên (Số người mỗi phòng ÷ Người dùng mỗi cụm) × Số phòng.');
  }
  const assumptions = [
    'Các phòng có cùng quy mô. Kiểm tra chiều dài phòng, độ vang, góc nhìn và nền tảng trước khi chọn model.',
    'Xác nhận dây, giá treo, máy tính, license họp và thiết bị bổ sung theo từng phòng.',
  ];
  if (v.layout === 2) assumptions.unshift('Gợi ý nhập môn của bộ tính dùng bộ tích hợp cho tối đa 10 người và thiết bị rời khi nhiều hơn.');
  return { rows, formulas, assumptions, metrics: [
    metric('Phòng cần trang bị', v.rooms, 'phòng'), metric('Người mỗi phòng', v.seats, 'người'),
    metric('Phương án', system), metric('Màn hình cần mua', v.rooms * v.screens, 'màn'),
  ] };
}

function ucPlan(v) {
  const analogOnly = v.telephony === 1;
  const phones = analogOnly ? 0 : v.phones;
  const analogPhones = v.analog + v.analogBuy;
  if (v.calls > v.users) throw Error('Số cuộc gọi cùng lúc cần nhỏ hơn hoặc bằng số máy nhánh trong mẫu này.');
  if (phones + analogPhones > v.users) throw Error('Số điện thoại vượt tổng số máy nhánh. Kiểm tra số máy cần mua và số máy giữ lại.');
  if (v.headsets > v.users) throw Error('Số người cần tai nghe vượt tổng số máy nhánh.');
  const users = reserveFor(v.users, v.reserve);
  const calls = reserveFor(v.calls, v.reserve);
  const fxs = analogOnly ? 0 : Math.ceil(Math.max(0, analogPhones - v.fxsBuiltIn) / v.fxsPorts);
  const fxo = analogOnly ? 0 : Math.ceil(Math.max(0, v.fxo - v.fxoBuiltIn) / v.fxoPorts);
  const pbxNote = analogOnly
    ? 'Cần tối thiểu ' + users + ' cổng máy nhánh analog. Đối chiếu ' + v.fxo + ' trung kế nhà mạng và nhu cầu ' + calls + ' cuộc gọi đồng thời.'
    : 'Cần tối thiểu ' + users + ' máy nhánh và ' + calls + ' cuộc đồng thời. Kiểm tra license và trung kế.';
  return {
    rows: [
      row('pbx', analogOnly ? 'Tổng đài analog' : 'Tổng đài IP / Nền tảng UC', 1, categories.uc, pbxNote, analogOnly ? 'analog-pbx' : 'pbx'),
      row('phone', 'Điện thoại IP cần mua', phones, categories.uc, 'Chọn theo từng vị trí. Xác nhận nguồn, cáp và phụ kiện.', 'phone', 'chiếc'),
      row('analog-phone', 'Điện thoại analog cần mua', v.analogBuy, categories.uc, 'Chọn theo số đường dây và vị trí sử dụng.', 'analog-phone', 'chiếc'),
      row('headset', 'Tai nghe doanh nghiệp', v.headsets, categories.headset, 'Kiểm tra cổng kết nối và khả năng điều khiển cuộc gọi.', 'headset', 'chiếc'),
      { ...row('fxs', 'Cổng bổ sung cho điện thoại analog (FXS)', fxs, categories.uc,
        'Cần ' + Math.max(0, analogPhones - v.fxsBuiltIn) + ' cổng, dự trù ít nhất ' + v.fxsPorts + ' cổng mỗi bộ. Chọn gateway hoặc mô-đun cùng hệ.'),
      minimumPorts: v.fxsPorts },
      { ...row('fxo', 'Cổng kết nối đường dây nhà mạng (FXO)', fxo, categories.uc,
        'Cần ' + Math.max(0, v.fxo - v.fxoBuiltIn) + ' cổng, dự trù ít nhất ' + v.fxoPorts + ' cổng mỗi bộ. Đối chiếu cấu hình tổng đài.'),
      minimumPorts: v.fxoPorts },
    ],
    metrics: [metric('Dung lượng máy nhánh', users, 'máy'), metric('Cuộc gọi đồng thời', calls, 'cuộc'), metric('Điện thoại cần mua', phones + v.analogBuy, 'máy'), metric('Tai nghe cần mua', v.headsets, 'bộ')],
    formulas: [
      'Dung lượng tổng đài và số cuộc gọi dự trù = Nhu cầu tương ứng × (1 + ' + v.reserve + '%), làm tròn lên.',
      analogOnly ? 'Đối chiếu số cổng máy nhánh và trung kế analog trực tiếp trên tổng đài.'
        : 'Số gateway hoặc bộ FXO = Làm tròn lên (Số cổng còn thiếu ÷ Số cổng mỗi bộ).',
    ],
    assumptions: [
      'Dự phòng áp dụng cho dung lượng tổng đài. Điện thoại analog giữ lại vẫn chiếm cổng, số cần mua được tính riêng.',
      'Kiểm tra SIP Trunk, đường dây analog, tích hợp PMS/CRM và license theo cấu hình thực tế.',
    ],
  };
}

function networkPlan(v) {
  if (v.uplinks >= v.ports) throw Error('Số cổng kết nối lên phải ít hơn tổng cổng của switch.');
  if (v.poePorts > v.ports) throw Error('Số cổng PoE phải nhỏ hơn hoặc bằng tổng cổng của switch.');
  const apFloor = v.wifi ? Math.max(Math.ceil(v.area / v.coverage), Math.ceil(v.clients / v.floors / v.capacity)) : 0;
  const wired = Math.ceil(v.wired / v.floors);
  const cameras = Math.ceil(v.cameras / v.floors);
  const phones = Math.ceil(v.phones / v.floors);
  const maxLoad = Math.max(apFloor ? v.apWatts : 0, cameras ? v.cameraWatts : 0, phones ? v.phoneWatts : 0);
  if (v.poeBudget && v.poeBudget < maxLoad) throw Error('Ngân sách PoE mỗi switch phải đủ cho ít nhất một thiết bị có công suất cao nhất.');
  const load = apFloor * v.apWatts + cameras * v.cameraWatts + phones * v.phoneWatts;
  const watts = reserveFor(load, v.reserve);
  const ports = reserveFor(wired + apFloor + cameras + phones, v.reserve);
  const powerCount = v.poeBudget ? Math.ceil(watts / v.poeBudget) : 0;
  const poePorts = v.poePorts ? Math.min(v.poePorts, v.ports - v.uplinks) : 0;
  const poeCount = poePorts ? Math.ceil(reserveFor(apFloor + cameras + phones, v.reserve) / poePorts) : 0;
  const switches = Math.max(Math.ceil(ports / (v.ports - v.uplinks)), powerCount, poeCount);
  const aps = apFloor * v.floors;
  return {
    rows: [
      row('ap', 'Điểm phát Wi-Fi', aps, categories.network, apFloor + ' điểm/tầng. Kiểm tra vùng phủ và vật cản.', 'ap', 'chiếc'),
      row('switch', 'Switch truy cập', switches * v.floors, categories.network, switches + ' switch/tầng. Dự trù ' + ports + ' cổng đầu cuối và ' + watts + ' W PoE mỗi tầng.', watts ? 'poe-switch' : 'switch', 'chiếc'),
      row('router', 'Router kết nối Internet', 1, categories.network, 'Kiểm tra tốc độ đường truyền, số kết nối và số đường Internet.'),
    ],
    metrics: [metric('Điểm Wi-Fi', aps, 'AP'), metric('Switch truy cập', switches * v.floors, 'bộ'), metric('Cổng đầu cuối dự trù', ports * v.floors, 'cổng'), metric('Ngân sách PoE dự trù', watts * v.floors, 'W')],
    formulas: [
      v.wifi ? 'Điểm Wi-Fi mỗi tầng là giá trị lớn hơn giữa lượng tính theo diện tích và theo số kết nối cùng lúc, làm tròn lên.' : 'Phương án mạng có dây. Số điểm Wi-Fi mới bằng 0.',
      'Switch mỗi tầng là mức cao nhất theo cổng dữ liệu, số cổng PoE và ngân sách PoE đã nhập.',
      'Nguồn PoE = Tổng công suất đầu cuối × (1 + ' + v.reserve + '% dự phòng), làm tròn lên theo tầng.',
    ],
    assumptions: [
      'Chia đều thiết bị giữa các tầng và làm tròn đầu cuối lên để dự trù. Cần khảo sát nếu số thiết bị hoặc mặt bằng khác nhau.',
      'Cổng hoặc công suất PoE để 0 sẽ được đối chiếu khi chọn model. Kiểm tra chuẩn PoE và tải riêng của từng switch.',
    ],
  };
}

function paPlan(v) {
  const ip = v.architecture === 1;
  const points = v.estimatePoints ? Math.ceil(v.zoneArea / v.areaPerPoint) : v.points;
  const speakers = v.zones * points;
  const spares = Math.ceil(speakers * v.spares / 100);
  const load = points * v.tap;
  const amp = reserveFor(load, v.headroom);
  const zonesPerAmp = Math.min(v.ampZones, v.zones);
  if (ip && v.poeBudget && v.poeBudget < Math.max(v.ipWatts, v.mic ? v.micWatts : 0)) {
    throw Error('Ngân sách PoE mỗi switch cần đủ cho loa hoặc micro có công suất cao nhất.');
  }
  const watts = reserveFor(speakers * v.ipWatts + v.mic * v.micWatts, v.poeReserve);
  const switches = ip ? Math.max(Math.ceil((speakers + v.mic) / (v.ports - 1)), v.poeBudget ? Math.ceil(watts / v.poeBudget) : 0) : 0;
  const speaker = ip ? 'ip-speaker' : 'speaker-100v';
  return {
    rows: [
      row('speaker', ip ? 'Loa IP / PoE' : 'Loa đường dây 100 V', speakers, categories.pa, v.zones + ' khu vực × ' + points + ' loa. Chia model theo vị trí lắp.', speaker, 'chiếc'),
      row('spares', 'Loa dự phòng bảo trì', spares, categories.pa, 'Dự phòng thay thế khi cần.', speaker, 'chiếc'),
      row('amp', 'Bộ khuếch đại đường dây 100 V', ip ? 0 : Math.ceil(v.zones / zonesPerAmp), categories.pa, 'Tải/vùng dự trù ' + amp + ' W. Bộ cấp cho ' + zonesPerAmp + ' khu độc lập cần tổng công suất ít nhất ' + (amp * zonesPerAmp) + ' W.', 'amp-100v'),
      row('control', 'Điều khiển phát theo khu vực', 1, categories.pa, 'Kiểm tra khả năng phát riêng cho ' + v.zones + ' khu vực.', ip ? 'ip-control' : 'pa-control'),
      row('mic', 'Micro thông báo', v.mic, categories.pa, 'Một micro mỗi vị trí phát. Xác nhận nguồn và giao tiếp.', ip ? 'ip-mic' : 'pa-mic', 'chiếc'),
      row('switch', 'Switch PoE cho loa IP', switches, categories.network, 'Dự trù ' + watts + ' W theo tải đầu cuối đã nhập. Đối chiếu từng cổng và mức tiêu thụ micro nếu có.', 'poe-switch', 'chiếc'),
    ],
    metrics: [metric('Điểm loa hoạt động', speakers, 'loa'), metric('Khu vực phát riêng', v.zones, 'khu'), metric('Loa dự phòng', spares, 'loa'), ip ? metric('PoE dự trù', watts, 'W') : metric('Công suất mỗi vùng', amp, 'W')],
    formulas: [
      ...(v.estimatePoints ? ['Loa mỗi khu = Làm tròn lên (Diện tích mỗi khu ÷ Diện tích dự trù cho mỗi vị trí loa).'] : []),
      'Loa lắp = Số khu vực × Loa mỗi khu. Loa dự phòng = Làm tròn lên (Loa lắp × ' + v.spares + '%).',
      ip ? 'PoE dự trù = Tổng tải loa IP và tải micro đã nhập × (1 + ' + v.poeReserve + '%). Switch tính theo cổng và ngân sách PoE.'
        : 'Công suất khuếch đại mỗi khu = Công suất đặt mỗi loa × Loa trong khu × (1 + ' + v.headroom + '%).',
    ],
    assumptions: [
      ...(v.estimatePoints ? ['Số loa theo diện tích là dự trù để lập BOQ. Chốt vị trí và số lượng sau khảo sát âm học.'] : []),
      'Cấu hình sơ bộ cho thông báo thường. Khảo sát độ phủ, mức âm, tiếng ồn và đường dây trước khi thi công.',
      'Hệ thống sơ tán (EVAC) và tích hợp báo cháy cần thiết kế riêng.',
    ],
  };
}

function intercomPlan(v) {
  const nurse = v.system === 1;
  if (!nurse && !v.doors) throw Error('Nhập ít nhất một cửa cần lắp intercom.');
  if (nurse && v.rooms > v.beds) throw Error('Số phòng cần đèn không được vượt số giường trong mẫu gọi y tá này.');
  return {
    rows: [
      row('door', 'Thiết bị gọi cửa', v.doors, categories.intercom, 'Một điểm gọi cho mỗi cửa được nhập. Kiểm tra cách mở cửa và vị trí lắp.', 'door', 'điểm'),
      row('station', nurse ? 'Trạm trực điều dưỡng' : 'Trạm trực / Màn hình tiếp nhận', v.stations, categories.intercom, 'Mỗi vị trí trực cần một thiết bị hoặc phần mềm tiếp nhận.', nurse ? 'nurse-console' : 'station', 'trạm'),
      row('bed', 'Trạm gọi đầu giường', nurse ? v.beds : 0, categories.intercom, 'Dự trù một bộ mỗi giường. Kiểm tra phụ kiện trong bộ.', 'nurse'),
      row('button', 'Nút gọi rời tại giường', nurse && v.bedButton ? v.beds : 0, categories.intercom, 'Chọn theo loại cổng và trạm gọi đầu giường.', 'nurse-button', 'chiếc'),
      row('lamp', 'Đèn báo hành lang', nurse ? v.rooms : 0, categories.intercom, 'Một đèn mỗi phòng cần báo.', 'lamp', 'chiếc'),
      row('emergency', 'Điểm gọi hỗ trợ nhà vệ sinh', nurse ? v.bathrooms : 0, categories.intercom, 'Xác nhận loại nút và giao tiếp với hệ thống gọi y tá.', 'nurse-bath', 'điểm'),
      row('lock', 'Bộ khóa và nguồn cửa', nurse ? 0 : v.locks, '', 'Chọn theo loại cửa và yêu cầu đấu nối.'),
    ],
    metrics: [metric('Điểm cửa', v.doors, 'điểm'), metric('Trạm tiếp nhận', v.stations, 'trạm'), nurse ? metric('Giường phục vụ', v.beds, 'giường') : metric('Bộ khóa cần mua', v.locks, 'bộ'), nurse ? metric('Phòng cần đèn báo', v.rooms, 'phòng') : metric('Phương án', 'Gọi cửa')],
    formulas: [nurse ? 'Một bộ gọi/giường, một đèn/phòng cần đèn và một điểm gọi/nhà vệ sinh yêu cầu.' : 'Số thiết bị gọi cửa và trạm trực theo số vị trí được nhập.'],
    assumptions: ['Xác nhận hệ thiết bị, dây, nguồn, cách báo về trạm trực và yêu cầu vận hành của cơ sở.'],
  };
}

function headsetPlan(v) {
  const total = reserveFor(v.users, v.reserve);
  const kind = ['headset','headset-usb','headset-wireless','headset-command'][v.connection];
  return {
    rows: [row('headset', 'Tai nghe cho người sử dụng', total, categories.headset, 'Đối chiếu cổng kết nối, thiết bị sử dụng và phụ kiện kèm theo.', kind, 'chiếc')],
    metrics: [metric('Người sử dụng', v.users, 'người'), metric('Dự phòng', total - v.users, 'chiếc'), metric('Tai nghe cần mua', total, 'chiếc')],
    formulas: ['Tai nghe = Số người × (1 + ' + v.reserve + '%), làm tròn lên.'],
    assumptions: ['Dự trù mỗi người một tai nghe. Xác nhận cổng, dây chuyển, pin hoặc đế sạc khi chọn model.'],
  };
}

function softwarePlan(v) {
  const kind = ['software','software-pa','software-device','software-ai'][v.application];
  return {
    rows: [row('software', 'Phạm vi triển khai phần mềm', v.sites, '', 'Tổng phạm vi ' + v.endpoints + ' người dùng hoặc thiết bị. Xác nhận gói và số license với hãng.', kind, 'cơ sở')],
    metrics: [metric('Địa điểm triển khai', v.sites, 'cơ sở'), metric('Người dùng / Thiết bị', v.endpoints, 'đầu cuối')],
    formulas: ['Số cơ sở trong BOQ bằng số cơ sở cần triển khai.'],
    assumptions: ['Ấn bản, gói SaaS hoặc cài tại chỗ, số điểm đăng ký và phương thức tính license sẽ được xác nhận theo hãng.'],
  };
}

function radioPlan(v) {
  const total = reserveFor(v.users, v.reserve);
  return {
    rows: [row('radio', 'Bộ đàm cho nhân sự', total, categories.radio, 'Một máy mỗi người dùng cùng ca, đã tính máy dự phòng.', 'radio', 'chiếc')],
    metrics: [metric('Người dùng cùng ca', v.users, 'người'), metric('Máy dự phòng', total - v.users, 'chiếc'), metric('Bộ đàm cần mua', total, 'chiếc')],
    formulas: ['Bộ đàm = Số người × (1 + ' + v.reserve + '%), làm tròn lên.'],
    assumptions: ['Xác nhận điều kiện liên lạc, pin và sạc theo khu vực sử dụng.'],
  };
}

const planners = {
  av: avPlan, uc: ucPlan, network: networkPlan, pa: paPlan, intercom: intercomPlan,
  headset: headsetPlan, software: softwarePlan, radio: radioPlan,
};

export function calculatePlan(mode, input = {}) {
  if (!Object.hasOwn(planners, mode)) throw Error('Vui lòng chọn nhóm giải pháp.');
  const schema = MODES[mode];
  const numbers = Object.fromEntries(schema.fields.map(([key, , initial]) => [key, Number(input[key] ?? initial)]));
  const values = {};
  for (const [key, label, initial, min, max, choices] of schema.fields) {
    if (!usedField(mode, key, numbers)) {
      values[key] = initial;
      continue;
    }
    const value = numbers[key];
    if (input[key] === '' || !Number.isInteger(value) || value < min || value > max ||
        (choices && !choices.some(([choice]) => choice === value))) {
      throw Error('Kiểm tra ô “' + label + '”. Nhập giá trị từ ' + min + ' đến ' + max + '.');
    }
    values[key] = value;
  }
  const plan = planners[mode](values);
  const rows = plan.rows.filter(item => item.qty > 0);
  if (rows.some(item => item.qty > 100000) || plan.metrics.some(item => typeof item.value === 'number' && item.value > 10000000)) {
    throw Error('Quy mô vượt giới hạn BOQ. Chia cấu hình theo khu vực hoặc giai đoạn.');
  }
  const inputs = schema.fields.filter(([key]) => usedField(mode, key, values)).map(([key, label, , , , choices]) =>
    ({ key, label, value: choices ? choices.find(([value]) => value === values[key])[1] : values[key] })
  );
  return { ...plan, rows, inputs, mode, title: schema.title, values, chain: schema.chain };
}
