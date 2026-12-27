/*
  TỆP: src/js/home.js
  VAI TRÒ: Điều khiển Trang chủ (index.html).
  CHỨC NĂNG CHÍNH:
    - Hiển thị danh mục chuyên ngành xếp hạng tự động theo hành vi thực tế.
    - Render 4 khu vực khóa học (Nổi bật, Trọng tâm, Khuyến mãi, Mới ra mắt) và tự chuyển banner sau 3 giây.
*/

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    capNhatNutCTATrangChu();
    hienThiDanhMucTrangChu();
    hienThiBonMucKhoaHocTrangChu();
    hienThiKhuVucCaNhanHoa();
    ganSuKienTrangChu();
});

function capNhatNutCTATrangChu() {
    var nutCTA = document.getElementById('nut-cta-tai-khoan-trang-chu');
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

function taoHTMLTheChuyenNganh(dm) {
    var link = layDuongDanTrang('courses.html?category=' + encodeURIComponent(dm.name));
    var lopIcon = locIconBootstrapAnToan(dm.icon);
    var html = '<div class="col-6 col-md-3">';
    html += '  <a href="' + link + '" class="the-nganh js-chon-chuyen-nganh">';
    html += '    <div class="the-nganh__khung-icon"><i class="bi ' + lopIcon + '"></i></div>';
    html += '    <h3 class="the-nganh__ten">' + maHoaHTML(dm.name) + '</h3>';
    html += '    <p class="the-nganh__so-luong">' + Number(dm.totalCourses || 0) + ' khóa học</p>';
    html += '  </a>';
    html += '</div>';
    return html;
}

function hienThiDanhMucTrangChu() {
    var khungChua = document.getElementById('khung-danh-muc-trang-chu');
    if (!khungChua) return;

    var dsChuyenNganh = layDanhSachChuyenNganhTrangChu();
    var maHTML = '';
    for (var i = 0; i < dsChuyenNganh.length; i++) {
        maHTML += taoHTMLTheChuyenNganh(dsChuyenNganh[i]);
    }

    var linkTatCa = layDuongDanTrang('courses.html');
    maHTML += '<div class="col-6 col-md-3">';
    maHTML += '  <a href="' + linkTatCa + '" class="the-nganh the-nganh--tat-ca js-tat-ca-chuyen-nganh">';
    maHTML += '    <div class="the-nganh__khung-icon"><i class="bi bi-grid-3x3-gap-fill"></i></div>';
    maHTML += '    <h3 class="the-nganh__ten">Tất cả chuyên ngành</h3>';
    maHTML += '    <p class="the-nganh__so-luong">Xem toàn bộ <i class="bi bi-arrow-right"></i></p>';
    maHTML += '  </a>';
    maHTML += '</div>';

    khungChua.innerHTML = maHTML;
}

function hienThiKhuVucKhoaHoc(maKhungChua, danhSachKhoaHoc, danhSachYeuThich) {
    var khungChua = document.getElementById(maKhungChua);
    if (!khungChua) return;

    if (!danhSachKhoaHoc || danhSachKhoaHoc.length === 0) {
        khungChua.innerHTML = '<p class="text-center text-muted mb-0">Hiện chưa có khóa học nào trong mục này.</p>';
        return;
    }

    var maHTML = '';
    for (var i = 0; i < danhSachKhoaHoc.length; i++) {
        maHTML += taoMaHTMLTheKhoaHoc(danhSachKhoaHoc[i], 'trang-chu', { danhSachYeuThich: danhSachYeuThich });
    }
    khungChua.innerHTML = maHTML;
}

function hienThiBonMucKhoaHocTrangChu() {
    var bonMuc = layDuLieuBonMucTrangChu();
    var dsYeuThich = layDanhSachKhoaHocYeuThich();
    hienThiKhuVucKhoaHoc('vung-khoa-hoc-noi-bat', bonMuc.featured, dsYeuThich);
    hienThiKhuVucKhoaHoc('vung-khoa-hoc-quan-tam-nhat', bonMuc.trending, dsYeuThich);
    hienThiKhuVucKhoaHoc('vung-khoa-hoc-ban-chay', bonMuc.promo, dsYeuThich);
    hienThiKhuVucKhoaHoc('vung-khoa-hoc-moi', bonMuc.newReleases, dsYeuThich);
}

function ganSuKienTrangChu() {
    var phanNoiDungChinh = document.querySelector('main');
    if (!phanNoiDungChinh) return;

    phanNoiDungChinh.addEventListener('click', function(e) {
        var nutYeuThich = e.target.closest('.nut-yeu-thich-trang-chu, .js-yeu-thich');
        if (nutYeuThich) {
            var maKhoaHoc = nutYeuThich.getAttribute('data-ma-khoa-hoc');
            if (maKhoaHoc) {
                xuLyNutYeuThichChung(maKhoaHoc, nutYeuThich);
                hienThiBonMucKhoaHocTrangChu();
                hienThiKhuVucCaNhanHoa();
            }
            return;
        }

        var nutThemGio = e.target.closest('.nut-them-gio-trang-chu, .js-them-gio');
        if (nutThemGio) {
            var maThem = nutThemGio.getAttribute('data-ma-khoa-hoc');
            if (maThem) xuLyThemGioHangTrangChu(maThem);
            return;
        }

        var lienKetChiTiet = e.target.closest('.lien-ket-dem-click-trang-chu, .js-dem-click');
        if (lienKetChiTiet) {
            var maClick = lienKetChiTiet.getAttribute('data-ma-khoa-hoc');
            if (maClick) tangLuotClickKhoaHoc(maClick);
        }
    });
}

function xuLyThemGioHangTrangChu(maKhoaHoc) {
    tangLuotClickKhoaHoc(maKhoaHoc);
    var ketQua = themVaoGio(maKhoaHoc, 1);
    hienThiThongBao(ketQua.message, ketQua.success ? 'success' : 'warning');
    hienThiDanhMucTrangChu();
    hienThiBonMucKhoaHocTrangChu();
}

function taoTheNhoCaNhanHoa(kh, dongPhuHTML) {
    var anh = kiemTraDuongDanAnToan(kh.image, '');
    var link = layDuongDanTrang('course-detail.html?id=' + encodeURIComponent(kh.id || ''));
    var html = '<article class="card border shadow-sm h-100 p-2"><div class="d-flex align-items-center gap-2">';
    html += '  <img src="' + maHoaHTML(anh) + '" alt="' + maHoaHTML(kh.title) + '" class="rounded anh-san-pham-thanh-toan">';
    html += '  <div class="overflow-hidden"><a href="' + link + '" class="fw-bold text-dark text-decoration-none d-block text-truncate lien-ket-dem-click-trang-chu" data-ma-khoa-hoc="' + maHoaHTML(kh.id) + '">' + maHoaHTML(kh.title) + '</a>';
    html += '  ' + dongPhuHTML + '</div></div></article>';
    return html;
}

function hienThiKhuVucCaNhanHoa() {
    var khuVucCaNhan = document.getElementById('khu-vuc-ca-nhan-hoa');
    var vungYeuThich = document.getElementById('vung-khoa-hoc-yeu-thich');
    var vungVuaXem = document.getElementById('vung-khoa-hoc-vua-xem');
    if (!khuVucCaNhan || !vungYeuThich || !vungVuaXem) return;

    var dsYeuThich = layDanhSachKhoaHocYeuThich().slice(0, 4);
    var dsVuaXem = layDanhSachKhoaHocVuaXem().slice(0, 4);
    if (dsYeuThich.length === 0 && dsVuaXem.length === 0) {
        khuVucCaNhan.classList.add('d-none');
        return;
    }

    khuVucCaNhan.classList.remove('d-none');
    if (dsYeuThich.length === 0) {
        vungYeuThich.innerHTML = '<div class="alert alert-light border text-muted mb-0">Bạn chưa lưu khóa học yêu thích nào.</div>';
    } else {
        var maYT = '';
        for (var i = 0; i < dsYeuThich.length; i++) {
            maYT += taoTheNhoCaNhanHoa(dsYeuThich[i], '<div class="text-danger fw-semibold small">' + maHoaHTML(dinhDangTienVND(dsYeuThich[i].salePrice)) + '</div>');
        }
        vungYeuThich.innerHTML = maYT;
    }

    if (dsVuaXem.length === 0) {
        vungVuaXem.innerHTML = '<div class="alert alert-light border text-muted mb-0">Chưa có lịch sử khóa học đã xem gần đây.</div>';
    } else {
        var maVX = '';
        for (var j = 0; j < dsVuaXem.length; j++) {
            maVX += taoTheNhoCaNhanHoa(dsVuaXem[j], '<div class="text-muted small"><i class="bi bi-eye me-1"></i>' + Number(dsVuaXem[j].views || 0) + ' lượt xem</div>');
        }
        vungVuaXem.innerHTML = maVX;
    }
}
function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap') {
        capNhatNutCTATrangChu();
    }
    if (khoaThayDoi === 'khoaHoc' || String(khoaThayDoi).indexOf('yeuThich') === 0 || khoaThayDoi === 'daXem' ||
        khoaThayDoi === 'danhMuc' || khoaThayDoi === 'cauHinhNoiBat' || khoaThayDoi === KHOA_NHAT_KY_LUOT_XEM ||
        khoaThayDoi === KHOA_NHAT_KY_THEM_GIO || khoaThayDoi === 'donHang' || khoaThayDoi === 'danhGia') {
        hienThiDanhMucTrangChu();
        hienThiBonMucKhoaHocTrangChu();
        hienThiKhuVucCaNhanHoa();
    }
}
