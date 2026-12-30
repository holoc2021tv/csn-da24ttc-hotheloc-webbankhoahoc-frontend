/*
  TỆP: src/js/storage.js
  VAI TRÒ: Tầng lưu trữ trung tâm (Core Storage Layer) & Tiện ích dùng chung toàn hệ thống.
  CHỨC NĂNG CHÍNH:
    - Quản lý phiên đăng nhập tách biệt 2 kênh bằng localStorage (Học viên: user, Quản trị: admin).
    - Tự động gộp giỏ hàng tạm (gioHang_khach) vào tài khoản (gioHang_<email>) khi học viên đăng nhập.
    - Tách dữ liệu cá nhân theo email người dùng trong localStorage (Giỏ hàng, Yêu thích, Tiến độ học).
    - Bảo mật hiển thị chống XSS (maHoaHTML, kiemTraDuongDanAnToan) và quản lý chứng nhận hoàn thành.
    - Ghi nhận hành vi thực tế (lượt xem, thêm giỏ, đánh giá) phục vụ xếp hạng tự động.
*/

var KHOA_LUU_GIO_HANG = 'gioHang';
var KHOA_LUU_DON_HANG = 'donHang';
var KHOA_LUU_YEU_THICH = 'yeuThich';
var KHOA_LUU_DA_XEM = 'daXem';
var KHOA_LUU_DANH_GIA = 'danhGia';
var KHOA_LUU_LIEN_HE = 'lienHe';
var KHOA_LUU_TIEN_DO_HOC = 'tienDo';
var KHOA_LUU_PHIEN_DANG_NHAP = 'user';
var KHOA_LUU_PHIEN_QUAN_TRI = 'admin';
var KHOA_DANH_SACH_PHIEN_DANG_NHAP = 'phienDangNhap';
var KHOA_DEM_MA_THANH_TOAN = 'demThanhToan';
var KHOA_CHAT_HO_TRO = 'chatHoTro';
var KHOA_LUU_DANH_MUC = 'danhMuc';
var KHOA_LUU_MA_GIAM_GIA = 'maGiamGia';
var KHOA_LUU_TAI_KHOAN = 'taiKhoan';
var KHOA_LUU_NGUOI_NHAN = 'nguoiNhan';
var KHOA_LUU_CHUNG_NHAN = 'chungNhan';
var KHOA_DON_VIETQR_CHO = 'donVietQRCho';
var KHOA_VIETQR_DA_THANH_TOAN = 'vietQRDaThanhToan';
var KHOA_TAI_KHOAN_GOOGLE = 'taiKhoanGoogle';
var KHOA_GOOGLE_CLIENT_ID = 'googleClientId';
var KHOA_THONG_BAO_CHO = 'thongBaoCho';
var KHOA_THONG_BAO_TRANG_CHU = 'thongBaoTrangChu';
var KHOA_MA_KHACH_CUC_BO = 'maKhachCucBo';
var KHOA_DUONG_DAN_QUAY_LAI = 'duongDanQuayLai';
var KHOA_NHAT_KY_PHAN_TICH = 'nhatKyPhanTich';
var KHOA_NHAT_KY_LUOT_XEM = 'nhatKyLuotXem';
var KHOA_NHAT_KY_THEM_GIO = 'nhatKyThemGio';
var KHOA_DONG_BO_KHOA_HOC_V2 = 'dongBoKhoaHocV2';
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

function dongBoCapTruong(obj, truongVN, truongEN, macDinh) {
    var val = obj[truongEN] !== undefined ? obj[truongEN] : (obj[truongVN] !== undefined ? obj[truongVN] : macDinh);
    if (val !== undefined) {
        obj[truongVN] = val;
        obj[truongEN] = val;
    }
}

function dongBoBanGhiTheoBang31(khoa, muc) {
    if (!muc || typeof muc !== 'object' || Array.isArray(muc)) return muc;
    var k = String(khoa || '');
    if (k === KHOA_LUU_PHIEN_DANG_NHAP || k === KHOA_LUU_PHIEN_QUAN_TRI || k === KHOA_LUU_TAI_KHOAN) {
        dongBoCapTruong(muc, 'hoTen', 'fullName', '');
        dongBoCapTruong(muc, 'soDT', 'phone', '');
        dongBoCapTruong(muc, 'diaChi', 'address', '');
        dongBoCapTruong(muc, 'vaiTro', 'role', 'user');
        dongBoCapTruong(muc, 'trangThai', 'status', 'active');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
        if (k === KHOA_LUU_TAI_KHOAN) {
            dongBoCapTruong(muc, 'matKhau', 'password', '');
        }
    } else if (k === KHOA_LUU_DANH_MUC) {
        dongBoCapTruong(muc, 'maDM', 'id', '');
        dongBoCapTruong(muc, 'tenDM', 'name', '');
        dongBoCapTruong(muc, 'duongDan', 'slug', '');
        dongBoCapTruong(muc, 'moTa', 'description', '');
        dongBoCapTruong(muc, 'trangThai', 'status', 'active');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
        dongBoCapTruong(muc, 'ngayCapNhat', 'updatedAt', '');
    } else if (k === KHOA_LUU_DON_HANG) {
        dongBoCapTruong(muc, 'maDon', 'orderId', '');
        dongBoCapTruong(muc, 'maND', 'userId', '');
        dongBoCapTruong(muc, 'hoTen', 'customerName', '');
        dongBoCapTruong(muc, 'email', 'customerEmail', '');
        dongBoCapTruong(muc, 'soDT', 'customerPhone', '');
        dongBoCapTruong(muc, 'nguoiNhan', 'recipientName', '');
        dongBoCapTruong(muc, 'phuongThucTT', 'paymentMethod', '');
        dongBoCapTruong(muc, 'maTrangThai', 'orderStatus', 'pending');
        dongBoCapTruong(muc, 'trangThai', 'status', '');
        dongBoCapTruong(muc, 'tamTinh', 'subtotalAmount', 0);
        dongBoCapTruong(muc, 'tienGiam', 'discountAmount', 0);
        dongBoCapTruong(muc, 'tongTien', 'totalAmount', 0);
        dongBoCapTruong(muc, 'maGiamGia', 'discountCode', '');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
        if (Array.isArray(muc.items) || Array.isArray(muc.dsKhoaHoc)) {
            var dsMon = Array.isArray(muc.items) ? muc.items : muc.dsKhoaHoc;
            for (var m = 0; m < dsMon.length; m++) {
                if (dsMon[m] && typeof dsMon[m] === 'object') {
                    dongBoCapTruong(dsMon[m], 'maKH', 'id', '');
                    dongBoCapTruong(dsMon[m], 'tenKH', 'title', '');
                    dongBoCapTruong(dsMon[m], 'giaBan', 'salePrice', 0);
                    dongBoCapTruong(dsMon[m], 'soLuong', 'quantity', 1);
                }
            }
            muc.dsKhoaHoc = dsMon;
            muc.items = dsMon;
        }
    } else if (k === KHOA_LUU_MA_GIAM_GIA) {
        dongBoCapTruong(muc, 'ma', 'code', '');
        dongBoCapTruong(muc, 'loaiGiam', 'discountType', 'percent');
        dongBoCapTruong(muc, 'giaTriGiam', 'discountValue', 0);
        dongBoCapTruong(muc, 'donToiThieu', 'minOrderValue', 0);
        dongBoCapTruong(muc, 'gioiHan', 'usageLimit', 0);
        dongBoCapTruong(muc, 'daDung', 'usedCount', 0);
        dongBoCapTruong(muc, 'dangMo', 'isActive', true);
        dongBoCapTruong(muc, 'hetHan', 'expiresAt', '');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
        dongBoCapTruong(muc, 'ngayCapNhat', 'updatedAt', '');
    } else if (k === KHOA_LUU_GIO_HANG || k.indexOf(KHOA_LUU_GIO_HANG + '_') === 0) {
        dongBoCapTruong(muc, 'maKH', 'id', '');
        dongBoCapTruong(muc, 'tenKH', 'title', '');
        dongBoCapTruong(muc, 'giaBan', 'salePrice', 0);
        dongBoCapTruong(muc, 'soLuong', 'quantity', 1);
        dongBoCapTruong(muc, 'email', 'userEmail', '');
        if (!muc.ngayThem) muc.ngayThem = layChuoiNgayHienTaiAnToan();
    } else if (k === KHOA_LUU_YEU_THICH || k.indexOf(KHOA_LUU_YEU_THICH + '_') === 0) {
        dongBoCapTruong(muc, 'maKH', 'courseId', '');
        dongBoCapTruong(muc, 'email', 'userEmail', '');
        dongBoCapTruong(muc, 'ngayThem', 'dateISO', layChuoiNgayHienTaiAnToan());
    } else if (k === KHOA_LUU_TIEN_DO_HOC || k.indexOf(KHOA_LUU_TIEN_DO_HOC + '_') === 0) {
        dongBoCapTruong(muc, 'maKH', 'courseId', '');
        dongBoCapTruong(muc, 'email', 'userEmail', '');
        dongBoCapTruong(muc, 'phanTram', 'percent', 0);
        dongBoCapTruong(muc, 'ngayHoanThanh', 'completedAt', '');
        dongBoCapTruong(muc, 'ngayCapNhat', 'updatedAt', '');
    } else if (k === KHOA_LUU_CHUNG_NHAN) {
        dongBoCapTruong(muc, 'maCN', 'certCode', '');
        dongBoCapTruong(muc, 'email', 'userEmail', '');
        dongBoCapTruong(muc, 'hoTen', 'userName', '');
        dongBoCapTruong(muc, 'maKH', 'courseId', '');
        dongBoCapTruong(muc, 'ngayHoanThanh', 'completedAt', '');
        dongBoCapTruong(muc, 'ngayCap', 'issuedAt', '');
    } else if (k === KHOA_LUU_DANH_GIA) {
        dongBoCapTruong(muc, 'maKH', 'courseId', '');
        dongBoCapTruong(muc, 'email', 'userEmail', '');
        dongBoCapTruong(muc, 'tenHV', 'userName', '');
        dongBoCapTruong(muc, 'soSao', 'stars', 5);
        dongBoCapTruong(muc, 'noiDung', 'comment', '');
        dongBoCapTruong(muc, 'phanHoiAdmin', 'adminReply', '');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
    } else if (k === KHOA_LUU_LIEN_HE) {
        dongBoCapTruong(muc, 'hoTen', 'fullName', '');
        dongBoCapTruong(muc, 'tieuDe', 'subject', '');
        dongBoCapTruong(muc, 'noiDung', 'message', '');
        dongBoCapTruong(muc, 'trangThai', 'status', 'Mới');
        dongBoCapTruong(muc, 'phanHoiAdmin', 'adminReply', '');
        dongBoCapTruong(muc, 'ngayTao', 'createdAt', '');
    }
    return muc;
}

function dongBoDuLieuTheoBang31(khoa, giaTri) {
    if (Array.isArray(giaTri)) {
        for (var i = 0; i < giaTri.length; i++) {
            dongBoBanGhiTheoBang31(khoa, giaTri[i]);
        }
    } else if (giaTri && typeof giaTri === 'object') {
        dongBoBanGhiTheoBang31(khoa, giaTri);
    }
    return giaTri;
}

function luuDuLieuJSON(khoa, giaTri) {
    try {
        dongBoDuLieuTheoBang31(khoa, giaTri);
        localStorage.setItem(khoa, JSON.stringify(giaTri));
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            try { window.dispatchEvent(new CustomEvent('suKienDongBoDuLieu', { detail: { key: khoa } })); } catch (evErr) {}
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

/* === 2. QUAN LY PHIEN DANG NHAP & PHAN QUYEN 100% LOCALSTORAGE (CHUAN TMDT) === */
/* Tach biet 2 kenh doc lap trong localStorage:
   - Kenh Hoc vien (Buyer): user (dong bo dong nhat giua cac tab hoc vien)
   - Kenh Quan tri (Admin): admin (doc lap hoan toan, mo song song khong de phien hoc vien)
   - Khi khach dang nhap -> tu dong gop gio hang tam (gioHang_khach) vao gio hang tai khoan. */

function gopGioHangKhachVaoTaiKhoan(emailNguoiDung) {
    var emailChuan = String(emailNguoiDung || '').trim().toLowerCase();
    if (emailChuan === '') {
        return;
    }
    var khoaKhach = layKhoaPhamViTheoEmail(KHOA_LUU_GIO_HANG, '');
    var gioKhach = layDanhSachAnToan(khoaKhach);
    if (!gioKhach || gioKhach.length === 0) {
        return;
    }

    var khoaUser = layKhoaPhamViTheoEmail(KHOA_LUU_GIO_HANG, emailChuan);
    var gioUser = layDanhSachAnToan(khoaUser);
    var daCoTrongGio = {};
    for (var i = 0; i < gioUser.length; i++) {
        if (gioUser[i] && gioUser[i].id) {
            daCoTrongGio[String(gioUser[i].id)] = true;
        }
    }

    var coThayDoi = false;
    for (var j = 0; j < gioKhach.length; j++) {
        var muc = gioKhach[j];
        if (!muc || !muc.id) {
            continue;
        }
        var maKH = String(muc.id);
        if (daCoTrongGio[maKH]) {
            continue;
        }
        if (typeof kiemTraDaMuaKhoaHoc === 'function' && kiemTraDaMuaKhoaHoc(maKH, emailChuan)) {
            continue;
        }
        gioUser.push(muc);
        daCoTrongGio[maKH] = true;
        coThayDoi = true;
    }

    if (coThayDoi) {
        luuDanhSachAnToan(khoaUser, gioUser);
    }
    xoaDuLieuKho(khoaKhach);
}

function kiemTraTaiKhoanBiKhoa(taiKhoanHoacEmail) {
    if (!taiKhoanHoacEmail) {
        return false;
    }
    if (typeof taiKhoanHoacEmail === 'object') {
        var ttObj = String(taiKhoanHoacEmail.status || 'active').trim().toLowerCase();
        return (ttObj === 'locked' || ttObj === 'blocked' || ttObj === 'disabled' || ttObj === 'bị khóa');
    }
    var emailChuan = String(taiKhoanHoacEmail).trim().toLowerCase();
    var dsUser = docDuLieuJSON(KHOA_LUU_TAI_KHOAN, []);
    if (!Array.isArray(dsUser)) {
        return false;
    }
    for (var i = 0; i < dsUser.length; i++) {
        var u = dsUser[i];
        if (u && typeof u.email === 'string' && u.email.trim().toLowerCase() === emailChuan) {
            var tt = String(u.status || 'active').trim().toLowerCase();
            return (tt === 'locked' || tt === 'blocked' || tt === 'disabled' || tt === 'bị khóa');
        }
    }
    return false;
}

function layNguoiDungHienTai() {
    var ketQuaLocal = docDuLieuJSONCoTrangThai(KHOA_LUU_PHIEN_DANG_NHAP, false);
    if (ketQuaLocal.tonTai && ketQuaLocal.hopLe && ketQuaLocal.duLieu && ketQuaLocal.duLieu.email && ketQuaLocal.duLieu.role !== 'admin') {
        if (kiemTraTaiKhoanBiKhoa(ketQuaLocal.duLieu.email)) {
            xoaDuLieuKho(KHOA_LUU_PHIEN_DANG_NHAP);
            return null;
        }
        return ketQuaLocal.duLieu;
    }
    return null;
}

function luuNguoiDungHienTai(nguoiDung) {
    if (!nguoiDung || typeof nguoiDung !== 'object' || !nguoiDung.email || nguoiDung.role === 'admin') {
        return false;
    }
    var ok = luuDuLieuJSON(KHOA_LUU_PHIEN_DANG_NHAP, nguoiDung);
    if (ok) {
        gopGioHangKhachVaoTaiKhoan(nguoiDung.email);
    }
    return ok;
}

function xoaNguoiDungHienTai() {
    return xoaDuLieuKho(KHOA_LUU_PHIEN_DANG_NHAP);
}

/* === 2b. KHOA LUU RIENG THEO TAI KHOAN (SCOPED KEY) === */
/* Gio hang, Yeu thich, Tien do hoc tap luu rieng: <KHOA_GOC>_<email> (chua dang nhap: <KHOA_GOC>_khach).
   Cac khoa dung chung (donHang, taiKhoan, lienHe...) giu nguyen de Admin doc toan bo. */

function layKhoaPhamViTheoEmail(khoaGoc, email) {
    var emailChuan = String(email || '').trim().toLowerCase();
    return String(khoaGoc) + '_' + (emailChuan !== '' ? emailChuan : 'khach');
}

function layKhoaPhamVi(khoaGoc) {
    var email = (khoaGoc === KHOA_LUU_YEU_THICH && typeof layEmailYeuThichHopLe === 'function')
        ? layEmailYeuThichHopLe()
        : layEmailNguoiDungDangNhap();
    return layKhoaPhamViTheoEmail(khoaGoc, email);
}

function docDanhSachPhamVi(khoaGoc, email) {
    var emailChuan = String(email || '').trim().toLowerCase();
    var khoa = layKhoaPhamViTheoEmail(khoaGoc, emailChuan);
    if (docChuoiThoLocal(khoa, null) !== null) {
        return layDanhSachAnToan(khoa);
    }
    // Chuyen du lieu cu (mang dung chung co truong userEmail) sang khoa rieng cua tai khoan
    var mangCu = layDanhSachAnToan(khoaGoc);
    var cuaToi = [];
    var conLai = [];
    for (var i = 0; i < mangCu.length; i++) {
        var muc = mangCu[i];
        var emailMuc = (muc && typeof muc === 'object' && muc.userEmail) ? String(muc.userEmail).trim().toLowerCase() : '';
        if (emailMuc === emailChuan) {
            cuaToi.push(muc);
        } else {
            conLai.push(muc);
        }
    }
    if (cuaToi.length > 0) {
        luuDanhSachAnToan(khoa, cuaToi);
        luuDanhSachAnToan(khoaGoc, conLai);
    }
    return cuaToi;
}

function layTatCaKhoaPhamVi(khoaGoc) {
    var ketQua = [];
    try {
        for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k === khoaGoc || (k && k.indexOf(khoaGoc + '_') === 0)) {
                ketQua.push(k);
            }
        }
    } catch (e) {
    }
    return ketQua;
}

function docTatCaDanhSachPhamVi(khoaGoc) {
    var cacKhoa = layTatCaKhoaPhamVi(khoaGoc);
    var gop = [];
    for (var i = 0; i < cacKhoa.length; i++) {
        gop = gop.concat(layDanhSachAnToan(cacKhoa[i]));
    }
    return gop;
}

function xoaKhoaHocKhoiMoiDanhSachPhamVi(khoaGoc, maKhoaHoc) {
    var cacKhoa = layTatCaKhoaPhamVi(khoaGoc);
    for (var i = 0; i < cacKhoa.length; i++) {
        var ds = layDanhSachAnToan(cacKhoa[i]);
        var moi = [];
        for (var j = 0; j < ds.length; j++) {
            var muc = ds[j];
            var ma = (typeof muc === 'string') ? muc : (muc ? (muc.courseId || muc.id || '') : '');
            if (ma !== maKhoaHoc) moi.push(muc);
        }
        if (moi.length !== ds.length) luuDanhSachAnToan(cacKhoa[i], moi);
    }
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
    return okMang && okHienTai;
}

function dangXuatPhienNguoiDungHienTai() {
    // Xoa phien hoc vien trong localStorage (dong bo cac tab hoc vien qua storage event), giu nguyen phien Admin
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
    xoaKhoaHocKhoiMoiDanhSachPhamVi(KHOA_LUU_GIO_HANG, maKhoaHoc);
    xoaKhoaHocKhoiMoiDanhSachPhamVi(KHOA_LUU_YEU_THICH, maKhoaHoc);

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
    var gioTaiKhoan = docDanhSachPhamVi(KHOA_LUU_GIO_HANG, emailHienTai);
    var gioKhach = docDanhSachPhamVi(KHOA_LUU_GIO_HANG, '');

    for (var g = 0; g < gioKhach.length; g++) {
        if (!gioKhach[g] || !gioKhach[g].id) continue;
        var daCo = false;
        for (var k = 0; k < gioTaiKhoan.length; k++) {
            if (gioTaiKhoan[k] && gioTaiKhoan[k].id === gioKhach[g].id) {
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
        if (!gioTaiKhoan[j] || !gioTaiKhoan[j].id) continue;
        if (kiemTraDaMuaKhoaHoc(gioTaiKhoan[j].id, emailHienTai)) {
            soLuongDaLoc = soLuongDaLoc + 1;
        } else {
            gioCuoiCung.push(gioTaiKhoan[j]);
        }
    }

    if (gioKhach.length > 0 || soLuongDaLoc > 0) {
        luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_GIO_HANG, emailHienTai), gioCuoiCung);
        if (gioKhach.length > 0) {
            luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_GIO_HANG, ''), []);
        }
        capNhatHuyHieuGioHang();
    }
    return soLuongDaLoc;
}

function layGioHang() {
    var emailHienTai = layEmailNguoiDungDangNhap();
    var tatCaGio = docDanhSachPhamVi(KHOA_LUU_GIO_HANG, emailHienTai);
    var ketQua = [];
    for (var i = 0; i < tatCaGio.length; i++) {
        if (tatCaGio[i] && tatCaGio[i].id) {
            ketQua.push(tatCaGio[i]);
        }
    }
    return ketQua;
}

function luuGioHang(mangGioHang) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    var mangGanEmail = [];
    for (var j = 0; j < mangGioHang.length; j++) {
        var mon = mangGioHang[j];
        if (mon && mon.id) {
            mon.userEmail = emailHienTai;
            mangGanEmail.push(mon);
        }
    }

    var daLuu = luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_GIO_HANG, emailHienTai), mangGanEmail);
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
    var nguoiDung = layNguoiDungHienTai();
    if (nguoiDung && nguoiDung.email) {
        return String(nguoiDung.email).trim().toLowerCase();
    }
    var admin = layQuanTriVienHienTai();
    if (admin && admin.email) {
        return '__admin__';
    }
    return '';
}

function layDanhSachMaYeuThich() {
    var emailHienTai = layEmailYeuThichHopLe();
    if (emailHienTai === '') {
        return [];
    }
    var tatCa = docDanhSachPhamVi(KHOA_LUU_YEU_THICH, emailHienTai);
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
    var tatCa = docDanhSachPhamVi(KHOA_LUU_YEU_THICH, emailHienTai);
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

    var daLuu = luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_YEU_THICH, emailHienTai), danhSachMoi);
    if (daLuu) {
        capNhatHuyHieuYeuThich();
    }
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
    // Lấy ngày hiện tại động theo chuẩn YYYY-MM-DD nếu hàm layChuoiNgayHomNay chưa sẵn sàng
    var chuoiNgay = typeof layChuoiNgayHomNay === 'function' ? layChuoiNgayHomNay() : new Date().toISOString().slice(0, 10);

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
    // Lấy ngày hiện tại động theo chuẩn YYYY-MM-DD nếu hàm layChuoiNgayHomNay chưa sẵn sàng
    var chuoiNgay = typeof layChuoiNgayHomNay === 'function' ? layChuoiNgayHomNay() : new Date().toISOString().slice(0, 10);

    var banGhiMoi = {
        id: taoMaDuyNhat('LH_', danhSachLienHe, 'id'),
        fullName: hoTen,
        email: email,
        subject: tieuDe,
        message: noiDung,
        status: 'Mới',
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
    var thoiLuongGoc = String(khoaHoc.duration || '12 giờ học').replace(/\s*giờ học/i, ' giờ');
    var soBai = Number(khoaHoc.lessonsCount || 20);
    var maHTML = '<div class="than-the-khoa-hoc">';
    maHTML += '<div class="hang-nhan-khoa-hoc"><span class="badge bg-primary-subtle text-primary fw-semibold nhan-danh-muc-the">' + danhMuc + '</span><span class="badge bg-light text-secondary border fw-semibold nhan-cap-do-the">' + capDo + '</span></div>';
    maHTML += '<div class="hang-danh-gia-khoa-hoc"><span class="text-warning fw-bold"><i class="bi bi-star-fill me-1"></i>' + diemDanhGia + '</span></div>';
    maHTML += '<h5 class="card-title fw-bold mb-1 tieu-de-the-khoa-hoc"><a href="' + duongDanChiTiet + '" class="text-dark text-decoration-none lien-ket-dem-click-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '">' + tenKhoaHoc + '</a></h5>';
    maHTML += '<p class="card-text text-muted giang-vien-the-khoa-hoc mb-1">GV: ' + giangVien + '</p>';
    maHTML += '<div class="thoi-luong-the-khoa-hoc"><span><i class="bi bi-clock me-1"></i>' + maHoaHTML(thoiLuongGoc) + ' · ' + soBai + ' bài</span><span><i class="bi bi-eye me-1"></i>' + luotXem + ' xem</span></div>';
    maHTML += '<div class="chan-the-khoa-hoc">' + taoHTMLGiaVaNutKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) + '</div></div>';
    return maHTML;
}

function taoHTMLGiaVaNutKhoaHoc(khoaHoc, duongDanChiTiet, maKhoaHoc, daYeuThich) {
    var giaGoc = Number(khoaHoc.originalPrice || 0);
    var giaBan = Number(khoaHoc.salePrice || 0);
    var phanTramGiam = giaGoc > giaBan && giaGoc > 0 ? Math.round((giaGoc - giaBan) * 100 / giaGoc) : 0;
    var giaHTML = giaBan === 0 ? '<strong class="text-success gia-ban-the-khoa-hoc">Miễn phí</strong>' : '<strong class="text-danger gia-ban-the-khoa-hoc">' + maHoaHTML(dinhDangTienVND(giaBan)) + '</strong>';
    if (giaGoc > giaBan && giaBan > 0) giaHTML += '<del class="text-muted gia-goc-the-khoa-hoc">' + maHoaHTML(dinhDangTienVND(giaGoc)) + '</del>';
    if (phanTramGiam > 0) giaHTML += '<span class="badge bg-danger-subtle text-danger fw-bold nhan-giam-gia-the">-' + phanTramGiam + '%</span>';
    var daSoHuu = (typeof kiemTraDaMuaKhoaHoc === 'function') ? kiemTraDaMuaKhoaHoc(khoaHoc.id) : false;
    var maHTML = '<div class="nhom-gia-khoa-hoc">' + giaHTML + '</div><div class="nhom-nut-khoa-hoc">';
    if (daSoHuu) {
        var linkHocNgay = duongDanChiTiet + (duongDanChiTiet.indexOf('?') > -1 ? '&autoplay=1' : '?autoplay=1');
        maHTML += '<a href="' + linkHocNgay + '" class="btn btn-success nut-vao-hoc-the-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '"><i class="bi bi-play-circle-fill me-1"></i>Vào học ngay</a>';
    } else {
        maHTML += '<button type="button" class="btn btn-primary nut-them-gio-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '"><i class="bi bi-cart-plus me-1"></i>Thêm vào giỏ</button>';
    }
    maHTML += '<a href="' + duongDanChiTiet + '" class="btn btn-outline-secondary lien-ket-dem-click-khoa-hoc nut-xem-the-khoa-hoc" data-ma-khoa-hoc="' + maKhoaHoc + '" title="Xem chi tiết khóa học">Xem</a></div>';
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
            ma: 'TVU2026', loaiGiam: 'percent', giaTriGiam: 10, donToiThieu: 0, gioiHan: 0, daDung: 0, dangMo: true, hetHan: '', ngayTao: ngayTao, ngayCapNhat: ngayTao,
            code: 'TVU2026', discountType: 'percent', discountValue: 10, minOrderValue: 0, usageLimit: 0, usedCount: 0, isActive: true, expiresAt: '', createdAt: ngayTao, updatedAt: ngayTao
        },
        {
            ma: 'EDU50K', loaiGiam: 'fixed', giaTriGiam: 50000, donToiThieu: 0, gioiHan: 0, daDung: 0, dangMo: true, hetHan: '', ngayTao: ngayTao, ngayCapNhat: ngayTao,
            code: 'EDU50K', discountType: 'fixed', discountValue: 50000, minOrderValue: 0, usageLimit: 0, usedCount: 0, isActive: true, expiresAt: '', createdAt: ngayTao, updatedAt: ngayTao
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

function layBanDoTienDoToanHeThong() {
    // Dung cho Admin: gop tien do cua moi hoc vien tu cac khoa tienDo_<email>
    var banDo = {};
    var tatCa = docTatCaDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC);
    for (var i = 0; i < tatCa.length; i++) {
        var muc = tatCa[i];
        if (!muc || !muc.courseId || !muc.userEmail) continue;
        var email = String(muc.userEmail).trim().toLowerCase();
        if (!banDo[email]) banDo[email] = {};
        var cu = banDo[email][muc.courseId];
        var pct = Number(muc.percent || 0);
        if (!cu || pct > Number(cu.percent || 0)) {
            banDo[email][muc.courseId] = { percent: pct, updatedAt: muc.updatedAt || '' };
        }
    }
    return banDo;
}

function layTienDoHocTap(maKhoaHoc) {
    if (!maKhoaHoc) {
        return layBanDoTienDoToanHeThong();
    }
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return 0;
    }
    var tatCaTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailHienTai);
    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            return Number(muc.percent || 0);
        }
    }
    return 0;
}

function layChiTietTienDoHocTap(maKhoaHoc, tongSoBai) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    var tong = Math.max(1, Number(tongSoBai || 0));
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return { percent: 0, completedLessons: [], lastLessonIndex: -1 };
    }
    var tatCaTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailHienTai);
    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            var phanTram = Math.max(0, Math.min(100, Number(muc.percent || 0)));
            var dsBai = [];
            if (Array.isArray(muc.completedLessons)) {
                for (var k = 0; k < muc.completedLessons.length; k++) {
                    var idx = Number(muc.completedLessons[k]);
                    if (isFinite(idx) && idx >= 0 && (Number(tongSoBai || 0) <= 0 || idx < tong) && dsBai.indexOf(idx) === -1) {
                        dsBai.push(idx);
                    }
                }
                dsBai.sort(function(a, b) { return a - b; });
            } else if (phanTram > 0 && Number(tongSoBai || 0) > 0) {
                var soBaiUoc = phanTram >= 100 ? tong : Math.min(tong, Math.max(0, Math.round((tong * phanTram) / 100)));
                for (var u = 0; u < soBaiUoc; u++) {
                    dsBai.push(u);
                }
            }
            var baiGanNhat = (typeof muc.lastLessonIndex === 'number' && isFinite(muc.lastLessonIndex))
                ? muc.lastLessonIndex
                : -1;
            return {
                percent: phanTram,
                completedLessons: dsBai,
                lastLessonIndex: baiGanNhat
            };
        }
    }
    return { percent: 0, completedLessons: [], lastLessonIndex: -1 };
}

function luuBaiDangHocGanNhat(maKhoaHoc, chiSoBai) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return false;
    }
    var chiSo = Math.max(0, Number(chiSoBai || 0));
    var tatCaTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailHienTai).slice();
    var daTimThay = false;
    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            tatCaTienDo[i] = {
                courseId: maKhoaHoc,
                userEmail: emailHienTai,
                percent: Number(muc.percent || 0),
                completedLessons: Array.isArray(muc.completedLessons) ? muc.completedLessons.slice() : undefined,
                lastLessonIndex: chiSo,
                completedAt: muc.completedAt || '',
                completedAtISO: muc.completedAtISO || '',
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
            percent: 0,
            completedLessons: [],
            lastLessonIndex: chiSo,
            updatedAt: new Date().toLocaleString('vi-VN')
        });
    }
    return luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_TIEN_DO_HOC, emailHienTai), tatCaTienDo);
}

function danhDauHoanThanhBaiTrongKho(maKhoaHoc, chiSoBai, tongSoBai) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return { success: false, percent: 0, completedLessons: [], changed: false, message: 'Bạn chưa sở hữu khóa học này nên không thể cập nhật tiến độ.' };
    }
    var tong = Math.max(1, Number(tongSoBai || 1));
    var chiSo = Math.max(0, Math.min(tong - 1, Number(chiSoBai || 0)));
    var hienTai = layChiTietTienDoHocTap(maKhoaHoc, tong);
    var dsMoi = hienTai.completedLessons.slice();
    var daCoTruocDo = dsMoi.indexOf(chiSo) !== -1;
    if (!daCoTruocDo) {
        dsMoi.push(chiSo);
        dsMoi.sort(function(a, b) { return a - b; });
    }
    var phanTramTinh = dsMoi.length >= tong ? 100 : Math.round((dsMoi.length * 100) / tong);
    var phanTramMoi = Math.max(hienTai.percent, phanTramTinh);
    if (!daCoTruocDo && phanTramMoi === hienTai.percent && hienTai.percent < 100) {
        phanTramMoi = Math.min(100, hienTai.percent + 1);
    }

    var tatCaTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailHienTai).slice();
    var daTimThay = false;
    var bayGio = new Date();
    var chuoiThoiGian = bayGio.toLocaleTimeString('vi-VN') + ' ' + bayGio.toLocaleDateString('vi-VN');
    var chuoiISO = bayGio.toISOString();
    var completedAtCu = '';
    var completedAtISOCu = '';
    for (var c = 0; c < tatCaTienDo.length; c++) {
        var mucCu = tatCaTienDo[c];
        if (mucCu && mucCu.courseId === maKhoaHoc && mucCu.userEmail === emailHienTai) {
            if (mucCu.completedAt) completedAtCu = mucCu.completedAt;
            if (mucCu.completedAtISO) completedAtISOCu = mucCu.completedAtISO;
            break;
        }
    }
    var banGhiMoi = {
        courseId: maKhoaHoc,
        userEmail: emailHienTai,
        percent: phanTramMoi,
        completedLessons: dsMoi,
        lastLessonIndex: chiSo,
        completedAt: phanTramMoi >= 100 ? (completedAtCu || chuoiThoiGian) : completedAtCu,
        completedAtISO: phanTramMoi >= 100 ? (completedAtISOCu || chuoiISO) : completedAtISOCu,
        updatedAt: chuoiThoiGian
    };
    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            tatCaTienDo[i] = banGhiMoi;
            daTimThay = true;
            break;
        }
    }
    if (!daTimThay) {
        tatCaTienDo.push(banGhiMoi);
    }
    var daLuu = luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_TIEN_DO_HOC, emailHienTai), tatCaTienDo);
    return {
        success: daLuu,
        percent: daLuu ? phanTramMoi : hienTai.percent,
        completedLessons: daLuu ? dsMoi : hienTai.completedLessons,
        changed: daLuu && (!daCoTruocDo || phanTramMoi > hienTai.percent),
        message: daLuu ? 'Đã cập nhật tiến độ học tập.' : 'Không thể lưu tiến độ học tập vào LocalStorage.'
    };
}

function capNhatTienDoHocTap(maKhoaHoc, phanTramMoi) {
    var emailHienTai = layEmailNguoiDungDangNhap();
    if (emailHienTai === '' || !kiemTraDaMuaKhoaHoc(maKhoaHoc, emailHienTai)) {
        return { success: false, percent: 0, message: 'Bạn chưa sở hữu khóa học này nên không thể cập nhật tiến độ.' };
    }
    var mucPhanTram = Number(phanTramMoi || 0);
    if (isNaN(mucPhanTram) || mucPhanTram < 0) mucPhanTram = 0;
    if (mucPhanTram > 100) mucPhanTram = 100;

    var tatCaTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailHienTai).slice();
    var daTimThay = false;
    var ketQuaCuoi = mucPhanTram;
    var bayGio = new Date();
    var chuoiThoiGian = bayGio.toLocaleTimeString('vi-VN') + ' ' + bayGio.toLocaleDateString('vi-VN');
    var chuoiISO = bayGio.toISOString();

    for (var i = 0; i < tatCaTienDo.length; i++) {
        var muc = tatCaTienDo[i];
        if (muc && muc.courseId === maKhoaHoc && muc.userEmail === emailHienTai) {
            var hienTai = Number(muc.percent || 0);
            ketQuaCuoi = mucPhanTram > hienTai ? mucPhanTram : hienTai;
            tatCaTienDo[i] = {
                courseId: maKhoaHoc,
                userEmail: emailHienTai,
                percent: ketQuaCuoi,
                completedLessons: ketQuaCuoi >= 100 ? undefined : (Array.isArray(muc.completedLessons) ? muc.completedLessons.slice() : undefined),
                lastLessonIndex: typeof muc.lastLessonIndex === 'number' ? muc.lastLessonIndex : -1,
                completedAt: ketQuaCuoi >= 100 ? (muc.completedAt || chuoiThoiGian) : (muc.completedAt || ''),
                completedAtISO: ketQuaCuoi >= 100 ? (muc.completedAtISO || chuoiISO) : (muc.completedAtISO || ''),
                updatedAt: chuoiThoiGian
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
            completedAt: ketQuaCuoi >= 100 ? chuoiThoiGian : '',
            completedAtISO: ketQuaCuoi >= 100 ? chuoiISO : '',
            updatedAt: chuoiThoiGian
        });
    }

    var daLuu = luuDanhSachAnToan(layKhoaPhamViTheoEmail(KHOA_LUU_TIEN_DO_HOC, emailHienTai), tatCaTienDo);
    return {
        success: daLuu,
        percent: daLuu ? ketQuaCuoi : 0,
        message: daLuu ? 'Đã cập nhật tiến độ học tập.' : 'Không thể lưu tiến độ học tập vào LocalStorage.'
    };
}


function layTatCaChungNhan() {
    return layDanhSachAnToan(KHOA_LUU_CHUNG_NHAN);
}

function taoMaNganHocVienChungNhan(emailChuan) {
    var chuoi = String(emailChuan || 'hv').trim().toLowerCase();
    var bam = 0;
    for (var i = 0; i < chuoi.length; i++) {
        bam = ((bam * 31) + chuoi.charCodeAt(i)) % 1679616;
    }
    var ma = bam.toString(36).toUpperCase();
    while (ma.length < 4) ma = '0' + ma;
    return ma.slice(-4);
}

/*
  Tạo mã chứng nhận duy nhất cho từng học viên và từng khóa học.
  Định dạng: CERT-EDU-<MãKH>-<Năm>-<MãHọcViên4KýTự>-<HậuTốNgẫuNhiên4KýTự>
  Tránh trùng mã khi nhiều học viên hoàn thành cùng 1 khóa trong cùng năm.
*/
function taoMaChungNhanDuyNhat(maKhoaHoc, emailChuan, danhSachHienCo) {
    var namHienTai = String(new Date().getFullYear());
    var maHV = taoMaNganHocVienChungNhan(emailChuan);
    var kyTu = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var tapDaCo = {};
    for (var i = 0; i < danhSachHienCo.length; i++) {
        if (danhSachHienCo[i] && danhSachHienCo[i].certCode) {
            tapDaCo[String(danhSachHienCo[i].certCode).toUpperCase()] = true;
        }
    }
    for (var lan = 0; lan < 30; lan++) {
        var hauTo = '';
        for (var j = 0; j < 4; j++) {
            hauTo += kyTu.charAt(Math.floor(Math.random() * kyTu.length));
        }
        var maDeXuat = 'CERT-EDU-' + String(maKhoaHoc || 'EDU').toUpperCase() + '-' + namHienTai + '-' + maHV + '-' + hauTo;
        if (!tapDaCo[maDeXuat]) {
            return maDeXuat;
        }
    }
    return 'CERT-EDU-' + String(maKhoaHoc || 'EDU').toUpperCase() + '-' + namHienTai + '-' + maHV + '-' + String(Date.now()).slice(-4);
}

/*
  Lấy hoặc cấp mới chứng nhận hoàn thành khóa học:
  - Chỉ cấp khi tài khoản đã đăng nhập, sở hữu khóa học (đơn hợp lệ) và đạt 100% tiến độ.
  - Ghi nhận đúng thời điểm hoàn thành (completedAt) gắn theo cặp (userEmail, courseId).
*/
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

    var thoiGianHoanThanhTienDo = '';
    var thoiGianHoanThanhISO = '';
    var dsTienDo = docDanhSachPhamVi(KHOA_LUU_TIEN_DO_HOC, emailChuan);
    for (var t = 0; t < dsTienDo.length; t++) {
        var td = dsTienDo[t];
        if (td && td.courseId === maKhoaHoc && td.userEmail === emailChuan) {
            thoiGianHoanThanhTienDo = td.completedAt || td.updatedAt || '';
            thoiGianHoanThanhISO = td.completedAtISO || '';
            break;
        }
    }
    var bayGio = new Date();
    var thoiGianMacDinh = bayGio.toLocaleTimeString('vi-VN') + ' ' + bayGio.toLocaleDateString('vi-VN');
    var thoiGianChuan = thoiGianHoanThanhTienDo || thoiGianMacDinh;
    var isoChuan = thoiGianHoanThanhISO || bayGio.toISOString();

    var danhSach = layTatCaChungNhan();
    for (var i = 0; i < danhSach.length; i++) {
        var cn = danhSach[i];
        if (cn && cn.courseId === maKhoaHoc && cn.userEmail && String(cn.userEmail).toLowerCase() === emailChuan) {
            var canCapNhatCu = false;
            if (!cn.completedAt) {
                cn.completedAt = thoiGianChuan;
                cn.issuedAt = thoiGianChuan;
                cn.completedAtISO = isoChuan;
                canCapNhatCu = true;
            }
            if (!cn.certCode || String(cn.certCode).split('-').length < 5) {
                cn.certCode = taoMaChungNhanDuyNhat(maKhoaHoc, emailChuan, danhSach);
                canCapNhatCu = true;
            }
            if (canCapNhatCu) {
                danhSach[i] = cn;
                luuDanhSachAnToan(KHOA_LUU_CHUNG_NHAN, danhSach);
            }
            return { hopLe: true, chungNhan: cn, moiCap: false };
        }
    }

    var banGhiMoi = {
        id: taoMaDuyNhat('CERT', danhSach, 'id'),
        userEmail: emailChuan,
        userName: nguoiDung.fullName || 'Học viên EduCourses',
        courseId: maKhoaHoc,
        certCode: taoMaChungNhanDuyNhat(maKhoaHoc, emailChuan, danhSach),
        completedAt: thoiGianChuan,
        completedAtISO: isoChuan,
        issuedAt: thoiGianChuan,
        issuedAtISO: isoChuan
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

    var dsThich = docTatCaDanhSachPhamVi(KHOA_LUU_YEU_THICH);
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
    var soDanhGiaThat = (dg && dg.soLuot > 0) ? dg.soLuot : Number(kh.ratingCount || kh.reviewCount || 0);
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
        luotXemThat: Number(kh.views || 0),
        diemXuHuong: diemXuHuong,
        tongTuongTacNen: Number(kh.views || 0) + Number(kh.clicks || 0) + (luotMuaThat * 2),
        phanTramGiam: phanTramGiam,
        tsTao: tsTao
    };
}

function locNhomNoiBatTrangChu(dsChiSo) {
    var danhSach = dsChiSo.slice();
    danhSach.sort(function(a, b) {
        if (b.luotMuaThat !== a.luotMuaThat) return b.luotMuaThat - a.luotMuaThat;
        if (b.diemSaoThat !== a.diemSaoThat) return b.diemSaoThat - a.diemSaoThat;
        if (b.soDanhGiaThat !== a.soDanhGiaThat) return b.soDanhGiaThat - a.soDanhGiaThat;
        if (b.luotXemThat !== a.luotXemThat) return b.luotXemThat - a.luotXemThat;
        var nbA = a.khoaHoc.isFeatured === true ? 1 : 0;
        var nbB = b.khoaHoc.isFeatured === true ? 1 : 0;
        if (nbB !== nbA) return nbB - nbA;
        return a.thuTu - b.thuTu;
    });
    return danhSach;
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
        if (b.luotXemThat !== a.luotXemThat) return b.luotXemThat - a.luotXemThat;
        return b.tongTuongTacNen - a.tongTuongTacNen;
    });
    duPhong.sort(function(a, b) {
        if (b.luotXemThat !== a.luotXemThat) return b.luotXemThat - a.luotXemThat;
        if (b.diemSaoThat !== a.diemSaoThat) return b.diemSaoThat - a.diemSaoThat;
        return b.tongTuongTacNen - a.tongTuongTacNen;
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
        if (b.luotMuaThat !== a.luotMuaThat) return b.luotMuaThat - a.luotMuaThat;
        return b.luotXemThat - a.luotXemThat;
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
        if (b.luotXemThat !== a.luotXemThat) return b.luotXemThat - a.luotXemThat;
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
                '<div class="small text-light opacity-75 mb-3">Trình phát nhúng YouTube bị trình duyệt hạn chế khi mở bằng tệp cục bộ (file://). Hãy chạy qua Live Server (http://127.0.0.1) hoặc bấm nút bên dưới để xem trực tiếp trên YouTube.</div>' +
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

// Kiểm tra xem học viên của đơn hàng đã thanh toán/sở hữu toàn bộ khóa học trong đơn này ở đơn hợp lệ khác chưa
function kiemTraHocVienDaSoHuuHetDon(donCanKiemTra, danhSachDon) {
    if (!donCanKiemTra || !Array.isArray(donCanKiemTra.items) || donCanKiemTra.items.length === 0) {
        return false;
    }
    var emailChuan = String(donCanKiemTra.customerEmail || '').trim().toLowerCase();
    if (!emailChuan) return false;

    var ds = Array.isArray(danhSachDon) ? danhSachDon : layTatCaDonHang();
    var khoaDaSoHuu = {};
    for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        if (!d || d.orderId === donCanKiemTra.orderId) continue;
        var em = String(d.customerEmail || '').trim().toLowerCase();
        if (em !== emailChuan) continue;
        if (!kiemTraTrangThaiDonHopLe(d)) continue;
        var items = Array.isArray(d.items) ? d.items : [];
        for (var j = 0; j < items.length; j++) {
            if (items[j] && items[j].id) {
                khoaDaSoHuu[String(items[j].id)] = true;
            }
        }
    }

    for (var k = 0; k < donCanKiemTra.items.length; k++) {
        var mon = donCanKiemTra.items[k];
        if (!mon || !mon.id || !khoaDaSoHuu[String(mon.id)]) {
            return false;
        }
    }
    return true;
}

// Tự động đóng các đơn chờ (pending) trùng khóa học của cùng học viên ngay khi đơn khác đã thanh toán thành công
function dongCacDonChoTrungKhoaHoc(danhSachDon, donDaThanhToan) {
    if (!Array.isArray(danhSachDon) || !donDaThanhToan) return 0;
    var emailChuan = String(donDaThanhToan.customerEmail || '').trim().toLowerCase();
    if (!emailChuan) return 0;

    var soDonDaDong = 0;
    for (var i = 0; i < danhSachDon.length; i++) {
        var d = danhSachDon[i];
        if (!d || d.orderId === donDaThanhToan.orderId) continue;
        if (String(d.orderStatus || '').toLowerCase() !== 'pending') continue;
        var em = String(d.customerEmail || '').trim().toLowerCase();
        if (em !== emailChuan) continue;

        if (kiemTraHocVienDaSoHuuHetDon(d, danhSachDon)) {
            d.orderStatus = 'cancelled';
            d.status = 'Đã đóng tự động (Học viên đã thanh toán ở đơn ' + (donDaThanhToan.orderId || '') + ')';
            d.autoClosedByOrderId = donDaThanhToan.orderId || '';
            if (Array.isArray(d.items)) {
                for (var j = 0; j < d.items.length; j++) {
                    if (d.items[j]) {
                        d.items[j].itemStatus = 'Đã đóng tự động';
                    }
                }
            }
            soDonDaDong += 1;
        }
    }
    return soDonDaDong;
}

/* === 12. HAM TIEN ICH NGAN GON DONG BO (CLEAN CODE API) === */

function docKho(khoa, macDinh) {
    return docDuLieuJSON(khoa, macDinh);
}

function luuKho(khoa, giaTri) {
    return luuDuLieuJSON(khoa, giaTri);
}

function xoaKho(khoa) {
    return xoaDuLieuKho(khoa);
}

function layUser() {
    return layNguoiDungHienTai();
}

function luuUser(nguoiDung) {
    return themHoacCapNhatPhienNguoiDung(nguoiDung);
}

function xoaUser() {
    return xoaNguoiDungHienTai();
}

function layAdmin() {
    return layQuanTriVienHienTai();
}

function luuAdmin(quanTri) {
    return luuQuanTriVienHienTai(quanTri);
}

function xoaAdmin() {
    return xoaQuanTriVienHienTai();
}

function docGioHang() {
    return layGioHang();
}

function docDonHang() {
    return layTatCaDonHang();
}

function luuDonHang(danhSach) {
    return luuTatCaDonHang(danhSach);
}

function docDanhMuc() {
    return layTatCaDanhMuc();
}

function docMaGiamGia() {
    return layTatCaMaGiamGia();
}

function docYeuThich() {
    return layDanhSachMaYeuThich();
}

function docTienDo(maKhoaHoc) {
    return layTienDoHocTap(maKhoaHoc);
}

function docChungNhan() {
    return layTatCaChungNhan();
}

function docDanhGia() {
    return layTatCaDanhGia();
}

function docLienHe() {
    return layTatCaLienHe();
}

function chongGoiLienTuc(ham, thoiGianMs) {
    var boHenGio = null;
    var tre = typeof thoiGianMs === 'number' && thoiGianMs >= 0 ? thoiGianMs : 150;
    return function() {
        var nguCanh = this;
        var thamSo = arguments;
        if (boHenGio) clearTimeout(boHenGio);
        boHenGio = setTimeout(function() {
            ham.apply(nguCanh, thamSo);
        }, tre);
    };
}
