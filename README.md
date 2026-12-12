# Đồ án Cơ sở ngành: Thiết kế giao diện website bán khóa học EduCourses

- **Sinh viên thực hiện:** Hồ Thế Lộc
- **Mã số sinh viên:** 110124109
- **Lớp:** DA24TTC
- **Điện thoại/Zalo:** 0372765126
- **Email:** holoc2021.tv@gmail.com
- **Giảng viên hướng dẫn:** ThS. Phạm Minh Đương
- **Đơn vị:** Khoa Công nghệ Thông tin, Trường Kỹ thuật và Công nghệ, Đại học Trà Vinh

## 1. Giới thiệu đề tài

Đề tài tập trung thiết kế và cài đặt giao diện front-end cho website bán khóa học trực tuyến **EduCourses**. Hệ thống mô phỏng các luồng thao tác phía trình duyệt dành cho người học và quản trị viên:

- Duyệt 55 khóa học thuộc sáu chuyên ngành: Frontend, JavaScript, Database, Công cụ, Phân tích hệ thống và Kỹ năng mềm; với ba cấp độ: Cơ bản, Trung cấp và Nâng cao.
- Tìm kiếm theo từ khóa, lọc theo chuyên ngành, cấp độ và học phí; sắp xếp kết quả.
- Xem chi tiết khóa học, xem video học thử trên YouTube, đánh giá khóa học từ một đến năm sao và lưu khóa học vào danh sách yêu thích.
- Quản lý giỏ hàng, thông tin người nhận và địa chỉ; áp dụng mã giảm giá (`TVU2026`, `EDU50K`); mô phỏng thanh toán bằng VietQR, ví điện tử hoặc chuyển khoản ngân hàng.
- Quản lý hồ sơ cá nhân, theo dõi khóa học đã kích hoạt và tra cứu lịch sử đơn hàng.
- Gửi biểu mẫu liên hệ và sử dụng trang quản trị Admin Dashboard để quản lý khóa học, đơn hàng, tài khoản, danh mục, mã giảm giá và đánh giá; đồng thời xem biểu đồ doanh thu theo ngày, tuần, quý hoặc năm.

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
│   └── BAO CAO TIEN DO 2026.doc               # Báo cáo tiến độ đồ án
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
    │   └── .gitkeep
    ├── doc/
    │   ├── .gitkeep
    │   └── decuongchitiet.docx                # Đề cương chi tiết đồ án
    ├── html/
    │   └── .gitkeep
    ├── pdf/
    │   ├── .gitkeep
    │   └── HoTheLoc.pdf                       # Bản PDF đề cương đã duyệt
    └── refs/
        ├── .gitkeep
        ├── Bootstrap 5 Tutorial.pdf
        ├── CSS Flexbox (Flexible Box Layout).pdf
        ├── CSS Grid Layout.pdf
        ├── CSS Media Queries.pdf
        ├── CSS Responsive Web Design.pdf
        ├── Git.pdf
        ├── HTML Semantic Elements.pdf
        ├── IRJET-V8I6597.pdf
        ├── JavaScript HTML DOM.pdf
        ├── JavaScript JSON.pdf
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

Để kích hoạt tính năng gửi mã OTP khôi phục mật khẩu học viên về Gmail thật trên `src/html/login.html`, mở `src/js/login.js` và điền 3 thông số từ tài khoản **EmailJS** miễn phí của bạn vào đối tượng `CAU_HINH_EMAILJS_OTP`:

```javascript
var CAU_HINH_EMAILJS_OTP = {
    serviceId: 'service_xxxxx',
    templateId: 'template_xxxxx',
    publicKey: 'your_public_key'
};
```

