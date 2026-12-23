# vubaochau-coder.github.io

Trang của nhà phát triển **ChauVB** (`chauvb.dev`), chạy tĩnh hoàn toàn trên GitHub Pages tại https://vubaochau-coder.github.io/ (nhánh `main`, thư mục gốc).

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang chủ tiếng Việt (`/`) |
| `en/index.html` | Trang chủ tiếng Anh (`/en/`) |
| `nonogram/privacy/index.html` | Chính sách quyền riêng tư Pixel Nonogram — tiếng Việt (`/nonogram/privacy/`, **URL đã khai báo trên Play Console & AdMob, không đổi**) |
| `en/nonogram/privacy/index.html` | Chính sách quyền riêng tư Pixel Nonogram — tiếng Anh (`/en/nonogram/privacy/`) |
| `akari/privacy/index.html` | Chính sách quyền riêng tư Pixel Akari — tiếng Việt (`/akari/privacy/`, URL khai báo trên AdMob & Play Console) |
| `en/akari/privacy/index.html` | Chính sách quyền riêng tư Pixel Akari — tiếng Anh (`/en/akari/privacy/`) |
| `tents/privacy/index.html` | Chính sách quyền riêng tư Pixel Tents — tiếng Việt (`/tents/privacy/`, URL khai báo trên Play Console & AdMob) |
| `en/tents/privacy/index.html` | Chính sách quyền riêng tư Pixel Tents — tiếng Anh (`/en/tents/privacy/`) |
| `busloop/privacy/index.html` | Chính sách quyền riêng tư Pixel Bus Loop — tiếng Việt (`/busloop/privacy/`, URL cũ của tên Pixel Bus Loop, `com.chauvb.busloop`; giữ lại để link cũ không hỏng) |
| `en/busloop/privacy/index.html` | Chính sách quyền riêng tư Pixel Bus Loop — tiếng Anh (`/en/busloop/privacy/`). Tạm dùng logo ChauVB làm icon tới khi có `images/pixel-bus-loop.png` |
| `rumbus/privacy/index.html` | Chính sách quyền riêng tư Rumbus — tiếng Việt (`/rumbus/privacy/`, URL khai báo trên Play Console & AdMob). Thay cho `busloop/` sau khi game đổi tên và mã gói thành `com.chauvb.rumbus` |
| `en/rumbus/privacy/index.html` | Chính sách quyền riêng tư Rumbus — tiếng Anh (`/en/rumbus/privacy/`) |
| `404.html` | Trang 404 tuỳ chỉnh (song ngữ, có lưới pixel 404) |
| `app-ads.txt` | Khai báo người bán quảng cáo AdMob (**giữ nguyên ở gốc tên miền, không sửa**) |
| `.nojekyll` | Tắt xử lý Jekyll của GitHub Pages (**giữ nguyên**) |
| `assets/site.css`, `assets/site.js` | CSS & JS dùng chung cho toàn site (mặc định giao diện Tối, có nút chuyển Sáng) |
| `assets/seasons.css`, `assets/seasons.js`, `assets/seasons-art.js` | Hiệu ứng pixel theo mùa cho trang chủ (xem mục bên dưới) |
| `assets/fonts/` | Font `Inter` & `JetBrains Mono` tự lưu (đủ dấu tiếng Việt, không gọi CDN bên thứ ba) |
| `images/` | Logo `chauvb-logo.svg`, ảnh Open Graph `og-image.png`, và icon các app |
| `templates/` | Mẫu `privacy-vi.html` & `privacy-en.html` cho các app mới |

## Thêm app mới (3 bước)

1. **Thêm icon:** Đặt file icon vuông vào `images/<app>.png` (khuyến nghị PNG/WebP đã nén, cỡ 144×144 đến 512×512).
2. **Thêm thẻ app trên trang chủ:**
   - Mở `index.html` (tiếng Việt) và `en/index.html` (tiếng Anh).
   - Sao chép một khối `<article class="app-card" style="--app-accent: #5B48DA;">...</article>` trong `.apps-grid`.
   - Đổi `--app-accent` (màu nhấn riêng của app), đường dẫn `src="/images/<app>.png"`, tên app, mô tả, thẻ nổi bật, link Google Play và link chính sách.
   - Mỗi app hiển thị dạng thẻ ngang 1 cột gọn gàng trên desktop và tự động xếp dọc trên mobile.
3. **Tạo trang chính sách quyền riêng tư:**
   - Sao chép `templates/privacy-vi.html` → `<app>/privacy/index.html`
   - Sao chép `templates/privacy-en.html` → `en/<app>/privacy/index.html`
   - Thay thế các placeholder `{{APP_NAME}}`, `{{APP_SLUG}}`, `{{APP_ID}}`, ngày hiệu lực và nội dung các mục.
   - Trên Play Console, điền URL chính sách là `https://vubaochau-coder.github.io/<app>/privacy/` và ô **Trang web** là `https://vubaochau-coder.github.io`.

## Hướng dẫn phong cách ngắn

| Token | Giao diện Tối (mặc định) | Giao diện Sáng | Ghi chú |
|---|---|---|---|
| `--bg` | `#0D1117` | `#F8FAFC` | Nền trang |
| `--surface` | `#151B23` | `#FFFFFF` | Nền thẻ / khung |
| `--border` | `#26303D` | `#E2E8F0` | Viền mảnh 1px |
| `--fg` | `#E6EDF3` | `#0F172A` | Chữ chính |
| `--muted` | `#8B949E` | `#475569` | Chữ phụ |
| `--accent` | `#3FB978` | `#15803D` | Liên kết & nhấn (đạt WCAG AA) |
| `--px-on` | `#2E8F5B` | `#2D7A52` | Ô pixel 404 dịu mắt |

- **Font:** `Inter` (nội dung & tiêu đề), `JetBrains Mono` (nhãn kỹ thuật, `chauvb.dev`, `<code>`).
- **Tài nguyên:** Tự lưu 100%, không Google Fonts/CDN, không analytics/cookie bên thứ ba.

## Hiệu ứng theo mùa (Pixel Seasons)

Trang chủ (`/` và `/en/`) tự đổi trang trí pixel art theo tháng: Xuân (tháng 3–5), Hạ (6–8), Thu (9–11), Đông (12–2).

- **Gồm:** dải cảnh pixel ở đầu trang, phụ kiện trên logo, icon cạnh tiêu đề mục, trang trí trên mép thẻ (tuyết đọng, lá, cánh hoa, sao biển), dải mặt đất ở footer và hạt pixel rơi nhẹ.
- **Vẽ bằng code** (`assets/seasons-art.js`), không dùng file ảnh, không gọi mạng. Màu thương hiệu giữ nguyên, mỗi mùa chỉ thêm một màu nhấn nhỏ (`--season`).
- **Nút trên header:** bật/tắt hiệu ứng (Tự động ↔ Tắt), lưu ở `localStorage` khoá `chauvb-season`.
- **Xem thử một mùa:** thêm `?season=spring|summer|autumn|winter` vào URL (không lưu lại).
- Tự tắt hạt rơi khi bật giảm chuyển động (`prefers-reduced-motion`) và tạm dừng khi ẩn tab. Không có JavaScript thì trang giữ giao diện gốc.
- **Không áp dụng** cho các trang chính sách quyền riêng tư và trang 404.
