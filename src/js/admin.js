/*
  TỆP: src/js/admin.js
  VAI TRÒ: Điều khiển Trang Quản trị hệ thống (admin.html - 9 phân hệ quản lý).
  CHỨC NĂNG CHÍNH:
    - Tính toán KPI doanh thu & đơn hàng 30 ngày chuẩn kế toán (Tạm tính gộp - Giảm giá = Thực thu thuần).
    - Quản lý toàn diện Khóa học, Đơn hàng (đối soát VietQR), Tài khoản, Danh mục, Voucher, Đánh giá, Liên hệ.
    - Lắng nghe sự kiện storage đồng bộ real-time đa tab và xuất báo cáo CSV chuẩn UTF-8 BOM cho Excel.
*/

var phanHeDangMo = 'tong-quan';
var dangTuCapNhatLienHeAdmin = false;
var dangTuCapNhatDonAdmin = false;
var trangKhoaHocAdmin = 1;
var trangDonHangAdmin = 1;
var SO_DONG_BANG_ADMIN = 10;
var TEN_PHAN_HE = {
    'tong-quan': 'Tổng quan',
    'khoa-hoc': 'Khóa học',
    'don-hang': 'Đơn hàng',
    'hoc-vien': 'Tài khoản',
    'danh-muc': 'Danh mục',
    'ma-giam-gia': 'Mã giảm giá',
    'danh-gia': 'Đánh giá',
    'lien-he': 'Liên hệ',
    'thong-ke': 'Thống kê'
};

document.addEventListener('DOMContentLoaded', function() {
    if (!kiemTraLaQuanTriVien()) {
        return;
    }
    khoiTaoDanhMucMacDinh();
    khoiTaoMaGiamGiaMacDinh();
    hienThiThongTinAdminHeader();
    ganSuKienTrangQuanTri();
    khoiTaoTrinhChinhSuaThongBaoChay();
    lamMoiBangDieuKhienQuanTri();
});

function hienThiThongTinAdminHeader() {
    var admin = layQuanTriVienHienTai();
    if (!admin) {
        return;
    }
    var oTen = document.getElementById('ten-admin-header');
    var oEmail = document.getElementById('email-admin-header');
    if (oTen) oTen.textContent = admin.fullName || 'Quản trị viên';
    if (oEmail) oEmail.textContent = admin.email || '';
}

function moModalBootstrap(idModal) {
    if (typeof moHopThoai === 'function') {
        moHopThoai(idModal);
    }
}

function dongModalBootstrap(idModal) {
    if (typeof dongHopThoai === 'function') {
        dongHopThoai(idModal);
    }
}

function chuyenPhanHeQuanTri(maPhanHe) {
    if (!TEN_PHAN_HE[maPhanHe]) {
        maPhanHe = 'tong-quan';
    }
    phanHeDangMo = maPhanHe;

    var cacPanel = document.querySelectorAll('.admin-panel');
    for (var i = 0; i < cacPanel.length; i++) {
        if (cacPanel[i].id === 'panel-' + maPhanHe) {
            cacPanel[i].classList.remove('d-none');
            cacPanel[i].classList.remove('admin-panel-fade');
            void cacPanel[i].offsetWidth;
            cacPanel[i].classList.add('admin-panel-fade');
        } else {
            cacPanel[i].classList.add('d-none');
        }
    }

    var cacNutMenu = document.querySelectorAll('#menu-phan-he-quan-tri .admin-nav-btn');
    for (var j = 0; j < cacNutMenu.length; j++) {
        var maNut = cacNutMenu[j].getAttribute('data-phan-he');
        if (maNut === maPhanHe) {
            cacNutMenu[j].classList.add('active');
            cacNutMenu[j].setAttribute('aria-current', 'page');
        } else {
            cacNutMenu[j].classList.remove('active');
            cacNutMenu[j].removeAttribute('aria-current');
        }
    }

    var oBreadcrumb = document.getElementById('breadcrumb-phan-he-hien-tai');
    if (oBreadcrumb) {
        oBreadcrumb.textContent = TEN_PHAN_HE[maPhanHe];
    }

    dongSidebarMobile();
}

function dongSidebarMobile() {
    var sidebar = document.getElementById('thanh-ben-quan-tri');
    var backdrop = document.getElementById('lop-phu-sidebar-quan-tri');
    if (sidebar) sidebar.classList.remove('admin-sidebar-mobile-open');
    if (backdrop) backdrop.classList.remove('show');
}

function lamMoiBangDieuKhienQuanTri() {
    capNhatDanhMucTrongFormVaBoLoc();
    hienThiThongKeVaBieuDoQuanTri();
    hienThiBangQuanLyKhoaHoc();
    hienThiBangQuanLyDonHang();
    hienThiBangQuanLyNguoiDung();
    hienThiBangQuanLyDanhMuc();
    hienThiBangQuanLyMaGiamGia();
    hienThiBangQuanLyDanhGia();
    hienThiBangQuanLyLienHe();
    hienThiPhanHeThongKe();
}

function capNhatDanhMucTrongFormVaBoLoc() {
    var danhMucMo = layDanhMucDangMo();
    var tatCaDanhMuc = layTatCaDanhMuc();
    var boLocDM = document.getElementById('loc-danh-muc-khoa-hoc-admin');
    var formDM = document.getElementById('nhap-danh-muc-khoa-hoc');

    if (boLocDM) {
        var giaTriCu = boLocDM.value || 'ALL';
        var htmlLoc = '<option value="ALL">Tất cả danh mục</option>';
        for (var i = 0; i < tatCaDanhMuc.length; i++) {
            var ten = maHoaHTML(tatCaDanhMuc[i].name);
            htmlLoc += '<option value="' + ten + '">' + ten + '</option>';
        }
        boLocDM.innerHTML = htmlLoc;
        boLocDM.value = giaTriCu;
        if (!boLocDM.value) boLocDM.value = 'ALL';
    }

    if (formDM) {
        var giaTriForm = formDM.value;
        var htmlForm = '';
        for (var j = 0; j < danhMucMo.length; j++) {
            var tenMo = maHoaHTML(danhMucMo[j].name);
            htmlForm += '<option value="' + tenMo + '">' + tenMo + '</option>';
        }
        formDM.innerHTML = htmlForm;
        if (giaTriForm) formDM.value = giaTriForm;
    }
}

/* =========================================================================
   PHAN HE 1: DASHBOARD TONG QUAN, KPI, BIEU DO SVG DONG
   ========================================================================= */
var kyDoanhThuDangChon = 'day';
var hienDuongKyTruoc = true;

function dinhDangTienNganGon(soTien) {
    var val = Number(soTien || 0);
    if (val <= 0) return '0';
    if (val >= 1000000) {
        var tr = (val / 1000000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
        return tr + 'tr';
    }
    if (val >= 1000) {
        return Math.round(val / 1000) + 'k';
    }
    return val + 'đ';
}

function chuanHoaDauNgay(ngay) {
    if (!(ngay instanceof Date) || isNaN(ngay.getTime())) return null;
    return new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate());
}

function tinhSoNgayLech(ngayMoc, ngaySoSanh) {
    var a = chuanHoaDauNgay(ngayMoc);
    var b = chuanHoaDauNgay(ngaySoSanh);
    if (!a || !b) return null;
    return Math.round((a.getTime() - b.getTime()) / 86400000);
}

function layNgayDonHangHopLe(don) {
    if (!don) return null;
    if (don.dateISO && /^\d{4}-\d{2}-\d{2}/.test(String(don.dateISO))) {
        var phan = String(don.dateISO).slice(0, 10).split('-');
        var dIso = new Date(Number(phan[0]), Number(phan[1]) - 1, Number(phan[2]));
        if (!isNaN(dIso.getTime())) return dIso;
    }
    if (don.createdAt) {
        var chuoi = String(don.createdAt);
        var khopVN = chuoi.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (khopVN) {
            var dVN = new Date(Number(khopVN[3]), Number(khopVN[2]) - 1, Number(khopVN[1]));
            if (!isNaN(dVN.getTime())) return dVN;
        }
        var dThu = new Date(chuoi);
        if (!isNaN(dThu.getTime())) return chuanHoaDauNgay(dThu);
    }
    return null;
}

// Chuẩn hóa tài chính từng đơn hàng (1 nguồn sự thật duy nhất cho Tổng quan, Biểu đồ, Thống kê & CSV)
/*
  Chuẩn hóa số liệu kế toán cho 1 đơn hàng:
  - Luôn đảm bảo đẳng thức chính xác đến từng 1đ: tamTinhGop - tienGiam === thucThuThuan.
  - Tự động loại đơn pending trùng nếu học viên đã sở hữu toàn bộ khóa học trong đơn.
*/
function tinhTaiChinhDonHangChuan(don, danhSachTatCaDon) {
    if (!don) {
        return { trangThaiKeToan: 'cancelled', hopLeDoanhThu: false, laDonChoThuc: false, tamTinhGop: 0, tienGiam: 0, thucThuThuan: 0, maGiamGia: '' };
    }
    var items = Array.isArray(don.items) ? don.items : [];
    var tongTuMon = 0;
    for (var i = 0; i < items.length; i++) {
        var mon = items[i];
        if (!mon) continue;
        var sl = Math.max(1, Math.round(Number(mon.quantity || 1)));
        var donGia = Math.max(0, Math.round(Number(mon.salePrice !== undefined ? mon.salePrice : (mon.price || 0))));
        tongTuMon += donGia * sl;
    }

    var tamTinhGop = (don.subtotalAmount !== undefined && don.subtotalAmount !== null && !isNaN(Number(don.subtotalAmount)) && Number(don.subtotalAmount) >= 0)
        ? Math.round(Number(don.subtotalAmount))
        : tongTuMon;
    var tienGiamTho = (!isNaN(Number(don.discountAmount)) && Number(don.discountAmount) > 0)
        ? Math.round(Number(don.discountAmount))
        : 0;
    var thucThuThuan = (don.totalAmount !== undefined && don.totalAmount !== null && !isNaN(Number(don.totalAmount)) && Number(don.totalAmount) >= 0)
        ? Math.round(Number(don.totalAmount))
        : Math.max(0, tamTinhGop - Math.min(tamTinhGop, tienGiamTho));
    if (tamTinhGop < thucThuThuan) {
        tamTinhGop = thucThuThuan + tienGiamTho;
    }
    var tienGiam = Math.max(0, tamTinhGop - thucThuThuan);

    var tt = String(don.orderStatus || '').trim().toLowerCase();
    var hopLe = kiemTraTrangThaiDonHopLe(don);
    var laDonChoThuc = false;
    var trangThaiKeToan = 'cancelled';
    if (hopLe) {
        trangThaiKeToan = 'paid';
    } else if (tt === 'pending') {
        var daSoHuuHet = (typeof kiemTraHocVienDaSoHuuHetDon === 'function')
            ? kiemTraHocVienDaSoHuuHetDon(don, danhSachTatCaDon)
            : false;
        if (daSoHuuHet) {
            trangThaiKeToan = 'cancelled';
        } else {
            trangThaiKeToan = 'pending';
            laDonChoThuc = true;
        }
    } else {
        trangThaiKeToan = 'cancelled';
    }

    var maGiamGia = String(don.discountCode || don.couponCode || '').trim().toUpperCase();
    return {
        trangThaiKeToan: trangThaiKeToan,
        hopLeDoanhThu: hopLe,
        laDonChoThuc: laDonChoThuc,
        tamTinhGop: tamTinhGop,
        tienGiam: tienGiam,
        thucThuThuan: thucThuThuan,
        maGiamGia: maGiamGia
    };
}

// Phân bổ doanh thu thuần của 1 đơn hàng xuống từng khóa học theo thuật toán Largest Remainder (tổng phân bổ === thucThuThuan đến từng 1 đồng)
function phanBoDoanhThuTheoMonChuan(don, thucThuThuan) {
    var items = (don && Array.isArray(don.items)) ? don.items : [];
    var ketQua = [];
    if (items.length === 0) return ketQua;

    var mucThucThu = Math.max(0, Math.round(Number(thucThuThuan || 0)));
    var tongGiaCoPhi = 0;
    var danhSachTinh = [];
    for (var i = 0; i < items.length; i++) {
        var it = items[i] || {};
        var sl = Math.max(1, Math.round(Number(it.quantity || 1)));
        var donGia = Math.max(0, Math.round(Number(it.salePrice !== undefined ? it.salePrice : (it.price || 0))));
        var giaMon = donGia * sl;
        tongGiaCoPhi += giaMon;
        danhSachTinh.push({ index: i, item: it, qty: sl, giaMon: giaMon, phanNguyen: 0, phanDuThapPhan: 0 });
    }

    if (mucThucThu <= 0 || tongGiaCoPhi <= 0) {
        for (var z = 0; z < danhSachTinh.length; z++) {
            ketQua.push({ item: danhSachTinh[z].item, qty: danhSachTinh[z].qty, doanhThu: 0 });
        }
        return ketQua;
    }

    var tongDaPhanBo = 0;
    var chiSoCoPhi = [];
    for (var j = 0; j < danhSachTinh.length; j++) {
        if (danhSachTinh[j].giaMon > 0) {
            var giaTriChinhXac = (danhSachTinh[j].giaMon * mucThucThu) / tongGiaCoPhi;
            var phanNguyen = Math.floor(giaTriChinhXac);
            danhSachTinh[j].phanNguyen = phanNguyen;
            danhSachTinh[j].phanDuThapPhan = giaTriChinhXac - phanNguyen;
            tongDaPhanBo += phanNguyen;
            chiSoCoPhi.push(danhSachTinh[j]);
        }
    }

    var soDongDu = mucThucThu - tongDaPhanBo;
    if (soDongDu > 0 && chiSoCoPhi.length > 0) {
        chiSoCoPhi.sort(function(a, b) {
            return (b.phanDuThapPhan - a.phanDuThapPhan) || (b.giaMon - a.giaMon) || (a.index - b.index);
        });
        for (var r = 0; r < soDongDu; r++) {
            chiSoCoPhi[r % chiSoCoPhi.length].phanNguyen += 1;
        }
    }

    for (var k = 0; k < danhSachTinh.length; k++) {
        ketQua.push({ item: danhSachTinh[k].item, qty: danhSachTinh[k].qty, doanhThu: danhSachTinh[k].phanNguyen });
    }
    return ketQua;
}

function dinhDangTangTruongChuan(hienTai, kyTruoc, nhanSoSanh) {
    var duoi = nhanSoSanh || 'so với kỳ trước';
    if (kyTruoc > 0) {
        var tyLe = ((hienTai - kyTruoc) / kyTruoc) * 100;
        var tyLeHienThi = Math.abs(tyLe) < 10 && Math.abs(tyLe) > 0 ? Math.abs(tyLe).toFixed(1) : String(Math.round(Math.abs(tyLe)));
        var lopMau = tyLe >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold';
        var dau = tyLe >= 0 ? '↑ Tăng ' : '↓ Giảm ';
        return '<span class="' + lopMau + '">' + dau + tyLeHienThi + '%</span> <span class="text-muted">' + maHoaHTML(duoi) + '</span>';
    }
    if (hienTai > 0) {
        return '<span class="text-success fw-semibold">Mới phát sinh</span> <span class="text-muted">(kỳ trước 0đ)</span>';
    }
    return '<span class="text-muted">0% ' + maHoaHTML(duoi) + '</span>';
}

function veSparklineSVG(mangGiaTri, mau, idGrad, nhanNgay, laTien) {
    if (!Array.isArray(mangGiaTri) || mangGiaTri.length === 0) {
        return '';
    }
    var w = 132;
    var h = 46;
    var maxVal = 0;
    for (var i = 0; i < mangGiaTri.length; i++) {
        if (mangGiaTri[i] > maxVal) maxVal = mangGiaTri[i];
    }
    var chia = maxVal > 0 ? maxVal : 1;
    var diem = [];
    var coords = [];
    for (var j = 0; j < mangGiaTri.length; j++) {
        var x = mangGiaTri.length > 1 ? (j * (w - 12) / (mangGiaTri.length - 1)) + 6 : w / 2;
        var y = maxVal > 0 ? (h - 7 - ((mangGiaTri[j] / chia) * (h - 14))) : (h - 7);
        diem.push(x.toFixed(1) + ',' + y.toFixed(1));
        coords.push({ x: x, y: y, v: mangGiaTri[j] });
    }
    var yDay = (h - 5).toFixed(1);
    var xDau = coords[0].x.toFixed(1);
    var last = coords[coords.length - 1];
    var gradId = idGrad || 'spGrad';
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-100" role="img" aria-label="Biểu đồ 30 ngày gần nhất">';
    svg += '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + mau + '" stop-opacity="0.26"></stop><stop offset="100%" stop-color="' + mau + '" stop-opacity="0.02"></stop></linearGradient></defs>';
    if (coords.length > 1) {
        svg += '<polygon fill="url(#' + gradId + ')" points="' + xDau + ',' + yDay + ' ' + diem.join(' ') + ' ' + last.x.toFixed(1) + ',' + yDay + '"></polygon>';
        svg += '<polyline fill="none" stroke="' + mau + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="' + diem.join(' ') + '"></polyline>';
    }
    svg += '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="3.2" fill="#FFFFFF" stroke="' + mau + '" stroke-width="2"></circle>';
    var stepW = w / coords.length;
    for (var k = 0; k < coords.length; k++) {
        var ngayText = (Array.isArray(nhanNgay) && nhanNgay[k]) ? nhanNgay[k] : ('Ngày ' + (k + 1));
        var valText = laTien ? dinhDangTienVND(coords[k].v) : (coords[k].v + ' đơn');
        svg += '<rect x="' + (k * stepW).toFixed(1) + '" y="0" width="' + stepW.toFixed(1) + '" height="' + h + '" fill="transparent"><title>' + maHoaHTML(ngayText + ': ' + valText) + '</title></rect>';
    }
    svg += '</svg>';
    svg += '<div class="text-center text-muted lh-1 mt-1"><small>30 ngày gần nhất</small></div>';
    return svg;
}

/*
  Tổng hợp toàn bộ KPI Dashboard Admin:
  - Tách bạch rõ số liệu kỳ 30 ngày gần nhất và tổng lũy kế toàn thời gian.
  - Đảm bảo tổng đơn 30 ngày = hoàn thành + chờ đối soát + hủy/đóng và đồng bộ sparkline 30 ngày.
*/
function hienThiThongKeVaBieuDoQuanTri() {
    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var danhSachDanhMuc = layTatCaDanhMuc();
    var danhSachNguoiDung = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true).duLieu;
    var danhSachDonHang = layTatCaDonHang();
    var danhSachLienHe = layTatCaLienHe();

    var homNay = chuanHoaDauNgay(new Date());
    var doanhThuTong = 0;
    var doanhThuGopTong = 0;
    var tongGiamVoucher = 0;
    var doanhThu30Ngay = 0;
    var doanhThuGop30Ngay = 0;
    var tongGiamVoucher30Ngay = 0;
    var doanhThu30NgayTruoc = 0;
    var donHoanThanh = 0;
    var don30Ngay = 0;
    var don30HoanThanh = 0;
    var don30ChoTT = 0;
    var don30Huy = 0;
    var don30NgayTruoc = 0;
    var donHuy = 0;
    var donChoTT = 0;
    var tienChoTT = 0;
    var chuoi30NgayDT = [];
    var chuoi30NgayDon = [];
    var chuoi30NgayNhan = [];
    for (var s = 29; s >= 0; s--) {
        var d30 = new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate() - s);
        chuoi30NgayDT.push(0);
        chuoi30NgayDon.push(0);
        chuoi30NgayNhan.push(('0' + d30.getDate()).slice(-2) + '/' + ('0' + (d30.getMonth() + 1)).slice(-2));
    }

    for (var i = 0; i < danhSachDonHang.length; i++) {
        var don = danhSachDonHang[i];
        var ngayDon = layNgayDonHangHopLe(don);
        var lechNgay = tinhSoNgayLech(homNay, ngayDon);
        var trong30Ngay = (lechNgay !== null && lechNgay >= 0 && lechNgay < 30);
        var trong30NgayTruoc = (lechNgay !== null && lechNgay >= 30 && lechNgay < 60);
        var tc = tinhTaiChinhDonHangChuan(don, danhSachDonHang);

        if (trong30Ngay) don30Ngay += 1;
        else if (trong30NgayTruoc) don30NgayTruoc += 1;

        if (tc.laDonChoThuc) {
            donChoTT += 1;
            tienChoTT += tc.thucThuThuan;
            if (trong30Ngay) don30ChoTT += 1;
        } else if (tc.trangThaiKeToan === 'cancelled') {
            donHuy += 1;
            if (trong30Ngay) don30Huy += 1;
        } else if (tc.hopLeDoanhThu) {
            donHoanThanh += 1;
            doanhThuTong += tc.thucThuThuan;
            doanhThuGopTong += tc.tamTinhGop;
            tongGiamVoucher += tc.tienGiam;
            if (trong30Ngay) {
                don30HoanThanh += 1;
                doanhThu30Ngay += tc.thucThuThuan;
                doanhThuGop30Ngay += tc.tamTinhGop;
                tongGiamVoucher30Ngay += tc.tienGiam;
            } else if (trong30NgayTruoc) {
                doanhThu30NgayTruoc += tc.thucThuThuan;
            }
        }

        if (trong30Ngay) {
            var idx = 29 - lechNgay;
            chuoi30NgayDon[idx] += 1;
            if (tc.hopLeDoanhThu) chuoi30NgayDT[idx] += tc.thucThuThuan;
        }
    }

    var khoaDangMo = 0;
    var khoaTamAn = 0;
    for (var c = 0; c < danhSachKhoaHoc.length; c++) {
        if (kiemTraKhoaHocDangMo(danhSachKhoaHoc[c])) khoaDangMo += 1;
        else khoaTamAn += 1;
    }

    var dmHienThi = 0;
    for (var d = 0; d < danhSachDanhMuc.length; d++) {
        if (danhSachDanhMuc[d] && danhSachDanhMuc[d].status !== 'hidden') dmHienThi += 1;
    }

    var tongHocVien = 0;
    var hvHoatDong = 0;
    var hvBiKhoa = 0;
    for (var u = 0; u < danhSachNguoiDung.length; u++) {
        if (danhSachNguoiDung[u] && danhSachNguoiDung[u].role !== 'admin') {
            tongHocVien += 1;
            if (kiemTraTaiKhoanBiKhoa(danhSachNguoiDung[u])) hvBiKhoa += 1;
            else hvHoatDong += 1;
        }
    }

    var ganText = function(id, val) { var o = document.getElementById(id); if (o) o.textContent = val; };
    ganText('thong-ke-doanh-thu-30ngay', dinhDangTienVND(doanhThu30Ngay));
    ganText('thong-ke-doanh-thu-tong', dinhDangTienVND(doanhThuTong));
    var chiTietDT = '30 ngày: ' + don30HoanThanh + ' đơn thanh toán · Gộp ' + dinhDangTienVND(doanhThuGop30Ngay) + ' · Giảm -' + dinhDangTienVND(tongGiamVoucher30Ngay) +
        ' | Lũy kế (' + donHoanThanh + ' đơn): Gộp ' + dinhDangTienVND(doanhThuGopTong) + ' · Giảm -' + dinhDangTienVND(tongGiamVoucher);
    if (donChoTT > 0) {
        chiTietDT += ' · Chờ đối soát ' + dinhDangTienVND(tienChoTT) + ' (' + donChoTT + ' đơn)';
    }
    ganText('thong-ke-don-hoan-thanh', chiTietDT);
    ganText('thong-ke-tong-don-hang', String(don30Ngay));
    ganText('thong-ke-don-hang-phu', 'Tổng lũy kế: ' + danhSachDonHang.length + ' (' + donHoanThanh + ' hoàn thành · ' + donChoTT + ' chờ · ' + donHuy + ' hủy/đóng)');
    ganText('thong-ke-don-huy', '30 ngày: ' + don30HoanThanh + ' hoàn thành · ' + don30ChoTT + ' chờ đối soát · ' + don30Huy + ' hủy/đóng');
    ganText('thong-ke-don-cho-thanh-toan', String(donChoTT));
    ganText('thong-ke-tien-cho-thanh-toan', dinhDangTienVND(tienChoTT) + ' chuyển khoản chưa nhận');
    ganText('thong-ke-tong-khoa-hoc', String(danhSachKhoaHoc.length));
    ganText('thong-ke-khoa-hoc-phu', khoaDangMo + ' mở bán · ' + khoaTamAn + ' ẩn/nháp');
    ganText('thong-ke-tong-danh-muc', String(danhSachDanhMuc.length));
    ganText('thong-ke-danh-muc-phu', dmHienThi + ' đang hiển thị');
    ganText('thong-ke-tong-nguoi-dung', String(tongHocVien));
    ganText('thong-ke-nguoi-dung-phu', hvHoatDong + ' hoạt động · ' + hvBiKhoa + ' bị khóa');

    var ganTangTruongKpi = function(id, hienTai, kyTruoc) {
        var o = document.getElementById(id);
        if (!o) return;
        o.className = 'small border-top pt-2 mt-2';
        o.innerHTML = dinhDangTangTruongChuan(hienTai, kyTruoc, 'so với 30 ngày trước');
    };
    ganTangTruongKpi('thong-ke-tang-truong-doanh-thu', doanhThu30Ngay, doanhThu30NgayTruoc);
    ganTangTruongKpi('thong-ke-tang-truong-don-hang', don30Ngay, don30NgayTruoc);

    var spDT = document.getElementById('sparkline-doanh-thu');
    if (spDT) spDT.innerHTML = veSparklineSVG(chuoi30NgayDT, '#329DD2', 'spGradDT', chuoi30NgayNhan, true);
    var spDon = document.getElementById('sparkline-don-hang');
    if (spDon) spDon.innerHTML = veSparklineSVG(chuoi30NgayDon, '#198754', 'spGradDon', chuoi30NgayNhan, false);

    hienThiDoanhThuTheoKy(danhSachDonHang, kyDoanhThuDangChon);
    hienThiDonTheoTrangThaiSVG(danhSachDonHang);
    hienThiKhoaHocBanChayNhat(danhSachKhoaHoc, danhSachDonHang);
    hienThiKhoaHocTamAn(danhSachKhoaHoc);
    hienThiKhoaHocCanKichCau(danhSachKhoaHoc, danhSachDonHang);
    hienThiDonHangGanDay(danhSachDonHang);
    hienThiDanhGiaGanDay();
    capNhatThongBaoVaHuyHieuAdmin(danhSachLienHe);
}

function veBieuDoDoanhThuSVG(nhan, giaTriHienTai, giaTriKyTruoc) {
    var W = 960;
    var H = 260;
    var L = 58;
    var R = 20;
    var T = 28;
    var B = 34;

    var mangKyTruoc = Array.isArray(giaTriKyTruoc) ? giaTriKyTruoc : [];
    var maxKy = 0;
    var viTriCaoNhat = -1;
    var maxTong = 0;
    var i;
    for (i = 0; i < giaTriHienTai.length; i++) {
        var val = Number(giaTriHienTai[i] || 0);
        var valTruoc = Number(mangKyTruoc[i] || 0);
        if (val > maxKy) {
            maxKy = val;
            viTriCaoNhat = i;
        }
        if (val > maxTong) maxTong = val;
        if (valTruoc > maxTong) maxTong = valTruoc;
    }

    var maxVal = Math.max(100000, maxTong);
    var dinhTruc = Math.ceil((maxVal * 1.16) / 100000) * 100000;
    if (dinhTruc <= 0) dinhTruc = 500000;

    var plotW = W - L - R;
    var plotH = H - T - B;
    var gw = plotW / nhan.length;
    var barW = Math.max(10, Math.min(32, gw * 0.56));
    var yDayNum = T + plotH;

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="admin-svg-chart admin-chart-t" role="img" aria-label="Biểu đồ cột doanh thu kỳ này kết hợp đường nét đứt kỳ trước">';
    svg += '<defs>';
    svg += '  <linearGradient id="eduBarGrad" x1="0" y1="0" x2="0" y2="1">';
    svg += '    <stop offset="0%" stop-color="#5BBCE8" stop-opacity="0.92"></stop>';
    svg += '    <stop offset="100%" stop-color="#247FAD" stop-opacity="0.96"></stop>';
    svg += '  </linearGradient>';
    svg += '  <linearGradient id="eduBarGradActive" x1="0" y1="0" x2="0" y2="1">';
    svg += '    <stop offset="0%" stop-color="#329DD2"></stop>';
    svg += '    <stop offset="100%" stop-color="#14587A"></stop>';
    svg += '  </linearGradient>';
    svg += '</defs>';

    for (var g = 0; g <= 3; g++) {
        var yGrid = T + plotH * (1 - g / 3);
        var valGrid = Math.round((dinhTruc * g) / 3);
        svg += '<line class="admin-chart-gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + yGrid.toFixed(1) + '" y2="' + yGrid.toFixed(1) + '"></line>';
        svg += '<text x="' + (L - 8) + '" y="' + (yGrid + 4).toFixed(1) + '" text-anchor="end">' + dinhDangTienNganGon(valGrid) + '</text>';
    }

    // Các cột doanh thu kỳ hiện tại (bo tròn góc trên, gradient xanh thương hiệu)
    var buocNhan = nhan.length > 14 ? 2 : 1;
    for (var k = 0; k < nhan.length; k++) {
        var dtNgay = Number(giaTriHienTai[k] || 0);
        var dtTruocK = Number(mangKyTruoc[k] || 0);
        var cx = L + gw * k + gw / 2;
        var cy = yDayNum - (plotH * dtNgay / dinhTruc);
        var cyTruoc = dtTruocK > 0 ? (yDayNum - (plotH * dtTruocK / dinhTruc)) : (yDayNum - 1.5);
        var laCotCuoi = k === nhan.length - 1;

        svg += '<g class="admin-svg-bar">';
        if (dtNgay > 0) {
            var bx = L + gw * k + (gw - barW) / 2;
            var bh = Math.max(4, (plotH * dtNgay) / dinhTruc);
            var by = yDayNum - bh;
            var fillCot = (k === viTriCaoNhat || laCotCuoi) ? 'url(#eduBarGradActive)' : 'url(#eduBarGrad)';
            svg += '  <rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + fillCot + '"></rect>';
            if (k === viTriCaoNhat) {
                var neoChu = cx < L + 35 ? 'start' : (cx > W - R - 35 ? 'end' : 'middle');
                svg += '  <text x="' + cx.toFixed(1) + '" y="' + Math.max(14, by - 7).toFixed(1) + '" text-anchor="' + neoChu + '" font-size="10.5" font-weight="700" fill="#0F172A">' + dinhDangTienNganGon(dtNgay) + '</text>';
            }
        }
        if (buocNhan === 1 || (k % buocNhan === 0 && k < nhan.length - 2) || laCotCuoi) {
            svg += '  <text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10">' + maHoaHTML(nhan[k]) + '</text>';
        }
        svg += '  <rect class="vung-re-chuot-dt" x="' + (L + gw * k).toFixed(1) + '" y="' + T + '" width="' + gw.toFixed(1) + '" height="' + plotH + '" fill="transparent" data-vi-tri="' + k + '" data-cx="' + cx.toFixed(1) + '" data-cy="' + cy.toFixed(1) + '" data-cy-truoc="' + cyTruoc.toFixed(1) + '"></rect>';
        svg += '</g>';
    }

    // Nhóm đường nét đứt so sánh kỳ trước (vẽ ở lớp trên cùng màu cam nổi bật kèm chấm tròn các mốc có doanh thu)
    var diemTruoc = [];
    var chamTruoc = '';
    var maxKyTruoc = 0;
    var idxMaxKyTruoc = -1;
    var pxMaxTruoc = 0;
    var pyMaxTruoc = 0;
    for (var p = 0; p < nhan.length; p++) {
        var dtTruoc = Number(mangKyTruoc[p] || 0);
        var px = L + gw * p + gw / 2;
        var py = dtTruoc > 0 ? (yDayNum - (plotH * dtTruoc / dinhTruc)) : (yDayNum - 1.5);
        diemTruoc.push(px.toFixed(1) + ',' + py.toFixed(1));
        if (dtTruoc > 0) {
            chamTruoc += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.2" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.8"></circle>';
            if (dtTruoc > maxKyTruoc) {
                maxKyTruoc = dtTruoc;
                idxMaxKyTruoc = p;
                pxMaxTruoc = px;
                pyMaxTruoc = py;
            }
        }
    }
    if (diemTruoc.length > 1) {
        svg += '<g id="duong-doanh-thu-ky-truoc" visibility="' + (hienDuongKyTruoc ? 'visible' : 'hidden') + '" pointer-events="none">';
        svg += '  <polyline fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round" points="' + diemTruoc.join(' ') + '"></polyline>';
        svg += chamTruoc;
        if (idxMaxKyTruoc >= 0 && maxKyTruoc > 0) {
            var neoTruoc = pxMaxTruoc < L + 45 ? 'start' : (pxMaxTruoc > W - R - 45 ? 'end' : 'middle');
            svg += '  <text x="' + pxMaxTruoc.toFixed(1) + '" y="' + Math.max(14, pyMaxTruoc - 8).toFixed(1) + '" text-anchor="' + neoTruoc + '" font-size="10" font-weight="700" fill="#B45309">Kỳ trước: ' + dinhDangTienNganGon(maxKyTruoc) + '</text>';
        }
        svg += '</g>';
    }

    svg += '<line id="duong-dong-doanh-thu" x1="0" x2="0" y1="' + T + '" y2="' + yDayNum + '" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 3" visibility="hidden" pointer-events="none"></line>';
    svg += '<line id="duong-ngang-doanh-thu" x1="' + L + '" x2="' + (W - R) + '" y1="0" y2="0" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" visibility="hidden" pointer-events="none"></line>';
    svg += '<circle id="diem-chon-doanh-thu" cx="0" cy="0" r="5.5" fill="#1D6E99" stroke="#FFFFFF" stroke-width="2.5" visibility="hidden" pointer-events="none"></circle>';
    svg += '<circle id="diem-chon-ky-truoc" cx="0" cy="0" r="5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2" visibility="hidden" pointer-events="none"></circle>';
    svg += '<g id="tooltip-doanh-thu" visibility="hidden" pointer-events="none">';
    svg += '  <rect x="0" y="0" width="242" height="82" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"></rect>';
    svg += '  <text id="tt-dt-ngay" x="12" y="20" font-size="11" font-weight="700" fill="#0F172A"></text>';
    svg += '  <text id="tt-dt-phatsinh" x="12" y="38" font-size="11" font-weight="700" fill="#1D6E99"></text>';
    svg += '  <text id="tt-dt-tichluy" x="12" y="55" font-size="10.5" font-weight="600" fill="#B45309"></text>';
    svg += '  <text id="tt-dt-chenhlech" x="12" y="72" font-size="10" font-weight="600" fill="#475569"></text>';
    svg += '</g>';
    svg += '</svg>';
    return svg;
}

function ganTuongTacBieuDoDoanhThu(khung, nhanDayDu, giaTri, soDonTheoCot, giaTriKyTruoc) {
    var mangKyTruoc = Array.isArray(giaTriKyTruoc) ? giaTriKyTruoc : [];
    var duongDong = document.getElementById('duong-dong-doanh-thu');
    var duongNgang = document.getElementById('duong-ngang-doanh-thu');
    var diemChon = document.getElementById('diem-chon-doanh-thu');
    var diemChonTruoc = document.getElementById('diem-chon-ky-truoc');
    var tooltip = document.getElementById('tooltip-doanh-thu');
    var ttNgay = document.getElementById('tt-dt-ngay');
    var ttPhatSinh = document.getElementById('tt-dt-phatsinh');
    var ttTichLuy = document.getElementById('tt-dt-tichluy');
    var ttChenhLech = document.getElementById('tt-dt-chenhlech');
    if (!tooltip || !duongDong || !diemChon) return;

    var cacVung = khung.querySelectorAll('.vung-re-chuot-dt');
    for (var j = 0; j < cacVung.length; j++) {
        cacVung[j].addEventListener('mouseenter', function() {
            var idx = Number(this.getAttribute('data-vi-tri'));
            var cx = Number(this.getAttribute('data-cx'));
            var cy = Number(this.getAttribute('data-cy'));
            var cyTruoc = Number(this.getAttribute('data-cy-truoc'));
            duongDong.setAttribute('x1', cx);
            duongDong.setAttribute('x2', cx);
            duongDong.setAttribute('visibility', 'visible');
            if (duongNgang) {
                duongNgang.setAttribute('y1', cy);
                duongNgang.setAttribute('y2', cy);
                duongNgang.setAttribute('visibility', 'visible');
            }
            diemChon.setAttribute('cx', cx);
            diemChon.setAttribute('cy', cy);
            diemChon.setAttribute('visibility', 'visible');
            if (diemChonTruoc) {
                diemChonTruoc.setAttribute('cx', cx);
                diemChonTruoc.setAttribute('cy', cyTruoc);
                diemChonTruoc.setAttribute('visibility', hienDuongKyTruoc ? 'visible' : 'hidden');
            }

            var valNay = Number(giaTri[idx] || 0);
            var valTruoc = Number(mangKyTruoc[idx] || 0);
            var hieu = valNay - valTruoc;
            if (ttNgay) ttNgay.textContent = (nhanDayDu[idx] || '') + ' (' + (soDonTheoCot[idx] || 0) + ' đơn)';
            if (ttPhatSinh) ttPhatSinh.textContent = 'Kỳ này: ' + dinhDangTienVND(valNay);
            if (ttTichLuy) ttTichLuy.textContent = 'Kỳ trước: ' + dinhDangTienVND(valTruoc);
            if (ttChenhLech) {
                if (hieu > 0) {
                    ttChenhLech.textContent = 'Chênh lệch: +' + dinhDangTienVND(hieu) + (valTruoc > 0 ? ' (+' + Math.round((hieu / valTruoc) * 100) + '%)' : ' (mới phát sinh)');
                    ttChenhLech.setAttribute('fill', '#16A34A');
                } else if (hieu < 0) {
                    ttChenhLech.textContent = 'Chênh lệch: -' + dinhDangTienVND(Math.abs(hieu)) + (valTruoc > 0 ? ' (-' + Math.round((Math.abs(hieu) / valTruoc) * 100) + '%)' : '');
                    ttChenhLech.setAttribute('fill', '#DC2626');
                } else {
                    ttChenhLech.textContent = 'Chênh lệch: 0đ (bằng kỳ trước)';
                    ttChenhLech.setAttribute('fill', '#64748B');
                }
            }

            var tx = cx + 12;
            if (tx + 246 > 950) tx = cx - 254;
            var ty = Math.max(8, Math.min(168, cy - 40));
            tooltip.setAttribute('transform', 'translate(' + tx.toFixed(1) + ',' + ty.toFixed(1) + ')');
            tooltip.setAttribute('visibility', 'visible');
        });
    }

    var svgEl = khung.querySelector('svg');
    if (svgEl) {
        svgEl.addEventListener('mouseleave', function() {
            duongDong.setAttribute('visibility', 'hidden');
            if (duongNgang) duongNgang.setAttribute('visibility', 'hidden');
            diemChon.setAttribute('visibility', 'hidden');
            if (diemChonTruoc) diemChonTruoc.setAttribute('visibility', 'hidden');
            tooltip.setAttribute('visibility', 'hidden');
        });
    }
}

function hienThiDoanhThuTheoKy(danhSachDonHang, ky) {
    var khung = document.getElementById('bieu-do-doanh-thu-chi-tiet');
    if (!khung) return;

    var homNay = chuanHoaDauNgay(new Date());
    var nhan = [];
    var nhanDayDu = [];
    var giaTri = [];
    var giaTriGop = [];
    var giaTriGiam = [];
    var giaTriKyTruoc = [];
    var soDonTheoCot = [];
    var i;

    if (ky === 'week') {
        for (i = 7; i >= 0; i--) {
            nhan.push(i === 0 ? 'Tuần này' : 'Tuần -' + i);
            nhanDayDu.push(i === 0 ? 'Tuần này (7 ngày gần nhất)' : 'Cách đây ' + i + ' tuần');
            giaTri.push(0); giaTriGop.push(0); giaTriGiam.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else if (ky === 'quarter') {
        var namHT = homNay.getFullYear();
        for (i = 1; i <= 4; i++) {
            nhan.push('Q' + i + '/' + namHT);
            nhanDayDu.push('Quý ' + i + '/' + namHT);
            giaTri.push(0); giaTriGop.push(0); giaTriGiam.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else if (ky === 'year') {
        var namCuoi = homNay.getFullYear();
        for (i = 3; i >= 0; i--) {
            nhan.push(String(namCuoi - i));
            nhanDayDu.push('Năm ' + (namCuoi - i));
            giaTri.push(0); giaTriGop.push(0); giaTriGiam.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else {
        for (i = 29; i >= 0; i--) {
            var d = new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate() - i);
            var dd = d.getDate() < 10 ? '0' + d.getDate() : d.getDate();
            var mm = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : (d.getMonth() + 1);
            nhan.push(dd + '/' + mm);
            nhanDayDu.push(dd + '/' + mm + '/' + d.getFullYear());
            giaTri.push(0); giaTriGop.push(0); giaTriGiam.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    }

    var tongDT = 0;
    var tongKyTruoc = 0;
    var tongDon = 0;

    for (var j = 0; j < danhSachDonHang.length; j++) {
        var don = danhSachDonHang[j];
        var tc = tinhTaiChinhDonHangChuan(don, danhSachDonHang);
        if (!tc.hopLeDoanhThu) continue;
        var ngay = layNgayDonHangHopLe(don);
        var lech = tinhSoNgayLech(homNay, ngay);
        if (lech === null) continue;
        var tien = tc.thucThuThuan;
        var idx = -1;
        var idxTruoc = -1;

        if (ky === 'week') {
            var tuanLech = Math.floor(lech / 7);
            if (lech >= 0 && tuanLech < 8) idx = 7 - tuanLech;
            else if (tuanLech >= 8 && tuanLech < 16) idxTruoc = 15 - tuanLech;
        } else if (ky === 'quarter') {
            if (ngay.getFullYear() === homNay.getFullYear()) idx = Math.floor(ngay.getMonth() / 3);
            else if (ngay.getFullYear() === homNay.getFullYear() - 1) idxTruoc = Math.floor(ngay.getMonth() / 3);
        } else if (ky === 'year') {
            var namLech = homNay.getFullYear() - ngay.getFullYear();
            if (namLech >= 0 && namLech < 4) idx = 3 - namLech;
            else if (namLech >= 4 && namLech < 8) idxTruoc = 7 - namLech;
        } else {
            if (lech >= 0 && lech < 30) idx = 29 - lech;
            else if (lech >= 30 && lech < 60) idxTruoc = 59 - lech;
        }

        if (idx >= 0 && idx < giaTri.length) {
            giaTri[idx] += tien;
            giaTriGop[idx] += tc.tamTinhGop;
            giaTriGiam[idx] += tc.tienGiam;
            soDonTheoCot[idx] += 1;
            tongDT += tien;
            tongDon += 1;
        } else if (idxTruoc >= 0 && idxTruoc < giaTriKyTruoc.length) {
            giaTriKyTruoc[idxTruoc] += tien;
            tongKyTruoc += tien;
        }
    }

    var caoNhat = 0;
    var nhanCaoNhat = '';
    for (var k = 0; k < giaTri.length; k++) {
        if (giaTri[k] > caoNhat) {
            caoNhat = giaTri[k];
            nhanCaoNhat = nhanDayDu[k];
        }
    }

    var el;
    el = document.getElementById('dt-tong-ky'); if (el) el.textContent = dinhDangTienVND(tongDT);
    el = document.getElementById('dt-so-don-ky'); if (el) el.textContent = String(tongDon);
    el = document.getElementById('dt-trung-binh-ky'); if (el) el.textContent = dinhDangTienVND(tongDon > 0 ? Math.round(tongDT / tongDon) : 0);
    el = document.getElementById('dt-nhan-cao-nhat');
    if (el) el.textContent = ky === 'week' ? 'Tuần cao nhất' : (ky === 'quarter' ? 'Quý cao nhất' : (ky === 'year' ? 'Năm cao nhất' : 'Ngày cao nhất'));
    el = document.getElementById('dt-cao-nhat-ky'); if (el) el.textContent = dinhDangTienVND(caoNhat);
    el = document.getElementById('dt-ngay-cao-nhat'); if (el) el.textContent = caoNhat > 0 ? nhanCaoNhat : 'Chưa có đơn';

    var elTT = document.getElementById('dt-tang-truong-ky');
    if (elTT) {
        elTT.className = 'd-block';
        elTT.innerHTML = dinhDangTangTruongChuan(tongDT, tongKyTruoc, 'so với kỳ trước');
    }

    var nhanKhoang = document.getElementById('dt-nhan-khoang-ky');
    if (nhanKhoang) {
        var tenKhoang = ky === 'week' ? '8 tuần gần nhất' : (ky === 'quarter' ? '4 quý trong năm' : (ky === 'year' ? '4 năm gần nhất' : '30 ngày gần nhất'));
        var lopNutKyTruoc = hienDuongKyTruoc
            ? 'btn btn-sm btn-warning text-dark fw-semibold rounded-pill px-3 py-1'
            : 'btn btn-sm btn-outline-secondary rounded-pill px-3 py-1';
        var nhanNutKyTruoc = '<i class="bi bi-activity me-1"></i>So sánh kỳ trước: ' + dinhDangTienVND(tongKyTruoc);
        nhanKhoang.innerHTML = '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 w-100">' +
            '<span class="d-inline-flex align-items-center gap-3">' +
            '  <span><i class="bi bi-square-fill text-primary me-1"></i>' + tenKhoang + '</span>' +
            '  <span class="small text-muted"><span style="display:inline-block;width:16px;border-top:2.5px dashed #F59E0B;vertical-align:middle;margin-right:5px;"></span>Kỳ liền trước</span>' +
            '</span>' +
            '<button type="button" id="nut-bat-tat-ky-truoc" class="' + lopNutKyTruoc + '" aria-pressed="' + (hienDuongKyTruoc ? 'true' : 'false') + '" title="Bật hoặc tắt đường nét đứt màu cam đối chiếu doanh thu kỳ liền trước trên biểu đồ">' + nhanNutKyTruoc + '</button>' +
            '</div>';
        var nutBatTat = document.getElementById('nut-bat-tat-ky-truoc');
        if (nutBatTat) {
            nutBatTat.addEventListener('click', function() {
                hienDuongKyTruoc = !hienDuongKyTruoc;
                var duongKyTruoc = document.getElementById('duong-doanh-thu-ky-truoc');
                if (duongKyTruoc) {
                    duongKyTruoc.setAttribute('visibility', hienDuongKyTruoc ? 'visible' : 'hidden');
                }
                nutBatTat.className = hienDuongKyTruoc
                    ? 'btn btn-sm btn-warning text-dark fw-semibold rounded-pill px-3 py-1'
                    : 'btn btn-sm btn-outline-secondary rounded-pill px-3 py-1';
                nutBatTat.setAttribute('aria-pressed', hienDuongKyTruoc ? 'true' : 'false');
                if (hienDuongKyTruoc && tongKyTruoc === 0 && typeof hienThiThongBao === 'function') {
                    hienThiThongBao('Kỳ trước chưa có đơn hàng nào (0đ) — đường nét đứt đối chiếu đang hiển thị ở mức 0đ.', 'info');
                }
            });
        }
    }

    khung.innerHTML = veBieuDoDoanhThuSVG(nhan, giaTri, giaTriKyTruoc);
    ganTuongTacBieuDoDoanhThu(khung, nhanDayDu, giaTri, soDonTheoCot, giaTriKyTruoc);

    var khungBang = document.getElementById('khung-bang-doanh-thu');
    if (khungBang) {
        var tongGopBang = 0;
        var tongGiamBang = 0;
        var htmlBang = '<table class="table table-sm table-bordered mb-0 small"><thead class="table-light"><tr><th>Thời gian</th><th class="text-center">Số đơn</th><th class="text-end">Doanh thu gộp</th><th class="text-end">Giảm voucher</th><th class="text-end">Thực thu kỳ này</th><th class="text-end">Kỳ trước</th></tr></thead><tbody>';
        var coDong = false;
        for (var b = giaTri.length - 1; b >= 0; b--) {
            if (giaTri[b] === 0 && giaTriKyTruoc[b] === 0 && soDonTheoCot[b] === 0) continue;
            coDong = true;
            tongGopBang += giaTriGop[b];
            tongGiamBang += giaTriGiam[b];
            htmlBang += '<tr><td>' + maHoaHTML(nhanDayDu[b]) + '</td><td class="text-center">' + soDonTheoCot[b] + '</td><td class="text-end">' + dinhDangTienVND(giaTriGop[b]) + '</td><td class="text-end text-danger">-' + dinhDangTienVND(giaTriGiam[b]) + '</td><td class="text-end fw-bold text-primary">' + dinhDangTienVND(giaTri[b]) + '</td><td class="text-end text-muted">' + dinhDangTienVND(giaTriKyTruoc[b]) + '</td></tr>';
        }
        if (!coDong) {
            htmlBang += '<tr><td colspan="6" class="text-center text-muted py-3">Chưa có đơn hàng đã thanh toán trong kỳ này.</td></tr>';
        } else {
            htmlBang += '<tr class="table-light fw-bold"><td>Tổng cộng kỳ này</td><td class="text-center">' + tongDon + '</td><td class="text-end">' + dinhDangTienVND(tongGopBang) + '</td><td class="text-end text-danger">-' + dinhDangTienVND(tongGiamBang) + '</td><td class="text-end text-primary">' + dinhDangTienVND(tongDT) + '</td><td class="text-end text-muted">' + dinhDangTienVND(tongKyTruoc) + '</td></tr>';
        }
        htmlBang += '</tbody></table>';
        khungBang.innerHTML = htmlBang;
    }
}

function hienThiDonTheoTrangThaiSVG(danhSachDonHang) {
    var khung = document.getElementById('bieu-do-don-theo-trang-thai');
    if (!khung) return;

    var hoanThanh = 0;
    var choXacNhan = 0;
    var daHuy = 0;
    var hocTrucTiep = 0;
    var guiDiaChiKhac = 0;
    for (var i = 0; i < danhSachDonHang.length; i++) {
        var tcDon = tinhTaiChinhDonHangChuan(danhSachDonHang[i], danhSachDonHang);
        if (tcDon.trangThaiKeToan === 'paid') hoanThanh += 1;
        else if (tcDon.laDonChoThuc) choXacNhan += 1;
        else daHuy += 1;

        if (danhSachDonHang[i].recipientType === 'other') guiDiaChiKhac += 1;
        else hocTrucTiep += 1;
    }
    var tong = danhSachDonHang.length;
    if (tong === 0) {
        khung.innerHTML = '<div class="text-muted small py-4 text-center">Chưa có đơn hàng nào để thống kê trạng thái.</div>';
        return;
    }

    var muc = [
        { ten: 'Hoàn thành', sl: hoanThanh, mau: '#16A34A', lopCham: 'text-success' },
        { ten: 'Chờ xác nhận', sl: choXacNhan, mau: '#D97706', lopCham: 'text-warning' },
        { ten: 'Đã hủy', sl: daHuy, mau: '#DC2626', lopCham: 'text-danger' }
    ];
    var chuVi = 2 * Math.PI * 52;
    var offset = 0;
    var vongSVG = '';
    var chuThich = '';

    for (var j = 0; j < muc.length; j++) {
        var pt = Math.round((muc[j].sl / tong) * 100);
        var doDai = (muc[j].sl / tong) * chuVi;
        if (muc[j].sl > 0) {
            vongSVG += '<circle cx="70" cy="70" r="52" fill="none" stroke="' + muc[j].mau + '" stroke-width="18" stroke-dasharray="' + doDai.toFixed(1) + ' ' + chuVi.toFixed(1) + '" stroke-dashoffset="-' + offset.toFixed(1) + '" transform="rotate(-90 70 70)"></circle>';
            offset += doDai;
        }
        chuThich += '<div class="d-flex justify-content-between align-items-center small py-1 border-bottom"><div><i class="bi bi-circle-fill ' + muc[j].lopCham + ' me-2"></i>' + maHoaHTML(muc[j].ten) + '</div><div><strong>' + muc[j].sl + '</strong> <small class="text-muted">(' + pt + '%)</small></div></div>';
    }

    var ptTrucTiep = Math.round((hocTrucTiep / tong) * 100);
    var ptDiaChiKhac = 100 - ptTrucTiep;
    chuThich += '<div class="small fw-semibold text-secondary mt-3 mb-1">Hình thức nhận khóa học / tài liệu</div>';
    chuThich += '<div class="d-flex justify-content-between align-items-center small py-1 border-bottom"><div><i class="bi bi-laptop text-primary me-2"></i>Học trực tiếp</div><div><strong>' + hocTrucTiep + '</strong> <small class="text-muted">(' + ptTrucTiep + '%)</small></div></div>';
    chuThich += '<div class="d-flex justify-content-between align-items-center small py-1"><div><i class="bi bi-truck text-info me-2"></i>Gửi địa chỉ khác</div><div><strong>' + guiDiaChiKhac + '</strong> <small class="text-muted">(' + ptDiaChiKhac + '%)</small></div></div>';

    khung.innerHTML = '<div class="d-flex flex-wrap align-items-center gap-4">' +
        '<svg viewBox="0 0 140 140" class="admin-donut-svg" width="140" height="140" role="img" aria-label="Biểu đồ đơn theo trạng thái">' +
        '  <circle cx="70" cy="70" r="52" fill="none" stroke="#E2E8F0" stroke-width="18"></circle>' + vongSVG +
        '  <text x="70" y="68" text-anchor="middle" font-size="22" font-weight="700" fill="#0F172A">' + tong + '</text>' +
        '  <text x="70" y="86" text-anchor="middle" font-size="11" fill="#64748B">tổng đơn</text>' +
        '</svg>' +
        '<div class="flex-grow-1">' + chuThich + '</div></div>';
}

function hienThiKhoaHocBanChayNhat(danhSachKhoaHoc, danhSachDonHang) {
    var khung = document.getElementById('danh-sach-khoa-hoc-ban-chay');
    if (!khung) return;

    var banDoThucThu = {};
    var banDoLuotBan = {};
    var dsDon = Array.isArray(danhSachDonHang) ? danhSachDonHang : [];
    for (var d = 0; d < dsDon.length; d++) {
        var tc = tinhTaiChinhDonHangChuan(dsDon[d], dsDon);
        if (!tc.hopLeDoanhThu) continue;
        var phanBo = phanBoDoanhThuTheoMonChuan(dsDon[d], tc.thucThuThuan);
        for (var p = 0; p < phanBo.length; p++) {
            var idMon = String((phanBo[p].item && (phanBo[p].item.id || phanBo[p].item.courseId)) || '');
            if (!idMon) continue;
            banDoLuotBan[idMon] = (banDoLuotBan[idMon] || 0) + phanBo[p].qty;
            banDoThucThu[idMon] = (banDoThucThu[idMon] || 0) + phanBo[p].doanhThu;
        }
    }

    var coLuotBan = [];
    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        var khItem = danhSachKhoaHoc[i];
        if (!khItem || !khItem.id) continue;
        var luotThuc = Number(banDoLuotBan[khItem.id] || 0);
        if (luotThuc > 0) {
            coLuotBan.push({ kh: khItem, sl: luotThuc, doanhThu: Number(banDoThucThu[khItem.id] || 0) });
        }
    }
    coLuotBan.sort(function(a, b) { return b.doanhThu - a.doanhThu || b.sl - a.sl; });
    coLuotBan = coLuotBan.slice(0, 5);

    if (coLuotBan.length === 0) {
        khung.innerHTML = '<div class="text-muted small py-4 text-center">Chưa có khóa học nào được thanh toán để xếp hạng bán chạy.</div>';
        return;
    }

    var maxDT = Math.max(1, coLuotBan[0].doanhThu || coLuotBan[0].sl);
    var html = '<div class="admin-course-rank-list">';
    for (var j = 0; j < coLuotBan.length; j++) {
        var kh = coLuotBan[j].kh;
        var sl = coLuotBan[j].sl;
        var dtThuc = coLuotBan[j].doanhThu;
        var pt = Math.round(((dtThuc > 0 ? dtThuc : sl) / maxDT) * 100);
        var anh = maHoaHTML(kiemTraDuongDanAnToan(kh.image, ''));
        html += '<div class="admin-course-rank-item nut-mo-khoa-hoc-tu-dashboard" role="button" tabindex="0" data-ma-khoa-hoc="' + maHoaHTML(kh.id) + '" title="Bấm để xem và quản lý khóa học này">' +
            '<div class="admin-course-rank-num">' + (j + 1) + '</div>' +
            '<img src="' + anh + '" alt="' + maHoaHTML(kh.title) + '" class="admin-course-rank-thumb">' +
            '<div class="flex-grow-1 min-w-0">' +
            '  <div class="fw-semibold small text-truncate">' + maHoaHTML(kh.title) + '</div>' +
            '  <progress class="w-100" max="100" value="' + pt + '"></progress>' +
            '</div>' +
            '<div class="text-end text-nowrap"><div class="fw-bold small">' + sl + ' đã bán</div><small class="text-muted">' + dinhDangTienVND(dtThuc) + '</small></div>' +
            '</div>';
    }
    html += '</div>';
    khung.innerHTML = html;
}

var boLocTrangThaiDashboard = 'ALL';

function layNhanVaLopTrangThaiKhoaHoc(kh) {
    var st = String((kh && kh.status) || 'published').toLowerCase();
    if (st === 'hidden' || (kh && kh.isVisible === false)) {
        return { key: 'hidden', label: 'Đã ẩn', cls: 'bg-secondary-subtle text-secondary' };
    }
    if (st === 'draft') {
        return { key: 'draft', label: 'Bản nháp', cls: 'bg-warning-subtle text-warning-emphasis' };
    }
    return { key: 'published', label: 'Đang công khai', cls: 'bg-success-subtle text-success' };
}

function hienThiKhoaHocTamAn(danhSachKhoaHoc) {
    var ds = Array.isArray(danhSachKhoaHoc) ? danhSachKhoaHoc : [];
    var dsCongKhai = [], dsNhap = [], dsAn = [];
    for (var i = 0; i < ds.length; i++) {
        var info = layNhanVaLopTrangThaiKhoaHoc(ds[i]);
        if (info.key === 'hidden') dsAn.push(ds[i]);
        else if (info.key === 'draft') dsNhap.push(ds[i]);
        else dsCongKhai.push(ds[i]);
    }
    var badge = document.getElementById('badge-khoa-hoc-tam-an');
    if (badge) badge.textContent = dsCongKhai.length + ' mở · ' + dsNhap.length + ' nháp · ' + dsAn.length + ' ẩn';

    var khung = document.getElementById('danh-sach-khoa-hoc-tam-an');
    if (!khung) return;

    function veDanhSachTheoLoc(loc) {
        boLocTrangThaiDashboard = loc || 'ALL';
        var dsHien = [];
        if (boLocTrangThaiDashboard === 'hidden') dsHien = dsAn;
        else if (boLocTrangThaiDashboard === 'draft') dsHien = dsNhap;
        else if (boLocTrangThaiDashboard === 'published') dsHien = dsCongKhai;
        else dsHien = dsAn.concat(dsNhap).concat(dsCongKhai);

        var html = '<div class="d-flex flex-wrap gap-1 mb-2">';
        var tabs = [
            { k: 'ALL', t: 'Tất cả · ' + ds.length },
            { k: 'hidden', t: 'Đã ẩn · ' + dsAn.length },
            { k: 'draft', t: 'Bản nháp · ' + dsNhap.length },
            { k: 'published', t: 'Đang công khai · ' + dsCongKhai.length }
        ];
        for (var t = 0; t < tabs.length; t++) {
            var activeCls = boLocTrangThaiDashboard === tabs[t].k ? 'btn-primary' : 'btn-outline-secondary';
            html += '<button type="button" class="btn btn-sm py-0 px-2 nut-loc-trang-thai-dashboard ' + activeCls + '" data-loc-tt="' + tabs[t].k + '">' + tabs[t].t + '</button>';
        }
        html += '</div>';

        if (dsHien.length === 0) {
            html += '<div class="text-muted small py-2">Không có khóa học nào thuộc trạng thái này.</div>';
        } else {
            var top = dsHien.slice(0, 6);
            html += '<div class="admin-course-rank-list">';
            for (var j = 0; j < top.length; j++) {
                var kh = top[j];
                var stInfo = layNhanVaLopTrangThaiKhoaHoc(kh);
                var anh = maHoaHTML(kiemTraDuongDanAnToan(kh.image, ''));
                html += '<div class="admin-course-rank-item nut-mo-khoa-hoc-tu-dashboard" role="button" tabindex="0" data-ma-khoa-hoc="' + maHoaHTML(kh.id) + '" title="Bấm để mở chỉnh sửa trạng thái khóa học này">' +
                    '<img src="' + anh + '" alt="' + maHoaHTML(kh.title) + '" class="admin-course-rank-thumb">' +
                    '<div class="flex-grow-1 min-w-0">' +
                    '  <div class="fw-semibold small text-truncate">' + maHoaHTML(kh.title) + '</div>' +
                    '  <small class="text-muted text-truncate d-block">' + maHoaHTML(kh.id || '') + ' · ' + maHoaHTML(kh.category || '') + ' · ' + dinhDangTienVND(kh.salePrice || 0) + '</small>' +
                    '</div>' +
                    '<strong class="badge text-nowrap ' + stInfo.cls + '">' + stInfo.label + '</strong>' +
                    '</div>';
            }
            html += '</div>';
        }
        khung.innerHTML = html;

        var cacNutLoc = khung.querySelectorAll('.nut-loc-trang-thai-dashboard');
        for (var n = 0; n < cacNutLoc.length; n++) {
            cacNutLoc[n].addEventListener('click', function() {
                veDanhSachTheoLoc(this.getAttribute('data-loc-tt'));
            });
        }
    }

    veDanhSachTheoLoc(boLocTrangThaiDashboard);
}

function hienThiKhoaHocCanKichCau(danhSachKhoaHoc, danhSachDonHang) {
    var daMuaMap = {};
    var dsDon = Array.isArray(danhSachDonHang) ? danhSachDonHang : layTatCaDonHang();
    for (var d = 0; d < dsDon.length; d++) {
        var tc = tinhTaiChinhDonHangChuan(dsDon[d], dsDon);
        if (!tc.hopLeDoanhThu) continue;
        var items = Array.isArray(dsDon[d].items) ? dsDon[d].items : [];
        for (var k = 0; k < items.length; k++) {
            var idM = items[k] && (items[k].id || items[k].courseId);
            if (idM) daMuaMap[String(idM)] = (daMuaMap[String(idM)] || 0) + Math.max(1, Number(items[k].quantity || 1));
        }
    }

    var chuaMua = [];
    var tongDangMo = 0;
    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        var kh = danhSachKhoaHoc[i];
        if (!kh || !kiemTraKhoaHocDangMo(kh)) continue;
        tongDangMo += 1;
        if (!daMuaMap[String(kh.id)]) {
            chuaMua.push(kh);
        }
    }
    // Ưu tiên khóa có lượt xem cao nhất nhưng chưa có lượt mua (nhu cầu cao nhất cần kích cầu/giảm giá)
    chuaMua.sort(function(a, b) {
        return (Number(b.views || 0) - Number(a.views || 0)) || (Number(b.salePrice || 0) - Number(a.salePrice || 0));
    });

    var khung = document.getElementById('danh-sach-khoa-hoc-can-kich-cau');
    if (!khung) return;
    if (chuaMua.length === 0) {
        khung.innerHTML = '<div class="text-success small fw-semibold py-2"><i class="bi bi-check-circle-fill me-1"></i>Tuyệt vời! Tất cả ' + tongDangMo + ' khóa học đang mở đều đã có lượt mua thực tế.</div>';
        return;
    }

    var top5 = chuaMua.slice(0, 5);
    var html = '<div class="small text-muted mb-2">Còn <strong>' + chuaMua.length + '/' + tongDangMo + '</strong> khóa đang mở chưa có lượt mua (ưu tiên khóa nhiều lượt xem nhất · bấm để chỉnh ưu đãi)</div>';
    html += '<div class="admin-course-rank-list">';
    for (var j = 0; j < top5.length; j++) {
        var item = top5[j];
        var anh = maHoaHTML(kiemTraDuongDanAnToan(item.image, ''));
        html += '<div class="admin-course-rank-item nut-mo-khoa-hoc-tu-dashboard" role="button" tabindex="0" data-ma-khoa-hoc="' + maHoaHTML(item.id) + '" title="Bấm để mở chỉnh sửa học phí hoặc khuyến mãi cho khóa học này">' +
            '<div class="admin-course-rank-num">' + (j + 1) + '</div>' +
            '<img src="' + anh + '" alt="' + maHoaHTML(item.title) + '" class="admin-course-rank-thumb">' +
            '<div class="flex-grow-1 min-w-0">' +
            '  <div class="fw-semibold small text-truncate">' + maHoaHTML(item.title) + '</div>' +
            '  <small class="text-muted">' + maHoaHTML(item.category || '') + ' · ' + Number(item.views || 0) + ' lượt xem</small>' +
            '</div>' +
            '<div class="text-end text-nowrap"><strong class="badge bg-warning-subtle text-warning-emphasis">0 lượt mua</strong><div class="small text-muted">' + dinhDangTienVND(item.salePrice || 0) + '</div></div>' +
            '</div>';
    }
    html += '</div>';
    khung.innerHTML = html;
}

function hienThiDonHangGanDay(danhSachDonHang) {
    var tbody = document.getElementById('bang-don-hang-gan-day');
    if (!tbody) return;

    if (!Array.isArray(danhSachDonHang) || danhSachDonHang.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Chưa có đơn hàng nào trong hệ thống.</td></tr>';
        return;
    }

    var top5 = danhSachDonHang.slice(0, 5);
    var html = '';
    for (var i = 0; i < top5.length; i++) {
        var don = top5[i];
        var tc = tinhTaiChinhDonHangChuan(don, danhSachDonHang);
        var soKhoa = Array.isArray(don.items) ? don.items.length : 0;
        var badge = '';
        if (tc.hopLeDoanhThu) {
            badge = '<div class="badge bg-success-subtle text-success">Đã thanh toán</div>';
        } else if (tc.laDonChoThuc) {
            badge = '<div class="badge bg-warning-subtle text-warning-emphasis">Chờ đối soát</div>';
        } else if (don.autoClosedByOrderId || String(don.orderStatus || '').toLowerCase() === 'pending') {
            badge = '<div class="badge bg-secondary-subtle text-secondary">Đã đóng tự động</div>';
        } else {
            badge = '<div class="badge bg-danger-subtle text-danger">Đã hủy</div>';
        }
        html += '<tr>' +
            '<td class="fw-bold text-primary text-truncate" style="max-width:170px;" title="' + maHoaHTML(don.orderId) + '">' + maHoaHTML(don.orderId) + '<div class="small fw-normal text-muted">' + soKhoa + ' khóa học</div></td>' +
            '<td class="fw-semibold text-dark text-truncate" style="max-width:155px;" title="' + maHoaHTML(don.customerEmail || '') + '">' + maHoaHTML(don.customerName || don.customerEmail || '') + '</td>' +
            '<td class="small text-muted text-nowrap">' + maHoaHTML(don.createdAt || don.dateISO || '') + '</td>' +
            '<td class="fw-bold text-nowrap">' + dinhDangTienVND(tc.thucThuThuan) + '</td>' +
            '<td class="text-nowrap">' + badge + '</td>' +
            '<td class="admin-col-xem"><button type="button" class="btn btn-outline-primary btn-sm nut-xem-chi-tiet-don-gan-day" data-ma-don-hang="' + maHoaHTML(don.orderId) + '">Xem</button></td>' +
            '</tr>';
    }
    tbody.innerHTML = html;
}

function hienThiDanhGiaGanDay() {
    var khung = document.getElementById('danh-sach-danh-gia-gan-day');
    if (!khung) return;

    var tatCaDanhGia = typeof layTatCaDanhGia === 'function' ? layTatCaDanhGia() : [];
    if (!Array.isArray(tatCaDanhGia) || tatCaDanhGia.length === 0) {
        khung.innerHTML = '<div class="text-muted small py-2">Chưa có đánh giá nào từ học viên.</div>';
        return;
    }

    var top5 = tatCaDanhGia.slice(0, 5);
    var html = '<div class="admin-course-rank-list">';
    for (var i = 0; i < top5.length; i++) {
        var dg = top5[i];
        var sao = Math.max(1, Math.min(5, Number(dg.stars || 5)));
        var daTraLoi = Boolean(dg.adminReply && String(dg.adminReply).trim() !== '');
        var hanhDong = daTraLoi
            ? '<span class="badge bg-success-subtle text-success text-nowrap"><i class="bi bi-check2 me-1"></i>Đã phản hồi</span>'
            : '<button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 text-nowrap nut-tra-loi-danh-gia-quan-tri" data-ma-danh-gia="' + maHoaHTML(dg.id || '') + '">Trả lời</button>';
        html += '<div class="admin-course-rank-item">' +
            '<div class="badge bg-warning-subtle text-warning-emphasis fw-bold">' + sao + ' ★</div>' +
            '<div class="flex-grow-1 min-w-0">' +
            '  <div class="fw-semibold small text-truncate">' + maHoaHTML(dg.userName || 'Học viên') + ' · <small class="text-primary">' + maHoaHTML(dg.courseId || '') + '</small> · <small class="text-muted fw-normal">' + maHoaHTML(dg.createdAt || '') + '</small></div>' +
            '  <div class="small text-muted text-truncate">' + maHoaHTML(dg.comment || '') + '</div>' +
            '</div>' +
            hanhDong +
            '</div>';
    }
    html += '</div>';
    khung.innerHTML = html;
}

/* =========================================================================
   PHAN HE 2: QUAN LY KHOA HOC (CRUD + AN/HIEN + BAO TOAN LICH SU)
   ========================================================================= */
function taoHangKhoaHocQuanTri(item) {
    if (!item || !item.id) { return ''; }
    var ma = maHoaHTML(item.id);
    var anh = maHoaHTML(kiemTraDuongDanAnToan(item.image, ''));
    var tieuDe = maHoaHTML(item.title || '');
    var giangVien = maHoaHTML(item.instructor || '');
    var dangMo = kiemTraKhoaHocDangMo(item);
    var gia = '';
    var trangThai = '';
    var icon = '';
    var nhan = '';
    if (Number(item.salePrice || 0) === 0) { gia = '<div class="badge bg-success-subtle text-success fw-bold">Miễn phí (0đ)</div>'; }
    else { gia = '<div class="fw-bold text-danger">' + maHoaHTML(dinhDangTienVND(item.salePrice)) + '</div>'; }
    if (dangMo) { trangThai = '<div class="badge bg-success-subtle text-success">Đang mở bán</div>'; icon = 'bi-eye-slash'; nhan = 'Tạm ẩn khóa học'; }
    else { trangThai = '<div class="badge bg-secondary-subtle text-secondary">Đang tạm ẩn</div>'; icon = 'bi-eye'; nhan = 'Mở bán lại'; }
    var html = '<tr><td class="fw-bold text-primary small">' + ma + '</td>';
    html += '<td><div class="admin-course-cell d-flex align-items-center gap-2"><img src="' + anh + '" alt="' + tieuDe + '" class="rounded anh-thu-nho-quan-tri"><div class="admin-course-copy"><div class="fw-bold small admin-course-name" title="' + tieuDe + '">' + tieuDe + '</div><small class="text-muted admin-course-instructor" title="' + giangVien + '">GV: ' + giangVien + '</small></div></div></td>';
    html += '<td><div class="badge bg-primary-subtle text-primary">' + maHoaHTML(item.category || '') + '</div><small class="text-muted d-block">' + maHoaHTML(item.level || 'Cơ bản') + '</small></td><td>' + gia + '</td>';
    html += '<td class="text-center small">' + Number(item.views || 0) + ' xem · ' + Number(item.purchases || 0) + ' mua</td><td class="text-center">' + trangThai + '</td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-sua-khoa-hoc-quan-tri" data-ma-khoa-hoc="' + ma + '" title="Chỉnh sửa"><i class="bi bi-pencil-square"></i></button>';
    html += '<button type="button" class="btn btn-outline-warning btn-sm me-1 nut-an-hien-khoa-hoc-quan-tri" data-ma-khoa-hoc="' + ma + '" title="' + nhan + '"><i class="bi ' + icon + '"></i></button><button type="button" class="btn btn-outline-danger btn-sm nut-xoa-khoa-hoc-quan-tri" data-ma-khoa-hoc="' + ma + '" title="Xóa khóa học"><i class="bi bi-trash"></i></button></td></tr>';
    return html;
}

function taoHangDonHangQuanTri(don) {
    if (!don) { return ''; }
    var hopLe = kiemTraTrangThaiDonHopLe(don);
    var ma = maHoaHTML(don.orderId || '');
    var danhSachMon = Array.isArray(don.items) ? don.items : [];
    var tatCaTenMon = [];
    for (var i = 0; i < danhSachMon.length; i++) {
        tatCaTenMon.push(String(danhSachMon[i].title || danhSachMon[i].id || '') + ' (x' + Number(danhSachMon[i].quantity || 1) + ')');
    }
    var tenMonDau = danhSachMon.length > 0 ? String(danhSachMon[0].title || danhSachMon[0].id || '') : 'Không có khóa học';
    var soMonConLai = danhSachMon.length > 1 ? (danhSachMon.length - 1) : 0;
    var badgeThemMon = soMonConLai > 0
        ? ' <button type="button" class="badge bg-primary-subtle text-primary rounded-pill ms-1 border-0 flex-shrink-0 text-nowrap nut-xem-chi-tiet-don-hang" data-ma-don-hang="' + ma + '" title="Bấm để xem chi tiết ' + danhSachMon.length + ' khóa học">+' + soMonConLai + ' khóa khác</button>'
        : '';
    var danhSachMonHTML = '<div class="admin-order-course-wrap" title="' + maHoaHTML(tatCaTenMon.join(' | ')) + '">' +
        '<div class="d-flex align-items-center gap-1">' +
        '<span class="admin-order-course-title fw-medium">' + maHoaHTML(tenMonDau) + '</span>' + badgeThemMon +
        '</div>' +
        '<div class="text-muted admin-order-time">' + maHoaHTML(don.createdAt || don.dateISO || '') + '</div>' +
        '</div>';
    var trangThaiDon = String(don.orderStatus || (hopLe ? 'paid' : 'cancelled')).toLowerCase();
    var daSoHuuHet = (trangThaiDon === 'pending' && typeof kiemTraHocVienDaSoHuuHetDon === 'function')
        ? kiemTraHocVienDaSoHuuHetDon(don, layTatCaDonHang())
        : false;
    var badge = '';
    if (hopLe) {
        badge = '<div class="badge bg-success-subtle text-success">Đã thanh toán</div>';
    } else if (trangThaiDon === 'pending' && daSoHuuHet) {
        badge = '<div class="badge bg-secondary-subtle text-secondary border" title="Học viên đã thanh toán và sở hữu khóa học ở đơn khác">Đã sở hữu</div>';
    } else if (trangThaiDon === 'pending') {
        badge = '<div class="badge bg-warning-subtle text-warning border border-warning-subtle">Chờ xác nhận</div>';
    } else if (don.autoClosedByOrderId) {
        badge = '<div class="badge bg-secondary-subtle text-secondary">Đã đóng tự động</div>';
    } else {
        badge = '<div class="badge bg-danger-subtle text-danger">Đã hủy</div>';
    }
    var nutXacNhanNhanh = (trangThaiDon === 'pending' && !daSoHuuHet)
        ? '<button type="button" class="btn btn-success btn-sm me-1 nut-xac-nhan-thanh-toan-don" data-ma-don-hang="' + ma + '">Xác nhận</button>'
        : '';
    var html = '<tr><td class="fw-bold text-primary small"><div class="admin-order-id" title="' + ma + '">' + ma + '</div></td>';
    html += '<td><div class="fw-semibold small admin-table-name" title="' + maHoaHTML(don.customerName || '') + '">' + maHoaHTML(don.customerName || '') + '</div><small class="text-muted admin-table-secondary" title="' + maHoaHTML(don.customerEmail || '') + '">' + maHoaHTML(don.customerEmail || '') + '</small></td>';
    var phuongThuc = typeof chuanHoaPhuongThucThanhToan === 'function'
        ? chuanHoaPhuongThucThanhToan(don.paymentMethod)
        : String(don.paymentMethod || 'Quét mã QR');
    html += '<td class="small">' + danhSachMonHTML + '</td><td class="small admin-order-method">' + maHoaHTML(phuongThuc) + '</td>';
    html += '<td class="fw-bold text-danger small text-nowrap">' + maHoaHTML(dinhDangTienVND(don.totalAmount)) + '</td><td class="text-nowrap">' + badge + '</td>';
    html += '<td class="text-end text-nowrap">' + nutXacNhanNhanh + '<button type="button" class="btn btn-outline-primary btn-sm nut-xem-chi-tiet-don-hang" data-ma-don-hang="' + ma + '">Chi tiết</button></td></tr>';
    return html;
}

function taoHangNguoiDungQuanTri(taiKhoan, danhSachNguoiDung, adminHienTai) {
    if (!taiKhoan || !taiKhoan.id) { return ''; }
    var tongAdmin = demSoAdminHoatDong(danhSachNguoiDung);
    var dangBiKhoa = kiemTraTaiKhoanBiKhoa(taiKhoan);
    var laAdminCuoi = taiKhoan.role === 'admin' && !dangBiKhoa && tongAdmin <= 1;
    var laAdminChinh = laAdminCuoi || Boolean(adminHienTai && taiKhoan.email === adminHienTai.email);
    var ma = maHoaHTML(taiKhoan.id);
    var badgeVaiTro = taiKhoan.role === 'admin' ? '<div class="badge bg-warning text-dark">Quản trị viên</div>' : '<div class="badge bg-info-subtle text-dark">Học viên</div>';
    var badgeTrangThai = dangBiKhoa ? '<div class="badge bg-danger-subtle text-danger">Đang bị khóa</div>' : '<div class="badge bg-success-subtle text-success">Đang hoạt động</div>';
    var nhanNut = dangBiKhoa ? 'Mở khóa' : 'Khóa';
    var disabled = laAdminChinh ? 'disabled' : '';
    var html = '<tr><td class="small fw-bold text-secondary">' + ma + '</td>';
    html += '<td class="fw-semibold small admin-table-name" title="' + maHoaHTML(taiKhoan.fullName || '') + '">' + maHoaHTML(taiKhoan.fullName || '') + '</td>';
    html += '<td class="small">' + maHoaHTML(taiKhoan.email || '') + '<div class="text-muted">' + maHoaHTML(taiKhoan.phone || '') + '</div></td><td>' + badgeVaiTro + '</td><td>' + badgeTrangThai + '</td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-xem-chi-tiet-hoc-vien" data-ma-nguoi-dung="' + ma + '">Chi tiết</button>';
    html += '<button type="button" class="btn btn-outline-warning btn-sm nut-khoa-mo-nguoi-dung" data-ma-nguoi-dung="' + ma + '" ' + disabled + '>' + nhanNut + '</button></td></tr>';
    return html;
}

function taoHangDanhMucQuanTri(danhMuc, soKhoaHoc) {
    if (!danhMuc || !danhMuc.id) { return ''; }
    var dangHien = String(danhMuc.status || 'active') !== 'hidden';
    var badge = dangHien ? '<div class="badge bg-success-subtle text-success">Đang hiển thị</div>' : '<div class="badge bg-secondary-subtle text-secondary">Đang ẩn</div>';
    var ma = maHoaHTML(danhMuc.id);
    var html = '<tr><td class="small fw-bold text-secondary">' + ma + '</td>';
    html += '<td><div class="fw-bold small">' + maHoaHTML(danhMuc.name || '') + '</div><small class="text-muted">' + maHoaHTML(danhMuc.description || '') + '</small></td>';
    html += '<td class="small text-muted">' + maHoaHTML(danhMuc.slug || '') + '</td><td class="text-center"><button type="button" class="badge bg-primary-subtle text-primary border-0 nut-xem-khoa-hoc-danh-muc" data-ten-danh-muc="' + maHoaHTML(danhMuc.name || '') + '" title="Bấm để xem các khóa học thuộc danh mục này">' + Number(soKhoaHoc || 0) + ' khóa</button></td><td class="text-center">' + badge + '</td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-sua-danh-muc" data-ma-danh-muc="' + ma + '">Sửa</button><button type="button" class="btn btn-outline-danger btn-sm nut-xoa-danh-muc" data-ma-danh-muc="' + ma + '">Xóa</button></td></tr>';
    return html;
}

function taoHangVoucherQuanTri(voucher, trangThai) {
    if (!voucher || !voucher.code) { return ''; }
    var mucGiam = voucher.discountType === 'percent' ? Number(voucher.discountValue) + '%' : dinhDangTienVND(voucher.discountValue);
    var gioiHan = Number(voucher.usageLimit || 0) > 0 ? Number(voucher.usedCount || 0) + ' / ' + Number(voucher.usageLimit) : Number(voucher.usedCount || 0) + ' / Không giới hạn';
    var nhan = { ACTIVE: 'Đang hoạt động', INACTIVE: 'Đang tắt', EXPIRED: 'Hết hạn', EXHAUSTED: 'Hết lượt' };
    var mau = { ACTIVE: 'success', INACTIVE: 'secondary', EXPIRED: 'danger', EXHAUSTED: 'warning' };
    var ma = maHoaHTML(voucher.code);
    var maMau = mau[trangThai] || 'secondary';
    var tenTrangThai = nhan[trangThai] || 'Không xác định';
    var html = '<tr><td class="fw-bold text-primary">' + ma + '</td><td class="fw-semibold">' + maHoaHTML(mucGiam) + '</td>';
    html += '<td class="small">' + maHoaHTML(dinhDangTienVND(voucher.minOrderValue || 0)) + '</td><td class="text-center small">' + maHoaHTML(gioiHan) + '</td>';
    html += '<td class="small text-muted">' + maHoaHTML(voucher.expiresAt || 'Không giới hạn') + '</td><td class="text-center"><div class="badge bg-' + maMau + '-subtle text-' + maMau + '">' + tenTrangThai + '</div></td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-sua-voucher" data-ma-voucher="' + ma + '">Sửa</button>';
    html += '<button type="button" class="btn btn-outline-warning btn-sm me-1 nut-bat-tat-voucher" data-ma-voucher="' + ma + '">' + (voucher.isActive ? 'Tắt' : 'Bật') + '</button><button type="button" class="btn btn-outline-danger btn-sm nut-xoa-voucher" data-ma-voucher="' + ma + '">Xóa</button></td></tr>';
    return html;
}

function taoHangDanhGiaQuanTri(danhGia) {
    if (!danhGia) { return ''; }
    var khoaHoc = timKhoaHocTheoMa(danhGia.courseId);
    var soSao = Number(danhGia.stars || 0);
    var phanHoiHTML = danhGia.adminReply
        ? '<div class="mt-1 p-2 bg-light border-start border-3 border-primary rounded small"><strong class="text-primary">Phản hồi Admin:</strong> ' + maHoaHTML(danhGia.adminReply) + '</div>'
        : '';
    var html = '<tr><td class="small fw-bold text-primary">' + maHoaHTML(danhGia.courseId || '') + '</td>';
    html += '<td class="small fw-semibold">' + maHoaHTML(khoaHoc ? khoaHoc.title : danhGia.courseId) + '</td>';
    html += '<td class="small">' + maHoaHTML(danhGia.userName || '') + '<div class="text-muted">' + maHoaHTML(danhGia.createdAt || '') + '</div></td>';
    html += '<td class="text-warning fw-bold">' + soSao + ' ★</td><td class="small">' + maHoaHTML(danhGia.comment || '') + phanHoiHTML + '</td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-tra-loi-danh-gia-quan-tri" data-ma-danh-gia="' + maHoaHTML(danhGia.id || '') + '" title="Trả lời đánh giá"><i class="bi bi-reply-fill"></i></button><button type="button" class="btn btn-outline-danger btn-sm nut-xoa-danh-gia-quan-tri" data-ma-danh-gia="' + maHoaHTML(danhGia.id || '') + '" data-ma-khoa-hoc="' + maHoaHTML(danhGia.courseId || '') + '" title="Xóa đánh giá"><i class="bi bi-trash"></i></button></td></tr>';
    return html;
}

function taoHangLienHeQuanTri(lienHe) {
    if (!lienHe || !lienHe.id) { return ''; }
    var ma = maHoaHTML(lienHe.id);
    var trangThai = String(lienHe.status || 'Mới');
    var moiChon = trangThai === 'Mới' || trangThai === 'Đã tiếp nhận' || trangThai.indexOf('cục bộ') > -1;
    var coPhanHoi = Boolean(lienHe.adminReply && String(lienHe.adminReply).trim() !== '');
    var thoiGianPhanHoi = lienHe.repliedAt ? (' <span class="text-muted">(' + maHoaHTML(lienHe.repliedAt) + ')</span>') : '';
    var phanHoiHTML = coPhanHoi
        ? '<div class="mt-1 p-2 bg-light border-start border-3 border-success rounded small"><strong class="text-success"><i class="bi bi-check-circle-fill me-1"></i>Phản hồi Admin:</strong> ' + maHoaHTML(lienHe.adminReply) + thoiGianPhanHoi + '</div>'
        : '';
    var html = '<tr><td class="small fw-bold text-primary">' + ma + '</td>';
    html += '<td class="small"><div class="fw-bold">' + maHoaHTML(lienHe.fullName || '') + '</div><div class="text-muted">' + maHoaHTML(lienHe.email || '') + '</div></td>';
    html += '<td class="small"><div class="fw-semibold">' + maHoaHTML(lienHe.subject || '') + '</div><div class="text-secondary">' + maHoaHTML(lienHe.message || '') + '</div><small class="text-muted">' + maHoaHTML(lienHe.createdAt || '') + '</small>' + phanHoiHTML + '</td>';
    html += '<td><select class="form-select form-select-sm chon-trang-thai-lien-he" data-ma-lien-he="' + ma + '">';
    html += '<option value="Mới"' + (moiChon ? ' selected' : '') + '>Mới</option><option value="Đang xử lý"' + (trangThai === 'Đang xử lý' ? ' selected' : '') + '>Đang xử lý</option>';
    html += '<option value="Đã xử lý"' + (trangThai === 'Đã xử lý' ? ' selected' : '') + '>Đã xử lý</option></select></td>';
    var nutPhanHoiHTML = coPhanHoi
        ? '<button type="button" class="btn btn-outline-success btn-sm me-1 nut-tra-loi-lien-he-quan-tri" data-ma-lien-he="' + ma + '" title="Xem hoặc cập nhật phản hồi đã gửi"><i class="bi bi-chat-left-text-fill me-1"></i>Xem phản hồi</button>'
        : '<button type="button" class="btn btn-outline-primary btn-sm me-1 nut-tra-loi-lien-he-quan-tri" data-ma-lien-he="' + ma + '" title="Trả lời liên hệ"><i class="bi bi-reply-fill"></i></button>';
    html += '<td class="text-end text-nowrap">' + nutPhanHoiHTML + '<button type="button" class="btn btn-outline-danger btn-sm nut-xoa-lien-he-quan-tri" data-ma-lien-he="' + ma + '" title="Xóa liên hệ"><i class="bi bi-trash"></i></button></td></tr>';
    return html;
}

function moHopThoaiTraLoiAdmin(loai, maMuc) {
    var oLoai = document.getElementById('loai-tra-loi-admin');
    var oMa = document.getElementById('ma-muc-tra-loi-admin');
    var oTieuDe = document.getElementById('tieu-de-tra-loi-admin');
    var oGoc = document.getElementById('thong-tin-goc-tra-loi-admin');
    var oNoiDung = document.getElementById('noi-dung-tra-loi-admin');
    if (!oLoai || !oMa || !oNoiDung) return;

    oLoai.value = loai;
    oMa.value = maMuc;

    if (loai === 'review') {
        var dsDG = layTatCaDanhGia();
        var dg = null;
        for (var i = 0; i < dsDG.length; i++) if (dsDG[i].id === maMuc) { dg = dsDG[i]; break; }
        if (!dg) return;
        if (oTieuDe) oTieuDe.textContent = 'Trả lời đánh giá (' + (dg.courseId || '') + ')';
        if (oGoc) oGoc.innerHTML = '<strong>' + maHoaHTML(dg.userName || 'Học viên') + '</strong> (' + Number(dg.stars || 5) + ' ★): ' + maHoaHTML(dg.comment || '');
        oNoiDung.value = dg.adminReply || '';
    } else {
        var dsLH = layTatCaLienHe();
        var lh = null;
        for (var j = 0; j < dsLH.length; j++) if (dsLH[j].id === maMuc) { lh = dsLH[j]; break; }
        if (!lh) return;
        if (oTieuDe) oTieuDe.textContent = 'Trả lời liên hệ (' + (lh.fullName || '') + ')';
        if (oGoc) oGoc.innerHTML = '<strong>' + maHoaHTML(lh.subject || '') + '</strong>: ' + maHoaHTML(lh.message || '');
        oNoiDung.value = lh.adminReply || '';
    }
    moModalBootstrap('hop-thoai-tra-loi-admin');
}

function xuLyLuuTraLoiAdmin() {
    var loai = document.getElementById('loai-tra-loi-admin').value;
    var maMuc = document.getElementById('ma-muc-tra-loi-admin').value;
    var noiDung = document.getElementById('noi-dung-tra-loi-admin').value.trim();
    if (!noiDung) {
        hienThiThongBao('Vui lòng nhập nội dung phản hồi!', 'warning');
        return;
    }
    var thoiGian = new Date().toLocaleString('vi-VN');

    if (loai === 'review') {
        var dsDG = layTatCaDanhGia();
        for (var i = 0; i < dsDG.length; i++) {
            if (dsDG[i].id === maMuc) {
                dsDG[i].adminReply = noiDung;
                dsDG[i].repliedAt = thoiGian;
                break;
            }
        }
        luuTatCaDanhGia(dsDG);
        hienThiBangQuanLyDanhGia();
    } else {
        var dsLH = layTatCaLienHe();
        for (var j = 0; j < dsLH.length; j++) {
            if (dsLH[j].id === maMuc) {
                dsLH[j].adminReply = noiDung;
                dsLH[j].repliedAt = thoiGian;
                dsLH[j].status = 'Đã xử lý';
                break;
            }
        }
        luuTatCaLienHe(dsLH);
        hienThiBangQuanLyLienHe();
        capNhatThongBaoVaHuyHieuAdmin(dsLH);
    }
    dongModalBootstrap('hop-thoai-tra-loi-admin');
    hienThiThongBao('Đã lưu phản hồi của Quản trị viên!', 'success');
}

function hienThiBangQuanLyKhoaHoc() {
    var thanBang = document.getElementById('bang-quan-ly-khoa-hoc');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-khoa-hoc-quan-tri');
    var oDM = document.getElementById('loc-danh-muc-khoa-hoc-admin');
    var oTD = document.getElementById('loc-trinh-do-khoa-hoc-admin');
    var oTT = document.getElementById('loc-trang-thai-khoa-hoc-admin');

    var tuKhoa = oTim ? boDauTiengViet(oTim.value) : '';
    var locDM = oDM ? oDM.value : 'ALL';
    var locTD = oTD ? oTD.value : 'ALL';
    var locTT = oTT ? oTT.value : 'ALL';

    var tatCa = layTatCaKhoaHoc();
    var danhSach = [];
    for (var i = 0; i < tatCa.length; i++) {
        var kh = tatCa[i];
        var khopTK = tuKhoa === '' ||
            boDauTiengViet(kh.id || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.title || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.category || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.instructor || '').indexOf(tuKhoa) > -1;
        var khopDM = (locDM === 'ALL') || (kh.category === locDM);
        var khopTD = (locTD === 'ALL') || ((kh.level || 'Cơ bản') === locTD);
        var ttChuan = kh.status ? String(kh.status).toLowerCase() : 'published';
        if (ttChuan === 'active') ttChuan = 'published';
        var khopTT = (locTT === 'ALL') || (locTT === 'published' && ttChuan === 'published') || (locTT === 'draft' && ttChuan === 'draft') || (locTT === 'hidden' && ttChuan === 'hidden');
        if (khopTK && khopDM && khopTD && khopTT) {
            danhSach.push(kh);
        }
    }

    var oDemKH = document.getElementById('bo-dem-ket-qua-khoa-hoc');
    if (oDemKH) {
        oDemKH.textContent = 'Hiển thị ' + danhSach.length + '/' + tatCa.length + ' khóa học';
    }
    var nutXoaLocKH = document.getElementById('nut-xoa-bo-loc-khoa-hoc');
    if (nutXoaLocKH) {
        var dangLoc = (tuKhoa !== '' || locDM !== 'ALL' || locTD !== 'ALL' || locTT !== 'ALL');
        if (dangLoc) nutXoaLocKH.classList.remove('d-none');
        else nutXoaLocKH.classList.add('d-none');
    }

    if (danhSach.length === 0) {
        thanBang.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không tìm thấy khóa học phù hợp.</td></tr>';
        vePhanTrangBangAdmin('phan-trang-khoa-hoc-admin', 0, 1, 'khoa-hoc');
        return;
    }

    var tongTrangKH = Math.ceil(danhSach.length / SO_DONG_BANG_ADMIN);
    if (trangKhoaHocAdmin > tongTrangKH) trangKhoaHocAdmin = tongTrangKH;
    if (trangKhoaHocAdmin < 1) trangKhoaHocAdmin = 1;
    var batDauKH = (trangKhoaHocAdmin - 1) * SO_DONG_BANG_ADMIN;
    var ketThucKH = Math.min(batDauKH + SO_DONG_BANG_ADMIN, danhSach.length);

    var html = '';
    for (var j = batDauKH; j < ketThucKH; j++) {
        html += taoHangKhoaHocQuanTri(danhSach[j]);
    }
    thanBang.innerHTML = html;
    vePhanTrangBangAdmin('phan-trang-khoa-hoc-admin', danhSach.length, trangKhoaHocAdmin, 'khoa-hoc');
}

function moHopThoaiThemKhoaHoc() {
    capNhatDanhMucTrongFormVaBoLoc();
    var form = document.getElementById('bieu-mau-khoa-hoc-quan-tri');
    if (form) form.reset();
    document.getElementById('tieu-de-hop-thoai-khoa-hoc').textContent = 'Thêm Khóa Học Mới';
    document.getElementById('che-do-sua-khoa-hoc').value = 'ADD';
    var oMa = document.getElementById('nhap-ma-khoa-hoc');
    if (oMa) { oMa.value = ''; oMa.readOnly = false; }
    var oTL = document.getElementById('nhap-thoi-luong-khoa-hoc'); if (oTL) oTL.value = '12 giờ học';
    var oSB = document.getElementById('nhap-so-bai-hoc-khoa-hoc'); if (oSB) oSB.value = '20';
    var oTT = document.getElementById('nhap-trang-thai-khoa-hoc'); if (oTT) oTT.value = 'published';
    moModalBootstrap('hop-thoai-khoa-hoc');
}

function moHopThoaiSuaKhoaHoc(maKhoaHoc) {
    var kh = timKhoaHocTheoMa(maKhoaHoc);
    if (!kh) return;
    capNhatDanhMucTrongFormVaBoLoc();
    document.getElementById('tieu-de-hop-thoai-khoa-hoc').textContent = 'Cập nhật Khóa học (' + kh.id + ')';
    document.getElementById('che-do-sua-khoa-hoc').value = 'EDIT';
    var oMa = document.getElementById('nhap-ma-khoa-hoc');
    oMa.value = kh.id; oMa.readOnly = true;
    document.getElementById('nhap-ten-khoa-hoc').value = kh.title || '';
    var oDM = document.getElementById('nhap-danh-muc-khoa-hoc');
    if (oDM) {
        var daCoOpt = false;
        for (var i = 0; i < oDM.options.length; i++) {
            if (oDM.options[i].value === kh.category) { daCoOpt = true; break; }
        }
        if (!daCoOpt && kh.category) {
            var opt = document.createElement('option');
            opt.value = kh.category; opt.textContent = kh.category;
            oDM.appendChild(opt);
        }
        oDM.value = kh.category || 'Frontend';
    }
    var oTD = document.getElementById('nhap-trinh-do-khoa-hoc'); if (oTD) oTD.value = kh.level || 'Cơ bản';
    var oTT = document.getElementById('nhap-trang-thai-khoa-hoc'); if (oTT) oTT.value = (kh.status === 'hidden' || kh.status === 'draft') ? kh.status : 'published';
    document.getElementById('nhap-giang-vien-khoa-hoc').value = kh.instructor || '';
    var oTL = document.getElementById('nhap-thoi-luong-khoa-hoc'); if (oTL) oTL.value = kh.duration || '12 giờ học';
    var oSB = document.getElementById('nhap-so-bai-hoc-khoa-hoc'); if (oSB) oSB.value = Number(kh.lessonsCount || 20);
    document.getElementById('nhap-gia-goc-khoa-hoc').value = Number(kh.originalPrice || 0);
    document.getElementById('nhap-gia-ban-khoa-hoc').value = Number(kh.salePrice || 0);
    document.getElementById('nhap-anh-khoa-hoc').value = kh.image || '';
    document.getElementById('nhap-mo-ta-khoa-hoc').value = kh.description || '';
    document.getElementById('chon-khoa-hoc-noi-bat').checked = Boolean(kh.isFeatured);
    moModalBootstrap('hop-thoai-khoa-hoc');
}

function xuLyLuuBieuMauKhoaHoc() {
    var cheDo = document.getElementById('che-do-sua-khoa-hoc').value;
    var maKH = document.getElementById('nhap-ma-khoa-hoc').value.trim();
    var tenKH = document.getElementById('nhap-ten-khoa-hoc').value.trim();
    var danhMuc = document.getElementById('nhap-danh-muc-khoa-hoc').value;
    var trinhDo = document.getElementById('nhap-trinh-do-khoa-hoc').value || 'Cơ bản';
    var trangThai = document.getElementById('nhap-trang-thai-khoa-hoc').value || 'published';
    var giangVien = document.getElementById('nhap-giang-vien-khoa-hoc').value.trim();
    var thoiLuong = document.getElementById('nhap-thoi-luong-khoa-hoc').value.trim() || '12 giờ học';
    var soBaiHoc = parseInt(document.getElementById('nhap-so-bai-hoc-khoa-hoc').value, 10);
    var giaGoc = Number(document.getElementById('nhap-gia-goc-khoa-hoc').value);
    var giaBan = Number(document.getElementById('nhap-gia-ban-khoa-hoc').value);
    var anh = kiemTraDuongDanAnToan(document.getElementById('nhap-anh-khoa-hoc').value.trim(), '');
    var moTa = document.getElementById('nhap-mo-ta-khoa-hoc').value.trim();
    var noiBat = document.getElementById('chon-khoa-hoc-noi-bat').checked;

    if (maKH === '' || tenKH.length < 5 || tenKH.length > 150 || giangVien === '') {
        hienThiThongBao('Mã khóa học, tên khóa học (5–150 ký tự) và giảng viên là bắt buộc!', 'danger');
        return false;
    }
    if (isNaN(giaGoc) || isNaN(giaBan) || giaGoc < 0 || giaBan < 0) {
        hienThiThongBao('Giá gốc và giá bán phải là số không âm!', 'danger');
        return false;
    }
    if (giaBan > giaGoc) {
        hienThiThongBao('Giá bán không được lớn hơn giá gốc!', 'warning');
        return false;
    }
    if (isNaN(soBaiHoc) || soBaiHoc < 1) {
        hienThiThongBao('Số bài học phải là số nguyên tối thiểu 1!', 'danger');
        return false;
    }
    if (anh === '') {
        hienThiThongBao('Đường dẫn ảnh không hợp lệ!', 'danger');
        return false;
    }

    var danhSach = layTatCaKhoaHoc().slice();
    var mocThoiGian = new Date().toLocaleString('vi-VN');

    if (cheDo === 'ADD') {
        for (var i = 0; i < danhSach.length; i++) {
            if (danhSach[i].id === maKH) {
                hienThiThongBao('Mã khóa học đã tồn tại! Vui lòng nhập mã khác.', 'danger');
                return false;
            }
        }
        danhSach.unshift({
            id: maKH, title: tenKH, category: danhMuc, level: trinhDo, status: trangThai,
            instructor: giangVien, duration: thoiLuong, lessonsCount: soBaiHoc,
            originalPrice: giaGoc, salePrice: giaBan,
            rating: 0, ratingCount: 0, views: 0, clicks: 0, purchases: 0,
            image: anh, isFeatured: noiBat, isBestSeller: false, isNew: true,
            description: moTa, createdAt: mocThoiGian, updatedAt: mocThoiGian
        });
    } else {
        for (var j = 0; j < danhSach.length; j++) {
            if (danhSach[j].id === maKH) {
                danhSach[j].title = tenKH;
                danhSach[j].category = danhMuc;
                danhSach[j].level = trinhDo;
                danhSach[j].status = trangThai;
                danhSach[j].instructor = giangVien;
                danhSach[j].duration = thoiLuong;
                danhSach[j].lessonsCount = soBaiHoc;
                danhSach[j].originalPrice = giaGoc;
                danhSach[j].salePrice = giaBan;
                danhSach[j].image = anh;
                danhSach[j].description = moTa;
                danhSach[j].isFeatured = noiBat;
                danhSach[j].updatedAt = mocThoiGian;
                break;
            }
        }
    }

    if (!luuTatCaKhoaHoc(danhSach)) {
        hienThiThongBao('Không thể lưu khóa học vào LocalStorage.', 'danger');
        return false;
    }
    dongModalBootstrap('hop-thoai-khoa-hoc');
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã lưu khóa học ' + maKH + ' thành công!', 'success');
    return true;
}

function xuLyAnHienKhoaHoc(maKhoaHoc) {
    var danhSach = layTatCaKhoaHoc().slice();
    var trangThaiMoi = 'hidden';
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maKhoaHoc) {
            trangThaiMoi = kiemTraKhoaHocDangMo(danhSach[i]) ? 'hidden' : 'active';
            danhSach[i].status = trangThaiMoi;
            danhSach[i].updatedAt = new Date().toLocaleString('vi-VN');
            break;
        }
    }
    if (!luuTatCaKhoaHoc(danhSach)) {
        hienThiThongBao('Không thể cập nhật trạng thái khóa học.', 'danger');
        return false;
    }
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao(trangThaiMoi === 'hidden' ? 'Đã tạm ẩn khóa học ' + maKhoaHoc + ' (người đã mua vẫn giữ quyền học).' : 'Đã mở bán lại khóa học ' + maKhoaHoc + '.', 'info');
    return true;
}

function xuLyXoaKhoaHoc(maKhoaHoc, boQuaXacNhan) {
    if (kiemTraKhoaHocCoDonHang(maKhoaHoc)) {
        hienThiThongBao('Không thể xóa cứng khóa học ' + maKhoaHoc + ' vì đã có đơn hàng tham chiếu. Hãy dùng nút Tạm ẩn để bảo toàn lịch sử!', 'warning');
        return false;
    }
    if (boQuaXacNhan !== true) {
        xacNhanHanhDongBootstrap('Xóa khóa học', 'Bạn có chắc chắn muốn xóa vĩnh viễn khóa học ' + maKhoaHoc + '?', function() {
            xuLyXoaKhoaHoc(maKhoaHoc, true);
        });
        return false;
    }
    if (!luuTatCaKhoaHoc(xoaPhanTuTrongMangTheoId(layTatCaKhoaHoc(), maKhoaHoc))) {
        hienThiThongBao('Không thể xóa khóa học trong LocalStorage.', 'danger');
        return false;
    }
    dongBoKhiXoaKhoaHoc(maKhoaHoc);
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã xóa khóa học ' + maKhoaHoc + ' thành công!', 'info');
    return true;
}

/* =========================================================================
   PHAN HE 3: QUAN LY DON HANG & QUYEN HOC
   ========================================================================= */
function tinhLaiLuotMuaTatCaKhoaHoc() {
    var tatCaKhoaHoc = layTatCaKhoaHoc().slice();
    var danhSachDon = layTatCaDonHang();
    var demLuotMua = {};
    for (var i = 0; i < danhSachDon.length; i++) {
        if (!kiemTraTrangThaiDonHopLe(danhSachDon[i])) continue;
        var cacMon = danhSachDon[i].items || [];
        for (var j = 0; j < cacMon.length; j++) {
            var idMon = cacMon[j].id;
            demLuotMua[idMon] = (demLuotMua[idMon] || 0) + Number(cacMon[j].quantity || 1);
        }
    }
    for (var k = 0; k < tatCaKhoaHoc.length; k++) {
        tatCaKhoaHoc[k].purchases = demLuotMua[tatCaKhoaHoc[k].id] || 0;
    }
    return luuTatCaKhoaHoc(tatCaKhoaHoc);
}

function hienThiBangQuanLyDonHang() {
    var thanBang = document.getElementById('bang-quan-ly-don-hang');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-don-hang-quan-tri');
    var oTT = document.getElementById('loc-trang-thai-don-hang-admin');
    var tuKhoa = oTim ? oTim.value.trim().toLowerCase() : '';
    var locTT = oTT ? oTT.value : 'ALL';

    var tatCa = layTatCaDonHang();
    var danhSach = [];
    for (var i = 0; i < tatCa.length; i++) {
        var don = tatCa[i];
        var hopLe = kiemTraTrangThaiDonHopLe(don);
        var ttDon = don.orderStatus ? String(don.orderStatus).toLowerCase() : (hopLe ? 'paid' : 'cancelled');
        var khopTK = tuKhoa === '' ||
            (don.orderId || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (don.paymentCode || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (don.transferContent || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (don.customerName || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (don.customerEmail || '').toLowerCase().indexOf(tuKhoa) > -1;
        var khopTT = (locTT === 'ALL') ||
            (locTT === 'pending' && ttDon === 'pending') ||
            ((locTT === 'paid' || locTT === 'paid_simulated') && hopLe) ||
            (locTT === 'cancelled' && (ttDon === 'cancelled' || ttDon === 'refunded'));
        if (khopTK && khopTT) danhSach.push(don);
    }

    if (danhSach.length === 0) {
        thanBang.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Không có đơn hàng nào khớp bộ lọc.</td></tr>';
        vePhanTrangBangAdmin('phan-trang-don-hang-admin', 0, 1, 'don-hang');
        return;
    }

    var tongTrangDH = Math.ceil(danhSach.length / SO_DONG_BANG_ADMIN);
    if (trangDonHangAdmin > tongTrangDH) trangDonHangAdmin = tongTrangDH;
    if (trangDonHangAdmin < 1) trangDonHangAdmin = 1;
    var batDauDH = (trangDonHangAdmin - 1) * SO_DONG_BANG_ADMIN;
    var ketThucDH = Math.min(batDauDH + SO_DONG_BANG_ADMIN, danhSach.length);

    var html = '';
    for (var j = batDauDH; j < ketThucDH; j++) {
        html += taoHangDonHangQuanTri(danhSach[j]);
    }
    thanBang.innerHTML = html;
    vePhanTrangBangAdmin('phan-trang-don-hang-admin', danhSach.length, trangDonHangAdmin, 'don-hang');
}

function moChiTietDonHang(maDonHang) {
    var danhSach = layTatCaDonHang();
    var don = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].orderId === maDonHang) { don = danhSach[i]; break; }
    }
    if (!don) return;

    var tieuDe = document.getElementById('tieu-de-chi-tiet-don-hang');
    var noiDung = document.getElementById('noi-dung-chi-tiet-don-hang');
    if (tieuDe) tieuDe.textContent = 'Chi tiết đơn hàng ' + don.orderId;
    if (!noiDung) return;

    var monHtml = '';
    var cacMon = don.items || [];
    var tatCaTienDo = (typeof layBanDoTienDoToanHeThong === 'function') ? layBanDoTienDoToanHeThong() : {};
    var khoaEmail = String(don.customerEmail || '').trim().toLowerCase();
    var tienDoHocVien = (tatCaTienDo && khoaEmail && tatCaTienDo[khoaEmail]) ? tatCaTienDo[khoaEmail] : {};
    var banDoChungNhan = {};
    if (khoaEmail && typeof layTatCaChungNhan === 'function') {
        var dsCN = layTatCaChungNhan();
        for (var cIdx = 0; cIdx < dsCN.length; cIdx++) {
            var cn = dsCN[cIdx];
            if (cn && String(cn.userEmail || '').trim().toLowerCase() === khoaEmail && cn.courseId && cn.certCode) {
                banDoChungNhan[String(cn.courseId)] = String(cn.certCode);
            }
        }
    }
    var donHopLe = kiemTraTrangThaiDonHopLe(don);
    for (var m = 0; m < cacMon.length; m++) {
        var mon = cacMon[m] || {};
        var maKH = String(mon.id || '');
        var ttMon = mon.itemStatus || (donHopLe ? 'Đã kích hoạt' : (don.orderStatus === 'pending' ? 'Chờ xác nhận' : 'Đã thu hồi'));
        var lopTT = donHopLe ? 'bg-success-subtle text-success' : (don.orderStatus === 'pending' ? 'bg-warning-subtle text-warning' : 'bg-secondary-subtle text-secondary');
        var tdKhoa = tienDoHocVien[maKH];
        var phanTram = tdKhoa && typeof tdKhoa.percent === 'number' ? Math.max(0, Math.min(100, Math.round(tdKhoa.percent))) : 0;
        var maChungNhan = (tdKhoa && tdKhoa.certificateCode) ? tdKhoa.certificateCode : (banDoChungNhan[maKH] || '');
        var oTienDo = donHopLe
            ? '<span class="fw-semibold ' + (phanTram >= 100 ? 'text-success' : 'text-primary') + '">' + phanTram + '%</span>' + (maChungNhan ? '<div class="text-muted" style="font-size:11px;">' + maHoaHTML(maChungNhan) + '</div>' : '')
            : '<span class="text-muted">—</span>';
        monHtml += '<tr>' +
            '<td class="fw-semibold text-primary">' + maHoaHTML(maKH) + '</td>' +
            '<td><div class="fw-medium">' + maHoaHTML(mon.title || '') + '</div><div class="text-muted" style="font-size:11.5px;">' + maHoaHTML(mon.instructor || '') + '</div></td>' +
            '<td class="text-center">' + Number(mon.quantity || 1) + '</td>' +
            '<td class="text-end text-nowrap">' + maHoaHTML(dinhDangTienVND(mon.salePrice)) + '</td>' +
            '<td class="text-center"><span class="badge ' + lopTT + '">' + maHoaHTML(ttMon) + '</span></td>' +
            '<td class="text-center">' + oTienDo + '</td>' +
            '</tr>';
    }

    var html = '';
    html += '<div class="row g-2 small mb-3">';
    html += '  <div class="col-md-6"><strong>Học viên:</strong> ' + maHoaHTML(don.customerName || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Email:</strong> ' + maHoaHTML(don.customerEmail || '') + '</div>';
    html += '  <div class="col-md-6"><strong>SĐT:</strong> ' + maHoaHTML(don.customerPhone || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Ngày đặt:</strong> ' + maHoaHTML(don.createdAt || don.dateISO || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Phương thức:</strong> ' + maHoaHTML(don.paymentMethod || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Mã giao dịch / Nội dung CK:</strong> <strong class="text-danger">' + maHoaHTML(don.transferContent || don.paymentCode || '---') + '</strong></div>';
    html += '  <div class="col-md-6"><strong>Trạng thái:</strong> ' + maHoaHTML(don.status || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Tổng số khóa học:</strong> <strong>' + cacMon.length + ' khóa</strong></div>';
    html += '</div>';
    html += '<div class="table-responsive mb-3"><table class="table table-sm table-bordered align-middle mb-0 small"><thead class="table-light"><tr><th>Mã KH</th><th>Khóa học & Giảng viên</th><th class="text-center">SL</th><th class="text-end">Đơn giá</th><th class="text-center">Quyền học</th><th class="text-center">Tiến độ</th></tr></thead><tbody>' + monHtml + '</tbody></table></div>';
    html += '<div class="text-end small">';
    html += '  <div>Tạm tính: <strong>' + maHoaHTML(dinhDangTienVND(don.subtotalAmount !== undefined ? don.subtotalAmount : don.totalAmount)) + '</strong></div>';
    html += '  <div>Mã giảm giá: <strong>' + maHoaHTML(don.discountCode || 'Không áp dụng') + '</strong> (-' + maHoaHTML(dinhDangTienVND(don.discountAmount || 0)) + ')</div>';
    html += '  <div class="fs-6 text-danger fw-bold mt-1">Tổng thanh toán: ' + maHoaHTML(dinhDangTienVND(don.totalAmount)) + '</div>';
    html += '</div>';
    var ttHienTai = don.orderStatus || 'paid';
    if (ttHienTai === 'paid_simulated') ttHienTai = 'paid';
    html += '<div class="border-top pt-3 mt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">';
    html += '  <div class="d-flex align-items-center gap-2">';
    html += '    <label for="chon-trang-thai-don-chi-tiet" class="small fw-bold mb-0">Cập nhật trạng thái:</label>';
    html += '    <select id="chon-trang-thai-don-chi-tiet" class="form-select form-select-sm w-auto">';
    html += '      <option value="pending"' + (ttHienTai === 'pending' ? ' selected' : '') + '>Chờ xác nhận thanh toán</option>';
    html += '      <option value="paid"' + (ttHienTai === 'paid' ? ' selected' : '') + '>Đã thanh toán</option>';
    html += '      <option value="cancelled"' + (ttHienTai === 'cancelled' ? ' selected' : '') + '>Đã hủy</option>';
    html += '    </select>';
    html += '  </div>';
    html += '  <button type="button" id="nut-luu-trang-thai-don-chi-tiet" class="btn btn-primary btn-sm fw-semibold">Lưu trạng thái</button>';
    html += '</div>';
    noiDung.innerHTML = html;
    var nutLuuTT = document.getElementById('nut-luu-trang-thai-don-chi-tiet');
    if (nutLuuTT) {
        nutLuuTT.addEventListener('click', function() {
            var chon = document.getElementById('chon-trang-thai-don-chi-tiet');
            if (chon && capNhatTrangThaiDonHangCuThe(don.orderId, chon.value)) {
                dongModalBootstrap('hop-thoai-chi-tiet-don-hang');
            }
        });
    }
    moModalBootstrap('hop-thoai-chi-tiet-don-hang');
}

function capNhatTrangThaiDonHangCuThe(maDonHang, trangThaiMoi) {
    var danhSach = layTatCaDonHang().slice();
    var donMucTieu = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].orderId === maDonHang) { donMucTieu = danhSach[i]; break; }
    }
    if (!donMucTieu) return false;

    var nhanTrangThai = {
        pending: 'Chờ xác nhận thanh toán',
        paid: 'Đã thanh toán - Đã kích hoạt khóa học',
        cancelled: 'Đã hủy'
    };
    if (!nhanTrangThai[trangThaiMoi]) return false;

    donMucTieu.orderStatus = trangThaiMoi;
    donMucTieu.status = nhanTrangThai[trangThaiMoi];
    if (Array.isArray(donMucTieu.items)) {
        for (var j = 0; j < donMucTieu.items.length; j++) {
            if (donMucTieu.items[j]) {
                donMucTieu.items[j].itemStatus = (trangThaiMoi === 'paid')
                    ? 'Đã kích hoạt'
                    : (trangThaiMoi === 'pending' ? 'Chờ xác nhận thanh toán' : 'Đã thu hồi');
            }
        }
    }
    if (trangThaiMoi === 'paid') {
        if (typeof kiemTraHocVienDaSoHuuHetDon === 'function' && kiemTraHocVienDaSoHuuHetDon(donMucTieu, danhSach)) {
            donMucTieu.orderStatus = 'cancelled';
            donMucTieu.status = 'Đã đóng tự động (Học viên đã thanh toán và sở hữu khóa học ở đơn khác)';
            dangTuCapNhatDonAdmin = true;
            luuTatCaDonHang(danhSach);
            dangTuCapNhatDonAdmin = false;
            lamMoiBangDieuKhienQuanTri();
            hienThiThongBao('Không thể xác nhận đơn ' + maDonHang + ': Học viên đã thanh toán và sở hữu khóa học này ở đơn khác!', 'warning');
            return false;
        }
        if (!donMucTieu.paidAtISO) {
            donMucTieu.paidAtISO = new Date().toISOString();
        }
        if (!donMucTieu.purchaseLogged && Array.isArray(donMucTieu.items) && typeof ghiNhatKyTuongTac === 'function') {
            for (var pIdx = 0; pIdx < donMucTieu.items.length; pIdx++) {
                var monDaMua = donMucTieu.items[pIdx];
                if (monDaMua && monDaMua.id) {
                    ghiNhatKyTuongTac('PURCHASE', monDaMua.id, Number(monDaMua.salePrice || 0) * Number(monDaMua.quantity || 1));
                }
            }
            donMucTieu.purchaseLogged = true;
        }
        if (donMucTieu.discountCode && !donMucTieu.couponCounted && typeof tangLuotDungMaGiamGia === 'function') {
            if (tangLuotDungMaGiamGia(donMucTieu.discountCode)) {
                donMucTieu.couponCounted = true;
            }
        }
        if (typeof dongCacDonChoTrungKhoaHoc === 'function') {
            dongCacDonChoTrungKhoaHoc(danhSach, donMucTieu);
        }
    }
    dangTuCapNhatDonAdmin = true;
    var daLuuDon = luuTatCaDonHang(danhSach);
    dangTuCapNhatDonAdmin = false;
    if (!daLuuDon) {
        hienThiThongBao('Không thể lưu trạng thái đơn hàng mới.', 'danger');
        return false;
    }
    tinhLaiLuotMuaTatCaKhoaHoc();
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã cập nhật đơn ' + maDonHang + ' sang trạng thái: ' + nhanTrangThai[trangThaiMoi], 'success');
    return true;
}

function xacNhanThanhToanDonHang(maDonHang) {
    var danhSach = layTatCaDonHang();
    var donMucTieu = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].orderId === maDonHang) { donMucTieu = danhSach[i]; break; }
    }
    if (!donMucTieu) return;
    if (String(donMucTieu.orderStatus || '').toLowerCase() !== 'pending') {
        lamMoiBangDieuKhienQuanTri();
        hienThiThongBao('Đơn hàng ' + maDonHang + ' đã thay đổi trạng thái theo thời gian thực, không cần xác nhận lại.', 'info');
        return;
    }
    if (typeof kiemTraHocVienDaSoHuuHetDon === 'function' && kiemTraHocVienDaSoHuuHetDon(donMucTieu, danhSach)) {
        donMucTieu.orderStatus = 'cancelled';
        donMucTieu.status = 'Đã đóng tự động (Học viên đã thanh toán ở đơn khác)';
        dangTuCapNhatDonAdmin = true;
        luuTatCaDonHang(danhSach);
        dangTuCapNhatDonAdmin = false;
        lamMoiBangDieuKhienQuanTri();
        hienThiThongBao('Học viên đã thanh toán và sở hữu khóa học của đơn ' + maDonHang + ' rồi. Hệ thống đã tự động đóng đơn chờ trùng lặp này.', 'warning');
        return;
    }
    var maCK = donMucTieu.transferContent || donMucTieu.paymentCode || maDonHang;
    var cauHoi = 'Xác nhận đã nhận đủ ' + dinhDangTienVND(donMucTieu.totalAmount) + ' với nội dung chuyển khoản "' + maCK + '" cho đơn ' + maDonHang + '?';
    xacNhanHanhDongBootstrap('Xác nhận đã nhận tiền', cauHoi, function() {
        capNhatTrangThaiDonHangCuThe(maDonHang, 'paid');
    });
}

function xuLyDoiTrangThaiDonHang(maDonHang, boQuaXacNhan) {
    var danhSach = layTatCaDonHang().slice();
    var donMucTieu = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].orderId === maDonHang) { donMucTieu = danhSach[i]; break; }
    }
    if (!donMucTieu) return false;

    var dangHopLe = kiemTraTrangThaiDonHopLe(donMucTieu);
    var cauHoi = dangHopLe
        ? 'Xác nhận HỦY đơn hàng ' + maDonHang + '? Quyền học từ đơn này sẽ bị thu hồi nếu học viên không có đơn hợp lệ khác.'
        : 'Xác nhận KÍCH HOẠT LẠI đơn hàng ' + maDonHang + '?';

    if (!boQuaXacNhan) {
        xacNhanHanhDongBootstrap('Cập nhật đơn hàng', cauHoi, function() {
            xuLyDoiTrangThaiDonHang(maDonHang, true);
        });
        return false;
    }

    if (dangHopLe) {
        donMucTieu.orderStatus = 'cancelled';
        donMucTieu.status = 'Đã hủy (thu hồi quyền học từ đơn này)';
    } else {
        donMucTieu.orderStatus = 'paid';
        donMucTieu.status = 'Đã thanh toán - Đã kích hoạt khóa học';
    }

    dangTuCapNhatDonAdmin = true;
    var daCapNhatDon = luuTatCaDonHang(danhSach);
    dangTuCapNhatDonAdmin = false;
    if (!daCapNhatDon) {
        hienThiThongBao('Không thể cập nhật trạng thái đơn hàng.', 'danger');
        return false;
    }
    tinhLaiLuotMuaTatCaKhoaHoc();
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã cập nhật trạng thái đơn ' + maDonHang + ' và đồng bộ lại quyền học/lượt mua!', 'success');
    return true;
}

/* =========================================================================
   PHAN HE 4: QUAN LY HOC VIEN & TAI KHOAN
   ========================================================================= */

function demSoAdminHoatDong(danhSach) {
    var dem = 0;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i] && danhSach[i].role === 'admin' && !kiemTraTaiKhoanBiKhoa(danhSach[i])) {
            dem += 1;
        }
    }
    return dem;
}

function hienThiBangQuanLyNguoiDung() {
    var thanBang = document.getElementById('bang-quan-ly-nguoi-dung');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-nguoi-dung-quan-tri');
    var oVT = document.getElementById('loc-vai-tro-nguoi-dung-admin');
    var oTT = document.getElementById('loc-trang-thai-nguoi-dung-admin');
    var tuKhoa = oTim ? oTim.value.trim().toLowerCase() : '';
    var locVT = oVT ? oVT.value : 'ALL';
    var locTT = oTT ? oTT.value : 'ALL';

    var tatCa = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true).duLieu;
    var danhSach = [];
    for (var i = 0; i < tatCa.length; i++) {
        var u = tatCa[i];
        if (!u) continue;
        var biKhoa = kiemTraTaiKhoanBiKhoa(u);
        var vaiTro = (u.role === 'admin') ? 'admin' : 'user';
        var khopTK = tuKhoa === '' ||
            (u.fullName || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (u.email || '').toLowerCase().indexOf(tuKhoa) > -1 ||
            (u.phone || '').toLowerCase().indexOf(tuKhoa) > -1;
        var khopVT = (locVT === 'ALL') || (vaiTro === locVT) || (locVT === 'user' && (u.role === 'student' || u.role === 'user'));
        var khopTT = (locTT === 'ALL') || (locTT === 'locked' && biKhoa) || (locTT === 'active' && !biKhoa);
        if (khopTK && khopVT && khopTT) danhSach.push(u);
    }

    if (danhSach.length === 0) {
        thanBang.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Không tìm thấy tài khoản phù hợp.</td></tr>';
        return;
    }

    var adminHienTai = layQuanTriVienHienTai();
    var html = '';
    for (var j = 0; j < danhSach.length; j++) {
        html += taoHangNguoiDungQuanTri(danhSach[j], tatCa, adminHienTai);
    }
    thanBang.innerHTML = html;
    capNhatThongBaoVaHuyHieuAdmin(layTatCaLienHe());
}

function moChiTietHocVien(maNguoiDung) {
    var danhSach = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true).duLieu;
    var tk = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maNguoiDung) { tk = danhSach[i]; break; }
    }
    if (!tk) return;

    var tieuDe = document.getElementById('tieu-de-chi-tiet-hoc-vien');
    var noiDung = document.getElementById('noi-dung-chi-tiet-hoc-vien');
    if (tieuDe) tieuDe.textContent = 'Hồ sơ: ' + (tk.fullName || tk.email);
    if (!noiDung) return;

    var emailThuong = String(tk.email || '').trim().toLowerCase();
    var tatCaDon = layTatCaDonHang();
    var donCuaUser = [];
    var khoaDaSoHuu = [];
    for (var d = 0; d < tatCaDon.length; d++) {
        var eDon = tatCaDon[d].customerEmail ? String(tatCaDon[d].customerEmail).trim().toLowerCase() : '';
        if (eDon === emailThuong) {
            donCuaUser.push(tatCaDon[d]);
            if (kiemTraTrangThaiDonHopLe(tatCaDon[d]) && Array.isArray(tatCaDon[d].items)) {
                for (var m = 0; m < tatCaDon[d].items.length; m++) {
                    var monDon = tatCaDon[d].items[m];
                    if (monDon && typeof monDon === 'object') {
                        var tenK = monDon.title || monDon.id;
                        if (tenK && khoaDaSoHuu.indexOf(tenK) === -1) khoaDaSoHuu.push(tenK);
                    }
                }
            }
        }
    }

    var html = '<div class="row g-2 small mb-3">';
    html += '  <div class="col-md-6"><strong>Họ tên:</strong> ' + maHoaHTML(tk.fullName || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Email:</strong> ' + maHoaHTML(tk.email || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Số điện thoại:</strong> ' + maHoaHTML(tk.phone || '') + '</div>';
    html += '  <div class="col-md-6"><strong>Trạng thái:</strong> ' + (kiemTraTaiKhoanBiKhoa(tk) ? 'Đang bị khóa' : 'Đang hoạt động') + '</div>';
    html += '</div>';
    html += '<h6 class="fw-bold small">Khóa học đang sở hữu hợp lệ (' + khoaDaSoHuu.length + ')</h6>';
    if (khoaDaSoHuu.length === 0) {
        html += '<p class="text-muted small">Chưa sở hữu khóa học nào.</p>';
    } else {
        html += '<ul class="small mb-3">';
        for (var k = 0; k < khoaDaSoHuu.length; k++) html += '<li>' + maHoaHTML(khoaDaSoHuu[k]) + '</li>';
        html += '</ul>';
    }
    html += '<h6 class="fw-bold small">Lịch sử đơn hàng (' + donCuaUser.length + ')</h6>';
    if (donCuaUser.length === 0) {
        html += '<p class="text-muted small mb-0">Chưa có đơn hàng nào.</p>';
    } else {
        html += '<div class="table-responsive"><table class="table table-sm table-bordered mb-0 small"><thead class="table-light"><tr><th>Mã ĐH</th><th>Ngày</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>';
        for (var r = 0; r < donCuaUser.length; r++) {
            html += '<tr><td>' + maHoaHTML(donCuaUser[r].orderId) + '</td><td>' + maHoaHTML(donCuaUser[r].dateISO || '') + '</td><td>' + maHoaHTML(dinhDangTienVND(donCuaUser[r].totalAmount)) + '</td><td>' + maHoaHTML(donCuaUser[r].status || '') + '</td></tr>';
        }
        html += '</tbody></table></div>';
    }
    var vaiTroHienTai = (tk.role === 'admin') ? 'admin' : 'user';
    html += '<form id="bieu-mau-sua-tai-khoan-admin" class="border-top pt-3 mt-3">';
    html += '  <h6 class="fw-bold small text-primary mb-2"><i class="bi bi-pencil-square me-1"></i>Chỉnh sửa thông tin &amp; Phân quyền</h6>';
    html += '  <div class="row g-2 mb-2">';
    html += '    <div class="col-md-6"><label class="form-label small fw-semibold mb-1">Họ tên</label><input type="text" id="sua-ho-ten-user-admin" class="form-control form-control-sm" value="' + maHoaHTML(tk.fullName || '') + '" required></div>';
    html += '    <div class="col-md-6"><label class="form-label small fw-semibold mb-1">Số điện thoại</label><input type="tel" id="sua-sdt-user-admin" class="form-control form-control-sm" value="' + maHoaHTML(tk.phone || '') + '" minlength="10" maxlength="10"></div>';
    html += '    <div class="col-md-7"><label class="form-label small fw-semibold mb-1">Địa chỉ</label><input type="text" id="sua-dia-chi-user-admin" class="form-control form-control-sm" value="' + maHoaHTML(tk.address || '') + '"></div>';
    html += '    <div class="col-md-5"><label class="form-label small fw-semibold mb-1">Vai trò</label><select id="sua-vai-tro-user-admin" class="form-select form-select-sm"><option value="user"' + (vaiTroHienTai === 'user' ? ' selected' : '') + '>Học viên</option><option value="admin"' + (vaiTroHienTai === 'admin' ? ' selected' : '') + '>Quản trị viên</option></select></div>';
    html += '  </div>';
    html += '  <div class="text-end"><button type="submit" class="btn btn-primary btn-sm fw-semibold">Lưu thay đổi tài khoản</button></div>';
    html += '</form>';

    noiDung.innerHTML = html;
    var oSdtSuaUser = document.getElementById('sua-sdt-user-admin');
    if (oSdtSuaUser && typeof ganChiChoNhapSo === 'function') {
        ganChiChoNhapSo(oSdtSuaUser, 10);
    }
    var bieuMauSuaUser = document.getElementById('bieu-mau-sua-tai-khoan-admin');
    if (bieuMauSuaUser) {
        bieuMauSuaUser.addEventListener('submit', function(e) {
            e.preventDefault();
            luuChinhSuaNguoiDungTuAdmin(tk.id);
        });
    }
    moModalBootstrap('hop-thoai-chi-tiet-hoc-vien');
}

function luuChinhSuaNguoiDungTuAdmin(maNguoiDung) {
    if (!kiemTraLaQuanTriVien()) return false;
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) return false;
    var danhSach = ketQuaDoc.duLieu.slice();
    var hoTenMoi = document.getElementById('sua-ho-ten-user-admin').value.trim();
    var sdtMoi = document.getElementById('sua-sdt-user-admin').value.trim();
    var diaChiMoi = document.getElementById('sua-dia-chi-user-admin').value.trim();
    var vaiTroMoi = document.getElementById('sua-vai-tro-user-admin').value;
    if (vaiTroMoi !== 'admin') vaiTroMoi = 'user';

    if (hoTenMoi === '') {
        hienThiThongBao('Họ tên không được để trống!', 'danger');
        return false;
    }
    if (sdtMoi !== '' && !/^[0-9]{10}$/.test(sdtMoi)) {
        hienThiThongBao('Số điện thoại không hợp lệ! Vui lòng nhập chính xác 10 chữ số.', 'danger');
        return false;
    }

    var tongAdmin = demSoAdminHoatDong(danhSach);
    var adminHienTai = layQuanTriVienHienTai();
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maNguoiDung) {
            if (danhSach[i].role === 'admin' && vaiTroMoi !== 'admin' && tongAdmin <= 1) {
                hienThiThongBao('Không thể hạ quyền Admin cuối cùng đang hoạt động trong hệ thống!', 'warning');
                return false;
            }
            danhSach[i].fullName = hoTenMoi;
            danhSach[i].phone = sdtMoi;
            danhSach[i].address = diaChiMoi;
            danhSach[i].role = vaiTroMoi;
            if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, danhSach)) {
                hienThiThongBao('Không thể lưu thay đổi tài khoản.', 'danger');
                return false;
            }
            if (adminHienTai && typeof adminHienTai.email === 'string' && danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() === adminHienTai.email.toLowerCase()) {
                if (vaiTroMoi !== 'admin') {
                    xoaQuanTriVienHienTai();
                    window.location.replace(layDuongDanTrang('admin-login.html'));
                    return true;
                }
                adminHienTai.fullName = hoTenMoi;
                adminHienTai.phone = sdtMoi;
                luuQuanTriVienHienTai(adminHienTai);
                hienThiThongTinAdminHeader();
            }
            dongModalBootstrap('hop-thoai-chi-tiet-hoc-vien');
            lamMoiBangDieuKhienQuanTri();
            hienThiThongBao('Đã cập nhật thông tin & vai trò tài khoản thành công!', 'success');
            return true;
        }
    }
    return false;
}

function xuLyDoiTrangThaiKhoaNguoiDung(maNguoiDung) {
    var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        hienThiThongBao('Dữ liệu taiKhoan đang gặp lỗi JSON.', 'danger');
        return false;
    }
    var danhSach = ketQuaDoc.duLieu.slice();
    var adminHienTai = layQuanTriVienHienTai();
    var trangThaiMoi = 'active';
    var daCapNhat = false;

    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maNguoiDung) {
            if ((danhSach[i].email === EMAIL_QUAN_TRI_MAC_DINH && danhSach[i].role === 'admin') ||
                (adminHienTai && danhSach[i].email === adminHienTai.email)) {
                hienThiThongBao('Không thể khóa tài khoản Quản trị viên đang sử dụng!', 'warning');
                return false;
            }
            trangThaiMoi = kiemTraTaiKhoanBiKhoa(danhSach[i]) ? 'active' : 'locked';
            danhSach[i].status = trangThaiMoi;
            daCapNhat = true;
            break;
        }
    }
    if (!daCapNhat) return false;
    if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, danhSach)) {
        hienThiThongBao('Không thể lưu trạng thái tài khoản vào LocalStorage.', 'danger');
        return false;
    }
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao(trangThaiMoi === 'locked' ? 'Đã khóa tài khoản học viên!' : 'Đã mở khóa tài khoản học viên!', 'info');
    return true;
}

/* =========================================================================
   PHAN HE 5: QUAN LY DANH MUC (danhMuc)
   ========================================================================= */
function demSoKhoaHocTheoDanhMuc(tenDanhMuc) {
    var tatCa = layTatCaKhoaHoc();
    var dem = 0;
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i].category === tenDanhMuc) dem = dem + 1;
    }
    return dem;
}

function hienThiBangQuanLyDanhMuc() {
    var thanBang = document.getElementById('bang-quan-ly-danh-muc');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-danh-muc-quan-tri');
    var tuKhoa = oTim ? oTim.value.trim().toLowerCase() : '';
    var tatCa = layTatCaDanhMuc();
    var html = '';

    for (var i = 0; i < tatCa.length; i++) {
        var dm = tatCa[i];
        var khop = tuKhoa === '' || (dm.name || '').toLowerCase().indexOf(tuKhoa) > -1 || (dm.slug || '').toLowerCase().indexOf(tuKhoa) > -1;
        if (!khop) continue;
        var soKH = demSoKhoaHocTheoDanhMuc(dm.name);
        html += taoHangDanhMucQuanTri(dm, soKH);
    }

    thanBang.innerHTML = html || '<tr><td colspan="6" class="text-center text-muted py-4">Không tìm thấy danh mục.</td></tr>';
}

function moHopThoaiThemDanhMuc() {
    document.getElementById('tieu-de-hop-thoai-danh-muc').textContent = 'Thêm danh mục mới';
    document.getElementById('che-do-sua-danh-muc').value = 'ADD';
    document.getElementById('ma-danh-muc-dang-sua').value = '';
    document.getElementById('nhap-ten-danh-muc').value = '';
    document.getElementById('nhap-mo-ta-danh-muc').value = '';
    document.getElementById('nhap-trang-thai-danh-muc').value = 'active';
    moModalBootstrap('hop-thoai-danh-muc');
}

function moHopThoaiSuaDanhMuc(maDM) {
    var tatCa = layTatCaDanhMuc();
    var dm = null;
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i].id === maDM) { dm = tatCa[i]; break; }
    }
    if (!dm) return;
    document.getElementById('tieu-de-hop-thoai-danh-muc').textContent = 'Chỉnh sửa danh mục';
    document.getElementById('che-do-sua-danh-muc').value = 'EDIT';
    document.getElementById('ma-danh-muc-dang-sua').value = dm.id;
    document.getElementById('nhap-ten-danh-muc').value = dm.name || '';
    document.getElementById('nhap-mo-ta-danh-muc').value = dm.description || '';
    document.getElementById('nhap-trang-thai-danh-muc').value = dm.status || 'active';
    moModalBootstrap('hop-thoai-danh-muc');
}

function xuLyLuuDanhMuc(boQuaXacNhan) {
    var cheDo = document.getElementById('che-do-sua-danh-muc').value;
    var maDangSua = document.getElementById('ma-danh-muc-dang-sua').value;
    var tenMoi = document.getElementById('nhap-ten-danh-muc').value.trim();
    var moTa = document.getElementById('nhap-mo-ta-danh-muc').value.trim();
    var trangThai = document.getElementById('nhap-trang-thai-danh-muc').value || 'active';

    if (tenMoi === '') {
        hienThiThongBao('Tên danh mục không được để trống!', 'danger');
        return false;
    }

    var slugMoi = taoSlugDanhMuc(tenMoi);
    var danhSach = layTatCaDanhMuc().slice();
    for (var i = 0; i < danhSach.length; i++) {
        if (cheDo === 'EDIT' && danhSach[i].id === maDangSua) continue;
        if (String(danhSach[i].name || '').toLowerCase() === tenMoi.toLowerCase() || danhSach[i].slug === slugMoi) {
            hienThiThongBao('Tên hoặc slug danh mục đã tồn tại!', 'danger');
            return false;
        }
    }

    var lucNay = new Date().toLocaleString('vi-VN');
    if (cheDo === 'ADD') {
        danhSach.push({
            id: taoMaDuyNhat('CAT_', danhSach, 'id'),
            name: tenMoi, slug: slugMoi, description: moTa, status: trangThai,
            createdAt: lucNay, updatedAt: lucNay
        });
    } else {
        var tenCu = '';
        for (var j = 0; j < danhSach.length; j++) {
            if (danhSach[j].id === maDangSua) {
                tenCu = danhSach[j].name;
                danhSach[j].name = tenMoi;
                danhSach[j].slug = slugMoi;
                danhSach[j].description = moTa;
                danhSach[j].status = trangThai;
                danhSach[j].updatedAt = lucNay;
                break;
            }
        }
        if (tenCu !== '' && tenCu !== tenMoi) {
            var soBiAnhHuong = demSoKhoaHocTheoDanhMuc(tenCu);
            if (soBiAnhHuong > 0 && !boQuaXacNhan) {
                if (boQuaXacNhan !== true) {
                    xacNhanHanhDongBootstrap('Đổi tên danh mục', 'Đổi tên "' + tenCu + '" thành "' + tenMoi + '" sẽ tự động cập nhật cho ' + soBiAnhHuong + ' khóa học liên quan. Tiếp tục?', function() {
                        xuLyLuuDanhMuc(true);
                    });
                    return false;
                }
            }
            var tatCaKH = layTatCaKhoaHoc().slice();
            for (var k = 0; k < tatCaKH.length; k++) {
                if (tatCaKH[k].category === tenCu) {
                    tatCaKH[k].category = tenMoi;
                }
            }
            luuTatCaKhoaHoc(tatCaKH);
        }
    }

    if (!luuTatCaDanhMuc(danhSach)) {
        hienThiThongBao('Không thể lưu danh mục vào LocalStorage.', 'danger');
        return false;
    }
    dongModalBootstrap('hop-thoai-danh-muc');
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã lưu danh mục "' + tenMoi + '" thành công!', 'success');
    return true;
}

function xuLyXoaDanhMuc(maDM, boQuaXacNhan) {
    var danhSach = layTatCaDanhMuc();
    var dm = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maDM) { dm = danhSach[i]; break; }
    }
    if (!dm) return false;
    var soKH = demSoKhoaHocTheoDanhMuc(dm.name);
    if (soKH > 0) {
        hienThiThongBao('Không thể xóa danh mục "' + dm.name + '" vì đang có ' + soKH + ' khóa học tham chiếu. Hãy chuyển khóa học hoặc chọn Ẩn danh mục!', 'warning');
        return false;
    }
    if (boQuaXacNhan !== true) { xacNhanHanhDongBootstrap('Xóa danh mục', 'Bạn có chắc chắn muốn xóa danh mục "' + dm.name + '"?', function() { xuLyXoaDanhMuc(maDM, true); }); return false; }
    if (!luuTatCaDanhMuc(xoaPhanTuTrongMangTheoId(danhSach, maDM, 'id'))) {
        hienThiThongBao('Không thể xóa danh mục trong LocalStorage.', 'danger');
        return false;
    }
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã xóa danh mục "' + dm.name + '".', 'info');
    return true;
}

/* =========================================================================
   PHAN HE 6: QUAN LY MA GIAM GIA (maGiamGia)
   ========================================================================= */
function xacDinhTrangThaiVoucher(v) {
    var homNay = layChuoiNgayHomNay();
    if (!v.isActive) return 'INACTIVE';
    if (v.expiresAt && homNay > v.expiresAt) return 'EXPIRED';
    if (Number(v.usageLimit || 0) > 0 && Number(v.usedCount || 0) >= Number(v.usageLimit)) return 'EXHAUSTED';
    return 'ACTIVE';
}

function hienThiBangQuanLyMaGiamGia() {
    var thanBang = document.getElementById('bang-quan-ly-ma-giam-gia');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-ma-giam-gia-quan-tri');
    var oLoc = document.getElementById('loc-trang-thai-voucher-admin');
    var tuKhoa = oTim ? oTim.value.trim().toUpperCase() : '';
    var locTT = oLoc ? oLoc.value : 'ALL';

    var tatCa = layTatCaMaGiamGia();
    var html = '';
    for (var i = 0; i < tatCa.length; i++) {
        var v = tatCa[i];
        var tt = xacDinhTrangThaiVoucher(v);
        if (tuKhoa !== '' && String(v.code || '').toUpperCase().indexOf(tuKhoa) === -1) continue;
        if (locTT !== 'ALL' && tt !== locTT) continue;

        html += taoHangVoucherQuanTri(v, tt);
    }

    thanBang.innerHTML = html || '<tr><td colspan="7" class="text-center text-muted py-4">Không có mã giảm giá nào.</td></tr>';
}

function moHopThoaiThemVoucher() {
    document.getElementById('tieu-de-hop-thoai-ma-giam-gia').textContent = 'Tạo mã giảm giá mới';
    document.getElementById('che-do-sua-voucher').value = 'ADD';
    var oMa = document.getElementById('nhap-ma-voucher');
    oMa.value = ''; oMa.readOnly = false;
    document.getElementById('nhap-loai-giam-voucher').value = 'percent';
    document.getElementById('nhap-gia-tri-voucher').value = '10';
    document.getElementById('nhap-don-toi-thieu-voucher').value = '0';
    document.getElementById('nhap-gioi-han-luot-voucher').value = '0';
    document.getElementById('nhap-han-su-dung-voucher').value = '';
    document.getElementById('chon-kich-hoat-voucher').checked = true;
    moModalBootstrap('hop-thoai-ma-giam-gia');
}

function moHopThoaiSuaVoucher(maCode) {
    var tatCa = layTatCaMaGiamGia();
    var v = null;
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i].code === maCode) { v = tatCa[i]; break; }
    }
    if (!v) return;
    document.getElementById('tieu-de-hop-thoai-ma-giam-gia').textContent = 'Chỉnh sửa mã ' + v.code;
    document.getElementById('che-do-sua-voucher').value = 'EDIT';
    var oMa = document.getElementById('nhap-ma-voucher');
    oMa.value = v.code; oMa.readOnly = true;
    document.getElementById('nhap-loai-giam-voucher').value = v.discountType || 'percent';
    document.getElementById('nhap-gia-tri-voucher').value = Number(v.discountValue || 0);
    document.getElementById('nhap-don-toi-thieu-voucher').value = Number(v.minOrderValue || 0);
    document.getElementById('nhap-gioi-han-luot-voucher').value = Number(v.usageLimit || 0);
    document.getElementById('nhap-han-su-dung-voucher').value = v.expiresAt || '';
    document.getElementById('chon-kich-hoat-voucher').checked = Boolean(v.isActive);
    moModalBootstrap('hop-thoai-ma-giam-gia');
}

function xuLyLuuVoucher() {
    var cheDo = document.getElementById('che-do-sua-voucher').value;
    var ma = document.getElementById('nhap-ma-voucher').value.trim().toUpperCase().replace(/\s+/g, '');
    var loai = document.getElementById('nhap-loai-giam-voucher').value;
    var giaTri = Number(document.getElementById('nhap-gia-tri-voucher').value);
    var donToiThieu = Number(document.getElementById('nhap-don-toi-thieu-voucher').value || 0);
    var gioiHan = Number(document.getElementById('nhap-gioi-han-luot-voucher').value || 0);
    var hanDung = document.getElementById('nhap-han-su-dung-voucher').value.trim();
    var kichHoat = document.getElementById('chon-kich-hoat-voucher').checked;

    if (ma === '') {
        hienThiThongBao('Mã voucher không được để trống!', 'danger');
        return false;
    }
    if (loai === 'percent' && (isNaN(giaTri) || giaTri < 1 || giaTri > 100)) {
        hienThiThongBao('Giảm theo phần trăm phải từ 1% đến 100%!', 'danger');
        return false;
    }
    if (loai === 'fixed' && (isNaN(giaTri) || giaTri <= 0)) {
        hienThiThongBao('Số tiền giảm phải lớn hơn 0!', 'danger');
        return false;
    }
    if (isNaN(donToiThieu) || donToiThieu < 0 || isNaN(gioiHan) || gioiHan < 0) {
        hienThiThongBao('Đơn tối thiểu và giới hạn lượt phải là số không âm!', 'danger');
        return false;
    }

    var danhSach = layTatCaMaGiamGia().slice();
    var lucNay = new Date().toLocaleString('vi-VN');
    if (cheDo === 'ADD') {
        for (var i = 0; i < danhSach.length; i++) {
            if (danhSach[i].code === ma) {
                hienThiThongBao('Mã giảm giá "' + ma + '" đã tồn tại!', 'danger');
                return false;
            }
        }
        danhSach.unshift({
            code: ma, discountType: loai, discountValue: giaTri,
            minOrderValue: donToiThieu, usageLimit: gioiHan, usedCount: 0,
            isActive: kichHoat, expiresAt: hanDung, createdAt: lucNay, updatedAt: lucNay
        });
    } else {
        for (var j = 0; j < danhSach.length; j++) {
            if (danhSach[j].code === ma) {
                danhSach[j].discountType = loai;
                danhSach[j].discountValue = giaTri;
                danhSach[j].minOrderValue = donToiThieu;
                danhSach[j].usageLimit = gioiHan;
                danhSach[j].isActive = kichHoat;
                danhSach[j].expiresAt = hanDung;
                danhSach[j].updatedAt = lucNay;
                break;
            }
        }
    }

    if (!luuTatCaMaGiamGia(danhSach)) {
        hienThiThongBao('Không thể lưu mã giảm giá vào LocalStorage.', 'danger');
        return false;
    }
    dongModalBootstrap('hop-thoai-ma-giam-gia');
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã lưu mã giảm giá ' + ma + ' thành công!', 'success');
    return true;
}

function xuLyBatTatVoucher(maCode) {
    var danhSach = layTatCaMaGiamGia().slice();
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].code === maCode) {
            danhSach[i].isActive = !danhSach[i].isActive;
            danhSach[i].updatedAt = new Date().toLocaleString('vi-VN');
            break;
        }
    }
    if (!luuTatCaMaGiamGia(danhSach)) return false;
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã đổi trạng thái mã ' + maCode + '.', 'info');
    return true;
}

function xuLyXoaVoucher(maCode, boQuaXacNhan) {
    if (boQuaXacNhan !== true) { xacNhanHanhDongBootstrap('Xóa mã giảm giá', 'Bạn có chắc chắn muốn xóa mã giảm giá ' + maCode + '?', function() { xuLyXoaVoucher(maCode, true); }); return false; }
    var danhSach = xoaPhanTuTrongMangTheoId(layTatCaMaGiamGia(), maCode, 'code');
    if (!luuTatCaMaGiamGia(danhSach)) return false;
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã xóa mã giảm giá ' + maCode + '.', 'info');
    return true;
}

/* =========================================================================
   PHAN HE 7: QUAN LY DANH GIA
   ========================================================================= */
function hienThiBangQuanLyDanhGia() {
    var thanBang = document.getElementById('bang-quan-ly-danh-gia');
    if (!thanBang) return;

    var oTim = document.getElementById('o-tim-danh-gia-quan-tri');
    var tuKhoa = oTim ? oTim.value.trim().toLowerCase() : '';
    var tatCa = layTatCaDanhGia();
    var html = '';
    for (var i = 0; i < tatCa.length; i++) {
        var rev = tatCa[i];
        if (tuKhoa !== '' && (rev.courseId || '').toLowerCase().indexOf(tuKhoa) === -1 && (rev.userName || '').toLowerCase().indexOf(tuKhoa) === -1 && (rev.comment || '').toLowerCase().indexOf(tuKhoa) === -1) {
            continue;
        }
        html += taoHangDanhGiaQuanTri(rev);
    }

    thanBang.innerHTML = html || '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có đánh giá sao nào.</td></tr>';
}

function xuLyXoaDanhGia(maDanhGia, maKhoaHoc, boQuaXacNhan) {
    if (boQuaXacNhan !== true) { xacNhanHanhDongBootstrap('Xóa đánh giá', 'Xóa đánh giá này? Điểm trung bình khóa học sẽ tự động tính lại.', function() { xuLyXoaDanhGia(maDanhGia, maKhoaHoc, true); }); return false; }
    var danhSachMoi = xoaPhanTuTrongMangTheoId(layTatCaDanhGia(), maDanhGia, 'id');
    if (!luuTatCaDanhGia(danhSachMoi)) return false;
    tinhLaiDiemDanhGiaKhoaHoc(maKhoaHoc);
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao('Đã xóa đánh giá và cập nhật lại điểm sao trung bình!', 'info');
    return true;
}

var kyThongKeDangChon = 'all';
var duLieuXuatCsvThongKe = { mangDM: [], mangKhoa: [], mangVoucher: [], tongDoanhThu: 0, tongDoanhThuGop: 0, tongChietKhau: 0, tienChoDoiSoat: 0, tienDonHuy: 0, ky: 'all' };

function locTheoKyThongKe(ngayObj, ky) {
    if (ky === 'all') return true;
    var homNay = chuanHoaDauNgay(new Date());
    var lech = tinhSoNgayLech(homNay, ngayObj);
    if (lech === null) return false;
    if (ky === '7d') {
        return lech >= 0 && lech < 7;
    }
    if (ky === '30d') {
        return lech >= 0 && lech < 30;
    }
    if (ky === 'quarter') {
        var quyHienTai = Math.floor(homNay.getMonth() / 3);
        var ng = chuanHoaDauNgay(ngayObj);
        return ng.getFullYear() === homNay.getFullYear() && Math.floor(ng.getMonth() / 3) === quyHienTai;
    }
    return true;
}

function hienThiPhanHeThongKe() {
    var cacNutKy = document.querySelectorAll('.nut-loc-ky-thong-ke');
    for (var nk = 0; nk < cacNutKy.length; nk++) {
        if (cacNutKy[nk].getAttribute('data-da-gan-ky-tk') !== '1') {
            cacNutKy[nk].setAttribute('data-da-gan-ky-tk', '1');
            cacNutKy[nk].addEventListener('click', function() {
                kyThongKeDangChon = this.getAttribute('data-ky-tk') || 'all';
                var tatCa = document.querySelectorAll('.nut-loc-ky-thong-ke');
                for (var z = 0; z < tatCa.length; z++) {
                    tatCa[z].classList.toggle('active', tatCa[z].getAttribute('data-ky-tk') === kyThongKeDangChon);
                }
                hienThiPhanHeThongKe();
            });
        }
    }

    var dsKhoaHoc = layTatCaKhoaHoc();
    var dsDanhMuc = layTatCaDanhMuc();
    var tatCaDon = layTatCaDonHang();
    var dsDonHang = [];
    for (var f = 0; f < tatCaDon.length; f++) {
        var ng = layNgayDonHangHopLe(tatCaDon[f]);
        if (locTheoKyThongKe(ng, kyThongKeDangChon)) {
            dsDonHang.push(tatCaDon[f]);
        }
    }

    var banDoKhoa = {};
    for (var i = 0; i < dsKhoaHoc.length; i++) {
        if (dsKhoaHoc[i] && dsKhoaHoc[i].id) {
            banDoKhoa[dsKhoaHoc[i].id] = dsKhoaHoc[i];
        }
    }

    var tongDoanhThu = 0;
    var tongDoanhThuGop = 0;
    var tongChietKhau = 0;
    var tienChoDoiSoat = 0;
    var tienDonHuy = 0;
    var soDonHoanThanh = 0;
    var soDonChoThuc = 0;
    var soDonHuy = 0;
    var tongLuotDangKy = 0;
    var demDonTheoHocVien = {};
    var thongKeTheoKhoa = {};
    var thongKeTheoDanhMuc = {};
    var thongKeVoucher = {};

    for (var d = 0; d < dsDanhMuc.length; d++) {
        if (dsDanhMuc[d] && dsDanhMuc[d].name) {
            thongKeTheoDanhMuc[dsDanhMuc[d].name] = { name: dsDanhMuc[d].name, courses: 0, sold: 0, revenue: 0 };
        }
    }
    for (var c = 0; c < dsKhoaHoc.length; c++) {
        var catName = (dsKhoaHoc[c] && dsKhoaHoc[c].category) ? dsKhoaHoc[c].category : 'Khác';
        if (!thongKeTheoDanhMuc[catName]) {
            thongKeTheoDanhMuc[catName] = { name: catName, courses: 0, sold: 0, revenue: 0 };
        }
        thongKeTheoDanhMuc[catName].courses += 1;
    }

    for (var o = 0; o < dsDonHang.length; o++) {
        var don = dsDonHang[o];
        var tc = tinhTaiChinhDonHangChuan(don, tatCaDon);
        if (tc.laDonChoThuc) {
            soDonChoThuc += 1;
            tienChoDoiSoat += tc.thucThuThuan;
            continue;
        }
        if (tc.trangThaiKeToan === 'cancelled') {
            soDonHuy += 1;
            tienDonHuy += tc.thucThuThuan;
            continue;
        }
        if (!tc.hopLeDoanhThu) continue;

        soDonHoanThanh += 1;
        var tongDon = tc.thucThuThuan;
        var giamDon = tc.tienGiam;
        tongDoanhThu += tongDon;
        tongDoanhThuGop += tc.tamTinhGop;
        tongChietKhau += giamDon;

        var emailMua = String(don.customerEmail || don.userEmail || '').trim().toLowerCase();
        if (emailMua) {
            demDonTheoHocVien[emailMua] = (demDonTheoHocVien[emailMua] || 0) + 1;
        }

        var maVoucher = tc.maGiamGia;
        if (maVoucher) {
            if (!thongKeVoucher[maVoucher]) {
                thongKeVoucher[maVoucher] = { code: maVoucher, uses: 0, discount: 0, revenue: 0 };
            }
            thongKeVoucher[maVoucher].uses += 1;
            thongKeVoucher[maVoucher].discount += giamDon;
            thongKeVoucher[maVoucher].revenue += tongDon;
        }

        var danhSachPhanBo = phanBoDoanhThuTheoMonChuan(don, tongDon);
        for (var it = 0; it < danhSachPhanBo.length; it++) {
            var pb = danhSachPhanBo[it];
            var item = pb.item;
            var maKH = item.id || item.courseId || '';
            var qty = pb.qty;
            var doanhThuPhanBo = pb.doanhThu;
            tongLuotDangKy += qty;

            var kh = banDoKhoa[maKH] || null;
            var tenKH = (kh && kh.title) || item.title || maKH || 'Khóa học';
            var dmKH = (kh && kh.category) || item.category || 'Khác';
            var soLuotDG = kh ? Number(kh.ratingCount || 0) : 0;
            var saoKH = (kh && soLuotDG > 0 && Number(kh.rating || 0) > 0) ? Number(kh.rating) : 0;

            if (!thongKeTheoKhoa[maKH || tenKH]) {
                thongKeTheoKhoa[maKH || tenKH] = { id: maKH, title: tenKH, category: dmKH, sold: 0, revenue: 0, rating: saoKH, ratingCount: soLuotDG };
            }
            thongKeTheoKhoa[maKH || tenKH].sold += qty;
            thongKeTheoKhoa[maKH || tenKH].revenue += doanhThuPhanBo;

            if (!thongKeTheoDanhMuc[dmKH]) {
                thongKeTheoDanhMuc[dmKH] = { name: dmKH, courses: 0, sold: 0, revenue: 0 };
            }
            thongKeTheoDanhMuc[dmKH].sold += qty;
            thongKeTheoDanhMuc[dmKH].revenue += doanhThuPhanBo;
        }
    }

    var soHocVienMua = 0;
    var soHocVienQuayLai = 0;
    for (var em in demDonTheoHocVien) {
        if (Object.prototype.hasOwnProperty.call(demDonTheoHocVien, em)) {
            soHocVienMua += 1;
            if (demDonTheoHocVien[em] >= 2) soHocVienQuayLai += 1;
        }
    }
    var tyLeQuayLai = soHocVienMua > 0 ? Math.round((soHocVienQuayLai / soHocVienMua) * 100) : 0;

    var mangKhoa = [];
    for (var keyK in thongKeTheoKhoa) {
        if (Object.prototype.hasOwnProperty.call(thongKeTheoKhoa, keyK)) mangKhoa.push(thongKeTheoKhoa[keyK]);
    }
    mangKhoa.sort(function(a, b) { return b.revenue - a.revenue || b.sold - a.sold; });

    var mangDM = [];
    for (var keyD in thongKeTheoDanhMuc) {
        if (Object.prototype.hasOwnProperty.call(thongKeTheoDanhMuc, keyD)) mangDM.push(thongKeTheoDanhMuc[keyD]);
    }
    mangDM.sort(function(a, b) { return b.revenue - a.revenue || b.sold - a.sold; });

    var mangVoucher = [];
    for (var keyV in thongKeVoucher) {
        if (Object.prototype.hasOwnProperty.call(thongKeVoucher, keyV)) mangVoucher.push(thongKeVoucher[keyV]);
    }
    mangVoucher.sort(function(a, b) { return b.revenue - a.revenue || b.uses - a.uses; });

    duLieuXuatCsvThongKe = {
        mangDM: mangDM,
        mangKhoa: mangKhoa,
        mangVoucher: mangVoucher,
        tongDoanhThu: tongDoanhThu,
        tongDoanhThuGop: tongDoanhThuGop,
        tongChietKhau: tongChietKhau,
        tienChoDoiSoat: tienChoDoiSoat,
        tienDonHuy: tienDonHuy,
        ky: kyThongKeDangChon
    };

    var tyLeHoanThanh = dsDonHang.length > 0 ? Math.round((soDonHoanThanh / dsDonHang.length) * 100) : 0;
    var giaTriTB = soDonHoanThanh > 0 ? Math.round(tongDoanhThu / soDonHoanThanh) : 0;
    var khoaMoiDon = soDonHoanThanh > 0 ? (tongLuotDangKy / soDonHoanThanh).toFixed(1) : '0';

    var gan = function(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
    gan('tk-tong-doanh-thu', dinhDangTienVND(tongDoanhThu));
    gan('tk-tong-chiet-khau', 'Gộp: ' + dinhDangTienVND(tongDoanhThuGop) + ' · Chiết khấu: -' + dinhDangTienVND(tongChietKhau));
    gan('tk-ty-le-hoan-thanh', tyLeHoanThanh + '%');
    gan('tk-chi-tiet-don', soDonHoanThanh + '/' + dsDonHang.length + ' đơn · ' + soDonChoThuc + ' chờ · ' + soDonHuy + ' hủy/đóng');
    gan('tk-gia-tri-trung-binh', dinhDangTienVND(giaTriTB));
    gan('tk-khoa-moi-don', khoaMoiDon + ' khóa / đơn · ' + tongLuotDangKy + ' lượt học');
    gan('tk-so-hoc-vien-mua', String(soHocVienMua));
    gan('tk-ty-le-quay-lai', 'Tỷ lệ quay lại: ' + tyLeQuayLai + '% (' + soHocVienQuayLai + ' học viên)');

    // Phễu chuyển đổi thực tế từ nhatKyLuotXem -> nhatKyThemGio -> Đơn đặt thực tế -> Đơn hoàn thành
    var docNgayLog = function(rec) {
        if (!rec) return null;
        if (rec.dateISO && /^\d{4}-\d{2}-\d{2}/.test(String(rec.dateISO))) {
            var p = String(rec.dateISO).slice(0, 10).split('-');
            return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        }
        if (rec.timestamp && !isNaN(Number(rec.timestamp))) {
            return chuanHoaDauNgay(new Date(Number(rec.timestamp)));
        }
        if (rec.date && /^\d{4}-\d{2}-\d{2}/.test(String(rec.date))) {
            var p2 = String(rec.date).slice(0, 10).split('-');
            return new Date(Number(p2[0]), Number(p2[1]) - 1, Number(p2[2]));
        }
        return null;
    };
    var logXem = docDuLieuJSON(KHOA_NHAT_KY_LUOT_XEM, []);
    var logGio = docDuLieuJSON(KHOA_NHAT_KY_THEM_GIO, []);
    var demXem = 0;
    var demGio = 0;
    for (var vx = 0; vx < logXem.length; vx++) {
        if (locTheoKyThongKe(docNgayLog(logXem[vx]), kyThongKeDangChon)) demXem += 1;
    }
    for (var vg = 0; vg < logGio.length; vg++) {
        if (locTheoKyThongKe(docNgayLog(logGio[vg]), kyThongKeDangChon)) demGio += 1;
    }
    // Đơn đặt thực tế = Hoàn thành + Chờ đối soát thực (loại đơn trùng đóng tự động để không làm méo phễu)
    var soDonDatThuc = soDonHoanThanh + soDonChoThuc;
    var gocPheu = Math.max(demXem, demGio, soDonDatThuc, soDonHoanThanh, 1);
    var tyLeChuyenDoiTong = demXem > 0
        ? Math.min(100, Number(((soDonHoanThanh / demXem) * 100).toFixed(1)))
        : (soDonDatThuc > 0 ? Math.round((soDonHoanThanh / soDonDatThuc) * 100) : 0);
    gan('tk-ty-le-chuyen-doi-tong', (demXem > 0 ? 'Xem → Mua: ' : 'Chốt đơn: ') + tyLeChuyenDoiTong + '%');

    var khungPheu = document.getElementById('khung-pheu-chuyen-doi-tk');
    if (khungPheu) {
        var tinhTyLeKeTiep = function(truoc, sau) {
            if (truoc <= 0) return '';
            var tl = Math.min(100, Math.round((sau / truoc) * 100));
            return ' · ' + tl + '% từ bước trước';
        };
        var buocPheu = [
            { ten: '1. Lượt xem khóa học', so: demXem, mau: 'bg-info', phu: '' },
            { ten: '2. Lượt thêm vào giỏ hàng', so: demGio, mau: 'bg-primary', phu: tinhTyLeKeTiep(demXem, demGio) },
            { ten: '3. Đơn đặt hàng hợp lệ (gồm chờ duyệt)', so: soDonDatThuc, mau: 'bg-warning', phu: tinhTyLeKeTiep(demGio, soDonDatThuc) },
            { ten: '4. Đơn đã thanh toán thành công', so: soDonHoanThanh, mau: 'bg-success', phu: tinhTyLeKeTiep(soDonDatThuc, soDonHoanThanh) }
        ];
        var htmlPheu = '';
        for (var bp = 0; bp < buocPheu.length; bp++) {
            var ptBuoc = Math.round((buocPheu[bp].so / gocPheu) * 100);
            htmlPheu += '<div>' +
                '<div class="d-flex justify-content-between small mb-1">' +
                '<span class="fw-semibold text-dark">' + buocPheu[bp].ten + '</span>' +
                '<span class="fw-bold text-secondary">' + buocPheu[bp].so + '<small class="text-muted fw-normal">' + buocPheu[bp].phu + '</small></span>' +
                '</div>' +
                '<div class="progress" style="height:8px;"><div class="progress-bar ' + buocPheu[bp].mau + '" style="width:' + ptBuoc + '%;"></div></div>' +
                '</div>';
        }
        khungPheu.innerHTML = htmlPheu;
    }

    var tbodyVoucher = document.getElementById('bang-thong-ke-voucher');
    if (tbodyVoucher) {
        var htmlV = '';
        var tongLuotV = 0, tongGiamV = 0, tongDTV = 0;
        for (var mv = 0; mv < mangVoucher.length; mv++) {
            var vc = mangVoucher[mv];
            tongLuotV += vc.uses;
            tongGiamV += vc.discount;
            tongDTV += vc.revenue;
            htmlV += '<tr>' +
                '<td><span class="badge bg-primary-subtle text-primary fw-bold">' + maHoaHTML(vc.code) + '</span></td>' +
                '<td class="text-center fw-semibold">' + vc.uses + '</td>' +
                '<td class="text-end text-danger">-' + dinhDangTienVND(vc.discount) + '</td>' +
                '<td class="text-end fw-bold text-dark">' + dinhDangTienVND(vc.revenue) + '</td>' +
                '</tr>';
        }
        if (mangVoucher.length > 0) {
            htmlV += '<tr class="table-light fw-bold"><td>Tổng cộng</td><td class="text-center">' + tongLuotV + '</td><td class="text-end text-danger">-' + dinhDangTienVND(tongGiamV) + '</td><td class="text-end text-primary">' + dinhDangTienVND(tongDTV) + '</td></tr>';
        }
        tbodyVoucher.innerHTML = htmlV || '<tr><td colspan="4" class="text-center text-muted py-4">Chưa có đơn hàng nào áp dụng mã giảm giá trong kỳ này.</td></tr>';
    }

    var tbodyDM = document.getElementById('bang-thong-ke-danh-muc');
    if (tbodyDM) {
        var htmlDM = '';
        var tongKhoaDM = 0, tongBanDM = 0, tongDTDM = 0;
        for (var m = 0; m < mangDM.length; m++) {
            var dm = mangDM[m];
            tongKhoaDM += dm.courses;
            tongBanDM += dm.sold;
            tongDTDM += dm.revenue;
            var ptChinhXac = tongDoanhThu > 0 ? ((dm.revenue / tongDoanhThu) * 100) : 0;
            var ptHienThi = ptChinhXac === 0 ? '0%' : (ptChinhXac === 100 ? '100%' : ptChinhXac.toFixed(1) + '%');
            htmlDM += '<tr>' +
                '<td class="fw-semibold text-dark">' + maHoaHTML(dm.name) + '</td>' +
                '<td class="text-center">' + dm.courses + '</td>' +
                '<td class="text-center fw-semibold">' + dm.sold + '</td>' +
                '<td class="text-end fw-bold text-primary">' + dinhDangTienVND(dm.revenue) + '</td>' +
                '<td><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height:7px;"><div class="progress-bar bg-primary" style="width:' + Math.round(ptChinhXac) + '%;"></div></div><small class="fw-semibold text-muted" style="min-width:42px;text-align:right;">' + ptHienThi + '</small></div></td>' +
                '</tr>';
        }
        if (mangDM.length > 0) {
            htmlDM += '<tr class="table-light fw-bold"><td>Tổng cộng đối chiếu</td><td class="text-center">' + tongKhoaDM + '</td><td class="text-center">' + tongBanDM + '</td><td class="text-end text-primary">' + dinhDangTienVND(tongDTDM) + '</td><td class="text-end small text-success">' + (tongDoanhThu > 0 ? '100% (Khớp 0đ)' : '0%') + '</td></tr>';
        }
        tbodyDM.innerHTML = htmlDM || '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có dữ liệu chuyên ngành.</td></tr>';
    }

    var tbodyKH = document.getElementById('bang-thong-ke-top-khoa-hoc');
    if (tbodyKH) {
        var htmlKH = '';
        var gioiHan = Math.min(10, mangKhoa.length);
        for (var r = 0; r < gioiHan; r++) {
            var itemKH = mangKhoa[r];
            var oDanhGia = (itemKH.ratingCount > 0 && itemKH.rating > 0)
                ? '<span class="text-warning fw-semibold">★ ' + Number(itemKH.rating).toFixed(1) + '</span> <small class="text-muted">(' + itemKH.ratingCount + ')</small>'
                : '<span class="text-muted small">Chưa có</span>';
            var oTenKH = itemKH.id
                ? '<button type="button" class="btn btn-link btn-sm p-0 text-start text-decoration-none fw-semibold text-dark nut-mo-khoa-hoc-tu-dashboard" data-ma-khoa-hoc="' + maHoaHTML(itemKH.id) + '" title="Bấm để mở quản lý khóa học này">' + maHoaHTML(itemKH.title) + '</button>'
                : maHoaHTML(itemKH.title);
            htmlKH += '<tr>' +
                '<td class="fw-bold text-primary">#' + (r + 1) + '</td>' +
                '<td>' + oTenKH + '</td>' +
                '<td><span class="badge bg-light text-secondary border">' + maHoaHTML(itemKH.category) + '</span></td>' +
                '<td class="text-center fw-semibold">' + itemKH.sold + '</td>' +
                '<td class="text-end fw-bold text-primary">' + dinhDangTienVND(itemKH.revenue) + '</td>' +
                '<td class="text-center">' + oDanhGia + '</td>' +
                '</tr>';
        }
        tbodyKH.innerHTML = htmlKH || '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có đơn hàng hoàn thành nào trong kỳ này.</td></tr>';
    }

    var nutCsv = document.getElementById('nut-xuat-csv-thong-ke');
    if (nutCsv && nutCsv.getAttribute('data-da-gan-csv') !== '1') {
        nutCsv.setAttribute('data-da-gan-csv', '1');
        nutCsv.addEventListener('click', function() {
            var duLieu = duLieuXuatCsvThongKe;
            function bocOCsv(giaTri) {
                var chuoi = String(giaTri === null || giaTri === undefined ? '' : giaTri).replace(/\r\n|\r|\n/g, ' ');
                if (/^[=+\-@\t]/.test(chuoi)) chuoi = "'" + chuoi;
                return '"' + chuoi.replace(/"/g, '""') + '"';
            }
            var dong = [bocOCsv('BÁO CÁO TÀI CHÍNH & THỐNG KÊ EDUCOURSES (' + String(duLieu.ky || '').toUpperCase() + ')')];
            dong.push([bocOCsv('Chỉ tiêu'), bocOCsv('Giá trị (VNĐ)')].join(','));
            dong.push([bocOCsv('Doanh thu gộp (trước giảm giá)'), Number(duLieu.tongDoanhThuGop || 0)].join(','));
            dong.push([bocOCsv('Tổng giảm giá voucher'), -Number(duLieu.tongChietKhau || 0)].join(','));
            dong.push([bocOCsv('Doanh thu thuần thực thu (đơn đã thanh toán)'), Number(duLieu.tongDoanhThu || 0)].join(','));
            dong.push([bocOCsv('Giá trị đơn chờ đối soát (chưa ghi nhận doanh thu)'), Number(duLieu.tienChoDoiSoat || 0)].join(','));
            dong.push([bocOCsv('Giá trị đơn đã hủy / đóng tự động'), Number(duLieu.tienDonHuy || 0)].join(','));
            dong.push('');
            dong.push(bocOCsv('HIỆU QUẢ MÃ GIẢM GIÁ'));
            dong.push([bocOCsv('Mã voucher'), bocOCsv('Lượt áp dụng'), bocOCsv('Tổng giảm (VNĐ)'), bocOCsv('Doanh thu thuần mang về (VNĐ)')].join(','));
            var dsV = Array.isArray(duLieu.mangVoucher) ? duLieu.mangVoucher : [];
            for (var v = 0; v < dsV.length; v++) {
                dong.push([bocOCsv(dsV[v].code), Number(dsV[v].uses || 0), -Number(dsV[v].discount || 0), Number(dsV[v].revenue || 0)].join(','));
            }
            dong.push('');
            dong.push(bocOCsv('DOANH THU THEO CHUYÊN NGÀNH (PHÂN BỔ CÂN KHỚP 100%)'));
            dong.push([bocOCsv('Chuyên ngành'), bocOCsv('Số khóa học'), bocOCsv('Lượt đăng ký'), bocOCsv('Doanh thu thuần (VNĐ)'), bocOCsv('Tỷ trọng (%)')].join(','));
            for (var x = 0; x < duLieu.mangDM.length; x++) {
                var p = duLieu.tongDoanhThu > 0 ? ((duLieu.mangDM[x].revenue / duLieu.tongDoanhThu) * 100).toFixed(1) : '0.0';
                dong.push([bocOCsv(duLieu.mangDM[x].name), Number(duLieu.mangDM[x].courses || 0), Number(duLieu.mangDM[x].sold || 0), Number(duLieu.mangDM[x].revenue || 0), p].join(','));
            }
            dong.push('');
            dong.push(bocOCsv('TOP KHÓA HỌC DOANH THU CAO NHẤT'));
            dong.push([bocOCsv('Hạng'), bocOCsv('Khóa học'), bocOCsv('Chuyên ngành'), bocOCsv('Lượt mua'), bocOCsv('Doanh thu thuần (VNĐ)'), bocOCsv('Đánh giá')].join(','));
            for (var y = 0; y < Math.min(10, duLieu.mangKhoa.length); y++) {
                var kItem = duLieu.mangKhoa[y];
                var diemCsv = (kItem.ratingCount > 0 && kItem.rating > 0) ? Number(kItem.rating).toFixed(1) : 'Chưa có';
                dong.push([(y + 1), bocOCsv(kItem.title), bocOCsv(kItem.category), Number(kItem.sold || 0), Number(kItem.revenue || 0), bocOCsv(diemCsv)].join(','));
            }
            var noiDungCsv = '\uFEFF' + dong.join('\r\n');
            var blob = new Blob([noiDungCsv], { type: 'text/csv;charset=utf-8;' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'BaoCao_ThongKe_EduCourses_' + duLieu.ky + '_' + new Date().toISOString().slice(0, 10) + '.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            if (typeof hienThiThongBao === 'function') {
                hienThiThongBao('Đã xuất báo cáo thống kê CSV (chuẩn UTF-8 Excel) thành công!', 'success');
            }
        });
    }
}

function hienThiBangQuanLyLienHe() {
    var thanBang = document.getElementById('bang-quan-ly-lien-he');
    if (!thanBang) return;

    var tatCa = layTatCaLienHe();
    if (tatCa.length === 0) {
        thanBang.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Chưa có tin nhắn liên hệ nào được lưu cục bộ.</td></tr>';
        return;
    }

    var html = '';
    for (var i = 0; i < tatCa.length; i++) {
        html += taoHangLienHeQuanTri(tatCa[i]);
    }

    thanBang.innerHTML = html;
    capNhatThongBaoVaHuyHieuAdmin(layTatCaLienHe());
}

function xuLyDoiTrangThaiLienHe(maLienHe, trangThaiMoi, boQuaXacNhan) {
    var danhSach = layTatCaLienHe().slice();
    var mucTim = null;
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maLienHe) {
            mucTim = danhSach[i];
            break;
        }
    }
    if (!mucTim) return false;

    if (boQuaXacNhan !== true && mucTim.adminReply && String(mucTim.adminReply).trim() !== '' && trangThaiMoi === 'Mới') {
        xacNhanHanhDongBootstrap(
            'Đổi lại trạng thái liên hệ đã phản hồi',
            'Liên hệ ' + maLienHe + ' đã có nội dung phản hồi và ở trạng thái "Đã xử lý". Bạn có chắc chắn muốn chuyển ngược về "Mới"?',
            function() { xuLyDoiTrangThaiLienHe(maLienHe, trangThaiMoi, true); },
            function() { hienThiBangQuanLyLienHe(); }
        );
        return false;
    }

    mucTim.status = trangThaiMoi;
    dangTuCapNhatLienHeAdmin = true;
    var luuOk = luuTatCaLienHe(danhSach);
    dangTuCapNhatLienHeAdmin = false;
    if (!luuOk) {
        hienThiThongBao('Không thể lưu trạng thái liên hệ.', 'danger');
        return false;
    }
    hienThiBangQuanLyLienHe();
    capNhatThongBaoVaHuyHieuAdmin(danhSach);
    hienThiThongBao('Đã cập nhật trạng thái liên hệ ' + maLienHe + ' thành "' + trangThaiMoi + '".', 'success');
    return true;
}

function xuLyXoaLienHe(maLienHe, boQuaXacNhan) {
    if (boQuaXacNhan !== true) { xacNhanHanhDongBootstrap('Xóa liên hệ', 'Bạn có chắc chắn muốn xóa tin nhắn liên hệ ' + maLienHe + '?', function() { xuLyXoaLienHe(maLienHe, true); }); return false; }
    var dsSauXoa = xoaPhanTuTrongMangTheoId(layTatCaLienHe(), maLienHe, 'id');
    dangTuCapNhatLienHeAdmin = true;
    var xoaOk = luuTatCaLienHe(dsSauXoa);
    dangTuCapNhatLienHeAdmin = false;
    if (!xoaOk) return false;
    hienThiBangQuanLyLienHe();
    capNhatThongBaoVaHuyHieuAdmin(dsSauXoa);
    hienThiThongBao('Đã xóa tin nhắn liên hệ ' + maLienHe + '.', 'info');
    return true;
}

/* =========================================================================
   GAN SU KIEN 1 LAN DUY NHAT (EVENT DELEGATION)
   ========================================================================= */
function dongMenuChuongThongBaoAdmin() {
    var nutChuong = document.getElementById('nut-chuong-thong-bao-admin');
    var dsChuong = document.getElementById('danh-sach-chuong-thong-bao-admin');
    if (nutChuong && window.bootstrap && window.bootstrap.Dropdown) {
        var dd = window.bootstrap.Dropdown.getInstance(nutChuong);
        if (dd) dd.hide();
    }
    if (nutChuong) nutChuong.setAttribute('aria-expanded', 'false');
    if (dsChuong) dsChuong.classList.remove('show');
}

function ganSuKienTrangQuanTri() {
    var menuSidebar = document.getElementById('menu-phan-he-quan-tri');
    if (menuSidebar) {
        menuSidebar.addEventListener('click', function(e) {
            var nut = e.target.closest('.admin-nav-btn');
            if (nut && nut.getAttribute('data-phan-he')) {
                chuyenPhanHeQuanTri(nut.getAttribute('data-phan-he'));
            }
        });
    }

    document.addEventListener('click', function(e) {
        var nutChuyen = e.target.closest('.nut-chuyen-phan-he');
        if (nutChuyen && nutChuyen.getAttribute('data-phan-he')) {
            var targetTab = nutChuyen.getAttribute('data-phan-he');
            chuyenPhanHeQuanTri(targetTab);
            if (targetTab === 'ma-giam-gia' && nutChuyen.closest('#panel-tong-quan')) {
                setTimeout(function() { moHopThoaiThemVoucher(); }, 60);
            }
            return;
        }

        var nutMoKH = e.target.closest('.nut-mo-khoa-hoc-tu-dashboard');
        if (nutMoKH && nutMoKH.getAttribute('data-ma-khoa-hoc')) {
            var maKH = nutMoKH.getAttribute('data-ma-khoa-hoc');
            chuyenPhanHeQuanTri('khoa-hoc');
            setTimeout(function() { moHopThoaiSuaKhoaHoc(maKH); }, 60);
            return;
        }

        var nutXemDonChuong = e.target.closest('.nut-xem-don-tu-chuong');
        if (nutXemDonChuong && nutXemDonChuong.getAttribute('data-ma-don-hang')) {
            var maDonXem = nutXemDonChuong.getAttribute('data-ma-don-hang');
            dongMenuChuongThongBaoAdmin();
            chuyenPhanHeQuanTri('don-hang');
            setTimeout(function() { moChiTietDonHang(maDonXem); }, 60);
            return;
        }

        var nutXacNhanDonChuong = e.target.closest('.nut-xac-nhan-don-tu-chuong');
        if (nutXacNhanDonChuong && nutXacNhanDonChuong.getAttribute('data-ma-don-hang')) {
            var maDonDuyet = nutXacNhanDonChuong.getAttribute('data-ma-don-hang');
            xacNhanThanhToanDonHang(maDonDuyet);
            capNhatThongBaoVaHuyHieuAdmin(layTatCaLienHe());
            return;
        }

        var nutHuyDonChuong = e.target.closest('.nut-huy-don-tu-chuong');
        if (nutHuyDonChuong && nutHuyDonChuong.getAttribute('data-ma-don-hang')) {
            var maDonHuy = nutHuyDonChuong.getAttribute('data-ma-don-hang');
            dongMenuChuongThongBaoAdmin();
            if (typeof xacNhanHanhDongBootstrap === 'function') {
                xacNhanHanhDongBootstrap('Hủy đơn hàng chờ duyệt', 'Bạn có chắc chắn muốn từ chối / hủy đơn hàng ' + maDonHuy + '?', function() {
                    capNhatTrangThaiDonHangCuThe(maDonHuy, 'cancelled');
                    capNhatThongBaoVaHuyHieuAdmin(layTatCaLienHe());
                });
            } else {
                capNhatTrangThaiDonHangCuThe(maDonHuy, 'cancelled');
                capNhatThongBaoVaHuyHieuAdmin(layTatCaLienHe());
            }
            return;
        }

        var nutMoLH = e.target.closest('.nut-mo-lien-he-tu-chuong');
        if (nutMoLH && nutMoLH.getAttribute('data-ma-lien-he')) {
            var maLH = nutMoLH.getAttribute('data-ma-lien-he');
            dongMenuChuongThongBaoAdmin();
            chuyenPhanHeQuanTri('lien-he');
            setTimeout(function() { moHopThoaiTraLoiAdmin('contact', maLH); }, 60);
            return;
        }

        var nutXemKHDM = e.target.closest('.nut-xem-khoa-hoc-danh-muc');
        if (nutXemKHDM && nutXemKHDM.getAttribute('data-ten-danh-muc')) {
            moHopThoaiKhoaHocTheoDanhMuc(nutXemKHDM.getAttribute('data-ten-danh-muc'));
        }
    });

    var nutThuGon = document.getElementById('nut-thu-gon-sidebar');
    if (nutThuGon) {
        nutThuGon.addEventListener('click', function() {
            var layout = document.getElementById('khung-bo-cuc-quan-tri');
            var icon = document.getElementById('bieu-tuong-thu-gon-sidebar');
            if (layout) {
                layout.classList.toggle('admin-sidebar-collapsed');
                if (icon) {
                    icon.className = layout.classList.contains('admin-sidebar-collapsed')
                        ? 'bi bi-chevron-double-right fs-5'
                        : 'bi bi-chevron-double-left fs-5';
                }
            }
        });
    }

    var nutMobile = document.getElementById('nut-mo-menu-mobile');
    var backdrop = document.getElementById('lop-phu-sidebar-quan-tri');
    if (nutMobile) {
        nutMobile.addEventListener('click', function() {
            var sb = document.getElementById('thanh-ben-quan-tri');
            if (sb) sb.classList.add('admin-sidebar-mobile-open');
            if (backdrop) backdrop.classList.add('show');
        });
    }
    if (backdrop) backdrop.addEventListener('click', dongSidebarMobile);

    var nutDangXuat = document.getElementById('nut-dang-xuat-quan-tri');
    if (nutDangXuat) {
        nutDangXuat.addEventListener('click', function() {
            xacNhanHanhDongBootstrap('Đăng xuất Quản trị', 'Bạn có chắc chắn muốn đăng xuất khỏi Trang quản trị?', function() {
                xoaQuanTriVienHienTai();
                luuThongBaoChoChuyenTrang('Đã đăng xuất tài khoản quản trị thành công!', 'info');
                window.location.href = layDuongDanTrang('admin-login.html');
            });
        });
    }

    var nutTaiKhoanAdmin = document.getElementById('nut-cai-dat-tai-khoan-admin');
    var bieuMauTaiKhoanAdmin = document.getElementById('bieu-mau-tai-khoan-admin');
    if (nutTaiKhoanAdmin) {
        nutTaiKhoanAdmin.addEventListener('click', function() {
            var ad = layQuanTriVienHienTai();
            if (!ad) return;
            document.getElementById('admin-ho-ten-ca-nhan').value = ad.fullName || '';
            document.getElementById('admin-email-ca-nhan').value = ad.email || '';
            document.getElementById('admin-sdt-ca-nhan').value = ad.phone || '';
            var oMkHienTai = document.getElementById('admin-mat-khau-hien-tai');
            var oMkXacNhan = document.getElementById('admin-xac-nhan-mat-khau-moi');
            if (oMkHienTai) oMkHienTai.value = '';
            document.getElementById('admin-mat-khau-moi').value = '';
            if (oMkXacNhan) oMkXacNhan.value = '';
            moModalBootstrap('hop-thoai-tai-khoan-admin');
        });
    }
    if (bieuMauTaiKhoanAdmin) {
        bieuMauTaiKhoanAdmin.addEventListener('submit', function(e) {
            e.preventDefault();
            var ad = layQuanTriVienHienTai();
            if (!ad) return;
            var hoTen = document.getElementById('admin-ho-ten-ca-nhan').value.trim();
            var sdt = document.getElementById('admin-sdt-ca-nhan').value.trim();
            var oMkCu = document.getElementById('admin-mat-khau-hien-tai');
            var oMkXN = document.getElementById('admin-xac-nhan-mat-khau-moi');
            var mkHienTai = oMkCu ? oMkCu.value : '';
            var mkMoi = document.getElementById('admin-mat-khau-moi').value;
            var mkXacNhan = oMkXN ? oMkXN.value : '';
            if (hoTen === '') {
                hienThiThongBao('Họ tên Quản trị viên không được để trống!', 'danger');
                return;
            }
            if (mkMoi !== '' && mkMoi.length < 6) {
                hienThiThongBao('Mật khẩu mới phải có tối thiểu 6 ký tự!', 'warning');
                return;
            }
            if (mkMoi !== '' && mkHienTai === '') {
                hienThiThongBao('Vui lòng nhập mật khẩu hiện tại để xác nhận đổi mật khẩu Quản trị viên!', 'warning');
                return;
            }
            if (mkMoi !== '' && mkMoi !== mkXacNhan) {
                hienThiThongBao('Xác nhận mật khẩu mới chưa khớp!', 'danger');
                return;
            }
            var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
            var danhSach = ketQuaDoc.duLieu.slice();
            var daKhopAdmin = false;
            for (var i = 0; i < danhSach.length; i++) {
                if (danhSach[i] && typeof danhSach[i].email === 'string' && typeof ad.email === 'string' && danhSach[i].email.toLowerCase() === ad.email.toLowerCase()) {
                    if (mkMoi !== '' && danhSach[i].password !== mkHienTai) {
                        hienThiThongBao('Mật khẩu hiện tại không chính xác! Không thể đổi mật khẩu Quản trị viên.', 'danger');
                        return;
                    }
                    danhSach[i].fullName = hoTen;
                    danhSach[i].phone = sdt;
                    if (mkMoi !== '') danhSach[i].password = mkMoi;
                    danhSach[i].role = 'admin';
                    daKhopAdmin = true;
                    break;
                }
            }
            if (!daKhopAdmin) {
                hienThiThongBao('Không tìm thấy tài khoản Quản trị viên trong dữ liệu hệ thống.', 'danger');
                return;
            }
            if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, danhSach)) {
                hienThiThongBao('Không thể lưu thông tin tài khoản Quản trị viên vào LocalStorage.', 'danger');
                return;
            }
            ad.fullName = hoTen;
            ad.phone = sdt;
            luuQuanTriVienHienTai(ad);
            hienThiThongTinAdminHeader();
            dongModalBootstrap('hop-thoai-tai-khoan-admin');
            hienThiThongBao('Đã cập nhật thông tin tài khoản Quản trị viên!', 'success');
        });
    }

    var dsInputLoc = [
        ['o-tim-khoa-hoc-quan-tri', 'input', hienThiBangQuanLyKhoaHoc],
        ['loc-danh-muc-khoa-hoc-admin', 'change', hienThiBangQuanLyKhoaHoc],
        ['loc-trinh-do-khoa-hoc-admin', 'change', hienThiBangQuanLyKhoaHoc],
        ['loc-trang-thai-khoa-hoc-admin', 'change', hienThiBangQuanLyKhoaHoc],
        ['o-tim-don-hang-quan-tri', 'input', hienThiBangQuanLyDonHang],
        ['loc-trang-thai-don-hang-admin', 'change', hienThiBangQuanLyDonHang],
        ['o-tim-nguoi-dung-quan-tri', 'input', hienThiBangQuanLyNguoiDung],
        ['loc-vai-tro-nguoi-dung-admin', 'change', hienThiBangQuanLyNguoiDung],
        ['loc-trang-thai-nguoi-dung-admin', 'change', hienThiBangQuanLyNguoiDung],
        ['o-tim-danh-muc-quan-tri', 'input', hienThiBangQuanLyDanhMuc],
        ['o-tim-ma-giam-gia-quan-tri', 'input', hienThiBangQuanLyMaGiamGia],
        ['loc-trang-thai-voucher-admin', 'change', hienThiBangQuanLyMaGiamGia],
        ['o-tim-danh-gia-quan-tri', 'input', hienThiBangQuanLyDanhGia]
    ];
    for (var f = 0; f < dsInputLoc.length; f++) {
        var elLoc = document.getElementById(dsInputLoc[f][0]);
        if (elLoc) elLoc.addEventListener(dsInputLoc[f][1], dsInputLoc[f][2]);
    }

    var cacNutKy = document.querySelectorAll('.nut-loc-ky-doanh-thu');
    for (var kyIdx = 0; kyIdx < cacNutKy.length; kyIdx++) {
        cacNutKy[kyIdx].addEventListener('click', function() {
            kyDoanhThuDangChon = this.getAttribute('data-ky') || 'day';
            for (var b = 0; b < cacNutKy.length; b++) cacNutKy[b].classList.remove('active');
            this.classList.add('active');
            hienThiDoanhThuTheoKy(layTatCaDonHang(), kyDoanhThuDangChon);
        });
    }

    var nutXemBang = document.getElementById('nut-xem-dang-bang-doanh-thu');
    if (nutXemBang) {
        nutXemBang.addEventListener('click', function() {
            var kb = document.getElementById('khung-bang-doanh-thu');
            if (!kb) return;
            var dangAn = kb.classList.contains('d-none');
            kb.classList.toggle('d-none', !dangAn);
            this.textContent = dangAn ? '▼ Ẩn dạng bảng' : '▶ Xem dạng bảng';
        });
    }

    var formTraLoi = document.getElementById('bieu-mau-tra-loi-admin');
    if (formTraLoi) formTraLoi.addEventListener('submit', function(e) { e.preventDefault(); xuLyLuuTraLoiAdmin(); });

    document.addEventListener('click', function(e) {
        var nutTL_DG = e.target.closest('.nut-tra-loi-danh-gia-quan-tri');
        if (nutTL_DG) { moHopThoaiTraLoiAdmin('review', nutTL_DG.getAttribute('data-ma-danh-gia')); return; }
        var nutTL_LH = e.target.closest('.nut-tra-loi-lien-he-quan-tri');
        if (nutTL_LH) { moHopThoaiTraLoiAdmin('contact', nutTL_LH.getAttribute('data-ma-lien-he')); return; }
    });

    var nutThemKH = document.getElementById('nut-mo-them-khoa-hoc');
    if (nutThemKH) nutThemKH.addEventListener('click', moHopThoaiThemKhoaHoc);
    var formKH = document.getElementById('bieu-mau-khoa-hoc-quan-tri');
    if (formKH) formKH.addEventListener('submit', function(e) { e.preventDefault(); xuLyLuuBieuMauKhoaHoc(); });

    var nutThemDM = document.getElementById('nut-mo-them-danh-muc');
    if (nutThemDM) nutThemDM.addEventListener('click', moHopThoaiThemDanhMuc);
    var formDM = document.getElementById('bieu-mau-danh-muc-quan-tri');
    if (formDM) formDM.addEventListener('submit', function(e) { e.preventDefault(); xuLyLuuDanhMuc(false); });

    var nutThemVC = document.getElementById('nut-mo-them-ma-giam-gia');
    if (nutThemVC) nutThemVC.addEventListener('click', moHopThoaiThemVoucher);
    var formVC = document.getElementById('bieu-mau-ma-giam-gia-quan-tri');
    if (formVC) formVC.addEventListener('submit', function(e) { e.preventDefault(); xuLyLuuVoucher(); });

    var bangKH = document.getElementById('bang-quan-ly-khoa-hoc');
    if (bangKH) {
        bangKH.addEventListener('click', function(e) {
            var nutSua = e.target.closest('.nut-sua-khoa-hoc-quan-tri');
            if (nutSua) { moHopThoaiSuaKhoaHoc(nutSua.getAttribute('data-ma-khoa-hoc')); return; }
            var nutAn = e.target.closest('.nut-an-hien-khoa-hoc-quan-tri');
            if (nutAn) { xuLyAnHienKhoaHoc(nutAn.getAttribute('data-ma-khoa-hoc')); return; }
            var nutXoa = e.target.closest('.nut-xoa-khoa-hoc-quan-tri');
            if (nutXoa) { xuLyXoaKhoaHoc(nutXoa.getAttribute('data-ma-khoa-hoc')); }
        });
    }

    var bangDonGanDay = document.getElementById('bang-don-hang-gan-day');
    if (bangDonGanDay) {
        bangDonGanDay.addEventListener('click', function(e) {
            var nutXem = e.target.closest('.nut-xem-chi-tiet-don-gan-day');
            if (nutXem) { moChiTietDonHang(nutXem.getAttribute('data-ma-don-hang')); }
        });
    }

    var bangDon = document.getElementById('bang-quan-ly-don-hang');
    if (bangDon) {
        bangDon.addEventListener('click', function(e) {
            var nutXacNhan = e.target.closest('.nut-xac-nhan-thanh-toan-don');
            if (nutXacNhan) { xacNhanThanhToanDonHang(nutXacNhan.getAttribute('data-ma-don-hang')); return; }
            var nutXem = e.target.closest('.nut-xem-chi-tiet-don-hang');
            if (nutXem) { moChiTietDonHang(nutXem.getAttribute('data-ma-don-hang')); return; }
            var nutDoi = e.target.closest('.nut-doi-trang-thai-don-hang');
            if (nutDoi) { xuLyDoiTrangThaiDonHang(nutDoi.getAttribute('data-ma-don-hang'), false); }
        });
    }

    var bangUser = document.getElementById('bang-quan-ly-nguoi-dung');
    if (bangUser) {
        bangUser.addEventListener('click', function(e) {
            var nutXem = e.target.closest('.nut-xem-chi-tiet-hoc-vien');
            if (nutXem) { moChiTietHocVien(nutXem.getAttribute('data-ma-nguoi-dung')); return; }
            var nutKhoa = e.target.closest('.nut-khoa-mo-nguoi-dung');
            if (nutKhoa) { xuLyDoiTrangThaiKhoaNguoiDung(nutKhoa.getAttribute('data-ma-nguoi-dung')); }
        });
    }

    var bangDM = document.getElementById('bang-quan-ly-danh-muc');
    if (bangDM) {
        bangDM.addEventListener('click', function(e) {
            var nutSua = e.target.closest('.nut-sua-danh-muc');
            if (nutSua) { moHopThoaiSuaDanhMuc(nutSua.getAttribute('data-ma-danh-muc')); return; }
            var nutXoa = e.target.closest('.nut-xoa-danh-muc');
            if (nutXoa) { xuLyXoaDanhMuc(nutXoa.getAttribute('data-ma-danh-muc')); }
        });
    }

    var bangVC = document.getElementById('bang-quan-ly-ma-giam-gia');
    if (bangVC) {
        bangVC.addEventListener('click', function(e) {
            var nutSua = e.target.closest('.nut-sua-voucher');
            if (nutSua) { moHopThoaiSuaVoucher(nutSua.getAttribute('data-ma-voucher')); return; }
            var nutBT = e.target.closest('.nut-bat-tat-voucher');
            if (nutBT) { xuLyBatTatVoucher(nutBT.getAttribute('data-ma-voucher')); return; }
            var nutXoa = e.target.closest('.nut-xoa-voucher');
            if (nutXoa) { xuLyXoaVoucher(nutXoa.getAttribute('data-ma-voucher')); }
        });
    }

    var bangDG = document.getElementById('bang-quan-ly-danh-gia');
    if (bangDG) {
        bangDG.addEventListener('click', function(e) {
            var nutXoa = e.target.closest('.nut-xoa-danh-gia-quan-tri');
            if (nutXoa) { xuLyXoaDanhGia(nutXoa.getAttribute('data-ma-danh-gia'), nutXoa.getAttribute('data-ma-khoa-hoc')); }
        });
    }

    var bangLH = document.getElementById('bang-quan-ly-lien-he');
    if (bangLH) {
        bangLH.addEventListener('click', function(e) {
            var nutXoa = e.target.closest('.nut-xoa-lien-he-quan-tri');
            if (nutXoa) { xuLyXoaLienHe(nutXoa.getAttribute('data-ma-lien-he')); }
        });
        bangLH.addEventListener('change', function(e) {
            var oChon = e.target.closest('.chon-trang-thai-lien-he');
            if (oChon) { xuLyDoiTrangThaiLienHe(oChon.getAttribute('data-ma-lien-he'), oChon.value); }
        });
    }
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (!kiemTraLaQuanTriVien()) {
        return;
    }
    var cacKhoaThongKe = [
        'khoaHoc',
        'donHang',
        KHOA_NHAT_KY_PHAN_TICH,
        KHOA_LUU_TAI_KHOAN,
        'danhGia',
        'lienHe',
        'danhMuc',
        'maGiamGia',
        'cauHinhNoiBat',
        KHOA_NHAT_KY_LUOT_XEM,
        KHOA_NHAT_KY_THEM_GIO
    ];
    for (var i = 0; i < cacKhoaThongKe.length; i++) {
        if (khoaThayDoi === cacKhoaThongKe[i]) {
            lamMoiBangDieuKhienQuanTri();
            if (khoaThayDoi === 'donHang' && !dangTuCapNhatDonAdmin) {
                hienThiThongBao('Có đơn hàng mới từ học viên — Thống kê Admin vừa cập nhật!', 'success');
            } else if (khoaThayDoi === 'lienHe' && !dangTuCapNhatLienHeAdmin) {
                hienThiThongBao('Có liên hệ mới từ người dùng — Danh sách đã tự động cập nhật!', 'info');
            }
            break;
        }
    }
}

/* =========================================================================
   CHUONG THONG BAO & PHAN TRANG ADMIN
   ========================================================================= */
function capNhatThongBaoVaHuyHieuAdmin(tatCaLienHe) {
    var dsLienHe = Array.isArray(tatCaLienHe) ? tatCaLienHe : (typeof layTatCaLienHe === 'function' ? layTatCaLienHe() : []);
    var lienHeChuaDuyet = [];
    for (var j = 0; j < dsLienHe.length; j++) {
        if (dsLienHe[j] && (!dsLienHe[j].status || dsLienHe[j].status === 'Mới' || dsLienHe[j].status === 'Đã tiếp nhận' || String(dsLienHe[j].status).indexOf('cục bộ') > -1)) {
            lienHeChuaDuyet.push(dsLienHe[j]);
        }
    }
    var soLienHeMoi = lienHeChuaDuyet.length;

    var tatCaDon = typeof layTatCaDonHang === 'function' ? layTatCaDonHang() : [];
    var donChoDuyet = [];
    for (var d = 0; d < tatCaDon.length; d++) {
        var don = tatCaDon[d];
        if (!don || String(don.orderStatus || '').toLowerCase() !== 'pending') continue;
        var daSoHuuHet = (typeof kiemTraHocVienDaSoHuuHetDon === 'function')
            ? kiemTraHocVienDaSoHuuHetDon(don, tatCaDon)
            : false;
        if (!daSoHuuHet) {
            donChoDuyet.push(don);
        }
    }
    var soDonCho = donChoDuyet.length;
    var tongThongBao = soDonCho + soLienHeMoi;

    var badgeLH = document.getElementById('badge-sidebar-lien-he-moi');
    if (badgeLH) {
        badgeLH.textContent = String(soLienHeMoi);
        if (soLienHeMoi > 0) badgeLH.classList.remove('d-none');
        else badgeLH.classList.add('d-none');
    }

    var soChuong = document.getElementById('so-thong-bao-admin');
    if (soChuong) {
        soChuong.textContent = String(tongThongBao);
        if (tongThongBao > 0) soChuong.classList.remove('d-none');
        else soChuong.classList.add('d-none');
    }

    var dsChuong = document.getElementById('danh-sach-chuong-thong-bao-admin');
    if (dsChuong) {
        if (tongThongBao === 0) {
            dsChuong.innerHTML = '<li class="px-3 py-2 text-muted small">Không có đơn hàng chờ duyệt hoặc liên hệ mới.</li>';
        } else {
            var htmlTB = '';
            if (soDonCho > 0) {
                htmlTB += '<li class="px-3 py-2 fw-bold small border-bottom bg-warning-subtle text-dark d-flex justify-content-between align-items-center">';
                htmlTB += '<span><i class="bi bi-receipt-cutoff text-warning me-1"></i>Đơn hàng chờ xác nhận (' + soDonCho + ')</span>';
                htmlTB += '</li>';
                var toiDaDon = donChoDuyet.length < 6 ? donChoDuyet.length : 6;
                for (var m = 0; m < toiDaDon; m++) {
                    var itemDon = donChoDuyet[m];
                    var maDonAnToan = maHoaHTML(itemDon.orderId || '');
                    var dsMon = Array.isArray(itemDon.items) ? itemDon.items : [];
                    var tenMonDau = dsMon.length > 0 ? String(dsMon[0].title || dsMon[0].id || '') : 'Khóa học';
                    if (tenMonDau.length > 34) tenMonDau = tenMonDau.substring(0, 33) + '…';
                    var phuThemMon = dsMon.length > 1 ? (' (+' + (dsMon.length - 1) + ' khóa khác)') : '';
                    var maCK = itemDon.transferContent || itemDon.paymentCode || '---';

                    htmlTB += '<li class="px-3 py-2 border-bottom small">';
                    htmlTB += '  <div class="d-flex justify-content-between align-items-center gap-2">';
                    htmlTB += '    <strong class="text-primary">' + maDonAnToan + '</strong>';
                    htmlTB += '    <strong class="text-danger">' + maHoaHTML(dinhDangTienVND(itemDon.totalAmount || 0)) + '</strong>';
                    htmlTB += '  </div>';
                    htmlTB += '  <div class="fw-semibold text-dark">' + maHoaHTML(itemDon.customerName || itemDon.customerEmail || 'Học viên') + '</div>';
                    htmlTB += '  <div class="text-muted">' + maHoaHTML(tenMonDau + phuThemMon) + '</div>';
                    htmlTB += '  <div class="text-secondary">Nội dung CK: <strong class="text-dark">' + maHoaHTML(maCK) + '</strong></div>';
                    htmlTB += '  <div class="d-flex gap-1 mt-2">';
                    htmlTB += '    <button type="button" class="btn btn-success btn-sm py-0 px-2 fw-semibold nut-xac-nhan-don-tu-chuong" data-ma-don-hang="' + maDonAnToan + '"><i class="bi bi-check2 me-1"></i>Xác nhận</button>';
                    htmlTB += '    <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 nut-xem-don-tu-chuong" data-ma-don-hang="' + maDonAnToan + '">Xem chi tiết</button>';
                    htmlTB += '    <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 nut-huy-don-tu-chuong" data-ma-don-hang="' + maDonAnToan + '">Hủy</button>';
                    htmlTB += '  </div>';
                    htmlTB += '</li>';
                }
                htmlTB += '<li class="border-bottom"><button type="button" class="dropdown-item text-center text-primary fw-semibold small py-2 nut-chuyen-phan-he" data-phan-he="don-hang">Xem tất cả đơn hàng</button></li>';
            }

            if (soLienHeMoi > 0) {
                htmlTB += '<li class="px-3 py-2 fw-bold small border-bottom text-dark">Liên hệ khách hàng chưa duyệt (' + soLienHeMoi + ')</li>';
                var toiDa = lienHeChuaDuyet.length < 5 ? lienHeChuaDuyet.length : 5;
                for (var k = 0; k < toiDa; k++) {
                    var lh = lienHeChuaDuyet[k];
                    var tieuDe = String(lh.subject || lh.message || 'Liên hệ mới');
                    if (tieuDe.length > 36) tieuDe = tieuDe.substring(0, 35) + '…';
                    htmlTB += '<li><button type="button" class="dropdown-item py-2 small nut-mo-lien-he-tu-chuong" data-ma-lien-he="' + maHoaHTML(lh.id) + '">';
                    htmlTB += '<div class="fw-semibold text-dark"><i class="bi bi-envelope-exclamation-fill text-danger me-1"></i>' + maHoaHTML(lh.fullName || lh.name || lh.email || 'Khách hàng') + '</div>';
                    htmlTB += '<div class="text-muted small">' + maHoaHTML(tieuDe) + '</div>';
                    htmlTB += '</button></li>';
                }
                htmlTB += '<li class="border-top"><button type="button" class="dropdown-item text-center text-primary fw-semibold small py-2 nut-chuyen-phan-he" data-phan-he="lien-he">Xem tất cả liên hệ</button></li>';
            }
            dsChuong.innerHTML = htmlTB;
        }
    }
}

function hienThiGoiYKhoaHocAdmin(giaTriNhap) {
    var khung = document.getElementById('khung-goi-y-khoa-hoc-admin');
    if (!khung) return;
    var tuKhoa = boDauTiengViet(giaTriNhap || '');
    if (!tuKhoa) {
        khung.classList.add('d-none');
        khung.innerHTML = '';
        return;
    }

    var tatCa = layTatCaKhoaHoc();
    var ketQua = [];
    for (var i = 0; i < tatCa.length; i++) {
        var kh = tatCa[i];
        if (boDauTiengViet(kh.id || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.title || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.instructor || '').indexOf(tuKhoa) > -1 ||
            boDauTiengViet(kh.category || '').indexOf(tuKhoa) > -1) {
            ketQua.push(kh);
            if (ketQua.length >= 6) break;
        }
    }

    if (ketQua.length === 0) {
        khung.innerHTML = '<div class="p-3 text-muted small text-center">Không có khóa học liên quan.</div>';
        khung.classList.remove('d-none');
        return;
    }

    var html = '';
    for (var j = 0; j < ketQua.length; j++) {
        var item = ketQua[j];
        var anh = kiemTraDuongDanAnToan(item.image, '');
        var gia = Number(item.salePrice || 0) === 0 ? 'Miễn phí' : dinhDangTienVND(item.salePrice);
        html += '<button type="button" class="muc-goi-y-tim-kiem w-100 text-start border-0 bg-white d-flex align-items-center gap-2 p-2 border-bottom nut-chon-goi-y-admin-kh" data-ten-khoa-hoc="' + maHoaHTML(item.title) + '">';
        html += '  <img src="' + maHoaHTML(anh) + '" alt="' + maHoaHTML(item.title) + '" class="rounded anh-goi-y-tim-kiem">';
        html += '  <div class="flex-grow-1 overflow-hidden">';
        html += '    <div class="fw-semibold small text-dark text-truncate">' + maHoaHTML(item.title) + '</div>';
        html += '    <small class="text-muted">' + maHoaHTML(item.id) + ' · ' + maHoaHTML(item.category) + ' · ' + maHoaHTML(gia) + '</small>';
        html += '  </div>';
        html += '</button>';
    }
    khung.innerHTML = html;
    khung.classList.remove('d-none');
}

function khoiTaoTimKiemThongMinhKhoaHocAdmin() {
    var oTim = document.getElementById('o-tim-khoa-hoc-quan-tri');
    var khungGoiY = document.getElementById('khung-goi-y-khoa-hoc-admin');
    var nutMicro = document.getElementById('nut-tim-kiem-giong-noi-admin-kh');

    if (oTim) {
        oTim.addEventListener('input', function() {
            hienThiGoiYKhoaHocAdmin(oTim.value);
        });
        oTim.addEventListener('focus', function() {
            if (oTim.value.trim() !== '') {
                hienThiGoiYKhoaHocAdmin(oTim.value);
            }
        });
    }

    if (khungGoiY) {
        khungGoiY.addEventListener('click', function(e) {
            var nutChon = e.target.closest('.nut-chon-goi-y-admin-kh');
            if (!nutChon || !oTim) return;
            oTim.value = nutChon.getAttribute('data-ten-khoa-hoc') || '';
            khungGoiY.classList.add('d-none');
            trangKhoaHocAdmin = 1;
            hienThiBangQuanLyKhoaHoc();
        });
    }

    document.addEventListener('click', function(e) {
        if (!khungGoiY || !oTim) return;
        if (!khungGoiY.contains(e.target) && e.target !== oTim && e.target !== nutMicro) {
            khungGoiY.classList.add('d-none');
        }
    });

    if (nutMicro && oTim) {
        nutMicro.addEventListener('click', function() {
            var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRec) {
                hienThiThongBao('Trình duyệt của bạn chưa hỗ trợ tìm kiếm bằng giọng nói (hãy thử Chrome hoặc Edge).', 'warning');
                return;
            }
            var rec = new SpeechRec();
            rec.lang = 'vi-VN';
            rec.interimResults = false;
            rec.maxAlternatives = 1;
            nutMicro.classList.add('btn-danger', 'text-white');
            nutMicro.classList.remove('btn-outline-secondary');
            rec.onresult = function(ev) {
                if (ev.results && ev.results[0] && ev.results[0][0]) {
                    var textNoi = String(ev.results[0][0].transcript || '').trim();
                    oTim.value = textNoi;
                    trangKhoaHocAdmin = 1;
                    hienThiBangQuanLyKhoaHoc();
                    hienThiGoiYKhoaHocAdmin(textNoi);
                }
            };
            rec.onerror = function() {
                hienThiThongBao('Không nhận diện được giọng nói, bạn vui lòng thử lại.', 'warning');
            };
            rec.onend = function() {
                nutMicro.classList.remove('btn-danger', 'text-white');
                nutMicro.classList.add('btn-outline-secondary');
            };
            try {
                rec.start();
            } catch (err) {
                nutMicro.classList.remove('btn-danger', 'text-white');
                nutMicro.classList.add('btn-outline-secondary');
            }
        });
    }
}

function vePhanTrangBangAdmin(idContainer, tongSoDong, trangHienTai, loaiBang) {
    var khung = document.getElementById(idContainer);
    if (!khung) return;
    var tongTrang = Math.ceil(tongSoDong / SO_DONG_BANG_ADMIN);
    if (tongTrang <= 1) {
        khung.innerHTML = '';
        return;
    }
    var html = '';
    for (var p = 1; p <= tongTrang; p++) {
        html += '<li class="page-item' + (p === trangHienTai ? ' active' : '') + '">';
        html += '<button type="button" class="page-link nut-phan-trang-admin" data-bang="' + loaiBang + '" data-trang="' + p + '">' + p + '</button>';
        html += '</li>';
    }
    khung.innerHTML = html;
}

function khoiTaoTienIchUXQuanTri() {
    var tipEl = document.getElementById('tooltip-bieu-do-admin');
    if (tipEl) {
        var dangHienTip = false;
        var noiDungTipCu = '';
        document.addEventListener('mousemove', function(e) {
            var mucTieu = e.target && e.target.closest ? e.target.closest('.admin-svg-bar[data-chu-thich]') : null;
            if (mucTieu) {
                var noiDungMoi = mucTieu.getAttribute('data-chu-thich') || '';
                if (noiDungMoi !== noiDungTipCu) {
                    tipEl.textContent = noiDungMoi;
                    noiDungTipCu = noiDungMoi;
                }
                tipEl.style.left = e.clientX + 'px';
                tipEl.style.top = e.clientY + 'px';
                if (!dangHienTip) {
                    tipEl.classList.add('show');
                    dangHienTip = true;
                }
            } else if (dangHienTip) {
                tipEl.classList.remove('show');
                dangHienTip = false;
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var theKPI = e.target && e.target.closest ? e.target.closest('.admin-kpi-clickable[data-phan-he]') : null;
        if (theKPI) {
            e.preventDefault();
            chuyenPhanHeQuanTri(theKPI.getAttribute('data-phan-he'));
        }
    });

    var nutXoaLoc = document.getElementById('nut-xoa-bo-loc-khoa-hoc');
    if (nutXoaLoc) {
        nutXoaLoc.addEventListener('click', function() {
            var oTim = document.getElementById('o-tim-khoa-hoc-quan-tri');
            var oDM = document.getElementById('loc-danh-muc-khoa-hoc-admin');
            var oTD = document.getElementById('loc-trinh-do-khoa-hoc-admin');
            var oTT = document.getElementById('loc-trang-thai-khoa-hoc-admin');
            var khungGY = document.getElementById('khung-goi-y-khoa-hoc-admin');
            if (oTim) oTim.value = '';
            if (oDM) oDM.value = 'ALL';
            if (oTD) oTD.value = 'ALL';
            if (oTT) oTT.value = 'ALL';
            if (khungGY) khungGY.classList.add('d-none');
            trangKhoaHocAdmin = 1;
            hienThiBangQuanLyKhoaHoc();
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    khoiTaoTimKiemThongMinhKhoaHocAdmin();
    khoiTaoTienIchUXQuanTri();
    document.addEventListener('click', function(e) {
        var nutPT = e.target.closest('.nut-phan-trang-admin');
        if (nutPT) {
            var bang = nutPT.getAttribute('data-bang');
            var trang = parseInt(nutPT.getAttribute('data-trang'), 10) || 1;
            if (bang === 'khoa-hoc') {
                trangKhoaHocAdmin = trang;
                hienThiBangQuanLyKhoaHoc();
            } else if (bang === 'don-hang') {
                trangDonHangAdmin = trang;
                hienThiBangQuanLyDonHang();
            }
        }
    });
});

function khoiTaoTrinhChinhSuaThongBaoChay() {
    var khung = document.getElementById('danh-sach-o-nhap-thong-bao-chay');
    var form = document.getElementById('bieu-mau-thong-bao-chay-admin');
    var nutKhoiPhuc = document.getElementById('nut-khoi-phuc-thong-bao-chay');
    if (!khung || !form) return;

    var soKhoaHocThuc = (typeof layTatCaKhoaHoc === 'function') ? layTatCaKhoaHoc().length : 55;
    var macDinh = [
        { tuKhoa: 'FLASH SALE 24H', moTa: 'Ưu đãi lộ trình CNTT đổi mới mỗi ngày' },
        { tuKhoa: 'ƯU ĐÃI HỌC VIÊN', moTa: 'Nhập mã TVU2026 giảm 10% hoặc EDU50K giảm ngay 50.000đ khi thanh toán' },
        { tuKhoa: 'ĐẶC QUYỀN SINH VIÊN', moTa: 'Nhập mã TVU2026 hoặc EDU50K khi thanh toán VietQR tự động' },
        { tuKhoa: 'HỌC THỰC CHIẾN 24/7', moTa: soKhoaHocThuc + ' khóa học đa chuyên ngành, kích hoạt tức thì sau đối soát' }
    ];

    function layDanhSachHienTai() {
        var arr = docDuLieuJSON(KHOA_THONG_BAO_TRANG_CHU, []);
        if (Array.isArray(arr) && arr.length > 0) {
            var ketQuaLoc = [];
            for (var k = 0; k < 4; k++) {
                var muc = arr[k] || macDinh[k];
                var tkStr = String(muc && muc.tuKhoa ? muc.tuKhoa : macDinh[k].tuKhoa);
                var mtStr = String(muc && muc.moTa ? muc.moTa : macDinh[k].moTa);
                if (tkStr.indexOf('HỘI VIÊN VIP') > -1 || mtStr.indexOf('3.000.000') > -1) {
                    ketQuaLoc.push({ tuKhoa: macDinh[1].tuKhoa, moTa: macDinh[1].moTa });
                } else {
                    ketQuaLoc.push({
                        tuKhoa: tkStr,
                        moTa: mtStr.replace(/\b55\s+khóa học\b/i, soKhoaHocThuc + ' khóa học')
                    });
                }
            }
            return ketQuaLoc;
        }
        return macDinh;
    }

    function veONhap() {
        var ds = layDanhSachHienTai();
        var html = '<div class="row g-2 mb-1 d-none d-md-flex">' +
            '<div class="col-md-4"><small class="text-muted fw-semibold">Tiêu đề nổi bật</small></div>' +
            '<div class="col-md-8"><small class="text-muted fw-semibold">Nội dung thông báo (chỉ hiển thị, không gắn liên kết)</small></div>' +
            '</div>';
        for (var i = 0; i < 4; i++) {
            var it = ds[i] || macDinh[i];
            html += '<div class="row g-2 mb-2 align-items-center">' +
                '<div class="col-md-4"><input type="text" class="form-control form-control-sm tb-tu-khoa" placeholder="Tiêu đề nổi bật" aria-label="Tiêu đề nổi bật thông báo ' + (i + 1) + '" value="' + maHoaHTML(it.tuKhoa || '') + '" required></div>' +
                '<div class="col-md-8"><input type="text" class="form-control form-control-sm tb-mo-ta" placeholder="Nội dung thông báo" aria-label="Nội dung thông báo ' + (i + 1) + '" value="' + maHoaHTML(it.moTa || '') + '" required></div>' +
                '</div>';
        }
        khung.innerHTML = html;
    }

    veONhap();

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var tk = khung.querySelectorAll('.tb-tu-khoa');
        var mt = khung.querySelectorAll('.tb-mo-ta');
        var ketQua = [];
        for (var i = 0; i < tk.length; i++) {
            ketQua.push({
                tuKhoa: tk[i].value.trim(),
                moTa: mt[i].value.trim()
            });
        }
        luuDuLieuJSON(KHOA_THONG_BAO_TRANG_CHU, ketQua);
        if (typeof hienThiThongBao === 'function') {
            hienThiThongBao('Đã lưu nội dung thanh thông báo chạy ngang trang chủ!', 'success');
        }
    });

    if (nutKhoiPhuc) {
        nutKhoiPhuc.addEventListener('click', function() {
            xoaKho(KHOA_THONG_BAO_TRANG_CHU);
            veONhap();
            if (typeof hienThiThongBao === 'function') {
                hienThiThongBao('Đã khôi phục nội dung thanh thông báo mặc định.', 'info');
            }
        });
    }
}

function moHopThoaiKhoaHocTheoDanhMuc(tenDanhMuc) {
    var tieuDe = document.getElementById('tieu-de-khoa-hoc-theo-danh-muc');
    var noiDung = document.getElementById('noi-dung-khoa-hoc-theo-danh-muc');
    if (tieuDe) tieuDe.textContent = 'Các khóa học thuộc danh mục: ' + tenDanhMuc;
    if (!noiDung) return;

    var tatCa = layTatCaKhoaHoc();
    var ds = [];
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i] && tatCa[i].category === tenDanhMuc) ds.push(tatCa[i]);
    }

    if (ds.length === 0) {
        noiDung.innerHTML = '<div class="text-muted text-center py-4 small">Chưa có khóa học nào thuộc danh mục này.</div>';
    } else {
        var html = '<div class="table-responsive"><table class="table table-hover align-middle mb-0 small">' +
            '<thead class="table-light"><tr><th>Mã KH</th><th>Khóa học</th><th>Giảng viên</th><th>Học phí</th><th>Trạng thái</th></tr></thead><tbody>';
        for (var j = 0; j < ds.length; j++) {
            var kh = ds[j];
            var dangMo = kiemTraKhoaHocDangMo(kh);
            var badge = dangMo ? '<span class="badge bg-success-subtle text-success">Đang mở bán</span>' : '<span class="badge bg-secondary-subtle text-secondary">Đang ẩn</span>';
            html += '<tr>' +
                '<td class="fw-bold text-primary">' + maHoaHTML(kh.id) + '</td>' +
                '<td class="fw-semibold">' + maHoaHTML(kh.title) + '</td>' +
                '<td class="text-muted">' + maHoaHTML(kh.instructor || '') + '</td>' +
                '<td class="fw-bold text-danger">' + dinhDangTienVND(kh.salePrice || 0) + '</td>' +
                '<td>' + badge + '</td>' +
                '</tr>';
        }
        html += '</tbody></table></div>';
        noiDung.innerHTML = html;
    }
    moModalBootstrap('hop-thoai-khoa-hoc-theo-danh-muc');
}

document.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var muc = e.target && e.target.closest ? e.target.closest('.nut-mo-khoa-hoc-tu-dashboard') : null;
    if (muc) {
        e.preventDefault();
        muc.click();
    }
});

// Đồng bộ trạng thái trang Quản trị theo thời gian thực khi tab Học viên thanh toán/đăng ký/đánh giá/liên hệ
(function() {
    var khoaDongBo = {
        donHang: true,
        taiKhoan: true,
        khoaHoc: true,
        danhGia: true,
        lienHe: true,
        maGiamGia: true,
        danhMuc: true,
        nhatKyThemGio: true,
        nhatKyLuotXem: true,
        chungNhan: true
    };
    // Khoa rieng theo tai khoan (tien do, yeu thich, gio hang) cung kich hoat lam moi Admin
    var tienToDongBo = ['tienDo', 'yeuThich', 'gioHang'];
    function laKhoaCanDongBo(k) {
        if (!k) return false;
        if (khoaDongBo[k]) return true;
        for (var i = 0; i < tienToDongBo.length; i++) {
            if (k.indexOf(tienToDongBo[i]) === 0) return true;
        }
        return false;
    }
    var henGioLamMoi = null;
    function kichHoatLamMoiThoiGianThuc() {
        if (typeof lamMoiBangDieuKhienQuanTri !== 'function') return;
        clearTimeout(henGioLamMoi);
        henGioLamMoi = setTimeout(function() {
            lamMoiBangDieuKhienQuanTri();
        }, 120);
    }
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            kichHoatLamMoiThoiGianThuc();
        }
    });
})();
