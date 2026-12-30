/*
  TỆP: src/js/course-detail.js
  VAI TRÒ: Điều khiển Trang Chi tiết khóa học (course-detail.html).
  CHỨC NĂNG CHÍNH:
    - Hiển thị thông tin khóa học, trình phát Video học thử / Video bài giảng theo từng bài.
    - Quản lý lộ trình 4 giai đoạn: tự thu gọn giai đoạn đã xong, mở giai đoạn tiếp theo và lưu tiến độ.
    - Xử lý đánh giá sao xác thực (chỉ học viên đã mua, khóa readonly họ tên) và phân quyền phản hồi Admin.
*/

var maKhoaHocDangXem = '';
var soSaoDangChon = 5;
var chiSoBaiDangMo = -1;
var linkYouTubeDangPhat = '';

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    taiChiTietKhoaHoc();
});

function taiChiTietKhoaHoc() {
    var maKhoaHoc = layGiaTriThamSoUrl('id');

    if (!maKhoaHoc) {
        hienThiTrangThaiLoi('Không tìm thấy mã khóa học trên đường dẫn.');
        return;
    }

    maKhoaHocDangXem = maKhoaHoc;

    var khoaHoc = tangLuotXemKhoaHoc(maKhoaHoc);
    if (!khoaHoc) {
        khoaHoc = timKhoaHocTheoMa(maKhoaHoc);
    }

    if (!khoaHoc) {
        hienThiTrangThaiLoi('Khóa học không tồn tại hoặc đã bị xóa khỏi hệ thống.');
        return;
    }

    themKhoaHocVuaXem(khoaHoc.id);
    hienThiGiaoDienChiTiet(khoaHoc);
    ganSuKienChonSaoDanhGia(khoaHoc.id);
    hienThiDanhSachBinhLuan(khoaHoc.id);
    hienThiKhoaHocLienQuan(khoaHoc);

    if (layGiaTriThamSoUrl('autoplay') === '1' && kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
        moBaiHocTiepTheo(khoaHoc);
    }
}

function hienThiGiaoDienChiTiet(khoaHoc) {
    document.title = (khoaHoc.title || 'Chi tiết khóa học') + ' - EduCourses';
    var anh = document.getElementById('anh-chi-tiet-khoa-hoc');
    var video = document.getElementById('video-chi-tiet-khoa-hoc');
    var urlAnh = kiemTraDuongDanAnToan(khoaHoc.image, '');
    if (anh) { anh.src = urlAnh; anh.alt = khoaHoc.title || 'Khóa học'; }
    if (video) {
        video.poster = urlAnh;
    }
    var o = document.getElementById('duong-dan-ten-khoa-hoc');
    if (o) o.textContent = khoaHoc.title || '';
    o = document.getElementById('danh-muc-chi-tiet'); if (o) o.textContent = khoaHoc.category || '';
    o = document.getElementById('trinh-do-chi-tiet'); if (o) o.textContent = khoaHoc.level || 'Cơ bản';
    o = document.getElementById('tieu-de-chi-tiet'); if (o) o.textContent = khoaHoc.title || '';
    o = document.getElementById('giang-vien-chi-tiet'); if (o) o.textContent = khoaHoc.instructor || '';
    o = document.getElementById('gia-ban-chi-tiet');
    if (o) {
        if (Number(khoaHoc.salePrice || 0) === 0) { o.textContent = 'Miễn phí'; o.className = 'text-success fw-bold fs-2'; }
        else { o.textContent = dinhDangTienVND(khoaHoc.salePrice); }
    }
    var giaGoc = document.getElementById('gia-goc-chi-tiet');
    var goc = Number(khoaHoc.originalPrice || 0);
    var gia = Number(khoaHoc.salePrice || 0);
    if (giaGoc) giaGoc.textContent = goc > gia ? dinhDangTienVND(goc) : '';
    var giam = document.getElementById('nhan-phan-tram-giam');
    if (giam) {
        if (goc > gia && goc > 0) { giam.textContent = 'Giảm ' + Math.round((goc - gia) * 100 / goc) + '%'; giam.hidden = false; }
        else giam.hidden = true;
    }
    o = document.getElementById('thoi-luong-chi-tiet'); if (o) o.innerHTML = '<i class="bi bi-clock-fill text-info me-1"></i>' + maHoaHTML(khoaHoc.duration || '12 giờ học');
    o = document.getElementById('so-bai-hoc-chi-tiet'); if (o) o.innerHTML = '<i class="bi bi-journal-text text-warning me-1"></i>' + Number(khoaHoc.lessonsCount || 20) + ' bài học';
    o = document.getElementById('mo-ta-chi-tiet-khoa-hoc'); if (o) o.textContent = khoaHoc.description || '';
    capNhatSoLieuChiTiet(khoaHoc);
    capNhatTrangThaiMuaChiTiet(khoaHoc);
    hienThiLoTrinhKhoaHoc(khoaHoc);
    var khungChinh = document.getElementById('khung-chi-tiet-khoa-hoc');
    if (khungChinh) khungChinh.classList.remove('dang-tai-chi-tiet');
    ganSuKienMediaKhoaHoc(khoaHoc);
    var nutHocThu = document.getElementById('nut-hoc-thu-chi-tiet');
    if (nutHocThu) nutHocThu.addEventListener('click', function() { moVideoHocThuChiTiet(khoaHoc); });
    var nutMua = document.getElementById('nut-mua-ngay-chi-tiet');
    if (nutMua) nutMua.addEventListener('click', function() {
        tangLuotClickKhoaHoc(khoaHoc.id);
        if (kiemTraDaMuaKhoaHoc(khoaHoc.id)) { window.location.href = layDuongDanTrang('my-courses.html'); return; }
        var gio = layGioHang();
        var coTrongGio = false;
        for (var i = 0; i < gio.length; i++) if (gio[i].id === khoaHoc.id) coTrongGio = true;
        if (!coTrongGio) {
            var them = themVaoGio(khoaHoc.id, 1);
            if (!them.success) { hienThiThongBao(them.message || 'Không thể thêm khóa học vào giỏ hàng.', 'danger'); return; }
        }
        window.location.href = layDuongDanTrang('checkout.html');
    });
    var nutThem = document.getElementById('nut-them-gio-chi-tiet');
    if (nutThem) nutThem.addEventListener('click', function() {
        tangLuotClickKhoaHoc(khoaHoc.id);
        var ketQua = themVaoGio(khoaHoc.id, 1);
        hienThiThongBao(ketQua.message, ketQua.success ? 'success' : 'danger');
        capNhatTrangThaiMuaChiTiet(khoaHoc);
        var capNhat = timKhoaHocTheoMa(khoaHoc.id); if (capNhat) capNhatSoLieuChiTiet(capNhat);
    });
    var nutFav = document.getElementById('nut-yeu-thich-chi-tiet');
    if (nutFav) {
        capNhatNutYeuThichChiTiet(nutFav, khoaHoc.id);
        nutFav.addEventListener('click', function() {
            var ketQua = batTatKhoaHocYeuThich(khoaHoc.id);
            if (!ketQua.success) { hienThiThongBao(ketQua.message || 'Không thể cập nhật Yêu thích.', 'danger'); return; }
            capNhatNutYeuThichChiTiet(nutFav, khoaHoc.id);
            hienThiThongBao(ketQua.daThem ? 'Đã lưu khóa học vào Yêu thích!' : 'Đã xóa khóa học khỏi Yêu thích.', ketQua.daThem ? 'success' : 'info');
        });
    }
    var nutVaoHoc = document.getElementById('nut-vao-hoc-chi-tiet');
    if (nutVaoHoc) nutVaoHoc.addEventListener('click', function() { moBaiHocTiepTheo(khoaHoc); });
    var nutGio = document.getElementById('nut-di-toi-gio-chi-tiet');
    if (nutGio) nutGio.addEventListener('click', function() { window.location.href = layDuongDanTrang('cart.html'); });
}

function capNhatTrangThaiMuaChiTiet(khoaHoc) {
    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    var dangMoBan = kiemTraKhoaHocDangMo(khoaHoc);
    var daTrongGio = false;
    var gio = layGioHang();
    for (var i = 0; i < gio.length; i++) if (gio[i].id === khoaHoc.id) daTrongGio = true;
    var ids = ['khung-trang-thai-so-huu', 'khung-gia-khoa-hoc', 'nhom-nut-chua-so-huu', 'nhom-nut-da-so-huu', 'khung-tien-do-hoc'];
    var values = [daSoHuu, !daSoHuu, !daSoHuu, daSoHuu, daSoHuu];
    for (var j = 0; j < ids.length; j++) { var el = document.getElementById(ids[j]); if (el) el.hidden = !values[j]; }
    var note = document.getElementById('ghi-chu-trang-thai-mo-ban');
    if (note) note.hidden = daSoHuu || dangMoBan;
    var mua = document.getElementById('nut-mua-ngay-chi-tiet');
    var them = document.getElementById('nut-them-gio-chi-tiet');
    var toCart = document.getElementById('nut-di-toi-gio-chi-tiet');
    if (mua) { mua.disabled = !dangMoBan && !daSoHuu; }
    if (them) { them.hidden = daTrongGio; them.disabled = !dangMoBan || daSoHuu; }
    if (toCart) toCart.hidden = !daTrongGio;
    if (daSoHuu) {
        capNhatTienDoChiTiet(khoaHoc);
        var btnLearn = document.getElementById('nut-vao-hoc-chi-tiet');
        var pct = Number(layTienDoHocTap(khoaHoc.id) || 0);
        var nhanNutHoc = pct >= 100 ? 'Xem lại khóa học' : (pct > 0 ? 'Tiếp tục học' : 'Vào học ngay');
        if (btnLearn) btnLearn.innerHTML = '<i class="bi bi-play-circle-fill me-2"></i>' + nhanNutHoc;
    }
    var tabVideo = document.getElementById('tab-video-hoc-thu');
    if (tabVideo) {
        tabVideo.innerHTML = daSoHuu
            ? '<i class="bi bi-play-btn-fill me-1"></i>Video bài giảng'
            : '<i class="bi bi-play-btn-fill me-1"></i>Video học thử <span class="badge bg-success-subtle text-success ms-1">Miễn phí</span>';
    }
    var nutMoVideoMedia = document.getElementById('nut-mo-video-media');
    if (nutMoVideoMedia) {
        nutMoVideoMedia.innerHTML = daSoHuu
            ? '<i class="bi bi-play-fill me-1"></i>Xem video bài giảng'
            : '<i class="bi bi-play-fill me-1"></i>Xem video học thử';
    }
    capNhatTrangThaiQuyenDanhGia(khoaHoc.id);
}

function capNhatTienDoChiTiet(khoaHoc) {
    var percent = typeof layTienDoHocTap === 'function' ? Number(layTienDoHocTap(khoaHoc.id) || 0) : 0;
    if (percent < 0) percent = 0; if (percent > 100) percent = 100;
    var label = document.getElementById('phan-tram-tien-do');
    var bar = document.getElementById('thanh-tien-do-khoa-hoc');
    if (label) label.textContent = percent + '%';
    if (bar) { bar.value = percent; bar.textContent = percent + '%'; }
}

function layThongTinLoTrinhDayDu(khoaHoc) {
    var tongBai = Math.max(4, Number(khoaHoc.lessonsCount || 20));
    var loTrinhCoSan = Array.isArray(khoaHoc.roadmap) ? khoaHoc.roadmap : [];
    var baiHocCoSan = Array.isArray(khoaHoc.lessons) ? khoaHoc.lessons : [];
    if (baiHocCoSan.length > tongBai) {
        tongBai = baiHocCoSan.length;
    }

    var soBaiTheoGiaiDoan = [Math.floor(tongBai * 0.25), Math.floor(tongBai * 0.3), Math.floor(tongBai * 0.25), 0];
    soBaiTheoGiaiDoan[3] = tongBai - soBaiTheoGiaiDoan[0] - soBaiTheoGiaiDoan[1] - soBaiTheoGiaiDoan[2];

    var tenGiaiDoanMacDinh = ['Nền tảng và làm quen', 'Kiến thức cốt lõi', 'Thực hành dự án', 'Hoàn thiện và tổng kết'];
    var danhSachGiaiDoan = [];
    for (var g = 0; g < 4; g++) {
        danhSachGiaiDoan.push({
            title: loTrinhCoSan[g] ? String(loTrinhCoSan[g]) : 'Giai đoạn ' + (g + 1) + ': ' + tenGiaiDoanMacDinh[g],
            count: soBaiTheoGiaiDoan[g]
        });
    }

    var danhSachBai = [];
    for (var i = 0; i < tongBai; i++) {
        var muc = baiHocCoSan[i];
        if (muc && typeof muc === 'object') {
            danhSachBai.push({
                title: muc.title ? String(muc.title) : 'Bài ' + (i + 1),
                videoUrl: muc.videoUrl ? String(muc.videoUrl) : (i === 0 && khoaHoc.videoUrl ? String(khoaHoc.videoUrl) : ''),
                isPreview: Boolean(muc.isPreview || i === 0)
            });
        } else {
            danhSachBai.push({
                title: 'Bài ' + (i + 1),
                videoUrl: (i === 0 && khoaHoc.videoUrl) ? String(khoaHoc.videoUrl) : '',
                isPreview: i === 0
            });
        }
    }

    return {
        stages: danhSachGiaiDoan,
        lessons: danhSachBai,
        totalLessons: tongBai
    };
}

function tinhSoBaiDaHoanThanh(tongBai, phanTram) {
    var tong = Math.max(1, Number(tongBai || 1));
    var pct = Math.max(0, Math.min(100, Number(phanTram || 0)));
    if (pct >= 100) {
        return tong;
    }
    if (pct <= 0) {
        return 0;
    }
    return Math.min(tong, Math.max(0, Math.round((tong * pct) / 100)));
}

function timGiaiDoanChuaBaiHoc(thongTinLoTrinh, chiSoBai) {
    var stages = thongTinLoTrinh && Array.isArray(thongTinLoTrinh.stages) ? thongTinLoTrinh.stages : [];
    var tongTruoc = 0;
    for (var g = 0; g < stages.length; g++) {
        var soBai = Number(stages[g].count || 0);
        if (chiSoBai >= tongTruoc && chiSoBai < tongTruoc + soBai) {
            return g;
        }
        tongTruoc += soBai;
    }
    return 0;
}

function layTapBaiHoanThanhChiTiet(khoaHoc, tongBai) {
    var tap = {};
    var soLuong = 0;
    var lastIndex = -1;
    var phanTram = 0;
    if (!khoaHoc || !kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
        return { map: tap, count: 0, percent: 0, lastLessonIndex: -1 };
    }
    if (typeof layChiTietTienDoHocTap === 'function') {
        var ct = layChiTietTienDoHocTap(khoaHoc.id, tongBai);
        phanTram = Number(ct.percent || 0);
        lastIndex = typeof ct.lastLessonIndex === 'number' ? ct.lastLessonIndex : -1;
        var ds = Array.isArray(ct.completedLessons) ? ct.completedLessons : [];
        for (var i = 0; i < ds.length; i++) {
            var idx = Number(ds[i]);
            if (isFinite(idx) && idx >= 0 && idx < tongBai && !tap[idx]) {
                tap[idx] = true;
                soLuong += 1;
            }
        }
        return { map: tap, count: soLuong, percent: phanTram, lastLessonIndex: lastIndex };
    }
    phanTram = Number(layTienDoHocTap(khoaHoc.id) || 0);
    var soUoc = tinhSoBaiDaHoanThanh(tongBai, phanTram);
    for (var k = 0; k < soUoc; k++) {
        tap[k] = true;
        soLuong += 1;
    }
    return { map: tap, count: soLuong, percent: phanTram, lastLessonIndex: -1 };
}

function timBaiChuaHoanThanhDauTien(tongBai, tapHoanThanh) {
    for (var i = 0; i < tongBai; i++) {
        if (!tapHoanThanh[i]) {
            return i;
        }
    }
    return -1;
}

function layPhamViGiaiDoan(thongTinLoTrinh, chiSoGiaiDoan) {
    var stages = thongTinLoTrinh && Array.isArray(thongTinLoTrinh.stages) ? thongTinLoTrinh.stages : [];
    var batDau = 0;
    for (var g = 0; g < stages.length; g++) {
        var soBai = Number(stages[g].count || 0);
        if (g === chiSoGiaiDoan) {
            return { start: batDau, end: batDau + soBai, count: soBai };
        }
        batDau += soBai;
    }
    return { start: 0, end: 0, count: 0 };
}

function kiemTraGiaiDoanDaHoanThanh(thongTinLoTrinh, chiSoGiaiDoan, tapHoanThanh) {
    var phamVi = layPhamViGiaiDoan(thongTinLoTrinh, chiSoGiaiDoan);
    if (phamVi.count <= 0) return false;
    for (var idx = phamVi.start; idx < phamVi.end; idx++) {
        if (!tapHoanThanh[idx]) {
            return false;
        }
    }
    return true;
}

function capNhatThanhDieuKhienVideo(khoaHoc, mucBai, chiSoBai, linkYouTube) {
    var ghiChuVideo = document.getElementById('ghi-chu-video-dang-phat');
    if (!ghiChuVideo || !khoaHoc || !mucBai) {
        return;
    }
    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var tongBai = thongTin.totalLessons;
    var tienDoCT = daSoHuu ? layTapBaiHoanThanhChiTiet(khoaHoc, tongBai) : { map: {}, count: 0, percent: 0 };
    var daHoanThanhBaiNay = daSoHuu && Boolean(tienDoCT.map[chiSoBai]);
    var coBaiTiepTheo = daSoHuu && (chiSoBai + 1) < tongBai;

    var nutHanhDong = '';
    if (daSoHuu) {
        if (!daHoanThanhBaiNay) {
            nutHanhDong += '<button type="button" id="nut-hoan-thanh-bai-dang-hoc" class="btn btn-success btn-sm fw-semibold"><i class="bi bi-check2-circle me-1"></i>Đánh dấu hoàn thành</button>';
        } else {
            nutHanhDong += '<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-2"><i class="bi bi-check-circle-fill me-1"></i>Đã hoàn thành</span>';
            if (coBaiTiepTheo) {
                nutHanhDong += '<button type="button" id="nut-bai-tiep-theo-video" class="btn btn-primary btn-sm fw-semibold">Bài tiếp theo <i class="bi bi-arrow-right ms-1"></i></button>';
            }
        }
    }
    if (linkYouTube) {
        nutHanhDong += '<a href="' + maHoaHTML(linkYouTube) + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline-danger btn-sm fw-semibold"><i class="bi bi-youtube me-1"></i>Mở trên YouTube</a>';
    }

    var nhanDangPhat = daSoHuu ? 'Đang học:' : 'Đang phát học thử:';
    ghiChuVideo.innerHTML = '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">' +
        '<div><i class="bi bi-play-circle-fill text-primary me-1"></i>' + nhanDangPhat + ' <strong>' + maHoaHTML(mucBai.title) + '</strong></div>' +
        '<div class="d-flex flex-wrap align-items-center gap-2">' + nutHanhDong + '</div>' +
        '</div>';

    var nutHoanThanh = document.getElementById('nut-hoan-thanh-bai-dang-hoc');
    if (nutHoanThanh) {
        nutHoanThanh.addEventListener('click', function() {
            danhDauHoanThanhBaiHoc(khoaHoc, chiSoBai);
        });
    }
    var nutTiepTheo = document.getElementById('nut-bai-tiep-theo-video');
    if (nutTiepTheo) {
        nutTiepTheo.addEventListener('click', function() {
            phatVideoBaiHocChiTiet(khoaHoc, chiSoBai + 1);
        });
    }
}

function danhDauHoanThanhBaiHoc(khoaHoc, chiSoBai) {
    if (!khoaHoc || !kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
        hienThiThongBao('Cần sở hữu khóa học để cập nhật tiến độ học tập.', 'warning');
        return;
    }
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var tongBai = thongTin.totalLessons;
    var chiSoHopLe = Math.max(0, Math.min(tongBai - 1, Number(chiSoBai || 0)));
    var giaiDoanHienTai = timGiaiDoanChuaBaiHoc(thongTin, chiSoHopLe);

    var ketQua;
    if (typeof danhDauHoanThanhBaiTrongKho === 'function') {
        ketQua = danhDauHoanThanhBaiTrongKho(khoaHoc.id, chiSoHopLe, tongBai);
    } else {
        var phanTramCu = Number(layTienDoHocTap(khoaHoc.id) || 0);
        var soBaiCu = tinhSoBaiDaHoanThanh(tongBai, phanTramCu);
        var soBaiMoi = Math.max(soBaiCu, chiSoHopLe + 1);
        var tienDoMoi = soBaiMoi >= tongBai ? 100 : Math.round((soBaiMoi * 100) / tongBai);
        if (soBaiMoi > soBaiCu && tienDoMoi <= phanTramCu && phanTramCu < 100) tienDoMoi = Math.min(100, phanTramCu + 1);
        if (tienDoMoi <= phanTramCu) {
            ketQua = { success: true, percent: phanTramCu, changed: false };
        } else {
            var kqCu = capNhatTienDoHocTap(khoaHoc.id, tienDoMoi);
            ketQua = { success: kqCu.success, percent: kqCu.percent, changed: kqCu.success, message: kqCu.message };
        }
    }

    if (!ketQua || !ketQua.success) {
        hienThiThongBao((ketQua && ketQua.message) || 'Không thể cập nhật tiến độ học tập.', 'danger');
        return;
    }

    // Kiểm tra xem Giai đoạn hiện tại vừa hoàn thành hết tất cả các bài chưa:
    // Nếu vừa hoàn thành xong giai đoạn -> tự động thu gọn giai đoạn cũ & mở rộng giai đoạn tiếp theo!
    var tienDoSau = layTapBaiHoanThanhChiTiet(khoaHoc, tongBai);
    var giaiDoanMoTiep = giaiDoanHienTai;
    var vuaXongGiaiDoan = kiemTraGiaiDoanDaHoanThanh(thongTin, giaiDoanHienTai, tienDoSau.map);
    if (vuaXongGiaiDoan) {
        var baiChuaXongKe = timBaiChuaHoanThanhDauTien(tongBai, tienDoSau.map);
        if (baiChuaXongKe >= 0) {
            giaiDoanMoTiep = timGiaiDoanChuaBaiHoc(thongTin, baiChuaXongKe);
        } else {
            giaiDoanMoTiep = -1; // Đã hoàn thành toàn bộ 100% -> thu gọn gọn gàng
        }
    }

    capNhatTrangThaiMuaChiTiet(khoaHoc);
    hienThiLoTrinhKhoaHoc(khoaHoc, giaiDoanMoTiep);
    if (chiSoBaiDangMo === chiSoHopLe) {
        capNhatThanhDieuKhienVideo(khoaHoc, thongTin.lessons[chiSoHopLe], chiSoHopLe, linkYouTubeDangPhat);
    }

    if (ketQua.changed !== false) {
        var tenBai = (thongTin.lessons[chiSoHopLe] && thongTin.lessons[chiSoHopLe].title)
            ? thongTin.lessons[chiSoHopLe].title
            : ('Bài ' + (chiSoHopLe + 1));
        if (ketQua.percent >= 100) {
            hienThiThongBao('Chúc mừng! Bạn đã hoàn thành 100% khóa học và đủ điều kiện nhận chứng nhận.', 'success');
        } else if (vuaXongGiaiDoan && giaiDoanMoTiep > giaiDoanHienTai && thongTin.stages[giaiDoanMoTiep]) {
            hienThiThongBao('Đã hoàn thành ' + tenBai + ' và xong ' + thongTin.stages[giaiDoanHienTai].title + ' (' + ketQua.percent + '%). Chuyển sang ' + thongTin.stages[giaiDoanMoTiep].title + '.', 'success');
        } else {
            hienThiThongBao('Đã hoàn thành ' + tenBai + ' (' + ketQua.percent + '%).', 'success');
        }
    }
}

function phatVideoBaiHocChiTiet(khoaHoc, chiSoBai) {
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var chiSoHopLe = Math.max(0, Math.min(thongTin.totalLessons - 1, Number(chiSoBai || 0)));
    var baiHoc = thongTin.lessons[chiSoHopLe] || thongTin.lessons[0];
    if (!baiHoc) {
        return;
    }

    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    if (!daSoHuu && !baiHoc.isPreview) {
        hienThiThongBao('Vui lòng sở hữu khóa học để xem bài học này.', 'warning');
        return;
    }

    chiSoBaiDangMo = chiSoHopLe;
    if (daSoHuu && typeof luuBaiDangHocGanNhat === 'function') {
        luuBaiDangHocGanNhat(khoaHoc.id, chiSoHopLe);
    }
    chuyenTabMediaChiTiet(true, khoaHoc, baiHoc, chiSoHopLe);
    if (daSoHuu) {
        hienThiLoTrinhKhoaHoc(khoaHoc, timGiaiDoanChuaBaiHoc(thongTin, chiSoHopLe));
    }
    var media = document.getElementById('khung-media-khoa-hoc');
    if (media) {
        try {
            media.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {
            media.scrollIntoView(true);
        }
    }
}

function ganSuKienMediaKhoaHoc(khoaHoc) {
    var tabAnh = document.getElementById('tab-anh-bia-khoa-hoc');
    var tabVideo = document.getElementById('tab-video-hoc-thu');
    var nutMo = document.getElementById('nut-mo-video-media');
    if (tabAnh) tabAnh.addEventListener('click', function() { chuyenTabMediaChiTiet(false, khoaHoc); });
    if (tabVideo) tabVideo.addEventListener('click', function() { phatVideoBaiHocChiTiet(khoaHoc, chiSoBaiDangMo >= 0 ? chiSoBaiDangMo : 0); });
    if (nutMo) nutMo.addEventListener('click', function() { phatVideoBaiHocChiTiet(khoaHoc, chiSoBaiDangMo >= 0 ? chiSoBaiDangMo : 0); });
}

function chuyenTabMediaChiTiet(moVideo, khoaHoc, baiHoc, chiSoBai) {
    var tabAnh = document.getElementById('tab-anh-bia-khoa-hoc');
    var tabVideo = document.getElementById('tab-video-hoc-thu');
    var panelAnh = document.getElementById('panel-anh-bia-khoa-hoc');
    var panelVideo = document.getElementById('panel-video-hoc-thu');
    var khungVideo = document.getElementById('khung-trinh-phat-video');

    if (tabAnh) { if (moVideo) tabAnh.classList.remove('active'); else tabAnh.classList.add('active'); tabAnh.setAttribute('aria-selected', moVideo ? 'false' : 'true'); }
    if (tabVideo) { if (moVideo) tabVideo.classList.add('active'); else tabVideo.classList.remove('active'); tabVideo.setAttribute('aria-selected', moVideo ? 'true' : 'false'); }
    if (panelAnh) if (moVideo) panelAnh.classList.add('d-none'); else panelAnh.classList.remove('d-none');
    if (panelVideo) if (moVideo) panelVideo.classList.remove('d-none'); else panelVideo.classList.add('d-none');

    if (!moVideo) {
        if (khungVideo) {
            khungVideo.innerHTML = '';
        }
        return;
    }

    if (khungVideo && khoaHoc) {
        var chiSo = typeof chiSoBai === 'number' ? chiSoBai : (chiSoBaiDangMo >= 0 ? chiSoBaiDangMo : 0);
        var thongTinLoTrinh = layThongTinLoTrinhDayDu(khoaHoc);
        var mucBai = baiHoc || thongTinLoTrinh.lessons[chiSo] || thongTinLoTrinh.lessons[0];
        var daSoHuuMedia = kiemTraDaMuaKhoaHoc(khoaHoc.id);
        var urlVideo = (mucBai && mucBai.videoUrl) ? mucBai.videoUrl : (khoaHoc.videoUrl || '');
        if (daSoHuuMedia && chiSo > 0 && (!mucBai || !mucBai.videoUrl) && String(urlVideo).indexOf('g5QjTqvXf4A') > -1) {
            urlVideo = 'https://www.youtube.com/watch?v=-qfEOE4vtxE';
        }
        var tieuDeVideo = (mucBai && mucBai.title) ? mucBai.title : ('Bài ' + (chiSo + 1));
        var ketQuaPhat = taoTrinhPhatVideoHTML(urlVideo, tieuDeVideo);
        linkYouTubeDangPhat = ketQuaPhat.linkYouTube || '';
        var htmlPhat = ketQuaPhat.htmlTrinhPhat || '';
        if (daSoHuuMedia) {
            htmlPhat = htmlPhat.replace(/Video học thử miễn phí/gi, maHoaHTML(tieuDeVideo));
            if (urlVideo && htmlPhat.indexOf('<iframe') > -1) {
                htmlPhat = htmlPhat.replace('<iframe ', '<iframe data-chi-so-bai="' + chiSo + '" ');
            }
        }
        khungVideo.innerHTML = '';
        khungVideo.innerHTML = htmlPhat;
        capNhatThanhDieuKhienVideo(khoaHoc, mucBai, chiSo, linkYouTubeDangPhat);
    }
}

function moVideoHocThuChiTiet(khoaHoc) {
    if (khoaHoc) {
        phatVideoBaiHocChiTiet(khoaHoc, 0);
        return;
    }
    chuyenTabMediaChiTiet(true);
    var media = document.getElementById('khung-media-khoa-hoc');
    if (media) media.scrollIntoView(true);
}

function moBaiHocTiepTheo(khoaHoc) {
    if (!khoaHoc || !kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
        hienThiThongBao('Vui lòng sở hữu khóa học để vào học.', 'warning');
        return;
    }
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var tong = thongTin.totalLessons;
    var tienDoCT = layTapBaiHoanThanhChiTiet(khoaHoc, tong);
    var index = -1;
    // Ưu tiên mở lại đúng bài đang xem dở chưa hoàn thành
    if (tienDoCT.lastLessonIndex >= 0 && tienDoCT.lastLessonIndex < tong && !tienDoCT.map[tienDoCT.lastLessonIndex]) {
        index = tienDoCT.lastLessonIndex;
    } else {
        index = timBaiChuaHoanThanhDauTien(tong, tienDoCT.map);
    }
    if (index < 0) {
        index = 0; // Đã hoàn thành 100% -> mở Bài 1 để xem lại
    }
    phatVideoBaiHocChiTiet(khoaHoc, index);
}

function capNhatSoLieuChiTiet(khoaHoc) {
    var phanTuDiemSao = document.getElementById('diem-sao-chi-tiet');
    if (phanTuDiemSao) {
        phanTuDiemSao.innerHTML = '<i class="bi bi-star-fill text-warning me-1"></i>' + maHoaHTML(dinhDangDiemDanhGia(khoaHoc));
    }

    var phanTuLuotXem = document.getElementById('luot-xem-chi-tiet');
    if (phanTuLuotXem) {
        phanTuLuotXem.innerHTML = '<i class="bi bi-eye-fill text-primary me-1"></i>' + Number(khoaHoc.views || 0) + ' lượt xem';
    }

    var phanTuLuotClick = document.getElementById('luot-click-chi-tiet');
    if (phanTuLuotClick) {
        phanTuLuotClick.innerHTML = '<i class="bi bi-hand-index-thumb-fill text-success me-1"></i>' + Number(khoaHoc.clicks || 0) + ' lượt click';
    }

    var oDiemTrungBinh = document.getElementById('diem-trung-binh-danh-gia');
    var oTongLuot = document.getElementById('tong-so-luot-danh-gia');
    if (oDiemTrungBinh) {
        oDiemTrungBinh.textContent = Number(khoaHoc.rating || 0).toFixed(1) + ' / 5.0';
    }
    if (oTongLuot) {
        oTongLuot.textContent = Number(khoaHoc.ratingCount || 0) + ' lượt đánh giá thực tế';
    }
}

function capNhatNutYeuThichChiTiet(nutYeuThich, maKhoaHoc) {
    var daThich = kiemTraKhoaHocYeuThich(maKhoaHoc);
    if (daThich) {
        nutYeuThich.innerHTML = '<i class="bi bi-heart-fill me-2"></i>Đã lưu Yêu thích';
        nutYeuThich.className = 'btn btn-danger fw-semibold';
    } else {
        nutYeuThich.innerHTML = '<i class="bi bi-heart me-2"></i>Lưu vào Yêu thích';
        nutYeuThich.className = 'btn btn-outline-danger fw-semibold';
    }
}

function ganSuKienChonSaoDanhGia(maKhoaHoc) {
    var nguoiDungHienTai = layNguoiDungHienTai();
    var oNhapTen = document.getElementById('ten-nguoi-danh-gia');

    if (oNhapTen && nguoiDungHienTai && nguoiDungHienTai.fullName) {
        oNhapTen.value = nguoiDungHienTai.fullName;
    }

    chonSoSaoDanhGia(5);
    capNhatTrangThaiQuyenDanhGia(maKhoaHoc);

    var cacNutSao = document.querySelectorAll('.nut-chon-sao-danh-gia');
    for (var i = 0; i < cacNutSao.length; i++) {
        cacNutSao[i].addEventListener('click', function() {
            var giaTriSao = Number(this.getAttribute('data-so-sao'));
            chonSoSaoDanhGia(giaTriSao);
        });
    }

    var bieuMauDanhGia = document.getElementById('bieu-mau-danh-gia-khoa-hoc');
    if (bieuMauDanhGia) {
        bieuMauDanhGia.addEventListener('submit', function(e) {
            e.preventDefault();

            var tenNguoiDanhGia = oNhapTen ? oNhapTen.value.trim() : '';
            var oBinhLuan = document.getElementById('noi-dung-binh-luan');
            var noiDungBinhLuan = oBinhLuan ? oBinhLuan.value.trim() : '';

            if (tenNguoiDanhGia === '') {
                hienThiThongBao('Vui lòng nhập họ tên của bạn trước khi gửi đánh giá!', 'warning');
                if (oNhapTen) {
                    oNhapTen.focus();
                }
                return;
            }

            if (noiDungBinhLuan === '') {
                hienThiThongBao('Vui lòng nhập nội dung nhận xét cho khóa học!', 'warning');
                if (oBinhLuan) {
                    oBinhLuan.focus();
                }
                return;
            }

            if (noiDungBinhLuan.length < 10) {
                hienThiThongBao('Nội dung đánh giá cần tối thiểu 10 ký tự để đảm bảo chi tiết và hữu ích!', 'warning');
                if (oBinhLuan) {
                    oBinhLuan.focus();
                }
                return;
            }

            var emailNguoiDanhGia = (nguoiDungHienTai && nguoiDungHienTai.email) ? nguoiDungHienTai.email : '';
            var ketQua = themDanhGiaKhoaHoc(maKhoaHoc, soSaoDangChon, noiDungBinhLuan, tenNguoiDanhGia, emailNguoiDanhGia);

            if (ketQua.success) {
                hienThiThongBao(ketQua.message, 'success');
                if (oBinhLuan) {
                    oBinhLuan.value = '';
                }
                var khoaHocCapNhat = timKhoaHocTheoMa(maKhoaHoc);
                if (khoaHocCapNhat) {
                    capNhatSoLieuChiTiet(khoaHocCapNhat);
                }
                hienThiDanhSachBinhLuan(maKhoaHoc);
                capNhatTrangThaiQuyenDanhGia(maKhoaHoc);
            } else {
                hienThiThongBao(ketQua.message, 'danger');
            }
        });
    }
}

function chonSoSaoDanhGia(soSao) {
    soSaoDangChon = Number(soSao);
    var nhanSoSao = {
        1: '1 sao - Cần cải thiện',
        2: '2 sao - Tạm được',
        3: '3 sao - Khá tốt',
        4: '4 sao - Rất tốt',
        5: '5 sao - Tuyệt vời'
    };

    var cacNutSao = document.querySelectorAll('.nut-chon-sao-danh-gia');
    for (var i = 0; i < cacNutSao.length; i++) {
        var soSaoCuaNut = Number(cacNutSao[i].getAttribute('data-so-sao'));
        var bieuTuong = cacNutSao[i].querySelector('i');
        if (bieuTuong) {
            if (soSaoCuaNut <= soSaoDangChon) {
                bieuTuong.className = 'bi bi-star-fill text-warning';
            } else {
                bieuTuong.className = 'bi bi-star text-secondary';
            }
        }
    }

    var phanTuNhan = document.getElementById('nhan-so-sao-da-chon');
    if (phanTuNhan) {
        phanTuNhan.textContent = nhanSoSao[soSaoDangChon] || '5 sao';
    }
}

// Kiểm tra tab hiện tại có đang chạy đúng phiên Quản trị viên hay không (chặn lộ ô trả lời Admin trên tab học viên)
function laPhienQuanTriHopLeTaiTab() {
    var dangNhapHocVien = (typeof layNguoiDungHienTai === 'function' && layNguoiDungHienTai() !== null);
    if (dangNhapHocVien) {
        return false;
    }
    return (typeof kiemTraLaQuanTriVien === 'function' && kiemTraLaQuanTriVien());
}

function hienThiDanhSachBinhLuan(maKhoaHoc) {
    var khungDanhSach = document.getElementById('danh-sach-binh-luan-khoa-hoc');
    if (!khungDanhSach) {
        return;
    }

    var danhSachDanhGia = layDanhGiaCuaKhoaHoc(maKhoaHoc);
    hienThiPhanBoSao(danhSachDanhGia);
    if (danhSachDanhGia.length === 0) {
        var maHTMLRong = '';
        maHTMLRong += '<div class="alert alert-light border text-center text-muted mb-0">';
        maHTMLRong += '  Chưa có đánh giá nào cho khóa học này. Hãy là người đầu tiên đánh giá!';
        maHTMLRong += '</div>';
        khungDanhSach.innerHTML = maHTMLRong;
        return;
    }

    var maHTML = '';
    for (var i = 0; i < danhSachDanhGia.length; i++) {
        var danhGia = danhSachDanhGia[i];
        var maHTMLSao = '';
        for (var s = 1; s <= 5; s++) {
            if (s <= Number(danhGia.stars)) {
                maHTMLSao += '<i class="bi bi-star-fill text-warning me-1"></i>';
            } else {
                maHTMLSao += '<i class="bi bi-star text-secondary me-1"></i>';
            }
        }

        maHTML += '<article class="border rounded p-3 mb-3 bg-light">';
        maHTML += '  <div class="d-flex justify-content-between align-items-center mb-1">';
        maHTML += '    <div class="fw-bold text-dark"><i class="bi bi-person-circle text-primary me-2"></i>' + maHoaHTML(danhGia.userName) + '</div>';
        maHTML += '    <small class="text-muted">' + maHoaHTML(danhGia.createdAt) + '</small>';
        maHTML += '  </div>';
        maHTML += '  <div class="mb-2">' + maHTMLSao + '<strong class="ms-1 small text-dark">(' + Number(danhGia.stars || 0) + '/5 sao)</strong></div>';
        maHTML += '  <div class="text-secondary">' + maHoaHTML(danhGia.comment) + '</div>';
        if (danhGia.adminReply) {
            maHTML += '  <div class="mt-2 p-2 bg-white border-start border-3 border-primary rounded small">';
            maHTML += '    <strong class="text-primary"><i class="bi bi-reply-fill me-1"></i>Phản hồi từ Quản trị viên:</strong> ' + maHoaHTML(danhGia.adminReply);
            if (danhGia.repliedAt) {
                maHTML += ' <small class="text-muted">(' + maHoaHTML(danhGia.repliedAt) + ')</small>';
            }
            maHTML += '  </div>';
        }
        if (laPhienQuanTriHopLeTaiTab()) {
            var giaTriSan = danhGia.adminReply ? maHoaHTML(danhGia.adminReply) : '';
            var chuNut = danhGia.adminReply ? 'Cập nhật' : 'Trả lời';
            maHTML += '  <form class="mt-2 d-flex gap-2 form-tra-loi-truc-tiep-admin" data-ma-danh-gia="' + maHoaHTML(danhGia.id) + '" data-ma-khoa-hoc="' + maHoaHTML(maKhoaHoc) + '">';
            maHTML += '    <input type="text" class="form-control form-control-sm" placeholder="Nhập phản hồi của Quản trị viên..." aria-label="Nhập phản hồi của Quản trị viên" value="' + giaTriSan + '" required>';
            maHTML += '    <button type="submit" class="btn btn-primary btn-sm text-nowrap"><i class="bi bi-send me-1"></i>' + chuNut + '</button>';
            maHTML += '  </form>';
        }
        maHTML += '</article>';
    }

    khungDanhSach.innerHTML = maHTML;

    if (khungDanhSach.getAttribute('data-da-gan-tra-loi') !== '1') {
        khungDanhSach.setAttribute('data-da-gan-tra-loi', '1');
        khungDanhSach.addEventListener('submit', function (suKien) {
            var bieuMau = suKien.target;
            if (!bieuMau || !bieuMau.classList || !bieuMau.classList.contains('form-tra-loi-truc-tiep-admin')) {
                return;
            }
            suKien.preventDefault();
            if (!laPhienQuanTriHopLeTaiTab()) {
                return;
            }
            var oNhap = bieuMau.querySelector('input');
            var noiDungTraLoi = oNhap ? oNhap.value.trim() : '';
            if (!noiDungTraLoi) {
                return;
            }
            var maDanhGia = bieuMau.getAttribute('data-ma-danh-gia');
            var maKhoaHocHienTai = bieuMau.getAttribute('data-ma-khoa-hoc');
            var danhSach = typeof layTatCaDanhGia === 'function' ? layTatCaDanhGia() : [];
            var daCapNhat = false;
            var thoiGianHienTai = new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN');
            for (var j = 0; j < danhSach.length; j++) {
                if (danhSach[j].id === maDanhGia) {
                    danhSach[j].adminReply = noiDungTraLoi;
                    danhSach[j].repliedAt = thoiGianHienTai;
                    daCapNhat = true;
                    break;
                }
            }
            if (daCapNhat && typeof luuTatCaDanhGia === 'function') {
                luuTatCaDanhGia(danhSach);
                hienThiDanhSachBinhLuan(maKhoaHocHienTai);
                if (typeof hienThiThongBao === 'function') {
                    hienThiThongBao('Đã lưu phản hồi của Quản trị viên!', 'success');
                }
            }
        });
    }
}

function hienThiTrangThaiLoi(thongBaoLoi) {
    var khungChua = document.getElementById('khung-chi-tiet-khoa-hoc');
    if (khungChua) {
        khungChua.classList.remove('dang-tai-chi-tiet');
        var maHTML = '';
        maHTML += '<div class="container py-5">';
        maHTML += '  <div class="alert alert-danger text-center p-4 shadow-sm">';
        maHTML += '    <h4 class="fw-bold mb-2"><i class="bi bi-exclamation-triangle-fill me-2"></i>Lỗi truy xuất dữ liệu</h4>';
        maHTML += '    <p class="mb-3">' + maHoaHTML(thongBaoLoi) + '</p>';
        maHTML += '    <a href="courses.html" class="btn btn-primary fw-semibold">Quay lại danh sách khóa học</a>';
        maHTML += '  </div>';
        maHTML += '</div>';
        khungChua.innerHTML = maHTML;
    }
}

/*
  Cập nhật quyền gửi đánh giá khóa học:
  - Chỉ học viên đã mua mới thấy form đánh giá; khóa readonly ô Họ và tên theo tài khoản đăng nhập.
  - Khi học viên đã đánh giá 1 lần rồi thì ẩn form nhập để tránh gửi trùng.
*/
function capNhatTrangThaiQuyenDanhGia(maKhoaHoc) {
    var form = document.getElementById('bieu-mau-danh-gia-khoa-hoc');
    var note = document.getElementById('nhac-quyen-danh-gia');
    if (!form || typeof kiemTraQuyenGuiDanhGia !== 'function') return;
    var owned = kiemTraDaMuaKhoaHoc(maKhoaHoc);
    var result = kiemTraQuyenGuiDanhGia(maKhoaHoc);
    var daDanhGiaRoi = owned && !result.duocPhep;
    form.hidden = !owned || daDanhGiaRoi;
    if (note) {
        note.hidden = owned && !daDanhGiaRoi;
        note.textContent = result.lyDo;
    }
    var user = layNguoiDungHienTai();
    var nameInput = document.getElementById('ten-nguoi-danh-gia');
    if (nameInput) {
        if (owned && user) {
            nameInput.value = user.fullName || user.email || '';
            nameInput.readOnly = true;
        } else {
            nameInput.readOnly = false;
        }
        nameInput.disabled = !result.duocPhep;
    }
    var stars = form.querySelectorAll('.nut-chon-sao-danh-gia');
    var comment = document.getElementById('noi-dung-binh-luan');
    var submit = form.querySelector('button[type="submit"]');
    for (var i = 0; i < stars.length; i++) stars[i].disabled = !result.duocPhep;
    if (comment) comment.disabled = !result.duocPhep;
    if (submit) submit.disabled = !result.duocPhep;
    form.classList.remove('opacity-75');
    var thongBaoCu = document.getElementById('thong-bao-khoa-danh-gia-form');
    if (thongBaoCu && thongBaoCu.parentNode) {
        thongBaoCu.parentNode.removeChild(thongBaoCu);
    }
}

function hienThiKhoaHocLienQuan(khoaHocHienTai) {
    var khungLienQuan = document.getElementById('danh-sach-khoa-hoc-lien-quan');
    if (!khungLienQuan) {
        return;
    }

    var tatCa = layTatCaKhoaHoc();
    var lienQuan = [];
    for (var i = 0; i < tatCa.length; i++) {
        if (tatCa[i].category === khoaHocHienTai.category && tatCa[i].id !== khoaHocHienTai.id && kiemTraKhoaHocDangMo(tatCa[i])) {
            lienQuan.push(tatCa[i]);
            if (lienQuan.length >= 4) {
                break;
            }
        }
    }

    if (lienQuan.length === 0) {
        khungLienQuan.innerHTML = '<p class="text-muted">Chưa có khóa học liên quan cùng chuyên ngành.</p>';
        return;
    }

    var maHTML = '';
    var danhSachYeuThich = layDanhSachMaYeuThich();
    for (var j = 0; j < lienQuan.length; j++) {
        maHTML += taoHTMLTheKhoaHoc(lienQuan[j], 'course-detail.html', danhSachYeuThich);
    }
    khungLienQuan.innerHTML = maHTML;

    if (khungLienQuan.getAttribute('data-da-gan') !== '1') {
        khungLienQuan.setAttribute('data-da-gan', '1');
        khungLienQuan.addEventListener('click', function(e) {
            var nutFav = e.target.closest('.nut-yeu-thich-khoa-hoc, .nut-yeu-thich-chi-tiet');
            if (nutFav) {
                xuLyNutYeuThichChung(nutFav.getAttribute('data-ma-khoa-hoc'), nutFav);
                return;
            }
            var nutGio = e.target.closest('.nut-them-gio-khoa-hoc, .nut-them-gio-chi-tiet');
            if (nutGio) {
                var ma = nutGio.getAttribute('data-ma-khoa-hoc');
                tangLuotClickKhoaHoc(ma);
                var kq = themVaoGio(ma, 1);
                hienThiThongBao(kq.message, kq.success ? 'success' : 'warning');
                return;
            }
            var link = e.target.closest('.lien-ket-dem-click-khoa-hoc, .lien-ket-dem-click-chi-tiet');
            if (link) {
                tangLuotClickKhoaHoc(link.getAttribute('data-ma-khoa-hoc'));
            }
        });
    }
}

function hienThiLoTrinhKhoaHoc(khoaHoc, giaiDoanMoChiDinh) {
    var root = document.getElementById('lo-trinh-hoc-chi-tiet');
    if (!root) return;

    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var tongBai = thongTin.totalLessons;
    var tienDoCT = daSoHuu ? layTapBaiHoanThanhChiTiet(khoaHoc, tongBai) : { map: {}, count: 0, percent: 0, lastLessonIndex: -1 };
    var phanTram = tienDoCT.percent;
    var soBaiHoanThanh = tienDoCT.count;
    var baiChuaXongDau = daSoHuu ? timBaiChuaHoanThanhDauTien(tongBai, tienDoCT.map) : 0;

    var giaiDoanMo = 0;
    if (typeof giaiDoanMoChiDinh === 'number' && giaiDoanMoChiDinh >= -1 && giaiDoanMoChiDinh < thongTin.stages.length) {
        giaiDoanMo = giaiDoanMoChiDinh;
    } else if (chiSoBaiDangMo >= 0 && chiSoBaiDangMo < tongBai) {
        giaiDoanMo = timGiaiDoanChuaBaiHoc(thongTin, chiSoBaiDangMo);
    } else if (daSoHuu && baiChuaXongDau >= 0) {
        giaiDoanMo = timGiaiDoanChuaBaiHoc(thongTin, baiChuaXongDau);
    } else if (daSoHuu && baiChuaXongDau < 0) {
        giaiDoanMo = -1; // Đã hoàn thành 100% tất cả các giai đoạn -> thu gọn sạch như Hình 3
    }

    var html = '';
    var viTriBai = 0;

    for (var giaiDoan = 0; giaiDoan < thongTin.stages.length; giaiDoan++) {
        var maGiaiDoan = 'chuong-khoa-hoc-' + giaiDoan;
        var tieuDe = thongTin.stages[giaiDoan].title;
        var soBai = thongTin.stages[giaiDoan].count;
        var giaiDoanDaXong = daSoHuu && kiemTraGiaiDoanDaHoanThanh(thongTin, giaiDoan, tienDoCT.map);
        var dangMo = giaiDoan === giaiDoanMo;
        var nhanXongGiaiDoan = giaiDoanDaXong ? '<span class="lo-trinh-stage-done"><i class="bi bi-check-circle-fill me-1"></i>Đã xong</span>' : '';

        html += '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ' + (dangMo ? '' : 'collapsed') + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + maGiaiDoan + '" aria-expanded="' + (dangMo ? 'true' : 'false') + '" aria-controls="' + maGiaiDoan + '"><span class="lo-trinh-tieu-de">' + maHoaHTML(tieuDe) + nhanXongGiaiDoan + '</span><span class="lo-trinh-so-bai">' + soBai + ' bài</span></button></h3><div id="' + maGiaiDoan + '" class="accordion-collapse collapse ' + (dangMo ? 'show' : '') + '" data-bs-parent="#lo-trinh-hoc-chi-tiet"><div class="accordion-body p-0"><ul class="list-group list-group-flush">';

        for (var bai = 0; bai < soBai; bai++) {
            var chiSoBai = viTriBai + bai;
            var mucBai = thongTin.lessons[chiSoBai];
            var laBaiHocThu = mucBai ? mucBai.isPreview : (chiSoBai === 0);
            var tenBai = mucBai ? mucBai.title : ('Bài ' + (chiSoBai + 1));
            var daHoanThanh = daSoHuu && Boolean(tienDoCT.map[chiSoBai]);
            var dangHoc = daSoHuu && chiSoBai === chiSoBaiDangMo;
            var bieuTuong = daHoanThanh ? 'bi-check-circle-fill text-success' : (dangHoc ? 'bi-play-circle-fill text-primary' : (laBaiHocThu ? 'bi-unlock text-success' : (daSoHuu ? 'bi-play-circle text-primary' : 'bi-lock-fill text-secondary')));
            var lopDong = dangHoc ? ' bg-primary-subtle' : '';

            html += '<li class="list-group-item curriculum-lesson' + lopDong + '"><div><i class="bi ' + bieuTuong + ' me-2"></i><span class="' + (dangHoc ? 'fw-semibold text-primary' : '') + '">' + maHoaHTML(tenBai) + '</span></div>';
            if (daSoHuu) {
                var nhanMoBai = dangHoc ? 'Đang học' : (daHoanThanh ? 'Xem lại' : 'Bắt đầu học');
                var lopNutMo = dangHoc ? 'btn-primary' : (daHoanThanh ? 'btn-outline-secondary' : 'btn-outline-primary');
                html += '<div class="d-flex align-items-center gap-2 flex-shrink-0">';
                html += '<button type="button" class="btn btn-sm ' + lopNutMo + ' course-lesson-action" data-chi-so-bai="' + chiSoBai + '">' + nhanMoBai + '</button>';
                if (daHoanThanh) {
                    html += '<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"><i class="bi bi-check-lg me-1"></i>Đã xong</span>';
                } else {
                    html += '<button type="button" class="btn btn-sm btn-outline-success course-lesson-complete" data-chi-so-bai="' + chiSoBai + '" title="Đánh dấu đã học xong bài này"><i class="bi bi-check2 me-1"></i>Hoàn thành</button>';
                }
                html += '</div>';
            } else if (laBaiHocThu) {
                html += '<button type="button" class="btn btn-sm btn-outline-success course-lesson-preview" data-chi-so-bai="' + chiSoBai + '">Xem học thử</button>';
            } else {
                html += '<small class="text-secondary">Khóa học viên</small>';
            }
            html += '</li>';
        }

        viTriBai += soBai;
        html += '</ul></div></div></div>';
    }

    root.innerHTML = html;
    var trangThai = document.getElementById('nhan-trang-thai-lo-trinh');
    if (trangThai) {
        trangThai.textContent = daSoHuu ? (soBaiHoanThanh + '/' + tongBai + ' bài (' + phanTram + '%)') : 'Bài đầu tiên miễn phí';
    }

    var cacNutHocThu = root.querySelectorAll('.course-lesson-preview');
    for (var p = 0; p < cacNutHocThu.length; p++) {
        cacNutHocThu[p].addEventListener('click', function() {
            var chiSo = Number(this.getAttribute('data-chi-so-bai') || 0);
            phatVideoBaiHocChiTiet(khoaHoc, chiSo);
        });
    }

    var cacNutBaiHoc = root.querySelectorAll('.course-lesson-action');
    for (var i = 0; i < cacNutBaiHoc.length; i++) {
        cacNutBaiHoc[i].addEventListener('click', function() {
            if (!kiemTraDaMuaKhoaHoc(khoaHoc.id)) {
                hienThiThongBao('Cần sở hữu khóa học để truy cập bài học này.', 'warning');
                return;
            }
            var chiSoBai = Number(this.getAttribute('data-chi-so-bai') || 0);
            phatVideoBaiHocChiTiet(khoaHoc, chiSoBai);
        });
    }

    var cacNutHoanThanh = root.querySelectorAll('.course-lesson-complete');
    for (var k = 0; k < cacNutHoanThanh.length; k++) {
        cacNutHoanThanh[k].addEventListener('click', function() {
            var chiSoBai = Number(this.getAttribute('data-chi-so-bai') || 0);
            danhDauHoanThanhBaiHoc(khoaHoc, chiSoBai);
        });
    }
}

function hienThiPhanBoSao(danhSachDanhGia) {
    var khungPhanBo = document.getElementById('thong-ke-phan-bo-sao');
    if (!khungPhanBo) {
        return;
    }
    var tong = danhSachDanhGia.length;
    var demSao = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    var i;
    for (i = 0; i < tong; i++) {
        var muc = Math.round(Number(danhSachDanhGia[i].stars || 0));
        if (muc >= 1 && muc <= 5) {
            demSao[muc] += 1;
        }
    }

    var maHTML = '<div class="fw-semibold small text-secondary mb-2">Phân bố đánh giá theo mức sao:</div>';
    for (var sao = 5; sao >= 1; sao--) {
        var soLuot = demSao[sao];
        var phanTram = tong > 0 ? Math.round((soLuot / tong) * 100) : 0;
        maHTML += '<div class="d-flex align-items-center gap-2 mb-1 small">';
        maHTML += '  <div class="text-nowrap fw-semibold text-dark">' + sao + ' ★</div>';
        maHTML += '  <progress class="w-100" max="100" value="' + phanTram + '"></progress>';
        maHTML += '  <div class="text-nowrap text-muted">' + phanTram + '% (' + soLuot + ')</div>';
        maHTML += '</div>';
    }
    khungPhanBo.innerHTML = maHTML;
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (khoaThayDoi === 'danhGia' || khoaThayDoi === 'khoaHoc' || khoaThayDoi === 'donHang' || khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap' || String(khoaThayDoi).indexOf('tienDo') === 0 || String(khoaThayDoi).indexOf('gioHang') === 0 || String(khoaThayDoi).indexOf('yeuThich') === 0) {
        var maKhoaHoc = layGiaTriThamSoUrl('id');
        if (maKhoaHoc) {
            var kh = timKhoaHocTheoMa(maKhoaHoc);
            if (kh) {
                capNhatSoLieuChiTiet(kh);
                capNhatTrangThaiMuaChiTiet(kh);
                hienThiLoTrinhKhoaHoc(kh);
                var nutFav = document.getElementById('nut-yeu-thich-chi-tiet');
                if (nutFav) capNhatNutYeuThichChiTiet(nutFav, kh.id);
            }
            hienThiDanhSachBinhLuan(maKhoaHoc);
            capNhatTrangThaiQuyenDanhGia(maKhoaHoc);
        }
    }
}
