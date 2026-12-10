/**
 * FILE: src/js/course-detail.js
 * NHIEM VU: Doc ID khoa hoc tu URL, tang luot xem/click, hien thi chi tiet khoa hoc an toan
 * (chong XSS, kiem tra URL) va xu ly chuc nang Danh gia 1 den 5 sao.
 */

var maKhoaHocDangXem = '';
var soSaoDangChon = 5;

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
        if (btnLearn) btnLearn.innerHTML = '<i class="bi bi-play-circle-fill me-2"></i>' + (pct > 0 ? 'Tiếp tục học' : 'Vào học ngay');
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

function layMaVideoYouTube(url) {
    if (!url || typeof url !== 'string') {
        return '';
    }
    var khop = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return khop ? khop[1] : '';
}

function layThongTinLoTrinhDayDu(khoaHoc) {
    var tongBai = Math.max(4, Number(khoaHoc.lessonsCount || 20));
    var loTrinhCoSan = Array.isArray(khoaHoc.roadmap) ? khoaHoc.roadmap : [];
    var baiHocCoSan = Array.isArray(khoaHoc.lessons) ? khoaHoc.lessons : [];
    if (baiHocCoSan.length > 0) {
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

function phatVideoBaiHocChiTiet(khoaHoc, chiSoBai) {
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var baiHoc = thongTin.lessons[chiSoBai] || thongTin.lessons[0];
    if (!baiHoc) {
        return;
    }

    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    if (!daSoHuu && !baiHoc.isPreview) {
        hienThiThongBao('Vui lòng sở hữu khóa học để xem bài học này.', 'warning');
        return;
    }

    chuyenTabMediaChiTiet(true, khoaHoc, baiHoc);
    var media = document.getElementById('khung-media-khoa-hoc');
    if (media) {
        media.scrollIntoView(true);
    }
}

function ganSuKienMediaKhoaHoc(khoaHoc) {
    var tabAnh = document.getElementById('tab-anh-bia-khoa-hoc');
    var tabVideo = document.getElementById('tab-video-hoc-thu');
    var nutMo = document.getElementById('nut-mo-video-media');
    if (tabAnh) tabAnh.addEventListener('click', function() { chuyenTabMediaChiTiet(false, khoaHoc); });
    if (tabVideo) tabVideo.addEventListener('click', function() { phatVideoBaiHocChiTiet(khoaHoc, 0); });
    if (nutMo) nutMo.addEventListener('click', function() { phatVideoBaiHocChiTiet(khoaHoc, 0); });
}

function chuyenTabMediaChiTiet(moVideo, khoaHoc, baiHoc) {
    var tabAnh = document.getElementById('tab-anh-bia-khoa-hoc');
    var tabVideo = document.getElementById('tab-video-hoc-thu');
    var panelAnh = document.getElementById('panel-anh-bia-khoa-hoc');
    var panelVideo = document.getElementById('panel-video-hoc-thu');
    var khungVideo = document.getElementById('khung-trinh-phat-video');
    var ghiChuVideo = document.getElementById('ghi-chu-video-dang-phat');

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
        var mucBai = baiHoc || layThongTinLoTrinhDayDu(khoaHoc).lessons[0];
        var urlVideo = (mucBai && mucBai.videoUrl) ? mucBai.videoUrl : (khoaHoc.videoUrl || '');
        var maYT = layMaVideoYouTube(urlVideo);
        if (maYT) {
            khungVideo.innerHTML = '<iframe class="w-100 h-100 border-0" src="https://www.youtube.com/embed/' + maHoaHTML(maYT) + '?rel=0" title="' + maHoaHTML((mucBai && mucBai.title) ? mucBai.title : (khoaHoc.title || 'Video bài học')) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
        } else {
            var urlAnToan = kiemTraDuongDanAnToan(urlVideo, '');
            if (urlAnToan) {
                khungVideo.innerHTML = '<video id="video-chi-tiet-khoa-hoc" controls class="w-100 h-100"><source src="' + maHoaHTML(urlAnToan) + '" type="video/mp4">Trình duyệt của bạn không hỗ trợ phát video HTML5.</video>';
            } else {
                khungVideo.innerHTML = '<div class="d-flex align-items-center justify-content-center text-white p-4 text-center">Video bài giảng đang được cập nhật cho khóa học này.</div>';
            }
        }
        if (ghiChuVideo && mucBai) {
            ghiChuVideo.innerHTML = '<i class="bi bi-play-circle-fill text-primary me-1"></i>Đang phát: <strong>' + maHoaHTML(mucBai.title) + '</strong>';
        }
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
    var tong = Math.max(1, Number(khoaHoc.lessonsCount || 20));
    var percent = Number(layTienDoHocTap(khoaHoc.id) || 0);
    var index = Math.min(tong - 1, Math.floor(percent * tong / 100));
    var buttons = document.querySelectorAll('.course-lesson-action');
    var target = buttons[index];
    if (target) target.click();
    var curriculum = document.getElementById('lo-trinh-hoc-chi-tiet');
    if (curriculum) curriculum.scrollIntoView(true);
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
            var giaTriSao = Number(this.getAttribute('data-star'));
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
        var soSaoCuaNut = Number(cacNutSao[i].getAttribute('data-star'));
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
        if (typeof kiemTraLaQuanTriVien === 'function' && kiemTraLaQuanTriVien()) {
            var giaTriSan = danhGia.adminReply ? maHoaHTML(danhGia.adminReply) : '';
            var chuNut = danhGia.adminReply ? 'Cập nhật' : 'Trả lời';
            maHTML += '  <form class="mt-2 d-flex gap-2 form-tra-loi-truc-tiep-admin" data-ma-danh-gia="' + maHoaHTML(danhGia.id) + '" data-ma-khoa-hoc="' + maHoaHTML(maKhoaHoc) + '">';
            maHTML += '    <input type="text" class="form-control form-control-sm" placeholder="Nhập phản hồi của Quản trị viên..." value="' + giaTriSan + '" required>';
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
            if (typeof kiemTraLaQuanTriVien !== 'function' || !kiemTraLaQuanTriVien()) {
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

function capNhatTrangThaiQuyenDanhGia(maKhoaHoc) {
    var form = document.getElementById('bieu-mau-danh-gia-khoa-hoc');
    var note = document.getElementById('nhac-quyen-danh-gia');
    if (!form || typeof kiemTraQuyenGuiDanhGia !== 'function') return;
    var owned = kiemTraDaMuaKhoaHoc(maKhoaHoc);
    var result = kiemTraQuyenGuiDanhGia(maKhoaHoc);
    form.hidden = !owned;
    if (note) { note.hidden = owned; note.textContent = result.lyDo; }
    if (owned) {
        var user = layNguoiDungHienTai();
        var name = document.getElementById('ten-nguoi-danh-gia');
        if (name && user && user.fullName && !name.value) name.value = user.fullName;
    }
    var stars = form.querySelectorAll('.nut-chon-sao-danh-gia');
    var nameInput = document.getElementById('ten-nguoi-danh-gia');
    var comment = document.getElementById('noi-dung-binh-luan');
    var submit = form.querySelector('button[type="submit"]');
    for (var i = 0; i < stars.length; i++) stars[i].disabled = !result.duocPhep;
    if (nameInput) nameInput.disabled = !result.duocPhep;
    if (comment) comment.disabled = !result.duocPhep;
    if (submit) submit.disabled = !result.duocPhep;
    if (owned && !result.duocPhep) form.classList.add('opacity-75'); else form.classList.remove('opacity-75');
    var thongBaoCu = document.getElementById('thong-bao-khoa-danh-gia-form');
    if (thongBaoCu && thongBaoCu.parentNode) {
        thongBaoCu.parentNode.removeChild(thongBaoCu);
    }
    if (owned && !result.duocPhep) {
        var msg = document.createElement('div'); msg.className = 'alert alert-secondary py-2 small mb-3'; msg.textContent = result.lyDo; msg.id = 'thong-bao-khoa-danh-gia-form';
        form.insertBefore(msg, form.firstChild);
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
        if (tatCa[i].category === khoaHocHienTai.category && tatCa[i].id !== khoaHocHienTai.id) {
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

function hienThiLoTrinhKhoaHoc(khoaHoc) {
    var root = document.getElementById('lo-trinh-hoc-chi-tiet');
    if (!root) return;

    var daSoHuu = kiemTraDaMuaKhoaHoc(khoaHoc.id);
    var thongTin = layThongTinLoTrinhDayDu(khoaHoc);
    var tongBai = thongTin.totalLessons;
    var phanTram = daSoHuu ? Number(layTienDoHocTap(khoaHoc.id) || 0) : 0;
    var soBaiHoanThanh = Math.floor(tongBai * phanTram / 100);
    var html = '';
    var viTriBai = 0;

    for (var giaiDoan = 0; giaiDoan < thongTin.stages.length; giaiDoan++) {
        var maGiaiDoan = 'chuong-khoa-hoc-' + giaiDoan;
        var tieuDe = thongTin.stages[giaiDoan].title;
        var soBai = thongTin.stages[giaiDoan].count;
        var moDauTien = giaiDoan === 0;

        html += '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button ' + (moDauTien ? '' : 'collapsed') + '" type="button" data-bs-toggle="collapse" data-bs-target="#' + maGiaiDoan + '" aria-expanded="' + (moDauTien ? 'true' : 'false') + '" aria-controls="' + maGiaiDoan + '"><strong class="me-auto pe-3">' + maHoaHTML(tieuDe) + '</strong><small class="text-secondary text-nowrap">' + soBai + ' bài</small></button></h3><div id="' + maGiaiDoan + '" class="accordion-collapse collapse ' + (moDauTien ? 'show' : '') + '" data-bs-parent="#lo-trinh-hoc-chi-tiet"><div class="accordion-body p-0"><ul class="list-group list-group-flush">';

        for (var bai = 0; bai < soBai; bai++) {
            var chiSoBai = viTriBai + bai;
            var mucBai = thongTin.lessons[chiSoBai];
            var laBaiHocThu = mucBai ? mucBai.isPreview : (chiSoBai === 0);
            var tenBai = mucBai ? mucBai.title : ('Bài ' + (chiSoBai + 1));
            var daHoanThanh = daSoHuu && chiSoBai < soBaiHoanThanh;
            var bieuTuong = daHoanThanh ? 'bi-check-circle-fill text-success' : (laBaiHocThu ? 'bi-unlock text-success' : (daSoHuu ? 'bi-play-circle text-primary' : 'bi-lock-fill text-secondary'));
            var nhanBai = daHoanThanh ? 'Đã hoàn thành' : (laBaiHocThu ? 'Xem học thử' : (daSoHuu ? 'Bắt đầu học' : 'Khóa học viên'));

            html += '<li class="list-group-item curriculum-lesson"><div><i class="bi ' + bieuTuong + ' me-2"></i>' + maHoaHTML(tenBai) + '</div>';
            if (daSoHuu) {
                html += '<button type="button" class="btn btn-sm btn-outline-primary course-lesson-action" data-lesson-index="' + chiSoBai + '">' + nhanBai + '</button>';
            } else if (laBaiHocThu) {
                html += '<button type="button" class="btn btn-sm btn-outline-success course-lesson-preview" data-lesson-index="' + chiSoBai + '">' + nhanBai + '</button>';
            } else {
                html += '<small class="text-secondary">' + nhanBai + '</small>';
            }
            html += '</li>';
        }

        viTriBai += soBai;
        html += '</ul></div></div></div>';
    }

    root.innerHTML = html;
    var trangThai = document.getElementById('nhan-trang-thai-lo-trinh');
    if (trangThai) trangThai.textContent = daSoHuu ? phanTram + '% đã hoàn thành' : 'Bài đầu tiên miễn phí';

    var cacNutHocThu = root.querySelectorAll('.course-lesson-preview');
    for (var p = 0; p < cacNutHocThu.length; p++) {
        cacNutHocThu[p].addEventListener('click', function() {
            var chiSo = Number(this.getAttribute('data-lesson-index') || 0);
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
            var chiSoBai = Number(this.getAttribute('data-lesson-index'));
            phatVideoBaiHocChiTiet(khoaHoc, chiSoBai);
            var tienDoMoi = Math.round((chiSoBai + 1) * 100 / tongBai);
            var ketQua = capNhatTienDoHocTap(khoaHoc.id, tienDoMoi);
            if (ketQua.success) {
                capNhatTienDoChiTiet(khoaHoc);
                hienThiLoTrinhKhoaHoc(khoaHoc);
                hienThiThongBao('Đã cập nhật tiến độ học tập: ' + ketQua.percent + '%.', 'success');
            } else {
                hienThiThongBao(ketQua.message, 'danger');
            }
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
    if (khoaThayDoi === 'EDU_REVIEWS' || khoaThayDoi === 'EDU_COURSES' || khoaThayDoi === 'EDU_PURCHASES' || khoaThayDoi === 'EDU_LEARNING_PROGRESS' || khoaThayDoi === 'EDU_CART_ITEMS') {
        var maKhoaHoc = layGiaTriThamSoUrl('id');
        if (maKhoaHoc) {
            var kh = timKhoaHocTheoMa(maKhoaHoc);
            if (kh) {
                capNhatSoLieuChiTiet(kh);
                capNhatTrangThaiMuaChiTiet(kh);
                hienThiLoTrinhKhoaHoc(kh);
            }
            hienThiDanhSachBinhLuan(maKhoaHoc);
            capNhatTrangThaiQuyenDanhGia(maKhoaHoc);
        }
    }
}
