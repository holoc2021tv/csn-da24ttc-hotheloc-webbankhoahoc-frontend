/*
  TỆP: src/js/about.js
  VAI TRÒ: Điều khiển Trang Giới thiệu (about.html).
  CHỨC NĂNG CHÍNH:
    - Đồng bộ số liệu thống kê thực tế (số khóa học, chuyên ngành, học viên) từ localStorage lên giao diện.
*/

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    hienThiThongKeGioiThieu();
});

function hienThiThongKeGioiThieu() {
    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var danhSachDanhGia = layTatCaDanhGia();
    var tongLuotXem = 0;
    var tongLuotClick = 0;

    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        tongLuotXem = tongLuotXem + Number(danhSachKhoaHoc[i].views || 0);
        tongLuotClick = tongLuotClick + Number(danhSachKhoaHoc[i].clicks || 0);
    }

    document.getElementById('thong-ke-gioi-thieu-khoa-hoc').textContent = String(danhSachKhoaHoc.length);
    document.getElementById('thong-ke-gioi-thieu-luot-xem').textContent = String(tongLuotXem);
    document.getElementById('thong-ke-gioi-thieu-luot-click').textContent = String(tongLuotClick);
    document.getElementById('thong-ke-gioi-thieu-danh-gia').textContent = String(danhSachDanhGia.length);
}
