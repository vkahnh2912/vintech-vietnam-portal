<div align="center">

# Vintech Vietnam Portal

**Hệ sinh thái giải pháp AV, UC & Mạng doanh nghiệp — Bản lưu trữ web tĩnh chạy offline 100%**

[![HTML5](https://img.shields.io/badge/HTML5-1%2C541_trang-E34F26?style=flat-square&logo=html5&logoColor=white)](#thống-kê-mã-nguồn--tài-nguyên)
[![Catalog](https://img.shields.io/badge/Catalog-1%2C426_sản_phẩm-0A66C2?style=flat-square)](#danh-mục-sản-phẩm--thương-hiệu)
[![Brands](https://img.shields.io/badge/Thương_hiệu-26_hãng-111827?style=flat-square)](#danh-mục-sản-phẩm--thương-hiệu)
[![Assets](https://img.shields.io/badge/Assets-3%2C379_tệp-16A34A?style=flat-square)](#thống-kê-mã-nguồn--tài-nguyên)
[![Node.js](https://img.shields.io/badge/Node.js-Zero_Dependencies-339933?style=flat-square&logo=node.js&logoColor=white)](#cách-chạy-trên-máy-offline-100)

</div>

---

## Giới thiệu

**Vintech Vietnam Portal** là bản sao lưu đầy đủ mã nguồn frontend (`HTML / CSS / JS / MJS / JSON / Assets`) của website **Vintech Việt Nam**, đi kèm máy chủ cục bộ `server.mjs` viết bằng Node.js thuần (không cần cài `npm install`) giúp duyệt toàn bộ **1.541 trang web**, tra cứu **1.426 sản phẩm**, tính cấu hình **BOQ** và xuất **Excel** hoàn toàn offline.

- **Nguồn sao lưu:** `https://vintech-vietnam.socialpanel16.chatgpt.site/`
- **Ngày sao lưu:** `05/12/2026`
- **Tổng dung lượng:** `~249 MB` (`4.957` tệp, tệp lớn nhất `2.41 MB`)

---

## Tính năng nổi bật

- **Điều hướng & tìm kiếm thông minh:** Mega Menu đa cấp (`product-menu.json`), tìm kiếm nhanh trên toàn bộ `1.538` mục chỉ mục trong `api/catalog.json`.
- **Lọc & so sánh thiết bị:** Bộ lọc danh mục đa tiêu chí, trang so sánh thông số sản phẩm (`/so-sanh/`) và công cụ tra cứu sản phẩm ngừng kinh doanh (EOL).
- **Smart System Designer & BOQ Excel:** Tính toán cấu hình hệ thống phòng họp/âm thanh/UC sơ bộ (`/smart-system-designer/`, `/cau-hinh/`), phân bổ thiết bị và xuất file Excel trực tiếp phía trình duyệt qua `vendor/exceljs.min.js`.
- **Hỗ trợ đa ngôn ngữ (i18n):** Bộ chuyển đổi ngôn ngữ tích hợp với `325` khóa dịch trong `translations.json`.
- **Trang giải pháp, dự án & quản trị tĩnh:** Bao gồm đầy đủ trang thương hiệu, giải pháp theo ngành, case study dự án, tin tức, tài liệu kỹ thuật, chính sách bán hàng/bảo hành và giao diện quản trị mẫu (`/quan-tri/`).
- **Phát video mượt offline:** `server.mjs` hỗ trợ HTTP Range streaming (`206 Partial Content`) cho tệp video `.mp4`/`.webm` và giả lập endpoint `POST /api/submissions`.

---

## Danh mục sản phẩm & thương hiệu

### 7 nhóm danh mục chính
1. Tổng đài & Điện thoại IP
2. Hội nghị & AV
3. Mạng & Wi-Fi
4. Âm thanh thông báo
5. Tai nghe doanh nghiệp
6. Tòa nhà thông minh
7. Bộ đàm & Thiết bị khác

### 7 giải pháp chuyên sâu (`/giai-phap/`)
`am-thanh-ip` · `hoi-nghi-av` · `intercom-y-te` · `mang-wifi` · `nganh` · `tai-nghe` · `uc-voip`

### 26 thương hiệu (`/thuong-hieu/`)
`Alta Labs` · `AVer` · `Cisco` · `ClearlyIP` · `EPOS | Sennheiser` · `Excelltel` · `Fanvil` · `Fonestar` · `FTD` · `GoIP` · `Jabra` · `Kirisun` · `Logitech` · `Matrix` · `Neat` · `Neron` · `OpenVox` · `Poly` · `Snom` · `Todaair` · `Tonmind` · `VT` · `VTech` · `Yealink` · `Yeastar` · `YuanTong`

---

## Thống kê mã nguồn & tài nguyên

| Nhóm tệp | Số lượng | Chi tiết |
| :--- | :---: | :--- |
| **Trang HTML** | `1.541` | Trang chủ `index.html`, `1.428` thư mục sản phẩm + `index.html` trong `/san-pham/`, `27` trang `/thuong-hieu/`, `19` trang `/tin-tuc/`, `14` trang `/giai-phap/`, `8` trang `/du-an/`, cùng toàn bộ chuyên mục, tài liệu, kiến thức, BOQ, chính sách và `/quan-tri/` |
| **CSS** | `6` | `site.css`, `consultant.css`, `guides.css`, `project-case.css`, `vseries.css`, `cms.css` |
| **JS / MJS** | `24` | `server.mjs`, `site.js`, `home-refine.mjs`, `i18n.mjs`, `consultant.js`, `catalog-filter.mjs`, `category-context.mjs`, `category-intro.mjs`, `brand-profile.mjs`, `mega-menu.mjs`, `smart-search.mjs`, `system-designer.mjs`, `planner-context.mjs`, `planner-models.mjs`, `planner-sizing.mjs`, `boq-allocations.mjs`, `boq-excel.mjs`, `eol-search.mjs`, `news-pagination.mjs`, `guides.js`, `editorial.js`, `vseries-gallery.js`, `cms.js`, `vendor/exceljs.min.js` |
| **Dữ liệu & SEO** | `5` | `api/catalog.json` (`2.03 MB` — `1.426` sản phẩm, `7` danh mục, `1.538` mục tìm kiếm), `translations.json` (`325` mục), `product-menu.json`, `sitemap.xml`, `robots.txt` |
| **Tài nguyên `assets/`** | `3.379` | `2.863` `.webp`, `318` `.jpg`, `161` `.png`, `26` `.avif`, `7` `.gif`, `3` `.svg`, `1` video `.mp4` (`2.41 MB`) |

---

## Cấu trúc thư mục chính

```text
vintech-vietnam-portal/
├── index.html                    # Trang chủ
├── server.mjs                    # Local HTTP server (Node.js thuần, hỗ trợ Range video)
├── start-local.bat               # Khởi chạy nhanh 1-click trên Windows
├── api/
│   └── catalog.json              # Cơ sở dữ liệu sản phẩm & chỉ mục tìm kiếm offline
├── vendor/
│   └── exceljs.min.js            # Thư viện xuất bảng tính Excel phía client
├── assets/                       # 3.379 tệp hình ảnh, icon và video
├── san-pham/                     # 1.428 thư mục chi tiết sản phẩm
├── danh-muc/ & danh-muc-san-pham/# Trang phân loại danh mục
├── thuong-hieu/                  # 26 hãng công nghệ
├── giai-phap/                    # 7 nhóm giải pháp chuyên ngành
├── du-an/                        # Case study dự án tiêu biểu
├── tin-tuc/ & kien-thuc/         # Bài viết, hướng dẫn & tin tức
├── smart-system-designer/        # Công cụ thiết kế hệ thống sơ bộ
├── cau-hinh/ & bao-gia/          # Tính cấu hình, BOQ & yêu cầu báo giá
├── so-sanh/                      # So sánh sản phẩm
├── quan-tri/                     # Giao diện quản trị mẫu (tĩnh)
├── chinh-sach-*/                 # Các trang chính sách & điều khoản
├── translations.json             # Dữ liệu đa ngôn ngữ
├── product-menu.json             # Cấu trúc Mega Menu sản phẩm
├── sitemap.xml & robots.txt      # Dữ liệu SEO
└── *.css / *.js / *.mjs          # Các module giao diện & nghiệp vụ frontend
```

---

## Cách chạy trên máy (Offline 100%)

### Yêu cầu
- Đã cài **Node.js** (khuyến nghị bản `18+`, không cần `npm install`).

### Cách 1: Khởi chạy nhanh trên Windows (1-click)
Nháy đúp vào file **`start-local.bat`** — script sẽ tự mở trình duyệt tại `http://localhost:4173/` và khởi động server.

### Cách 2: Chạy bằng Terminal
```bash
git clone https://github.com/vkahnh2912/vintech-vietnam-portal.git
cd vintech-vietnam-portal
node server.mjs
```
Sau đó truy cập `http://localhost:4173/`.

Để đổi cổng mặc định:
```bash
# PowerShell
$env:PORT=8080; node server.mjs

# Bash / macOS / Linux
PORT=8080 node server.mjs
```

---

## Lưu ý

- Mọi thao tác gửi biểu mẫu (`POST /api/submissions`) được xử lý giả lập ở chế độ local và trả về mã `LOCAL-BACKUP`, không gửi dữ liệu ra máy chủ bên ngoài.
- Đây là bản lưu trữ frontend tĩnh phục vụ tra cứu, tham khảo giao diện và chạy thử offline. Bản quyền nội dung, hình ảnh và nhãn hiệu thuộc về các đơn vị sở hữu tương ứng.
