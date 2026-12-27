/*
  TỆP: src/js/register.js
  VAI TRÒ: Xử lý đăng ký tài khoản học viên mới (register.html).
  CHỨC NĂNG CHÍNH:
    - Kiểm tra định dạng họ tên, email trùng lặp, độ dài mật khẩu và lưu tài khoản vào taiKhoan.
*/

var maXacThucDangKyHienTai = '';

document.addEventListener('DOMContentLoaded', function() {
    if (typeof ganSuKienAnHienMatKhau === 'function') {
        ganSuKienAnHienMatKhau();
    }
    var cheDoDangKy = layGiaTriThamSoUrl('mode');
    var phienHienTai = layNguoiDungHienTai();
    if (phienHienTai && phienHienTai.email && cheDoDangKy !== 'add') {
        window.location.replace(layDuongDanTrang('index.html'));
        return;
    }
    if (phienHienTai && phienHienTai.email && cheDoDangKy === 'add') {
        var cacLienKetDangNhap = document.querySelectorAll('a[href="login.html"]');
        for (var idxLk = 0; idxLk < cacLienKetDangNhap.length; idxLk++) {
            cacLienKetDangNhap[idxLk].setAttribute('href', 'login.html?mode=add');
        }
    }
    damBaoTaiKhoanQuanTri();
    taoMaXacThucDangKy();
    ganSuKienBieuMauDangKy();
});

function taoMaXacThucDangKy() {
    maXacThucDangKyHienTai = taoMaCaptcha(5);
    var phanTuHienThi = document.getElementById('hien-thi-ma-xac-thuc-dang-ky');
    if (phanTuHienThi) {
        phanTuHienThi.textContent = maXacThucDangKyHienTai;
    }
}

function ganSuKienBieuMauDangKy() {
    var bieuMauDangKy = document.getElementById('bieu-mau-dang-ky');
    var oSoDienThoai = document.getElementById('so-dien-thoai-dang-ky');
    var oMatKhau = document.getElementById('mat-khau-dang-ky');
    var oXacNhanMatKhau = document.getElementById('xac-nhan-mat-khau-dang-ky');
    var oNhapMaXacThuc = document.getElementById('o-nhap-ma-xac-thuc-dang-ky');
    var nutDoiMa = document.getElementById('nut-doi-ma-xac-thuc-dang-ky');

    if (nutDoiMa) {
        nutDoiMa.addEventListener('click', taoMaXacThucDangKy);
    }

    if (!bieuMauDangKy) {
        return;
    }

    ganChiChoNhapSo(oSoDienThoai);

    bieuMauDangKy.addEventListener('submit', function(e) {
        e.preventDefault();

        var hoTen = document.getElementById('ho-ten-dang-ky').value.trim();
        var email = document.getElementById('email-dang-ky').value.trim();
        var soDienThoai = oSoDienThoai.value.trim();
        var oDiaChi = document.getElementById('dia-chi-dang-ky');
        var diaChi = (oDiaChi && oDiaChi.value.trim() !== '') ? oDiaChi.value.trim() : '';
        var matKhau = oMatKhau.value;
        var xacNhanMatKhau = oXacNhanMatKhau.value;

        if (hoTen === '') {
            hienThiThongBao('Vui lòng nhập họ và tên!', 'danger');
            document.getElementById('ho-ten-dang-ky').focus();
            return;
        }

        if (!kiemTraEmailHopLe(email)) {
            hienThiThongBao('Địa chỉ email không đúng định dạng!', 'danger');
            document.getElementById('email-dang-ky').focus();
            return;
        }

        if (soDienThoai.length !== 10) {
            hienThiThongBao('Số điện thoại không hợp lệ! Vui lòng nhập chính xác 10 chữ số.', 'danger');
            oSoDienThoai.focus();
            return;
        }

        if (diaChi === '') {
            hienThiThongBao('Vui lòng nhập địa chỉ mặc định khi đăng ký!', 'danger');
            if (oDiaChi) oDiaChi.focus();
            return;
        }

        if (matKhau.length < 6) {
            hienThiThongBao('Mật khẩu quá ngắn! Vui lòng nhập tối thiểu 6 ký tự.', 'danger');
            oMatKhau.focus();
            return;
        }

        if (matKhau !== xacNhanMatKhau) {
            hienThiThongBao('Mật khẩu xác nhận không khớp! Vui lòng nhập lại.', 'danger');
            oXacNhanMatKhau.focus();
            return;
        }

        if (oNhapMaXacThuc && oNhapMaXacThuc.value.trim().toUpperCase() !== maXacThucDangKyHienTai) {
            hienThiThongBao('Mã xác thực Captcha không chính xác! Vui lòng nhập lại.', 'danger');
            taoMaXacThucDangKy();
            oNhapMaXacThuc.value = '';
            oNhapMaXacThuc.focus();
            return;
        }

        var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
        if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
            hienThiThongBao('Dữ liệu tài khoản trong LocalStorage đang bị lỗi JSON, chưa thể đăng ký mới.', 'danger');
            return;
        }

        var danhSachNguoiDung = ketQuaDoc.duLieu.slice();
        var taiKhoanTrung = null;
        for (var i = 0; i < danhSachNguoiDung.length; i++) {
            if (danhSachNguoiDung[i] && typeof danhSachNguoiDung[i].email === 'string' && danhSachNguoiDung[i].email.toLowerCase() === email.toLowerCase()) {
                taiKhoanTrung = danhSachNguoiDung[i];
                break;
            }
        }

        if (taiKhoanTrung) {
            if (taiKhoanTrung.authProvider === 'google' && (taiKhoanTrung.hasPassword === false || !taiKhoanTrung.password)) {
                hienThiThongBao('Email này đã được liên kết với tài khoản Google. Vui lòng chuyển sang trang Đăng nhập và chọn "Tiếp tục với Google".', 'warning');
            } else {
                hienThiThongBao('Email này đã được đăng ký! Vui lòng sử dụng email khác hoặc đăng nhập.', 'danger');
            }
            document.getElementById('email-dang-ky').focus();
            return;
        }

        var thoiDiemHienTai = new Date();
        var taiKhoanMoi = {
            id: taoMaDuyNhat('USR_', danhSachNguoiDung, 'id'),
            fullName: hoTen,
            email: email,
            phone: soDienThoai,
            address: diaChi,
            password: matKhau,
            authProvider: 'local',
            hasPassword: true,
            role: 'user',
            status: 'active',
            createdAt: thoiDiemHienTai.toLocaleDateString('vi-VN')
        };

        danhSachNguoiDung.push(taiKhoanMoi);
        if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, danhSachNguoiDung)) {
            hienThiThongBao('Không thể lưu tài khoản mới vào LocalStorage (bộ nhớ đầy hoặc bị chặn).', 'danger');
            return;
        }

        var phienSauDangKy = layNguoiDungHienTai();
        var dichDangNhap = layDuongDanTrang((phienSauDangKy && phienSauDangKy.email) ? 'login.html?mode=add' : 'login.html');
        luuThongBaoChoChuyenTrang('Đăng ký tài khoản thành công! Vui lòng đăng nhập để bắt đầu học tập.', 'success');
        window.location.href = dichDangNhap;
    });
}
