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
- **Công cụ phát triển và triển khai:** Visual Studio Code, Git, GitHub và GitHub Pages.

## 4. Phạm vi và giới hạn kỹ thuật

- Dự án triển khai giao diện và mô phỏng nghiệp vụ phía trình duyệt (client-side).
- Dự án không có máy chủ backend, không kết nối cơ sở dữ liệu phía máy chủ và không tích hợp cổng thanh toán thực tế.
- Các tên công nghệ như ReactJS, Vue.js, TypeScript, Node.js, MySQL và MongoDB trong `src/js/data.js` là tên khóa học mẫu, không phải công nghệ dùng để xây dựng website.

## 5. Cây thư mục

Danh sách dưới đây phản ánh các tệp hiện có trong kho mã nguồn. Các dòng `KH01`–`KH55` là ký hiệu rút gọn cho các tệp có số thứ tự tương ứng.

```text
csn-da24ttc-hotheloc-webbankhoahoc-frontend/
├── README.md
├── index.html
├── docker/
│   └── .gitkeep
├── progress-report/
│   ├── .gitkeep
│   └── BAO CAO TIEN DO 2026.doc
├── setup/
│   └── .gitkeep
├── soft/
│   └── .gitkeep
├── src/
│   ├── assets/
│   │   └── images/
│   │       ├── banner-1.jpg
│   │       ├── banner-2.jpg
│   │       ├── banner-3.jpg
│   │       ├── KH01.jpg … KH55.jpg
│   │       ├── KH01.pdf … KH55.pdf
│   │       └── logo-chinh.svg
│   ├── css/
│   │   └── style.css
│   ├── html/
│   │   ├── about.html
│   │   ├── admin-login.html
│   │   ├── admin.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── contact.html
│   │   ├── course-detail.html
│   │   ├── courses.html
│   │   ├── login.html
│   │   ├── my-courses.html
│   │   ├── profile.html
│   │   └── register.html
│   └── js/
│       ├── about.js
│       ├── admin-login.js
│       ├── admin.js
│       ├── auth.js
│       ├── cart.js
│       ├── checkout.js
│       ├── contact.js
│       ├── course-detail.js
│       ├── courses.js
│       ├── data.js
│       ├── home.js
│       ├── login.js
│       ├── my-courses.js
│       ├── profile.js
│       ├── register.js
│       └── storage.js
└── thesis/
    ├── abs/
    │   └── .gitkeep
    ├── doc/
    │   ├── .gitkeep
    │   └── decuongchitiet.docx
    ├── html/
    │   └── .gitkeep
    ├── pdf/
    │   ├── .gitkeep
    │   └── HoTheLoc.pdf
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

1. Sao chép mã nguồn về máy:

   ```bash
   git clone https://github.com/holoc2021tv/csn-da24ttc-hotheloc-webbankhoahoc-frontend.git
   ```

2. Mở thư mục dự án bằng **Visual Studio Code**.
3. Cài tiện ích **Live Server**, nhấp chuột phải vào `index.html` ở thư mục gốc và chọn **Open with Live Server**. Trang chủ thường được mở tại `http://127.0.0.1:5500`. Có thể dùng Live Server hoặc GitHub Pages để trình phát video YouTube nhúng hoạt động trực tiếp trên trang.
4. Để đặt lại dữ liệu mẫu về trạng thái mặc định gồm 55 khóa học, mở **DevTools (F12) → Application → Local Storage**, xóa các khóa bắt đầu bằng `EDU_`, rồi tải lại trang.
