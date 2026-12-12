/**
 * TỆP: src/js/admin.js
 * NHIỆM VỤ: Điều khiển Trang Quản trị (8 phân hệ: Tổng quan, Khóa học, Đơn hàng, Tài khoản, Danh mục, Mã giảm giá, Đánh giá, Liên hệ).
 */

/* ==========================================================================
   MUC LUC HAM - QUAN TRI (src/js/admin.js)
   - hienThiThongTinAdminHeader() : Hien thi tai khoan quan tri dang hoat dong
   - lamMoiBangDieuKhienQuanTri() : Cap nhat KPI va 8 bang du lieu
   - hienThiThongKeVaBieuDoQuanTri() : Tinh KPI va hien thi bieu do tong quan
   - hienThiBangQuanLyKhoaHoc() : Loc, phan trang va hien thi khoa hoc
   - hienThiBangQuanLyDonHang() : Loc, phan trang va hien thi don hang
   - hienThiBangQuanLyNguoiDung() : Loc va hien thi tai khoan
   - hienThiBangQuanLyDanhMuc() : Loc va hien thi danh muc
   - hienThiBangQuanLyMaGiamGia() : Loc va hien thi ma giam gia
   - hienThiBangQuanLyDanhGia() : Loc va hien thi danh gia
   - hienThiBangQuanLyLienHe() : Hien thi va cap nhat lien he
   - taoHang*QuanTri() : Tao tung hang bang bang du lieu da ma hoa HTML
   ========================================================================== */

var phanHeDangMo = 'tong-quan';
var dangTuCapNhatLienHeAdmin = false;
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
    var el = document.getElementById(idModal);
    if (el && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(el).show();
    }
}

function dongModalBootstrap(idModal) {
    var el = document.getElementById(idModal);
    if (el && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(el).hide();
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

function layNgayDonHangHopLe(don) {
    if (!don) return null;
    if (don.dateISO && /^\d{4}-\d{2}-\d{2}/.test(String(don.dateISO))) {
        return new Date(String(don.dateISO).slice(0, 10) + 'T00:00:00');
    }
    return new Date();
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
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-100" role="img" aria-label="Biểu đồ 14 ngày gần nhất">';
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
    svg += '<div class="text-center text-muted lh-1 mt-1"><small>14 ngày gần nhất</small></div>';
    return svg;
}

function hienThiThongKeVaBieuDoQuanTri() {
    var danhSachKhoaHoc = layTatCaKhoaHoc();
    var danhSachDanhMuc = layTatCaDanhMuc();
    var danhSachNguoiDung = docDuLieuJSONCoTrangThai('EDU_USERS', true).duLieu;
    var danhSachDonHang = layTatCaDonHang();
    var danhSachLienHe = layTatCaLienHe();

    var homNay = new Date();
    var moc30Ngay = new Date(homNay.getTime() - 30 * 86400000);
    var doanhThuTong = 0;
    var doanhThu30Ngay = 0;
    var doanhThu30NgayTruoc = 0;
    var donHoanThanh = 0;
    var don30Ngay = 0;
    var don30NgayTruoc = 0;
    var donHuy = 0;
    var donChoTT = 0;
    var tienChoTT = 0;
    var moc60Ngay = new Date(homNay.getTime() - 60 * 86400000);
    var chuoi14NgayDT = [];
    var chuoi14NgayDon = [];
    var chuoi14NgayNhan = [];
    for (var s = 13; s >= 0; s--) {
        var d14 = new Date(homNay.getTime() - s * 86400000);
        chuoi14NgayDT.push(0);
        chuoi14NgayDon.push(0);
        chuoi14NgayNhan.push(('0' + d14.getDate()).slice(-2) + '/' + ('0' + (d14.getMonth() + 1)).slice(-2));
    }

    for (var i = 0; i < danhSachDonHang.length; i++) {
        var don = danhSachDonHang[i];
        var ngayDon = layNgayDonHangHopLe(don);
        var trong30Ngay = ngayDon && ngayDon >= moc30Ngay;
        var trong30NgayTruoc = ngayDon && ngayDon >= moc60Ngay && ngayDon < moc30Ngay;
        var tien = Number(don.totalAmount || 0);
        var tt = String(don.orderStatus || '').toLowerCase();

        if (trong30Ngay) don30Ngay += 1;
        else if (trong30NgayTruoc) don30NgayTruoc += 1;
        if (tt === 'pending') {
            donChoTT += 1;
            tienChoTT += tien;
        } else if (tt === 'cancelled' || tt === 'refunded') {
            donHuy += 1;
        } else if (kiemTraTrangThaiDonHopLe(don)) {
            donHoanThanh += 1;
            doanhThuTong += tien;
            if (trong30Ngay) doanhThu30Ngay += tien;
            else if (trong30NgayTruoc) doanhThu30NgayTruoc += tien;
        }

        if (ngayDon) {
            var lechNgay = Math.floor((homNay.getTime() - ngayDon.getTime()) / 86400000);
            if (lechNgay >= 0 && lechNgay < 14) {
                var idx = 13 - lechNgay;
                chuoi14NgayDon[idx] += 1;
                if (kiemTraTrangThaiDonHopLe(don)) chuoi14NgayDT[idx] += tien;
            }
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
    ganText('thong-ke-don-hoan-thanh', 'Từ ' + donHoanThanh + ' đơn hoàn thành');
    ganText('thong-ke-tong-don-hang', String(don30Ngay));
    ganText('thong-ke-don-hang-phu', 'Tổng từ trước tới nay: ' + danhSachDonHang.length);
    ganText('thong-ke-don-huy', donHuy + ' đơn đã hủy');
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
        if (kyTruoc > 0) {
            var pt = Math.round(((hienTai - kyTruoc) / kyTruoc) * 100);
            var lopMau = pt >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold';
            var dau = pt >= 0 ? '↑ Tăng ' : '↓ Giảm ';
            o.innerHTML = '<span class="' + lopMau + '">' + dau + Math.abs(pt) + '%</span> <span class="text-muted">so với 30 ngày trước</span>';
        } else if (hienTai > 0) {
            o.innerHTML = '<span class="text-success fw-semibold">↑ Tăng 100%</span> <span class="text-muted">so với 30 ngày trước</span>';
        } else {
            o.innerHTML = '<span class="text-muted">0% so với 30 ngày trước</span>';
        }
    };
    ganTangTruongKpi('thong-ke-tang-truong-doanh-thu', doanhThu30Ngay, doanhThu30NgayTruoc);
    ganTangTruongKpi('thong-ke-tang-truong-don-hang', don30Ngay, don30NgayTruoc);

    var spDT = document.getElementById('sparkline-doanh-thu');
    if (spDT) spDT.innerHTML = veSparklineSVG(chuoi14NgayDT, '#329DD2', 'spGradDT', chuoi14NgayNhan, true);
    var spDon = document.getElementById('sparkline-don-hang');
    if (spDon) spDon.innerHTML = veSparklineSVG(chuoi14NgayDon, '#198754', 'spGradDon', chuoi14NgayNhan, false);

    hienThiDoanhThuTheoKy(danhSachDonHang, kyDoanhThuDangChon);
    hienThiDonTheoTrangThaiSVG(danhSachDonHang);
    hienThiKhoaHocBanChayNhat(danhSachKhoaHoc, danhSachDonHang);
    hienThiKhoaHocTamAn(danhSachKhoaHoc);
    hienThiKhoaHocCanKichCau(danhSachKhoaHoc);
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

    // Đường nét đứt so sánh kỳ trước (luôn vẽ để nút bật/tắt hoạt động rõ ràng kể cả khi kỳ trước = 0đ)
    var diemTruoc = [];
    for (var p = 0; p < nhan.length; p++) {
        var dtTruoc = Number(mangKyTruoc[p] || 0);
        var px = L + gw * p + gw / 2;
        var py = dtTruoc > 0 ? (yDayNum - (plotH * dtTruoc / dinhTruc)) : (yDayNum - 1.5);
        diemTruoc.push(px.toFixed(1) + ',' + py.toFixed(1));
    }
    if (diemTruoc.length > 1) {
        svg += '<polyline id="duong-doanh-thu-ky-truoc" fill="none" stroke="#64748B" stroke-width="1.8" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round" visibility="' + (hienDuongKyTruoc ? 'visible' : 'hidden') + '" points="' + diemTruoc.join(' ') + '"></polyline>';
    }

    // Các cột doanh thu kỳ hiện tại (bo tròn góc trên, gradient xanh thương hiệu)
    var buocNhan = nhan.length > 14 ? 2 : 1;
    for (var k = 0; k < nhan.length; k++) {
        var dtNgay = Number(giaTriHienTai[k] || 0);
        var cx = L + gw * k + gw / 2;
        var cy = yDayNum - (plotH * dtNgay / dinhTruc);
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
        svg += '  <rect class="vung-re-chuot-dt" x="' + (L + gw * k).toFixed(1) + '" y="' + T + '" width="' + gw.toFixed(1) + '" height="' + plotH + '" fill="transparent" data-idx="' + k + '" data-cx="' + cx.toFixed(1) + '" data-cy="' + cy.toFixed(1) + '"></rect>';
        svg += '</g>';
    }

    svg += '<line id="duong-dong-doanh-thu" x1="0" x2="0" y1="' + T + '" y2="' + yDayNum + '" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 3" visibility="hidden" pointer-events="none"></line>';
    svg += '<line id="duong-ngang-doanh-thu" x1="' + L + '" x2="' + (W - R) + '" y1="0" y2="0" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3 3" visibility="hidden" pointer-events="none"></line>';
    svg += '<circle id="diem-chon-doanh-thu" cx="0" cy="0" r="5.5" fill="#1D6E99" stroke="#FFFFFF" stroke-width="2.5" visibility="hidden" pointer-events="none"></circle>';
    svg += '<g id="tooltip-doanh-thu" visibility="hidden" pointer-events="none">';
    svg += '  <rect x="0" y="0" width="224" height="66" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"></rect>';
    svg += '  <text id="tt-dt-ngay" x="12" y="20" font-size="11" font-weight="700" fill="#0F172A"></text>';
    svg += '  <text id="tt-dt-phatsinh" x="12" y="38" font-size="11" font-weight="700" fill="#1D6E99"></text>';
    svg += '  <text id="tt-dt-tichluy" x="12" y="55" font-size="10" fill="#64748B"></text>';
    svg += '</g>';
    svg += '</svg>';
    return svg;
}

function ganTuongTacBieuDoDoanhThu(khung, nhanDayDu, giaTri, soDonTheoCot, giaTriKyTruoc) {
    var mangKyTruoc = Array.isArray(giaTriKyTruoc) ? giaTriKyTruoc : [];
    var duongDong = document.getElementById('duong-dong-doanh-thu');
    var duongNgang = document.getElementById('duong-ngang-doanh-thu');
    var diemChon = document.getElementById('diem-chon-doanh-thu');
    var tooltip = document.getElementById('tooltip-doanh-thu');
    var ttNgay = document.getElementById('tt-dt-ngay');
    var ttPhatSinh = document.getElementById('tt-dt-phatsinh');
    var ttTichLuy = document.getElementById('tt-dt-tichluy');
    if (!tooltip || !duongDong || !diemChon) return;

    var cacVung = khung.querySelectorAll('.vung-re-chuot-dt');
    for (var j = 0; j < cacVung.length; j++) {
        cacVung[j].addEventListener('mouseenter', function() {
            var idx = Number(this.getAttribute('data-idx'));
            var cx = Number(this.getAttribute('data-cx'));
            var cy = Number(this.getAttribute('data-cy'));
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

            if (ttNgay) ttNgay.textContent = (nhanDayDu[idx] || '') + ' (' + (soDonTheoCot[idx] || 0) + ' đơn)';
            if (ttPhatSinh) ttPhatSinh.textContent = 'Kỳ này: ' + dinhDangTienVND(giaTri[idx] || 0);
            if (ttTichLuy) ttTichLuy.textContent = 'Kỳ trước: ' + dinhDangTienVND(mangKyTruoc[idx] || 0);

            var tx = cx + 12;
            if (tx + 226 > 950) tx = cx - 236;
            var ty = Math.max(8, Math.min(182, cy - 33));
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
            tooltip.setAttribute('visibility', 'hidden');
        });
    }
}

function hienThiDoanhThuTheoKy(danhSachDonHang, ky) {
    var khung = document.getElementById('bieu-do-doanh-thu-chi-tiet');
    if (!khung) return;

    var homNay = new Date();
    var nhan = [];
    var nhanDayDu = [];
    var giaTri = [];
    var giaTriKyTruoc = [];
    var soDonTheoCot = [];
    var i;

    if (ky === 'week') {
        for (i = 7; i >= 0; i--) {
            nhan.push('Tuần -' + i);
            nhanDayDu.push('Tuần -' + i);
            giaTri.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else if (ky === 'quarter') {
        var namHT = homNay.getFullYear();
        for (i = 1; i <= 4; i++) {
            nhan.push('Q' + i + '/' + namHT);
            nhanDayDu.push('Quý ' + i + '/' + namHT);
            giaTri.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else if (ky === 'year') {
        var namCuoi = homNay.getFullYear();
        for (i = 3; i >= 0; i--) {
            nhan.push(String(namCuoi - i));
            nhanDayDu.push('Năm ' + (namCuoi - i));
            giaTri.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    } else {
        for (i = 29; i >= 0; i--) {
            var d = new Date(homNay.getTime() - i * 86400000);
            var dd = d.getDate() < 10 ? '0' + d.getDate() : d.getDate();
            var mm = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : (d.getMonth() + 1);
            nhan.push(dd + '/' + mm);
            nhanDayDu.push(dd + '/' + mm + '/' + d.getFullYear());
            giaTri.push(0); giaTriKyTruoc.push(0); soDonTheoCot.push(0);
        }
    }

    var tongDT = 0;
    var tongKyTruoc = 0;
    var tongDon = 0;

    for (var j = 0; j < danhSachDonHang.length; j++) {
        var don = danhSachDonHang[j];
        if (!kiemTraTrangThaiDonHopLe(don)) continue;
        var ngay = layNgayDonHangHopLe(don);
        var tien = Number(don.totalAmount || 0);
        var idx = -1;
        var idxTruoc = -1;

        if (ky === 'week') {
            var tuanLech = Math.floor((homNay.getTime() - ngay.getTime()) / (7 * 86400000));
            if (tuanLech >= 0 && tuanLech < 8) idx = 7 - tuanLech;
            else if (tuanLech >= 8 && tuanLech < 16) idxTruoc = 15 - tuanLech;
        } else if (ky === 'quarter') {
            if (ngay.getFullYear() === homNay.getFullYear()) idx = Math.floor(ngay.getMonth() / 3);
            else if (ngay.getFullYear() === homNay.getFullYear() - 1) idxTruoc = Math.floor(ngay.getMonth() / 3);
        } else if (ky === 'year') {
            var namLech = homNay.getFullYear() - ngay.getFullYear();
            if (namLech >= 0 && namLech < 4) idx = 3 - namLech;
            else if (namLech >= 4 && namLech < 8) idxTruoc = 7 - namLech;
        } else {
            var ngayLech = Math.floor((homNay.getTime() - ngay.getTime()) / 86400000);
            if (ngayLech >= 0 && ngayLech < 30) idx = 29 - ngayLech;
            else if (ngayLech >= 30 && ngayLech < 60) idxTruoc = 59 - ngayLech;
        }

        if (idx >= 0 && idx < giaTri.length) {
            giaTri[idx] += tien;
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
    el = document.getElementById('dt-cao-nhat-ky'); if (el) el.textContent = dinhDangTienVND(caoNhat);
    el = document.getElementById('dt-ngay-cao-nhat'); if (el) el.textContent = caoNhat > 0 ? nhanCaoNhat : 'Chưa có đơn';

    var elTT = document.getElementById('dt-tang-truong-ky');
    if (elTT) {
        elTT.className = 'd-block';
        if (tongKyTruoc > 0) {
            var pt = Math.round(((tongDT - tongKyTruoc) / tongKyTruoc) * 100);
            var lopTT = pt >= 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold';
            var dauTT = pt >= 0 ? '↑ Tăng ' : '↓ Giảm ';
            elTT.innerHTML = '<span class="' + lopTT + '">' + dauTT + Math.abs(pt) + '%</span> <span class="text-muted">so với kỳ trước</span>';
        } else if (tongDT > 0) {
            elTT.innerHTML = '<span class="text-success fw-semibold">↑ Tăng 100%</span> <span class="text-muted">so với kỳ trước</span>';
        } else {
            elTT.innerHTML = '<span class="text-muted">0% so với kỳ trước</span>';
        }
    }

    var nhanKhoang = document.getElementById('dt-nhan-khoang-ky');
    if (nhanKhoang) {
        var tenKhoang = ky === 'week' ? '8 tuần gần nhất' : (ky === 'quarter' ? '4 quý trong năm' : (ky === 'year' ? '4 năm gần nhất' : '30 ngày gần nhất'));
        var lopNutKyTruoc = hienDuongKyTruoc
            ? 'btn btn-sm btn-primary rounded-pill px-3 py-0'
            : 'btn btn-sm btn-outline-secondary rounded-pill px-3 py-0';
        var nhanNutKyTruoc = '--- Kỳ trước (' + dinhDangTienNganGon(tongKyTruoc) + ')';
        nhanKhoang.innerHTML = '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 w-100">' +
            '<span><i class="bi bi-square-fill text-primary me-1"></i>' + tenKhoang + '</span>' +
            '<button type="button" id="nut-bat-tat-ky-truoc" class="' + lopNutKyTruoc + '" aria-pressed="' + (hienDuongKyTruoc ? 'true' : 'false') + '" title="Bật/tắt đường đối chiếu doanh thu kỳ trước">' + nhanNutKyTruoc + '</button>' +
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
                    ? 'btn btn-sm btn-primary rounded-pill px-3 py-0'
                    : 'btn btn-sm btn-outline-secondary rounded-pill px-3 py-0';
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
        var htmlBang = '<table class="table table-sm table-bordered mb-0"><thead class="table-light"><tr><th>Thời gian</th><th>Số đơn</th><th>Doanh thu kỳ này</th><th>Kỳ trước</th></tr></thead><tbody>';
        for (var b = giaTri.length - 1; b >= 0; b--) {
            if (giaTri[b] === 0 && giaTriKyTruoc[b] === 0) continue;
            htmlBang += '<tr><td>' + maHoaHTML(nhanDayDu[b]) + '</td><td>' + soDonTheoCot[b] + '</td><td class="fw-bold text-primary">' + dinhDangTienVND(giaTri[b]) + '</td><td class="text-muted">' + dinhDangTienVND(giaTriKyTruoc[b]) + '</td></tr>';
        }
        htmlBang += '</tbody></table>';
        khungBang.innerHTML = htmlBang;
    }
}

function hienThiDonTheoTrangThaiSVG(danhSachDonHang) {
    var khung = document.getElementById('bieu-do-don-theo-trang-thai');
    if (!khung) return;

    var hoanThanh = 0;
    var daHuy = 0;
    var hocTrucTiep = 0;
    var guiDiaChiKhac = 0;
    for (var i = 0; i < danhSachDonHang.length; i++) {
        var tt = String(danhSachDonHang[i].orderStatus || '').toLowerCase();
        if (tt === 'cancelled' || tt === 'refunded') daHuy += 1;
        else hoanThanh += 1;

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

    var banSao = danhSachKhoaHoc.slice().sort(function(a, b) {
        return Number(b.purchases || 0) - Number(a.purchases || 0);
    }).slice(0, 5);

    var coLuotBan = [];
    for (var i = 0; i < banSao.length; i++) {
        if (Number(banSao[i].purchases || 0) > 0) coLuotBan.push(banSao[i]);
    }
    if (coLuotBan.length === 0) {
        khung.innerHTML = '<div class="text-muted small py-4 text-center">Chưa có khóa học nào được mua để xếp hạng bán chạy.</div>';
        return;
    }

    var maxMua = Math.max(1, Number(coLuotBan[0].purchases || 1));
    var html = '<div class="admin-course-rank-list">';
    for (var j = 0; j < coLuotBan.length; j++) {
        var kh = coLuotBan[j];
        var sl = Number(kh.purchases || 0);
        var pt = Math.round((sl / maxMua) * 100);
        var dtUocTinh = sl * Number(kh.salePrice || 0);
        var anh = maHoaHTML(kiemTraDuongDanAnToan(kh.image, ''));
        html += '<div class="admin-course-rank-item">' +
            '<div class="admin-course-rank-num">' + (j + 1) + '</div>' +
            '<img src="' + anh + '" alt="' + maHoaHTML(kh.title) + '" class="admin-course-rank-thumb">' +
            '<div class="flex-grow-1 min-w-0">' +
            '  <div class="fw-semibold small text-truncate">' + maHoaHTML(kh.title) + '</div>' +
            '  <progress class="w-100" max="100" value="' + pt + '"></progress>' +
            '</div>' +
            '<div class="text-end text-nowrap"><div class="fw-bold small">' + sl + ' đã bán</div><small class="text-muted">' + dinhDangTienVND(dtUocTinh) + '</small></div>' +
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

function hienThiKhoaHocCanKichCau(danhSachKhoaHoc) {
    var chuaMua = [];
    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        var kh = danhSachKhoaHoc[i];
        if (kiemTraKhoaHocDangMo(kh) && Number(kh.purchases || 0) === 0) {
            chuaMua.push(kh);
        }
    }

    var khung = document.getElementById('danh-sach-khoa-hoc-can-kich-cau');
    if (!khung) return;
    if (chuaMua.length === 0) {
        khung.innerHTML = '<div class="text-success small fw-semibold py-2"><i class="bi bi-check-circle-fill me-1"></i>Tuyệt vời! Tất cả khóa học đang mở đều đã có lượt mua.</div>';
        return;
    }

    var top5 = chuaMua.slice(0, 5);
    var html = '<div class="admin-course-rank-list">';
    for (var j = 0; j < top5.length; j++) {
        var item = top5[j];
        var anh = maHoaHTML(kiemTraDuongDanAnToan(item.image, ''));
        html += '<div class="admin-course-rank-item">' +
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
        var tt = String(don.orderStatus || '').toLowerCase();
        var badge = tt === 'pending'
            ? '<div class="badge bg-warning-subtle text-warning-emphasis">Chờ xác nhận</div>'
            : ((tt === 'cancelled' || tt === 'refunded') ? '<div class="badge bg-danger-subtle text-danger">Đã hủy</div>' : '<div class="badge bg-success-subtle text-success">Hoàn thành</div>');
        html += '<tr>' +
            '<td class="fw-bold text-primary text-truncate" style="max-width:190px;">' + maHoaHTML(don.orderId) + '</td>' +
            '<td class="fw-semibold text-dark text-truncate" style="max-width:150px;">' + maHoaHTML(don.customerName || don.customerEmail || '') + '</td>' +
            '<td class="small text-muted text-nowrap">' + maHoaHTML(don.createdAt || don.dateISO || '') + '</td>' +
            '<td class="fw-bold text-nowrap">' + dinhDangTienVND(don.totalAmount || 0) + '</td>' +
            '<td>' + badge + '</td>' +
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
        html += '<div class="admin-course-rank-item">' +
            '<div class="badge bg-warning-subtle text-warning-emphasis fw-bold">' + sao + ' ★</div>' +
            '<div class="flex-grow-1 min-w-0">' +
            '  <div class="fw-semibold small text-truncate">' + maHoaHTML(dg.userName || 'Học viên') + ' · <small class="text-primary">' + maHoaHTML(dg.courseId || '') + '</small></div>' +
            '  <div class="small text-muted text-truncate">' + maHoaHTML(dg.comment || '') + '</div>' +
            '</div>' +
            '<small class="text-muted text-nowrap">' + maHoaHTML(dg.createdAt || '') + '</small>' +
            '</div>';
    }
    html += '</div>';
    khung.innerHTML = html;
}

function veBieuDoCotDungSVG(nhanCot, giaTriCot, mauCot, nhanAria) {
    var W = 640;
    var H = 255;
    var L = 40;
    var B = 32;
    var T = 20;
    var maxVal = 1;
    for (var i = 0; i < giaTriCot.length; i++) {
        if (giaTriCot[i] > maxVal) maxVal = giaTriCot[i];
    }
    var dinhTruc = Math.max(4, Math.ceil(maxVal * 1.15));
    var gw = (W - L - 12) / nhanCot.length;
    var bw = Math.min(44, Math.max(18, gw - 18));

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="admin-svg-chart admin-chart-t" role="img" aria-label="' + maHoaHTML(nhanAria) + '">';
    for (var g = 0; g <= 4; g++) {
        var yGrid = T + (H - T - B) * (1 - g / 4);
        var valGrid = Math.round((dinhTruc * g) / 4);
        svg += '<line class="admin-chart-gl" x1="' + L + '" x2="' + (W - 8) + '" y1="' + yGrid.toFixed(1) + '" y2="' + yGrid.toFixed(1) + '"></line>';
        svg += '<text x="' + (L - 6) + '" y="' + (yGrid + 4).toFixed(1) + '" text-anchor="end">' + valGrid + '</text>';
    }

    for (var k = 0; k < nhanCot.length; k++) {
        var sl = Number(giaTriCot[k] || 0);
        var h = sl > 0 ? Math.max(4, ((H - T - B) * sl) / dinhTruc) : 2;
        var x = L + gw * k + (gw - bw) / 2;
        var y = H - B - h;
        var mau = sl > 0 ? mauCot : '#cbd5e1';
        var tenDayDu = String(nhanCot[k] || '');
        var nhanRut = tenDayDu.length > 13 ? tenDayDu.substring(0, 12) + '…' : tenDayDu;

        svg += '<g class="admin-svg-bar" data-tip="' + maHoaHTML(tenDayDu) + ': ' + sl + '">';
        svg += '  <title>' + maHoaHTML(tenDayDu) + ': ' + sl + '</title>';
        svg += '  <rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="5" fill="' + mau + '"></rect>';
        svg += '  <text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-weight="700">' + sl + '</text>';
        svg += '  <text x="' + (L + gw * k + gw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + maHoaHTML(nhanRut) + '</text>';
        svg += '</g>';
    }
    svg += '</svg>';
    return svg;
}

function hienThiBieuDoTop5HocVienMuaSVG(donHangDaLoc) {
    var khung = document.getElementById('bieu-do-top5-hoc-vien-mua');
    if (!khung) return;

    var demTheoHV = {};
    var tenTheoHV = {};
    var dsKey = [];
    for (var i = 0; i < (donHangDaLoc || []).length; i++) {
        var don = donHangDaLoc[i];
        if (!kiemTraTrangThaiDonHopLe(don)) continue;
        var khoaHV = String(don.customerEmail || don.customerName || '').trim().toLowerCase();
        if (!khoaHV) continue;
        var soKhoaDon = 0;
        var cacMon = don.items || [];
        for (var m = 0; m < cacMon.length; m++) {
            soKhoaDon += (cacMon[m] && typeof cacMon[m] === 'object') ? Number(cacMon[m].quantity || 1) : 1;
        }
        if (soKhoaDon === 0) soKhoaDon = 1;
        if (demTheoHV[khoaHV] === undefined) {
            demTheoHV[khoaHV] = 0;
            tenTheoHV[khoaHV] = don.customerName || don.customerEmail || 'Học viên';
            dsKey.push(khoaHV);
        }
        demTheoHV[khoaHV] += soKhoaDon;
    }

    if (dsKey.length === 0) {
        khung.innerHTML = '<div class="admin-empty-chart"><i class="bi bi-people fs-1 text-secondary mb-2"></i><div>Chưa có dữ liệu học viên mua khóa học.</div></div>';
        return;
    }

    dsKey.sort(function(a, b) {
        return demTheoHV[b] - demTheoHV[a];
    });
    var nhan = [];
    var giaTri = [];
    for (var j = 0; j < dsKey.length && j < 5; j++) {
        var tenGoc = String(tenTheoHV[dsKey[j]] || '');
        var mangTu = tenGoc.trim().split(/\s+/);
        var tenNgan = mangTu.length >= 2 ? (mangTu[mangTu.length - 2] + ' ' + mangTu[mangTu.length - 1]) : tenGoc;
        nhan.push(tenNgan);
        giaTri.push(demTheoHV[dsKey[j]]);
    }
    khung.innerHTML = veBieuDoCotDungSVG(nhan, giaTri, '#0ea5e9', 'Top 5 học viên mua nhiều khóa nhất');
}

function hienThiBieuDoTopDanhMucLuotXemSVG(tatCaKhoaHoc) {
    var khung = document.getElementById('bieu-do-top-danh-muc-luot-xem');
    if (!khung) return;

    var xemTheoDM = {};
    var dsDM = [];
    for (var i = 0; i < (tatCaKhoaHoc || []).length; i++) {
        var kh = tatCaKhoaHoc[i];
        var luotXem = Number((kh && kh.views) || 0);
        if (luotXem <= 0) continue;
        var dm = String((kh && kh.category) || 'Khác').trim();
        if (xemTheoDM[dm] === undefined) {
            xemTheoDM[dm] = 0;
            dsDM.push(dm);
        }
        xemTheoDM[dm] += luotXem;
    }

    if (dsDM.length === 0) {
        khung.innerHTML = '<div class="admin-empty-chart"><i class="bi bi-pie-chart fs-1 text-secondary mb-2"></i><div>Chưa có lượt xem theo danh mục.</div></div>';
        return;
    }

    dsDM.sort(function(a, b) {
        return xemTheoDM[b] - xemTheoDM[a];
    });

    var tongXem = 0;
    for (var t = 0; t < dsDM.length; t++) tongXem += xemTheoDM[dsDM[t]];
    var bangMau = ['#0ea5e9', '#1e3a8a', '#f59e0b', '#22c55e', '#ec4899', '#8b5cf6'];
    var r = 60;
    var chuVi = 2 * Math.PI * r;
    var offset = 0;
    var arcs = '';
    var legend = '';

    for (var k = 0; k < dsDM.length; k++) {
        var ten = dsDM[k];
        var val = xemTheoDM[ten];
        var doDai = (val / tongXem) * chuVi;
        var mau = bangMau[k % bangMau.length];
        arcs += '<circle class="admin-svg-bar" data-tip="' + maHoaHTML(ten) + ': ' + val + ' lượt xem" r="' + r + '" cx="90" cy="90" fill="none" stroke="' + mau + '" stroke-width="28" stroke-dasharray="' + doDai.toFixed(2) + ' ' + Math.max(0, chuVi - doDai).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 90 90)"><title>' + maHoaHTML(ten) + ': ' + val + ' lượt</title></circle>';
        offset += doDai;
        legend += '<li><i class="admin-donut-dot admin-donut-dot-' + (k % 6) + '"></i>' + maHoaHTML(ten) + ': <strong>' + val + '</strong> lượt</li>';
    }

    var html = '<div class="admin-donut-wrap-v2">';
    html += '<svg viewBox="0 0 180 180" class="admin-donut-svg-v2" role="img" aria-label="Top danh mục có lượt xem cao nhất">';
    html += arcs;
    html += '<text x="90" y="96" text-anchor="middle" class="admin-donut-center-num">' + tongXem + '</text>';
    html += '</svg>';
    html += '<ul class="admin-donut-legend-v2">' + legend + '</ul>';
    html += '</div>';
    khung.innerHTML = html;
}

function hienThiPheuXemDenMuaThangNay(tatCaDonHang) {
    var khung = document.getElementById('bieu-do-pheu-xem-den-mua');
    if (!khung) return;

    var bayGio = new Date();
    var thangHienTai = bayGio.getFullYear() + '-' + String(bayGio.getMonth() + 1).padStart(2, '0');

    var nhatKyXem = docDuLieuJSONCoTrangThai('EDU_VIEW_LOGS', true).duLieu;
    var nhatKyAnalytics = docDuLieuJSONCoTrangThai('EDU_ANALYTICS_LOGS', true).duLieu;
    var nhatKyGio = docDuLieuJSONCoTrangThai('EDU_CART_LOGS', true).duLieu;

    var soLuotXem = 0;
    for (var v = 0; v < nhatKyXem.length; v++) {
        if (nhatKyXem[v] && String(nhatKyXem[v].dateISO || '').indexOf(thangHienTai) === 0) {
            soLuotXem += 1;
        }
    }
    if (soLuotXem === 0) {
        for (var a = 0; a < nhatKyAnalytics.length; a++) {
            if (nhatKyAnalytics[a] && nhatKyAnalytics[a].type === 'VIEW' && String(nhatKyAnalytics[a].dateISO || '').indexOf(thangHienTai) === 0) {
                soLuotXem += 1;
            }
        }
    }

    var soThemGio = 0;
    for (var c = 0; c < nhatKyGio.length; c++) {
        if (nhatKyGio[c] && String(nhatKyGio[c].dateISO || '').indexOf(thangHienTai) === 0) {
            soThemGio += 1;
        }
    }

    var soMuaThanhCong = 0;
    for (var o = 0; o < (tatCaDonHang || []).length; o++) {
        var don = tatCaDonHang[o];
        if (don && kiemTraTrangThaiDonHopLe(don) && String(don.dateISO || '').indexOf(thangHienTai) === 0) {
            soMuaThanhCong += 1;
        }
    }

    var buoc = [
        { ten: 'Xem khóa học', moTa: 'Khách bấm vào xem chi tiết', so: soLuotXem },
        { ten: 'Thêm vào giỏ', moTa: 'Khách đã chọn khóa để mua', so: soThemGio },
        { ten: 'Mua thành công', moTa: 'Đơn đã thanh toán', so: soMuaThanhCong }
    ];
    var maxSo = Math.max(1, buoc[0].so, buoc[1].so, buoc[2].so);
    var html = '';
    for (var b = 0; b < buoc.length; b++) {
        var rongThanh = buoc[b].so > 0 ? Math.max(12, Math.round((buoc[b].so / maxSo) * 1000)) : 0;
        html += '<div class="admin-funnel-row">';
        html += '  <div class="d-flex justify-content-between align-items-baseline mb-1">';
        html += '    <div><strong>' + maHoaHTML(buoc[b].ten) + '</strong> <small class="text-muted ms-1">' + maHoaHTML(buoc[b].moTa) + '</small></div>';
        html += '    <strong class="text-dark">' + buoc[b].so + '</strong>';
        html += '  </div>';
        html += '  <svg viewBox="0 0 1000 10" preserveAspectRatio="none" class="admin-funnel-svg" role="img" aria-label="' + maHoaHTML(buoc[b].ten) + ': ' + buoc[b].so + '">';
        html += '    <rect x="0" y="0" width="1000" height="10" rx="5" fill="#e2e8f0"></rect>';
        if (rongThanh > 0) {
            html += '    <rect class="admin-svg-bar" data-tip="' + maHoaHTML(buoc[b].ten) + ': ' + buoc[b].so + '" x="0" y="0" width="' + rongThanh + '" height="10" rx="5" fill="#f59e0b"></rect>';
        }
        html += '  </svg>';
        html += '</div>';
    }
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
    var danhSachMonHTML = '<ul class="mb-1 ps-3">';
    for (var i = 0; i < danhSachMon.length; i++) {
        var tenKhoaHoc = String(danhSachMon[i].title || danhSachMon[i].id || '') + ' (x' + Number(danhSachMon[i].quantity || 1) + ')';
        danhSachMonHTML += '<li>' + maHoaHTML(tenKhoaHoc) + '</li>';
    }
    danhSachMonHTML += '</ul>';
    var trangThaiDon = String(don.orderStatus || (hopLe ? 'paid' : 'cancelled')).toLowerCase();
    var badge = '';
    if (hopLe) { badge = '<div class="badge bg-success-subtle text-success">Đã thanh toán</div>'; }
    else if (trangThaiDon === 'pending') { badge = '<div class="badge bg-warning-subtle text-warning border border-warning-subtle">Chờ xác nhận</div>'; }
    else { badge = '<div class="badge bg-danger-subtle text-danger">Đã hủy</div>'; }
    var nutTrangThaiHTML = hopLe ? '' : '<button type="button" class="btn btn-outline-success btn-sm nut-doi-trang-thai-don-hang" data-ma-don-hang="' + ma + '">Kích hoạt lại</button>';
    var nutXacNhanNhanh = (trangThaiDon === 'pending')
        ? '<button type="button" class="btn btn-success btn-sm me-1 nut-xac-nhan-thanh-toan-don" data-ma-don-hang="' + ma + '">Xác nhận thanh toán</button>'
        : '';
    var html = '<tr><td class="fw-bold text-primary small">' + ma + '</td>';
    html += '<td><div class="fw-semibold small admin-table-name" title="' + maHoaHTML(don.customerName || '') + '">' + maHoaHTML(don.customerName || '') + '</div><small class="text-muted admin-table-secondary">' + maHoaHTML(don.customerEmail || '') + '</small></td>';
    var phuongThuc = typeof chuanHoaPhuongThucThanhToan === 'function'
        ? chuanHoaPhuongThucThanhToan(don.paymentMethod)
        : String(don.paymentMethod || 'Quét mã QR');
    html += '<td class="small">' + danhSachMonHTML + '<div class="text-muted">' + maHoaHTML(don.createdAt || don.dateISO || '') + '</div></td><td class="small">' + maHoaHTML(phuongThuc) + '</td>';
    html += '<td class="fw-bold text-danger small">' + maHoaHTML(dinhDangTienVND(don.totalAmount)) + '</td><td>' + badge + '</td>';
    html += '<td class="text-end text-nowrap">' + nutXacNhanNhanh + '<button type="button" class="btn btn-outline-primary btn-sm me-1 nut-xem-chi-tiet-don-hang" data-ma-don-hang="' + ma + '">Chi tiết</button>' + nutTrangThaiHTML + '</td></tr>';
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
    var moiChon = trangThai === 'Mới' || trangThai.indexOf('cục bộ') > -1;
    var phanHoiHTML = lienHe.adminReply
        ? '<div class="mt-1 p-2 bg-light border-start border-3 border-success rounded small"><strong class="text-success">Phản hồi Admin:</strong> ' + maHoaHTML(lienHe.adminReply) + '</div>'
        : '';
    var html = '<tr><td class="small fw-bold text-primary">' + ma + '</td>';
    html += '<td class="small"><div class="fw-bold">' + maHoaHTML(lienHe.fullName || '') + '</div><div class="text-muted">' + maHoaHTML(lienHe.email || '') + '</div></td>';
    html += '<td class="small"><div class="fw-semibold">' + maHoaHTML(lienHe.subject || '') + '</div><div class="text-secondary">' + maHoaHTML(lienHe.message || '') + '</div><small class="text-muted">' + maHoaHTML(lienHe.createdAt || '') + '</small>' + phanHoiHTML + '</td>';
    html += '<td><select class="form-select form-select-sm chon-trang-thai-lien-he" data-ma-lien-he="' + ma + '">';
    html += '<option value="Mới"' + (moiChon ? ' selected' : '') + '>Mới</option><option value="Đang xử lý"' + (trangThai === 'Đang xử lý' ? ' selected' : '') + '>Đang xử lý</option>';
    html += '<option value="Đã xử lý"' + (trangThai === 'Đã xử lý' ? ' selected' : '') + '>Đã xử lý</option></select></td>';
    html += '<td class="text-end text-nowrap"><button type="button" class="btn btn-outline-primary btn-sm me-1 nut-tra-loi-lien-he-quan-tri" data-ma-lien-he="' + ma + '" title="Trả lời liên hệ"><i class="bi bi-reply-fill"></i></button><button type="button" class="btn btn-outline-danger btn-sm nut-xoa-lien-he-quan-tri" data-ma-lien-he="' + ma + '" title="Xóa liên hệ"><i class="bi bi-trash"></i></button></td></tr>';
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
    for (var m = 0; m < cacMon.length; m++) {
        monHtml += '<tr><td>' + maHoaHTML(cacMon[m].id) + '</td><td>' + maHoaHTML(cacMon[m].title) + '</td><td class="text-center">' + Number(cacMon[m].quantity || 1) + '</td><td class="text-end">' + maHoaHTML(dinhDangTienVND(cacMon[m].salePrice)) + '</td></tr>';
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
    html += '</div>';
    html += '<div class="table-responsive mb-3"><table class="table table-sm table-bordered mb-0"><thead class="table-light"><tr><th>Mã KH</th><th>Khóa học</th><th class="text-center">SL</th><th class="text-end">Đơn giá</th></tr></thead><tbody>' + monHtml + '</tbody></table></div>';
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
    if (!luuTatCaDonHang(danhSach)) {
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

    if (!luuTatCaDonHang(danhSach)) {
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

    var tatCa = docDuLieuJSONCoTrangThai('EDU_USERS', true).duLieu;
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
}

function moChiTietHocVien(maNguoiDung) {
    var danhSach = docDuLieuJSONCoTrangThai('EDU_USERS', true).duLieu;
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
    var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_USERS', true);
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
            if (!luuDuLieuJSON('EDU_USERS', danhSach)) {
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
    var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_USERS', true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        hienThiThongBao('Dữ liệu EDU_USERS đang gặp lỗi JSON.', 'danger');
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
    if (!luuDuLieuJSON('EDU_USERS', danhSach)) {
        hienThiThongBao('Không thể lưu trạng thái tài khoản vào LocalStorage.', 'danger');
        return false;
    }
    lamMoiBangDieuKhienQuanTri();
    hienThiThongBao(trangThaiMoi === 'locked' ? 'Đã khóa tài khoản học viên!' : 'Đã mở khóa tài khoản học viên!', 'info');
    return true;
}

/* =========================================================================
   PHAN HE 5: QUAN LY DANH MUC (EDU_CATEGORIES)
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
   PHAN HE 6: QUAN LY MA GIAM GIA (EDU_COUPONS)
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
var duLieuXuatCsvThongKe = { mangDM: [], mangKhoa: [], tongDoanhThu: 0, ky: 'all' };

function locTheoKyThongKe(ngayObj, ky) {
    if (ky === 'all' || !ngayObj) return true;
    var homNay = new Date();
    homNay.setHours(23, 59, 59, 999);
    if (ky === '7d') {
        return (homNay.getTime() - ngayObj.getTime()) <= 7 * 86400000;
    }
    if (ky === '30d') {
        return (homNay.getTime() - ngayObj.getTime()) <= 30 * 86400000;
    }
    if (ky === 'quarter') {
        var quyHienTai = Math.floor(homNay.getMonth() / 3);
        return ngayObj.getFullYear() === homNay.getFullYear() && Math.floor(ngayObj.getMonth() / 3) === quyHienTai;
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
    var tongChietKhau = 0;
    var soDonHoanThanh = 0;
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
        var trangThaiDon = String(don.orderStatus || '').toLowerCase();
        if (trangThaiDon === 'cancelled' || trangThaiDon === 'refunded') {
            soDonHuy += 1;
            continue;
        }
        if (!kiemTraTrangThaiDonHopLe(don)) continue;

        soDonHoanThanh += 1;
        var tongDon = Number(don.totalAmount || 0);
        var giamDon = Number(don.discountAmount || 0);
        tongDoanhThu += tongDon;
        tongChietKhau += giamDon;

        var emailMua = String(don.customerEmail || don.userEmail || '').trim().toLowerCase();
        if (emailMua) {
            demDonTheoHocVien[emailMua] = (demDonTheoHocVien[emailMua] || 0) + 1;
        }

        var maVoucher = String(don.couponCode || '').trim().toUpperCase();
        if (maVoucher) {
            if (!thongKeVoucher[maVoucher]) {
                thongKeVoucher[maVoucher] = { code: maVoucher, uses: 0, discount: 0, revenue: 0 };
            }
            thongKeVoucher[maVoucher].uses += 1;
            thongKeVoucher[maVoucher].discount += giamDon;
            thongKeVoucher[maVoucher].revenue += tongDon;
        }

        var items = Array.isArray(don.items) ? don.items : [];
        var tongGiaGocDon = 0;
        for (var t = 0; t < items.length; t++) {
            var q = Math.max(1, Number(items[t].quantity || 1));
            var p = Number(items[t].price || items[t].salePrice || 0);
            tongGiaGocDon += p * q;
        }
        for (var it = 0; it < items.length; it++) {
            var item = items[it];
            var maKH = item.id || item.courseId || '';
            var qty = Math.max(1, Number(item.quantity || 1));
            var gia = Number(item.price || item.salePrice || 0) * qty;
            var doanhThuPhanBo = tongGiaGocDon > 0 ? Math.round((gia / tongGiaGocDon) * tongDon) : Math.round(tongDon / Math.max(1, items.length));
            tongLuotDangKy += qty;

            var kh = banDoKhoa[maKH] || null;
            var tenKH = (kh && kh.title) || item.title || maKH || 'Khóa học';
            var dmKH = (kh && kh.category) || item.category || 'Khác';
            var saoKH = kh ? Number(kh.rating || 5) : 5;

            if (!thongKeTheoKhoa[maKH || tenKH]) {
                thongKeTheoKhoa[maKH || tenKH] = { id: maKH, title: tenKH, category: dmKH, sold: 0, revenue: 0, rating: saoKH };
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

    duLieuXuatCsvThongKe = { mangDM: mangDM, mangKhoa: mangKhoa, tongDoanhThu: tongDoanhThu, ky: kyThongKeDangChon };

    var tyLeHoanThanh = dsDonHang.length > 0 ? Math.round((soDonHoanThanh / dsDonHang.length) * 100) : 0;
    var giaTriTB = soDonHoanThanh > 0 ? Math.round(tongDoanhThu / soDonHoanThanh) : 0;
    var khoaMoiDon = soDonHoanThanh > 0 ? (tongLuotDangKy / soDonHoanThanh).toFixed(1) : '0';

    var gan = function(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
    gan('tk-tong-doanh-thu', dinhDangTienVND(tongDoanhThu));
    gan('tk-tong-chiet-khau', 'Đã chiết khấu: ' + dinhDangTienVND(tongChietKhau));
    gan('tk-ty-le-hoan-thanh', tyLeHoanThanh + '%');
    gan('tk-chi-tiet-don', soDonHoanThanh + '/' + dsDonHang.length + ' đơn · ' + soDonHuy + ' hủy');
    gan('tk-gia-tri-trung-binh', dinhDangTienVND(giaTriTB));
    gan('tk-khoa-moi-don', khoaMoiDon + ' khóa / đơn · ' + tongLuotDangKy + ' lượt học');
    gan('tk-so-hoc-vien-mua', String(soHocVienMua));
    gan('tk-ty-le-quay-lai', 'Tỷ lệ quay lại: ' + tyLeQuayLai + '% (' + soHocVienQuayLai + ' học viên)');

    // Phễu chuyển đổi thực tế từ EDU_VIEW_LOGS -> EDU_CART_LOGS -> EDU_PURCHASES
    var logXem = docDuLieuJSON('EDU_VIEW_LOGS', []);
    var logGio = docDuLieuJSON('EDU_CART_LOGS', []);
    var demXem = 0;
    var demGio = 0;
    for (var vx = 0; vx < logXem.length; vx++) {
        var ngXem = (logXem[vx] && logXem[vx].date) ? new Date(String(logXem[vx].date).slice(0, 10) + 'T00:00:00') : null;
        if (locTheoKyThongKe(ngXem, kyThongKeDangChon)) demXem += 1;
    }
    for (var vg = 0; vg < logGio.length; vg++) {
        var ngGio = (logGio[vg] && logGio[vg].date) ? new Date(String(logGio[vg].date).slice(0, 10) + 'T00:00:00') : null;
        if (locTheoKyThongKe(ngGio, kyThongKeDangChon)) demGio += 1;
    }
    var gocPheu = Math.max(demXem, demGio, dsDonHang.length, soDonHoanThanh, 1);
    var tyLeChuyenDoiTong = demXem > 0 ? Math.min(100, Math.round((soDonHoanThanh / demXem) * 100)) : (dsDonHang.length > 0 ? tyLeHoanThanh : 0);
    gan('tk-ty-le-chuyen-doi-tong', 'Chuyển đổi: ' + tyLeChuyenDoiTong + '%');

    var khungPheu = document.getElementById('khung-pheu-chuyen-doi-tk');
    if (khungPheu) {
        var buocPheu = [
            { ten: '1. Lượt xem khóa học', so: demXem, mau: 'bg-info' },
            { ten: '2. Lượt thêm vào giỏ hàng', so: demGio, mau: 'bg-primary' },
            { ten: '3. Tổng đơn đặt hàng', so: dsDonHang.length, mau: 'bg-warning' },
            { ten: '4. Đơn hoàn thành', so: soDonHoanThanh, mau: 'bg-success' }
        ];
        var htmlPheu = '';
        for (var bp = 0; bp < buocPheu.length; bp++) {
            var ptBuoc = Math.round((buocPheu[bp].so / gocPheu) * 100);
            htmlPheu += '<div>' +
                '<div class="d-flex justify-content-between small mb-1">' +
                '<span class="fw-semibold text-dark">' + buocPheu[bp].ten + '</span>' +
                '<span class="fw-bold text-secondary">' + buocPheu[bp].so + ' <small class="text-muted">(' + ptBuoc + '%)</small></span>' +
                '</div>' +
                '<div class="progress" style="height:8px;"><div class="progress-bar ' + buocPheu[bp].mau + '" style="width:' + ptBuoc + '%;"></div></div>' +
                '</div>';
        }
        khungPheu.innerHTML = htmlPheu;
    }

    var tbodyVoucher = document.getElementById('bang-thong-ke-voucher');
    if (tbodyVoucher) {
        var htmlV = '';
        for (var mv = 0; mv < mangVoucher.length; mv++) {
            var vc = mangVoucher[mv];
            htmlV += '<tr>' +
                '<td><span class="badge bg-primary-subtle text-primary fw-bold">' + maHoaHTML(vc.code) + '</span></td>' +
                '<td class="text-center fw-semibold">' + vc.uses + '</td>' +
                '<td class="text-end text-danger">-' + dinhDangTienVND(vc.discount) + '</td>' +
                '<td class="text-end fw-bold text-dark">' + dinhDangTienVND(vc.revenue) + '</td>' +
                '</tr>';
        }
        tbodyVoucher.innerHTML = htmlV || '<tr><td colspan="4" class="text-center text-muted py-4">Chưa có đơn hàng nào áp dụng mã giảm giá trong kỳ này.</td></tr>';
    }

    var tbodyDM = document.getElementById('bang-thong-ke-danh-muc');
    if (tbodyDM) {
        var htmlDM = '';
        for (var m = 0; m < mangDM.length; m++) {
            var dm = mangDM[m];
            var ptDM = tongDoanhThu > 0 ? Math.round((dm.revenue / tongDoanhThu) * 100) : 0;
            htmlDM += '<tr>' +
                '<td class="fw-semibold text-dark">' + maHoaHTML(dm.name) + '</td>' +
                '<td class="text-center">' + dm.courses + '</td>' +
                '<td class="text-center fw-semibold">' + dm.sold + '</td>' +
                '<td class="text-end fw-bold text-primary">' + dinhDangTienVND(dm.revenue) + '</td>' +
                '<td><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height:7px;"><div class="progress-bar bg-primary" style="width:' + ptDM + '%;"></div></div><small class="fw-semibold text-muted">' + ptDM + '%</small></div></td>' +
                '</tr>';
        }
        tbodyDM.innerHTML = htmlDM || '<tr><td colspan="5" class="text-center text-muted py-3">Chưa có dữ liệu chuyên ngành.</td></tr>';
    }

    var tbodyKH = document.getElementById('bang-thong-ke-top-khoa-hoc');
    if (tbodyKH) {
        var htmlKH = '';
        var gioiHan = Math.min(10, mangKhoa.length);
        for (var r = 0; r < gioiHan; r++) {
            var itemKH = mangKhoa[r];
            htmlKH += '<tr>' +
                '<td class="fw-bold text-primary">#' + (r + 1) + '</td>' +
                '<td class="fw-semibold text-dark">' + maHoaHTML(itemKH.title) + '</td>' +
                '<td><span class="badge bg-light text-secondary border">' + maHoaHTML(itemKH.category) + '</span></td>' +
                '<td class="text-center fw-semibold">' + itemKH.sold + '</td>' +
                '<td class="text-end fw-bold text-primary">' + dinhDangTienVND(itemKH.revenue) + '</td>' +
                '<td class="text-center text-warning fw-semibold">★ ' + Number(itemKH.rating || 5).toFixed(1) + '</td>' +
                '</tr>';
        }
        tbodyKH.innerHTML = htmlKH || '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có đơn hàng hoàn thành nào trong kỳ này.</td></tr>';
    }

    var nutCsv = document.getElementById('nut-xuat-csv-thong-ke');
    if (nutCsv && nutCsv.getAttribute('data-da-gan-csv') !== '1') {
        nutCsv.setAttribute('data-da-gan-csv', '1');
        nutCsv.addEventListener('click', function() {
            var duLieu = duLieuXuatCsvThongKe;
            var dong = ['\uFEFFBAO CAO THONG KE EDUCOURSES (' + duLieu.ky.toUpperCase() + ')'];
            dong.push('Chuyen nganh,So khoa hoc,Luot dang ky,Doanh thu (VND),Ty trong (%)');
            for (var x = 0; x < duLieu.mangDM.length; x++) {
                var p = duLieu.tongDoanhThu > 0 ? Math.round((duLieu.mangDM[x].revenue / duLieu.tongDoanhThu) * 100) : 0;
                dong.push('"' + String(duLieu.mangDM[x].name).replace(/"/g, '""') + '",' + duLieu.mangDM[x].courses + ',' + duLieu.mangDM[x].sold + ',' + duLieu.mangDM[x].revenue + ',' + p);
            }
            dong.push('');
            dong.push('TOP KHOA HOC DOANH THU CAO NHAT');
            dong.push('Hang,Khoa hoc,Chuyen nganh,Luot mua,Doanh thu (VND),Danh gia');
            for (var y = 0; y < Math.min(10, duLieu.mangKhoa.length); y++) {
                var kItem = duLieu.mangKhoa[y];
                dong.push((y + 1) + ',"' + String(kItem.title).replace(/"/g, '""') + '","' + String(kItem.category).replace(/"/g, '""') + '",' + kItem.sold + ',' + kItem.revenue + ',' + Number(kItem.rating || 5).toFixed(1));
            }
            var blob = new Blob([dong.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'BaoCao_ThongKe_EduCourses_' + duLieu.ky + '_' + new Date().toISOString().slice(0, 10) + '.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            if (typeof hienThiThongBao === 'function') {
                hienThiThongBao('Đã xuất báo cáo thống kê CSV thành công!', 'success');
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
}

function xuLyDoiTrangThaiLienHe(maLienHe, trangThaiMoi) {
    var danhSach = layTatCaLienHe().slice();
    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i].id === maLienHe) {
            danhSach[i].status = trangThaiMoi;
            break;
        }
    }
    dangTuCapNhatLienHeAdmin = true;
    var luuOk = luuTatCaLienHe(danhSach);
    dangTuCapNhatLienHeAdmin = false;
    if (!luuOk) {
        hienThiThongBao('Không thể lưu trạng thái liên hệ.', 'danger');
        return false;
    }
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

        var nutMoLH = e.target.closest('.nut-mo-lien-he-tu-chuong');
        if (nutMoLH && nutMoLH.getAttribute('data-ma-lien-he')) {
            var maLH = nutMoLH.getAttribute('data-ma-lien-he');
            chuyenPhanHeQuanTri('lien-he');
            setTimeout(function() { moHopThoaiTraLoiAdmin('lien-he', maLH); }, 60);
            return;
        }

        var nutXemKHDM = e.target.closest('.nut-xem-khoa-hoc-danh-muc');
        if (nutXemKHDM && nutXemKHDM.getAttribute('data-ten-danh-muc')) {
            moHopThoaiKhoaHocTheoDanhMuc(nutXemKHDM.getAttribute('data-ten-danh-muc'));
        }
    });

    khoiTaoTrinhChinhSuaThongBaoChay();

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
                datPhienRiengCuaTab('__guest__');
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
            var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_USERS', true);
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
            if (!luuDuLieuJSON('EDU_USERS', danhSach)) {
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
        'EDU_COURSES',
        'EDU_PURCHASES',
        'EDU_ANALYTICS_LOGS',
        'EDU_USERS',
        'EDU_REVIEWS',
        'EDU_CONTACTS',
        'EDU_CATEGORIES',
        'EDU_COUPONS',
        'EDU_FEATURED_CONFIG',
        'EDU_VIEW_LOGS',
        'EDU_CART_LOGS'
    ];
    for (var i = 0; i < cacKhoaThongKe.length; i++) {
        if (khoaThayDoi === cacKhoaThongKe[i]) {
            lamMoiBangDieuKhienQuanTri();
            if (khoaThayDoi === 'EDU_PURCHASES') {
                hienThiThongBao('Có đơn hàng mới từ học viên — Thống kê Admin vừa cập nhật!', 'success');
            } else if (khoaThayDoi === 'EDU_CONTACTS' && !dangTuCapNhatLienHeAdmin) {
                hienThiThongBao('Có liên hệ mới từ người dùng — Danh sách đã tự động cập nhật!', 'info');
            }
            break;
        }
    }
}

/* =========================================================================
   BIEU DO TRUC QUAN BO SUNG, CHUONG THONG BAO & PHAN TRANG ADMIN
   ========================================================================= */
function hienThiBieuDoTop10LuotXemSVG(tatCaKhoaHoc) {
    var khung = document.getElementById('bieu-do-top10-luot-xem');
    if (!khung) return;

    var ds = (tatCaKhoaHoc || []).slice();
    ds.sort(function(a, b) {
        return Number(b.views || 0) - Number(a.views || 0);
    });
    var top10 = [];
    for (var i = 0; i < ds.length && top10.length < 10; i++) {
        if (Number(ds[i].views || 0) > 0) {
            top10.push(ds[i]);
        }
    }

    if (top10.length === 0) {
        khung.innerHTML = '<div class="admin-empty-chart"><i class="bi bi-bar-chart fs-1 text-secondary mb-2"></i><div>Chưa có lượt xem khóa học thực tế.</div></div>';
        return;
    }

    var maxXem = Math.max(1, Number(top10[0].views || 1));
    var rh = 28;
    var tongCao = top10.length * rh + 12;
    var W = 640;
    var L = 195;

    var svg = '<svg viewBox="0 0 ' + W + ' ' + tongCao + '" class="admin-svg-chart admin-chart-t" role="img" aria-label="Top 10 khóa học có lượt xem cao nhất">';
    for (var j = 0; j < top10.length; j++) {
        var kh = top10[j];
        var luotXem = Number(kh.views || 0);
        var w = Math.max(8, Math.round(((W - L - 52) * luotXem) / maxXem));
        var y = 6 + j * rh;
        var tenRut = String(kh.title || kh.id || '');
        if (tenRut.length > 26) tenRut = tenRut.substring(0, 25) + '…';

        svg += '<g class="admin-svg-bar" data-tip="' + maHoaHTML(kh.title || '') + ': ' + luotXem + ' lượt xem">';
        svg += '  <title>' + maHoaHTML(kh.title || '') + ': ' + luotXem + ' lượt xem</title>';
        svg += '  <text x="' + (L - 8) + '" y="' + (y + 15) + '" text-anchor="end">' + maHoaHTML(tenRut) + '</text>';
        svg += '  <rect x="' + L + '" y="' + (y + 3) + '" width="' + w + '" height="' + (rh - 9) + '" rx="4" fill="#0ea5e9"></rect>';
        svg += '  <text x="' + (L + w + 6) + '" y="' + (y + 15) + '" font-weight="700">' + luotXem + '</text>';
        svg += '</g>';
    }
    svg += '</svg>';
    khung.innerHTML = svg;
}

function hienThiBieuDoKhoaHocTheoDanhMucSVG(tatCaKhoaHoc) {
    var khung = document.getElementById('bieu-do-khoa-hoc-theo-danh-muc');
    if (!khung) return;

    var demTheoDM = {};
    var danhSachDM = [];
    var tatCaDM = typeof layTatCaDanhMuc === 'function' ? layTatCaDanhMuc() : [];
    for (var d = 0; d < tatCaDM.length; d++) {
        if (tatCaDM[d] && tatCaDM[d].name) {
            var tenCoSan = String(tatCaDM[d].name).trim();
            if (tenCoSan && demTheoDM[tenCoSan] === undefined) {
                demTheoDM[tenCoSan] = 0;
                danhSachDM.push(tenCoSan);
            }
        }
    }
    for (var i = 0; i < (tatCaKhoaHoc || []).length; i++) {
        var dm = String((tatCaKhoaHoc[i] && tatCaKhoaHoc[i].category) || 'Khác').trim();
        if (demTheoDM[dm] === undefined) {
            demTheoDM[dm] = 0;
            danhSachDM.push(dm);
        }
        demTheoDM[dm] += 1;
    }

    if (danhSachDM.length === 0) {
        khung.innerHTML = '<div class="admin-empty-chart"><i class="bi bi-columns-gap fs-1 text-secondary mb-2"></i><div>Chưa có dữ liệu danh mục.</div></div>';
        return;
    }

    var giaTri = [];
    for (var m = 0; m < danhSachDM.length; m++) {
        giaTri.push(demTheoDM[danhSachDM[m]]);
    }
    khung.innerHTML = veBieuDoCotDungSVG(danhSachDM, giaTri, '#f59e0b', 'Số lượng khóa học theo từng danh mục');
}

function capNhatThongBaoVaHuyHieuAdmin(tatCaLienHe) {
    var lienHeChuaDuyet = [];
    for (var j = 0; j < (tatCaLienHe || []).length; j++) {
        if (tatCaLienHe[j] && (!tatCaLienHe[j].status || tatCaLienHe[j].status === 'Mới' || String(tatCaLienHe[j].status).indexOf('cục bộ') > -1)) {
            lienHeChuaDuyet.push(tatCaLienHe[j]);
        }
    }
    var soLienHeMoi = lienHeChuaDuyet.length;

    var badgeLH = document.getElementById('badge-sidebar-lien-he-moi');
    if (badgeLH) {
        badgeLH.textContent = String(soLienHeMoi);
        if (soLienHeMoi > 0) badgeLH.classList.remove('d-none');
        else badgeLH.classList.add('d-none');
    }

    var soChuong = document.getElementById('so-thong-bao-admin');
    if (soChuong) {
        soChuong.textContent = String(soLienHeMoi);
        if (soLienHeMoi > 0) soChuong.classList.remove('d-none');
        else soChuong.classList.add('d-none');
    }

    var dsChuong = document.getElementById('danh-sach-chuong-thong-bao-admin');
    if (dsChuong) {
        if (soLienHeMoi === 0) {
            dsChuong.innerHTML = '<li class="px-3 py-2 text-muted small">Không có liên hệ nào chưa duyệt.</li>';
        } else {
            var htmlTB = '<li class="px-3 py-2 fw-bold small border-bottom text-dark">Liên hệ khách hàng chưa duyệt (' + soLienHeMoi + ')</li>';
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
            var mucTieu = e.target && e.target.closest ? e.target.closest('.admin-svg-bar[data-tip]') : null;
            if (mucTieu) {
                var noiDungMoi = mucTieu.getAttribute('data-tip') || '';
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

    var macDinh = [
        { tuKhoa: 'FLASH SALE 24H', moTa: 'Ưu đãi lộ trình CNTT đổi mới mỗi ngày', nhanNut: 'Săn sale ngay →', duongDan: 'courses.html?group=promo' },
        { tuKhoa: 'TRI ÂN HỘI VIÊN VIP', moTa: 'Tích lũy chạm mốc 3.000.000đ nhận ngay Voucher giảm 30% gửi về Hộp thư', nhanNut: 'Khám phá ngay →', duongDan: 'courses.html' },
        { tuKhoa: 'ĐẶC QUYỀN SINH VIÊN', moTa: 'Nhập mã TVU2026 hoặc EDU50K khi thanh toán VietQR tự động', nhanNut: 'Nhận ưu đãi →', duongDan: 'courses.html?group=promo' },
        { tuKhoa: 'HỌC THỰC CHIẾN 24/7', moTa: '55 khóa học đa chuyên ngành, kích hoạt tức thì sau đối soát', nhanNut: 'Xem lộ trình →', duongDan: 'courses.html' }
    ];

    function layDanhSachHienTai() {
        try {
            var tho = localStorage.getItem('EDU_ANNOUNCEMENTS');
            if (tho) {
                var arr = JSON.parse(tho);
                if (Array.isArray(arr) && arr.length > 0) return arr;
            }
        } catch (e) {}
        return macDinh;
    }

    function veONhap() {
        var ds = layDanhSachHienTai();
        var html = '';
        for (var i = 0; i < 4; i++) {
            var it = ds[i] || macDinh[i];
            html += '<div class="row g-2 mb-2 align-items-center">' +
                '<div class="col-md-3"><input type="text" class="form-control form-control-sm tb-tu-khoa" placeholder="Từ khóa nổi bật" aria-label="Từ khóa nổi bật thông báo ' + (i + 1) + '" value="' + maHoaHTML(it.tuKhoa || '') + '" required></div>' +
                '<div class="col-md-6"><input type="text" class="form-control form-control-sm tb-mo-ta" placeholder="Nội dung mô tả" aria-label="Nội dung mô tả thông báo ' + (i + 1) + '" value="' + maHoaHTML(it.moTa || '') + '" required></div>' +
                '<div class="col-md-3"><input type="text" class="form-control form-control-sm tb-nhan-nut" placeholder="Nhãn liên kết" aria-label="Nhãn liên kết thông báo ' + (i + 1) + '" value="' + maHoaHTML(it.nhanNut || 'Xem ngay →') + '" required></div>' +
                '</div>';
        }
        khung.innerHTML = html;
    }

    veONhap();

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var dsCu = layDanhSachHienTai();
        var tk = khung.querySelectorAll('.tb-tu-khoa');
        var mt = khung.querySelectorAll('.tb-mo-ta');
        var nn = khung.querySelectorAll('.tb-nhan-nut');
        var ketQua = [];
        for (var i = 0; i < tk.length; i++) {
            ketQua.push({
                tuKhoa: tk[i].value.trim(),
                moTa: mt[i].value.trim(),
                nhanNut: nn[i].value.trim(),
                duongDan: (dsCu[i] && dsCu[i].duongDan) ? dsCu[i].duongDan : macDinh[i].duongDan
            });
        }
        try {
            localStorage.setItem('EDU_ANNOUNCEMENTS', JSON.stringify(ketQua));
        } catch (err) {}
        if (typeof hienThiThongBao === 'function') {
            hienThiThongBao('Đã lưu nội dung thanh thông báo chạy ngang trang chủ!', 'success');
        }
    });

    if (nutKhoiPhuc) {
        nutKhoiPhuc.addEventListener('click', function() {
            try { localStorage.removeItem('EDU_ANNOUNCEMENTS'); } catch (err) {}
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
