/*
  TỆP: src/js/profile.js
  VAI TRÒ: Điều khiển Trang Hồ sơ cá nhân (profile.html).
  CHỨC NĂNG CHÍNH:
    - Cập nhật thông tin cá nhân, đổi mật khẩu, xem danh sách khóa học yêu thích và thống kê học tập.
*/

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    var nguoiDungHienTai = layNguoiDungHienTai();
    if (!nguoiDungHienTai || !nguoiDungHienTai.email) {
        luuThongBaoChoChuyenTrang('Vui lòng đăng nhập để xem Hồ sơ cá nhân!', 'warning');
        luuDuongDanQuayLai(window.location.href);
        window.location.href = layDuongDanTrang('login.html');
        return;
    }
    taiHoSoNguoiDung();
    hienThiKhoaHocYeuThichHoSo();
    ganSuKienCapNhatHoSo();
    if (typeof ganSuKienAnHienMatKhau === 'function') {
        ganSuKienAnHienMatKhau();
    }
});

function taiHoSoNguoiDung() {
    var nguoiDungHienTai = layNguoiDungHienTai();
    if (!nguoiDungHienTai) {
        return;
    }

    var danhSachNguoiDung = docDuLieuJSON(KHOA_LUU_TAI_KHOAN, []);
    var thongTinKhop = nguoiDungHienTai;

    for (var i = 0; i < danhSachNguoiDung.length; i++) {
        if (danhSachNguoiDung[i] && typeof danhSachNguoiDung[i].email === 'string' && typeof nguoiDungHienTai.email === 'string' &&
            danhSachNguoiDung[i].email.toLowerCase() === nguoiDungHienTai.email.toLowerCase()) {
            thongTinKhop = danhSachNguoiDung[i];
            break;
        }
    }

    var chuoiHoTen = thongTinKhop.fullName || 'Học Viên';
    var mangTu = chuoiHoTen.trim().split(' ');
    var chuCaiDau = 'HV';
    if (mangTu.length > 1) {
        chuCaiDau = (mangTu[0].charAt(0) + mangTu[mangTu.length - 1].charAt(0)).toUpperCase();
    } else if (mangTu[0].length > 0) {
        chuCaiDau = mangTu[0].substring(0, 2).toUpperCase();
    }

    var khungAv = document.getElementById('chu-anh-dai-dien-ho-so');
    if (khungAv) {
        var urlAv = kiemTraDuongDanAnToan(thongTinKhop.avatar || '', '');
        if (urlAv !== '') {
            khungAv.innerHTML = '<img src="' + maHoaHTML(urlAv) + '" alt="Ảnh đại diện" class="w-100 h-100 rounded-circle object-fit-cover" referrerpolicy="no-referrer">';
        } else {
            khungAv.textContent = chuCaiDau;
        }
    }
    document.getElementById('ten-hien-thi-ho-so').textContent = thongTinKhop.fullName || 'Học Viên';
    document.getElementById('email-hien-thi-ho-so').textContent = thongTinKhop.email || '';
    document.getElementById('nhan-vai-tro-ho-so').textContent = 'Học viên chính thức';

    document.getElementById('hien-thi-ho-ten-ho-so').textContent = thongTinKhop.fullName || 'Chưa cập nhật';
    document.getElementById('hien-thi-email-ho-so').textContent = thongTinKhop.email || 'Chưa cập nhật';
    document.getElementById('hien-thi-sdt-ho-so').textContent = thongTinKhop.phone || 'Chưa cập nhật';
    document.getElementById('hien-thi-dia-chi-ho-so').textContent = thongTinKhop.address || 'Chưa cập nhật';
    document.getElementById('hien-thi-ngay-tao-ho-so').textContent = thongTinKhop.createdAt || '01/01/2026';

    var hopCanhBao = document.getElementById('canh-bao-bo-sung-ho-so');
    if (hopCanhBao) {
        var chuaCoMatKhau = thongTinKhop.authProvider === 'google' && (thongTinKhop.hasPassword === false || !thongTinKhop.password);
        var thieuThongTin = !thongTinKhop.phone || !thongTinKhop.address;
        if (chuaCoMatKhau || thieuThongTin) {
            hopCanhBao.className = 'alert alert-warning border small mb-4';
            hopCanhBao.innerHTML = '<i class="bi bi-exclamation-circle-fill me-1"></i>Hồ sơ của bạn còn thiếu ' +
                (thieuThongTin ? '<strong>số điện thoại/địa chỉ</strong>' : '') +
                (thieuThongTin && chuaCoMatKhau ? ' và ' : '') +
                (chuaCoMatKhau ? '<strong>mật khẩu đăng nhập riêng</strong>' : '') +
                '. Bấm <strong>Cập nhật hồ sơ &amp; Mật khẩu</strong> ở góc trên để bổ sung bất cứ lúc nào.';
        } else {
            hopCanhBao.className = 'alert alert-light border small text-secondary mb-4';
            hopCanhBao.innerHTML = '<i class="bi bi-info-circle-fill text-primary me-1"></i>Bạn có thể cập nhật họ tên, số điện thoại, địa chỉ và mật khẩu đăng nhập bất cứ lúc nào để đồng bộ khi thanh toán và cấp chứng nhận.';
        }
    }

    var tatCaDonHang = layTatCaDonHang();
    var soDonCuaToi = 0;
    var tongSoKhoaHoc = 0;

    for (var j = 0; j < tatCaDonHang.length; j++) {
        var don = tatCaDonHang[j];
        if (!kiemTraTrangThaiDonHopLe(don)) {
            continue;
        }
        if (don && typeof don.customerEmail === 'string' && typeof thongTinKhop.email === 'string' && don.customerEmail.toLowerCase() === thongTinKhop.email.toLowerCase()) {
            soDonCuaToi = soDonCuaToi + 1;
            if (don.items) {
                tongSoKhoaHoc = tongSoKhoaHoc + don.items.length;
            }
        }
    }

    var soYeuThich = layDanhSachMaYeuThich().length;
    document.getElementById('thong-ke-don-hang-ho-so').textContent = String(soDonCuaToi);
    document.getElementById('thong-ke-khoa-hoc-ho-so').textContent = String(tongSoKhoaHoc);
    document.getElementById('thong-ke-yeu-thich-ho-so').textContent = String(soYeuThich);
}

function hienThiKhoaHocYeuThichHoSo() {
    var khungChua = document.getElementById('danh-sach-yeu-thich-ho-so');
    if (!khungChua) {
        return;
    }

    var danhSachYeuThich = layDanhSachKhoaHocYeuThich();
    if (danhSachYeuThich.length === 0) {
        khungChua.className = '';
        var maHTMLRong = '';
        maHTMLRong += '<div class="alert alert-light border text-muted mb-0">';
        maHTMLRong += '  Bạn chưa lưu khóa học yêu thích nào. <a href="' + layDuongDanTrang('courses.html') + '" class="fw-semibold text-decoration-none">Khám phá khóa học ngay</a>';
        maHTMLRong += '</div>';
        khungChua.innerHTML = maHTMLRong;
        return;
    }

    khungChua.className = 'luoi-khoa-hoc-nho';
    var maHTML = '';
    for (var i = 0; i < danhSachYeuThich.length; i++) {
        var khoaHoc = danhSachYeuThich[i];
        var anhAnToan = kiemTraDuongDanAnToan(khoaHoc.image, '');
        var maUrl = encodeURIComponent(khoaHoc.id || '');

        maHTML += '<article class="muc-khoa-hoc-yeu-thich-ho-so bg-light border rounded-3 h-100 p-3">';
        maHTML += '  <div class="d-flex align-items-center gap-3">';
        maHTML += '    <img src="' + maHoaHTML(anhAnToan) + '" alt="' + maHoaHTML(khoaHoc.title) + '" class="rounded anh-san-pham-gio-hang">';
        maHTML += '    <div class="overflow-hidden flex-grow-1">';
        maHTML += '      <a href="' + layDuongDanTrang('course-detail.html?id=' + maUrl) + '" class="fw-bold text-dark text-decoration-none d-block text-truncate">' + maHoaHTML(khoaHoc.title) + '</a>';
        maHTML += '      <div class="text-muted small">GV: ' + maHoaHTML(khoaHoc.instructor) + '</div>';
        maHTML += '      <div class="text-danger fw-bold">' + maHoaHTML(dinhDangTienVND(khoaHoc.salePrice)) + '</div>';
        maHTML += '    </div>';
        maHTML += '  </div>';
        maHTML += '</article>';
    }
    khungChua.innerHTML = maHTML;
}

function ganSuKienCapNhatHoSo() {
    var nutMo = document.getElementById('nut-mo-cap-nhat-ho-so');
    var hopThoai = document.getElementById('hop-thoai-cap-nhat-ho-so');
    var bieuMau = document.getElementById('bieu-mau-cap-nhat-ho-so');
    if (!nutMo || !hopThoai || !bieuMau) {
        return;
    }

    function timTaiKhoanHienTaiTrongKho() {
        var phien = layNguoiDungHienTai();
        if (!phien || !phien.email) return null;
        var kq = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
        var ds = kq.duLieu.slice();
        for (var i = 0; i < ds.length; i++) {
            if (ds[i] && typeof ds[i].email === 'string' && ds[i].email.toLowerCase() === phien.email.toLowerCase()) {
                return { ds: ds, index: i, user: ds[i], phien: phien };
            }
        }
        return null;
    }

    nutMo.addEventListener('click', function() {
        var duLieu = timTaiKhoanHienTaiTrongKho();
        if (!duLieu) return;
        var u = duLieu.user;
        var daCoMatKhau = !(u.hasPassword === false || !u.password);

        document.getElementById('ho-so-sua-ho-ten').value = u.fullName || '';
        document.getElementById('ho-so-sua-sdt').value = u.phone || '';
        document.getElementById('ho-so-sua-dia-chi').value = u.address || '';
        document.getElementById('ho-so-mat-khau-cu').value = '';
        document.getElementById('ho-so-mat-khau-moi').value = '';
        document.getElementById('ho-so-xac-nhan-mk').value = '';

        var nhomMkCu = document.getElementById('nhom-mat-khau-hien-tai-ho-so');
        var tieuDeMk = document.getElementById('tieu-de-muc-mat-khau-ho-so');
        if (nhomMkCu) {
            nhomMkCu.classList.toggle('d-none', !daCoMatKhau);
        }
        if (tieuDeMk) {
            tieuDeMk.innerHTML = daCoMatKhau
                ? '<i class="bi bi-shield-lock me-1"></i>Đổi mật khẩu đăng nhập (không bắt buộc)'
                : '<i class="bi bi-shield-lock me-1"></i>Tạo mật khẩu đăng nhập riêng cho tài khoản Google (không bắt buộc)';
        }

        moHopThoai(hopThoai);
    });

    bieuMau.addEventListener('submit', function(e) {
        e.preventDefault();
        var duLieu = timTaiKhoanHienTaiTrongKho();
        if (!duLieu) return;

        var hoTen = document.getElementById('ho-so-sua-ho-ten').value.trim();
        var sdt = document.getElementById('ho-so-sua-sdt').value.trim().replace(/\D/g, '');
        var diaChi = document.getElementById('ho-so-sua-dia-chi').value.trim();
        var mkCu = document.getElementById('ho-so-mat-khau-cu').value;
        var mkMoi = document.getElementById('ho-so-mat-khau-moi').value;
        var xacNhanMk = document.getElementById('ho-so-xac-nhan-mk').value;
        var daCoMatKhau = !(duLieu.user.hasPassword === false || !duLieu.user.password);

        if (!hoTen) {
            hienThiThongBao('Vui lòng nhập họ và tên hiển thị!', 'warning');
            return;
        }
        if (sdt !== '' && sdt.length !== 10) {
            hienThiThongBao('Số điện thoại phải gồm đúng 10 chữ số (hoặc để trống).', 'warning');
            return;
        }
        if (mkMoi !== '' || xacNhanMk !== '') {
            if (daCoMatKhau && mkCu !== duLieu.user.password) {
                hienThiThongBao('Mật khẩu hiện tại không chính xác!', 'danger');
                return;
            }
            if (mkMoi.length < 6) {
                hienThiThongBao('Mật khẩu mới phải có tối thiểu 6 ký tự!', 'warning');
                return;
            }
            if (mkMoi !== xacNhanMk) {
                hienThiThongBao('Mật khẩu xác nhận không khớp!', 'danger');
                return;
            }
            duLieu.user.password = mkMoi;
            duLieu.user.hasPassword = true;
        }

        duLieu.user.fullName = hoTen;
        duLieu.user.phone = sdt;
        duLieu.user.address = diaChi;
        duLieu.ds[duLieu.index] = duLieu.user;

        if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, duLieu.ds)) {
            hienThiThongBao('Không thể lưu thay đổi vào LocalStorage!', 'danger');
            return;
        }

        duLieu.phien.fullName = hoTen;
        duLieu.phien.phone = sdt;
        duLieu.phien.address = diaChi;
        themHoacCapNhatPhienNguoiDung(duLieu.phien);

        dongHopThoai(hopThoai);
        taiHoSoNguoiDung();
        if (typeof capNhatThanhMenu === 'function') {
            capNhatThanhMenu();
        }
        hienThiThongBao(mkMoi !== '' ? 'Đã cập nhật hồ sơ và thiết lập mật khẩu thành công!' : 'Đã cập nhật hồ sơ cá nhân thành công!', 'success');
    });
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap') {
        var phien = layNguoiDungHienTai();
        if (!phien || !phien.email) {
            window.location.replace(layDuongDanTrang('login.html'));
            return;
        }
        taiHoSoNguoiDung();
        hienThiKhoaHocYeuThichHoSo();
        return;
    }
    if (String(khoaThayDoi).indexOf('yeuThich') === 0 || khoaThayDoi === 'donHang' || khoaThayDoi === 'khoaHoc' || khoaThayDoi === KHOA_LUU_TAI_KHOAN) {
        taiHoSoNguoiDung();
        hienThiKhoaHocYeuThichHoSo();
    }
}
