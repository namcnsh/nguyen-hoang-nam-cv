# SPEC — Tái tạo giao diện Denzel cho portfolio Nguyễn Hoàng Nam

**Trạng thái:** đặc tả để thực thi; chưa triển khai giao diện.  
**Ngày lập:** 22-12-2026.  
**Dự án:** `/Users/seil/Desktop/REPO/my-portfolio`.  
**Trang đang chạy:** `https://www.nseilhn.online/` (`http://nseilhn.online/` chuyển hướng đến domain này).  
**Tham chiếu:** [báo cáo phân tích Denzel](./phan-tich-denzel-themeforest.md), [demo Denzel](https://gasinforest.com/html/denzel/#home).

## 1. Mục tiêu và ranh giới

### SPEC-01 — Mục tiêu

Tái tạo **cấu trúc, nhịp trình bày, màu, kiểu chữ, chuyển động và cảm giác cuộn từng màn hình** của Denzel trên portfolio hiện tại. Trang chủ có đúng chín màn hình. Ba trang phụ (`/dashboard-demo`, `/seo-growth`, `/google-ads-case-study`) cũng cuộn từng màn hình và dùng cùng hệ giao diện. Các đoạn dài được cuộn **bên trong màn hình hiện tại** trước khi chuyển màn hình.

### SPEC-02 — Tài nguyên và quyền sử dụng

- Mã mới viết bằng Next.js/React/CSS của dự án. Không chép mã HTML/CSS/JS, ảnh, video, logo, icon hoặc câu chữ từ Denzel; chủ sở hữu chưa có license template. Báo cáo và source demo chỉ là bằng chứng để đo/đối chiếu giao diện và hành vi.
- Chữ hiển thị lấy từ `utils/i18n/dictionaries.js` (bản `vi`/`en`) và dữ liệu số hiện có. Không bịa đối tác, lời chứng thực, bài blog, thành tích, số liệu hoặc phần trăm thành thạo kỹ năng.
- Ảnh nội dung **được chọn để dùng trong giao diện mới** từ những asset đang xuất hiện trên site hiện tại: `/profile-nam.png` và năm file `/ads-capture/*.png`. Site hiện còn dùng `/logoseilybvn.png` ở header và `/hero.svg` để trang trí; giao diện mới thay header bằng wordmark chữ và thay trang trí hero bằng CSS. Giữ các file asset cũ trong repo, không xóa. Các file `public/image/*` chưa được UI hiện tại tham chiếu nên không đưa vào giao diện mới như thể là minh chứng dự án.
- Được tạo nền gradient, lớp phủ màu, đường nét và hình học bằng CSS. Không tải ảnh mới, không tạo ảnh AI, không dùng ảnh Denzel.

### SPEC-03 — Những chức năng phải giữ

Giữ locale VI/EN qua cookie `portfolio-locale`; metadata riêng cho từng route; Google Tag Manager khi có biến môi trường; bốn route công khai; các KPI, biểu đồ và bộ chọn tương tác; liên kết nội bộ/ngoài; thư viện năm ảnh quảng cáo; form và endpoint `/api/contact` gửi email/Telegram. Không đổi số liệu hay nội dung case study trong quá trình đổi giao diện.

## 2. Nguồn dữ liệu và ánh xạ chín màn hình trang chủ

Nguồn chữ chính là `utils/i18n/dictionaries.js`, **không** lấy từ `utils/data/projects-data.js`: hai danh sách dự án hiện khác nhau, còn homepage và các trang phụ đang dùng dictionary. Giữ các ID anchor hiện có để liên kết cũ hoạt động. Khi rút ngắn phần hiển thị để vừa màn hình, chỉ được lấy nguyên câu/đoạn có sẵn; đặt đầy đủ phần còn lại trong vùng cuộn nội bộ hoặc trang chi tiết.

| # / ID | Tông nền và bố cục | Nội dung bắt buộc | Tương tác / ràng buộc |
|---|---|---|---|
| 1 `home` | Tối; chân dung lớn phủ chiều cao, ánh cyan/tím bằng CSS; tên chữ trắng lớn, phần nhấn lime. Header trên cùng, social/copyright dưới cùng. | `personal.name`, `personal.designation`, CTA từ `home.hero`, email/phone và `/profile-nam.png`. | CTA `#contact` và `#featured-case-studies`; ảnh dùng `object-fit: cover`, căn sao cho mặt không bị cắt trên desktop/mobile. Không lấy chữ “Denzel”. |
| 2 `about` | Sáng, nhiều khoảng trắng; khối chữ cạnh chân dung, tương ứng About của Denzel. | `personal.description`, `home.aboutEyebrow`, đủ năm `home.aboutHighlights`. | Mô tả dài cuộn trong màn hình; không dùng video/popup vì portfolio hiện không có video. |
| 3 `experience` | Tối; khối kinh nghiệm lớn, nhịp carousel của Denzel. | Đủ năm mục `experiences`, kể cả `title`, `company`, `duration`, mọi `details`. | Nút trước/sau và chỉ báo mục; 1 mục mỗi lần; chi tiết dài cuộn nội bộ. Không tạo logo công ty nếu không có asset. |
| 4 `skills` | Sáng; tiêu đề lớn, danh sách có đường nét lime và bố cục thoáng. | Toàn bộ mảng `skills` theo locale, không bỏ kỹ năng. | Không dùng progress bar có giá trị số vì không có dữ liệu đánh giá. |
| 5 `projects` | Tối; lưới bốn dự án; hover/focus đổi nền CSS của vùng sau lưới. | Đủ bốn `projects`: tên, mô tả, role, tools; CTA chỉ khi có URL thật. | ID 1 mở demo ngoài; ID 2 mở `/dashboard-demo` như logic hiện có; ID 3 mở `/seo-growth`; ID 4 mở `/google-ads-case-study`. Liên kết ngoài mở tab mới với `rel="noopener noreferrer"`. Không gán ảnh quảng cáo không đúng ngữ cảnh cho dự án. |
| 6 `ads-screenshots` | Sáng; dùng nhịp lưới của vị trí Partners nhưng trình bày bằng chứng quảng cáo thật, không ghi “đối tác”. | `home.adsScreenshotsIntro`, đủ năm ảnh và nhãn trong `home.adsScreenshotsLabels`. | Bấm/mở bằng bàn phím để phóng ảnh; đóng bằng nút, Escape hoặc nền phủ; trả focus về nút đã mở. |
| 7 `education` | Tối; typographic composition ở vị trí Testimonials, không ghi “lời chứng thực”. | Mục `educations` gồm title, institution, duration. | Một mục duy nhất; không tạo carousel một mục giả. |
| 8 `featured-case-studies` | Sáng; thẻ bài theo nhịp News/Journal của Denzel. | Bốn case study từ `projects`, mỗi thẻ có mô tả/role và CTA tương ứng. | Giữ liên kết tới ba trang phụ và demo ngoài; nội dung này được trình bày lại từ dữ liệu đã có, không thêm bài blog. |
| 9 `contact` | Tối; thông tin một bên, form một bên, tiêu đề lớn. | `personal.email/phone/address`, social URL có giá trị, toàn bộ `contact` labels/messages. | Form Name/Email/Message, validation và trạng thái gửi hiện có; gọi đường dẫn tương đối `/api/contact` để chạy trên localhost/preview/production. |

Thứ tự menu và progress bar khớp bảng trên. Menu có VI/EN thay cho các ngôn ngữ giả của Denzel. Không hiển thị social URL rỗng. Copyright lấy từ `dictionary.footer`.

## 3. Ánh xạ các trang phụ sang màn hình

Mỗi slide dưới đây có `id` riêng trong hash của **chính route đó**. Tên mục lấy từ dictionary hiện có; nếu cần nhãn ngắn trong progress nav, dùng tiêu đề mục đã có, không sáng tác copy tiếp thị mới. Các slide cao một viewport; nội dung thừa cuộn bên trong. Mọi biểu đồ/bảng còn đủ chú thích, đơn vị, dữ liệu và lựa chọn tương tác.

### SPEC-04 — `/dashboard-demo`: 5 slide

1. `overview`: title, description, subtitle, snapshot và toàn bộ `dashboard.summary`.
2. `trend`: biểu đồ `performanceSeries`, `metricOptions`, lựa chọn kênh, nhãn và giá trị cuối kỳ.
3. `budget`: budget mix, biểu đồ tròn và phần giải thích hiện có.
4. `comparison`: bộ chọn metric/kênh và các thẻ so sánh; giữ công thức định dạng số.
5. `actions`: `insights` và `nextActions` cùng lời dẫn hiện có.

### SPEC-05 — `/seo-growth`: 6 slide

1. `overview`: header, snapshot và toàn bộ KPI trước/sau.
2. `trend`: biểu đồ xu hướng, bộ chọn metric và các giá trị theo kỳ.
3. `strategy`: toàn bộ `strategies`.
4. `health`: toàn bộ `technicalHealth`.
5. `keywords`: toàn bộ `keywordMovement`.
6. `content`: `contentWins` và toàn bộ `takeaways`.

### SPEC-06 — `/google-ads-case-study`: 5 slide

1. `overview`: eyebrow, title, intro, period và hero chart theo quý.
2. `kpis`: bốn KPI, đơn vị và chú thích dòng tổng.
3. `execution`: context, role và toàn bộ danh sách phạm vi triển khai.
4. `timeline`: bảng/quy mô theo quý, số tiền, chuyển đổi và ghi chú quý chưa đủ kỳ.
5. `sources`: nguồn số liệu, kết luận và CTA `/#contact`.

`app/not-found.jsx` hiển thị một màn hình cùng style. API routes không nằm trong bộ cuộn. Liên kết trở về từ trang phụ tiếp tục dẫn về `/`; liên kết liên hệ tiếp tục dẫn `/#contact`.

## 4. Hệ giao diện

### SPEC-07 — Typography, màu và hình ảnh

- Font từ demo đã xác nhận: heading/wordmark `Karla` 700; body `Lato` 400/700. Tải bằng `next/font/google`, có fallback sans-serif và kiểm tra đủ dấu tiếng Việt. Bỏ `Inter` đang gắn vào body. Body gốc Denzel `1rem`, line-height `1.625`; h1 desktop `5.725rem`, h2 `2.7rem`, h3 `1.925rem`. Dùng `clamp()` trên viewport nhỏ để không cắt chữ.
- Token màu bắt buộc: accent `#D4F21B`, black `#000`, white `#fff`, body gray `#767676`, dark gray `#343434`, slide-menu `#1b001d`. Màn hình sáng dùng chữ tối; màn hình tối dùng chữ trắng. Biểu đồ nhiều series vẫn phải có ký hiệu/nhãn để phân biệt khi màu series được điều chỉnh theo palette.
- Header cao xấp xỉ `4.7rem`, padding ngang `1.5rem` và `3rem` từ 992px như stylesheet tham chiếu. Progress nav sát phải `1.5rem`, từ 992px là `3rem`. Panel menu rộng toàn màn hình dưới 576px; từ 576px rộng `50%`, tối đa `32rem`.
- Nền hero dùng duy nhất chân dung đang có: crop và phủ gradient cyan/tím/đen. Những slide khác dùng nền CSS sáng/tối; chỉ dùng ảnh quảng cáo trong thư viện minh chứng. Không hiển thị ảnh stock chưa được UI hiện tại dùng.
- Phần tử trang phụ chuyển sang cùng hệ Karla/Lato, lime, nền sáng/tối, border mảnh và khoảng trắng rộng; bỏ hiệu ứng glass/gradient xanh tím/card bo tròn lớn hiện có. Biểu đồ vẫn là biểu đồ, không biến dữ liệu thành ảnh tĩnh.

### SPEC-08 — Chuyển động

Các giá trị dưới đây là **mục tiêu triển khai lấy từ source demo**, không phải phép đo mọi frame của browser Denzel: chuyển section `280ms`, intro opacity/translate `700ms`, menu trượt `600ms`, hover background Projects opacity `500ms`, nền Projects scale tối đa `1.05` trong `5s`. Carousel Experience dùng chuyển đổi khoảng `1000ms`. Không cần loader trang giả nếu làm chậm nội dung hoặc che lỗi tải.

Khi `prefers-reduced-motion: reduce`, bỏ chuyển động và dùng đổi slide tức thì. Nút/điều khiển vẫn dùng được. Không thêm GSAP vì source được kiểm tra không dùng GSAP và React/CSS đủ cho hành vi này.

## 5. Hợp đồng module cuộn toàn màn hình

### SPEC-09 — Interface

Tạo một module React client dùng lại ở cả bốn route. Interface đề xuất và phải giữ nhất quán:

```js
<FullPageShell
  sections={[{ id, label, tone: "light" | "dark", content }]}
/>
```

`id` duy nhất trong một route và là hash URL; `label` là chữ từ dictionary; `tone` quyết định màu header/progress/nav; `content` là JSX slide, bao gồm heading có thể được focus. Root layout chỉ giữ provider/font/metadata/toast/GTM; shell sở hữu header, menu, tiến độ, social và copyright. Không dựng shell riêng khác logic cho trang phụ.

### SPEC-10 — Điều hướng và vùng cuộn nội bộ

- Slide cao `100dvh` với fallback `100vh`. Nội dung bên trong có `overflow-y: auto`; vùng hiển thị chừa chỗ cho header và điều khiển đáy. Không có cuộn ngang ở các viewport nghiệm thu.
- Wheel/vuốt xuống: nếu nội dung slide còn cuộn được thì cuộn nội dung; tại đáy mới chuyển sang slide sau. Hướng lên tương tự tại đỉnh. Không đổi nhiều slide trong một cử chỉ; khóa điều hướng trong lúc chuyển.
- `ArrowDown`/`PageDown` và `ArrowUp`/`PageUp` chuyển một slide; `Home`/`End` tới đầu/cuối. Bỏ qua hotkey khi focus nằm trong input, textarea, select, vùng editable, dialog hoặc điều khiển biểu đồ đang dùng phím.
- Menu, progress nav, CTA anchor chuyển đúng slide và cập nhật hash. Tải trực tiếp `/#contact` hoặc `/seo-growth#keywords` phải mở đúng slide; Back/Forward khôi phục slide. Hash không hợp lệ về slide đầu, không crash. Không dùng `location.hash = ...` khiến browser tự cuộn ngoài controller.
- Click menu đóng panel; Escape hoặc click lớp phủ đóng panel và trả focus về nút mở. Khi gallery mở, khóa điều hướng slide; Escape đóng gallery và trả focus.
- Chuyển slide bằng click/menu cập nhật focus tới heading của slide mới; wheel/touch không làm mất focus đang ở trong control. `aria-current`/`aria-label` cho thanh tiến độ và `aria-expanded` cho menu.

## 6. Chất lượng và nghiệm thu

### SPEC-11 — Tương thích

Nghiệm thu ở 390×844, 768×1024, 1440×900 và 1920×1080; kiểm tra thêm viewport thấp 390×667 cho nội dung dài. Mobile không được cắt chữ hero hoặc che nút, form, chart. Trên viewport thấp, nội dung cuộn **trong** slide; thanh menu/progress không đè lên control chính. Khi người dùng bật reduced motion, mọi chức năng vẫn hoạt động.

### SPEC-12 — Nội dung và chức năng

- Mỗi locale có đủ chín slide trang chủ; nội dung từ dictionary được đối chiếu bằng ID, không dùng chữ/ảnh Denzel. Đủ năm kinh nghiệm, toàn bộ kỹ năng, bốn dự án, năm ảnh quảng cáo, một mục học vấn, bốn case study và thông tin liên hệ.
- Bốn route trả trang thành công; link demo ngoài, link ba trang phụ và `/#contact` đúng đích. URL cũ `/#featured-case-studies`, `/#ads-screenshots`, `/#education`, `/#projects` vẫn tới đúng slide.
- Các bộ chọn biểu đồ còn thay đổi dữ liệu/nhãn; không mất số liệu, đơn vị hay nguồn. Gallery mở/đóng bằng pointer và keyboard. Form xác thực trường bắt buộc/email, hiển thị trạng thái đang gửi/thành công/lỗi. Kiểm tra submit bằng mock endpoint; không gửi thử thật tới email/Telegram.
- Metadata theo locale, canonical hiện có của Google Ads case study và GTM không bị loại bỏ. Không có lỗi console nghiêm trọng, ảnh hỏng hoặc request tới asset Denzel.

### SPEC-13 — Bằng chứng hoàn thành

`npm run lint` và `npm run build` đạt. Chụp và đối chiếu desktop/mobile của chín slide trang chủ cùng các slide trang phụ; ghi khác biệt bắt buộc do ảnh/nội dung riêng. Báo cáo nghiệm thu phải ghi từng SPEC-ID đạt/chưa đạt và các giới hạn còn lại. Bản preview được duyệt trước khi đưa lên production.
