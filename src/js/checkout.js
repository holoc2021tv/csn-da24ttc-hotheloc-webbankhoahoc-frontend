/*
  TỆP: src/js/checkout.js
  VAI TRÒ: Điều khiển Trang Thanh toán VietQR (checkout.html).
  CHỨC NĂNG CHÍNH:
    - Tính tạm tính, áp dụng mã giảm giá (chặn tổng tiền âm < 0đ) và cập nhật mã VietQR tự động.
    - Không tự sinh đơn rác khi mở trang/đổi voucher; chỉ tạo hoặc cập nhật 1 đơn chờ khi xác nhận đặt hàng.
    - Đảm bảo mã nội dung chuyển khoản EDU... duy nhất và làm phẳng chuỗi đóng đơn trùng lặp.
*/

var maVoucherDangApDung = '';
var soTienGiamDangApDung = 0;
var daKhoiPhucVoucherTuPhien = false;
var dangXuLyThanhToan = false;
var khoaChongTrungDonCuoi = '';
var thongTinMaThanhToanHienTai = null;

function chupSnapshotLocalStorageThanhToan() {
    var cacKhoa = [KHOA_LUU_DON_HANG, KHOA_LUU_KHOA_HOC, KHOA_NHAT_KY_PHAN_TICH, KHOA_LUU_MA_GIAM_GIA, KHOA_LUU_GIO_HANG, layKhoaPhamVi(KHOA_LUU_GIO_HANG), KHOA_DON_VIETQR_CHO, KHOA_VIETQR_DA_THANH_TOAN, KHOA_DEM_MA_THANH_TOAN];
    return chupSnapshotLocalStorage(cacKhoa);
}

function khoiPhucSnapshotLocalStorageThanhToan(snapshot) {
    return khoiPhucSnapshotLocalStorage(snapshot);
}

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    dienSanThongTinNguoiDung();
    khoiPhucHoacTaoDonVietQR();
    ganSuKienCopyNhanhVietQR();
    hienThiTomTatDonHang();
    ganSuKienChonThanhToan();
    ganSuKienVoucherThanhToan();
    ganSuKienBieuMauThanhToan();
});

function taoMaQRSVG(chuoiMa) {
    var kichThuoc = 11;
    var oVuong = 12;
    var dem = 12;
    var tongRong = kichThuoc * oVuong + dem * 2;
    var maBam = 0;
    var chuoi = String(chuoiMa || 'EDUCOURSES');
    for (var idx = 0; idx < chuoi.length; idx++) {
        maBam = ((maBam << 5) - maBam + chuoi.charCodeAt(idx)) | 0;
    }

    var svg = '<svg viewBox="0 0 ' + tongRong + ' ' + tongRong + '" width="144" height="144" role="img" aria-label="Mã QR thanh toán duy nhất">';
    svg += '<rect x="0" y="0" width="' + tongRong + '" height="' + tongRong + '" fill="#ffffff"/>';
    for (var r = 0; r < kichThuoc; r++) {
        for (var c = 0; c < kichThuoc; c++) {
            var goc = (r < 3 && c < 3) || (r < 3 && c >= kichThuoc - 3) || (r >= kichThuoc - 3 && c < 3);
            var bit = ((maBam >> ((r * kichThuoc + c) % 24)) + r * 7 + c * 13 + chuoi.charCodeAt((r + c) % chuoi.length)) % 2 === 0;
            if (goc || bit) {
                svg += '<rect x="' + (dem + c * oVuong) + '" y="' + (dem + r * oVuong) + '" width="' + (oVuong - 1) + '" height="' + (oVuong - 1) + '" rx="1.5" fill="#1e293b"/>';
            }
        }
    }
    svg += '</svg>';
    return svg;
}

function lamMoiMaThanhToanPhienHienTai() {
    var taiKhoan = layTaiKhoanThanhToanHopLe();
    var email = (taiKhoan && taiKhoan.email) ? taiKhoan.email : 'guest';
    thongTinMaThanhToanHienTai = taoMaThanhToanDuyNhat(email);

    var oMa = document.getElementById('hien-thi-ma-thanh-toan');
    if (oMa) {
        oMa.textContent = thongTinMaThanhToanHienTai.paymentCode;
    }
    var oQR = document.getElementById('khung-svg-ma-qr');
    if (oQR) {
        oQR.innerHTML = taoMaQRSVG(thongTinMaThanhToanHienTai.paymentCode);
    }
    var ghiChuQR = document.getElementById('noi-dung-chuyen-khoan-qr');
    if (ghiChuQR) {
        ghiChuQR.textContent = 'Nội dung chuyển khoản: ' + thongTinMaThanhToanHienTai.transferContent;
    }
}

var NGAN_HANG_VIETQR = 'MB';
var STK_VIETQR = '0372765126';
var TEN_TK_VIETQR = 'EDUCOURSES DEMO';
var boDemNguocVietQRId = null;
var boKiemTraTrangThaiId = null;

/*
  Sinh mã nội dung chuyển khoản VietQR (EDUxxxx) duy nhất trên toàn bộ hệ thống.
  Kiểm tra đối chiếu với toàn bộ donHang và bản nháp hiện hành để không bao giờ trùng mã.
*/
function taoMaChuyenKhoanDuyNhatVietQR() {
    var danhSachDon = typeof layTatCaDonHang === 'function' ? layTatCaDonHang() : [];
    var daTonTai = {};
    for (var i = 0; i < danhSachDon.length; i++) {
        var d = danhSachDon[i];
        if (!d) continue;
        if (d.transferContent) daTonTai[String(d.transferContent).toUpperCase()] = true;
        if (d.paymentCode) daTonTai[String(d.paymentCode).toUpperCase()] = true;
    }
    var donChoHienTai = layDonVietQRDangCho();
    if (donChoHienTai && donChoHienTai.orderCode) {
        daTonTai[String(donChoHienTai.orderCode).toUpperCase()] = true;
    }
    var maNgan = '';
    for (var lan = 0; lan < 60; lan++) {
        maNgan = 'EDU' + String(Math.floor(100000 + Math.random() * 900000));
        if (!daTonTai[maNgan]) return maNgan;
    }
    return 'EDU' + String(Date.now()).slice(-6);
}

function taoChuKyGioHangVietQR(danhSachGio) {
    if (!Array.isArray(danhSachGio) || danhSachGio.length === 0) return '';
    var danhSachMa = [];
    for (var i = 0; i < danhSachGio.length; i++) {
        var mon = danhSachGio[i];
        if (mon && mon.id) {
            danhSachMa.push(String(mon.id).trim().toUpperCase() + ':' + Number(mon.quantity || 1));
        }
    }
    danhSachMa.sort();
    return danhSachMa.join(',');
}

function datLaiTrangThaiThanhToanKhiRong() {
    dungBoHenGioVietQR();
    xoaDonVietQRDangCho();
    maVoucherDangApDung = '';
    soTienGiamDangApDung = 0;
    thongTinMaThanhToanHienTai = null;

    var oNhapVoucher = document.getElementById('o-nhap-ma-giam-gia');
    if (oNhapVoucher) oNhapVoucher.value = '';
    var thongBaoVoucher = document.getElementById('thong-bao-ma-giam-gia');
    if (thongBaoVoucher) {
        thongBaoVoucher.className = 'small text-success mt-1 d-none';
        thongBaoVoucher.textContent = '';
    }
    var dongGiam = document.getElementById('dong-giam-gia-thanh-toan');
    if (dongGiam) dongGiam.classList.add('d-none');
    var oTienGiam = document.getElementById('so-tien-giam-thanh-toan');
    if (oTienGiam) oTienGiam.textContent = '-0đ';

    var khungMaQR = document.getElementById('khung-thanh-toan-qr');
    if (khungMaQR) khungMaQR.classList.add('d-none');
    var anhVietQR = document.getElementById('anh-vietqr-dong');
    if (anhVietQR) {
        anhVietQR.src = '';
        anhVietQR.classList.add('d-none');
    }
    var oQR = document.getElementById('khung-svg-ma-qr');
    if (oQR) oQR.innerHTML = '';
    var oTienQR = document.getElementById('vietqr-so-tien');
    if (oTienQR) oTienQR.textContent = '0đ';
    var oMaQR = document.getElementById('hien-thi-ma-thanh-toan');
    if (oMaQR) oMaQR.textContent = '---';
    var oDongHo = document.getElementById('dong-ho-dem-nguoc-vietqr');
    if (oDongHo) oDongHo.textContent = '15:00';
}

function khoiPhucHoacTaoDonVietQR(batBuocTaoMoi) {
    var taiKhoan = layTaiKhoanThanhToanHopLe();
    var gioHienTai = layGioHang();
    if (!taiKhoan || !taiKhoan.email || !Array.isArray(gioHienTai) || gioHienTai.length === 0) {
        var khungMaQRAn = document.getElementById('khung-thanh-toan-qr');
        if (khungMaQRAn) khungMaQRAn.classList.add('d-none');
        dungBoHenGioVietQR();
        return false;
    }
    var donCho = layDonVietQRDangCho();
    var email = String(taiKhoan.email).trim().toLowerCase();
    var chuKyGio = taoChuKyGioHangVietQR(gioHienTai);

    var trangThaiDonCu = (donCho && donCho.orderCode) ? kiemTraTrangThaiDonHangVietQR(donCho.orderCode) : '';
    var donCuDaDong = (trangThaiDonCu === 'paid' || trangThaiDonCu === 'cancelled');
    var gioHangDaThayDoi = Boolean(donCho && donCho.cartSignature && donCho.cartSignature !== chuKyGio);

    var canTaoMoi = Boolean(batBuocTaoMoi) || !donCho || String(donCho.userEmail || '').toLowerCase() !== email || Number(donCho.expiresAt || 0) <= Date.now() || donCuDaDong || gioHangDaThayDoi;

    // Khôi phục lại mã giảm giá đang áp dụng khi người dùng bấm F5 tải lại trang trong cùng phiên VietQR hợp lệ
    if (!canTaoMoi && !daKhoiPhucVoucherTuPhien && !maVoucherDangApDung && donCho.discountCode) {
        var tinhTam = tinhToanGiaTriDonHang(gioHienTai, '');
        var tamTinh = tinhTam.hopLe ? tinhTam.tongTamTinh : 0;
        var kqPhucHoiVoucher = tinhGiamGiaVoucher(donCho.discountCode, tamTinh);
        if (kqPhucHoiVoucher.hopLe) {
            maVoucherDangApDung = kqPhucHoiVoucher.ma;
            var oNhapVoucher = document.getElementById('o-nhap-ma-giam-gia');
            if (oNhapVoucher) oNhapVoucher.value = kqPhucHoiVoucher.ma;
            var thongBaoVoucher = document.getElementById('thong-bao-ma-giam-gia');
            if (thongBaoVoucher) {
                thongBaoVoucher.className = 'small text-success mt-1';
                thongBaoVoucher.textContent = kqPhucHoiVoucher.thongBao;
            }
        }
    }
    daKhoiPhucVoucherTuPhien = true;

    var ketQuaTinh = tinhToanGiaTriDonHang(gioHienTai, maVoucherDangApDung);
    var soTien = ketQuaTinh.hopLe ? Math.max(0, Number(ketQuaTinh.tongThanhToan || 0)) : 0;

    // Chuẩn thương mại điện tử: mỗi khi số tiền hoặc mã giảm giá thay đổi -> tự sinh mã đơn / nội dung CK mới
    var giaTriThanhToanDaDoi = Boolean(
        !canTaoMoi && donCho &&
        (Number(donCho.amount) !== soTien || String(donCho.discountCode || '') !== String(ketQuaTinh.maVoucherHopLe || ''))
    );
    if (giaTriThanhToanDaDoi) {
        // Nếu mã cũ đã từng tạo đơn chờ PENDING thì tự đóng để không tồn tại đơn lệch số tiền
        if (String(donCho.status || '').toUpperCase() === 'PENDING' && donCho.orderCode) {
            var kqDocDonCu = docDuLieuJSONCoTrangThai(KHOA_LUU_DON_HANG, true);
            if (kqDocDonCu.tonTai && kqDocDonCu.hopLe) {
                var dsDonCu = kqDocDonCu.duLieu.slice();
                var daDongCu = false;
                for (var cIdx = 0; cIdx < dsDonCu.length; cIdx++) {
                    if (dsDonCu[cIdx] && dsDonCu[cIdx].transferContent === donCho.orderCode && String(dsDonCu[cIdx].orderStatus || '').toLowerCase() === 'pending') {
                        dsDonCu[cIdx].orderStatus = 'cancelled';
                        dsDonCu[cIdx].status = 'Đã đóng do thay đổi mã giảm giá / tổng tiền thanh toán';
                        daDongCu = true;
                    }
                }
                if (daDongCu) {
                    luuTatCaDonHang(dsDonCu);
                }
            }
        }
        canTaoMoi = true;
    }

    if (canTaoMoi) {
        var snapshot = chupSnapshotLocalStorage([KHOA_DON_VIETQR_CHO, KHOA_VIETQR_DA_THANH_TOAN, KHOA_DEM_MA_THANH_TOAN]);
        if (!snapshot) {
            hienThiThongBao('Không thể đọc LocalStorage để tạo phiên VietQR.', 'danger');
            return false;
        }
        var thongTinMa = taoMaThanhToanDuyNhat(email);
        var maNgan = taoMaChuyenKhoanDuyNhatVietQR();
        donCho = {
            orderCode: maNgan,
            paymentCode: maNgan,
            transferContent: maNgan,
            refPaymentCode: thongTinMa.paymentCode,
            amount: soTien,
            discountCode: ketQuaTinh.maVoucherHopLe || '',
            cartSignature: chuKyGio,
            userEmail: email,
            expiresAt: Date.now() + (15 * 60 * 1000),
            status: 'DRAFT'
        };
        if (!luuDonVietQRDangCho(donCho)) {
            var khoiPhucThanhCong = khoiPhucSnapshotLocalStorage(snapshot);
            hienThiThongBao(khoiPhucThanhCong
                ? 'Không thể lưu phiên VietQR. Dữ liệu trước đó đã được khôi phục.'
                : 'Không thể lưu phiên VietQR và không thể khôi phục đầy đủ dữ liệu LocalStorage.', 'danger');
            return false;
        }
    } else if (donCho.cartSignature !== chuKyGio) {
        donCho.cartSignature = chuKyGio;
        luuDonVietQRDangCho(donCho);
    }

    thongTinMaThanhToanHienTai = {
        paymentCode: donCho.orderCode,
        transferContent: donCho.orderCode
    };
    capNhatGiaoDienVietQR(donCho);
    batDauDemNguoc15Phut(donCho);
    return true;
}

function capNhatGiaoDienVietQR(donCho) {
    if (!donCho) return;
    var oMa = document.getElementById('hien-thi-ma-thanh-toan');
    if (oMa) oMa.textContent = donCho.orderCode;

    var oTien = document.getElementById('vietqr-so-tien');
    if (oTien) oTien.textContent = dinhDangTienVND(donCho.amount || 0);

    var ghiChuQR = document.getElementById('noi-dung-chuyen-khoan-qr');
    if (ghiChuQR) {
        ghiChuQR.textContent = 'Nội dung chuyển khoản bắt buộc: ' + donCho.orderCode + ' (' + dinhDangTienVND(donCho.amount || 0) + ')';
    }

    var oQR = document.getElementById('khung-svg-ma-qr');
    if (oQR) oQR.innerHTML = taoMaQRSVG(donCho.orderCode);

    var anhVietQR = document.getElementById('anh-vietqr-dong');
    if (anhVietQR && Number(donCho.amount) > 0) {
        var urlVietQR = 'https://img.vietqr.io/image/' + NGAN_HANG_VIETQR + '-' + STK_VIETQR + '-qr_only.png?amount=' + encodeURIComponent(donCho.amount) + '&addInfo=' + encodeURIComponent(donCho.orderCode) + '&accountName=' + encodeURIComponent(TEN_TK_VIETQR);
        anhVietQR.onload = function() {
            anhVietQR.classList.remove('d-none');
            if (oQR) oQR.classList.add('d-none');
            var ghiChuMinhHoaCu = document.getElementById('ghi-chu-qr-minh-hoa');
            if (ghiChuMinhHoaCu && ghiChuMinhHoaCu.parentNode) ghiChuMinhHoaCu.parentNode.removeChild(ghiChuMinhHoaCu);
        };
        anhVietQR.onerror = function() {
            anhVietQR.classList.add('d-none');
            if (oQR) oQR.classList.remove('d-none');
            var ghiChuMinhHoa = document.getElementById('ghi-chu-qr-minh-hoa');
            if (!ghiChuMinhHoa && oQR) {
                ghiChuMinhHoa = document.createElement('div');
                ghiChuMinhHoa.id = 'ghi-chu-qr-minh-hoa';
                ghiChuMinhHoa.className = 'small text-danger mt-2';
                ghiChuMinhHoa.textContent = 'Không tải được mã QR trực tuyến, vui lòng kiểm tra kết nối mạng.';
                oQR.parentNode.insertBefore(ghiChuMinhHoa, oQR.nextSibling);
            }
        };
        anhVietQR.src = urlVietQR;
    }
}

function dungBoHenGioVietQR() {
    if (boDemNguocVietQRId) {
        clearInterval(boDemNguocVietQRId);
        boDemNguocVietQRId = null;
    }
    if (boKiemTraTrangThaiId) {
        clearInterval(boKiemTraTrangThaiId);
        boKiemTraTrangThaiId = null;
    }
}

window.addEventListener('beforeunload', dungBoHenGioVietQR);

function batDauDemNguoc15Phut(donCho) {
    if (boDemNguocVietQRId) {
        clearInterval(boDemNguocVietQRId);
        boDemNguocVietQRId = null;
    }
    var oDongHo = document.getElementById('dong-ho-dem-nguoc-vietqr');
    if (!oDongHo || !donCho) return;

    function capNhatDongHo() {
        var conLaiMs = Number(donCho.expiresAt) - Date.now();
        if (conLaiMs <= 0) {
            oDongHo.textContent = '00:00';
            clearInterval(boDemNguocVietQRId);
            boDemNguocVietQRId = null;
            if (boKiemTraTrangThaiId) {
                clearInterval(boKiemTraTrangThaiId);
                boKiemTraTrangThaiId = null;
            }
            xoaDonVietQRDangCho();
            hienThiThongBao('Phiên thanh toán VietQR đã hết hạn 15 phút. Đang tạo mã đơn mới!', 'warning');
            khoiPhucHoacTaoDonVietQR();
            return;
        }
        var tongGiay = Math.floor(conLaiMs / 1000);
        var phut = Math.floor(tongGiay / 60);
        var giay = tongGiay % 60;
        oDongHo.textContent = (phut < 10 ? '0' + phut : phut) + ':' + (giay < 10 ? '0' + giay : giay);
    }

    capNhatDongHo();
    boDemNguocVietQRId = setInterval(capNhatDongHo, 1000);
}

function kiemTraTrangThaiDonHangVietQR(maDon) {
    if (!maDon) return 'pending';
    var ketQuaDocDon = docDuLieuJSONCoTrangThai(KHOA_LUU_DON_HANG, true);
    if (ketQuaDocDon.tonTai && ketQuaDocDon.hopLe) {
        var danhSachDon = ketQuaDocDon.duLieu;
        for (var i = 0; i < danhSachDon.length; i++) {
            var don = danhSachDon[i];
            if (don && String(don.transferContent) === String(maDon)) {
                var tt = don.orderStatus ? String(don.orderStatus).toLowerCase() : '';
                if (tt === 'paid' || tt === 'paid_simulated') {
                    return 'paid';
                }
                return tt || 'pending';
            }
        }
    }
    return 'pending';
}

function hoanTatDonVietQRTuDong(donHienTai) {
    dungBoHenGioVietQR();
    luuGioHang([]);
    xoaDonVietQRDangCho();
    if (donHienTai && donHienTai.discountCode && typeof tangLuotDungMaGiamGia === 'function') {
        var daTinhLuotVoucher = false;
        var dsDon = layTatCaDonHang();
        for (var i = 0; i < dsDon.length; i++) {
            if (dsDon[i] && (dsDon[i].orderId === donHienTai.purchaseOrderId || dsDon[i].transferContent === donHienTai.orderCode)) {
                if (dsDon[i].couponCounted) {
                    daTinhLuotVoucher = true;
                }
                break;
            }
        }
        if (!daTinhLuotVoucher) {
            tangLuotDungMaGiamGia(donHienTai.discountCode);
        }
    }
    hienThiThongBao('Thanh toán thành công! Khóa học đã được kích hoạt.', 'success');
    setTimeout(function() {
        window.location.href = layDuongDanTrang('my-courses.html');
    }, 800);
}

var daGanLangNgheStorageVietQR = false;

function batDauVongLapKiemTraVietQR() {
    if (boKiemTraTrangThaiId) {
        clearInterval(boKiemTraTrangThaiId);
        boKiemTraTrangThaiId = null;
    }
    var donCho = layDonVietQRDangCho();
    if (!donCho) {
        khoiPhucHoacTaoDonVietQR();
        donCho = layDonVietQRDangCho();
    }

    var oTrangThai = document.getElementById('trang-thai-cho-vietqr');
    if (oTrangThai) oTrangThai.classList.remove('d-none');

    function kiemTraVaChuyenTrang() {
        var donHienTai = layDonVietQRDangCho();
        if (!donHienTai) {
            dungBoHenGioVietQR();
            return;
        }
        if (kiemTraTrangThaiDonHangVietQR(donHienTai.orderCode) === 'paid') {
            hoanTatDonVietQRTuDong(donHienTai);
        }
    }

    if (!daGanLangNgheStorageVietQR) {
        daGanLangNgheStorageVietQR = true;
        window.addEventListener('storage', function(suKien) {
            if (!suKien || suKien.key === KHOA_LUU_DON_HANG) {
                kiemTraVaChuyenTrang();
            }
        });
    }

    boKiemTraTrangThaiId = setInterval(kiemTraVaChuyenTrang, 3000);
}

function timKhoaHocDaSoHuuTrongDanhSach(danhSachMon, emailNguoiMua) {
    var dsTrung = [];
    if (!Array.isArray(danhSachMon) || !emailNguoiMua || typeof kiemTraDaMuaKhoaHoc !== 'function') {
        return dsTrung;
    }
    var emailChuan = String(emailNguoiMua).trim().toLowerCase();
    for (var i = 0; i < danhSachMon.length; i++) {
        var mon = danhSachMon[i];
        if (mon && mon.id && kiemTraDaMuaKhoaHoc(mon.id, emailChuan)) {
            dsTrung.push(mon.title || mon.id);
        }
    }
    return dsTrung;
}

function taoDonHangChoVietQR(thongTinNguoiMua, phuongThucChiDinh) {
    var donCho = layDonVietQRDangCho();
    if (!donCho) {
        khoiPhucHoacTaoDonVietQR(false);
        donCho = layDonVietQRDangCho();
    }
    var ketQuaTinh = tinhToanGiaTriDonHang(thongTinNguoiMua.danhSachGioHang, maVoucherDangApDung);
    if (!donCho || !ketQuaTinh.hopLe || ketQuaTinh.tongThanhToan <= 0) {
        hienThiThongBao('Không thể tạo đơn chờ xác nhận. Vui lòng kiểm tra lại giỏ hàng và tổng tiền.', 'danger');
        return { success: false };
    }

    var dsDaSoHuu = timKhoaHocDaSoHuuTrongDanhSach(ketQuaTinh.danhSachMonHopLe, thongTinNguoiMua.email);
    if (dsDaSoHuu.length > 0) {
        hienThiThongBao('Bạn đã sở hữu khóa học: ' + dsDaSoHuu.join(', ') + '. Vui lòng bỏ khóa học đã mua khỏi giỏ trước khi đặt đơn mới.', 'warning');
        return { success: false, message: 'Khóa học đã sở hữu.' };
    }

    var ketQuaDocDon = docDuLieuJSONCoTrangThai(KHOA_LUU_DON_HANG, true);
    if (ketQuaDocDon.tonTai && !ketQuaDocDon.hopLe) {
        hienThiThongBao('Dữ liệu lịch sử đơn hàng trong LocalStorage đang gặp lỗi.', 'danger');
        return { success: false };
    }
    var danhSachDon = ketQuaDocDon.duLieu.slice();
    var donDaCo = null;
    for (var i = 0; i < danhSachDon.length; i++) {
        if (danhSachDon[i] && danhSachDon[i].transferContent === donCho.orderCode && danhSachDon[i].orderStatus === 'pending') {
            donDaCo = danhSachDon[i];
            break;
        }
    }
    if (donDaCo) {
        // Cập nhật lại đơn pending hiện tại (khi người dùng vừa đổi mã giảm giá), không đẻ đơn mới
        donDaCo.subtotalAmount = ketQuaTinh.tongTamTinh;
        donDaCo.discountCode = ketQuaTinh.maVoucherHopLe;
        donDaCo.discountAmount = ketQuaTinh.soTienGiam;
        donDaCo.totalAmount = Math.max(0, ketQuaTinh.tongThanhToan);
        donCho.amount = donDaCo.totalAmount;
        donCho.discountCode = ketQuaTinh.maVoucherHopLe;
        donCho.status = 'PENDING';
        luuTatCaDonHang(danhSachDon);
        luuDonVietQRDangCho(donCho);
        capNhatGiaoDienVietQR(donCho);
    }
    if (!donDaCo) {
        var snapshot = chupSnapshotLocalStorageThanhToan();
        if (!snapshot) {
            hienThiThongBao('Không thể đọc dữ liệu LocalStorage để tạo đơn chờ.', 'danger');
            return { success: false };
        }
        var cacMonCho = [];
        for (var j = 0; j < ketQuaTinh.danhSachMonHopLe.length; j++) {
            var monCho = ketQuaTinh.danhSachMonHopLe[j];
            cacMonCho.push({
                id: monCho.id,
                title: monCho.title,
                instructor: monCho.instructor,
                image: monCho.image,
                salePrice: monCho.salePrice,
                quantity: monCho.quantity,
                itemStatus: 'Chờ xác nhận thanh toán'
            });
        }
        var nguoiNhanCho = typeof layThongTinNguoiNhanDonHang === 'function' ? layThongTinNguoiNhanDonHang(thongTinNguoiMua) : { hopLe: false };
        var donMoi = {
            orderId: taoMaDuyNhat('ORD', danhSachDon, 'orderId'),
            userId: thongTinNguoiMua.userId || '',
            customerName: thongTinNguoiMua.hoTen,
            customerEmail: thongTinNguoiMua.email,
            customerPhone: thongTinNguoiMua.soDienThoai,
            billingNote: nguoiNhanCho && nguoiNhanCho.hopLe ? nguoiNhanCho.diaChiCuoi : '',
            recipientType: (nguoiNhanCho && nguoiNhanCho.hopLe && nguoiNhanCho.laGuiNguoiKhac) ? 'other' : 'self',
            recipientName: nguoiNhanCho && nguoiNhanCho.hopLe ? nguoiNhanCho.tenNguoiNhan : thongTinNguoiMua.hoTen,
            recipientPhone: nguoiNhanCho && nguoiNhanCho.hopLe ? nguoiNhanCho.sdtNguoiNhan : thongTinNguoiMua.soDienThoai,
            paymentCode: donCho.orderCode,
            transferContent: donCho.orderCode,
            paymentMethod: phuongThucChiDinh || 'Chuyển khoản VietQR',
            orderStatus: 'pending',
            status: 'Chờ xác nhận thanh toán',
            dateISO: layChuoiNgayHomNay(),
            createdAt: new Date().toLocaleString('vi-VN'),
            subtotalAmount: ketQuaTinh.tongTamTinh,
            discountCode: ketQuaTinh.maVoucherHopLe,
            discountAmount: ketQuaTinh.soTienGiam,
            totalAmount: ketQuaTinh.tongThanhToan,
            items: cacMonCho
        };
        // Đóng nhất quán mọi đơn chờ cũ cùng học viên có trùng BẤT KỲ khóa học nào để không bao giờ tồn tại 2 đơn pending song song cho cùng 1 khóa
        var emailNguoiMua = String(thongTinNguoiMua.email || '').trim().toLowerCase();
        var tapIdMoi = {};
        for (var mIdx = 0; mIdx < cacMonCho.length; mIdx++) {
            tapIdMoi[String(cacMonCho[mIdx].id)] = true;
        }
        for (var oldIdx = 0; oldIdx < danhSachDon.length; oldIdx++) {
            var donCu = danhSachDon[oldIdx];
            if (!donCu || String(donCu.orderStatus || '').toLowerCase() !== 'pending') continue;
            if (String(donCu.customerEmail || '').trim().toLowerCase() !== emailNguoiMua) continue;
            var monCu = Array.isArray(donCu.items) ? donCu.items : [];
            var coTrungMon = false;
            for (var cIdx = 0; cIdx < monCu.length; cIdx++) {
                if (monCu[cIdx] && tapIdMoi[String(monCu[cIdx].id)]) {
                    coTrungMon = true;
                    break;
                }
            }
            if (coTrungMon) {
                donCu.orderStatus = 'cancelled';
                donCu.status = 'Đã thay thế bằng mã đơn mới (' + donMoi.orderId + ')';
                donCu.autoClosedByOrderId = donMoi.orderId;
            }
        }
        // Chống trỏ nối đuôi: các đơn trước đó từng bị đóng bởi đơn trung gian nay đều trỏ thẳng về mã đơn mới nhất
        for (var chainIdx = 0; chainIdx < danhSachDon.length; chainIdx++) {
            var donChuoi = danhSachDon[chainIdx];
            if (!donChuoi || !donChuoi.autoClosedByOrderId) continue;
            if (String(donChuoi.customerEmail || '').trim().toLowerCase() !== emailNguoiMua) continue;
            if (donChuoi.autoClosedByOrderId !== donMoi.orderId) {
                var donDich = null;
                for (var findIdx = 0; findIdx < danhSachDon.length; findIdx++) {
                    if (danhSachDon[findIdx] && danhSachDon[findIdx].orderId === donChuoi.autoClosedByOrderId) {
                        donDich = danhSachDon[findIdx];
                        break;
                    }
                }
                if (donDich && String(donDich.orderStatus || '').toLowerCase() === 'cancelled' && donDich.autoClosedByOrderId === donMoi.orderId) {
                    donChuoi.autoClosedByOrderId = donMoi.orderId;
                    donChuoi.status = 'Đã thay thế bằng mã đơn mới (' + donMoi.orderId + ')';
                }
            }
        }
        danhSachDon.unshift(donMoi);
        donCho.purchaseOrderId = donMoi.orderId;
        donCho.discountCode = ketQuaTinh.maVoucherHopLe;
        donCho.status = 'PENDING';
        if (!luuTatCaDonHang(danhSachDon) || !luuDonVietQRDangCho(donCho)) {
            var khoiPhucThanhCong = khoiPhucSnapshotLocalStorageThanhToan(snapshot);
            hienThiThongBao(khoiPhucThanhCong ? 'Không thể lưu đơn chờ VietQR. Dữ liệu trước đó đã được khôi phục.' : 'Không thể lưu đơn chờ VietQR và cũng không thể khôi phục đầy đủ dữ liệu.', 'danger');
            return { success: false };
        }
    }

    batDauVongLapKiemTraVietQR(thongTinNguoiMua);
    var maDonVuaTao = (donDaCo && donDaCo.orderId) ? donDaCo.orderId : (donCho && donCho.purchaseOrderId ? donCho.purchaseOrderId : '');
    var nutXacNhan = document.getElementById('nut-xac-nhan-thanh-toan');
    if (nutXacNhan) {
        nutXacNhan.disabled = true;
        nutXacNhan.classList.remove('btn-danger');
        nutXacNhan.classList.add('btn-secondary');
        nutXacNhan.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Đã gửi đơn • Đang chờ xác nhận...';
    }
    xoaSachGioHang();
    luuThongBaoChoChuyenTrang('Đơn hàng ' + (maDonVuaTao ? (maDonVuaTao + ' ') : '') + 'đã được ghi nhận và đang chờ xác nhận thanh toán.', 'info');
    hienThiThongBao('Đơn hàng đang chờ xác nhận thanh toán. Đang chuyển sang trang Khóa học của tôi...', 'info');
    setTimeout(function() {
        window.location.href = layDuongDanTrang('my-courses.html');
    }, 1000);
    return { success: true, pending: true, orderId: maDonVuaTao };
}

function ganSuKienCopyNhanhVietQR() {
    var cacNutCopy = document.querySelectorAll('.nut-copy-nhanh-vietqr');
    for (var i = 0; i < cacNutCopy.length; i++) {
        cacNutCopy[i].addEventListener('click', function() {
            var idMucTieu = this.getAttribute('data-muc-tieu');
            var el = document.getElementById(idMucTieu);
            if (!el) return;
            var text = String(el.textContent || '').trim();
            if (idMucTieu === 'vietqr-so-tien') {
                text = text.replace(/[^0-9]/g, '');
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text);
            }
            hienThiThongBao('Đã sao chép: ' + text, 'success');
        });
    }
}

function layTaiKhoanThanhToanHopLe() {
    var phienHienTai = layNguoiDungHienTai();
    if (!phienHienTai || !phienHienTai.email) {
        return null;
    }

    var emailChuan = String(phienHienTai.email).trim().toLowerCase();
    var danhSachNguoiDung = docDuLieuJSON(KHOA_LUU_TAI_KHOAN, []);
    for (var i = 0; i < danhSachNguoiDung.length; i++) {
        var u = danhSachNguoiDung[i];
        if (u && u.email && String(u.email).trim().toLowerCase() === emailChuan) {
            return u;
        }
    }
    return phienHienTai;
}

var DIA_CHI_MAC_DINH_GIA_CU = [
    'chưa có địa chỉ mặc định',
    'địa chỉ mặc định của tài khoản đăng ký'
];

function chuanHoaDiaChiThuc(giaTri) {
    var chuoi = String(giaTri || '').trim();
    if (!chuoi) return '';
    var thuong = chuoi.toLowerCase();
    for (var i = 0; i < DIA_CHI_MAC_DINH_GIA_CU.length; i++) {
        if (thuong === DIA_CHI_MAC_DINH_GIA_CU[i]) return '';
    }
    return chuoi;
}

function dienSanThongTinNguoiDung() {
    var thongTinDayDu = layTaiKhoanThanhToanHopLe();
    if (!thongTinDayDu) {
        return;
    }

    var oHoTen = document.getElementById('ho-ten-thanh-toan');
    var oEmail = document.getElementById('email-thanh-toan');
    var oSoDienThoai = document.getElementById('so-dien-thoai-thanh-toan');
    var oDiaChi = document.getElementById('dia-chi-thanh-toan');
    var nhanTrangThai = document.getElementById('nhan-trang-thai-dang-nhap');

    if (oHoTen && thongTinDayDu.fullName) {
        oHoTen.value = thongTinDayDu.fullName;
        oHoTen.readOnly = true;
    }
    if (oEmail && thongTinDayDu.email) {
        oEmail.value = thongTinDayDu.email;
        oEmail.readOnly = true;
    }
    if (oSoDienThoai) {
        oSoDienThoai.value = String(thongTinDayDu.phone || '').trim();
        oSoDienThoai.readOnly = true;
    }
    if (oDiaChi) {
        oDiaChi.value = chuanHoaDiaChiThuc(thongTinDayDu.address);
        oDiaChi.readOnly = true;
    }
    if (typeof khoiTaoDanhSachNguoiNhanShopee === 'function') {
        khoiTaoDanhSachNguoiNhanShopee(thongTinDayDu);
    }
    if (nhanTrangThai) {
        nhanTrangThai.classList.remove('d-none');
    }
}

function ganSuKienChonThanhToan() {
    var cacNutCheDoNhan = document.querySelectorAll('input[name="recipientMode"]');
    var khungDiaChiKhac = document.getElementById('hop-nhap-dia-chi-khac');
    var nutChonKhac = document.getElementById('che-do-nguoi-nhan-khac');
    var oSdtKhac = document.getElementById('so-dien-thoai-nguoi-nhan-khac');
    if (oSdtKhac) {
        ganChiChoNhapSo(oSdtKhac);
    }

    for (var r = 0; r < cacNutCheDoNhan.length; r++) {
        cacNutCheDoNhan[r].addEventListener('change', function() {
            if (khungDiaChiKhac && nutChonKhac) {
                if (nutChonKhac.checked) {
                    khungDiaChiKhac.classList.remove('d-none');
                } else {
                    khungDiaChiKhac.classList.add('d-none');
                }
            }
        });
    }

    var nutTaoLaiMa = document.getElementById('nut-tao-lai-ma-thanh-toan');
    if (nutTaoLaiMa) {
        nutTaoLaiMa.addEventListener('click', function() {
            var donCuTruocKhiTaoMoi = layDonVietQRDangCho();
            var daDatDonCho = Boolean(donCuTruocKhiTaoMoi && String(donCuTruocKhiTaoMoi.status || '').toUpperCase() === 'PENDING');
            if (boKiemTraTrangThaiId) {
                clearInterval(boKiemTraTrangThaiId);
                boKiemTraTrangThaiId = null;
            }
            xoaDonVietQRDangCho();
            khoiPhucHoacTaoDonVietQR(true);
            if (daDatDonCho) {
                var oSoDienThoaiMoi = document.getElementById('so-dien-thoai-thanh-toan');
                var thongTinNguoiMuaMoi = kiemTraDuLieuThanhToan(oSoDienThoaiMoi);
                if (thongTinNguoiMuaMoi) {
                    taoDonHangChoVietQR(thongTinNguoiMuaMoi);
                }
            }
            hienThiThongBao('Đã sinh mã đơn VietQR mới (đếm ngược 15 phút)!', 'info');
        });
    }

    var cacNutPhuongThuc = document.querySelectorAll('input[name="paymentMethod"]');
    var khungMaQR = document.getElementById('khung-thanh-toan-qr');
    var nutChonQR = document.getElementById('phuong-thuc-ma-qr');

    for (var i = 0; i < cacNutPhuongThuc.length; i++) {
        cacNutPhuongThuc[i].addEventListener('change', function() {
            if (khungMaQR && nutChonQR) {
                var ketQuaTinh = tinhToanGiaTriDonHang(layGioHang(), maVoucherDangApDung);
                if (nutChonQR.checked && ketQuaTinh.hopLe && ketQuaTinh.tongThanhToan > 0) {
                    khungMaQR.classList.remove('d-none');
                } else {
                    khungMaQR.classList.add('d-none');
                }
                hienThiTomTatDonHang();
            }
        });
    }
}

function tinhToanGiaTriDonHang(danhSachGioHang, maVoucher) {
    if (!Array.isArray(danhSachGioHang) || danhSachGioHang.length === 0) {
        return {
            hopLe: false,
            lyDo: 'Giỏ hàng của bạn đang trống.',
            tongTamTinh: 0,
            soTienGiam: 0,
            tongThanhToan: 0,
            maVoucherHopLe: '',
            coThayDoiGia: false,
            danhSachMonHopLe: []
        };
    }

    var tongTamTinh = 0;
    var coThayDoiGia = false;
    var danhSachMonHopLe = [];

    for (var i = 0; i < danhSachGioHang.length; i++) {
        var mucGio = danhSachGioHang[i];
        if (!mucGio || !mucGio.id) {
            return { hopLe: false, lyDo: 'Có sản phẩm không hợp lệ trong giỏ hàng.' };
        }

        var khoaHocHienHanh = timKhoaHocTheoMa(mucGio.id);
        if (!khoaHocHienHanh) {
            return {
                hopLe: false,
                lyDo: 'Khóa học "' + (mucGio.title || mucGio.id) + '" không còn tồn tại trong danh mục. Vui lòng xóa khỏi giỏ hàng.'
            };
        }
        if (!kiemTraKhoaHocDangMo(khoaHocHienHanh)) {
            return {
                hopLe: false,
                lyDo: 'Khóa học "' + khoaHocHienHanh.title + '" hiện đang tạm ẩn và ngừng mở bán mới. Vui lòng xóa khỏi giỏ hàng.'
            };
        }

        if (kiemTraDaMuaKhoaHoc(khoaHocHienHanh.id)) {
            return {
                hopLe: false,
                lyDo: 'Bạn đã sở hữu khóa học "' + khoaHocHienHanh.title + '". Vui lòng xóa khỏi giỏ hàng trước khi thanh toán.'
            };
        }

        var donGiaMoiNhat = Number(khoaHocHienHanh.salePrice);
        var soLuong = Number(mucGio.quantity || 1);

        if (!isFinite(donGiaMoiNhat) || isNaN(donGiaMoiNhat) || donGiaMoiNhat < 0 || !isFinite(soLuong) || isNaN(soLuong) || soLuong <= 0) {
            return {
                hopLe: false,
                lyDo: 'Giá hoặc số lượng của khóa học "' + khoaHocHienHanh.title + '" không hợp lệ.'
            };
        }

        var giaCuTrongGio = mucGio.salePrice !== undefined ? Number(mucGio.salePrice) : donGiaMoiNhat;
        if (isFinite(giaCuTrongGio) && giaCuTrongGio !== donGiaMoiNhat) {
            coThayDoiGia = true;
        }

        var thanhTien = donGiaMoiNhat * soLuong;
        tongTamTinh = tongTamTinh + thanhTien;

        danhSachMonHopLe.push({
            id: khoaHocHienHanh.id,
            title: khoaHocHienHanh.title,
            instructor: khoaHocHienHanh.instructor || 'Giảng viên EduCourses',
            image: khoaHocHienHanh.image || '',
            salePrice: donGiaMoiNhat,
            quantity: soLuong,
            thanhTien: thanhTien,
            itemStatus: 'Chờ xác nhận mô phỏng'
        });
    }

    if (!isFinite(tongTamTinh) || isNaN(tongTamTinh) || tongTamTinh < 0) {
        return { hopLe: false, lyDo: 'Tổng tiền tạm tính không hợp lệ.' };
    }

    var ketQuaGiam = (maVoucher && maVoucher !== '') ? tinhGiamGiaVoucher(maVoucher, tongTamTinh) : { hopLe: false, ma: '', soTienGiam: 0 };
    var soTienGiam = ketQuaGiam.hopLe ? Number(ketQuaGiam.soTienGiam || 0) : 0;
    if (!isFinite(soTienGiam) || isNaN(soTienGiam) || soTienGiam < 0) {
        soTienGiam = 0;
    }

    var tongThanhToan = tongTamTinh - soTienGiam;
    if (tongThanhToan < 0) {
        tongThanhToan = 0;
    }

    return {
        hopLe: true,
        lyDo: '',
        tongTamTinh: tongTamTinh,
        soTienGiam: soTienGiam,
        tongThanhToan: tongThanhToan,
        maVoucherHopLe: ketQuaGiam.hopLe ? ketQuaGiam.ma : '',
        coThayDoiGia: coThayDoiGia,
        danhSachMonHopLe: danhSachMonHopLe
    };
}

function hienThiTomTatDonHang() {
    var khungTomTat = document.getElementById('tom-tat-don-hang-thanh-toan');
    var phanTuTamTinh = document.getElementById('tam-tinh-thanh-toan');
    var phanTuTongTien = document.getElementById('tong-tien-thanh-toan');

    if (!khungTomTat) {
        return;
    }

    var danhSachGioHang = layGioHang();
    if (danhSachGioHang.length === 0) {
        datLaiTrangThaiThanhToanKhiRong();
        khungTomTat.innerHTML = '<div class="text-muted text-center py-3">Không có sản phẩm nào để thanh toán.</div>';
        if (phanTuTamTinh) {
            phanTuTamTinh.textContent = '0đ';
        }
        if (phanTuTongTien) {
            phanTuTongTien.textContent = '0đ';
        }
        var nutTrong = document.getElementById('nut-xac-nhan-thanh-toan');
        if (nutTrong) {
            nutTrong.disabled = true;
        }
        return;
    }

    var ketQuaTinh = tinhToanGiaTriDonHang(danhSachGioHang, maVoucherDangApDung);
    if (!ketQuaTinh.hopLe) {
        datLaiTrangThaiThanhToanKhiRong();
        khungTomTat.innerHTML = '<div class="alert alert-warning small mb-0">' + maHoaHTML(ketQuaTinh.lyDo) + '</div>';
        if (phanTuTamTinh) {
            phanTuTamTinh.textContent = '0đ';
        }
        if (phanTuTongTien) {
            phanTuTongTien.textContent = '0đ';
        }
        return;
    }

    var maHTML = '';
    if (ketQuaTinh.coThayDoiGia) {
        maHTML += '<div class="alert alert-warning py-2 px-3 small mb-3"><i class="bi bi-exclamation-triangle-fill me-1"></i>Học phí một số khóa học đã được cập nhật theo bảng giá mới nhất. Vui lòng kiểm tra kỹ trước khi xác nhận.</div>';
    }

    for (var i = 0; i < ketQuaTinh.danhSachMonHopLe.length; i++) {
        var sanPham = ketQuaTinh.danhSachMonHopLe[i];
        var anhAnToan = kiemTraDuongDanAnToan(sanPham.image, '');
        var soLuongAnToan = Number(sanPham.quantity);

        if (!isFinite(soLuongAnToan) || soLuongAnToan <= 0) {
            soLuongAnToan = 1;
        }
        var tieuDeAnToan = maHoaHTML(sanPham.title || 'Không có tên');

        maHTML += '<div class="d-flex justify-content-between align-items-center mb-3">';
        maHTML += '  <div class="d-flex align-items-center gap-3">';
        maHTML += '    <div class="position-relative">';
        maHTML += '      <img src="' + maHoaHTML(anhAnToan) + '" alt="' + tieuDeAnToan + '" class="rounded anh-san-pham-thanh-toan">';
        maHTML += '      <div class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-secondary">' + soLuongAnToan + '</div>';
        maHTML += '    </div>';
        maHTML += '    <div>';
        maHTML += '      <div class="fw-semibold text-truncate ten-san-pham-thanh-toan" title="' + tieuDeAnToan + '">' + tieuDeAnToan + '</div>';
        maHTML += '      <div class="text-muted fs-6">' + maHoaHTML(dinhDangTienVND(sanPham.salePrice)) + '</div>';
        maHTML += '    </div>';
        maHTML += '  </div>';
        maHTML += '  <div class="fw-bold text-dark">' + maHoaHTML(dinhDangTienVND(sanPham.thanhTien)) + '</div>';
        maHTML += '</div>';
    }

    khungTomTat.innerHTML = maHTML;

    soTienGiamDangApDung = ketQuaTinh.soTienGiam;
    var tongSauGiam = ketQuaTinh.tongThanhToan;

    if (phanTuTamTinh) {
        phanTuTamTinh.textContent = dinhDangTienVND(ketQuaTinh.tongTamTinh);
    }

    var dongGiam = document.getElementById('dong-giam-gia-thanh-toan');
    var oTienGiam = document.getElementById('so-tien-giam-thanh-toan');
    if (dongGiam && oTienGiam) {
        if (soTienGiamDangApDung > 0) {
            dongGiam.classList.remove('d-none');
            oTienGiam.textContent = '-' + dinhDangTienVND(soTienGiamDangApDung);
        } else {
            dongGiam.classList.add('d-none');
        }
    }

    if (phanTuTongTien) {
        phanTuTongTien.textContent = dinhDangTienVND(tongSauGiam);
    }

    var ghiChuQR = document.getElementById('noi-dung-chuyen-khoan-qr');
    if (ghiChuQR && thongTinMaThanhToanHienTai) {
        ghiChuQR.textContent = 'Nội dung chuyển khoản: ' + thongTinMaThanhToanHienTai.transferContent + ' (' + dinhDangTienVND(tongSauGiam) + ')';
    }

    var khungMaQR = document.getElementById('khung-thanh-toan-qr');
    var nutChonQR = document.getElementById('phuong-thuc-ma-qr');
    var nutHoanTat = document.getElementById('nut-xac-nhan-thanh-toan') || document.querySelector('#bieu-mau-thanh-toan button[type="submit"]');
    var taiKhoanDangNhap = layTaiKhoanThanhToanHopLe();
    if (!taiKhoanDangNhap || !taiKhoanDangNhap.email) {
        if (khungMaQR) khungMaQR.classList.add('d-none');
        dungBoHenGioVietQR();
        if (nutHoanTat) {
            nutHoanTat.disabled = false;
            nutHoanTat.classList.remove('d-none');
            nutHoanTat.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Đăng nhập để tiến hành thanh toán';
        }
    } else if (tongSauGiam <= 0) {
        if (khungMaQR) khungMaQR.classList.add('d-none');
        if (nutHoanTat) {
            nutHoanTat.disabled = false;
            nutHoanTat.classList.remove('d-none');
            nutHoanTat.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Kích hoạt khóa học miễn phí (0đ)';
        }
    } else {
        if (khungMaQR && nutChonQR && nutChonQR.checked) {
            khungMaQR.classList.remove('d-none');
            khoiPhucHoacTaoDonVietQR(false);
            if (nutHoanTat) {
                nutHoanTat.disabled = false;
                nutHoanTat.classList.remove('d-none');
                nutHoanTat.innerHTML = '<i class="bi bi-shield-check me-2"></i>Xác nhận đặt hàng (Chờ chuyển khoản VietQR)';
            }
            batDauVongLapKiemTraVietQR();
        } else if (nutHoanTat) {
            nutHoanTat.disabled = false;
            nutHoanTat.classList.remove('d-none');
            nutHoanTat.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Hoàn Tất Thanh Toán';
        }
    }
}

function kiemTraDuLieuThanhToan(oSoDienThoai) {
    var taiKhoanHopLe = layTaiKhoanThanhToanHopLe();
    if (!taiKhoanHopLe || !taiKhoanHopLe.email) {
        yeuCauDangNhapThanhToan();
        return null;
    }

    var oHoTen = document.getElementById('ho-ten-thanh-toan');
    var oEmail = document.getElementById('email-thanh-toan');
    if (!oHoTen || !oEmail) {
        hienThiThongBao('Không tìm thấy thông tin người mua trên biểu mẫu.', 'danger');
        return null;
    }

    var hoTen = oHoTen.value.trim();
    var emailForm = oEmail.value.trim().toLowerCase();
    var emailTaiKhoan = String(taiKhoanHopLe.email).trim().toLowerCase();
    var soDienThoai = oSoDienThoai ? oSoDienThoai.value.trim() : '';
    if (!kiemTraEmailThanhToan(emailForm, emailTaiKhoan, oEmail, taiKhoanHopLe.email)) { return null; }

    var nutGuiNguoiKhac = document.getElementById('che-do-nguoi-nhan-khac');
    var laGuiNguoiKhac = Boolean(nutGuiNguoiKhac && nutGuiNguoiKhac.checked);

    // Nguyên tắc: chỉ kiểm tra thông tin của người được chọn làm người nhận (không bắt buộc địa chỉ vật lý vì là khóa học trực tuyến).
    if (!laGuiNguoiKhac) {
        var cacTruongLoiMacDinh = [];
        if (!hoTen) cacTruongLoiMacDinh.push('hoTen');
        if (!kiemTraEmailHopLe(emailForm)) cacTruongLoiMacDinh.push('email');
        if (!/^\d{10}$/.test(soDienThoai)) cacTruongLoiMacDinh.push('sdt');

        if (cacTruongLoiMacDinh.length > 0) {
            if (typeof window.moKhungCapNhatNguoiNhanHienTai === 'function') {
                window.moKhungCapNhatNguoiNhanHienTai('default', cacTruongLoiMacDinh);
            }
            hienThiThongBao('Vui lòng cập nhật đầy đủ Họ tên, Email và SĐT (10 số) trước khi đặt đơn!', 'danger');
            return null;
        }
    } else {
        var oTenKhac = document.getElementById('ho-ten-nguoi-nhan-khac');
        var oSdtKhac = document.getElementById('so-dien-thoai-nguoi-nhan-khac');
        var oEmailKhac = document.getElementById('email-nguoi-nhan-khac');
        var tenKhac = oTenKhac ? oTenKhac.value.trim() : '';
        var sdtKhac = oSdtKhac ? oSdtKhac.value.trim() : '';
        var emailKhac = oEmailKhac ? oEmailKhac.value.trim() : '';

        var cacTruongLoiKhac = [];
        if (!tenKhac) cacTruongLoiKhac.push('hoTen');
        if (!/^\d{10}$/.test(sdtKhac)) cacTruongLoiKhac.push('sdt');
        if (!kiemTraEmailHopLe(emailKhac)) cacTruongLoiKhac.push('email');

        if (cacTruongLoiKhac.length > 0) {
            if (typeof window.moKhungCapNhatNguoiNhanHienTai === 'function') {
                window.moKhungCapNhatNguoiNhanHienTai('', cacTruongLoiKhac);
            }
            hienThiThongBao('Khi gửi cho người khác, vui lòng điền đúng Họ tên, SĐT (10 số) và Email người nhận!', 'danger');
            return null;
        }
    }

    var danhSachGioHang = layGioHang();
    if (danhSachGioHang.length === 0) {
        hienThiThongBao('Giỏ hàng đang trống, không thể thanh toán.', 'warning');
        window.location.href = layDuongDanTrang('courses.html');
        return null;
    }

    return { userId: taiKhoanHopLe.id || '', hoTen: hoTen || (taiKhoanHopLe.fullName || ''), email: taiKhoanHopLe.email, soDienThoai: soDienThoai, danhSachGioHang: danhSachGioHang };
}

function yeuCauDangNhapThanhToan() {
    luuThongBaoChoChuyenTrang('Vui lòng đăng nhập trước khi xác nhận thanh toán.', 'warning');
    luuDuongDanQuayLai(window.location.href);
    window.location.href = layDuongDanTrang('login.html');
}

function kiemTraHoTenThanhToan(hoTen, oHoTen) {
    if (!hoTen) {
        hienThiThongBao('Vui lòng nhập họ và tên học viên.', 'danger');
        oHoTen.focus();
        return false;
    }
    return true;
}

function kiemTraEmailThanhToan(emailForm, emailTaiKhoan, oEmail, emailGoc) {
    if (emailForm !== emailTaiKhoan) {
        hienThiThongBao('Email thanh toán phải trùng với tài khoản đang đăng nhập.', 'danger');
        oEmail.value = emailGoc;
        return false;
    }
    return true;
}

function kiemTraSoDienThoaiThanhToan(soDienThoai, oSoDienThoai) {
    if (!/^\d{10}$/.test(soDienThoai)) {
        hienThiThongBao('Số điện thoại cần gồm đúng 10 chữ số.', 'danger');
        if (oSoDienThoai) { oSoDienThoai.focus(); }
        return false;
    }
    return true;
}

/* === HOAN TAT VA LUU DON HANG MO PHONG === */

function dongBoGioHangKhiDoiGia(ketQuaTinh) {
    if (!ketQuaTinh.coThayDoiGia) {
        return;
    }
    var gioCapNhat = [];
    for (var i = 0; i < ketQuaTinh.danhSachMonHopLe.length; i++) {
        var mon = ketQuaTinh.danhSachMonHopLe[i];
        gioCapNhat.push({
            id: mon.id,
            title: mon.title,
            instructor: mon.instructor,
            image: mon.image,
            salePrice: mon.salePrice,
            quantity: mon.quantity
        });
    }
    luuGioHang(gioCapNhat);
    hienThiTomTatDonHang();
}

function layThongTinNguoiNhanDonHang(thongTinNguoiMua) {
    var nutGuiNguoiKhac = document.getElementById('che-do-nguoi-nhan-khac');
    var laGuiNguoiKhac = Boolean(nutGuiNguoiKhac && nutGuiNguoiKhac.checked);
    var oDiaChi = document.getElementById('dia-chi-thanh-toan');

    if (!laGuiNguoiKhac) {
        var diaChiMacDinh = oDiaChi ? chuanHoaDiaChiThuc(oDiaChi.value) : '';
        var sdtMacDinh = thongTinNguoiMua && thongTinNguoiMua.soDienThoai ? String(thongTinNguoiMua.soDienThoai).trim() : '';
        var tenMacDinh = thongTinNguoiMua && thongTinNguoiMua.hoTen ? String(thongTinNguoiMua.hoTen).trim() : '';
        var emailMacDinh = thongTinNguoiMua && thongTinNguoiMua.email ? String(thongTinNguoiMua.email).trim() : '';
        var cacTruongLoi = [];
        if (!tenMacDinh) cacTruongLoi.push('hoTen');
        if (!kiemTraEmailHopLe(emailMacDinh)) cacTruongLoi.push('email');
        if (!/^\d{10}$/.test(sdtMacDinh)) cacTruongLoi.push('sdt');
        if (cacTruongLoi.length > 0) {
            if (typeof window.moKhungCapNhatNguoiNhanHienTai === 'function') {
                window.moKhungCapNhatNguoiNhanHienTai('default', cacTruongLoi);
            }
            hienThiThongBao('Vui lòng cập nhật đầy đủ Họ tên, Email và SĐT (10 số) trước khi đặt đơn!', 'danger');
            return { hopLe: false, message: 'Thiếu thông tin người nhận mặc định.' };
        }
        return {
            hopLe: true,
            laGuiNguoiKhac: false,
            tenNguoiNhan: tenMacDinh,
            sdtNguoiNhan: sdtMacDinh,
            diaChiCuoi: diaChiMacDinh
        };
    }

    var oTenKhac = document.getElementById('ho-ten-nguoi-nhan-khac');
    var oSdtKhac = document.getElementById('so-dien-thoai-nguoi-nhan-khac');
    var oEmailKhac = document.getElementById('email-nguoi-nhan-khac');
    var oDiaChiKhac = document.getElementById('o-nhap-dia-chi-khac');
    var tenKhac = oTenKhac ? oTenKhac.value.trim() : '';
    var sdtKhac = oSdtKhac ? oSdtKhac.value.trim() : '';
    var emailKhac = oEmailKhac ? oEmailKhac.value.trim() : '';
    var diaChiKhac = oDiaChiKhac ? chuanHoaDiaChiThuc(oDiaChiKhac.value) : '';

    var cacLoiKhac = [];
    if (!tenKhac) cacLoiKhac.push('hoTen');
    if (!/^\d{10}$/.test(sdtKhac)) cacLoiKhac.push('sdt');
    if (!kiemTraEmailHopLe(emailKhac)) cacLoiKhac.push('email');
    if (cacLoiKhac.length > 0) {
        if (typeof window.moKhungCapNhatNguoiNhanHienTai === 'function') {
            window.moKhungCapNhatNguoiNhanHienTai('', cacLoiKhac);
        }
        hienThiThongBao('Khi gửi cho người khác, vui lòng nhập đầy đủ Họ tên, SĐT (10 số) và Email người nhận!', 'danger');
        return { hopLe: false, message: 'Thiếu thông tin người nhận mới.' };
    }

    return {
        hopLe: true,
        laGuiNguoiKhac: true,
        tenNguoiNhan: tenKhac,
        sdtNguoiNhan: sdtKhac,
        emailNguoiNhan: emailKhac,
        diaChiCuoi: diaChiKhac
    };
}

function taoDoiTuongDonHangMoi(thongTinNguoiMua, ketQuaTinh, nguoiNhan, phuongThucThanhToan, khoaChongTrung, danhSachDonGoc) {
    var cacMonLuu = [];
    for (var i = 0; i < ketQuaTinh.danhSachMonHopLe.length; i++) {
        var mon = ketQuaTinh.danhSachMonHopLe[i];
        cacMonLuu.push({
            id: mon.id,
            title: mon.title,
            instructor: mon.instructor,
            image: mon.image,
            salePrice: mon.salePrice,
            quantity: mon.quantity,
            itemStatus: 'Đã kích hoạt (mô phỏng)'
        });
    }

    return {
        orderId: taoMaDuyNhat('ORD', danhSachDonGoc, 'orderId'),
        idempotencyKey: khoaChongTrung,
        userId: thongTinNguoiMua.userId || '',
        customerName: thongTinNguoiMua.hoTen,
        customerEmail: thongTinNguoiMua.email,
        customerPhone: thongTinNguoiMua.soDienThoai,
        billingNote: nguoiNhan.diaChiCuoi,
        recipientType: nguoiNhan.laGuiNguoiKhac ? 'other' : 'self',
        recipientName: nguoiNhan.tenNguoiNhan,
        recipientPhone: nguoiNhan.sdtNguoiNhan,
        recipientEmail: nguoiNhan.emailNguoiNhan || '',
        paymentCode: thongTinMaThanhToanHienTai.paymentCode,
        transferContent: thongTinMaThanhToanHienTai.transferContent,
        paymentMethod: phuongThucThanhToan,
        orderStatus: 'paid',
        status: 'Đã thanh toán - Đã kích hoạt khóa học',
        dateISO: layChuoiNgayHomNay(),
        paidAtISO: new Date().toISOString(),
        purchaseLogged: true,
        couponCounted: Boolean(ketQuaTinh.maVoucherHopLe),
        createdAt: new Date().toLocaleString('vi-VN'),
        subtotalAmount: ketQuaTinh.tongTamTinh,
        discountCode: ketQuaTinh.maVoucherHopLe,
        discountAmount: ketQuaTinh.soTienGiam,
        totalAmount: ketQuaTinh.tongThanhToan,
        items: cacMonLuu
    };
}

function ghiNhanDonHangVaoHeThong(donHangMoi, laThanhToanQR, danhSachDonGoc, danhSachKhoaHocGoc) {
    var danhSachDonMoi = danhSachDonGoc.slice();
    if (laThanhToanQR) {
        var daCapNhatDonCho = false;
        for (var d = 0; d < danhSachDonMoi.length; d++) {
            if (danhSachDonMoi[d] && danhSachDonMoi[d].orderStatus === 'pending' && danhSachDonMoi[d].transferContent === donHangMoi.transferContent) {
                donHangMoi.orderId = danhSachDonMoi[d].orderId;
                donHangMoi.createdAt = danhSachDonMoi[d].createdAt || donHangMoi.createdAt;
                danhSachDonMoi[d] = donHangMoi;
                daCapNhatDonCho = true;
                break;
            }
        }
        if (!daCapNhatDonCho) throw new Error('Khong tim thay don VietQR dang cho de xac nhan.');
    } else {
        danhSachDonMoi.unshift(donHangMoi);
    }
    if (typeof dongCacDonChoTrungKhoaHoc === 'function') {
        dongCacDonChoTrungKhoaHoc(danhSachDonMoi, donHangMoi);
    }
    if (!luuTatCaDonHang(danhSachDonMoi)) throw new Error('Khong the luu donHang.');

    var khoaHocCapNhat = JSON.parse(JSON.stringify(danhSachKhoaHocGoc));
    for (var i = 0; i < donHangMoi.items.length; i++) {
        var mon = donHangMoi.items[i];
        for (var k = 0; k < khoaHocCapNhat.length; k++) {
            if (khoaHocCapNhat[k].id === mon.id) {
                khoaHocCapNhat[k].purchases = Number(khoaHocCapNhat[k].purchases || 0) + Number(mon.quantity || 1);
                break;
            }
        }
        if (ghiNhatKyTuongTac('PURCHASE', mon.id, mon.salePrice * mon.quantity) === false) {
            throw new Error('Khong the ghi nhatKyPhanTich.');
        }
    }
    if (!luuTatCaKhoaHoc(khoaHocCapNhat)) throw new Error('Khong the cap nhat khoaHoc.');
    if (donHangMoi.discountCode && !tangLuotDungMaGiamGia(donHangMoi.discountCode)) throw new Error('Khong the cap nhat maGiamGia.');
    if (!xoaSachGioHang()) throw new Error('Khong the xoa gio hang gioHang.');
    if (laThanhToanQR && !xoaDonVietQRDangCho()) throw new Error('Khong the xoa trang thai VietQR.');
}

function taoVaLuuDonHangMoPhong(thongTinNguoiMua, boQuaXacNhan) {
    if (dangXuLyThanhToan) {
        return { success: false, message: 'Đơn hàng đang được xử lý, vui lòng không bấm lặp lại.' };
    }
    var snapshotThanhToan = chupSnapshotLocalStorageThanhToan();
    if (!snapshotThanhToan) {
        hienThiThongBao('Không thể đọc dữ liệu LocalStorage trước khi tạo đơn hàng.', 'danger');
        return { success: false, message: 'Không thể tạo snapshot LocalStorage.' };
    }

    var ketQuaTinh = tinhToanGiaTriDonHang(thongTinNguoiMua.danhSachGioHang, maVoucherDangApDung);
    if (!ketQuaTinh.hopLe) {
        hienThiThongBao(ketQuaTinh.lyDo, 'danger');
        hienThiTomTatDonHang();
        return { success: false, message: ketQuaTinh.lyDo };
    }
    dongBoGioHangKhiDoiGia(ketQuaTinh);

    var dsKhoaDaSoHuu = timKhoaHocDaSoHuuTrongDanhSach(ketQuaTinh.danhSachMonHopLe, thongTinNguoiMua.email);
    if (dsKhoaDaSoHuu.length > 0) {
        hienThiThongBao('Bạn đã sở hữu khóa học: ' + dsKhoaDaSoHuu.join(', ') + '. Không thể đặt mua trùng lặp!', 'warning');
        return { success: false, message: 'Khóa học đã sở hữu.' };
    }

    var danhSachMaMon = [];
    for (var im = 0; im < ketQuaTinh.danhSachMonHopLe.length; im++) {
        danhSachMaMon.push(ketQuaTinh.danhSachMonHopLe[im].id);
    }
    var chuoiKhoaChongTrung = thongTinNguoiMua.email.toLowerCase() + '|' + ketQuaTinh.tongThanhToan + '|' + danhSachMaMon.join(',');
    if (khoaChongTrungDonCuoi === chuoiKhoaChongTrung) {
        hienThiThongBao('Đơn hàng này vừa được xác nhận thành công trước đó.', 'info');
        return { success: false, message: 'Đơn hàng trùng lặp.' };
    }

    var nguoiNhan = layThongTinNguoiNhanDonHang(thongTinNguoiMua);
    if (!nguoiNhan.hopLe) {
        return { success: false, message: nguoiNhan.message };
    }
    if (!thongTinMaThanhToanHienTai || !thongTinMaThanhToanHienTai.paymentCode) {
        lamMoiMaThanhToanPhienHienTai();
    }

    var phuongThucDangChon = document.querySelector('input[name="paymentMethod"]:checked');
    var laThanhToanQR = Boolean(phuongThucDangChon && phuongThucDangChon.value.toLowerCase().indexOf('qr') > -1 && ketQuaTinh.tongThanhToan > 0);
    var phuongThucThanhToan = ketQuaTinh.tongThanhToan === 0
        ? 'Kích hoạt khóa học miễn phí (0đ)'
        : (phuongThucDangChon ? phuongThucDangChon.value : 'Chuyển khoản VietQR');

    if (laThanhToanQR && boQuaXacNhan) {
        var donVietQR = layDonVietQRDangCho();
        var emailDonCho = donVietQR && donVietQR.userEmail ? String(donVietQR.userEmail).toLowerCase() : '';
        if (!donVietQR || Number(donVietQR.amount) !== Number(ketQuaTinh.tongThanhToan) || emailDonCho !== String(thongTinNguoiMua.email).toLowerCase() || kiemTraTrangThaiDonHangVietQR(donVietQR.orderCode) !== 'paid') {
            hienThiThongBao('Đơn VietQR vẫn đang chờ xác nhận thanh toán.', 'warning');
            return { success: false, pending: true };
        }
    }

    if (!boQuaXacNhan) {
        var canhBaoDoiGia = ketQuaTinh.coThayDoiGia ? 'Lưu ý: Giá khóa học vừa được cập nhật theo bảng giá mới nhất. ' : '';
        var thongDiepXacNhan = canhBaoDoiGia + 'Xác nhận đặt hàng với tổng số tiền ' + dinhDangTienVND(ketQuaTinh.tongThanhToan) + '.';
        var canChoAdminDuyet = ketQuaTinh.tongThanhToan > 0;
        xacNhanHanhDongBootstrap('Xác nhận đặt hàng', thongDiepXacNhan, function() {
            var ketQuaLuu = canChoAdminDuyet
                ? taoDonHangChoVietQR(thongTinNguoiMua, phuongThucThanhToan)
                : taoVaLuuDonHangMoPhong(thongTinNguoiMua, true);
            if (ketQuaLuu && ketQuaLuu.success && !ketQuaLuu.pending) {
                window.location.href = layDuongDanTrang('my-courses.html');
            }
        }, function() {
            hienThiThongBao('Bạn đã hủy xác nhận thanh toán. Giỏ hàng vẫn được giữ nguyên.', 'warning');
        });
        return { success: false, pendingConfirm: true, message: 'Đang chờ xác nhận.' };
    }

    var kiemTraDonHang = docDuLieuJSONCoTrangThai(KHOA_LUU_DON_HANG, true);
    var kiemTraKhoaHoc = docDuLieuJSONCoTrangThai(KHOA_LUU_KHOA_HOC, true);
    if ((kiemTraDonHang.tonTai && !kiemTraDonHang.hopLe) || (kiemTraKhoaHoc.tonTai && !kiemTraKhoaHoc.hopLe)) {
        hienThiThongBao('Dữ liệu đơn hàng hoặc khóa học trong LocalStorage đang bị lỗi định dạng.', 'danger');
        return { success: false, message: 'Dữ liệu LocalStorage không hợp lệ.' };
    }

    dangXuLyThanhToan = true;
    try {
        var donHangMoi = taoDoiTuongDonHangMoi(thongTinNguoiMua, ketQuaTinh, nguoiNhan, phuongThucThanhToan, chuoiKhoaChongTrung, kiemTraDonHang.duLieu);
        ghiNhanDonHangVaoHeThong(donHangMoi, laThanhToanQR, kiemTraDonHang.duLieu, kiemTraKhoaHoc.duLieu);
        khoaChongTrungDonCuoi = chuoiKhoaChongTrung;
        dangXuLyThanhToan = false;
        lamMoiMaThanhToanPhienHienTai();
        luuThongBaoChoChuyenTrang('Thanh toán đơn hàng ' + donHangMoi.orderId + ' thành công! Khóa học đã được kích hoạt.', 'success');
        if (!boQuaXacNhan) window.location.href = layDuongDanTrang('my-courses.html');
        return { success: true, order: donHangMoi };
    } catch (loi) {
        var khoiPhucOk = khoiPhucSnapshotLocalStorageThanhToan(snapshotThanhToan);
        dangXuLyThanhToan = false;
        hienThiThongBao(khoiPhucOk ? 'Xảy ra lỗi khi lưu đơn hàng. Hệ thống đã khôi phục dữ liệu và giữ nguyên giỏ hàng của bạn.' : 'Xảy ra lỗi khi lưu đơn hàng và không thể khôi phục đầy đủ dữ liệu LocalStorage.', 'danger');
        return { success: false, message: loi.message };
    }
}

function ganSuKienBieuMauThanhToan() {
    var bieuMauThanhToan = document.getElementById('bieu-mau-thanh-toan');
    var oSoDienThoai = document.getElementById('so-dien-thoai-thanh-toan');

    if (!bieuMauThanhToan) {
        return;
    }

    bieuMauThanhToan.setAttribute('novalidate', 'novalidate');
    ganChiChoNhapSo(oSoDienThoai);

    bieuMauThanhToan.addEventListener('submit', function(e) {
        e.preventDefault();
        var thongTinHopLe = kiemTraDuLieuThanhToan(oSoDienThoai);
        if (thongTinHopLe) {
            taoVaLuuDonHangMoPhong(thongTinHopLe, false);
        }
    });
}

function ganSuKienVoucherThanhToan() {
    var nutApDung = document.getElementById('nut-ap-dung-ma-giam-gia');
    var oNhap = document.getElementById('o-nhap-ma-giam-gia');
    var thongBaoEl = document.getElementById('thong-bao-ma-giam-gia');
    if (!nutApDung || !oNhap) {
        return;
    }

    nutApDung.addEventListener('click', function() {
        var ketQuaTinh = tinhToanGiaTriDonHang(layGioHang(), '');
        var tamTinh = ketQuaTinh.hopLe ? ketQuaTinh.tongTamTinh : 0;
        var ketQua = tinhGiamGiaVoucher(oNhap.value, tamTinh);
        if (ketQua.hopLe) {
            maVoucherDangApDung = ketQua.ma;
            if (thongBaoEl) {
                thongBaoEl.className = 'small text-success mt-1';
                thongBaoEl.textContent = ketQua.thongBao;
            }
            hienThiThongBao(ketQua.thongBao, 'success');
        } else {
            maVoucherDangApDung = '';
            if (thongBaoEl) {
                thongBaoEl.className = 'small text-danger mt-1';
                thongBaoEl.textContent = ketQua.thongBao;
            }
            hienThiThongBao(ketQua.thongBao, 'warning');
        }
        hienThiTomTatDonHang();
        khoiPhucHoacTaoDonVietQR();
    });
}

/* =========================================================
   QUẢN LÝ DANH SÁCH CHỌN NGƯỜI NHẬN (PHONG CÁCH SHOPEE)
   ========================================================= */
function khoiTaoDanhSachNguoiNhanShopee(thongTinMacDinh) {
    var khungDanhSach = document.getElementById('danh-sach-chon-nguoi-nhan');
    if (!khungDanhSach) {
        return;
    }

    var khoaLuuTru = (typeof layKhoaPhamViTheoEmail === 'function')
        ? layKhoaPhamViTheoEmail(KHOA_LUU_NGUOI_NHAN, thongTinMacDinh && thongTinMacDinh.email ? thongTinMacDinh.email : '')
        : ('nguoiNhan_' + (thongTinMacDinh && thongTinMacDinh.email ? String(thongTinMacDinh.email).trim().toLowerCase() : 'khach'));
    var khoaCuTheoId = (thongTinMacDinh && thongTinMacDinh.id) ? ('nguoiNhan_' + thongTinMacDinh.id) : '';
    var maDangChon = 'default';

    function layDanhSach() {
        var dsPhu = docDuLieuJSON(khoaLuuTru, []);
        if ((!Array.isArray(dsPhu) || dsPhu.length === 0) && khoaCuTheoId) {
            dsPhu = docDuLieuJSON(khoaCuTheoId, []);
        }
        if (!Array.isArray(dsPhu)) {
            dsPhu = [];
        }
        var mucMacDinh = {
            id: 'default',
            fullName: (thongTinMacDinh && thongTinMacDinh.fullName) ? thongTinMacDinh.fullName : 'Học viên EduCourses',
            phone: (thongTinMacDinh && thongTinMacDinh.phone) ? String(thongTinMacDinh.phone).trim() : '',
            email: (thongTinMacDinh && thongTinMacDinh.email) ? thongTinMacDinh.email : '',
            address: (thongTinMacDinh && thongTinMacDinh.address) ? chuanHoaDiaChiThuc(thongTinMacDinh.address) : '',
            isDefault: true
        };
        var ketQua = [mucMacDinh];
        for (var i = 0; i < dsPhu.length; i++) {
            if (dsPhu[i] && dsPhu[i].id !== 'default') {
                ketQua.push(dsPhu[i]);
            }
        }
        return ketQua;
    }

    function luuDanhSachPhu(ds) {
        var dsPhu = [];
        for (var i = 0; i < ds.length; i++) {
            if (!ds[i].isDefault) {
                dsPhu.push(ds[i]);
            }
        }
        luuDuLieuJSON(khoaLuuTru, dsPhu);
    }

    function dongBoVaoFormAn(muc) {
        if (!muc) {
            return;
        }
        var oHoTen = document.getElementById('ho-ten-thanh-toan');
        var oEmail = document.getElementById('email-thanh-toan');
        var oSDT = document.getElementById('so-dien-thoai-thanh-toan');
        var oDiaChi = document.getElementById('dia-chi-thanh-toan');
        if (oHoTen) oHoTen.value = (thongTinMacDinh && thongTinMacDinh.fullName) ? thongTinMacDinh.fullName : muc.fullName;
        if (oEmail) oEmail.value = (thongTinMacDinh && thongTinMacDinh.email) ? thongTinMacDinh.email : muc.email;
        if (oSDT) oSDT.value = (thongTinMacDinh && thongTinMacDinh.phone) ? String(thongTinMacDinh.phone).trim() : String(muc.phone || '').trim();
        if (oDiaChi) oDiaChi.value = (thongTinMacDinh && thongTinMacDinh.address) ? chuanHoaDiaChiThuc(thongTinMacDinh.address) : chuanHoaDiaChiThuc(muc.address);

        var nutMacDinh = document.getElementById('che-do-nguoi-nhan-mac-dinh');
        var nutKhac = document.getElementById('che-do-nguoi-nhan-khac');
        var oTenKhac = document.getElementById('ho-ten-nguoi-nhan-khac');
        var oSdtKhac = document.getElementById('so-dien-thoai-nguoi-nhan-khac');
        var oEmailKhac = document.getElementById('email-nguoi-nhan-khac');
        var oDiaChiKhac = document.getElementById('o-nhap-dia-chi-khac');
        if (!muc.isDefault) {
            if (nutKhac) nutKhac.checked = true;
            if (nutMacDinh) nutMacDinh.checked = false;
            if (oTenKhac) oTenKhac.value = muc.fullName || '';
            if (oSdtKhac) oSdtKhac.value = String(muc.phone || '').trim();
            if (oEmailKhac) oEmailKhac.value = muc.email || '';
            if (oDiaChiKhac) oDiaChiKhac.value = chuanHoaDiaChiThuc(muc.address);
        } else {
            if (nutMacDinh) nutMacDinh.checked = true;
            if (nutKhac) nutKhac.checked = false;
        }
    }

    function veDanhSach() {
        var ds = layDanhSach();
        var maHTML = '';
        var mucDuocChon = ds[0];
        for (var i = 0; i < ds.length; i++) {
            var item = ds[i];
            var dangChon = (item.id === maDangChon);
            if (dangChon) {
                mucDuocChon = item;
            }
            maHTML += '<label class="muc-nguoi-nhan' + (dangChon ? ' dang-chon' : '') + '" data-ma="' + maHoaHTML(item.id) + '">';
            maHTML += '  <div class="cot-nut-chon">';
            maHTML += '    <input type="radio" class="nut-chon-nguoi-nhan" name="chonNguoiNhanShopee" value="' + maHoaHTML(item.id) + '"' + (dangChon ? ' checked' : '') + '>';
            maHTML += '  </div>';
            maHTML += '  <div class="cot-noi-dung-nguoi-nhan">';
            maHTML += '    <div class="dong-ten-sdt">';
            maHTML += '      <strong class="ten-nguoi-nhan">' + maHoaHTML(item.fullName) + '</strong>';
            maHTML += '      <div class="dau-gach-dung">|</div>';
            maHTML += '      <div class="sdt-nguoi-nhan">' + maHoaHTML(item.phone || 'Chưa cập nhật SĐT') + '</div>';
            maHTML += '    </div>';
            maHTML += '    <div class="dia-chi-nguoi-nhan">' + maHoaHTML(item.address || 'Học trực tuyến (không cần địa chỉ giao hàng)') + '</div>';
            maHTML += '    <div class="email-nguoi-nhan">Email: ' + maHoaHTML(item.email) + '</div>';
            if (item.isDefault) {
                maHTML += '    <div class="nhan-mac-dinh">Mặc định</div>';
            }
            maHTML += '  </div>';
            maHTML += '  <div class="cot-thao-tac-nguoi-nhan">';
            maHTML += '    <button type="button" class="nut-thao-tac-nguoi-nhan nut-cap-nhat-nguoi-nhan" data-ma="' + maHoaHTML(item.id) + '">Cập nhật</button>';
            if (!item.isDefault) {
                maHTML += '    <button type="button" class="nut-thao-tac-nguoi-nhan nut-xoa-nguoi-nhan" data-ma="' + maHoaHTML(item.id) + '">Xóa</button>';
            }
            maHTML += '  </div>';
            maHTML += '</label>';
        }
        khungDanhSach.innerHTML = maHTML;
        dongBoVaoFormAn(mucDuocChon);
    }

    function xoaDanhDauLoiSua() {
        var ids = ['sua-ho-ten-nguoi-nhan', 'sua-sdt-nguoi-nhan', 'sua-email-nguoi-nhan', 'sua-dia-chi-nguoi-nhan'];
        for (var i = 0; i < ids.length; i++) {
            var el = document.getElementById(ids[i]);
            if (el) el.classList.remove('is-invalid');
        }
    }

    function danhDauLoiSua(danhSachTruong) {
        xoaDanhDauLoiSua();
        var mapId = {
            hoTen: 'sua-ho-ten-nguoi-nhan',
            sdt: 'sua-sdt-nguoi-nhan',
            email: 'sua-email-nguoi-nhan',
            diaChi: 'sua-dia-chi-nguoi-nhan'
        };
        var oFocusDau = null;
        if (Array.isArray(danhSachTruong)) {
            for (var i = 0; i < danhSachTruong.length; i++) {
                var el = document.getElementById(mapId[danhSachTruong[i]]);
                if (el) {
                    el.classList.add('is-invalid');
                    if (!oFocusDau) oFocusDau = el;
                }
            }
        }
        if (oFocusDau) oFocusDau.focus();
    }

    function moKhungSua(muc, danhSachTruongLoi) {
        var khungSua = document.getElementById('khung-chinh-sua-nguoi-nhan');
        if (!khungSua) return;
        document.getElementById('tieu-de-khung-nguoi-nhan').textContent = muc ? 'Cập nhật thông tin người nhận' : 'Thêm thông tin người nhận mới';
        document.getElementById('ma-nguoi-nhan-dang-sua').value = muc ? muc.id : '';
        document.getElementById('sua-ho-ten-nguoi-nhan').value = muc ? (muc.fullName || '') : '';
        document.getElementById('sua-sdt-nguoi-nhan').value = muc ? String(muc.phone || '').trim() : '';
        var oEmailSua = document.getElementById('sua-email-nguoi-nhan');
        oEmailSua.value = muc ? (muc.email || '') : '';
        oEmailSua.readOnly = Boolean(muc && muc.isDefault);
        document.getElementById('sua-dia-chi-nguoi-nhan').value = muc ? chuanHoaDiaChiThuc(muc.address) : '';
        xoaDanhDauLoiSua();
        khungSua.classList.remove('d-none');
        if (Array.isArray(danhSachTruongLoi) && danhSachTruongLoi.length > 0) {
            danhDauLoiSua(danhSachTruongLoi);
        }
    }

    window.moKhungCapNhatNguoiNhanHienTai = function(mucId, danhSachTruongLoi) {
        var dsHienTai = layDanhSach();
        var maMucTieu = mucId || maDangChon;
        var mucTim = null;
        for (var i = 0; i < dsHienTai.length; i++) {
            if (dsHienTai[i] && dsHienTai[i].id === maMucTieu) {
                mucTim = dsHienTai[i];
                break;
            }
        }
        moKhungSua(mucTim || dsHienTai[0], danhSachTruongLoi);
    };

    if (khungDanhSach.getAttribute('data-da-gan') !== '1') {
        khungDanhSach.setAttribute('data-da-gan', '1');

        khungDanhSach.addEventListener('change', function (e) {
            if (e.target && e.target.name === 'chonNguoiNhanShopee') {
                maDangChon = e.target.value;
                veDanhSach();
            }
        });

        khungDanhSach.addEventListener('click', function (e) {
            var nutCapNhat = e.target.closest ? e.target.closest('.nut-cap-nhat-nguoi-nhan') : null;
            if (nutCapNhat) {
                e.preventDefault();
                var idSua = nutCapNhat.getAttribute('data-ma');
                var ds = layDanhSach();
                for (var i = 0; i < ds.length; i++) {
                    if (ds[i].id === idSua) {
                        moKhungSua(ds[i]);
                        break;
                    }
                }
                return;
            }
            var nutXoa = e.target.closest ? e.target.closest('.nut-xoa-nguoi-nhan') : null;
            if (nutXoa) {
                e.preventDefault();
                var idXoa = nutXoa.getAttribute('data-ma');
                var dsCu = layDanhSach();
                var dsMoi = [];
                for (var j = 0; j < dsCu.length; j++) {
                    if (dsCu[j].id !== idXoa) {
                        dsMoi.push(dsCu[j]);
                    }
                }
                luuDanhSachPhu(dsMoi);
                if (maDangChon === idXoa) {
                    maDangChon = 'default';
                }
                veDanhSach();
            }
        });

        var nutThem = document.getElementById('nut-them-nguoi-nhan-moi');
        if (nutThem) {
            nutThem.addEventListener('click', function () {
                moKhungSua(null);
            });
        }

        var nutHuy = document.getElementById('nut-huy-sua-nguoi-nhan');
        if (nutHuy) {
            nutHuy.addEventListener('click', function () {
                xoaDanhDauLoiSua();
                document.getElementById('khung-chinh-sua-nguoi-nhan').classList.add('d-none');
            });
        }

        var cacTruongNhapSua = ['sua-ho-ten-nguoi-nhan', 'sua-sdt-nguoi-nhan', 'sua-email-nguoi-nhan', 'sua-dia-chi-nguoi-nhan'];
        for (var ts = 0; ts < cacTruongNhapSua.length; ts++) {
            var elSua = document.getElementById(cacTruongNhapSua[ts]);
            if (elSua) {
                elSua.addEventListener('input', function () {
                    this.classList.remove('is-invalid');
                });
            }
        }

        var oSdtSua = document.getElementById('sua-sdt-nguoi-nhan');
        if (oSdtSua) {
            ganChiChoNhapSo(oSdtSua);
        }

        var nutLuu = document.getElementById('nut-luu-sua-nguoi-nhan');
        if (nutLuu) {
            nutLuu.addEventListener('click', function () {
                var idSua = document.getElementById('ma-nguoi-nhan-dang-sua').value;
                var hoTen = document.getElementById('sua-ho-ten-nguoi-nhan').value.trim();
                var sdt = document.getElementById('sua-sdt-nguoi-nhan').value.trim();
                var email = document.getElementById('sua-email-nguoi-nhan').value.trim();
                var diaChi = chuanHoaDiaChiThuc(document.getElementById('sua-dia-chi-nguoi-nhan').value);

                var loiForm = [];
                if (!hoTen) loiForm.push('hoTen');
                if (!/^\d{10}$/.test(sdt)) loiForm.push('sdt');
                if (typeof kiemTraEmailHopLe === 'function' ? !kiemTraEmailHopLe(email) : !email) loiForm.push('email');

                if (loiForm.length > 0) {
                    danhDauLoiSua(loiForm);
                    if (typeof hienThiThongBao === 'function') {
                        if (!hoTen || !email) {
                            hienThiThongBao('Vui lòng điền đầy đủ Họ tên và Email người nhận!', 'warning');
                        } else if (!/^\d{10}$/.test(sdt)) {
                            hienThiThongBao('Số điện thoại người nhận phải gồm đúng 10 chữ số!', 'warning');
                        } else {
                            hienThiThongBao('Địa chỉ email người nhận không đúng định dạng!', 'warning');
                        }
                    }
                    return;
                }
                xoaDanhDauLoiSua();

                var ds = layDanhSach();
                if (idSua === 'default') {
                    var emailGocMacDinh = String(thongTinMacDinh.email || email).trim().toLowerCase();
                    thongTinMacDinh.fullName = hoTen;
                    thongTinMacDinh.phone = sdt;
                    thongTinMacDinh.address = diaChi;
                    if (typeof docDuLieuJSONCoTrangThai === 'function' && typeof luuDuLieuJSON === 'function') {
                        var kqUsers = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
                        var dsUsers = kqUsers.duLieu.slice();
                        for (var u = 0; u < dsUsers.length; u++) {
                            if (dsUsers[u] && typeof dsUsers[u].email === 'string' && dsUsers[u].email.toLowerCase() === emailGocMacDinh) {
                                dsUsers[u].fullName = hoTen;
                                dsUsers[u].phone = sdt;
                                dsUsers[u].address = diaChi;
                                luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, dsUsers);
                                break;
                            }
                        }
                    }
                    if (typeof themHoacCapNhatPhienNguoiDung === 'function') {
                        themHoacCapNhatPhienNguoiDung(thongTinMacDinh);
                    }
                    if (typeof capNhatThanhMenu === 'function') {
                        capNhatThanhMenu();
                    }
                } else if (idSua) {
                    for (var i = 0; i < ds.length; i++) {
                        if (ds[i].id === idSua) {
                            ds[i].fullName = hoTen;
                            ds[i].phone = sdt;
                            ds[i].email = email;
                            ds[i].address = diaChi;
                            break;
                        }
                    }
                    luuDanhSachPhu(ds);
                } else {
                    var maMoi = 'rec_' + Date.now();
                    ds.push({
                        id: maMoi,
                        fullName: hoTen,
                        phone: sdt,
                        email: email,
                        address: diaChi,
                        isDefault: false
                    });
                    luuDanhSachPhu(ds);
                    maDangChon = maMoi;
                }
                document.getElementById('khung-chinh-sua-nguoi-nhan').classList.add('d-none');
                veDanhSach();
            });
        }
    }

    veDanhSach();
    var dsKhoiTao = layDanhSach();
    if (dsKhoiTao.length > 0 && !dsKhoiTao[0].phone) {
        moKhungSua(dsKhoiTao[0]);
    }
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (String(khoaThayDoi || '').indexOf('gioHang') === 0 || khoaThayDoi === 'khoaHoc' || khoaThayDoi === 'maGiamGia' || khoaThayDoi === 'donHang' || khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap') {
        if (khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap') {
            if (!layTaiKhoanThanhToanHopLe()) {
                datLaiTrangThaiThanhToanKhiRong();
            } else {
                dienSanThongTinNguoiDung();
            }
        }
        hienThiTomTatDonHang();
    }
}
