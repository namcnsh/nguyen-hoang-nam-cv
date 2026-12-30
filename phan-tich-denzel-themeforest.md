# Phân tích Denzel — ThemeForest

**Ngày kiểm tra:** 22-12-2026  
**Preview:** [ThemeForest full-screen preview](https://preview.themeforest.net/item/denzel-onepage-personal-html-template/full_screen_preview/27502619)  
**Nguồn trang demo được nhúng trong preview:** [gasinforest.com/html/denzel/](https://gasinforest.com/html/denzel/)  
**Thông tin sản phẩm:** [ThemeForest item page](https://themeforest.net/item/denzel-onepage-personal-html-template/27502619)

## Kết quả kiểm tra thực tế

Lần đầu mở thẳng URL preview bằng browser do REA khởi chạy, ThemeForest trả về bước xác minh Cloudflare. Trong tab Orca do bạn mở, preview đã tải được; DOM ngoài có iframe `preview-frame`, và thuộc tính `src` của iframe là `https://gasinforest.com/html/denzel/`. Mình giữ nguyên tab preview của bạn và mở đúng URL iframe trong một tab Orca phụ để đọc DOM, chụp màn hình và kiểm tra source đang được trang tải.

Trang demo trả HTTP 200, title `Denzel. - Onepage Personal Template`. DOM thực tế có chín section. Các mô tả kỹ thuật và style bên dưới dựa trên HTML/CSS/JS được phục vụ từ iframe đó, cộng với trang thông tin sản phẩm ThemeForest.

### REA Evidence

- `ev_664c8ec0f9df5d396125c0128a51b495f97ecdd61007ce2dcfc302c2bbc22da9` và `ev_c7f1190c73d4b50007a6c647f3e3bd8ae5188ad82517244bb9877018139acb3d`: các lần đầu mở wrapper preview bằng browser của REA, cả hai đều dừng ở Cloudflare.
- `ev_7298e2550a0ffac3ed3cbe1751bbd568902a1842257c5d619f87ae1822332047`: REA phân tích tĩnh các file JavaScript lấy từ demo đang được nhúng. Bốn file JS được chọn đều parse thành công; application graph có trạng thái partial và semantic graph còn unknown do giới hạn phân tích. REA không chạy các script này.
- `ev_629744eb03f28ec18522d00e9411992c1a5a8e2eb3f3575f782aaee224466249`: trang summary của kết quả trên.

## Công nghệ, kiến trúc và ngôn ngữ

| Hạng mục | Bằng chứng từ demo | Kết luận có thể xác nhận |
|---|---|---|
| Cấu trúc trang | `index.html` có `#pagepiling` và section IDs `home`, `about`, `experience`, `skills`, `projects`, `partners`, `testimonials`, `news`, `contact`. | Một HTML document gồm 9 section; menu điều hướng tới các anchor tương ứng. |
| Full-page scroll | `interface.js` gọi `$('#pagepiling').pagepiling(...)`; cấu hình `direction` mặc định của plugin là vertical, có `scrollingSpeed: 280`, và `anchors` khớp 9 section. | Cuộn theo section dọc bằng pagePiling.js; CSS đặt section chiếm chiều cao vùng xem. Các section có class `pp-scrollable` vẫn có vùng cuộn nội bộ. |
| Framework/CSS | `style.css` import `bootstrap.min.css`; trang sản phẩm cũng ghi Bootstrap 4. JavaScript của demo chứa version `4.4.1`. | Bootstrap 4, với Bootstrap JavaScript 4.4.1 trong bản demo đang được phục vụ. |
| JavaScript nền | HTML tải `jquery-1.12.4.min.js`, `popper.min.js`, `bootstrap.min.js`, `jquery.validate.min.js`, `jquery.magnific-popup.min.js`, `jquery.pagepiling.min.js`, `owl.carousel.min.js`, `interface.js`. Header trong các file ghi phiên bản plugin. | jQuery 1.12.4 theo tên file; PagePiling.js 1.5.6, Owl Carousel 2.3.4, jQuery Validation 1.16.0 và Magnific Popup 1.1.0 theo header source. |
| Icon | HTML tham chiếu `ionicons@5.0.0` từ unpkg. | Ionicons 5.0.0 được tham chiếu trong trang demo. |
| Backend được gọi | `interface.js` validate `.js-ajax-form`, rồi gửi `POST` AJAX tới `mail.php` với form đã serialize. | Có mã phía client gọi `mail.php`; chưa gửi form nên chưa xác nhận endpoint/server xử lý thành công. |
| Định dạng/ngôn ngữ | Nguồn demo gồm HTML, CSS và JS; form client gọi endpoint PHP `mail.php`. ThemeForest cũng liệt kê PHP, HTML, CSS và JS files. | Xác nhận các định dạng/ngôn ngữ được dùng hoặc được gọi trong demo; chưa kiểm tra toàn bộ package bán trên ThemeForest. |

### Các section trong DOM

Thứ tự section có trong HTML và menu:

1. **Home** — hero, nhãn “I'm Product Designer” và tiêu đề “Hello, my name is Denzel.”
2. **About** — “My specialization”, năm mục chuyên môn và khối giới thiệu.
3. **Experience** — carousel kinh nghiệm với mốc thời gian, logo và mô tả.
4. **Skills** — mô tả dịch vụ, progress bars cho Web Design, Photoshop và Media & Content.
5. **Projects** — sáu project: Neon nature, Fashion Woman, Apple macbook, Fox, Creative Mess và Coffee.
6. **Partners** — section logo đối tác.
7. **Testimonials** — carousel lời chứng thực.
8. **News / Journal** — ba bài preview.
9. **Contact** — địa chỉ, số điện thoại, email và form Name/Email/Message.

### Bố cục quan sát được

- Header nằm trên cùng, có wordmark “Denzel.”, điện thoại, email và nút hamburger.
- Menu trượt có các lựa chọn ngôn ngữ ENG/FRA/GER và liên kết tới chín anchor.
- Social links nằm phía dưới bên trái; copyright nằm phía dưới bên phải.
- Thanh tiến độ section đặt dọc sát mép phải.
- Home dùng ảnh chân dung phủ phần lớn khung nhìn, chữ trắng rất lớn và từ “Hello,” màu lime.
- Các section đổi nền xen kẽ: Home/Experience/Projects/Testimonials/Contact có ảnh nền và chữ trắng; About/Skills/Partners/News dùng nền sáng theo class trong HTML/CSS. Đây là mô tả theo class và ảnh chụp từ browser.
- Experience có nền ảnh và carousel. About dùng khối chữ cạnh hình video/ảnh. Projects dùng sáu project link; JavaScript đổi ảnh nền khi rê chuột lên project. Skills có progress bars và các ảnh trang trí nổi.

### Responsive và định dạng tài nguyên

HTML có thẻ viewport `width=device-width, initial-scale=1, shrink-to-fit=no`. Custom CSS khai báo các ngưỡng sau; đây là giá trị trong source, chưa phải kết quả đo giao diện trên từng thiết bị:

| Media query | Thay đổi được khai báo |
|---|---|
| `min-width: 576px` | Panel menu `.navbar-mobile` rộng `50%`, tối đa `32rem`; mặc định rộng `100%`. |
| `min-width: 768px` | `.project-box` có `padding-bottom: 75%` thay cho `30%`; `.project-category` đặt `position: absolute` ở đáy ô. |
| `min-width: 992px` | Padding ngang của `.navbar` và `.navbar-bottom` tăng lên `3rem`; thanh `.progress-nav` cách mép phải `3rem` thay cho `1.5rem`. |
| `max-width: 1500px` | `.navbar-brand` đổi sang `position: static` và `float: left`; `.navbar .container` dùng `width: auto`. |

HTML tham chiếu ảnh `.jpg` cho hero, nền section, project và news; ảnh `.png` cho các logo như Behance, Envato và partners. Ví dụ trong source: `img/bg/masthead.jpg`, `img/bg/portfolio/bg1.jpg`, `img/partners/1.png`.

## Font và kiểu chữ

HTML tải Google Fonts với `Karla` weights 400/700 và `Lato` weights 400/700. CSS đặt:

- Body: `Lato`, sans-serif; `1rem`, line-height `1.625em`, màu `#767676`.
- Heading `h1`: `Karla`, 700; `5.725rem`, line-height `1`.
- Heading `h2`: `Karla`, 700; `2.7rem`, line-height `1.2`.
- Heading `h3`: `Karla`, 700; `1.925rem`, line-height `1.25`.
- `h4` và `h5`: `Karla`, weight 600.
- `h6`: `Karla`, 700, uppercase, letter-spacing `1px`.
- Wordmark `.navbar-brand`: `Karla`, 700, `1.875rem`.

CSS khai báo weight `600` cho `h4` và `h5`, trong khi Google Fonts link chỉ yêu cầu `400` và `700`. Source xác nhận hai giá trị khai báo này; không khẳng định browser map weight 600 sang face nào.

CSS còn khai báo `Montserrat` cho selector `.navbar-nav-desctop`, nhưng Google Fonts link trong HTML chỉ yêu cầu Karla và Lato. Trong tab demo, `document.fonts` ghi nhận các face Karla và Lato đã load; không ghi nhận face Montserrat đã load. Vì vậy, Montserrat được ghi ở đây là khai báo CSS, không khẳng định nó là font đã render.

## Màu sắc và hình ảnh

Các màu dưới đây có mặt trong stylesheet của demo:

| Màu | Giá trị | Vị trí/ý nghĩa được CSS khai báo |
|---|---|---|
| Lime | `#D4F21B` | Accent cho link, selection, progress, hover/icon và một số chi tiết trang trí. |
| Đen | `#000` | Heading và một số chữ/đường nét trên section sáng. |
| Trắng | `#fff` | Nền section mặc định, chữ ở các section gắn `text-white`, header/controls trên nền ảnh. |
| Xám thân bài | `#767676` | Màu body text mặc định. |
| Xám đậm | `#343434` | Chữ/controls trong một số trạng thái. |
| Xám nhạt | `#bbbbbb` | Một số trạng thái chữ/đường nét. |
| Tím đen | `#1b001d` | Nền menu trượt mobile. |
| Lime nhạt | `#ecff73` | Một trạng thái màu hover trong button styles. |

Ảnh hero quan sát được là chân dung lớn với ánh sáng xanh cyan và tím trên nền tối; CSS dùng ảnh nền `img/bg/masthead.jpg`. Experience, Testimonials và Contact cũng khai báo ảnh nền riêng. Projects có sáu ảnh nền và `interface.js` đổi class nền active theo project được hover.

## Animation và transition

Đây là các giá trị/cơ chế khai báo trực tiếp trong source. Chúng không phải phép đo thời gian thực của từng frame animation.

| Thành phần | Trigger/cơ chế | Giá trị trong source |
|---|---|---|
| Chuyển section | pagePiling.js | `scrollingSpeed: 280`; plugin CSS `.pp-easing` khai báo transition `1s cubic-bezier(.55,.085,0,.99)`. Hai khai báo được ghi riêng, không gộp thành một thời lượng thực tế. |
| Intro section | `afterLoad` thêm class `animate` vào intro section active | Intro chuyển opacity 0 → 1 và translateY `-40px` → 0 trong `0.7s`. |
| Mở menu | Click `.toggler` thêm `menu-is-open`; panel từ `translateX(100%)` về 0 | Panel `0.6s ease`; lớp phủ opacity `0.5s`. |
| Loader | `window load` gọi `.loader.fadeOut(200)` | jQuery fade-out 200 ms; `.line` được chuyển sang class `active`. CSS cũng có keyframes `sk-bounce` chạy 2 giây, lặp vô hạn, easing `ease-in-out`. |
| Điều hướng anchor | Handler của `.navbar-nav ul li a` animate `scrollTop` | 1000 ms. |
| Progress bars | Khi section active, pseudo-element progress bar mở rộng chiều rộng | Transition `0.8s ease`, với delay tăng dần 400/600/800 ms cho ba mục. |
| Ảnh trang trí trong Skills | Khi section active, icon/photo đổi opacity/vị trí | `0.6s` sau `0.4s`; một số item có delay bổ sung `0.7s` và `1s`. |
| Background Projects | Hover `.project-box` đổi `.section-bg.active` | Opacity `0.5s` sau `0.2s`; transform `5s` sau `0.2s`, scale tới `1.05`. |
| Experience carousel | Owl Carousel `smartSpeed` | `1000`; một item, loop, dots và nav bật. |
| Testimonials carousel | Owl Carousel | Một item, loop và nav bật; dots tắt. |
| Video popup | Magnific Popup iframe, class `mfp-fade` | `removalDelay: 160`; source đặt `preloader: false`. |

## Giới hạn kết luận

- Browser Orca đã cho xem trang demo thực tế qua iframe; browser capture đầu tiên của REA chỉ thấy challenge Cloudflare trên lớp preview ngoài.
- REA phân tích tĩnh bốn file JS đã chọn, nhưng graph/semantic coverage báo partial/unknown. Các kết luận cụ thể về hành vi JS ở trên được đối chiếu với source text và cấu hình nhìn thấy, không dựa vào giả định rằng REA đã chứng minh mọi nhánh chạy.
- Chưa submit form, click video popup, hoặc kiểm tra response từ `mail.php`; các thao tác đó không cần thiết để xác nhận cấu hình source.
- Source được lấy từ live demo đang được iframe nhúng, không phải archive tải về sau khi mua. Có thể khác với phiên bản package ThemeForest hiện bán hoặc với một bản demo khác.

## Source links

- [Trang HTML demo](https://gasinforest.com/html/denzel/)
- [Custom stylesheet](https://gasinforest.com/html/denzel/css/style.css)
- [PagePiling stylesheet](https://gasinforest.com/html/denzel/css/jquery.pagepiling.min.css)
- [Custom interaction script](https://gasinforest.com/html/denzel/js/interface.js)
- [PagePiling JavaScript](https://gasinforest.com/html/denzel/js/jquery.pagepiling.min.js)
- [Owl Carousel JavaScript](https://gasinforest.com/html/denzel/js/owl.carousel.min.js)
- [jQuery Validation JavaScript](https://gasinforest.com/html/denzel/js/jquery.validate.min.js)
- [Magnific Popup JavaScript](https://gasinforest.com/html/denzel/js/jquery.magnific-popup.min.js)
- [Bootstrap JavaScript](https://gasinforest.com/html/denzel/js/bootstrap.min.js)
- [Google Fonts stylesheet URL](https://fonts.googleapis.com/css2?family=Karla:wght@400;700&family=Lato:wght@400;700&display=swap)
- [ThemeForest product metadata](https://themeforest.net/item/denzel-onepage-personal-html-template/27502619)
