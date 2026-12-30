# PLAN — Hướng dẫn thực thi SPEC Denzel Portfolio

**Trạng thái:** kế hoạch bàn giao; chưa triển khai mã ứng dụng.  
**Người thực thi dự kiến:** GPT-6-Luna.  
**Nguồn bắt buộc đọc trước:** [SPEC-denzel-portfolio.md](./SPEC-denzel-portfolio.md) và [phan-tich-denzel-themeforest.md](./phan-tich-denzel-themeforest.md).  
**Thư mục làm việc:** `/Users/seil/Desktop/REPO/my-portfolio`.

## 0. Quy tắc thực thi

1. Làm theo thứ tự các bước bên dưới. Mỗi bước có **việc làm → cách làm → tiêu chí qua cổng**. Không báo xong khi chưa qua cổng.
2. Không copy template Denzel vào repo. Không dùng ảnh, icon, chữ hoặc mã nguồn của demo làm tài nguyên production. Demo và báo cáo chỉ dùng để đo/so sánh. Không tự thêm đối tác, testimonial, bài blog, tỷ lệ kỹ năng hoặc số liệu.
3. Chữ lấy từ `utils/i18n/dictionaries.js` cho cả VI/EN. Dữ liệu từ route hiện có không được sửa giá trị. Các file `utils/data/*` chỉ dùng khi route hiện có dùng chúng; đừng chọn `utils/data/projects-data.js` làm nguồn homepage vì nó không khớp bốn `dictionary.projects` đang render.
4. Chỉ thay giao diện sau khi đã kiểm kê hành vi hiện có. Giữ `/#contact`, các anchor trang chủ cũ, ba trang phụ, API contact, metadata/canonical và GTM. Không deploy production trong lúc làm. Bản preview là cổng kiểm duyệt cuối.
5. Các skill được nêu ở từng bước là đường dẫn quy trình, không phải lời mời cài thư viện UI/animation của skill. Nếu skill đưa ví dụ shadcn/GSAP không phù hợp, dùng React/CSS đang có và yêu cầu SPEC làm ưu tiên.

## 1. Kiểm kê và chốt bằng chứng — `rea:reverse-engineer-anything`, `orca-cli`

### Việc làm

- Chạy `git status --short`, ghi lại trạng thái trước khi sửa. File báo cáo Denzel đang ở root là tài liệu của người dùng; không xóa/ghi đè.
- Đọc `package.json`, `app/layout.js`, `app/page.js`, `app/css/globals.scss`, `app/components/navbar.jsx`, `app/components/footer.jsx`, `app/components/i18n-provider.jsx`, `utils/i18n/dictionaries.js`, `app/api/contact/route.js` và bốn trang UI. Xác nhận phần nào là Server Component/Client Component trước khi di chuyển JSX.
- Đọc báo cáo Denzel. Trong Orca, dùng tab demo `https://gasinforest.com/html/denzel/#home` nếu còn mở. Chụp đủ chín màn hình ở 1440×900 và 390×844; kiểm tra menu mở/đóng, màu header theo nền, progress nav, hover Projects và Experience carousel. Nếu tab không còn, mở đúng URL demo trong tab phụ. Không tải ảnh chụp Denzel vào `public/` hoặc commit chúng.
- Ghi bảng đối chiếu: nguồn trong report/source → token hoặc hành vi cần dựng. Phân biệt giá trị source (ví dụ `scrollingSpeed: 280`) với cảm giác quan sát được; không suy ra thời lượng thật từ hai khai báo CSS/JS khác nhau.
- Xác nhận những asset hiện đang được UI dùng bằng `rg -n 'profile-nam|ads-capture|logoseilybvn|hero.svg|/image/' app utils`; kiểm tra năm screenshot và portrait. Xác nhận `/dashboard-demo`, `/seo-growth`, `/google-ads-case-study` và URL production hiện hoạt động.

### Qua cổng khi

Có danh sách slide, chữ, ảnh và tương tác hiện tại khớp SPEC-02 đến SPEC-06; mọi điểm còn chưa quan sát được được ghi rõ là **chưa xác nhận**, không được biến thành khẳng định về Denzel. Không có file ứng dụng bị đổi ở bước này.

## 2. Chuẩn bị nhánh và baseline — `codebase-design`, `orca-cli`

### Việc làm

- Tạo nhánh làm việc riêng từ commit hiện tại; không commit nhầm file/tài nguyên ngoài phạm vi. Ghi commit gốc để so sánh và rollback.
- Dùng `npm` vì môi trường hiện có `npm` và `package-lock.json`; chạy `npm ci`, rồi `npm run lint` và `npm run build` **trước** khi sửa. Nếu baseline lỗi, ghi lỗi và bằng chứng; không coi lỗi cũ là lỗi do thay giao diện. Không xóa lockfile hoặc đổi package manager giữa chừng.
- Chạy bản hiện tại bằng `npm run dev`; dùng Orca chụp cả bốn route ở desktop/mobile. Kiểm tra nhanh menu VI/EN, biểu đồ, gallery, route link và form validation nhưng **không submit form thật** vì API có thể gửi email/Telegram.
- Lập checklist SPEC-11 đến SPEC-13 để dùng lại sau khi sửa.

### Qua cổng khi

Có baseline về build/lint, danh sách route và hành vi trước thay đổi, cùng ảnh chụp trước sửa. Nếu thiếu biến môi trường cho form thì ghi rõ; không cần xin secret để dựng giao diện.

## 3. Dựng token và shell chung — `design-system`, `ui-styling`, `codebase-design`

### Việc làm

1. Trong `app/layout.js`, giữ nguyên đọc locale cookie, `generateMetadata`, `I18nProvider`, `ToastContainer` và GTM. Bỏ `Inter`, wrapper `main` max-width, Navbar/Footer cũ khỏi vị trí bao mọi route. Dùng `Karla` và `Lato` từ `next/font/google` làm CSS variables; kiểm tra chữ có dấu tiếng Việt trên browser. Không chuyển cả layout sang client.
2. Trong `app/css/globals.scss`, tạo token rõ tên cho accent `#D4F21B`, black, white, body gray `#767676`, dark gray `#343434`, menu `#1b001d`, font heading/body, header height và khoảng cách. Bỏ background gradient xanh tím cũ khỏi body. Giữ quy tắc reduced motion; chỉnh cho toàn bộ motion mới tuân thủ.
3. Tạo `app/components/full-page-shell.jsx` (Client Component) và stylesheet riêng. Interface dùng đúng một mảng `sections` gồm `{ id, label, tone, content }`. Shell render header cố định, wordmark `dictionary.personal.name`, phone/email, nút hamburger, panel menu, locale VI/EN, social từ URL không rỗng, copyright và progress nav. Dùng dữ liệu từ `useI18n()`, không hardcode tên/email/phone.
4. Header/menu lấy nhịp kích thước từ báo cáo Denzel: header khoảng `4.7rem`; padding ngang `1.5rem` rồi `3rem` từ 992px; progress nav cách phải `1.5rem` rồi `3rem`; menu panel `100%` dưới 576px, `50%` và tối đa `32rem` từ 576px. Tone sáng/tối đổi màu chữ, logo chữ và điều khiển đồng bộ. Nút menu có `aria-expanded`, `aria-controls`; progress có `aria-current` và nhãn đọc được.
5. Menu trượt `600ms`, đóng bằng Escape/lớp phủ/chọn mục, trả focus về nút mở. Không dùng jQuery, pagePiling, Owl Carousel, GSAP hay một menu thư viện mới.

### Qua cổng khi

Shell hiển thị được trên một route thử với hai slide sáng/tối; header, menu, locale, social và progress đổi trạng thái đúng. Root layout vẫn xuất metadata/GTM/Toast. Không có lỗi hydration.

## 4. Viết module điều hướng toàn màn hình — `codebase-design`, `ui-styling`, `orca-cli`

### Cách triển khai đã chốt

- Dùng **một controller React** trong `FullPageShell`, không dùng nhiều listener riêng trên từng slide. Wrapper `height: 100dvh` (fallback `100vh`) và `overflow: hidden`; track chuyển bằng `transform: translate3d(0, -N * 100dvh, 0)` trong `280ms` với easing tham chiếu `cubic-bezier(.55,.085,0,.99)`. Mỗi slide cao đúng một viewport. Vùng `.section-content` bên trong dùng `overflow-y: auto` và padding chừa header/bottom; `overscroll-behavior: contain` để không kéo body ngoài shell.
- `activeIndex` được khởi tạo từ hash nếu hash trùng `sections[].id`; mặc định 0. Khi click menu/progress/CTA hoặc hoàn tất cử chỉ chuyển, cập nhật hash bằng History API. `popstate` và `hashchange` đọc hash rồi cập nhật slide, không tạo thêm history entry. Hash không hợp lệ hiển thị slide 0 an toàn.
- Wheel: tìm vùng nội dung của slide hiện tại; nếu còn chỗ cuộn theo hướng wheel thì để browser cuộn nội bộ. Nếu đã ở đáy/đỉnh, chặn wheel và chuyển đúng **một** slide. Dùng `scrollHeight - clientHeight` với sai số vài pixel; khóa chuyển trong thời gian animation. Không chuyển khi menu/gallery đang mở.
- Touch: ghi vị trí Y khi bắt đầu, chỉ xử lý cử chỉ dọc vượt ngưỡng 50px; nếu vùng nội dung còn cuộn được thì để native scroll, nếu đã ở biên thì chuyển một slide. Tránh `preventDefault` trên mọi `touchmove` vì sẽ khóa vùng cuộn nội bộ.
- Phím: ArrowDown/PageDown → +1, ArrowUp/PageUp → -1, Home → đầu, End → cuối. Bỏ qua khi focus trong input/textarea/select/contenteditable, dialog hoặc control cần phím mũi tên. Menu click và progress click chuyển tới ID tương ứng; sau điều hướng click, focus heading của slide mới. Không ép focus khi cuộn bằng wheel/touch.
- `prefers-reduced-motion` đặt duration 0 và vẫn giữ mọi thao tác/hash. Cleanup listener, timer, overflow body khi component unmount hoặc đổi route. Đừng dùng `location.hash =` vì browser sẽ tự cuộn xen vào controller.

### Kiểm tra cổng ngay sau module

Trên demo hai slide có nội dung dài, thử: wheel trong nội dung → ở biên → sang slide; cuộn ngược; một wheel chỉ một slide; menu, progress, hash trực tiếp, Back/Forward; touch và phím; input đang focus. Sửa module trước khi dựng 9 slide. Đây là seam dùng chung cho cả bốn route; không vá từng route riêng.

## 5. Dựng trang chủ chín slide — `ui-styling`, `design-system`, `orca-cli`

### Cách làm

- `app/page.js` tiếp tục là route `/`; tạo một Client Component cho nội dung homepage để gọi `useI18n()` và truyền mảng chín slide theo **đúng thứ tự, ID và tone** trong SPEC §2. Không giữ wrapper/section cũ trong DOM bên cạnh bản mới. Tận dụng logic hữu ích của component hiện có nhưng chuyển sang cấu trúc slide thống nhất.
- Home: wordmark tên thật, điện thoại/email thật; portrait `/profile-nam.png` chiếm phần lớn viewport, `object-fit: cover`, lớp phủ cyan/tím/đen bằng CSS, chữ trắng và lime cỡ lớn. Dùng `clamp()` để mobile không mất chữ. CTA dẫn đúng `#contact` và `#featured-case-studies`.
- About: hình cạnh copy ở desktop, xếp dọc ở mobile. Hiển thị nguyên mô tả và năm highlight; vùng nội dung tự cuộn nếu cao hơn viewport.
- Experience: state `activeExperience` từ 0 đến 4, trước/sau và dot; một mục/lần; giữ mọi dòng details. Nút và dot có label/`aria-current`; khoảng chuyển nội dung khoảng 1000ms, reduced motion = 0.
- Skills: hiển thị toàn bộ `dictionary.skills` như danh sách/nhịp typographic. Không thêm độ thành thạo hoặc progress %.
- Projects: bốn ô theo dictionary. Hover **và keyboard focus** đổi background gradient CSS tương ứng; opacity khoảng 500ms và scale tối đa 1.05/5s. Không dùng screenshot quảng cáo làm ảnh minh họa sai cho dự án. Link ID 2 trỏ `/dashboard-demo` dù `project.demo` rỗng; ba link khác theo source; link ngoài có `target="_blank"` + `rel`.
- Ads Screenshots: dùng năm asset và alt/label dictionary; gallery/modal giữ kích thước ảnh, đóng Escape/nền/nút, khóa điều hướng slide khi mở, focus trở về đúng nút mở.
- Education: một mục học vấn duy nhất, typography lớn trên nền tối; không hiển thị carousel/testimonial giả.
- Featured Case Studies: bốn item với role, tools, mô tả và CTA; link như Projects; bố cục thẻ bài thoáng kiểu News.
- Contact: thông tin thật, social link không rỗng, form hiện có. Đổi `ContactForm` sang style Denzel, giữ validation/toast; POST tới `/api/contact` tương đối thay cho `NEXT_PUBLIC_APP_URL + '/api/contact'`. Không sửa logic gửi của server route trừ khi có lỗi được chứng minh.
- Intro mỗi slide dùng opacity/translate khoảng 700ms; chỉ active slide chạy. Màu text/header/progress theo `tone` của mảng slide. Không đặt text trắng lên nền sáng.

### Qua cổng khi

`/` có đúng 9 `section` với ID từ SPEC; không còn nội dung Denzel hoặc dữ liệu bịa; tất cả anchor cũ hoạt động; ảnh chân dung không cắt mặt/chữ tại desktop/mobile; gallery, carousel và form validation dùng được.

## 6. Chuyển ba trang phụ — `codebase-design`, `ui-styling`, `orca-cli`

### Nguyên tắc chung

Các component trang phụ hiện đã là Client Component. Giữ state, phép tính và định dạng số hiện có; chuyển **JSX trình bày** thành mảng `sections` truyền cho cùng `FullPageShell`. Không copy dữ liệu vào file mới để tránh sai lệch VI/EN. Mỗi slide có heading, ID và tone. Trên mobile/viewport thấp, slide có nội dung dài cuộn bên trong. Rút bớt border radius, glass effect và gradient xanh tím; dùng token Denzel, đường viền mảnh, khoảng trắng lớn. Chỉnh màu SVG/chart label/track để có tương phản trên tone sáng/tối, nhưng không đổi giá trị dữ liệu.

### `/dashboard-demo`

1. Tách header + năm summary KPI thành slide `overview`.
2. Giữ state `activeMetric`, `activeChannel`, đường SVG và legend ở slide `trend`.
3. Chuyển budget mix/donut sang `budget`.
4. Chuyển comparison cards và state tương ứng sang `comparison`.
5. Đưa `insights` + `nextActions` sang `actions`.

Đặc biệt kiểm tra nút đổi metric/kênh không bị hotkey của shell chiếm; giá trị cuối kỳ cập nhật đúng khi chuyển lựa chọn.

### `/seo-growth`

Tách thành `overview`, `trend`, `strategy`, `health`, `keywords`, `content` theo SPEC-05. Giữ logic `buildPath`, `formatNumber`, `activeMetric`; `trendRows`, KPI trước/sau, health, keyword movement, content wins và takeaway không thay đổi. Đảm bảo chart và nhãn đọc được ở cả tone sáng/tối.

### `/google-ads-case-study`

Tách thành `overview`, `kpis`, `execution`, `timeline`, `sources` theo SPEC-06. Giữ `googleAdsCaseStudyData`, các formatter tỷ/triệu/đồng, bốn KPI, bảng theo quý, ghi chú và CTA `/#contact`. Style SCSS module cũ phải được đổi hoặc thay để không còn palette/card style cũ lấn token chung; không xóa các semantic label/role của bảng.

### Qua cổng khi

Số slide 5/6/5 đúng trên ba route, mọi dữ liệu/điều khiển còn xuất hiện, các state đổi được, link trở về và CTA liên hệ đúng URL. Từng slide có đủ nội dung ở 390×667 mà không mất đoạn cuối.

## 7. Locale, SEO, accessibility và form — `seo-specialist`, `ui-styling`, `vercel:verification`

### Việc làm

- Khi đổi locale, giữ active slide/hash và cập nhật label/copy; `html lang` đổi đúng. Menu hiển thị VI/EN đúng locale; không dùng ENG/FRA/GER của Denzel. Đảm bảo không có bản EN lấy chữ VI vì thiếu key.
- Giữ `generateMetadata()` từng route và canonical Google Ads hiện có; không đổi URL route hay thêm redirect. Đối chiếu title/description trong hai locale. Kiểm tra `/#contact` từ trang phụ và deep link cũ.
- Kiểm tra menu: Tab, Shift+Tab, Enter/Space, Escape; focus không rơi vào panel đã đóng. Gallery có `role="dialog"`, `aria-modal`, Escape và focus return. Progress nav có nhãn rõ và trạng thái hiện tại. Kiểm tra tương phản lime/white/black trên cả hai tone.
- Form: required/email validation, loading, success/error toast. Trong QA, intercept/mock `POST /api/contact` để thử success và error; tuyệt đối không gửi dữ liệu thử tới email/Telegram thật. API route giữ nguyên hợp đồng JSON hiện có.
- 404 dùng một màn hình cùng font/palette; không cần chín mục progress.

### Qua cổng khi

VI/EN, hash, metadata, focus, keyboard, gallery và form giả lập đều qua checklist SPEC-10/12; không có thay đổi ngoài ý muốn ở API và số liệu.

## 8. Kiểm thử trực quan và build — `orca-cli`, `vercel:verification`

### Thứ tự kiểm tra

1. Chạy `npm run lint` và `npm run build`. Sửa lỗi phát sinh từ diff; đối chiếu baseline ở bước 2 cho lỗi tồn tại sẵn. Không bỏ qua lỗi build bằng cách tắt rule.
2. Chạy `npm run dev` và dùng Orca kiểm tra bốn route ở 390×667, 390×844, 768×1024, 1440×900, 1920×1080. Với trang chủ chụp đủ chín slide ở desktop/mobile; với trang phụ chụp từng slide. So sánh bố cục, font, màu, header, menu, progress và khoảng trắng với screenshot Denzel đã ghi ở bước 1. Ghi rõ khác biệt do ảnh/chữ portfolio.
3. Trên **mỗi route**, kiểm tra wheel một bước, wheel khi nội dung nội bộ chưa tới đáy, wheel ở đáy, đảo chiều, chạm/vuốt mobile, phím, progress nav, menu, hash trực tiếp, reload, Back/Forward. Kiểm tra không nhảy qua hai slide trong một thao tác.
4. Test trang chủ VI/EN; Experience trước/sau/dots; Projects hover và focus; đủ năm ảnh + đóng gallery bằng ba cách; bốn link dự án/case study; form validation và mock success/error.
5. Test trang phụ: dashboard đổi metric và channel, SEO đổi metric, Google Ads đủ số theo quý; không có overflow ngang, vùng scroll kẹt hoặc control bị header/menu che. Kiểm tra console/network: không request asset Denzel, không ảnh hỏng, không hydration error.
6. Bật `prefers-reduced-motion` trong browser và thử lại điều hướng/menu/gallery; nội dung phải hiển thị ngay.
7. Chạy `git diff --check`, `git status --short`, rà diff đối chiếu từng SPEC-ID. Chỉ commit file thuộc thay đổi; giữ báo cáo phân tích của người dùng. Báo cáo kết quả theo mẫu `SPEC-ID | đạt/chưa đạt | bằng chứng | ghi chú`.

### Qua cổng khi

Tất cả SPEC-01 đến SPEC-13 đạt hoặc giới hạn được ghi rõ và có phương án xử lý. Build/lint sạch. Bản preview được kiểm tra và người dùng duyệt trước khi cập nhật production; không tự động phát hành live trong lượt triển khai nếu chưa được yêu cầu.

## 9. Thứ tự commit và khả năng quay lại

Ưu tiên commit theo mốc có thể xem lại: (1) token + shell; (2) controller cuộn; (3) homepage; (4) ba trang phụ; (5) QA và sửa lỗi. Không squash hoặc xóa lịch sử khi đang kiểm thử. Nếu module cuộn gây lỗi, quay lại commit controller mà không phải khôi phục dữ liệu/case study vì source copy không bị thay đổi. Giữ nhánh gốc và không chạm production trước cổng cuối.
