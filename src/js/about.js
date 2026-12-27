/*
  TỆP: src/js/about.js
  VAI TRÒ: Điều khiển Trang Giới thiệu (about.html).
  CHỨC NĂNG CHÍNH:
    - Đồng bộ số liệu thống kê thực tế (số khóa học, chuyên ngành, học viên) từ localStorage lên giao diện.
*/

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    capNhatNutCTAGioiThieu();
    hienThiThongKeGioiThieu();
});

function capNhatNutCTAGioiThieu() {
    var nutCTA = document.getElementById('nut-cta-tai-khoan-gioi-thieu');
    if (!nutCTA) return;
    var nguoiDung = typeof layNguoiDungHienTai === 'function' ? layNguoiDungHienTai() : null;
    if (nguoiDung && nguoiDung.email) {
        nutCTA.href = layDuongDanTrang('my-courses.html');
        nutCTA.textContent = 'Vào khóa học của tôi';
    } else {
        nutCTA.href = layDuongDanTrang('register.html?mode=add');
        nutCTA.textContent = 'Tạo tài khoản miễn phí';
    }
}

function hienThiThongKeGioiThieu() {
    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var danhSachDanhGia = layTatCaDanhGia();
    var tongLuotXem = 0;
    var tongLuotClick = 0;

    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        tongLuotXem = tongLuotXem + Number(danhSachKhoaHoc[i].views || 0);
        tongLuotClick = tongLuotClick + Number(danhSachKhoaHoc[i].clicks || 0);
    }

    var oKH = document.getElementById('thong-ke-gioi-thieu-khoa-hoc');
    var oXem = document.getElementById('thong-ke-gioi-thieu-luot-xem');
    var oClick = document.getElementById('thong-ke-gioi-thieu-luot-click');
    var oDG = document.getElementById('thong-ke-gioi-thieu-danh-gia');
    if (oKH) oKH.textContent = String(danhSachKhoaHoc.length);
    if (oXem) oXem.textContent = String(tongLuotXem);
    if (oClick) oClick.textContent = String(tongLuotClick);
    if (oDG) oDG.textContent = String(danhSachDanhGia.length);
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap') {
        capNhatNutCTAGioiThieu();
    }
    if (khoaThayDoi === 'khoaHoc' || khoaThayDoi === 'danhGia') {
        hienThiThongKeGioiThieu();
    }
}
