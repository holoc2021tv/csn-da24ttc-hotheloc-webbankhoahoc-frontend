# Đồ án Cơ sở ngành: Thiết kế front-end cho Website bán khóa học (EduCourses)

- **Sinh viên thực hiện:** Hồ Thế Lộc
- **Mã số sinh viên:** 110124109
- **Lớp:** DA24TTC
- **Điện thoại/Zalo:** 0372765126
- **Email:** holoc2021.tv@gmail.com
- **Giảng viên hướng dẫn:** ThS. Phạm Minh Đương
- **Đơn vị:** Khoa Công nghệ Thông tin, Trường Kỹ thuật và Công nghệ, Đại học Trà Vinh

## 1. Giới thiệu đề tài

Trong website bán khóa học, giao diện là điểm tiếp xúc trực tiếp giữa người dùng với thông tin và chức năng của hệ thống. Khi thông tin khó tìm, bố cục thiếu hợp lý hoặc thao tác phức tạp, việc tìm kiếm và lựa chọn khóa học sẽ trở nên kém thuận tiện. Xuất phát từ thực tế đó, đề tài **"Thiết kế front-end cho Website bán khóa học"** (sản phẩm **EduCourses**) được thực hiện nhằm xây dựng một giao diện trực quan, mạch lạc và dễ sử dụng, góp phần nâng cao khả năng tiếp cận thông tin, sự thuận tiện trong thao tác và trải nghiệm học viên.

### Mục tiêu và nội dung thực hiện

- **Mục tiêu:** Tìm hiểu HTML, CSS, JavaScript cùng các công cụ hỗ trợ (Visual Studio Code, Git, GitHub) và ứng dụng để thiết kế hoàn chỉnh giao diện front-end cho website bán khóa học trực tuyến.
- **Nội dung thực hiện:**
  1. Tìm hiểu tổng quan về thương mại điện tử giáo dục và các yêu cầu thiết kế giao diện cho website bán khóa học.
  2. Tìm hiểu và ứng dụng HTML, CSS, JavaScript kết hợp quản lý mã nguồn bằng Git và GitHub.
  3. Tìm hiểu và sử dụng cơ chế lưu trữ phía trình duyệt `localStorage` để quản lý giỏ hàng, thông tin người dùng và hỗ trợ các chức năng tương tác của website.
  4. Thiết kế giao diện, lập trình đầy đủ các trang chính (Trang chủ, Danh sách khóa học, Chi tiết khóa học, Giỏ hàng, Thanh toán, Đăng nhập, Đăng ký, Giới thiệu, Liên hệ và các trang hỗ trợ học viên – quản trị), kiểm thử tương thích trình duyệt và triển khai trực tuyến trên GitHub Pages.

### Các nhóm chức năng chính đã hoàn thiện trên EduCourses

- **Kho 55 khóa học đa chuyên ngành:** Phân loại theo 6 chuyên ngành (Frontend, JavaScript, Database, Công cụ, Phân tích hệ thống, Kỹ năng mềm) với 3 cấp độ Cơ bản, Trung cấp và Nâng cao.
- **Tìm kiếm và lọc nhanh:** Hỗ trợ tìm kiếm không dấu, tìm kiếm bằng giọng nói, khung gợi ý trực tiếp, lọc đa tiêu chí theo chuyên ngành, cấp độ, học phí và sắp xếp kết quả.
- **Trải nghiệm học tập minh bạch:** Xem chi tiết lộ trình bài giảng, học thử video nhúng từ YouTube, lưu khóa học yêu thích và đánh giá từ 1 đến 5 sao dành riêng cho học viên đã mua.
- **Tài khoản và bảo mật học viên:** Hỗ trợ đăng ký, đăng nhập nhiều phiên, đăng nhập Google 1 chạm, cập nhật hồ sơ và mật khẩu trong trang cá nhân, đồng thời khôi phục mật khẩu qua mã OTP gửi về Gmail bằng EmailJS.
- **Giỏ hàng, thanh toán và chứng nhận:** Quản lý giỏ hàng bằng `localStorage`, nhập thông tin người nhận, áp dụng mã giảm giá (`TVU2026` giảm 10%, `EDU50K` giảm 50.000đ), mô phỏng thanh toán VietQR (chờ quản trị viên xác nhận), ví điện tử và chuyển khoản ngân hàng, theo dõi tiến độ học, cấp chứng nhận hoàn thành khổ ngang và tra cứu lịch sử đơn hàng.
- **Trang Quản trị 9 phân hệ:** Tách biệt cổng đăng nhập Quản trị viên, điều hành đầy đủ Tổng quan, Khóa học, Đơn hàng, Tài khoản, Danh mục, Mã giảm giá, Đánh giá, Liên hệ và Báo cáo – Thống kê với phễu chuyển đổi, biểu đồ doanh thu cột–đường đối chiếu kỳ trước và xuất báo cáo CSV.

## 2. Liên kết

- **Website trực tuyến (GitHub Pages):** [EduCourses](https://holoc2021tv.github.io/csn-da24ttc-hotheloc-webbankhoahoc-frontend/)
- **Kho mã nguồn:** [GitHub Repository](https://github.com/holoc2021tv/csn-da24ttc-hotheloc-webbankhoahoc-frontend)

## 3. Công nghệ sử dụng

- **Cấu trúc và trình bày:** HTML5 ngữ nghĩa, CSS3, Flexbox, CSS Grid và Media Queries.
- **Thư viện giao diện:** Bootstrap 5.3.8 và Bootstrap Icons 1.11.3 qua CDN.
- **Xử lý phía trình duyệt:** JavaScript ES5.
- **Lưu trữ dữ liệu phía trình duyệt:** `localStorage`, truy cập tập trung qua `src/js/storage.js`.
- **Dịch vụ gửi thư phía client (tùy chọn):** EmailJS REST API (gói miễn phí) cho luồng gửi mã OTP khôi phục mật khẩu học viên trong `src/js/login.js`.
- **Công cụ phát triển và triển khai:** Visual Studio Code, Git, GitHub và GitHub Pages.

## 4. Phạm vi và giới hạn kỹ thuật

- Dự án triển khai giao diện và xử lý nghiệp vụ phía trình duyệt (client-side).
- Dự án không có máy chủ backend, không kết nối cơ sở dữ liệu phía máy chủ và không tích hợp cổng thanh toán thực tế.
- Tài khoản Quản trị viên (`Admin`) tách biệt hoàn toàn khỏi luồng quên mật khẩu công khai và chỉ cho phép đổi mật khẩu sau khi đăng nhập vào Trang Quản trị kèm xác nhận mật khẩu hiện tại.
- Các tên công nghệ như ReactJS, Vue.js, TypeScript, Node.js, MySQL và MongoDB trong `src/js/data.js` là tên khóa học mẫu, không phải công nghệ dùng để xây dựng website.

## 5. Cấu trúc thư mục

Cây thư mục dưới đây phản ánh chính xác toàn bộ tệp hiện có trong kho mã nguồn (gồm `1` trang chủ `index.html`, `12` trang trong `src/html/`, `1` tệp `src/css/style.css`, `16` tệp xử lý trong `src/js/` và `59` tệp hình ảnh trong `src/assets/images/`). Các dòng `KH01.jpg … KH55.jpg` là ký hiệu rút gọn cho `55` ảnh bìa khóa học tương ứng.

```text
csn-da24ttc-hotheloc-webbankhoahoc-frontend/
├── README.md                                  # Tài liệu mô tả dự án và hướng dẫn chạy
├── index.html                                 # Trang chủ website EduCourses
├── docker/
│   └── .gitkeep
├── progress-report/
│   ├── .gitkeep
│   └── BAO CAO TIEN DO 2026.doc               # Báo cáo tiến độ đồ án (bản .doc)
├── setup/
│   └── .gitkeep
├── soft/
│   └── .gitkeep
├── src/
│   ├── assets/
│   │   └── images/
│   │       ├── banner-1.jpg                   # Ảnh banner trình chiếu trang chủ (1–3)
│   │       ├── banner-2.jpg
│   │       ├── banner-3.jpg
│   │       ├── KH01.jpg … KH55.jpg            # 55 ảnh bìa khóa học
│   │       └── logo-chinh.svg                 # Logo thương hiệu & watermark chứng nhận
│   ├── css/
│   │   └── style.css                          # Toàn bộ giao diện, responsive & trang quản trị
│   ├── html/
│   │   ├── about.html                         # Trang Giới thiệu nền tảng
│   │   ├── admin-login.html                   # Cổng đăng nhập Quản trị viên
│   │   ├── admin.html                         # Trang Quản trị hệ thống (9 phân hệ kèm Báo cáo & Thống kê)
│   │   ├── cart.html                          # Trang Giỏ hàng
│   │   ├── checkout.html                      # Trang Thanh toán & VietQR
│   │   ├── contact.html                       # Trang Liên hệ & Hỗ trợ
│   │   ├── course-detail.html                 # Trang Chi tiết khóa học & Đánh giá
│   │   ├── courses.html                       # Trang Danh sách 55 khóa học & Bộ lọc
│   │   ├── login.html                         # Trang Đăng nhập Học viên & Quên mật khẩu OTP
│   │   ├── my-courses.html                    # Trang Khóa học của tôi, Chứng nhận & Đơn hàng
│   │   ├── profile.html                       # Trang Hồ sơ cá nhân, cập nhật mật khẩu & Yêu thích
│   │   └── register.html                      # Trang Đăng ký tài khoản Học viên
│   └── js/
│       ├── about.js                           # Đồng bộ số liệu thống kê trang Giới thiệu
│       ├── admin-login.js                     # Xử lý đăng nhập riêng cho Quản trị viên
│       ├── admin.js                           # Điều khiển 9 phân hệ Quản trị, biểu đồ cột–đường & xuất CSV
│       ├── auth.js                            # Header dùng chung, tìm kiếm, đăng nhập Google 1 chạm & đa phiên
│       ├── cart.js                            # Xử lý giỏ hàng (EDU_CART_ITEMS)
│       ├── checkout.js                        # Tính tổng tiền, mã giảm giá & tạo VietQR
│       ├── contact.js                         # Kiểm tra biểu mẫu Liên hệ & lưu EDU_CONTACTS
│       ├── course-detail.js                   # Chi tiết khóa học, video học thử & đánh giá
│       ├── courses.js                         # Hiển thị, tìm kiếm, lọc, sắp xếp & phân trang
│       ├── data.js                            # Dữ liệu khởi tạo 55 khóa học (EDU_COURSES)
│       ├── home.js                            # Hiển thị danh mục & 4 khu vực khóa học trang chủ
│       ├── login.js                           # Đăng nhập học viên & quên mật khẩu OTP (EmailJS)
│       ├── my-courses.js                      # Tiến độ học tập, chứng nhận & lịch sử đơn hàng
│       ├── profile.js                         # Hiển thị, cập nhật hồ sơ/mật khẩu & danh sách yêu thích
│       ├── register.js                        # Đăng ký tài khoản học viên mới
│       └── storage.js                         # Lớp lưu trữ an toàn LocalStorage & chống XSS
└── thesis/
    ├── abs/
    │   ├── .gitkeep
    │   ├── csn-slide.pptx                     # Slide thuyết trình báo cáo đồ án
    │   └── poster-educourses.png              # Poster EduCourses bản ảnh (2400×3600 px, tỷ lệ 60×90 cm)
    ├── doc/
    │   ├── .gitkeep
    │   ├── baocao_CSN.docx                    # Quyển báo cáo Đồ án Cơ sở ngành (Word)
    │   ├── baocaotiendo.docx                  # Báo cáo tiến độ (bản lưu Word)
    │   └── decuongchitiet.docx                # Đề cương chi tiết đồ án (Word)
    ├── html/
    │   └── .gitkeep
    ├── pdf/
    │   ├── .gitkeep
    │   ├── baocao_CSN.pdf                     # Quyển báo cáo Đồ án Cơ sở ngành (PDF)
    │   ├── decuongchitiet_hotheloc.pdf        # Đề cương chi tiết đồ án (PDF)
    │   └── poster-educourses.pdf              # Poster EduCourses chuẩn in 60×90 cm hướng đứng (PDF)
    └── refs/
        ├── .gitkeep
        ├── Bootstrap 5 Tutorial.pdf
        ├── CSS Flexbox (Flexible Box Layout).pdf
        ├── CSS Grid Layout.pdf
        ├── CSS Media Queries.pdf
        ├── CSS Responsive Web Design.pdf
        ├── Git.pdf
        ├── HTML Semantic Elements.pdf
        ├── IEEE-2019-Li-Zhang-Responsive-Web-HTML5-CSS3.pdf
        ├── IJRBS-2022-Miya-Govender-UX-UI-Online-Learning.pdf
        ├── IRJET-V8I6597.pdf
        ├── JavaScript HTML DOM.pdf
        ├── JavaScript JSON.pdf
        ├── JPCS-2021-Sholeh-Black-Box-Testing-BVA-EP.pdf
        ├── Responsive Web Design – A List Apart.pdf
        └── Web Storage API.pdf
```

## 6. Hướng dẫn chạy dự án cục bộ

### 6.1. Khởi chạy website

1. Sao chép mã nguồn về máy:

   ```bash
   git clone https://github.com/holoc2021tv/csn-da24ttc-hotheloc-webbankhoahoc-frontend.git
   ```

2. Mở thư mục dự án bằng **Visual Studio Code**.
3. Cài tiện ích **Live Server**, nhấp chuột phải vào `index.html` ở thư mục gốc và chọn **Open with Live Server** (mặc định mở tại `http://127.0.0.1:5500`). Nên chạy qua Live Server hoặc GitHub Pages để trình phát video YouTube nhúng hoạt động trực tiếp trên trang.
4. Để đặt lại dữ liệu mẫu về trạng thái mặc định gồm 55 khóa học, mở **DevTools (F12) → Application → Local Storage**, xóa các khóa bắt đầu bằng `EDU_`, rồi tải lại trang.

### 6.2. Cấu hình gửi mã OTP qua EmailJS (tùy chọn)

Tính năng gửi mã OTP khôi phục mật khẩu học viên về Gmail trên `src/html/login.html` đã được cấu hình sẵn trong `src/js/login.js` (`CAU_HINH_EMAILJS_OTP`) để phục vụ chạy thử trực tiếp. Nếu triển khai bằng tài khoản **EmailJS** riêng, thay 3 thông số (`serviceId`, `templateId`, `publicKey`) trong đối tượng này và bật giới hạn **Allowed Domains** trong bảng điều khiển EmailJS để bảo vệ hạn mức 200 thư/tháng của gói miễn phí.

