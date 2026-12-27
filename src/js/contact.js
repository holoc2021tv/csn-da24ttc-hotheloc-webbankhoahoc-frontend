/*
  TỆP: src/js/contact.js
  VAI TRÒ: Xử lý biểu mẫu Liên hệ & Hỗ trợ (contact.html).
  CHỨC NĂNG CHÍNH:
    - Kiểm tra dữ liệu đầu vào (nội dung tối thiểu 20 ký tự) và lưu yêu cầu vào lienHe cho Admin.
*/

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    dienSanThongTinLienHe();
    ganSuKienBieuMauLienHe();
});

function dienSanThongTinLienHe() {
    var nguoiDung = (typeof layNguoiDungHienTai === 'function') ? layNguoiDungHienTai() : null;
    if (!nguoiDung) return;
    var oHoTen = document.getElementById('ho-ten-lien-he');
    var oEmail = document.getElementById('email-lien-he');
    if (oHoTen && !oHoTen.value.trim() && (nguoiDung.fullName || nguoiDung.hoTen)) {
        oHoTen.value = nguoiDung.fullName || nguoiDung.hoTen;
    }
    if (oEmail && !oEmail.value.trim() && nguoiDung.email) {
        oEmail.value = nguoiDung.email;
    }
}

function ganSuKienBieuMauLienHe() {
    var bieuMauLienHe = document.getElementById('bieu-mau-lien-he');
    if (!bieuMauLienHe) {
        return;
    }

    bieuMauLienHe.setAttribute('novalidate', 'novalidate');
    bieuMauLienHe.addEventListener('submit', function(e) {
        e.preventDefault();
        xuLyGuiLienHe(bieuMauLienHe);
    });
}

function xuLyGuiLienHe(bieuMauLienHe) {
    var oHoTen = document.getElementById('ho-ten-lien-he');
    var oEmail = document.getElementById('email-lien-he');
    var oTieuDe = document.getElementById('tieu-de-lien-he');
    var oNoiDung = document.getElementById('noi-dung-lien-he');

    var hoTen = oHoTen ? oHoTen.value.trim() : '';
    var email = oEmail ? oEmail.value.trim() : '';
    var tieuDe = oTieuDe ? oTieuDe.value.trim() : '';
    var noiDung = oNoiDung ? oNoiDung.value.trim() : '';

    if (hoTen === '') {
        hienThiThongBao('Vui lòng nhập họ và tên!', 'danger');
        if (oHoTen) oHoTen.focus();
        return;
    }

    if (!kiemTraEmailHopLe(email)) {
        hienThiThongBao('Địa chỉ email không đúng định dạng!', 'danger');
        if (oEmail) oEmail.focus();
        return;
    }

    if (tieuDe === '') {
        hienThiThongBao('Vui lòng nhập tiêu đề liên hệ!', 'danger');
        if (oTieuDe) oTieuDe.focus();
        return;
    }

    if (noiDung === '') {
        hienThiThongBao('Vui lòng nhập nội dung tin nhắn!', 'danger');
        if (oNoiDung) oNoiDung.focus();
        return;
    }

    if (noiDung.length < 20) {
        hienThiThongBao('Nội dung tin nhắn phải có ít nhất 20 ký tự!', 'danger');
        if (oNoiDung) oNoiDung.focus();
        return;
    }

    var ketQua = luuLienHeMoi(hoTen, email, tieuDe, noiDung);
    if (ketQua.success) {
        hienThiThongBao(ketQua.message, 'success');
        bieuMauLienHe.reset();
    } else {
        hienThiThongBao(ketQua.message, 'danger');
    }
}
