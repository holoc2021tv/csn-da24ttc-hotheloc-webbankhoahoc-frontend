/**
 * FILE: src/js/storage.js
 * NHIEM VU: Lop luu tru dung chung an toan cho LocalStorage, chong XSS,
 * sinh ma duy nhat, kiem tra quyen so huu theo trang thai don hang, quan ly Gio hang,
 * Don hang, Danh gia (chi nguoi da mua hop le), Yeu thich, Da xem, Lien he, Voucher va Tien do hoc.
 */

/* ==========================================================================
   MUC LUC HAM - DU LIEU DUNG CHUNG (src/js/storage.js)
   - maHoaHTML(chuoi) : Ma hoa du lieu truoc khi chen vao HTML
   - kiemTraDuongDanAnToan(duongDan, duongDanDuPhong) : Loc URL anh va video
   - docDuLieuJSON(khoa, giaTriMacDinh) : Doc JSON an toan tu LocalStorage
   - luuDuLieuJSON(khoa, giaTri) : Ghi JSON an toan va phat tin hieu dong bo
   - layDanhSachAnToan(khoa) : Doc danh sach va kiem tra kieu mang
   - luuDanhSachAnToan(khoa, danhSach) : Ghi danh sach sau khi kiem tra kieu
   - layGioHang() / luuGioHang(mangGioHang) : Quan ly gio theo tai khoan
   - layDanhSachMaYeuThich() / layDanhSachKhoaHocYeuThich() : Quan ly yeu thich
   - layTatCaDonHang() / luuTatCaDonHang(mangDonHang) : Quan ly don hang
   - layTatCaDanhGia() / luuTatCaDanhGia(mangDanhGia) : Quan ly danh gia
   - layTatCaLienHe() / luuTatCaLienHe(mangLienHe) : Quan ly lien he
   - taoHTMLTheKhoaHoc(khoaHoc, duongDanGoc, danhSachYeuThich) : Dung the khoa hoc an toan
   - kiemTraDaMuaKhoaHoc(maKhoaHoc, emailChiDinh) : Kiem tra quyen so huu
   - layTienDoHocTap(maKhoaHoc) / capNhatTienDoHocTap(maKhoaHoc, phanTramMoi) : Quan ly tien do
   - layGiaTriThamSoUrl(tenThamSo) : Doc tham so query tu URL an toan
   - layDanhSachChuyenNganhTrangChu() / layDuLieuBonMucTrangChu() : Thuat toan loc 7+1 va 4 muc trang chu
   ========================================================================== */

var KHOA_LUU_GIO_HANG = 'EDU_CART_ITEMS';
var KHOA_LUU_DON_HANG = 'EDU_PURCHASES';
var KHOA_LUU_YEU_THICH = 'EDU_FAVORITES';
var KHOA_LUU_DA_XEM = 'EDU_RECENT_VIEWED';
var KHOA_LUU_DANH_GIA = 'EDU_REVIEWS';
var KHOA_LUU_LIEN_HE = 'EDU_CONTACTS';
var KHOA_LUU_TIEN_DO_HOC = 'EDU_LEARNING_PROGRESS';
var KHOA_LUU_PHIEN_DANG_NHAP = 'EDU_CURRENT_USER';
var KHOA_LUU_PHIEN_QUAN_TRI = 'EDU_CURRENT_ADMIN';
var KHOA_DANH_SACH_PHIEN_DANG_NHAP = 'EDU_ACTIVE_SESSIONS';
var KHOA_DEM_MA_THANH_TOAN = 'EDU_PAYMENT_COUNTER';
var KHOA_CHAT_HO_TRO = 'EDU_SUPPORT_CHAT';
var KHOA_LUU_DANH_MUC = 'EDU_CATEGORIES';
var KHOA_LUU_MA_GIAM_GIA = 'EDU_COUPONS';
var boDemSinhMa = 0;

/* === 1. BAO MAT, MA HOA HTML & DOC/GHI LOCALSTORAGE === */

function maHoaHTML(chuoi) {
    var ketQua = String(chuoi == null ? '' : chuoi);

    ketQua = ketQua.replace(/&/g, '&amp;');
    ketQua = ketQua.replace(/</g, '&lt;');
    ketQua = ketQua.replace(/>/g, '&gt;');
    ketQua = ketQua.replace(/"/g, '&quot;');
    ketQua = ketQua.replace(/'/g, '&#039;');

    return ketQua;
}

function kiemTraDuongDanAnToan(duongDan, duongDanDuPhong) {
    var macDinh = duongDanDuPhong || '';
    if (!duongDan || typeof duongDan !== 'string') {
        return macDinh;
    }

    var chuoiSach = duongDan.trim();
    if (chuoiSach === '') {
        return macDinh;
    }

    var chuoiThuong = chuoiSach.toLowerCase();
    if (chuoiThuong.indexOf('http://') === 0 || chuoiThuong.indexOf('https://') === 0) {
        return chuoiSach;
    }

    if (chuoiThuong.indexOf('javascript:') === -1 &&
        chuoiThuong.indexOf('data:') === -1 &&
        chuoiThuong.indexOf('vbscript:') === -1 &&
        chuoiSach.indexOf('//') !== 0 &&
        chuoiSach.indexOf(':') === -1) {
        if (chuoiSach.indexOf('src/assets/') === 0 &&
            typeof window !== 'undefined' &&
            window.location &&
            window.location.pathname &&
            window.location.pathname.replace(/\\/g, '/').indexOf('/src/html/') !== -1) {
            return '../' + chuoiSach.substring(4);
        }
        return chuoiSach;
    }

    return macDinh;
}

function docDuLieuJSON(khoa, giaTriMacDinh) {
    var duLieu = null;
    try {
        duLieu = localStorage.getItem(khoa);
    } catch (loiDoc) {
        return giaTriMacDinh;
    }

    if (duLieu === null) {
        return giaTriMacDinh;
    }

    try {
        var ketQua = JSON.parse(duLieu);
        if (Array.isArray(giaTriMacDinh) && !Array.isArray(ketQua)) {
            return giaTriMacDinh;
        }
        return ketQua;
    } catch (loi) {
        return giaTriMacDinh;
    }
}

function layDanhSachAnToan(khoa) {
    if (!khoa) {
        return [];
    }

    try {
        var danhSach = docDuLieuJSON(khoa, []);
        if (!Array.isArray(danhSach)) {
            return [];
        }
        return danhSach;
    } catch (loiDocDanhSach) {
        return [];
    }
}

function luuDanhSachAnToan(khoa, danhSach) {
    if (!khoa || !Array.isArray(danhSach)) {
        return false;
    }

    try {
        return luuDuLieuJSON(khoa, danhSach);
    } catch (loiLuuDanhSach) {
        return false;
    }
}

function docDuLieuJSONCoTrangThai(khoa, yeuCauMang) {
    var duLieuGoc = null;
    try {
        duLieuGoc = localStorage.getItem(khoa);
    } catch (loiDoc) {
        return { tonTai: false, hopLe: false, duLieu: yeuCauMang ? [] : null };
    }

    if (duLieuGoc === null) {
        return { tonTai: false, hopLe: true, duLieu: yeuCauMang ? [] : null };
    }

    try {
        var ketQua = JSON.parse(duLieuGoc);
        if (yeuCauMang && !Array.isArray(ketQua)) {
            return { tonTai: true, hopLe: false, duLieu: [] };
        }
        if (!yeuCauMang && (ketQua === null || typeof ketQua !== 'object' || Array.isArray(ketQua))) {
            return { tonTai: true, hopLe: false, duLieu: null };
        }
        if (yeuCauMang) {
            var danhSachHopLe = [];
            for (var i = 0; i < ketQua.length; i++) {
                if (ketQua[i] !== null && typeof ketQua[i] === 'object' && !Array.isArray(ketQua[i])) {
                    danhSachHopLe.push(ketQua[i]);
                }
            }
            ketQua = danhSachHopLe;
        }
        return { tonTai: true, hopLe: true, duLieu: ketQua };
    } catch (loi) {
        return { tonTai: true, hopLe: false, duLieu: yeuCauMang ? [] : null };
    }
}

function luuDuLieuJSON(khoa, giaTri) {
    try {
        localStorage.setItem(khoa, JSON.stringify(giaTri));
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            try { window.dispatchEvent(new CustomEvent('edu-data-updated', { detail: { key: khoa } })); } catch (evErr) {}
        }
        return true;
    } catch (loi) {
        return false;
    }
}

function docChuoiThoLocal(khoa, giaTriMacDinh) {
    try {
        var giaTri = localStorage.getItem(khoa);
        return giaTri !== null ? giaTri : (giaTriMacDinh !== undefined ? giaTriMacDinh : null);
    } catch (loiDoc) {
        return giaTriMacDinh !== undefined ? giaTriMacDinh : null;
    }
}

function chupSnapshotLocalStorage(cacKhoa) {
    var danhSachKhoa = Array.isArray(cacKhoa) ? cacKhoa : [];
    var snapshot = {};
    try {
        for (var i = 0; i < danhSachKhoa.length; i++) {
            snapshot[danhSachKhoa[i]] = localStorage.getItem(danhSachKhoa[i]);
        }
        return snapshot;
    } catch (loiChup) {
        return null;
    }
}

function khoiPhucSnapshotLocalStorage(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
        return false;
    }
    var thanhCong = true;
    for (var khoa in snapshot) {
        if (Object.prototype.hasOwnProperty.call(snapshot, khoa)) {
            try {
                if (snapshot[khoa] === null) {
                    localStorage.removeItem(khoa);
                } else {
                    localStorage.setItem(khoa, snapshot[khoa]);
                }
            } catch (loiPhucHoi) {
                thanhCong = false;
            }
        }
    }
    return thanhCong;
}

function luuChuoiThoLocal(khoa, chuoi) {
    try {
        localStorage.setItem(khoa, String(chuoi));
        return true;
    } catch (loi) {
        return false;
    }
}

function xoaDuLieuKho(khoa) {
    try {
        localStorage.removeItem(khoa);
        return true;
    } catch (loi) {
        return false;
    }
}

function taoMaDuyNhat(tienTo, mangHienCo, tenTruong) {
    var danhSach = Array.isArray(mangHienCo) ? mangHienCo : [];
    var truong = tenTruong || 'id';
    var tapKyTu = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    var thuLan = 0;

    while (thuLan < 50) {
        boDemSinhMa = (boDemSinhMa + 1) % 10000;
        var ngauNhien = '';
        for (var k = 0; k < 4; k++) {
            ngauNhien = ngauNhien + tapKyTu.charAt(Math.floor(Math.random() * tapKyTu.length));
        }
        var maMoi = String(tienTo || 'ID_') + new Date().getTime() + '_' + boDemSinhMa + '_' + ngauNhien;
        var biTrung = false;
        for (var i = 0; i < danhSach.length; i++) {
            if (danhSach[i] && danhSach[i][truong] === maMoi) {
                biTrung = true;
                break;
            }
        }
        if (!biTrung) {
            return maMoi;
        }
        thuLan = thuLan + 1;
    }
    return String(tienTo || 'ID_') + new Date().getTime() + '_' + Math.floor(Math.random() * 1000000);
}

var TIEN_TO_PHIEN_TAB = 'EDU_TAB_SESSION:';

/* === 2. QUAN LY PHIEN DANG NHAP & TAI KHOAN === */

function layPhienRiengCuaTab() {
    if (typeof window === 'undefined' || typeof window.name !== 'string') {
        return null;
    }
    if (window.name.indexOf(TIEN_TO_PHIEN_TAB) !== 0) {
        return null;
    }
    try {
        return JSON.parse(window.name.substring(TIEN_TO_PHIEN_TAB.length));
    } catch (e) {
        return null;
    }
}

function datPhienRiengCuaTab(giaTriEmailHoacVaiTro) {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        var duLieuTab = { tabKey: String(giaTriEmailHoacVaiTro || '') };
        window.name = TIEN_TO_PHIEN_TAB + JSON.stringify(duLieuTab);
    } catch (e) {
    }
}

function timTrongDanhSachPhienTheoEmail(emailCanTim) {
    if (!emailCanTim) {
        return null;
    }
    var emailChuan = String(emailCanTim).trim().toLowerCase();
    var ketQua = docDuLieuJSONCoTrangThai(KHOA_DANH_SACH_PHIEN_DANG_NHAP, true);
    if (ketQua.tonTai && ketQua.hopLe) {
        for (var i = 0; i < ketQua.duLieu.length; i++) {
            var tk = ketQua.duLieu[i];
            if (tk && tk.email && String(tk.email).trim().toLowerCase() === emailChuan) {
                return tk;
            }
        }
    }
    var hienTai = docDuLieuJSONCoTrangThai(KHOA_LUU_PHIEN_DANG_NHAP, false);
    if (hienTai.tonTai && hienTai.hopLe && hienTai.duLieu && hienTai.duLieu.email &&
        String(hienTai.duLieu.email).trim().toLowerCase() === emailChuan) {
        return hienTai.duLieu;
    }
    return null;
}

function layNguoiDungHienTai() {
    var phienTab = layPhienRiengCuaTab();
    if (phienTab && phienTab.tabKey) {
        if (phienTab.tabKey === '__admin_tab__' || phienTab.tabKey === '__guest__') {
            return null;
        }
        var tkTab = timTrongDanhSachPhienTheoEmail(phienTab.tabKey);
        if (tkTab && tkTab.email && tkTab.role !== 'admin') {
            return tkTab;
        }
        return null;
    }
    var ketQuaLocal = docDuLieuJSONCoTrangThai(KHOA_LUU_PHIEN_DANG_NHAP, false);
    if (ketQuaLocal.tonTai && ketQuaLocal.hopLe && ketQuaLocal.duLieu && ketQuaLocal.duLieu.email && ketQuaLocal.duLieu.role !== 'admin') {
        datPhienRiengCuaTab(String(ketQuaLocal.duLieu.email).trim().toLowerCase());
        return ketQuaLocal.duLieu;
    }
    return null;
}

function luuNguoiDungHienTai(nguoiDung) {
    if (!nguoiDung || typeof nguoiDung !== 'object') {
        return false;
    }
    return luuDuLieuJSON(KHOA_LUU_PHIEN_DANG_NHAP, nguoiDung);
}

function xoaNguoiDungHienTai() {
    return xoaDuLieuKho(KHOA_LUU_PHIEN_DANG_NHAP);
}

function laTrangTrongThuMucHtml() {
    if (typeof window === 'undefined' || !window.location || !window.location.pathname) {
        return false;
    }
    var duongDan = String(window.location.pathname).replace(/\\/g, '/');
    return duongDan.indexOf('/src/html/') > -1;
}

function layGiaTriThamSoUrl(tenThamSo) {
    var chuoiQuery = window.location.search || '';
    if (chuoiQuery.charAt(0) === '?') chuoiQuery = chuoiQuery.substring(1);
    var cacThamSo = chuoiQuery.split('&');
    var tenCanTim = String(tenThamSo || '');

    for (var i = 0; i < cacThamSo.length; i++) {
        if (cacThamSo[i] === '') continue;
        var viTriDauBang = cacThamSo[i].indexOf('=');
        var ten = viTriDauBang < 0 ? cacThamSo[i] : cacThamSo[i].substring(0, viTriDauBang);
        var giaTri = viTriDauBang < 0 ? '' : cacThamSo[i].substring(viTriDauBang + 1);
        try {
            ten = decodeURIComponent(ten.replace(/\+/g, ' '));
            giaTri = decodeURIComponent(giaTri.replace(/\+/g, ' '));
        } catch (loiMaHoa) {
            continue;
        }
        if (ten === tenCanTim) return giaTri;
    }
    return null;
}

function layDuongDanTrang(tenTep) {
    var dich = String(tenTep || 'index.html');
    if (dich.indexOf('http://') === 0 || dich.indexOf('https://') === 0 || dich.indexOf('../') === 0 || dich.indexOf('src/html/') === 0) {
        return dich;
    }
    var trongSrcHtml = laTrangTrongThuMucHtml();
    if (dich === 'index.html' || dich.indexOf('index.html#') === 0 || dich.indexOf('index.html?') === 0) {
        return trongSrcHtml ? ('../../' + dich) : dich;
    }
    return trongSrcHtml ? dich : ('src/html/' + dich);
}

function boDauTiengViet(chuoi) {
    if (chuoi === null || chuoi === undefined) {
        return '';
    }
    var ketQua = String(chuoi).toLowerCase().trim();
    ketQua = ketQua.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a');
    ketQua = ketQua.replace(/[èéẹẻẽêềếệểễ]/g, 'e');
    ketQua = ketQua.replace(/[ìíịỉĩ]/g, 'i');
    ketQua = ketQua.replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o');
    ketQua = ketQua.replace(/[ùúụủũưừứựửữ]/g, 'u');
    ketQua = ketQua.replace(/[ỳýỵỷỹ]/g, 'y');
    ketQua = ketQua.replace(/đ/g, 'd');
    ketQua = ketQua.replace(/\s+/g, ' ');
    return ketQua;
}

function layQuanTriVienHienTai() {
    var ketQuaLocal = docDuLieuJSONCoTrangThai(KHOA_LUU_PHIEN_QUAN_TRI, false);
    if (ketQuaLocal.tonTai && ketQuaLocal.hopLe && ketQuaLocal.duLieu && ketQuaLocal.duLieu.email && ketQuaLocal.duLieu.role === 'admin') {
        return ketQuaLocal.duLieu;
    }
    return null;
}

function luuQuanTriVienHienTai(quanTri) {
    if (!quanTri || typeof quanTri !== 'object') {
        return false;
    }
    return luuDuLieuJSON(KHOA_LUU_PHIEN_QUAN_TRI, quanTri);
}

function xoaQuanTriVienHienTai() {
    return xoaDuLieuKho(KHOA_LUU_PHIEN_QUAN_TRI);
}

function layDanhSachPhienDangNhap() {
    var ketQua = docDuLieuJSONCoTrangThai(KHOA_DANH_SACH_PHIEN_DANG_NHAP, true);
    var danhSach = (ketQua.tonTai && ketQua.hopLe) ? ketQua.duLieu.slice() : [];
    var hienTai = layNguoiDungHienTai();
    if (hienTai && typeof hienTai.email === 'string' && hienTai.role !== 'admin') {
        var daCo = false;
        for (var i = 0; i < danhSach.length; i++) {
            if (danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() === hienTai.email.toLowerCase()) {
                daCo = true;
                break;
            }
        }
        if (!daCo) {
            danhSach.push(hienTai);
            luuDuLieuJSON(KHOA_DANH_SACH_PHIEN_DANG_NHAP, danhSach);
        }
    }
    return danhSach;
}

function themHoacCapNhatPhienNguoiDung(nguoiDung) {
    if (!nguoiDung || typeof nguoiDung.email !== 'string' || nguoiDung.email === '') {
        return false;
    }
    var danhSach = layDanhSachPhienDangNhap();
    var daCapNhat = false;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() === nguoiDung.email.toLowerCase()) {
            danhSach[i] = nguoiDung;
            daCapNhat = true;
            break;
        }
    }
    if (!daCapNhat) {
        danhSach.push(nguoiDung);
    }
    var okMang = luuDuLieuJSON(KHOA_DANH_SACH_PHIEN_DANG_NHAP, danhSach);
    var okHienTai = luuNguoiDungHienTai(nguoiDung);
    if (okMang && okHienTai) {
        datPhienRiengCuaTab(String(nguoiDung.email).trim().toLowerCase());
    }
    return okMang && okHienTai;
}

function dangXuatPhienNguoiDungHienTai() {
    var hienTai = layNguoiDungHienTai();
    var danhSach = layDanhSachPhienDangNhap();
    var danhSachMoi = [];
    var emailDangXuat = (hienTai && typeof hienTai.email === 'string') ? hienTai.email.toLowerCase() : '';
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() !== emailDangXuat) {
            danhSachMoi.push(danhSach[i]);
        }
    }
    luuDuLieuJSON(KHOA_DANH_SACH_PHIEN_DANG_NHAP, danhSachMoi);
    if (danhSachMoi.length > 0) {
        datPhienRiengCuaTab(String(danhSachMoi[0].email).trim().toLowerCase());
        luuNguoiDungHienTai(danhSachMoi[0]);
        return danhSachMoi[0];
    }
    datPhienRiengCuaTab('__guest__');
    xoaNguoiDungHienTai();
    return null;
}

function taoMaThanhToanDuyNhat(emailTaiKhoan) {
    var boDem = Number(docDuLieuJSON(KHOA_DEM_MA_THANH_TOAN, 0)) || 0;
    boDem += 1;
    luuDuLieuJSON(KHOA_DEM_MA_THANH_TOAN, boDem);

    var emailSach = boDauTiengViet(emailTaiKhoan || 'guest').replace(/[^a-z0-9]/g, '').toUpperCase();
    var maTaiKhoanNgan = emailSach.substring(0, 5) || 'GUEST';
    var bayGio = new Date();
    var nam = String(bayGio.getFullYear()).slice(-2);
    var thang = String(bayGio.getMonth() + 1);
    if (thang.length < 2) thang = '0' + thang;
    var ngay = String(bayGio.getDate());
    if (ngay.length < 2) ngay = '0' + ngay;
    var kyTu = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    var tatCaDon = layTatCaDonHang();
    var maThanhToan = '';
    var noiDung = '';
    var hopLe = false;
    var soLanThu = 0;

    while (!hopLe && soLanThu < 20) {
        soLanThu += 1;
        var hauTo = '';
        for (var k = 0; k < 4; k++) {
            hauTo += kyTu.charAt(Math.floor(Math.random() * kyTu.length));
        }
        var soThuTu = String(boDem + soLanThu - 1);
        while (soThuTu.length < 3) soThuTu = '0' + soThuTu;
        maThanhToan = 'TT-' + nam + thang + ngay + '-' + maTaiKhoanNgan + '-' + soThuTu + hauTo;
        noiDung = 'EDU ' + maTaiKhoanNgan + ' ' + maThanhToan;

        hopLe = true;
        for (var i = 0; i < tatCaDon.length; i++) {
            if (tatCaDon[i].paymentCode === maThanhToan || tatCaDon[i].transferContent === noiDung) {
                hopLe = false;
                break;
            }
        }
    }

    return {
        paymentCode: maThanhToan,
        transferContent: noiDung
    };
}

function capNhatHuyHieuYeuThich() {
    var danhSach = layDanhSachMaYeuThich();
    var soLuong = danhSach.length;
    var huyHieu = document.getElementById('so-luong-yeu-thich');
    if (huyHieu) {
        huyHieu.textContent = String(soLuong);
    }
}

function layLichSuChatHoTro() {
    return docDuLieuJSONCoTrangThai(KHOA_CHAT_HO_TRO, true).duLieu;
}

function luuLichSuChatHoTro(mangTinNhan) {
    var ketQua = docDuLieuJSONCoTrangThai(KHOA_CHAT_HO_TRO, true);
    if (!ketQua.hopLe) {
        return false;
    }
    return luuDanhSachAnToan(KHOA_CHAT_HO_TRO, Array.isArray(mangTinNhan) ? mangTinNhan : []);
}

var KHOA_DON_VIETQR_CHO = 'EDU_PENDING_VIETQR';
var KHOA_TAI_KHOAN_GOOGLE = 'EDU_GOOGLE_ACCOUNTS';
var KHOA_GOOGLE_CLIENT_ID = 'EDU_GOOGLE_CLIENT_ID';

function layGoogleClientIdLuu() {
    var obj = docDuLieuJSON(KHOA_GOOGLE_CLIENT_ID, null);
    return (obj && obj.clientId) ? String(obj.clientId).trim() : '';
}

function layDonVietQRDangCho() {
    var don = docDuLieuJSON(KHOA_DON_VIETQR_CHO, null);
    if (!don || !don.orderCode || !don.expiresAt) {
        return null;
    }
    if (Date.now() > Number(don.expiresAt)) {
        xoaDuLieuKho(KHOA_DON_VIETQR_CHO);
        return null;
    }
    return don;
}

function luuDonVietQRDangCho(donCho) {
    return luuDuLieuJSON(KHOA_DON_VIETQR_CHO, donCho);
}

function xoaDonVietQRDangCho() {
    return xoaDuLieuKho(KHOA_DON_VIETQR_CHO);
}

function layDanhSachTaiKhoanGoogle() {
    var ketQua = docDuLieuJSONCoTrangThai(KHOA_TAI_KHOAN_GOOGLE, true);
    if (!ketQua.tonTai || !ketQua.hopLe) {
        return [{ fullName: 'Hồ Thế Lộc', email: 'holoc2021.tv@gmail.com' }];
    }
    return ketQua.duLieu;
}

function luuTaiKhoanGoogle(taiKhoan) {
    if (!taiKhoan || !taiKhoan.email) return false;
    var ketQua = docDuLieuJSONCoTrangThai(KHOA_TAI_KHOAN_GOOGLE, true);
    if (!ketQua.hopLe) {
        return false;
    }
    var ds = ketQua.tonTai ? ketQua.duLieu.slice() : layDanhSachTaiKhoanGoogle().slice();
    var emailChuan = String(taiKhoan.email).trim().toLowerCase();
    var daCo = false;
    for (var i = 0; i < ds.length; i++) {
        if (ds[i] && typeof ds[i].email === 'string' && ds[i].email.toLowerCase() === emailChuan) {
            ds[i].fullName = taiKhoan.fullName || ds[i].fullName;
            daCo = true;
            break;
        }
    }
    if (!daCo) {
        ds.unshift({ fullName: taiKhoan.fullName || emailChuan.split('@')[0], email: emailChuan });
    }
    return luuDuLieuJSON(KHOA_TAI_KHOAN_GOOGLE, ds);
}

function kiemTraEmailHopLe(email) {
    if (!email || typeof email !== 'string') {
        return false;
    }
    var bieuThucEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return bieuThucEmail.test(email.trim());
}

function dongBoKhiXoaKhoaHoc(maKhoaHoc) {
    xoaKhoiGio(maKhoaHoc);

    var tatCaYeuThich = layDanhSachAnToan(KHOA_LUU_YEU_THICH);
    var yeuThichMoi = [];
    for (var i = 0; i < tatCaYeuThich.length; i++) {
        var muc = tatCaYeuThich[i];
        var maMuc = (typeof muc === 'string') ? muc : (muc && muc.courseId ? muc.courseId : '');
        if (maMuc !== maKhoaHoc) {
            yeuThichMoi.push(muc);
        }
    }
    luuDanhSachAnToan(KHOA_LUU_YEU_THICH, yeuThichMoi);

    var tatCaDaXem = layDanhSachAnToan(KHOA_LUU_DA_XEM);
    var daXemMoi = [];
    for (var j = 0; j < tatCaDaXem.length; j++) {
        var mucXem = tatCaDaXem[j];
        var maXem = (typeof mucXem === 'string') ? mucXem : (mucXem && mucXem.courseId ? mucXem.courseId : '');
        if (maXem !== maKhoaHoc) {
            daXemMoi.push(mucXem);
        }
    }
    luuDanhSachAnToan(KHOA_LUU_DA_XEM, daXemMoi);
}

function xoaPhanTuTrongMangTheoId(mangGoc, maCanXoa, tenTruong) {
    var truong = tenTruong || 'id';
    var mangMoi = [];
    for (var i = 0; i < mangGoc.length; i++) {
        if (mangGoc[i] && mangGoc[i][truong] !== maCanXoa) {
            mangMoi.push(mangGoc[i]);
        }
    }
    return mangMoi;
}

function layThongTinMucTheoTaiKhoan(muc) {
    if (typeof muc === 'string') {
        return { courseId: muc, userEmail: '' };
    }
    if (muc && typeof muc === 'object' && muc.courseId) {
        return { courseId: muc.courseId, userEmail: muc.userEmail || '' };
    }
    return { courseId: '', userEmail: '' };
}

function taoMaCaptcha(doDai) {
    var soKyTu = doDai || 5;
    var tapKyTu = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var chuoiMa = '';
    for (var i = 0; i < soKyTu; i++) {
        var viTri = Math.floor(Math.random() * tapKyTu.length);
        chuoiMa = chuoiMa + tapKyTu.charAt(viTri);
    }
    return chuoiMa;
}

function ganChiChoNhapSo(phanTuNhap) {
    if (!phanTuNhap) {
        return;
    }
    phanTuNhap.addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
    });
}

function xuLyNutYeuThichChung(maKhoaHoc, phanTuNut) {
    var ketQua = batTatKhoaHocYeuThich(maKhoaHoc);
    if (!ketQua.success) {
        hienThiThongBao(ketQua.message || 'Không thể lưu danh sách Yêu thích vào trình duyệt.', 'danger');
        return false;
    }
    var daThem = ketQua.daThem;
    var bieuTuong = phanTuNut ? phanTuNut.querySelector('i') : null;
    if (bieuTuong) {
        bieuTuong.className = daThem ? 'bi bi-heart-fill text-danger' : 'bi bi-heart text-secondary';
    }
    if (daThem) {
        hienThiThongBao('Đã lưu khóa học vào danh sách Yêu thích!', 'success');
    } else {
        hienThiThongBao('Đã xóa khóa học khỏi danh sách Yêu thích.', 'info');
    }
    return daThem;
}

/* === 3. GIO HANG, YEU THICH & DA XEM === */

function layEmailNguoiDungDangNhap() {
    var phienTab = layPhienRiengCuaTab();
    if (phienTab && phienTab.tabKey === '__admin_tab__') {
        return '__admin__';
    }
    var nguoiDung = layNguoiDungHienTai();
    if (nguoiDung && nguoiDung.email) {
        return String(nguoiDung.email).trim().toLowerCase();
    }
    return '';
}

function kiemTraTrangThaiDonHopLe(donHang) {
    if (!donHang) {
        return false;
    }
    if (donHang.orderStatus) {
        var maTrangThai = String(donHang.orderStatus).trim().toLowerCase();
        return (maTrangThai === 'paid' || maTrangThai === 'paid_simulated' || maTrangThai === 'activated');
    }
    var chuoiTrangThai = String(donHang.status || '').trim().toLowerCase();
    if (chuoiTrangThai === '' ||
        chuoiTrangThai.indexOf('hủy') > -1 ||
        chuoiTrangThai.indexOf('cancelled') > -1 ||
        chuoiTrangThai.indexOf('refunded') > -1 ||
        chuoiTrangThai.indexOf('hoàn tiền') > -1 ||
        chuoiTrangThai.indexOf('failed') > -1 ||
        chuoiTrangThai.indexOf('thất bại') > -1 ||
        chuoiTrangThai.indexOf('pending') > -1 ||
        chuoiTrangThai.indexOf('chờ') > -1) {
        return false;
    }
    return (chuoiTrangThai.indexOf('paid') > -1 ||
        chuoiTrangThai.indexOf('đã kích hoạt') > -1 ||
        chuoiTrangThai.indexOf('thành công') > -1);
}

function kiemTraDaMuaKhoaHoc(maKhoaHoc, emailChiDinh) {
    var emailHienTai = emailChiDinh ? String(emailChiDinh).trim().toLowerCase() : layEmailNguoiDungDangNhap();
    if (emailHienTai === '') {
        return false;
    }

    var danhSachDonHang = layTatCaDonHang();
    for (var i = 0; i < danhSachDonHang.length; i++) {
        var don = danhSachDonHang[i];
        if (!kiemTraTrangThaiDonHopLe(don)) {
            continue;
        }
        var emailDon = don.customerEmail ? String(don.customerEmail).trim().toLowerCase() : '';
        if (emailDon === emailHienTai && don.items && Array.isArray(don.items)) {
            for (var j = 0; j < don.items.length; j++) {
                if (don.items[j] && don.items[j].id === maKhoaHoc) {
                    return true;
                }
            }
        }
    }
    return false;
}

function locBoKhoaHocDaSoHuuKhoiGio() {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '') {
        return 0;
    }
    var tatCaGio = layDanhSachAnToan(KHOA_LUU_GIO_HANG);
    var gioTaiKhoan = [];
    var gioKhac = [];
    var gioKhach = [];

    for (var i = 0; i < tatCaGio.length; i++) {
        var muc = tatCaGio[i];
        if (!muc || !muc.id) {
            continue;
        }
        var emailMuc = muc.userEmail ? String(muc.userEmail).trim().toLowerCase() : '';
        if (emailMuc === emailHienTai) {
            gioTaiKhoan.push(muc);
        } else if (emailMuc === '') {
            gioKhach.push(muc);
        } else {
            gioKhac.push(muc);
        }
    }

    for (var g = 0; g < gioKhach.length; g++) {
        var daCo = false;
        for (var k = 0; k < gioTaiKhoan.length; k++) {
            if (gioTaiKhoan[k].id === gioKhach[g].id) {
                daCo = true;
                break;
            }
        }
        if (!daCo) {
            gioKhach[g].userEmail = emailHienTai;
            gioTaiKhoan.push(gioKhach[g]);
        }
    }

    var gioCuoiCung = [];
    var soLuongDaLoc = 0;
    for (var j = 0; j < gioTaiKhoan.length; j++) {
        if (kiemTraDaMuaKhoaHoc(gioTaiKhoan[j].id, emailHienTai)) {
            soLuongDaLoc = soLuongDaLoc + 1;
        } else {
            gioCuoiCung.push(gioTaiKhoan[j]);
        }
    }

    if (gioKhach.length > 0 || soLuongDaLoc > 0) {
        luuDanhSachAnToan(KHOA_LUU_GIO_HANG, gioCuoiCung.concat(gioKhac));
        capNhatHuyHieuGioHang();
    }
    return soLuongDaLoc;
}

function layGioHang() {
    var tatCaGio = layDanhSachAnToan(KHOA_LUU_GIO_HANG);
    var emailHienTai = layEmailNguoiDungDangNhap();
    var ketQua = [];
    for (var i = 0; i < tatCaGio.length; i++) {
        var muc = tatCaGio[i];
        if (!muc || !muc.id) {
            continue;
        }
        var emailMuc = muc.userEmail ? String(muc.userEmail).trim().toLowerCase() : '';
        if (emailMuc === emailHienTai) {
            ketQua.push(muc);
        }
    }
    return ketQua;
}

function luuGioHang(mangGioHang) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    var tatCaGio = layDanhSachAnToan(KHOA_LUU_GIO_HANG);
    var gioTaiKhoanKhac = [];

    for (var i = 0; i < tatCaGio.length; i++) {
        var muc = tatCaGio[i];
        if (!muc || !muc.id) {
            continue;
        }
        var emailMuc = muc.userEmail ? String(muc.userEmail).trim().toLowerCase() : '';
        if (emailMuc !== emailHienTai) {
            gioTaiKhoanKhac.push(muc);
        }
    }

    var mangGanEmail = [];
    for (var j = 0; j < mangGioHang.length; j++) {
        var mon = mangGioHang[j];
        if (mon && mon.id) {
            mon.userEmail = emailHienTai;
            mangGanEmail.push(mon);
        }
    }

    var daLuu = luuDanhSachAnToan(KHOA_LUU_GIO_HANG, mangGanEmail.concat(gioTaiKhoanKhac));
    if (daLuu) {
        capNhatHuyHieuGioHang();
    }
    return daLuu;
}

function themVaoGio(maKhoaHoc, soLuong) {
    var thongTinKhoaHoc = timKhoaHocTheoMa(maKhoaHoc);

    if (!thongTinKhoaHoc) {
        return { success: false, message: 'Không tìm thấy thông tin khóa học!' };
    }

    if (!kiemTraKhoaHocDangMo(thongTinKhoaHoc)) {
        return { success: false, message: 'Khóa học "' + thongTinKhoaHoc.title + '" hiện đang tạm ẩn và ngừng mở bán mới!' };
    }

    if (kiemTraDaMuaKhoaHoc(maKhoaHoc)) {
        return {
            success: false,
            message: 'Bạn đã sở hữu khóa học "' + thongTinKhoaHoc.title + '"! Vui lòng vào mục Khóa học của tôi để học.'
        };
    }

    var danhSachGio = layGioHang();
    for (var i = 0; i < danhSachGio.length; i++) {
        if (danhSachGio[i].id === maKhoaHoc) {
            return {
                success: false,
                message: 'Khóa học "' + thongTinKhoaHoc.title + '" đã có trong giỏ hàng của bạn!'
            };
        }
    }

    danhSachGio.push({
        id: thongTinKhoaHoc.id,
        title: thongTinKhoaHoc.title,
        category: thongTinKhoaHoc.category,
        instructor: thongTinKhoaHoc.instructor,
        salePrice: Number(thongTinKhoaHoc.salePrice || 0),
        originalPrice: Number(thongTinKhoaHoc.originalPrice || 0),
        image: thongTinKhoaHoc.image,
        quantity: 1
    });

    if (!luuGioHang(danhSachGio)) {
        return {
            success: false,
            message: 'Không thể lưu giỏ hàng vào trình duyệt (bộ nhớ LocalStorage đầy hoặc bị chặn).'
        };
    }
    ghiNhanLuotThemGio(thongTinKhoaHoc.id);
    return { success: true, message: 'Đã thêm khóa học "' + thongTinKhoaHoc.title + '" vào giỏ hàng!' };
}

function xoaKhoiGio(maKhoaHoc) {
    return luuGioHang(xoaPhanTuTrongMangTheoId(layGioHang(), maKhoaHoc));
}

function xoaSachGioHang() {
    return luuGioHang([]);
}

function demTongSoLuongGioHang() {
    var danhSachGio = layGioHang();
    var tongSoLuong = 0;
    for (var i = 0; i < danhSachGio.length; i++) {
        tongSoLuong = tongSoLuong + Number(danhSachGio[i].quantity || 1);
    }
    return tongSoLuong;
}

function capNhatHuyHieuGioHang() {
    var phanTuHuyHieu = document.getElementById('so-luong-gio-hang');
    if (phanTuHuyHieu) {
        var tongGio = demTongSoLuongGioHang();
        phanTuHuyHieu.textContent = String(tongGio);
        phanTuHuyHieu.hidden = (tongGio <= 0);
    }
}

function layEmailYeuThichHopLe() {
    var phienTab = layPhienRiengCuaTab();
    if (phienTab && phienTab.tabKey === '__admin_tab__') {
        return '__admin__';
    }
    var nguoiDung = layNguoiDungHienTai();
    if (nguoiDung && nguoiDung.email) {
        return String(nguoiDung.email).trim().toLowerCase();
    }
    var admin = layQuanTriVienHienTai();
    if (admin && admin.email && (!phienTab || phienTab.tabKey !== '__guest__')) {
        return '__admin__';
    }
    return '';
}

function layDanhSachMaYeuThich() {
    var emailHienTai = layEmailYeuThichHopLe();
    if (emailHienTai === '') {
        return [];
    }
    var tatCa = layDanhSachAnToan(KHOA_LUU_YEU_THICH);
    var ketQua = [];
    for (var i = 0; i < tatCa.length; i++) {
        var thongTin = layThongTinMucTheoTaiKhoan(tatCa[i]);
        if (thongTin.courseId !== '' && thongTin.userEmail === emailHienTai) {
            ketQua.push(thongTin.courseId);
        }
    }
    return ketQua;
}

function kiemTraKhoaHocYeuThich(maKhoaHoc) {
    var danhSachYeuThich = layDanhSachMaYeuThich();
    for (var i = 0; i < danhSachYeuThich.length; i++) {
        if (danhSachYeuThich[i] === maKhoaHoc) {
            return true;
        }
    }
    return false;
}

function batTatKhoaHocYeuThich(maKhoaHoc) {
    var emailHienTai = layEmailYeuThichHopLe();
    if (emailHienTai === '') {
        return {
            success: false,
            daThem: false,
            yeuCauDangNhap: true,
            message: 'Vui lòng đăng nhập tài khoản để lưu khóa học yêu thích của riêng bạn.'
        };
    }
    var tatCa = layDanhSachAnToan(KHOA_LUU_YEU_THICH);
    var danhSachMoi = [];
    var daTimThay = false;

    for (var i = 0; i < tatCa.length; i++) {
        var thongTin = layThongTinMucTheoTaiKhoan(tatCa[i]);
        if (thongTin.courseId === maKhoaHoc && thongTin.userEmail === emailHienTai) {
            daTimThay = true;
        } else {
            danhSachMoi.push(tatCa[i]);
        }
    }

    var daThem = false;
    if (!daTimThay) {
        danhSachMoi.unshift({ courseId: maKhoaHoc, userEmail: emailHienTai, timestamp: Date.now(), dateISO: layChuoiNgayHienTaiAnToan() });
        daThem = true;
    }

    var daLuu = luuDanhSachAnToan(KHOA_LUU_YEU_THICH, danhSachMoi);
    return {
        success: daLuu,
        daThem: daThem,
        message: daLuu ? '' : 'Không thể lưu danh sách Yêu thích vào LocalStorage.'
    };
}

function layDanhSachKhoaHocYeuThich() {
    var danhSachMa = layDanhSachMaYeuThich();
    var ketQua = [];
    for (var i = 0; i < danhSachMa.length; i++) {
        var khoaHoc = timKhoaHocTheoMa(danhSachMa[i]);
        if (khoaHoc) {
            ketQua.push(khoaHoc);
        }
    }
    return ketQua;
}

function layDanhSachMaDaXem() {
    var tatCa = layDanhSachAnToan(KHOA_LUU_DA_XEM);
    var emailHienTai = layEmailNguoiDungDangNhap();
    var ketQua = [];
    for (var i = 0; i < tatCa.length; i++) {
        var thongTin = layThongTinMucTheoTaiKhoan(tatCa[i]);
        if (thongTin.courseId !== '' && thongTin.userEmail === emailHienTai) {
            ketQua.push(thongTin.courseId);
        }
    }
    return ketQua;
}

function themKhoaHocVuaXem(maKhoaHoc) {
    if (!maKhoaHoc) {
        return false;
    }
    var tatCa = layDanhSachAnToan(KHOA_LUU_DA_XEM);
    var emailHienTai = layEmailNguoiDungDangNhap();
    var danhSachKhac = [];
    var danhSachCuaToi = [{ courseId: maKhoaHoc, userEmail: emailHienTai }];

    for (var i = 0; i < tatCa.length; i++) {
        var thongTin = layThongTinMucTheoTaiKhoan(tatCa[i]);
        if (thongTin.userEmail === emailHienTai) {
            if (thongTin.courseId !== maKhoaHoc && danhSachCuaToi.length < 8) {
                danhSachCuaToi.push({ courseId: thongTin.courseId, userEmail: emailHienTai });
            }
        } else {
            danhSachKhac.push(tatCa[i]);
        }
    }

    return luuDanhSachAnToan(KHOA_LUU_DA_XEM, danhSachCuaToi.concat(danhSachKhac));
}

function layDanhSachKhoaHocVuaXem() {
    var danhSachMa = layDanhSachMaDaXem();
    var ketQua = [];
    for (var i = 0; i < danhSachMa.length; i++) {
        var khoaHoc = timKhoaHocTheoMa(danhSachMa[i]);
        if (khoaHoc) {
            ketQua.push(khoaHoc);
        }
    }
    return ketQua;
}

/* === 4. DON HANG, DANH GIA & LIEN HE === */

function layTatCaDonHang() {
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_DON_HANG, true);
    return kiemTra.duLieu;
}

function luuTatCaDonHang(mangDonHang) {
    return luuDanhSachAnToan(KHOA_LUU_DON_HANG, mangDonHang);
}

function layTatCaDanhGia() {
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_DANH_GIA, true);
    return kiemTra.duLieu;
}

function luuTatCaDanhGia(mangDanhGia) {
    return luuDanhSachAnToan(KHOA_LUU_DANH_GIA, mangDanhGia);
}

function layDanhGiaCuaKhoaHoc(maKhoaHoc) {
    var tatCaDanhGia = layTatCaDanhGia();
    var danhSach = [];
    for (var i = 0; i < tatCaDanhGia.length; i++) {
        if (tatCaDanhGia[i].courseId === maKhoaHoc) {
            danhSach.push(tatCaDanhGia[i]);
        }
    }
    return danhSach;
}

function tinhLaiDiemDanhGiaKhoaHoc(maKhoaHoc) {
    var danhGiaKhoaHoc = layDanhGiaCuaKhoaHoc(maKhoaHoc);
    var tongSoSao = 0;
    for (var i = 0; i < danhGiaKhoaHoc.length; i++) {
        tongSoSao = tongSoSao + Number(danhGiaKhoaHoc[i].stars || 0);
    }

    var diemTrungBinh = 0;
    if (danhGiaKhoaHoc.length > 0) {
        diemTrungBinh = Math.round((tongSoSao / danhGiaKhoaHoc.length) * 10) / 10;
    }

    var tatCaKhoaHoc = layTatCaKhoaHoc();
    for (var j = 0; j < tatCaKhoaHoc.length; j++) {
        if (tatCaKhoaHoc[j].id === maKhoaHoc) {
            tatCaKhoaHoc[j].rating = diemTrungBinh;
            tatCaKhoaHoc[j].ratingCount = danhGiaKhoaHoc.length;
            break;
        }
    }
    return luuTatCaKhoaHoc(tatCaKhoaHoc);
}

function themDanhGiaKhoaHoc(maKhoaHoc, soSaoNhap, noiDungBinhLuan, tenNguoiDanhGia, emailNguoiDanhGia) {
    var soSao = Number(soSaoNhap);
    if (isNaN(soSao) || soSao < 1 || soSao > 5) {
        return { success: false, message: 'Vui lòng chọn số sao từ 1 đến 5!' };
    }

    var nguoiDungHienTai = layNguoiDungHienTai();
    if (!nguoiDungHienTai || !nguoiDungHienTai.email) {
        return { success: false, message: 'Vui lòng đăng nhập tài khoản trước khi gửi đánh giá sao!' };
    }

    var emailDangNhap = String(nguoiDungHienTai.email).trim().toLowerCase();

    if (!kiemTraDaMuaKhoaHoc(maKhoaHoc, emailDangNhap)) {
        return { success: false, message: 'Chỉ học viên đã đăng ký mua khóa học này (đơn hợp lệ) mới có thể gửi đánh giá!' };
    }

    var kiemTraDanhGia = docDuLieuJSONCoTrangThai(KHOA_LUU_DANH_GIA, true);
    if (kiemTraDanhGia.tonTai && !kiemTraDanhGia.hopLe) {
        return { success: false, message: 'Dữ liệu đánh giá đang gặp lỗi định dạng, không thể ghi đè.' };
    }

    var tatCaDanhGia = kiemTraDanhGia.duLieu;
    for (var i = 0; i < tatCaDanhGia.length; i++) {
        var emailCu = tatCaDanhGia[i].userEmail ? String(tatCaDanhGia[i].userEmail).trim().toLowerCase() : '';
        if (tatCaDanhGia[i].courseId === maKhoaHoc && emailCu === emailDangNhap) {
            return { success: false, message: 'Bạn đã gửi đánh giá cho khóa học này rồi (mỗi tài khoản chỉ đánh giá 1 lần)!' };
        }
    }

    var thoiDiemHienTai = new Date();
    var chuoiNgay = typeof layChuoiNgayHomNay === 'function' ? layChuoiNgayHomNay() : '2026-11-19';

    var danhGiaMoi = {
        id: taoMaDuyNhat('REV_', tatCaDanhGia, 'id'),
        courseId: maKhoaHoc,
        stars: soSao,
        comment: noiDungBinhLuan,
        userName: tenNguoiDanhGia || nguoiDungHienTai.fullName || 'Học viên EduCourses',
        userEmail: nguoiDungHienTai.email,
        dateISO: chuoiNgay,
        createdAt: thoiDiemHienTai.toLocaleString('vi-VN')
    };

    var banSaoDanhGia = tatCaDanhGia.slice();
    banSaoDanhGia.unshift(danhGiaMoi);
    if (!luuTatCaDanhGia(banSaoDanhGia)) {
        return { success: false, message: 'Không thể lưu đánh giá vào LocalStorage (bộ nhớ đầy hoặc bị chặn).' };
    }

    tinhLaiDiemDanhGiaKhoaHoc(maKhoaHoc);

    if (typeof ghiNhatKyTuongTac === 'function') {
        ghiNhatKyTuongTac('REVIEW', maKhoaHoc, soSao);
    }

    return { success: true, message: 'Đánh giá khóa học (' + soSao + ' sao) thành công!' };
}

function layTatCaLienHe() {
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_LIEN_HE, true);
    return kiemTra.duLieu;
}

function luuTatCaLienHe(mangLienHe) {
    return luuDanhSachAnToan(KHOA_LUU_LIEN_HE, mangLienHe);
}

function luuLienHeMoi(hoTen, email, tieuDe, noiDung) {
    if (String(noiDung || '').trim().length < 20) {
        return { success: false, message: 'Nội dung tin nhắn phải có ít nhất 20 ký tự!' };
    }

    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_LIEN_HE, true);
    if (kiemTra.tonTai && !kiemTra.hopLe) {
        return { success: false, message: 'Dữ liệu liên hệ hiện không hợp lệ trong LocalStorage, chưa thể lưu mới.' };
    }

    var danhSachLienHe = kiemTra.duLieu.slice();
    var thoiDiemHienTai = new Date();
    var chuoiNgay = typeof layChuoiNgayHomNay === 'function' ? layChuoiNgayHomNay() : '2026-11-19';

    var banGhiMoi = {
        id: taoMaDuyNhat('LH_', danhSachLienHe, 'id'),
        fullName: hoTen,
        email: email,
        subject: tieuDe,
        message: noiDung,
        status: 'Đã tiếp nhận',
        dateISO: chuoiNgay,
        createdAt: thoiDiemHienTai.toLocaleString('vi-VN')
    };

    danhSachLienHe.unshift(banGhiMoi);
    if (!luuTatCaLienHe(danhSachLienHe)) {
        return { success: false, message: 'Không thể lưu nội dung liên hệ vào LocalStorage (bộ nhớ đầy hoặc bị chặn).' };
    }
    return {
        success: true,
        data: banGhiMoi,
        message: 'Đã lưu nội dung liên hệ cục bộ trên trình duyệt (chế độ mô phỏng frontend - mã ' + banGhiMoi.id + ', chưa gửi email/Zalo thật).'
    };
}

/* === 5. TAO THE KHOA HOC HIEN THI CHUNG === */

function taoHTMLTheKhoaHoc(khoaHoc, duongDanGoc, danhSachYeuThich) {
    if (!khoaHoc || !khoaHoc.id) {
        return '';
    }

    var duongDanChiTiet = taoDuongDanChiTietTheKhoaHoc(khoaHoc, duongDanGoc);
    var daYeuThich = kiemTraTrongDanhSachYeuThich(khoaHoc.id, danhSachYeuThich);
    var maKhoaHoc = maHoaHTML(khoaHoc.id);
    var maHTML = '<article class="card shadow-sm border-0 the-khoa-hoc">';
    maHTML += taoHTMLAnhTheKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich);
    maHTML += taoHTMLNoiDungTheKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich);
    maHTML += '</article>';
    return maHTML;
}

function taoDuongDanChiTietTheKhoaHoc(khoaHoc, duongDanGoc) {
    var tepDich = String(duongDanGoc || 'course-detail.html').trim();
    var tepThuong = tepDich.toLowerCase();
    if (tepDich === '' || tepThuong.indexOf('http:') === 0 || tepThuong.indexOf('https:') === 0 || tepThuong.indexOf('javascript:') === 0 || tepThuong.indexOf('data:') === 0 || tepDich.indexOf('//') === 0) {
        tepDich = 'course-detail.html';
    }
    var maKhoaHoc = encodeURIComponent(String(khoaHoc.id));
    return maHoaHTML(layDuongDanTrang(tepDich + '?id=' + maKhoaHoc));
}

function kiemTraTrongDanhSachYeuThich(maKhoaHoc, danhSachYeuThich) {
    if (!Array.isArray(danhSachYeuThich)) {
        return kiemTraKhoaHocYeuThich(maKhoaHoc);
    }

    for (var i = 0; i < danhSachYeuThich.length; i++) {
        var muc = danhSachYeuThich[i];
        var maTrongDanhSach = muc && typeof muc === 'object' ? (muc.courseId || muc.id) : muc;
        if (String(maTrongDanhSach || '') === String(maKhoaHoc)) {
            return true;
        }
    }
    return false;
}

function taoHTMLAnhTheKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) {
    var anhAnToan = maHoaHTML(kiemTraDuongDanAnToan(khoaHoc.image, ''));
    var tieuDe = maHoaHTML(khoaHoc.title || '');
    var maHTML = '<div class="position-relative">';
    maHTML += '<a href="' + duongDanChiTiet + '" class="lien-ket-dem-click-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '">';
    maHTML += '<img src="' + anhAnToan + '" class="card-img-top" alt="' + tieuDe + '"></a>';
    maHTML += '<button type="button" class="btn btn-light btn-sm position-absolute top-0 end-0 m-2 rounded-circle shadow-sm nut-yeu-thich-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '" title="Lưu yêu thích">';
    maHTML += '<i class="bi ' + (daYeuThich ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary') + '"></i></button>';
    maHTML += '</div>';
    return maHTML;
}

function taoHTMLNoiDungTheKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) {
    var diemDanhGia = maHoaHTML(dinhDangDiemDanhGia(khoaHoc));
    var danhMuc = maHoaHTML(khoaHoc.category || '');
    var capDo = maHoaHTML(khoaHoc.level || 'Cơ bản');
    var tenKhoaHoc = maHoaHTML(khoaHoc.title || '');
    var giangVien = maHoaHTML(khoaHoc.instructor || '');
    var luotXem = Number(khoaHoc.views || 0);
    var luotClick = Number(khoaHoc.clicks || 0);
    var maHTML = '<div class="than-the-khoa-hoc"><div class="thong-tin-phu-khoa-hoc">';
    maHTML += '<div class="d-flex flex-wrap gap-1"><small class="badge bg-primary-subtle text-primary fw-semibold">' + danhMuc + '</small><small class="badge bg-light text-secondary border fw-semibold">' + capDo + '</small></div>';
    maHTML += '<small class="text-warning fw-bold"><i class="bi bi-star-fill me-1"></i>' + diemDanhGia + '</small></div>';
    maHTML += '<h5 class="card-title fw-bold fs-6 mb-1"><a href="' + duongDanChiTiet + '" class="text-dark text-decoration-none lien-ket-dem-click-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '">' + tenKhoaHoc + '</a></h5>';
    maHTML += '<p class="card-text text-muted small mb-1">GV: ' + giangVien + '</p>';
    maHTML += '<div class="text-secondary small mb-1">' + maHoaHTML(khoaHoc.duration || '12 giờ học') + ' (' + Number(khoaHoc.lessonsCount || 20) + ' bài)</div>';
    maHTML += '<div class="thong-tin-phu-khoa-hoc text-muted small"><small>' + luotXem + ' lượt xem</small><small>' + luotClick + ' lượt click</small></div>';
    maHTML += '<div class="chan-the-khoa-hoc">' + taoHTMLGiaVaNutKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) + '</div></div>';
    return maHTML;
}

function taoHTMLGiaVaNutKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) {
    var giaGoc = Number(khoaHoc.originalPrice || 0);
    var giaBan = Number(khoaHoc.salePrice || 0);
    var phanTramGiam = giaGoc > giaBan && giaGoc > 0 ? Math.round((giaGoc - giaBan) * 100 / giaGoc) : 0;
    var giaHTML = giaBan === 0 ? '<strong class="text-success fs-5">Miễn phí</strong>' : '<strong class="text-danger fs-5">' + maHoaHTML(dinhDangTienVND(giaBan)) + '</strong>';
    if (giaGoc > giaBan && giaBan > 0) giaHTML += '<del class="text-muted small">' + maHoaHTML(dinhDangTienVND(giaGoc)) + '</del>';
    if (phanTramGiam > 0) giaHTML += '<small class="badge bg-danger-subtle text-danger fw-bold">-' + phanTramGiam + '%</small>';
    var maHTML = '<div class="nhom-gia-khoa-hoc">' + giaHTML + '</div><div class="nhom-nut-khoa-hoc">';
    maHTML += '<button type="button" class="btn btn-primary btn-sm nut-them-gio-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '"><i class="bi bi-cart-plus me-1"></i> Thêm vào giỏ</button>';
    maHTML += '<a href="' + duongDanChiTiet + '" class="btn btn-outline-secondary btn-sm lien-ket-dem-click-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '">Xem chi tiết</a></div>';
    return maHTML;
}

function taoMaHTMLTheKhoaHoc(khoaHoc, tienToLop, tuyChon) {
    if (!khoaHoc || !khoaHoc.id) {
        return '';
    }

    var nhomLop = tienToLop || 'trang-chu';
    if (nhomLop !== 'trang-chu' && nhomLop !== 'danh-sach' && nhomLop !== 'chi-tiet') {
        nhomLop = 'trang-chu';
    }
    var maHTML = taoHTMLTheKhoaHoc(khoaHoc, 'course-detail.html', layDanhSachMaYeuThich());
    maHTML = maHTML.split('lien-ket-dem-click-khoa-hoc').join('lien-ket-dem-click-khoa-hoc lien-ket-dem-click-' + nhomLop);
    maHTML = maHTML.split('nut-yeu-thich-khoa-hoc').join('nut-yeu-thich-khoa-hoc nut-yeu-thich-' + nhomLop);
    maHTML = maHTML.split('nut-them-gio-khoa-hoc').join('nut-them-gio-khoa-hoc nut-them-gio-' + nhomLop);
    if (tuyChon && tuyChon.hienNhanDaSoHuu && kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
        maHTML = maHTML.replace('</a><button', '</a><strong class="badge bg-success position-absolute top-0 start-0 m-2 shadow-sm">Đã sở hữu</strong><button');
    }
    return maHTML;
}

function kiemTraQuyenGuiDanhGia(maKhoaHoc) {
    var nguoiDung = layNguoiDungHienTai();
    if (!nguoiDung || !nguoiDung.email) {
        return { duocPhep: false, lyDo: 'Vui lòng đăng nhập và mua khóa học để gửi đánh giá sao.' };
    }

    var emailDangNhap = String(nguoiDung.email).trim().toLowerCase();
    if (!kiemTraDaMuaKhoaHoc(maKhoaHoc, emailDangNhap)) {
        return { duocPhep: false, lyDo: 'Chỉ học viên đã đăng ký mua khóa học này (đơn hợp lệ) mới có thể gửi đánh giá.' };
    }

    var tatCaDanhGia = layTatCaDanhGia();
    for (var i = 0; i < tatCaDanhGia.length; i++) {
        var emailCu = tatCaDanhGia[i].userEmail ? String(tatCaDanhGia[i].userEmail).trim().toLowerCase() : '';
        if (tatCaDanhGia[i].courseId === maKhoaHoc && emailCu === emailDangNhap) {
            return { duocPhep: false, lyDo: 'Bạn đã gửi đánh giá cho khóa học này rồi (mỗi tài khoản 1 lần).' };
        }
    }

    return { duocPhep: true, lyDo: 'Bạn đủ điều kiện đánh giá khóa học này.' };
}

function kiemTraKhoaHocDangMo(khoaHoc) {
    if (!khoaHoc) {
        return false;
    }
    var tt = khoaHoc.status ? String(khoaHoc.status).toLowerCase() : 'published';
    return tt === 'published' || tt === 'active';
}

function kiemTraKhoaHocCoDonHang(maKhoaHoc) {
    var danhSachDon = layTatCaDonHang();
    for (var i = 0; i < danhSachDon.length; i++) {
        var cacMon = (danhSachDon[i] && Array.isArray(danhSachDon[i].items)) ? danhSachDon[i].items : [];
        for (var j = 0; j < cacMon.length; j++) {
            if (cacMon[j] && cacMon[j].id === maKhoaHoc) {
                return true;
            }
        }
    }
    return false;
}

function taoSlugDanhMuc(tenDanhMuc) {
    var chuoi = String(tenDanhMuc || '').trim().toLowerCase();
    chuoi = chuoi.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a');
    chuoi = chuoi.replace(/[èéẹẻẽêềếệểễ]/g, 'e');
    chuoi = chuoi.replace(/[ìíịỉĩ]/g, 'i');
    chuoi = chuoi.replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o');
    chuoi = chuoi.replace(/[ùúụủũưừứựửữ]/g, 'u');
    chuoi = chuoi.replace(/[ỳýỵỷỹ]/g, 'y');
    chuoi = chuoi.replace(/đ/g, 'd');
    chuoi = chuoi.replace(/[^a-z0-9]+/g, '-');
    chuoi = chuoi.replace(/^-+|-+$/g, '');
    return chuoi || 'danh-muc';
}

/* === 6. DANH MUC, MA GIAM GIA & TIEN DO HOC === */

function khoiTaoDanhMucMacDinh() {
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_DANH_MUC, true);
    if (kiemTra.tonTai) {
        return kiemTra.hopLe;
    }
    var tatCaKH = typeof layTatCaKhoaHoc === 'function' ? layTatCaKhoaHoc() : [];
    var tenDaCo = [];
    var danhSachMoi = [];
    var ngayTao = new Date().toLocaleString('vi-VN');

    for (var i = 0; i < tatCaKH.length; i++) {
        var tenDM = tatCaKH[i] && tatCaKH[i].category ? String(tatCaKH[i].category).trim() : '';
        if (tenDM !== '' && tenDaCo.indexOf(tenDM) === -1) {
            tenDaCo.push(tenDM);
            danhSachMoi.push({
                id: 'CAT_' + String(danhSachMoi.length + 1),
                name: tenDM,
                slug: taoSlugDanhMuc(tenDM),
                description: 'Nhóm khóa học chuyên ngành ' + tenDM,
                status: 'active',
                createdAt: ngayTao,
                updatedAt: ngayTao
            });
        }
    }

    if (danhSachMoi.length === 0) {
        var macDinh = ['Frontend', 'JavaScript', 'Database', 'Công cụ', 'Phân tích hệ thống', 'Kỹ năng mềm'];
        for (var j = 0; j < macDinh.length; j++) {
            danhSachMoi.push({
                id: 'CAT_' + String(j + 1),
                name: macDinh[j],
                slug: taoSlugDanhMuc(macDinh[j]),
                description: 'Nhóm khóa học chuyên ngành ' + macDinh[j],
                status: 'active',
                createdAt: ngayTao,
                updatedAt: ngayTao
            });
        }
    }
    return luuDanhSachAnToan(KHOA_LUU_DANH_MUC, danhSachMoi);
}

function layTatCaDanhMuc() {
    khoiTaoDanhMucMacDinh();
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_DANH_MUC, true);
    return kiemTra.hopLe ? kiemTra.duLieu : [];
}

function luuTatCaDanhMuc(mangDanhMuc) {
    if (!Array.isArray(mangDanhMuc)) {
        return false;
    }
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_DANH_MUC, true);
    if (kiemTra.tonTai && !kiemTra.hopLe) {
        return false;
    }
    return luuDanhSachAnToan(KHOA_LUU_DANH_MUC, mangDanhMuc);
}

function layDanhMucDangMo() {
    var tatCa = layTatCaDanhMuc();
    var ketQua = [];
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i] && String(tatCa[i].status || 'active') !== 'hidden') {
            ketQua.push(tatCa[i]);
        }
    }
    return ketQua;
}

function khoiTaoMaGiamGiaMacDinh() {
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_MA_GIAM_GIA, true);
    if (kiemTra.tonTai) {
        return kiemTra.hopLe;
    }
    var ngayTao = new Date().toLocaleString('vi-VN');
    var macDinh = [
        {
            code: 'TVU2026',
            discountType: 'percent',
            discountValue: 10,
            minOrderValue: 0,
            usageLimit: 0,
            usedCount: 0,
            isActive: true,
            expiresAt: '',
            createdAt: ngayTao,
            updatedAt: ngayTao
        },
        {
            code: 'EDU50K',
            discountType: 'fixed',
            discountValue: 50000,
            minOrderValue: 0,
            usageLimit: 0,
            usedCount: 0,
            isActive: true,
            expiresAt: '',
            createdAt: ngayTao,
            updatedAt: ngayTao
        }
    ];
    return luuDanhSachAnToan(KHOA_LUU_MA_GIAM_GIA, macDinh);
}

function layTatCaMaGiamGia() {
    khoiTaoMaGiamGiaMacDinh();
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_MA_GIAM_GIA, true);
    return kiemTra.hopLe ? kiemTra.duLieu : [];
}

function luuTatCaMaGiamGia(mangMa) {
    if (!Array.isArray(mangMa)) {
        return false;
    }
    var kiemTra = docDuLieuJSONCoTrangThai(KHOA_LUU_MA_GIAM_GIA, true);
    if (kiemTra.tonTai && !kiemTra.hopLe) {
        return false;
    }
    return luuDanhSachAnToan(KHOA_LUU_MA_GIAM_GIA, mangMa);
}

function tinhGiamGiaVoucher(maVoucher, tongTamTinh) {
    var maChuan = String(maVoucher || '').trim().toUpperCase().replace(/\s+/g, '');
    var tamTinh = Number(tongTamTinh || 0);
    if (maChuan === '' || isNaN(tamTinh) || tamTinh <= 0) {
        return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Vui lòng nhập mã giảm giá.' };
    }

    var danhSachMa = layTatCaMaGiamGia();
    var maKhop = null;
    for (var i = 0; i < danhSachMa.length; i++) {
        if (danhSachMa[i] && String(danhSachMa[i].code || '').trim().toUpperCase() === maChuan) {
            maKhop = danhSachMa[i];
            break;
        }
    }

    if (!maKhop) {
        return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Mã giảm giá không tồn tại.' };
    }
    if (!maKhop.isActive) {
        return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Mã giảm giá đang tạm ngưng hoạt động.' };
    }
    if (maKhop.expiresAt && String(maKhop.expiresAt).trim() !== '') {
        var homNay = typeof layChuoiNgayHomNay === 'function' ? layChuoiNgayHomNay() : new Date().toISOString().slice(0, 10);
        if (homNay > String(maKhop.expiresAt).trim()) {
            return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Mã giảm giá đã hết hạn sử dụng.' };
        }
    }
    var gioiHan = Number(maKhop.usageLimit || 0);
    var daDung = Number(maKhop.usedCount || 0);
    if (gioiHan > 0 && daDung >= gioiHan) {
        return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Mã giảm giá đã hết lượt sử dụng.' };
    }
    var donToiThieu = Number(maKhop.minOrderValue || 0);
    if (donToiThieu > 0 && tamTinh < donToiThieu) {
        var chuoiToiThieu = typeof dinhDangTienVND === 'function' ? dinhDangTienVND(donToiThieu) : (donToiThieu + 'đ');
        return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Đơn hàng cần tối thiểu ' + chuoiToiThieu + ' để dùng mã này.' };
    }

    var soTienGiam = 0;
    var giaTri = Number(maKhop.discountValue || 0);
    if (maKhop.discountType === 'percent') {
        if (giaTri < 1 || giaTri > 100) {
            return { hopLe: false, ma: '', soTienGiam: 0, thongBao: 'Cấu hình phần trăm giảm không hợp lệ.' };
        }
        soTienGiam = Math.round(tamTinh * (giaTri / 100));
    } else {
        soTienGiam = giaTri > tamTinh ? tamTinh : giaTri;
    }
    if (soTienGiam < 0) soTienGiam = 0;
    if (soTienGiam > tamTinh) soTienGiam = tamTinh;

    var moTaGiam = maKhop.discountType === 'percent'
        ? (giaTri + '%')
        : (typeof dinhDangTienVND === 'function' ? dinhDangTienVND(giaTri) : (giaTri + 'đ'));

    return {
        hopLe: true,
        ma: maKhop.code,
        soTienGiam: soTienGiam,
        thongBao: 'Áp dụng mã ' + maKhop.code + ' giảm ' + moTaGiam + ' thành công!'
    };
}

function tangLuotDungMaGiamGia(maVoucher) {
    var maChuan = String(maVoucher || '').trim().toUpperCase();
    if (maChuan === '') {
        return true;
    }
    var danhSach = layTatCaMaGiamGia().slice();
    var daCapNhat = false;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i] && String(danhSach[i].code || '').trim().toUpperCase() === maChuan) {
            danhSach[i].usedCount = Number(danhSach[i].usedCount || 0) + 1;
            danhSach[i].updatedAt = new Date().toLocaleString('vi-VN');
            daCapNhat = true;
            break;
        }
    }
    if (!daCapNhat) {
        return true;
    }
    return luuTatCaMaGiamGia(danhSach);
}

function layTienDoHocTap(maKhoaHoc) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return 0;
    }
    var tatCaTienDo = layDanhSachAnToan(KHOA_LUU_TIEN_DO_HOC);
    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            return Number(muc.percent || 0);
        }
    }
    return 0;
}

function capNhatTienDoHocTap(maKhoaHoc, phanTramMoi) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return { success: false, percent: 0, message: 'Bạn chưa sở hữu khóa học này nên không thể cập nhật tiến độ.' };
    }
    var mucPhanTram = Number(phanTramMoi || 0);
    if (isNaN(mucPhanTram) || mucPhanTram < 0) mucPhanTram = 0;
    if (mucPhanTram > 100) mucPhanTram = 100;

    var tatCaTienDo = layDanhSachAnToan(KHOA_LUU_TIEN_DO_HOC).slice();
    var daTimThay = false;
    var ketQuaCuoi = mucPhanTram;

    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            var hienTai = Number(muc.percent || 0);
            ketQuaCuoi = mucPhanTram > hienTai ? mucPhanTram : hienTai;
            tatCaTienDo[i] = {
                courseId: maKhoaHoc,
                userEmail: emailHienTai,
                percent: ketQuaCuoi,
                updatedAt: new Date().toLocaleString('vi-VN')
            };
            daTimThay = true;
            break;
        }
    }

    if (!daTimThay) {
        tatCaTienDo.push({
            courseId: maKhoaHoc,
            userEmail: emailHienTai,
            percent: ketQuaCuoi,
            updatedAt: new Date().toLocaleString('vi-VN')
        });
    }

    var daLuu = luuDanhSachAnToan(KHOA_LUU_TIEN_DO_HOC, tatCaTienDo);
    return {
        success: daLuu,
        percent: daLuu ? ketQuaCuoi : 0,
        message: daLuu ? 'Đã cập nhật tiến độ học tập.' : 'Không thể lưu tiến độ học tập vào LocalStorage.'
    };
}

var KHOA_LUU_CHUNG_NHAN = 'EDU_CERTIFICATES';

function layTatCaChungNhan() {
    return layDanhSachAnToan(KHOA_LUU_CHUNG_NHAN);
}

function layHoacCapChungNhanKhoaHoc(maKhoaHoc) {
    var nguoiDung = layNguoiDungHienTai();
    if (!nguoiDung || !nguoiDung.email) {
        return { hopLe: false, thongBao: 'Vui lòng đăng nhập để xem chứng nhận khóa học.' };
    }
    var emailChuan = String(nguoiDung.email).trim().toLowerCase();
    if (!kiemTraDaMuaKhoaHoc(maKhoaHoc, emailChuan)) {
        return { hopLe: false, thongBao: 'Từ chối cấp chứng nhận: Tài khoản hiện tại chưa sở hữu khóa học này.' };
    }
    if (layTienDoHocTap(maKhoaHoc) < 100) {
        return { hopLe: false, thongBao: 'Bạn cần hoàn thành 100% tiến độ khóa học trước khi xem chứng nhận.' };
    }

    var danhSach = layTatCaChungNhan();
    for (var i = 0; i < danhSach.length; i++) {
        var cn = danhSach[i];
        if (cn && cn.courseId === maKhoaHoc && cn.userEmail && String(cn.userEmail).toLowerCase() === emailChuan) {
            return { hopLe: true, chungNhan: cn, moiCap: false };
        }
    }

    var namHienTai = String(new Date().getFullYear());
    var banGhiMoi = {
        id: taoMaDuyNhat('CERT', danhSach, 'id'),
        userEmail: emailChuan,
        userName: nguoiDung.fullName || 'Học viên EduCourses',
        courseId: maKhoaHoc,
        certCode: 'CERT-EDU-' + maKhoaHoc + '-' + namHienTai + '-' + String(danhSach.length + 1),
        issuedAt: new Date().toLocaleDateString('vi-VN'),
        issuedAtISO: new Date().toISOString()
    };

    danhSach.push(banGhiMoi);
    if (!luuDanhSachAnToan(KHOA_LUU_CHUNG_NHAN, danhSach)) {
        return { hopLe: false, thongBao: 'Không thể lưu bản ghi chứng nhận vào LocalStorage.' };
    }
    return { hopLe: true, chungNhan: banGhiMoi, moiCap: true };
}

/**
 * =========================================================================
 * 20. DONG CO GHI NHAN HANH VI DUNG CHUNG & XEP HANG (QUAN TAM 30 NGAY + NOI BAT 100D)
 * =========================================================================
 */
var KHOA_MA_KHACH_CUC_BO = 'EDU_GUEST_ID';
var KHOA_NHAT_KY_LUOT_XEM = 'EDU_VIEW_LOGS';
var KHOA_NHAT_KY_THEM_GIO = 'EDU_CART_LOGS';
var KHOA_DUONG_DAN_QUAY_LAI = 'EDU_RETURN_URL';
var SO_MS_MOT_NGAY = 86400000;

function layChuoiNgayHienTaiAnToan() {
    var d = new Date();
    var nam = d.getFullYear();
    var thang = String(d.getMonth() + 1);
    if (thang.length < 2) thang = '0' + thang;
    var ngay = String(d.getDate());
    if (ngay.length < 2) ngay = '0' + ngay;
    return nam + '-' + thang + '-' + ngay;
}

function luuDuongDanQuayLai(duongDan) {
    if (!duongDan) return false;
    var lienKet = document.createElement('a');
    lienKet.href = String(duongDan);
    if (lienKet.protocol !== window.location.protocol || lienKet.host !== window.location.host) {
        return false;
    }
    return luuDuLieuJSON(KHOA_DUONG_DAN_QUAY_LAI, { url: lienKet.pathname + lienKet.search + lienKet.hash });
}

function layVaXoaDuongDanQuayLai() {
    var duLieu = docDuLieuJSON(KHOA_DUONG_DAN_QUAY_LAI, null);
    xoaDuLieuKho(KHOA_DUONG_DAN_QUAY_LAI);
    if (duLieu && duLieu.url) {
        var duongDan = String(duLieu.url).trim();
        if (/^(http:\/\/|https:\/\/|\/\/|javascript:)/i.test(duongDan)) {
            return layDuongDanTrang('index.html');
        }
        if (duongDan.indexOf('\\') > -1 || /[\u0000-\u001f]/.test(duongDan)) {
            return layDuongDanTrang('index.html');
        }
        var lienKet = document.createElement('a');
        lienKet.href = duongDan;
        if (lienKet.protocol === window.location.protocol && lienKet.host === window.location.host) {
            return lienKet.pathname + lienKet.search + lienKet.hash;
        }
    }
    return layDuongDanTrang('index.html');
}

function layHoacTaoMaNguoiXem() {
    var email = layEmailNguoiDungDangNhap();
    if (email && email !== '' && email !== '__admin__') {
        return 'U:' + email;
    }
    var khach = docDuLieuJSON(KHOA_MA_KHACH_CUC_BO, null);
    if (khach && khach.guestId) {
        return String(khach.guestId);
    }
    var maMoi = 'G:' + String(Date.now()) + '_' + taoMaCaptcha(6);
    luuDuLieuJSON(KHOA_MA_KHACH_CUC_BO, { guestId: maMoi });
    return maMoi;
}

function donBanGhiQua180Ngay(danhSach) {
    if (!Array.isArray(danhSach)) return [];
    var mocGioiHan = Date.now() - (180 * SO_MS_MOT_NGAY);
    var ketQua = [];
    for (var i = 0; i < danhSach.length; i++) {
        var muc = danhSach[i];
        if (!muc || !muc.courseId) continue;
        var ts = Number(muc.timestamp || 0);
        if (!ts && muc.dateISO) {
            ts = Date.parse(muc.dateISO + 'T00:00:00');
        }
        if (!ts || ts >= mocGioiHan) {
            ketQua.push(muc);
        }
    }
    return ketQua;
}

function ghiNhanLuotXemKhoaHoc(maKhoaHoc) {
    if (!maKhoaHoc) return false;
    var viewerId = layHoacTaoMaNguoiXem();
    var homNay = layChuoiNgayHienTaiAnToan();
    var danhSach = donBanGhiQua180Ngay(layDanhSachAnToan(KHOA_NHAT_KY_LUOT_XEM));

    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].courseId === maKhoaHoc &&
            danhSach[i].viewerId === viewerId &&
            danhSach[i].dateISO === homNay) {
            return false;
        }
    }

    danhSach.push({
        courseId: String(maKhoaHoc),
        viewerId: viewerId,
        dateISO: homNay,
        timestamp: Date.now()
    });
    luuDanhSachAnToan(KHOA_NHAT_KY_LUOT_XEM, danhSach);
    return true;
}

function ghiNhanLuotThemGio(maKhoaHoc) {
    if (!maKhoaHoc) return false;
    var viewerId = layHoacTaoMaNguoiXem();
    var homNay = layChuoiNgayHienTaiAnToan();
    var danhSach = donBanGhiQua180Ngay(layDanhSachAnToan(KHOA_NHAT_KY_THEM_GIO));
    danhSach.push({
        courseId: String(maKhoaHoc),
        viewerId: viewerId,
        dateISO: homNay,
        timestamp: Date.now()
    });
    return luuDanhSachAnToan(KHOA_NHAT_KY_THEM_GIO, danhSach);
}

function locIconBootstrapAnToan(lopIcon) {
    if (!lopIcon || typeof lopIcon !== 'string') {
        return 'bi-grid-fill';
    }
    var sach = lopIcon.trim();
    if (/^bi-[a-z0-9-]+$/.test(sach)) {
        return sach;
    }
    return 'bi-grid-fill';
}

function layIconMacDinhChuyenNganh(tenDanhMuc) {
    var bangIcon = {
        'frontend': 'bi-window-sidebar',
        'javascript': 'bi-filetype-js',
        'database': 'bi-database-check',
        'cong cu': 'bi-git',
        'phan tich he thong': 'bi-diagram-3-fill',
        'ky nang mem': 'bi-people-fill'
    };
    var khoa = boDauTiengViet(tenDanhMuc || '');
    return bangIcon[khoa] || 'bi-grid-fill';
}

function taoBanDoDonHangHopLeTheoKhoa(dsDonHang) {
    var demMua = {};
    var i, m, don, cacMon, maKH, sl;
    for (i = 0; i < (dsDonHang || []).length; i++) {
        don = dsDonHang[i];
        if (!kiemTraTrangThaiDonHopLe(don)) continue;
        cacMon = don.items || [];
        for (m = 0; m < cacMon.length; m++) {
            maKH = (cacMon[m] && typeof cacMon[m] === 'object') ? cacMon[m].id : cacMon[m];
            sl = (cacMon[m] && typeof cacMon[m] === 'object') ? Number(cacMon[m].quantity || 1) : 1;
            if (maKH) {
                demMua[maKH] = (demMua[maKH] || 0) + (isNaN(sl) || sl < 1 ? 1 : sl);
            }
        }
    }
    return demMua;
}

function taoBanDoDanhGiaTheoKhoa(dsDanhGia) {
    var gom = {};
    var i, rv, ma;
    for (i = 0; i < (dsDanhGia || []).length; i++) {
        rv = dsDanhGia[i];
        if (!rv || !rv.courseId) continue;
        ma = String(rv.courseId);
        if (!gom[ma]) gom[ma] = { tongSao: 0, soLuot: 0 };
        gom[ma].tongSao += Number(rv.stars || 0);
        gom[ma].soLuot += 1;
    }
    return gom;
}

function tinhChiSoChuyenNganh(danhMuc, dsKhoaHoc, demMuaMap, danhGiaMap) {
    var tenChuan = String((danhMuc && danhMuc.name) || '').trim();
    var tenThuong = tenChuan.toLowerCase();
    var maDM = (danhMuc && danhMuc.id) ? String(danhMuc.id) : '';
    var totalCourses = 0;
    var totalStudents = 0;
    var tongSao = 0;
    var soKhoaCoSao = 0;
    var i, kh, khop, muaDon, muaNen, dg, sao;

    for (i = 0; i < (dsKhoaHoc || []).length; i++) {
        kh = dsKhoaHoc[i];
        if (!kh || kh.status === 'inactive' || !kiemTraKhoaHocDangMo(kh)) continue;
        khop = (maDM !== '' && kh.categoryId && String(kh.categoryId) === maDM) ||
            (String(kh.category || '').trim().toLowerCase() === tenThuong);
        if (!khop) continue;
        totalCourses += 1;
        muaDon = Number(demMuaMap[kh.id] || 0);
        muaNen = Number(kh.purchases || kh.students || 0);
        totalStudents += (muaDon > muaNen ? muaDon : muaNen);
        dg = danhGiaMap[kh.id];
        sao = (dg && dg.soLuot > 0) ? (dg.tongSao / dg.soLuot) : Number(kh.rating || 0);
        if (sao > 0) {
            tongSao += sao;
            soKhoaCoSao += 1;
        }
    }

    return {
        id: maDM || taoSlugDanhMuc(tenChuan),
        name: tenChuan,
        slug: (danhMuc && danhMuc.slug) ? String(danhMuc.slug) : tenChuan,
        icon: locIconBootstrapAnToan((danhMuc && danhMuc.icon) ? danhMuc.icon : layIconMacDinhChuyenNganh(tenChuan)),
        isActive: (danhMuc && danhMuc.isActive !== false && danhMuc.status !== 'hidden'),
        isPinned: Boolean(danhMuc && danhMuc.isPinned === true),
        totalCourses: totalCourses,
        totalStudents: totalStudents,
        avgRating: soKhoaCoSao > 0 ? Number((tongSao / soKhoaCoSao).toFixed(2)) : 0
    };
}

function layDanhSachChuyenNganhTrangChu() {
    var dsKhoaHoc = typeof layTatCaKhoaHoc === 'function' ? layTatCaKhoaHoc() : docDuLieuJSON(KHOA_LUU_KHOA_HOC, []);
    var dsDanhMucGoc = docDuLieuJSON(KHOA_LUU_DANH_MUC, []);
    var i, kh, ten, daCo;

    if (!dsDanhMucGoc || dsDanhMucGoc.length === 0) {
        dsDanhMucGoc = [];
        daCo = {};
        for (i = 0; i < dsKhoaHoc.length; i++) {
            kh = dsKhoaHoc[i];
            if (!kh || !kh.category) continue;
            ten = String(kh.category).trim();
            if (ten && !daCo[ten.toLowerCase()]) {
                daCo[ten.toLowerCase()] = true;
                dsDanhMucGoc.push({ id: taoSlugDanhMuc(ten), name: ten, slug: ten, isActive: true, isPinned: false });
            }
        }
    }

    var demMuaMap = taoBanDoDonHangHopLeTheoKhoa(layTatCaDonHang());
    var danhGiaMap = taoBanDoDanhGiaTheoKhoa(layTatCaDanhGia());
    var hopLe = [];
    for (i = 0; i < dsDanhMucGoc.length; i++) {
        var chiSo = tinhChiSoChuyenNganh(dsDanhMucGoc[i], dsKhoaHoc, demMuaMap, danhGiaMap);
        if (chiSo.isActive && chiSo.totalCourses >= 1 && chiSo.name !== '' && chiSo.icon !== '') {
            hopLe.push(chiSo);
        }
    }

    hopLe.sort(function(a, b) {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        if (b.totalStudents !== a.totalStudents) return b.totalStudents - a.totalStudents;
        if (b.totalCourses !== a.totalCourses) return b.totalCourses - a.totalCourses;
        return b.avgRating - a.avgRating;
    });
    return hopLe.slice(0, 7);
}

function taoBanDoTuongTac30Ngay() {
    var moc30 = Date.now() - (30 * SO_MS_MOT_NGAY);
    var xem = {};
    var thich = {};
    var gio = {};
    var i, muc, ts, idKH;

    var dsXem = docDuLieuJSON(KHOA_NHAT_KY_LUOT_XEM, []);
    for (i = 0; i < dsXem.length; i++) {
        muc = dsXem[i];
        if (!muc || !muc.courseId) continue;
        ts = Number(muc.timestamp || 0) || (muc.dateISO ? Date.parse(muc.dateISO + 'T00:00:00') : 0);
        if (ts >= moc30) xem[muc.courseId] = (xem[muc.courseId] || 0) + 1;
    }

    var dsGio = docDuLieuJSON(KHOA_NHAT_KY_THEM_GIO, []);
    for (i = 0; i < dsGio.length; i++) {
        muc = dsGio[i];
        if (!muc || !muc.courseId) continue;
        ts = Number(muc.timestamp || 0) || (muc.dateISO ? Date.parse(muc.dateISO + 'T00:00:00') : 0);
        if (ts >= moc30) gio[muc.courseId] = (gio[muc.courseId] || 0) + 1;
    }

    var dsThich = docDuLieuJSON(KHOA_LUU_YEU_THICH, []).concat(docDuLieuJSON('EDU_WISHLIST', []));
    for (i = 0; i < dsThich.length; i++) {
        muc = dsThich[i];
        idKH = (muc && typeof muc === 'object') ? (muc.courseId || muc.id) : muc;
        if (!idKH) continue;
        ts = (muc && typeof muc === 'object') ? (Number(muc.timestamp || 0) || (muc.dateISO ? Date.parse(muc.dateISO + 'T00:00:00') : 0)) : Date.now();
        if (ts >= moc30) thich[idKH] = (thich[idKH] || 0) + 1;
    }

    return { xem: xem, thich: thich, gio: gio };
}

function tinhChiSoMotKhoaHoc(kh, thuTu, demMuaMap, danhGiaMap, tt30) {
    var muaDon = Number(demMuaMap[kh.id] || 0);
    var muaNen = Number(kh.purchases || kh.students || 0);
    var luotMuaThat = muaDon > muaNen ? muaDon : muaNen;
    var dg = danhGiaMap[kh.id];
    var soDanhGiaThat = (dg && dg.soLuot > 0) ? dg.soLuot : Number(kh.reviewCount || 0);
    var diemSaoThat = (dg && dg.soLuot > 0) ? Number((dg.tongSao / dg.soLuot).toFixed(2)) : Number(kh.rating || 0);
    var xem30 = Number(tt30.xem[kh.id] || 0);
    var thich30 = Number(tt30.thich[kh.id] || 0);
    var gio30 = Number(tt30.gio[kh.id] || 0);
    var diemXuHuong = (xem30 * 1) + (thich30 * 3) + (gio30 * 5);
    var goc = Number(kh.originalPrice || 0);
    var ban = Number(kh.salePrice || 0);
    var phanTramGiam = (ban > 0 && goc > ban) ? Math.round(((goc - ban) / goc) * 100) : 0;
    var ngayTaoStr = kh.publishedAt || kh.createdAt || '';
    var tsTao = ngayTaoStr ? Date.parse(ngayTaoStr) : 0;
    if (isNaN(tsTao)) tsTao = 0;

    return {
        khoaHoc: kh,
        thuTu: thuTu,
        luotMuaThat: luotMuaThat,
        diemSaoThat: diemSaoThat,
        soDanhGiaThat: soDanhGiaThat,
        diemXuHuong: diemXuHuong,
        tongTuongTacNen: Number(kh.views || 0) + Number(kh.clicks || 0) + (luotMuaThat * 2),
        phanTramGiam: phanTramGiam,
        tsTao: tsTao
    };
}

function locNhomNoiBatTrangChu(dsChiSo) {
    var uuTien1 = [];
    var uuTien2 = [];
    var duPhong1 = [];
    var duPhong2 = [];
    var i, item;

    for (i = 0; i < dsChiSo.length; i++) {
        item = dsChiSo[i];
        if (item.khoaHoc.isFeatured === true) {
            uuTien1.push(item);
        } else if (item.diemSaoThat >= 4.5 && item.soDanhGiaThat >= 5) {
            uuTien2.push(item);
        } else if (item.diemSaoThat >= 4.0 && item.soDanhGiaThat >= 1) {
            duPhong1.push(item);
        } else {
            duPhong2.push(item);
        }
    }

    var hamSap = function(a, b) {
        if (b.luotMuaThat !== a.luotMuaThat) return b.luotMuaThat - a.luotMuaThat;
        if (b.diemSaoThat !== a.diemSaoThat) return b.diemSaoThat - a.diemSaoThat;
        return b.tongTuongTacNen - a.tongTuongTacNen;
    };
    uuTien1.sort(hamSap);
    uuTien2.sort(hamSap);
    duPhong1.sort(hamSap);
    duPhong2.sort(hamSap);
    return uuTien1.concat(uuTien2).concat(duPhong1).concat(duPhong2);
}

function locNhomQuanTamTrangChu(dsChiSo) {
    var coXuHuong = [];
    var duPhong = [];
    var i, item;
    for (i = 0; i < dsChiSo.length; i++) {
        item = dsChiSo[i];
        if (item.diemXuHuong >= 1) coXuHuong.push(item);
        else duPhong.push(item);
    }
    coXuHuong.sort(function(a, b) {
        if (b.diemXuHuong !== a.diemXuHuong) return b.diemXuHuong - a.diemXuHuong;
        return b.tongTuongTacNen - a.tongTuongTacNen;
    });
    duPhong.sort(function(a, b) {
        if (b.tongTuongTacNen !== a.tongTuongTacNen) return b.tongTuongTacNen - a.tongTuongTacNen;
        return b.diemSaoThat - a.diemSaoThat;
    });
    return coXuHuong.concat(duPhong);
}

function locNhomKhuyenMaiTrangChu(dsChiSo) {
    var bayGio = Date.now();
    var hopLe = [];
    var i, item, kh, han;
    for (i = 0; i < dsChiSo.length; i++) {
        item = dsChiSo[i];
        kh = item.khoaHoc;
        if (item.phanTramGiam < 10) continue;
        if (kh.saleEndDate) {
            han = Date.parse(kh.saleEndDate);
            if (!isNaN(han) && han < bayGio) continue;
        }
        hopLe.push(item);
    }
    hopLe.sort(function(a, b) {
        if (b.phanTramGiam !== a.phanTramGiam) return b.phanTramGiam - a.phanTramGiam;
        return b.luotMuaThat - a.luotMuaThat;
    });
    return hopLe;
}

function locNhomMoiRaMatTrangChu(dsChiSo) {
    var moc60 = Date.now() - (60 * SO_MS_MOT_NGAY);
    var moi60 = [];
    var conLai = [];
    var i, item;
    for (i = 0; i < dsChiSo.length; i++) {
        item = dsChiSo[i];
        if (String(item.khoaHoc.status || '').toLowerCase() === 'draft') continue;
        if (item.tsTao >= moc60 || item.khoaHoc.isNew === true) moi60.push(item);
        else conLai.push(item);
    }
    var hamSapMoi = function(a, b) {
        if (b.tsTao !== a.tsTao) return b.tsTao - a.tsTao;
        return b.thuTu - a.thuTu;
    };
    moi60.sort(hamSapMoi);
    conLai.sort(hamSapMoi);
    return moi60.concat(conLai);
}

function locKhongTrungLapCoBu(danhSachNguon, idDaDungMap, soLuong) {
    var ketQua = [];
    var daChonTrongMuc = {};
    var i, kh;

    for (i = 0; i < danhSachNguon.length && ketQua.length < soLuong; i++) {
        kh = danhSachNguon[i].khoaHoc;
        if (!kh || idDaDungMap[kh.id] || daChonTrongMuc[kh.id]) continue;
        daChonTrongMuc[kh.id] = true;
        idDaDungMap[kh.id] = true;
        ketQua.push(kh);
    }

    for (i = 0; i < danhSachNguon.length && ketQua.length < soLuong; i++) {
        kh = danhSachNguon[i].khoaHoc;
        if (!kh || daChonTrongMuc[kh.id]) continue;
        daChonTrongMuc[kh.id] = true;
        ketQua.push(kh);
    }
    return ketQua;
}

function layDuLieuBonMucTrangChu() {
    var tatCa = typeof layTatCaKhoaHoc === 'function' ? layTatCaKhoaHoc() : docDuLieuJSON(KHOA_LUU_KHOA_HOC, []);
    var demMuaMap = taoBanDoDonHangHopLeTheoKhoa(layTatCaDonHang());
    var danhGiaMap = taoBanDoDanhGiaTheoKhoa(layTatCaDanhGia());
    var tt30 = taoBanDoTuongTac30Ngay();
    var dsChiSo = [];
    var i;

    for (i = 0; i < tatCa.length; i++) {
        if (!tatCa[i] || tatCa[i].status === 'inactive' || !kiemTraKhoaHocDangMo(tatCa[i])) continue;
        dsChiSo.push(tinhChiSoMotKhoaHoc(tatCa[i], i, demMuaMap, danhGiaMap, tt30));
    }

    var idDaDung = {};
    var featured = locKhongTrungLapCoBu(locNhomNoiBatTrangChu(dsChiSo), idDaDung, 4);
    var trending = locKhongTrungLapCoBu(locNhomQuanTamTrangChu(dsChiSo), idDaDung, 4);
    var promo = locKhongTrungLapCoBu(locNhomKhuyenMaiTrangChu(dsChiSo), idDaDung, 4);
    var newReleases = locKhongTrungLapCoBu(locNhomMoiRaMatTrangChu(dsChiSo), idDaDung, 4);

    return {
        featured: featured,
        trending: trending,
        promo: promo,
        newReleases: newReleases
    };
}


// Chuẩn hóa tên phương thức thanh toán và trạng thái đơn hàng khi hiển thị (loại bỏ nhãn dư thừa ở dữ liệu cũ)
function chuanHoaPhuongThucThanhToan(phuongThuc) {
    return String(phuongThuc || 'Quét mã QR')
        .replace(/\s*minh họa\s*\(Mô phỏng\)/gi, '')
        .replace(/\s*\([^)]*mô phỏng[^)]*\)/gi, '')
        .trim();
}

function chuanHoaTrangThaiDonHang(trangThai) {
    return String(trangThai || 'Không xác định')
        .replace(/Thanh toán mô phỏng thành công/gi, 'Đã thanh toán')
        .replace(/\s*\([^)]*mô phỏng[^)]*\)/gi, '')
        .trim();
}


// Tách mã video YouTube từ link watch, embed, shorts hoặc youtu.be
function layMaVideoYouTube(url) {
    if (!url || typeof url !== 'string') {
        return '';
    }
    var khop = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return khop ? khop[1] : '';
}

// Tạo HTML trình phát video dùng chung (YouTube iframe hoặc MP4) và nút mở thẳng YouTube khi cần
function taoTrinhPhatVideoHTML(urlVideo, tieuDe) {
    var maYT = layMaVideoYouTube(urlVideo);
    var tieuDeAnToan = maHoaHTML(tieuDe || 'Video bài học');
    if (maYT) {
        var linkYouTube = 'https://www.youtube.com/watch?v=' + encodeURIComponent(maYT);
        var htmlPhat = (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:')
            ? '<div class="d-flex flex-column align-items-center justify-content-center text-white p-4 text-center h-100">' +
                '<i class="bi bi-youtube text-danger fs-1 mb-2"></i>' +
                '<div class="fw-bold mb-1">Video học thử miễn phí</div>' +
                '<div class="small text-light opacity-75 mb-3">Trình phát trực tiếp tạm khóa. Mời bạn bấm vào nút bên dưới để xem bài giảng trên YouTube.</div>' +
                '<a href="' + maHoaHTML(linkYouTube) + '" target="_blank" rel="noopener noreferrer" class="btn btn-danger btn-sm fw-semibold"><i class="bi bi-play-fill me-1"></i>Xem video trên YouTube</a>' +
                '</div>'
            : '<iframe class="w-100 h-100 border-0" src="https://www.youtube.com/embed/' + maHoaHTML(maYT) + '?rel=0" title="' + tieuDeAnToan + '" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
        return {
            maYouTube: maYT,
            linkYouTube: linkYouTube,
            htmlTrinhPhat: htmlPhat
        };
    }
    var urlAnToan = kiemTraDuongDanAnToan(urlVideo, '');
    if (urlAnToan) {
        return {
            maYouTube: '',
            linkYouTube: '',
            htmlTrinhPhat: '<video controls class="w-100 h-100"><source src="' + maHoaHTML(urlAnToan) + '" type="video/mp4">Trình duyệt của bạn không hỗ trợ phát video HTML5.</video>'
        };
    }
    return {
        maYouTube: '',
        linkYouTube: '',
        htmlTrinhPhat: '<div class="d-flex align-items-center justify-content-center text-white p-4 text-center h-100">Video bài giảng đang được cập nhật cho khóa học này.</div>'
    };
}
