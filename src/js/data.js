/**
 * TỆP: src/js/data.js
 * NHIỆM VỤ: Lưu dữ liệu khởi tạo 55 khóa học (EDU_COURSES) và ghi nhận lượt xem, lượt bấm, lượt mua.
 */

var KHOA_LUU_KHOA_HOC = 'EDU_COURSES';
var KHOA_LUU_PHIEN_BAN_DU_LIEU = 'EDU_DATA_SCHEMA_VERSION';
var PHIEN_BAN_DU_LIEU_HIEN_TAI = 'REAL_DATA_V9';

// Danh sach 55 khoa hoc voi chi so ban dau bang 0 (chi tang theo tuong tac thuc te)
var DANH_SACH_KHOA_HOC_GOC = [
    {
        "id": "KH01",
        "title": "Lập trình Web chuẩn Responsive với Bootstrap 5",
        "category": "Frontend",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 799000,
        "salePrice": 399000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH01.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": true,
        "duration": "13 giờ học",
        "lessonsCount": 25,
        "description": "Làm chủ hệ thống Grid System và các Component của Bootstrap 5.3 để thiết kế giao diện đa thiết bị chuẩn doanh nghiệp.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/g5QjTqvXf4A?si=3NuxvTVLwqdN2HiJ"
    },
    {
        "id": "KH02",
        "title": "CSS3 hiện đại: Flexbox và CSS Grid thực chiến",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 550000,
        "salePrice": 299000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH02.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "14 giờ học",
        "lessonsCount": 26,
        "description": "Xây dựng bố cục website phức tạp, linh hoạt bằng các kỹ thuật CSS3, CSS Variables và Animation mới nhất.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH03",
        "title": "HTML5 ngữ nghĩa & tối ưu SEO On-Page chuẩn W3C",
        "category": "Frontend",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 450000,
        "salePrice": 249000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH03.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "15 giờ học",
        "lessonsCount": 27,
        "description": "Sử dụng đúng cấu trúc thẻ ngữ nghĩa HTML5 giúp tăng điểm khả năng tiếp cận và thứ hạng tìm kiếm Google.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH04",
        "title": "Thiết kế giao diện UI/UX trên Figma cho Web Developer",
        "category": "Frontend",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 850000,
        "salePrice": 449000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH04.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "16 giờ học",
        "lessonsCount": 28,
        "description": "Chuyển đổi bản vẽ Wireframe và Prototype từ Figma sang mã nguồn HTML/CSS chuẩn xác từng pixel.",
        "level": "Cơ bản",
        "videoUrl": "https://www.youtube.com/watch?v=hMwoL5-i7Pc",
        "roadmap": [
            "Giai đoạn 1: Làm quen Figma & Tư duy UI/UX (7 bài)",
            "Giai đoạn 2: Frame, Auto Layout & Components (8 bài)",
            "Giai đoạn 3: Design System & Prototype Tương Tác (7 bài)",
            "Giai đoạn 4: Bàn giao Dev & Xuất mã HTML/CSS (6 bài)"
        ],
        "lessons": [
            { "title": "Bài 1: Tổng quan giao diện Figma và quy trình UI/UX cho Developer", "videoUrl": "https://www.youtube.com/watch?v=hMwoL5-i7Pc", "isPreview": true },
            { "title": "Bài 2: Cài đặt Figma Desktop, quản lý Workspace và Team", "videoUrl": "https://www.youtube.com/watch?v=HPXoyMjODvc", "isPreview": false },
            { "title": "Bài 3: Làm chủ Frame, Grid System và Responsive Breakpoints", "videoUrl": "https://www.youtube.com/watch?v=b0aCQgtgW-g", "isPreview": false },
            { "title": "Bài 4: Thao tác Shape, Pen Tool và Vector cơ bản", "videoUrl": "https://www.youtube.com/watch?v=ZCQpa6YzCzU", "isPreview": false },
            { "title": "Bài 5: Typography, hệ thống phân cấp chữ và Font Pairing", "videoUrl": "https://www.youtube.com/watch?v=DeW8HQm66yg", "isPreview": false },
            { "title": "Bài 6: Color Styles, Contrast WCAG và phối màu giao diện Web", "videoUrl": "https://www.youtube.com/watch?v=wUoyP4GH258", "isPreview": false },
            { "title": "Bài 7: Thực hành dựng Wireframe trang chủ EduCourses", "videoUrl": "https://www.youtube.com/watch?v=3JXHzBGOaH4", "isPreview": false },
            { "title": "Bài 8: Auto Layout căn chỉnh khoảng cách chuẩn CSS Flexbox", "videoUrl": "https://www.youtube.com/watch?v=Dz1MzK1oTu8", "isPreview": false },
            { "title": "Bài 9: Constraints và Resize hành vi co giãn đa màn hình", "videoUrl": "https://www.youtube.com/watch?v=9S9I530rEgE", "isPreview": false },
            { "title": "Bài 10: Xây dựng Component tái sử dụng (Button, Badge, Card)", "videoUrl": "https://www.youtube.com/watch?v=B2wAzEy4ywY", "isPreview": false },
            { "title": "Bài 11: Variants và Component Properties nâng cao", "videoUrl": "https://www.youtube.com/watch?v=YGjyo2eMds0", "isPreview": false },
            { "title": "Bài 12: Quản lý Icon SVG và tối ưu Asset cho Frontend", "videoUrl": "https://www.youtube.com/watch?v=-WV8l7hPIy0", "isPreview": false },
            { "title": "Bài 13: Thiết kế Navbar, Hero Banner và Search Bar", "videoUrl": "https://www.youtube.com/watch?v=7ddwWITPq5U", "isPreview": false },
            { "title": "Bài 14: Thiết kế Card khóa học, Grid 4 cột và Bộ lọc Sidebar", "videoUrl": "https://www.youtube.com/watch?v=C_3hVE8_i9M", "isPreview": false },
            { "title": "Bài 15: Thực hành hoàn thiện trang Danh sách & Chi tiết khóa học", "videoUrl": "https://www.youtube.com/watch?v=JU29ZztcUk4", "isPreview": false },
            { "title": "Bài 16: Xây dựng Design Tokens (Colors, Spacing, Shadows)", "videoUrl": "https://www.youtube.com/watch?v=ijYhA0zO2e8", "isPreview": false },
            { "title": "Bài 17: Figma Variables cho Light/Dark Mode và Responsive", "videoUrl": "https://www.youtube.com/watch?v=jDXZ_9w2OlE", "isPreview": false },
            { "title": "Bài 18: Tạo Prototype tương tác, Smart Animate và Overlay", "videoUrl": "https://www.youtube.com/watch?v=YX7AgBPLcvA", "isPreview": false },
            { "title": "Bài 19: Thiết kế luồng Giỏ hàng & Thanh toán VietQR", "videoUrl": "https://www.youtube.com/watch?v=mngISPPTVbM", "isPreview": false },
            { "title": "Bài 20: Thiết kế trang Đăng nhập, Đăng ký và Hồ sơ cá nhân", "videoUrl": "https://www.youtube.com/watch?v=jVuJs-BxSW0", "isPreview": false },
            { "title": "Bài 21: Kiểm thử trải nghiệm người dùng (Usability Testing)", "videoUrl": "https://www.youtube.com/watch?v=aTFGQeaMWRM", "isPreview": false },
            { "title": "Bài 22: Sử dụng Plugin hữu ích (Unsplash, Iconify, Contrast)", "videoUrl": "https://www.youtube.com/watch?v=CZgh45WOVUo", "isPreview": false },
            { "title": "Bài 23: Tổ chức file Figma chuyên nghiệp & đặt tên Layer chuẩn Dev", "videoUrl": "https://www.youtube.com/watch?v=q9GIsk5vvFk", "isPreview": false },
            { "title": "Bài 24: Dev Mode: Inspect CSS, khoảng cách và Export ảnh chuẩn", "videoUrl": "https://www.youtube.com/watch?v=WJbIZ1FPQXE", "isPreview": false },
            { "title": "Bài 25: Chuyển thiết kế Figma sang HTML5 & Bootstrap 5.3", "videoUrl": "https://www.youtube.com/watch?v=vhLRujed7P4", "isPreview": false },
            { "title": "Bài 26: Cắt CSS Variables, Flexbox và CSS Grid từ bản vẽ", "videoUrl": "https://www.youtube.com/watch?v=hy3z1XEtLEk", "isPreview": false },
            { "title": "Bài 27: Kiểm tra Pixel-Perfect & Responsive trên đa thiết bị", "videoUrl": "https://www.youtube.com/watch?v=9RWuMeEIncE", "isPreview": false },
            { "title": "Bài 28: Tổng kết đồ án Figma UI/UX & Bàn giao sản phẩm hoàn chỉnh", "videoUrl": "https://www.youtube.com/watch?v=Dv1cPVif-BI", "isPreview": false }
        ]
    },
    {
        "id": "KH05",
        "title": "Xây dựng Landing Page chuyển đổi cao với Bootstrap 5",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 500000,
        "salePrice": 279000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH05.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": false,
        "duration": "17 giờ học",
        "lessonsCount": 29,
        "description": "Thực hành thiết kế 5 mẫu Landing Page thương mại điện tử và khóa học trực tuyến tốc độ tải nhanh.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH06",
        "title": "Kiến trúc CSS Variables & hệ thống Design Token",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 600000,
        "salePrice": 329000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH06.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "18 giờ học",
        "lessonsCount": 30,
        "description": "Tổ chức hệ thống biến màu sắc, khoảng cách và chữ viết giúp đổi giao diện toàn trang chỉ với một dòng code.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH07",
        "title": "Lập trình giao diện ReactJS cơ bản cho người mới",
        "category": "Frontend",
        "instructor": "ThS. Phạm Quốc F",
        "originalPrice": 950000,
        "salePrice": 499000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH07.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": false,
        "duration": "19 giờ học",
        "lessonsCount": 31,
        "description": "Làm quen với tư duy Component, Props, State và Hooks để phát triển ứng dụng Single Page Application.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH08",
        "title": "Phát triển ứng dụng Web với Vue.js 3 toàn tập",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 890000,
        "salePrice": 459000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH08.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "20 giờ học",
        "lessonsCount": 32,
        "description": "Xây dựng giao diện tương tác thời gian thực với Composition API và Vue Router.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH09",
        "title": "Tối ưu hóa tốc độ tải trang & Core Web Vitals",
        "category": "Frontend",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 620000,
        "salePrice": 349000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH09.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "21 giờ học",
        "lessonsCount": 33,
        "description": "Phân tích hiệu năng bằng Google Lighthouse, tối ưu hình ảnh, lazy loading và giảm thiểu điểm nghẽn render.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH10",
        "title": "Thiết kế Web đa thiết bị Mobile-First thực chiến",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 580000,
        "salePrice": 299000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH10.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "22 giờ học",
        "lessonsCount": 34,
        "description": "Áp dụng chiến lược Mobile-First và Media Queries để hiển thị mượt mà trên điện thoại, máy tính bảng và PC.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH11",
        "title": "Lập trình giao diện thương mại điện tử chuẩn doanh nghiệp",
        "category": "Frontend",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 820000,
        "salePrice": 420000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH11.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "23 giờ học",
        "lessonsCount": 35,
        "description": "Xây dựng trọn bộ giao diện trang chủ, bộ lọc sản phẩm, giỏ hàng và thanh toán trực tuyến.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH12",
        "title": "JavaScript thuần (Vanilla JS) và DOM toàn diện",
        "category": "JavaScript",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 990000,
        "salePrice": 499000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH12.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": true,
        "duration": "24 giờ học",
        "lessonsCount": 36,
        "description": "Nắm vững cách thao tác DOM, xử lý sự kiện, Regex validation và quản lý dữ liệu trình duyệt với LocalStorage.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH13",
        "title": "Làm chủ ES6+ và lập trình bất đồng bộ Async/Await",
        "category": "JavaScript",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 750000,
        "salePrice": 389000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH13.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "25 giờ học",
        "lessonsCount": 37,
        "description": "Hiểu sâu về Arrow Function, Destructuring, Modules, Promise, Fetch API và cơ chế Event Loop.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH14",
        "title": "Quản lý trạng thái ứng dụng với Web Storage API",
        "category": "JavaScript",
        "instructor": "ThS. Vũ Thành G",
        "originalPrice": 480000,
        "salePrice": 259000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH14.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "26 giờ học",
        "lessonsCount": 38,
        "description": "Ứng dụng LocalStorage để xây dựng giỏ hàng, lịch sử đơn hàng và phiên đăng nhập.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH15",
        "title": "Cấu trúc dữ liệu và giải thuật trên JavaScript",
        "category": "JavaScript",
        "instructor": "TS. Đặng Quốc H",
        "originalPrice": 890000,
        "salePrice": 449000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH15.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "27 giờ học",
        "lessonsCount": 39,
        "description": "Rèn luyện tư duy thuật toán tìm kiếm, sắp xếp, đệ quy và xử lý mảng đối tượng lớn trên Front-end.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH16",
        "title": "Xử lý biểu thức chính quy (Regex) & kiểm duyệt Form",
        "category": "JavaScript",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 420000,
        "salePrice": 219000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH16.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "28 giờ học",
        "lessonsCount": 40,
        "description": "Thiết lập các bộ lọc kiểm tra số điện thoại 10 số, email, mật khẩu mạnh và mã Captcha chống spam.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH17",
        "title": "Lập trình hướng đối tượng (OOP) trong JavaScript",
        "category": "JavaScript",
        "instructor": "ThS. Vũ Thành G",
        "originalPrice": 680000,
        "salePrice": 359000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH17.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "29 giờ học",
        "lessonsCount": 41,
        "description": "Áp dụng Class, Prototype, Kế thừa và Đóng gói để tổ chức mã nguồn JavaScript rõ ràng, dễ mở rộng.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH18",
        "title": "Lập trình TypeScript thực chiến cho dự án lớn",
        "category": "JavaScript",
        "instructor": "ThS. Phạm Quốc F",
        "originalPrice": 850000,
        "salePrice": 439000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH18.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "12 giờ học",
        "lessonsCount": 42,
        "description": "Kiểm soát kiểu dữ liệu chặt chẽ, Interface và Generics giúp hạn chế tối đa lỗi runtime khi chạy ứng dụng.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH19",
        "title": "Xây dựng RESTful API Client với Fetch & Axios",
        "category": "JavaScript",
        "instructor": "ThS. Vũ Thành G",
        "originalPrice": 540000,
        "salePrice": 289000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH19.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "13 giờ học",
        "lessonsCount": 43,
        "description": "Giao tiếp dữ liệu JSON với máy chủ, xử lý mã lỗi HTTP, phân trang và tìm kiếm trực tiếp.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH20",
        "title": "Tối ưu hóa bộ nhớ & hiệu năng DOM trong Vanilla JS",
        "category": "JavaScript",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 640000,
        "salePrice": 339000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH20.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "14 giờ học",
        "lessonsCount": 44,
        "description": "Sử dụng Event Delegation, Debounce, Throttle và DocumentFragment để tăng tốc độ phản hồi giao diện.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH21",
        "title": "Thực hành 15 dự án mini bằng JavaScript thuần",
        "category": "JavaScript",
        "instructor": "ThS. Vũ Thành G",
        "originalPrice": 720000,
        "salePrice": 379000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH21.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "15 giờ học",
        "lessonsCount": 45,
        "description": "Tự tay lập trình ứng dụng Todo List, Giỏ hàng, Máy tính, Đồng hồ bấm giờ, Trình phát video và Quiz.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH22",
        "title": "Thiết kế cơ sở dữ liệu quan hệ và truy vấn SQL",
        "category": "Database",
        "instructor": "ThS. Hoàng Văn E",
        "originalPrice": 650000,
        "salePrice": 349000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH22.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "16 giờ học",
        "lessonsCount": 46,
        "description": "Phân tích, chuẩn hóa cơ sở dữ liệu 3NF và tối ưu hóa các câu lệnh truy vấn SELECT, JOIN, GROUP BY.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH23",
        "title": "Hệ quản trị cơ sở dữ liệu MySQL từ cơ bản đến nâng cao",
        "category": "Database",
        "instructor": "ThS. Hoàng Văn E",
        "originalPrice": 720000,
        "salePrice": 379000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH19.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": false,
        "duration": "17 giờ học",
        "lessonsCount": 47,
        "description": "Thiết lập bảng, khóa ngoại, Index, View, Stored Procedure và Trigger cho website thương mại điện tử.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH24",
        "title": "Lập trình T-SQL & quản trị Microsoft SQL Server",
        "category": "Database",
        "instructor": "TS. Nguyễn Hữu I",
        "originalPrice": 840000,
        "salePrice": 429000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH24.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "18 giờ học",
        "lessonsCount": 48,
        "description": "Quản lý giao dịch (Transaction), phân quyền bảo mật, sao lưu phục hồi và tối ưu hóa truy vấn SQL Server.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH25",
        "title": "Cơ sở dữ liệu NoSQL với MongoDB cho ứng dụng Web",
        "category": "Database",
        "instructor": "ThS. Trần Minh K",
        "originalPrice": 690000,
        "salePrice": 359000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH16.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "19 giờ học",
        "lessonsCount": 49,
        "description": "Lưu trữ tài liệu dạng JSON/BSON, thiết kế Schema linh hoạt và thực hiện Aggregation Pipeline.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH26",
        "title": "Quản trị PostgreSQL & tối ưu hóa chỉ mục (Indexing)",
        "category": "Database",
        "instructor": "TS. Nguyễn Hữu I",
        "originalPrice": 880000,
        "salePrice": 459000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH26.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "20 giờ học",
        "lessonsCount": 50,
        "description": "Khai thác sức mạnh của PostgreSQL cho các hệ thống dữ liệu lớn, phân tích Execution Plan.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH27",
        "title": "Thiết kế cấu trúc JSON & đồng bộ LocalStorage hiệu quả",
        "category": "Database",
        "instructor": "ThS. Hoàng Văn E",
        "originalPrice": 420000,
        "salePrice": 229000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH27.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "21 giờ học",
        "lessonsCount": 51,
        "description": "Mô hình hóa các bảng Khóa học, Người dùng, Giỏ hàng và Đơn hàng ngay trên trình duyệt bằng JSON.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH28",
        "title": "Phân tích dữ liệu kinh doanh với SQL thực chiến",
        "category": "Database",
        "instructor": "ThS. Hoàng Văn E",
        "originalPrice": 660000,
        "salePrice": 349000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH28.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "22 giờ học",
        "lessonsCount": 52,
        "description": "Viết truy vấn thống kê doanh thu theo tháng, sản phẩm bán chạy và tỷ lệ giữ chân khách hàng.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH29",
        "title": "Cơ sở dữ liệu đám mây Firebase Realtime & Firestore",
        "category": "Database",
        "instructor": "ThS. Trần Minh K",
        "originalPrice": 620000,
        "salePrice": 329000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH29.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "23 giờ học",
        "lessonsCount": 53,
        "description": "Tích hợp cơ sở dữ liệu đám mây thời gian thực và xác thực người dùng cho ứng dụng Front-end.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH30",
        "title": "Bảo mật cơ sở dữ liệu & phòng chống SQL Injection",
        "category": "Database",
        "instructor": "TS. Nguyễn Hữu I",
        "originalPrice": 740000,
        "salePrice": 389000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH30.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "24 giờ học",
        "lessonsCount": 24,
        "description": "Nhận diện lỗ hổng bảo mật trong truy vấn dữ liệu và áp dụng Prepared Statements an toàn.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH31",
        "title": "Tối ưu bộ nhớ đệm với Redis cho hệ thống lớn",
        "category": "Database",
        "instructor": "ThS. Trần Minh K",
        "originalPrice": 790000,
        "salePrice": 419000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH19.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "25 giờ học",
        "lessonsCount": 25,
        "description": "Tăng tốc độ đọc dữ liệu gấp 10 lần bằng cơ chế Caching Key-Value trên bộ nhớ RAM.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH32",
        "title": "Quản lý mã nguồn chuyên nghiệp với Git & GitHub",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 350000,
        "salePrice": 199000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH27.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "26 giờ học",
        "lessonsCount": 26,
        "description": "Thành thạo quy trình quản lý phiên bản, phân nhánh (Branching), Pull Request và làm việc nhóm trên GitHub.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH33",
        "title": "Làm chủ Visual Studio Code & bộ phím tắt tăng tốc Code",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 320000,
        "salePrice": 169000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH03.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": false,
        "duration": "27 giờ học",
        "lessonsCount": 27,
        "description": "Cấu hình Extensions, Prettier, ESLint, Live Server và kỹ thuật Debug JavaScript trực tiếp trên VS Code.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH34",
        "title": "Triển khai Website tĩnh lên GitHub Pages, Vercel & Netlify",
        "category": "Công cụ",
        "instructor": "ThS. Lâm Gia L",
        "originalPrice": 380000,
        "salePrice": 199000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH20.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "28 giờ học",
        "lessonsCount": 28,
        "description": "Đưa đồ án website Front-end lên môi trường Internet miễn phí kèm tên miền tùy chỉnh và chứng chỉ HTTPS.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH35",
        "title": "Kiểm thử giao diện & gỡ lỗi với Chrome DevTools",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 450000,
        "salePrice": 239000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH26.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "29 giờ học",
        "lessonsCount": 29,
        "description": "Sử dụng tab Elements, Console, Network và Application để kiểm tra LocalStorage và sửa lỗi CSS/JS.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH36",
        "title": "Đóng gói ứng dụng Web với Docker cơ bản",
        "category": "Công cụ",
        "instructor": "ThS. Lâm Gia L",
        "originalPrice": 680000,
        "salePrice": 359000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH36.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "12 giờ học",
        "lessonsCount": 30,
        "description": "Viết Dockerfile và docker-compose để đóng gói môi trường chạy web đồng nhất trên mọi máy tính.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH37",
        "title": "Kiểm thử API tự động với Postman cho lập trình viên",
        "category": "Công cụ",
        "instructor": "ThS. Lâm Gia L",
        "originalPrice": 490000,
        "salePrice": 259000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH09.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "13 giờ học",
        "lessonsCount": 31,
        "description": "Xây dựng bộ Collection kiểm thử API, biến môi trường và viết kịch bản kiểm tra phản hồi JSON.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH38",
        "title": "Quản lý gói NPM & công cụ đóng gói Vite hiện đại",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Quốc F",
        "originalPrice": 520000,
        "salePrice": 279000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH08.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "14 giờ học",
        "lessonsCount": 32,
        "description": "Tối ưu hóa quy trình build, nén file CSS/JS và quản lý thư viện bên thứ ba trong dự án Front-end.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH39",
        "title": "Tự động hóa quy trình kiểm thử với GitHub Actions",
        "category": "Công cụ",
        "instructor": "ThS. Lâm Gia L",
        "originalPrice": 640000,
        "salePrice": 339000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH18.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "15 giờ học",
        "lessonsCount": 33,
        "description": "Thiết lập đường ống CI/CD tự động kiểm tra lỗi cú pháp HTML/CSS/JS mỗi khi đẩy code lên GitHub.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH40",
        "title": "Sử dụng Linux Terminal & Bash Shell cho sinh viên CNTT",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 440000,
        "salePrice": 229000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH40.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "16 giờ học",
        "lessonsCount": 34,
        "description": "Thành thạo các câu lệnh dòng lệnh quản lý thư mục, phân quyền file và thao tác máy chủ từ xa.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH41",
        "title": "Kỹ năng viết tài liệu kỹ thuật & báo cáo đồ án bằng Markdown/Word",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 350000,
        "salePrice": 179000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH41.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "17 giờ học",
        "lessonsCount": 35,
        "description": "Chuẩn hóa file README.md chuyên nghiệp và trình bày quyển báo cáo đồ án cơ sở ngành chuẩn ISO.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH42",
        "title": "Phân tích và thiết kế hệ thống thông tin hiện đại",
        "category": "Phân tích hệ thống",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 700000,
        "salePrice": 390000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH28.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": false,
        "duration": "18 giờ học",
        "lessonsCount": 36,
        "description": "Phương pháp khảo sát nghiệp vụ, xây dựng mô hình dữ liệu và thiết kế kiến trúc hệ thống phần mềm.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH43",
        "title": "Đặc tả yêu cầu phần mềm (SRS) & phân tích nghiệp vụ BA",
        "category": "Phân tích hệ thống",
        "instructor": "ThS. Lê Thị M",
        "originalPrice": 780000,
        "salePrice": 419000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH43.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "19 giờ học",
        "lessonsCount": 37,
        "description": "Kỹ năng thu thập yêu cầu khách hàng, phân loại yêu cầu chức năng - phi chức năng và viết tài liệu SRS.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH44",
        "title": "Thiết kế sơ đồ UML: Use Case, Activity & Sequence Diagram",
        "category": "Phân tích hệ thống",
        "instructor": "ThS. Lê Thị M",
        "originalPrice": 640000,
        "salePrice": 339000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH44.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": false,
        "duration": "20 giờ học",
        "lessonsCount": 38,
        "description": "Thực hành vẽ các lược đồ UML chuẩn xác bằng Draw.io và StarUML cho chương 3 báo cáo đồ án.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH45",
        "title": "Quản lý dự án phần mềm theo mô hình Agile & Scrum",
        "category": "Phân tích hệ thống",
        "instructor": "TS. Đặng Quốc H",
        "originalPrice": 690000,
        "salePrice": 369000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH45.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "21 giờ học",
        "lessonsCount": 39,
        "description": "Tổ chức Product Backlog, lập kế hoạch Sprint hàng tuần và theo dõi tiến độ đồ án hiệu quả.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH46",
        "title": "Nhập môn lập trình Web HTML5 & CSS3 cho người mới (Miễn phí)",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 0,
        "salePrice": 0,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH46.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "8 giờ học",
        "lessonsCount": 16,
        "description": "Khóa học miễn phí giúp người mới bắt đầu nắm vững cấu trúc trang web HTML5, bố cục CSS3 và tự tay xây dựng trang giới thiệu cá nhân.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH47",
        "title": "Phân tích yêu cầu & thiết kế biểu đồ UML thực chiến",
        "category": "Phân tích hệ thống",
        "instructor": "ThS. Trần Thị B",
        "originalPrice": 499000,
        "salePrice": 249000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH47.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "10 giờ học",
        "lessonsCount": 20,
        "description": "Thực hành vẽ Use Case, Activity, Sequence và Class Diagram chuẩn quy trình phân tích thiết kế hệ thống thông tin.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH48",
        "title": "Kỹ năng phỏng vấn IT & xây dựng Portfolio chuyên nghiệp",
        "category": "Kỹ năng mềm",
        "instructor": "ThS. Lê Hoàng N",
        "originalPrice": 699000,
        "salePrice": 349000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH48.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "12 giờ học",
        "lessonsCount": 22,
        "description": "Hướng dẫn viết CV chuẩn kỹ thuật, trình bày dự án GitHub nổi bật và trả lời câu hỏi phỏng vấn thực tập/fresher tự tin.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH49",
        "title": "Kỹ năng tự học & quản lý thời gian cho sinh viên IT (Miễn phí)",
        "category": "Kỹ năng mềm",
        "instructor": "ThS. Lê Hoàng N",
        "originalPrice": 0,
        "salePrice": 0,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH30.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": false,
        "duration": "6 giờ học",
        "lessonsCount": 14,
        "description": "Khóa học miễn phí hướng dẫn phương pháp Pomodoro, ghi chú kiến thức lập trình và phân bổ thời gian làm đồ án hiệu quả.",
        "level": "Cơ bản",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH50",
        "title": "Kỹ năng thuyết trình & bảo vệ đồ án chuyên ngành",
        "category": "Kỹ năng mềm",
        "instructor": "ThS. Lê Hoàng N",
        "originalPrice": 450000,
        "salePrice": 199000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH09.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "9 giờ học",
        "lessonsCount": 18,
        "description": "Xây dựng slide báo cáo mạch lạc, demo sản phẩm trực tiếp tự tin và xử lý các câu hỏi phản biện từ hội đồng chấm đồ án.",
        "level": "Trung cấp",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH51",
        "title": "Làm việc nhóm Agile/Scrum & giao tiếp trong dự án phần mềm",
        "category": "Kỹ năng mềm",
        "instructor": "ThS. Phạm Văn P",
        "originalPrice": 599000,
        "salePrice": 299000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH51.jpg",
        "isFeatured": false,
        "isBestSeller": true,
        "isNew": true,
        "duration": "11 giờ học",
        "lessonsCount": 20,
        "description": "Thực hành quy trình Sprint Planning, Daily Meeting, Review & Retrospective cùng kỹ năng xử lý xung đột trong nhóm phát triển phần mềm.",
        "level": "Nâng cao",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH52",
        "title": "Thiết kế giao diện UI/UX thực chiến với Figma",
        "category": "Frontend",
        "instructor": "ThS. Lê Hoàng C",
        "originalPrice": 699000,
        "salePrice": 349000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH04.jpg",
        "isFeatured": true,
        "isBestSeller": false,
        "isNew": true,
        "duration": "14 giờ học",
        "lessonsCount": 26,
        "level": "Cơ bản",
        "description": "Làm chủ Auto Layout, Component, Design System và tạo Prototype tương tác hoàn chỉnh trên Figma cho Website & Mobile App.",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH53",
        "title": "Lập trình Backend với Node.js & Express.js cơ bản",
        "category": "JavaScript",
        "instructor": "ThS. Nguyễn Văn A",
        "originalPrice": 799000,
        "salePrice": 399000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH27.jpg",
        "isFeatured": true,
        "isBestSeller": true,
        "isNew": true,
        "duration": "16 giờ học",
        "lessonsCount": 30,
        "level": "Trung cấp",
        "description": "Xây dựng RESTful API chuẩn cấu trúc MVC, xử lý Middleware, xác thực JWT và kết nối cơ sở dữ liệu với Node.js & Express.js.",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH54",
        "title": "Tối ưu hóa hiệu năng Website & SEO kỹ thuật",
        "category": "Công cụ",
        "instructor": "ThS. Phạm Minh D",
        "originalPrice": 599000,
        "salePrice": 289000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH28.jpg",
        "isFeatured": false,
        "isBestSeller": false,
        "isNew": true,
        "duration": "10 giờ học",
        "lessonsCount": 18,
        "level": "Trung cấp",
        "description": "Cải thiện Core Web Vitals, tối ưu hình ảnh, lazy loading, cấu trúc thẻ ngữ nghĩa HTML5 và tăng điểm Lighthouse toàn diện.",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    },
    {
        "id": "KH55",
        "title": "Bảo mật ứng dụng Web cơ bản theo chuẩn OWASP Top 10",
        "category": "Phân tích hệ thống",
        "instructor": "TS. Đặng Quốc H",
        "originalPrice": 850000,
        "salePrice": 429000,
        "rating": 0,
        "ratingCount": 0,
        "views": 0,
        "clicks": 0,
        "purchases": 0,
        "image": "src/assets/images/KH55.jpg",
        "isFeatured": true,
        "isBestSeller": false,
        "isNew": true,
        "duration": "15 giờ học",
        "lessonsCount": 28,
        "level": "Nâng cao",
        "description": "Nhận diện và phòng chống XSS, CSRF, SQL Injection, rò rỉ dữ liệu người dùng và kiểm thử an toàn ứng dụng web hiện đại.",
        "videoUrl": "https://youtu.be/xD8KCogqtds"
    }
];

var KHOA_SAO_LUU_KHOA_HOC = 'EDU_COURSES_BACKUP';

function layChuoiNgayHomNay() {
    var thoiDiemHienTai = new Date();
    var nam = thoiDiemHienTai.getFullYear();
    var thang = thoiDiemHienTai.getMonth() + 1;
    var ngay = thoiDiemHienTai.getDate();

    var chuoiThang = thang < 10 ? '0' + thang : '' + thang;
    var chuoiNgay = ngay < 10 ? '0' + ngay : '' + ngay;
    return nam + '-' + chuoiThang + '-' + chuoiNgay;
}

function ghiNhatKyTuongTac(loaiSuKien, maKhoaHoc, giaTriSoTien) {
    var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_ANALYTICS_LOGS', true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return false;
    }

    var danhSachNhatKy = ketQuaDoc.duLieu.slice();
    var thoiDiemHienTai = new Date();
    var maNhatKy = typeof taoMaDuyNhat === 'function'
        ? taoMaDuyNhat('LOG_', danhSachNhatKy, 'id')
        : ('LOG_' + thoiDiemHienTai.getTime() + '_' + Math.floor(Math.random() * 1000));

    var nhatKyMoi = {
        id: maNhatKy,
        type: loaiSuKien,
        courseId: maKhoaHoc || '',
        amount: Number(giaTriSoTien || 0),
        dateISO: layChuoiNgayHomNay(),
        createdAt: thoiDiemHienTai.toLocaleString('vi-VN')
    };

    danhSachNhatKy.push(nhatKyMoi);
    return luuDuLieuJSON('EDU_ANALYTICS_LOGS', danhSachNhatKy);
}

function saoLuuDuLieuKhoaHoc(danhSachCu, phienBanCu) {
    var banSaoLuu = {
        version: phienBanCu || 'KHONG_XAC_DINH',
        backedUpAt: new Date().toLocaleString('vi-VN'),
        courses: danhSachCu
    };
    return luuDuLieuJSON(KHOA_SAO_LUU_KHOA_HOC, banSaoLuu);
}

function timKhoaHocGocTheoMa(maKhoaHoc) {
    for (var i = 0; i < DANH_SACH_KHOA_HOC_GOC.length; i++) {
        if (DANH_SACH_KHOA_HOC_GOC[i].id === maKhoaHoc) {
            return DANH_SACH_KHOA_HOC_GOC[i];
        }
    }
    return null;
}

function chuyenDoiDuLieuKhoaHoc(danhSachCu) {
    if (!Array.isArray(danhSachCu)) {
        return null;
    }

    var danhSachDaChuyenDoi = [];
    for (var i = 0; i < danhSachCu.length; i++) {
        var banGhiCu = danhSachCu[i];
        if (!banGhiCu || typeof banGhiCu !== 'object' || !banGhiCu.id || !banGhiCu.title) {
            continue;
        }

        var banGhiGoc = timKhoaHocGocTheoMa(String(banGhiCu.id));
        var banGhiMoi = {
            id: String(banGhiCu.id),
            title: String(banGhiCu.title),
            category: banGhiCu.category || 'Frontend',
            level: banGhiCu.level || 'Cơ bản',
            status: banGhiCu.status || 'active',
            instructor: banGhiCu.instructor || 'Giảng viên EduCourses',
            originalPrice: Number(banGhiCu.originalPrice || 0),
            salePrice: Number(banGhiCu.salePrice || 0),
            rating: Number(banGhiCu.rating || 0),
            ratingCount: Number(banGhiCu.ratingCount || 0),
            views: Number(banGhiCu.views || 0),
            clicks: Number(banGhiCu.clicks || 0),
            purchases: Number(banGhiCu.purchases || 0),
            image: (banGhiGoc && banGhiGoc.image && (!banGhiCu.image || String(banGhiCu.image).indexOf('https://images.unsplash.com/') === 0)) ? banGhiGoc.image : (banGhiCu.image || ''),
            isFeatured: Boolean(banGhiCu.isFeatured),
            isBestSeller: Boolean(banGhiCu.isBestSeller),
            isNew: Boolean(banGhiCu.isNew),
            duration: banGhiCu.duration || '12 giờ học',
            lessonsCount: Number(banGhiCu.lessonsCount || 20),
            description: banGhiCu.description || ''
        };

        if (banGhiGoc && banGhiGoc.videoUrl) {
            banGhiMoi.videoUrl = banGhiGoc.videoUrl;
        } else if (banGhiCu.videoUrl) {
            banGhiMoi.videoUrl = banGhiCu.videoUrl;
        }
        if (banGhiGoc && Array.isArray(banGhiGoc.roadmap)) {
            banGhiMoi.roadmap = banGhiGoc.roadmap.slice();
        } else if (Array.isArray(banGhiCu.roadmap)) {
            banGhiMoi.roadmap = banGhiCu.roadmap.slice();
        }
        if (banGhiGoc && Array.isArray(banGhiGoc.lessons)) {
            banGhiMoi.lessons = banGhiGoc.lessons.slice();
        } else if (Array.isArray(banGhiCu.lessons)) {
            banGhiMoi.lessons = banGhiCu.lessons.slice();
        }
        danhSachDaChuyenDoi.push(banGhiMoi);
    }

    return danhSachDaChuyenDoi;
}

function khoiPhucDuLieuKhoaHocTuSaoLuu() {
    var ketQuaSaoLuu = docDuLieuJSONCoTrangThai(KHOA_SAO_LUU_KHOA_HOC, false);
    if (!ketQuaSaoLuu.tonTai || !ketQuaSaoLuu.hopLe || !ketQuaSaoLuu.duLieu || !Array.isArray(ketQuaSaoLuu.duLieu.courses)) {
        return false;
    }

    var luuKhoaHocOk = luuDuLieuJSON(KHOA_LUU_KHOA_HOC, ketQuaSaoLuu.duLieu.courses);
    if (!luuKhoaHocOk) {
        return false;
    }
    if (ketQuaSaoLuu.duLieu.version) {
        luuChuoiThoLocal(KHOA_LUU_PHIEN_BAN_DU_LIEU, ketQuaSaoLuu.duLieu.version);
    }
    return true;
}

function khoiTaoDuLieuKhoaHoc() {
    var phienBanDaLuu = docChuoiThoLocal(KHOA_LUU_PHIEN_BAN_DU_LIEU, null);
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);

    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return false;
    }

    if (!ketQuaDoc.tonTai) {
        if (luuDuLieuJSON(KHOA_LUU_KHOA_HOC, DANH_SACH_KHOA_HOC_GOC)) {
            luuChuoiThoLocal(KHOA_LUU_PHIEN_BAN_DU_LIEU, PHIEN_BAN_DU_LIEU_HIEN_TAI);
            return true;
        }
        return false;
    }

    if (ketQuaDoc.duLieu.length === 0) {
        if (phienBanDaLuu !== PHIEN_BAN_DU_LIEU_HIEN_TAI) {
            luuChuoiThoLocal(KHOA_LUU_PHIEN_BAN_DU_LIEU, PHIEN_BAN_DU_LIEU_HIEN_TAI);
        }
        return true;
    }

    if (phienBanDaLuu === PHIEN_BAN_DU_LIEU_HIEN_TAI) {
        return true;
    }

    var danhSachHienTai = ketQuaDoc.duLieu;
    saoLuuDuLieuKhoaHoc(danhSachHienTai, phienBanDaLuu);

    try {
        var danhSachDaChuyenDoi = chuyenDoiDuLieuKhoaHoc(danhSachHienTai);
        if (!Array.isArray(danhSachDaChuyenDoi) || danhSachDaChuyenDoi.length === 0) {
            throw new Error('Ket qua chuyen doi khoa hoc khong hop le.');
        }

        if (!luuDuLieuJSON(KHOA_LUU_KHOA_HOC, danhSachDaChuyenDoi)) {
            throw new Error('Khong the luu danh sach khoa hoc sau khi chuyen doi.');
        }
        luuChuoiThoLocal(KHOA_LUU_PHIEN_BAN_DU_LIEU, PHIEN_BAN_DU_LIEU_HIEN_TAI);
        return true;
    } catch (loi) {
        khoiPhucDuLieuKhoaHocTuSaoLuu();
        return false;
    }
}

function layTatCaKhoaHoc() {
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return [];
    }
    if (ketQuaDoc.tonTai && ketQuaDoc.hopLe) {
        return ketQuaDoc.duLieu;
    }
    return DANH_SACH_KHOA_HOC_GOC;
}

function luuTatCaKhoaHoc(mangKhoaHoc) {
    if (!Array.isArray(mangKhoaHoc)) {
        return false;
    }
    var ketQuaHienTai = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
    if (ketQuaHienTai.tonTai && !ketQuaHienTai.hopLe) {
        return false;
    }
    return luuDuLieuJSON(KHOA_LUU_KHOA_HOC, mangKhoaHoc);
}

function timKhoaHocTheoMa(maKhoaHoc) {
    var danhSachKhoaHoc = layTatCaKhoaHoc();
    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        if (danhSachKhoaHoc[i].id === maKhoaHoc) {
            return danhSachKhoaHoc[i];
        }
    }
    return null;
}

function tangLuotClickKhoaHoc(maKhoaHoc) {
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return null;
    }

    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var khoaHocCapNhat = null;

    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        if (danhSachKhoaHoc[i].id === maKhoaHoc) {
            danhSachKhoaHoc[i].clicks = Number(danhSachKhoaHoc[i].clicks || 0) + 1;
            khoaHocCapNhat = danhSachKhoaHoc[i];
            break;
        }
    }

    if (khoaHocCapNhat) {
        luuTatCaKhoaHoc(danhSachKhoaHoc);
        ghiNhatKyTuongTac('CLICK', maKhoaHoc, 0);
    }
    return khoaHocCapNhat;
}

function tangLuotXemKhoaHoc(maKhoaHoc) {
    var duocTinhLuotMoi = (typeof ghiNhanLuotXemKhoaHoc === 'function') ? ghiNhanLuotXemKhoaHoc(maKhoaHoc) : true;
    if (!duocTinhLuotMoi) {
        return timKhoaHocTheoMa(maKhoaHoc);
    }
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return null;
    }

    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var khoaHocCapNhat = null;

    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        if (danhSachKhoaHoc[i].id === maKhoaHoc) {
            danhSachKhoaHoc[i].views = Number(danhSachKhoaHoc[i].views || 0) + 1;
            khoaHocCapNhat = danhSachKhoaHoc[i];
            break;
        }
    }

    if (khoaHocCapNhat) {
        luuTatCaKhoaHoc(danhSachKhoaHoc);
        ghiNhatKyTuongTac('VIEW', maKhoaHoc, 0);
    }
    return khoaHocCapNhat;
}

function dinhDangDiemDanhGia(khoaHoc) {
    var diemSao = Number(khoaHoc.rating || 0);
    var soLuotDanhGia = Number(khoaHoc.ratingCount || 0);
    if (soLuotDanhGia === 0 || diemSao === 0) {
        return 'Chưa có đánh giá';
    }
    return diemSao.toFixed(1) + ' (' + soLuotDanhGia + ' đánh giá)';
}

function dinhDangTienVND(soTien) {
    var giaTriSo = Number(soTien || 0);
    return giaTriSo.toLocaleString('vi-VN') + 'đ';
}

function dongBoChinhTaTieuDeKhoaHoc() {
    try {
        if (localStorage.getItem('EDU_COURSE_SYNC_V2') === '1') {
            return;
        }
        var ketQua = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
        if (!ketQua.tonTai || !ketQua.hopLe || !Array.isArray(ketQua.duLieu)) {
            localStorage.setItem('EDU_COURSE_SYNC_V2', '1');
            return;
        }
        var banDoGoc = {};
        for (var i = 0; i < DANH_SACH_KHOA_HOC_GOC.length; i++) {
            banDoGoc[DANH_SACH_KHOA_HOC_GOC[i].id] = {
                title: DANH_SACH_KHOA_HOC_GOC[i].title,
                instructor: DANH_SACH_KHOA_HOC_GOC[i].instructor
            };
        }
        var daSua = false;
        var ds = ketQua.duLieu.slice();
        for (var j = 0; j < ds.length; j++) {
            if (ds[j] && ds[j].id && banDoGoc[ds[j].id]) {
                if (ds[j].title !== banDoGoc[ds[j].id].title) {
                    ds[j].title = banDoGoc[ds[j].id].title;
                    daSua = true;
                }
                if (ds[j].instructor !== banDoGoc[ds[j].id].instructor) {
                    ds[j].instructor = banDoGoc[ds[j].id].instructor;
                    daSua = true;
                }
            }
        }
        if (daSua) {
            luuDuLieuJSON(KHOA_LUU_KHOA_HOC, ds);
        }
        localStorage.setItem('EDU_COURSE_SYNC_V2', '1');
    } catch (e) {
        // Bo qua neu trinh duyet chan localStorage
    }
}

khoiTaoDuLieuKhoaHoc();
dongBoChinhTaTieuDeKhoaHoc();
