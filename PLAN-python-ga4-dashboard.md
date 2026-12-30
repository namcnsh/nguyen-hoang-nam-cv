# Kế hoạch triển khai case study GA4 bằng Python

> Kế hoạch này đã được thay thế vì dữ liệu GA4 không sẵn có trong phiên thực thi. Triển khai hiện tại dùng UCI Bank Marketing; xem [source register](docs/marketing-dashboard/source-register.md), [định nghĩa chỉ số](docs/marketing-dashboard/metric-definitions.md) và [nghiệm thu](docs/marketing-dashboard/acceptance.md).

## Mục tiêu

Làm lại card case study số 2 và route `/dashboard-demo` thành dự án **Tự động hoá báo cáo GA4 bằng Python**. Bàn giao gồm pipeline Python có thể chạy lại, dashboard VI/EN, báo cáo Excel tải xuống, gói mã nguồn và workflow kiểm tra tự động. Website chỉ hiển thị số liệu có provenance xác minh.

## Quyết định sản phẩm và kiến trúc

- Nguồn: `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`, phạm vi 2020-11-01 đến 2021-01-31. Đây là dữ liệu mẫu đã làm biến đổi; phải ghi rõ giới hạn của Google: <https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset>.
- Python trích xuất dữ liệu tổng hợp, kiểm tra chất lượng, tính KPI và tạo JSON/Excel. Next.js phục vụ JSON có sẵn; trình duyệt không kết nối BigQuery và không tải Python.
- Giữ `/dashboard-demo`, full-page shell, cookie locale VI/EN và alias hash cũ: `budget` → acquisition, `comparison` → funnel, `actions` → automation.
- Không dùng số tự tạo làm dữ liệu GA4. Khi không có snapshot xác minh, hiển thị trạng thái chưa có báo cáo và mô tả nguồn/kỳ dữ liệu, không hiện KPI giả.
- Giữ ba tài liệu Denzel hiện có nguyên trạng; không deploy production trong bước này.

## Dữ liệu và định nghĩa

Dashboard lọc theo kỳ `all`, `2020-11`, `2020-12`, `2021-01` và thiết bị `all`, `desktop`, `mobile`, `tablet`, `other`. Kết quả distinct người dùng/phiên của kỳ và thiết bị phải được tính riêng ở nguồn, không cộng distinct theo ngày hay theo thiết bị.

KPI: người dùng distinct theo `user_pseudo_id`; phiên distinct theo cặp `(user_pseudo_id, ga_session_id)`; đơn là transaction ID hợp lệ sau khử trùng; doanh thu là tổng `purchase_revenue_in_usd` hợp lệ, hiển thị USD; tỷ lệ phiên mua = phiên có giao dịch hợp lệ / tổng phiên; AOV = doanh thu hợp lệ / đơn có doanh thu hợp lệ. Mẫu số 0 trả null và giao diện hiện `—`.

Nguồn/medium dùng first-touch hợp lệ quan sát trong dữ liệu, không gọi là mô hình last-click. Funnel là `view_item → add_to_cart → begin_checkout → purchase` theo thứ tự timestamp trong cùng phiên; số phiên từng bước không tăng về sau. Sản phẩm được tổng hợp sau khi chuẩn hoá transaction để không nhân doanh thu do `items`. Thiếu ID, thiếu doanh thu, item lỗi, transaction trùng/xung đột đều được đếm trong báo cáo chất lượng.

Trước truy vấn chính, kiểm tra schema thật của giai đoạn 2020–2021. Dry-run mọi truy vấn; đặt `maximum_bytes_billed=10 GiB`. Lưu provenance gồm source/table, ngày extract, BigQuery job ID, SQL SHA-256, snapshot SHA-256, schema và thời điểm build. Snapshot lưu vào repo chỉ gồm dữ liệu tổng hợp, không có user/session IDs.

## Thiết kế giao diện

- Giữ Karla 700 cho heading, Lato 400/700 cho body; số liệu dùng tabular numerals.
- Tokens: nền tối `#09090b`, bề mặt tối `#15151b`, chữ tối `#fff`, chữ phụ tối `#b6bcc7`; nền sáng `#fff`, bề mặt `#f5f6f8`, chữ `#17191f`, chữ phụ `#545b65`; lime `#d4f21b`; đường sáng `#dde1e7`; xanh biểu đồ `#2563eb`; teal `#087f8c`.
- Lime luôn dùng chữ đen; biểu đồ trên nền trắng dùng xanh đậm; body tối thiểu 15px mobile/16px desktop và tương phản 4.5:1.
- Card dự án #2 có desktop hai cột: mô tả/công nghệ và sơ đồ 5 bước; mobile xếp một cột. Tên `Tự động hoá báo cáo GA4 bằng Python`; mô tả nói đúng nguồn mẫu công khai; chips `Python`, `pandas`, `SQL`, `GA4`, `Excel`, `Next.js`; CTA `Xem dashboard` và `Xem quy trình`.
- Dashboard có 7 slide: `overview` (tối), `trend` (sáng), `acquisition` (tối), `funnel` (sáng), `products` (tối), `automation` (sáng), `methodology` (tối). Mỗi slide có heading, mô tả, vùng lọc khi liên quan và một câu hỏi phân tích.
- Overview: sáu KPI theo grid 3 cột desktop/2 cột mobile.
- Trend: chọn doanh thu/phiên/đơn, SVG line chart 300px desktop/240px mobile, một trục Y, bảng dữ liệu có thể mở.
- Acquisition: bar ngang 6 source-medium + `Other`, và bảng phiên/đơn/doanh thu/tỷ lệ mua; bảng cuộn trong vùng riêng trên mobile.
- Funnel: bốn bước tuần tự, card ngang desktop/dọc mobile; luôn ghi funnel khắt khe hơn tổng phiên mua.
- Products: top 5 dạng thanh và bảng top 10; sort theo số lượng hoặc số đơn.
- Automation: sơ đồ SQL → snapshot → Python → JSON/Excel → dashboard; panel ghi extract/build time và trạng thái thực tế; CTA tải Excel/source ZIP; lịch chạy snapshot không đồng nghĩa dữ liệu mới.
- Methodology: nguồn, kỳ, công thức, loại trừ và quality counts; `<details>` cho diễn giải dài.
- Bộ lọc kỳ/thiết bị thống nhất, sync query string; giữ lựa chọn khi đổi slide/ngôn ngữ; hash điều khiển slide. Thêm `data-fullpage-interactive` để wheel/touch/keyboard trong filter/bảng không chuyển slide.
- Kỳ được lazy-load và cache trong browser; request cũ bị bỏ qua; lỗi tải giữ dữ liệu hợp lệ cũ kèm nhãn phạm vi hoặc hiển thị retry; tuyệt đối không thay lỗi thành số 0.
- Không thêm thư viện biểu đồ, Streamlit hoặc service backend. JSON từng kỳ mục tiêu dưới 80KB gzip.

## Các bước thực hiện và cổng

1. **Baseline và tài liệu** — kiểm tra AGENTS, Git status, lint/build; lưu kế hoạch này; xác định component card, dictionaries, dashboard route. Qua cổng khi baseline được ghi, tài liệu cũ không đổi.
2. **Môi trường và source access** — tạo `.venv-ga4`, pin Python dependency; kiểm tra Google Cloud project/ADC; đọc schema và ngày bảng. Qua cổng khi có thể query metadata; nếu thiếu quyền, ghi rõ blocker và làm phần độc lập.
3. **SQL và snapshot** — dùng BigQuery SQL để chuẩn hoá session/transaction và tạo period/daily/acquisition/funnel/products/quality aggregates. Dry-run và byte cap trước run. Qua cổng khi provenance có thật, snapshot không có IDs và totals đối soát được.
4. **Python pipeline** — validate snapshot, tính KPI/dẫn xuất, tạo periods JSON, workbook, source ZIP, kiểm tra output rồi atomic update manifest. Qua cổng khi test fixture đạt và pipeline chạy trên snapshot nguồn.
5. **Card, data contract và i18n** — sửa project #2 ở VI/EN; server đọc manifest mặc định; tách dữ liệu khỏi dictionaries; nội dung/format đầy đủ song ngữ. Qua cổng khi không còn số mock cũ được render.
6. **7 slide** — triển khai overview, trend, acquisition, funnel, products, automation, methodology bằng CSS Module, SVG và dữ liệu pipeline. Qua cổng khi mọi KPI/bảng/biểu đồ cùng filter và đối soát được.
7. **Điều hướng và accessibility** — query params, alias hash, full-page opt-in interaction, lỗi/loading/retry, keyboard, reduced motion. Qua cổng khi filter, back/forward, locale và native controls không xung đột.
8. **GitHub Actions** — chạy kiểm thử theo push/PR, `workflow_dispatch` và `17 1 * * 1` UTC (08:17 VN); build từ snapshot; upload artifact và summary. Chỉ claim workflow đã hoạt động nếu quan sát được run thật trên GitHub.
9. **Kiểm tra và preview** — lint, build, Python unit tests, output validation, Orca browser tại 390×667, 390×844, 768×1024, 1440×900, 1920×1080. Kiểm tra cả VI/EN, route cũ, filters, tải file, reduced motion và ba route phụ.
10. **Bàn giao** — cập nhật `docs/ga4-dashboard/acceptance.md` theo từng ID; đưa preview local, lệnh tái tạo, screenshots và limits. Không push/deploy production trong bước này.

## Cấu trúc đề xuất

```text
reporting/ga4/{__main__.py,extract.py,validate.py,transform.py,export_json.py,export_excel.py,package_source.py,contracts.py,config.json,requirements.lock,README.md,sql/,input/,tests/}
public/reports/ga4/{manifest.json,releases/<report-id>/periods/,releases/<report-id>/exports/,releases/<report-id>/source.zip}
utils/ga4/{read-report.js,formatters.js}
docs/ga4-dashboard/{source-register.md,metric-definitions.md,acceptance.md,evidence/}
.github/workflows/ga4-report.yml
```

## Kiểm thử nghiệm thu

- Unit tests: distinct user qua ngày; session ID trùng giữa hai user; session qua nửa đêm; nhiều đơn/session; duplicate/xung đột transaction; missing revenue và denominator 0; items không nhân doanh thu; thiếu quantity; funnel sai thứ tự; user nhiều device; build lỗi không replace manifest; deterministic cùng input.
- Chạy `python -m unittest discover -s reporting/ga4/tests`, pipeline `check`, `npm run lint`, `npm run build`.
- Browser: đủ 7 slide ở VI; EN tối thiểu mobile/desktop; các hash `#budget/#comparison/#actions`; query period/device; wheel/touch trong bảng; đổi locale; retry; tải Excel/source; regression `/`, `/google-ads-case-study`, `/seo-growth`.
- Kiểm tra payload không có identifiers, file links tồn tại, workbook khớp filter, query budget và visual contrast. Lưu kết quả đo thay vì tuyên bố trước hiệu năng.

## Skills và công cụ Codex CLI

| Công việc | Skill/công cụ |
|---|---|
| Định nghĩa nguồn, schema, data quality, KPI và kiểm chứng | `data-analyst`, Python, BigQuery client, Google Analytics docs |
| Card, dashboard, responsive, accessibility | `ui-styling`, CSS Modules/SCSS, React |
| React/server-client boundary và bundle size | `vercel:react-best-practices` |
| Mở preview/chụp/điều khiển browser | `orca-cli` (đọc version-matched guide trước lệnh Orca) |
| Ghi kết quả handoff, gates, acceptance | `writing-for-agents` |

`rea:reverse-engineer-anything` chỉ dùng khi cần quan sát runtime qua CDP mà Orca/browser thông thường chưa trả lời được; không dùng thay repository inspection.
