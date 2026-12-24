/*
  TỆP: src/js/data.js
  VAI TRÒ: Tầng dữ liệu khởi tạo danh mục 55 khóa học mẫu (khoaHoc) và thống kê tương tác.
  CHỨC NĂNG CHÍNH:
    - Khởi tạo danh sách khóa học ban đầu vào localStorage khi chạy lần đầu.
    - Cung cấp hàm truy xuất, tìm kiếm theo mã khóa học và cập nhật lượt xem/click/mua.
*/

var KHOA_LUU_KHOA_HOC = 'khoaHoc';
var KHOA_LUU_PHIEN_BAN_DU_LIEU = 'phienBanDuLieu';
var PHIEN_BAN_DU_LIEU_HIEN_TAI = 'REAL_DATA_V9';

// Danh sach 55 khoa hoc voi chi so ban dau bang 0 (chi tang theo tuong tac thuc te)
var DANH_SACH_KHOA_HOC_GOC = [
    {
        "maKH": "KH01",
        "tenKH": "Lập trình Web chuẩn Responsive với Bootstrap 5",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 799000,
        "giaBan": 399000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH01.jpg",
        "thoiLuong": "13 giờ học",
        "soBaiHoc": 25,
        "moTa": "Làm chủ hệ thống Grid System và các Component của Bootstrap 5.3 để thiết kế giao diện đa thiết bị chuẩn doanh nghiệp.",
        "duongDanVideo": "https://youtu.be/g5QjTqvXf4A?si=3NuxvTVLwqdN2HiJ",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH02",
        "tenKH": "CSS3 hiện đại: Flexbox và CSS Grid thực chiến",
        "danhMuc": "Frontend",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 550000,
        "giaBan": 299000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH02.jpg",
        "thoiLuong": "14 giờ học",
        "soBaiHoc": 26,
        "moTa": "Xây dựng bố cục website phức tạp, linh hoạt bằng các kỹ thuật CSS3, CSS Variables và Animation mới nhất.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH03",
        "tenKH": "HTML5 ngữ nghĩa & tối ưu SEO On-Page chuẩn W3C",
        "danhMuc": "Frontend",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 450000,
        "giaBan": 249000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH03.jpg",
        "thoiLuong": "15 giờ học",
        "soBaiHoc": 27,
        "moTa": "Sử dụng đúng cấu trúc thẻ ngữ nghĩa HTML5 giúp tăng điểm khả năng tiếp cận và thứ hạng tìm kiếm Google.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH04",
        "tenKH": "Thiết kế giao diện UI/UX trên Figma cho Web Developer",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 850000,
        "giaBan": 449000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH04.jpg",
        "thoiLuong": "16 giờ học",
        "soBaiHoc": 28,
        "moTa": "Chuyển đổi bản vẽ Wireframe và Prototype từ Figma sang mã nguồn HTML/CSS chuẩn xác từng pixel.",
        "duongDanVideo": "https://www.youtube.com/watch?v=hMwoL5-i7Pc",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH05",
        "tenKH": "Xây dựng Landing Page chuyển đổi cao với Bootstrap 5",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 500000,
        "giaBan": 279000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH05.jpg",
        "thoiLuong": "17 giờ học",
        "soBaiHoc": 29,
        "moTa": "Thực hành thiết kế 5 mẫu Landing Page thương mại điện tử và khóa học trực tuyến tốc độ tải nhanh.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH06",
        "tenKH": "Kiến trúc CSS Variables & hệ thống Design Token",
        "danhMuc": "Frontend",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 600000,
        "giaBan": 329000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH06.jpg",
        "thoiLuong": "18 giờ học",
        "soBaiHoc": 30,
        "moTa": "Tổ chức hệ thống biến màu sắc, khoảng cách và chữ viết giúp đổi giao diện toàn trang chỉ với một dòng code.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH07",
        "tenKH": "Lập trình giao diện ReactJS cơ bản cho người mới",
        "danhMuc": "Frontend",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Phạm Quốc F",
        "giaGoc": 950000,
        "giaBan": 499000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH07.jpg",
        "thoiLuong": "19 giờ học",
        "soBaiHoc": 31,
        "moTa": "Làm quen với tư duy Component, Props, State và Hooks để phát triển ứng dụng Single Page Application.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH08",
        "tenKH": "Phát triển ứng dụng Web với Vue.js 3 toàn tập",
        "danhMuc": "Frontend",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 890000,
        "giaBan": 459000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH08.jpg",
        "thoiLuong": "20 giờ học",
        "soBaiHoc": 32,
        "moTa": "Xây dựng giao diện tương tác thời gian thực với Composition API và Vue Router.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH09",
        "tenKH": "Tối ưu hóa tốc độ tải trang & Core Web Vitals",
        "danhMuc": "Frontend",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 620000,
        "giaBan": 349000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH09.jpg",
        "thoiLuong": "21 giờ học",
        "soBaiHoc": 33,
        "moTa": "Phân tích hiệu năng bằng Google Lighthouse, tối ưu hình ảnh, lazy loading và giảm thiểu điểm nghẽn render.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH10",
        "tenKH": "Thiết kế Web đa thiết bị Mobile-First thực chiến",
        "danhMuc": "Frontend",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 580000,
        "giaBan": 299000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH10.jpg",
        "thoiLuong": "22 giờ học",
        "soBaiHoc": 34,
        "moTa": "Áp dụng chiến lược Mobile-First và Media Queries để hiển thị mượt mà trên điện thoại, máy tính bảng và PC.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH11",
        "tenKH": "Lập trình giao diện thương mại điện tử chuẩn doanh nghiệp",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 820000,
        "giaBan": 420000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH11.jpg",
        "thoiLuong": "23 giờ học",
        "soBaiHoc": 35,
        "moTa": "Xây dựng trọn bộ giao diện trang chủ, bộ lọc sản phẩm, giỏ hàng và thanh toán trực tuyến.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH12",
        "tenKH": "JavaScript thuần (Vanilla JS) và DOM toàn diện",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 990000,
        "giaBan": 499000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH12.jpg",
        "thoiLuong": "24 giờ học",
        "soBaiHoc": 36,
        "moTa": "Nắm vững cách thao tác DOM, xử lý sự kiện, Regex validation và quản lý dữ liệu trình duyệt với LocalStorage.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH13",
        "tenKH": "Làm chủ ES6+ và lập trình bất đồng bộ Async/Await",
        "danhMuc": "JavaScript",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 750000,
        "giaBan": 389000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH13.jpg",
        "thoiLuong": "25 giờ học",
        "soBaiHoc": 37,
        "moTa": "Hiểu sâu về Arrow Function, Destructuring, Modules, Promise, Fetch API và cơ chế Event Loop.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH14",
        "tenKH": "Quản lý trạng thái ứng dụng với Web Storage API",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Vũ Thành G",
        "giaGoc": 480000,
        "giaBan": 259000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH14.jpg",
        "thoiLuong": "26 giờ học",
        "soBaiHoc": 38,
        "moTa": "Ứng dụng LocalStorage để xây dựng giỏ hàng, lịch sử đơn hàng và phiên đăng nhập.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH15",
        "tenKH": "Cấu trúc dữ liệu và giải thuật trên JavaScript",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "TS. Đặng Quốc H",
        "giaGoc": 890000,
        "giaBan": 449000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH15.jpg",
        "thoiLuong": "27 giờ học",
        "soBaiHoc": 39,
        "moTa": "Rèn luyện tư duy thuật toán tìm kiếm, sắp xếp, đệ quy và xử lý mảng đối tượng lớn trên Front-end.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH16",
        "tenKH": "Xử lý biểu thức chính quy (Regex) & kiểm duyệt Form",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 420000,
        "giaBan": 219000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH16.jpg",
        "thoiLuong": "28 giờ học",
        "soBaiHoc": 40,
        "moTa": "Thiết lập các bộ lọc kiểm tra số điện thoại 10 số, email, mật khẩu mạnh và mã Captcha chống spam.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH17",
        "tenKH": "Lập trình hướng đối tượng (OOP) trong JavaScript",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Vũ Thành G",
        "giaGoc": 680000,
        "giaBan": 359000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH17.jpg",
        "thoiLuong": "29 giờ học",
        "soBaiHoc": 41,
        "moTa": "Áp dụng Class, Prototype, Kế thừa và Đóng gói để tổ chức mã nguồn JavaScript rõ ràng, dễ mở rộng.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH18",
        "tenKH": "Lập trình TypeScript thực chiến cho dự án lớn",
        "danhMuc": "JavaScript",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Phạm Quốc F",
        "giaGoc": 850000,
        "giaBan": 439000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH18.jpg",
        "thoiLuong": "12 giờ học",
        "soBaiHoc": 42,
        "moTa": "Kiểm soát kiểu dữ liệu chặt chẽ, Interface và Generics giúp hạn chế tối đa lỗi runtime khi chạy ứng dụng.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH19",
        "tenKH": "Xây dựng RESTful API Client với Fetch & Axios",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Vũ Thành G",
        "giaGoc": 540000,
        "giaBan": 289000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH19.jpg",
        "thoiLuong": "13 giờ học",
        "soBaiHoc": 43,
        "moTa": "Giao tiếp dữ liệu JSON với máy chủ, xử lý mã lỗi HTTP, phân trang và tìm kiếm trực tiếp.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH20",
        "tenKH": "Tối ưu hóa bộ nhớ & hiệu năng DOM trong Vanilla JS",
        "danhMuc": "JavaScript",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 640000,
        "giaBan": 339000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH20.jpg",
        "thoiLuong": "14 giờ học",
        "soBaiHoc": 44,
        "moTa": "Sử dụng Event Delegation, Debounce, Throttle và DocumentFragment để tăng tốc độ phản hồi giao diện.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH21",
        "tenKH": "Thực hành 15 dự án mini bằng JavaScript thuần",
        "danhMuc": "JavaScript",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Vũ Thành G",
        "giaGoc": 720000,
        "giaBan": 379000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH21.jpg",
        "thoiLuong": "15 giờ học",
        "soBaiHoc": 45,
        "moTa": "Tự tay lập trình ứng dụng Todo List, Giỏ hàng, Máy tính, Đồng hồ bấm giờ, Trình phát video và Quiz.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH22",
        "tenKH": "Thiết kế cơ sở dữ liệu quan hệ và truy vấn SQL",
        "danhMuc": "Database",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Hoàng Văn E",
        "giaGoc": 650000,
        "giaBan": 349000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH22.jpg",
        "thoiLuong": "16 giờ học",
        "soBaiHoc": 46,
        "moTa": "Phân tích, chuẩn hóa cơ sở dữ liệu 3NF và tối ưu hóa các câu lệnh truy vấn SELECT, JOIN, GROUP BY.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH23",
        "tenKH": "Hệ quản trị cơ sở dữ liệu MySQL từ cơ bản đến nâng cao",
        "danhMuc": "Database",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Hoàng Văn E",
        "giaGoc": 720000,
        "giaBan": 379000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH19.jpg",
        "thoiLuong": "17 giờ học",
        "soBaiHoc": 47,
        "moTa": "Thiết lập bảng, khóa ngoại, Index, View, Stored Procedure và Trigger cho website thương mại điện tử.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH24",
        "tenKH": "Lập trình T-SQL & quản trị Microsoft SQL Server",
        "danhMuc": "Database",
        "capDo": "Cơ bản",
        "giangVien": "TS. Nguyễn Hữu I",
        "giaGoc": 840000,
        "giaBan": 429000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH24.jpg",
        "thoiLuong": "18 giờ học",
        "soBaiHoc": 48,
        "moTa": "Quản lý giao dịch (Transaction), phân quyền bảo mật, sao lưu phục hồi và tối ưu hóa truy vấn SQL Server.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH25",
        "tenKH": "Cơ sở dữ liệu NoSQL với MongoDB cho ứng dụng Web",
        "danhMuc": "Database",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Trần Minh K",
        "giaGoc": 690000,
        "giaBan": 359000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH16.jpg",
        "thoiLuong": "19 giờ học",
        "soBaiHoc": 49,
        "moTa": "Lưu trữ tài liệu dạng JSON/BSON, thiết kế Schema linh hoạt và thực hiện Aggregation Pipeline.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH26",
        "tenKH": "Quản trị PostgreSQL & tối ưu hóa chỉ mục (Indexing)",
        "danhMuc": "Database",
        "capDo": "Nâng cao",
        "giangVien": "TS. Nguyễn Hữu I",
        "giaGoc": 880000,
        "giaBan": 459000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH26.jpg",
        "thoiLuong": "20 giờ học",
        "soBaiHoc": 50,
        "moTa": "Khai thác sức mạnh của PostgreSQL cho các hệ thống dữ liệu lớn, phân tích Execution Plan.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH27",
        "tenKH": "Thiết kế cấu trúc JSON & đồng bộ LocalStorage hiệu quả",
        "danhMuc": "Database",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Hoàng Văn E",
        "giaGoc": 420000,
        "giaBan": 229000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH27.jpg",
        "thoiLuong": "21 giờ học",
        "soBaiHoc": 51,
        "moTa": "Mô hình hóa các bảng Khóa học, Người dùng, Giỏ hàng và Đơn hàng ngay trên trình duyệt bằng JSON.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH28",
        "tenKH": "Phân tích dữ liệu kinh doanh với SQL thực chiến",
        "danhMuc": "Database",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Hoàng Văn E",
        "giaGoc": 660000,
        "giaBan": 349000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH28.jpg",
        "thoiLuong": "22 giờ học",
        "soBaiHoc": 52,
        "moTa": "Viết truy vấn thống kê doanh thu theo tháng, sản phẩm bán chạy và tỷ lệ giữ chân khách hàng.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH29",
        "tenKH": "Cơ sở dữ liệu đám mây Firebase Realtime & Firestore",
        "danhMuc": "Database",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Trần Minh K",
        "giaGoc": 620000,
        "giaBan": 329000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH29.jpg",
        "thoiLuong": "23 giờ học",
        "soBaiHoc": 53,
        "moTa": "Tích hợp cơ sở dữ liệu đám mây thời gian thực và xác thực người dùng cho ứng dụng Front-end.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH30",
        "tenKH": "Bảo mật cơ sở dữ liệu & phòng chống SQL Injection",
        "danhMuc": "Database",
        "capDo": "Nâng cao",
        "giangVien": "TS. Nguyễn Hữu I",
        "giaGoc": 740000,
        "giaBan": 389000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH30.jpg",
        "thoiLuong": "24 giờ học",
        "soBaiHoc": 24,
        "moTa": "Nhận diện lỗ hổng bảo mật trong truy vấn dữ liệu và áp dụng Prepared Statements an toàn.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH31",
        "tenKH": "Tối ưu bộ nhớ đệm với Redis cho hệ thống lớn",
        "danhMuc": "Database",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Trần Minh K",
        "giaGoc": 790000,
        "giaBan": 419000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH19.jpg",
        "thoiLuong": "25 giờ học",
        "soBaiHoc": 25,
        "moTa": "Tăng tốc độ đọc dữ liệu gấp 10 lần bằng cơ chế Caching Key-Value trên bộ nhớ RAM.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH32",
        "tenKH": "Quản lý mã nguồn chuyên nghiệp với Git & GitHub",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 350000,
        "giaBan": 199000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH27.jpg",
        "thoiLuong": "26 giờ học",
        "soBaiHoc": 26,
        "moTa": "Thành thạo quy trình quản lý phiên bản, phân nhánh (Branching), Pull Request và làm việc nhóm trên GitHub.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH33",
        "tenKH": "Làm chủ Visual Studio Code & bộ phím tắt tăng tốc Code",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 320000,
        "giaBan": 169000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH03.jpg",
        "thoiLuong": "27 giờ học",
        "soBaiHoc": 27,
        "moTa": "Cấu hình Extensions, Prettier, ESLint, Live Server và kỹ thuật Debug JavaScript trực tiếp trên VS Code.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH34",
        "tenKH": "Triển khai Website tĩnh lên GitHub Pages, Vercel & Netlify",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lâm Gia L",
        "giaGoc": 380000,
        "giaBan": 199000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH20.jpg",
        "thoiLuong": "28 giờ học",
        "soBaiHoc": 28,
        "moTa": "Đưa đồ án website Front-end lên môi trường Internet miễn phí kèm tên miền tùy chỉnh và chứng chỉ HTTPS.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH35",
        "tenKH": "Kiểm thử giao diện & gỡ lỗi với Chrome DevTools",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 450000,
        "giaBan": 239000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH26.jpg",
        "thoiLuong": "29 giờ học",
        "soBaiHoc": 29,
        "moTa": "Sử dụng tab Elements, Console, Network và Application để kiểm tra LocalStorage và sửa lỗi CSS/JS.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH36",
        "tenKH": "Đóng gói ứng dụng Web với Docker cơ bản",
        "danhMuc": "Công cụ",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Lâm Gia L",
        "giaGoc": 680000,
        "giaBan": 359000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH36.jpg",
        "thoiLuong": "12 giờ học",
        "soBaiHoc": 30,
        "moTa": "Viết Dockerfile và docker-compose để đóng gói môi trường chạy web đồng nhất trên mọi máy tính.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH37",
        "tenKH": "Kiểm thử API tự động với Postman cho lập trình viên",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lâm Gia L",
        "giaGoc": 490000,
        "giaBan": 259000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH09.jpg",
        "thoiLuong": "13 giờ học",
        "soBaiHoc": 31,
        "moTa": "Xây dựng bộ Collection kiểm thử API, biến môi trường và viết kịch bản kiểm tra phản hồi JSON.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH38",
        "tenKH": "Quản lý gói NPM & công cụ đóng gói Vite hiện đại",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Quốc F",
        "giaGoc": 520000,
        "giaBan": 279000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH08.jpg",
        "thoiLuong": "14 giờ học",
        "soBaiHoc": 32,
        "moTa": "Tối ưu hóa quy trình build, nén file CSS/JS và quản lý thư viện bên thứ ba trong dự án Front-end.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH39",
        "tenKH": "Tự động hóa quy trình kiểm thử với GitHub Actions",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lâm Gia L",
        "giaGoc": 640000,
        "giaBan": 339000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH18.jpg",
        "thoiLuong": "15 giờ học",
        "soBaiHoc": 33,
        "moTa": "Thiết lập đường ống CI/CD tự động kiểm tra lỗi cú pháp HTML/CSS/JS mỗi khi đẩy code lên GitHub.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH40",
        "tenKH": "Sử dụng Linux Terminal & Bash Shell cho sinh viên CNTT",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 440000,
        "giaBan": 229000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH40.jpg",
        "thoiLuong": "16 giờ học",
        "soBaiHoc": 34,
        "moTa": "Thành thạo các câu lệnh dòng lệnh quản lý thư mục, phân quyền file và thao tác máy chủ từ xa.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH41",
        "tenKH": "Kỹ năng viết tài liệu kỹ thuật & báo cáo đồ án bằng Markdown/Word",
        "danhMuc": "Công cụ",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 350000,
        "giaBan": 179000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH41.jpg",
        "thoiLuong": "17 giờ học",
        "soBaiHoc": 35,
        "moTa": "Chuẩn hóa file README.md chuyên nghiệp và trình bày quyển báo cáo đồ án cơ sở ngành chuẩn ISO.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH42",
        "tenKH": "Phân tích và thiết kế hệ thống thông tin hiện đại",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 700000,
        "giaBan": 390000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH28.jpg",
        "thoiLuong": "18 giờ học",
        "soBaiHoc": 36,
        "moTa": "Phương pháp khảo sát nghiệp vụ, xây dựng mô hình dữ liệu và thiết kế kiến trúc hệ thống phần mềm.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH43",
        "tenKH": "Đặc tả yêu cầu phần mềm (SRS) & phân tích nghiệp vụ BA",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Thị M",
        "giaGoc": 780000,
        "giaBan": 419000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH43.jpg",
        "thoiLuong": "19 giờ học",
        "soBaiHoc": 37,
        "moTa": "Kỹ năng thu thập yêu cầu khách hàng, phân loại yêu cầu chức năng - phi chức năng và viết tài liệu SRS.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH44",
        "tenKH": "Thiết kế sơ đồ UML: Use Case, Activity & Sequence Diagram",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Thị M",
        "giaGoc": 640000,
        "giaBan": 339000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH44.jpg",
        "thoiLuong": "20 giờ học",
        "soBaiHoc": 38,
        "moTa": "Thực hành vẽ các lược đồ UML chuẩn xác bằng Draw.io và StarUML cho chương 3 báo cáo đồ án.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH45",
        "tenKH": "Quản lý dự án phần mềm theo mô hình Agile & Scrum",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Cơ bản",
        "giangVien": "TS. Đặng Quốc H",
        "giaGoc": 690000,
        "giaBan": 369000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH45.jpg",
        "thoiLuong": "21 giờ học",
        "soBaiHoc": 39,
        "moTa": "Tổ chức Product Backlog, lập kế hoạch Sprint hàng tuần và theo dõi tiến độ đồ án hiệu quả.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH46",
        "tenKH": "Nhập môn lập trình Web HTML5 & CSS3 cho người mới (Miễn phí)",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 0,
        "giaBan": 0,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH46.jpg",
        "thoiLuong": "8 giờ học",
        "soBaiHoc": 16,
        "moTa": "Khóa học miễn phí giúp người mới bắt đầu nắm vững cấu trúc trang web HTML5, bố cục CSS3 và tự tay xây dựng trang giới thiệu cá nhân.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH47",
        "tenKH": "Phân tích yêu cầu & thiết kế biểu đồ UML thực chiến",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Trần Thị B",
        "giaGoc": 499000,
        "giaBan": 249000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH47.jpg",
        "thoiLuong": "10 giờ học",
        "soBaiHoc": 20,
        "moTa": "Thực hành vẽ Use Case, Activity, Sequence và Class Diagram chuẩn quy trình phân tích thiết kế hệ thống thông tin.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH48",
        "tenKH": "Kỹ năng phỏng vấn IT & xây dựng Portfolio chuyên nghiệp",
        "danhMuc": "Kỹ năng mềm",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Lê Hoàng N",
        "giaGoc": 699000,
        "giaBan": 349000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH48.jpg",
        "thoiLuong": "12 giờ học",
        "soBaiHoc": 22,
        "moTa": "Hướng dẫn viết CV chuẩn kỹ thuật, trình bày dự án GitHub nổi bật và trả lời câu hỏi phỏng vấn thực tập/fresher tự tin.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH49",
        "tenKH": "Kỹ năng tự học & quản lý thời gian cho sinh viên IT (Miễn phí)",
        "danhMuc": "Kỹ năng mềm",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Hoàng N",
        "giaGoc": 0,
        "giaBan": 0,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH30.jpg",
        "thoiLuong": "6 giờ học",
        "soBaiHoc": 14,
        "moTa": "Khóa học miễn phí hướng dẫn phương pháp Pomodoro, ghi chú kiến thức lập trình và phân bổ thời gian làm đồ án hiệu quả.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": false,
        "trangThai": "active"
    },
    {
        "maKH": "KH50",
        "tenKH": "Kỹ năng thuyết trình & bảo vệ đồ án chuyên ngành",
        "danhMuc": "Kỹ năng mềm",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Lê Hoàng N",
        "giaGoc": 450000,
        "giaBan": 199000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH09.jpg",
        "thoiLuong": "9 giờ học",
        "soBaiHoc": 18,
        "moTa": "Xây dựng slide báo cáo mạch lạc, demo sản phẩm trực tiếp tự tin và xử lý các câu hỏi phản biện từ hội đồng chấm đồ án.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH51",
        "tenKH": "Làm việc nhóm Agile/Scrum & giao tiếp trong dự án phần mềm",
        "danhMuc": "Kỹ năng mềm",
        "capDo": "Nâng cao",
        "giangVien": "ThS. Phạm Văn P",
        "giaGoc": 599000,
        "giaBan": 299000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH51.jpg",
        "thoiLuong": "11 giờ học",
        "soBaiHoc": 20,
        "moTa": "Thực hành quy trình Sprint Planning, Daily Meeting, Review & Retrospective cùng kỹ năng xử lý xung đột trong nhóm phát triển phần mềm.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH52",
        "tenKH": "Thiết kế giao diện UI/UX thực chiến với Figma",
        "danhMuc": "Frontend",
        "capDo": "Cơ bản",
        "giangVien": "ThS. Lê Hoàng C",
        "giaGoc": 699000,
        "giaBan": 349000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH04.jpg",
        "thoiLuong": "14 giờ học",
        "soBaiHoc": 26,
        "moTa": "Làm chủ Auto Layout, Component, Design System và tạo Prototype tương tác hoàn chỉnh trên Figma cho Website & Mobile App.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH53",
        "tenKH": "Lập trình Backend với Node.js & Express.js cơ bản",
        "danhMuc": "JavaScript",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Nguyễn Văn A",
        "giaGoc": 799000,
        "giaBan": 399000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH27.jpg",
        "thoiLuong": "16 giờ học",
        "soBaiHoc": 30,
        "moTa": "Xây dựng RESTful API chuẩn cấu trúc MVC, xử lý Middleware, xác thực JWT và kết nối cơ sở dữ liệu với Node.js & Express.js.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": true,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH54",
        "tenKH": "Tối ưu hóa hiệu năng Website & SEO kỹ thuật",
        "danhMuc": "Công cụ",
        "capDo": "Trung cấp",
        "giangVien": "ThS. Phạm Minh D",
        "giaGoc": 599000,
        "giaBan": 289000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH28.jpg",
        "thoiLuong": "10 giờ học",
        "soBaiHoc": 18,
        "moTa": "Cải thiện Core Web Vitals, tối ưu hình ảnh, lazy loading, cấu trúc thẻ ngữ nghĩa HTML5 và tăng điểm Lighthouse toàn diện.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": false,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    },
    {
        "maKH": "KH55",
        "tenKH": "Bảo mật ứng dụng Web cơ bản theo chuẩn OWASP Top 10",
        "danhMuc": "Phân tích hệ thống",
        "capDo": "Nâng cao",
        "giangVien": "TS. Đặng Quốc H",
        "giaGoc": 850000,
        "giaBan": 429000,
        "soSao": 0,
        "luotDanhGia": 0,
        "luotXem": 0,
        "luotClick": 0,
        "luotMua": 0,
        "hinhAnh": "src/assets/images/KH55.jpg",
        "thoiLuong": "15 giờ học",
        "soBaiHoc": 28,
        "moTa": "Nhận diện và phòng chống XSS, CSRF, SQL Injection, rò rỉ dữ liệu người dùng và kiểm thử an toàn ứng dụng web hiện đại.",
        "duongDanVideo": "https://youtu.be/xD8KCogqtds",
        "laNoiBat": true,
        "laBanChay": false,
        "laMoi": true,
        "trangThai": "active"
    }
];

var KHOA_SAO_LUU_KHOA_HOC = 'saoLuuKhoaHoc';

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
    var ketQuaDoc = docDuLieuJSONCoTrangThai('nhatKyPhanTich', true);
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
    return luuDuLieuJSON('nhatKyPhanTich', danhSachNhatKy);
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
        var kh = DANH_SACH_KHOA_HOC_GOC[i];
        if ((kh.maKH || kh.id) === maKhoaHoc) {
            return kh;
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
        var maKh = banGhiCu && typeof banGhiCu === 'object' ? (banGhiCu.maKH || banGhiCu.id) : '';
        var tenKh = banGhiCu && typeof banGhiCu === 'object' ? (banGhiCu.tenKH || banGhiCu.title) : '';
        if (!maKh || !tenKh) {
            continue;
        }

        var banGhiGoc = timKhoaHocGocTheoMa(String(maKh));
        var anhGoc = banGhiGoc ? (banGhiGoc.hinhAnh || banGhiGoc.image || '') : '';
        var anhCu = banGhiCu.hinhAnh || banGhiCu.image || '';
        var anhChuan = (anhGoc && (!anhCu || String(anhCu).indexOf('https://images.unsplash.com/') === 0)) ? anhGoc : anhCu;
        var banGhiMoi = {
            maKH: String(maKh),
            tenKH: String(tenKh),
            danhMuc: banGhiCu.danhMuc || banGhiCu.category || 'Frontend',
            capDo: banGhiCu.capDo || banGhiCu.level || 'Cơ bản',
            trangThai: banGhiCu.trangThai || banGhiCu.status || 'active',
            giangVien: banGhiCu.giangVien || banGhiCu.instructor || 'Giảng viên EduCourses',
            giaGoc: Number(banGhiCu.giaGoc !== undefined ? banGhiCu.giaGoc : (banGhiCu.originalPrice || 0)),
            giaBan: Number(banGhiCu.giaBan !== undefined ? banGhiCu.giaBan : (banGhiCu.salePrice || 0)),
            soSao: Number(banGhiCu.soSao !== undefined ? banGhiCu.soSao : (banGhiCu.rating || 0)),
            luotDanhGia: Number(banGhiCu.luotDanhGia !== undefined ? banGhiCu.luotDanhGia : (banGhiCu.ratingCount || 0)),
            luotXem: Number(banGhiCu.luotXem !== undefined ? banGhiCu.luotXem : (banGhiCu.views || 0)),
            luotClick: Number(banGhiCu.luotClick !== undefined ? banGhiCu.luotClick : (banGhiCu.clicks || 0)),
            luotMua: Number(banGhiCu.luotMua !== undefined ? banGhiCu.luotMua : (banGhiCu.purchases || 0)),
            hinhAnh: anhChuan,
            noiBat: Boolean(banGhiCu.laNoiBat !== undefined ? banGhiCu.laNoiBat : (banGhiCu.noiBat !== undefined ? banGhiCu.noiBat : banGhiCu.isFeatured)),
            banChay: Boolean(banGhiCu.laBanChay !== undefined ? banGhiCu.laBanChay : (banGhiCu.banChay !== undefined ? banGhiCu.banChay : banGhiCu.isBestSeller)),
            moiRaMat: Boolean(banGhiCu.laMoi !== undefined ? banGhiCu.laMoi : (banGhiCu.moiRaMat !== undefined ? banGhiCu.moiRaMat : banGhiCu.isNew)),
            thoiLuong: banGhiCu.thoiLuong || banGhiCu.duration || '12 giờ học',
            soBaiHoc: Number(banGhiCu.soBaiHoc !== undefined ? banGhiCu.soBaiHoc : (banGhiCu.lessonsCount || 20)),
            moTa: banGhiCu.moTa || banGhiCu.description || '',
            id: String(maKh),
            title: String(tenKh),
            category: banGhiCu.danhMuc || banGhiCu.category || 'Frontend',
            level: banGhiCu.capDo || banGhiCu.level || 'Cơ bản',
            status: banGhiCu.trangThai || banGhiCu.status || 'active',
            instructor: banGhiCu.giangVien || banGhiCu.instructor || 'Giảng viên EduCourses',
            originalPrice: Number(banGhiCu.giaGoc !== undefined ? banGhiCu.giaGoc : (banGhiCu.originalPrice || 0)),
            salePrice: Number(banGhiCu.giaBan !== undefined ? banGhiCu.giaBan : (banGhiCu.salePrice || 0)),
            rating: Number(banGhiCu.soSao !== undefined ? banGhiCu.soSao : (banGhiCu.rating || 0)),
            ratingCount: Number(banGhiCu.luotDanhGia !== undefined ? banGhiCu.luotDanhGia : (banGhiCu.ratingCount || 0)),
            views: Number(banGhiCu.luotXem !== undefined ? banGhiCu.luotXem : (banGhiCu.views || 0)),
            clicks: Number(banGhiCu.luotClick !== undefined ? banGhiCu.luotClick : (banGhiCu.clicks || 0)),
            purchases: Number(banGhiCu.luotMua !== undefined ? banGhiCu.luotMua : (banGhiCu.purchases || 0)),
            image: anhChuan,
            isFeatured: Boolean(banGhiCu.laNoiBat !== undefined ? banGhiCu.laNoiBat : (banGhiCu.noiBat !== undefined ? banGhiCu.noiBat : banGhiCu.isFeatured)),
            isBestSeller: Boolean(banGhiCu.laBanChay !== undefined ? banGhiCu.laBanChay : (banGhiCu.banChay !== undefined ? banGhiCu.banChay : banGhiCu.isBestSeller)),
            isNew: Boolean(banGhiCu.laMoi !== undefined ? banGhiCu.laMoi : (banGhiCu.moiRaMat !== undefined ? banGhiCu.moiRaMat : banGhiCu.isNew)),
            duration: banGhiCu.thoiLuong || banGhiCu.duration || '12 giờ học',
            lessonsCount: Number(banGhiCu.soBaiHoc !== undefined ? banGhiCu.soBaiHoc : (banGhiCu.lessonsCount || 20)),
            description: banGhiCu.moTa || banGhiCu.description || ''
        };

        var linkVideo = (banGhiGoc && (banGhiGoc.duongDanVideo || banGhiGoc.videoUrl)) || banGhiCu.duongDanVideo || banGhiCu.videoUrl || "";
        if (linkVideo) {
            banGhiMoi.duongDanVideo = linkVideo;
            banGhiMoi.videoUrl = linkVideo;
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
        if (luuDuLieuJSON(KHOA_LUU_KHOA_HOC, chuyenDoiDuLieuKhoaHoc(DANH_SACH_KHOA_HOC_GOC))) {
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
    return chuyenDoiDuLieuKhoaHoc(DANH_SACH_KHOA_HOC_GOC);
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
        if (localStorage.getItem('dongBoKhoaHocV2') === '1') {
            return;
        }
        var ketQua = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
        if (!ketQua.tonTai || !ketQua.hopLe || !Array.isArray(ketQua.duLieu)) {
            localStorage.setItem('dongBoKhoaHocV2', '1');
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
        localStorage.setItem('dongBoKhoaHocV2', '1');
    } catch (e) {
        // Bo qua neu trinh duyet chan localStorage
    }
}

khoiTaoDuLieuKhoaHoc();
dongBoChinhTaTieuDeKhoaHoc();
