/*
  TỆP: src/js/my-courses.js
  VAI TRÒ: Điều khiển Trang Khóa học của tôi (my-courses.html).
  CHỨC NĂNG CHÍNH:
    - Hiển thị khóa học đã kích hoạt sắp xếp mới nhất lên đầu kèm thanh tiến độ thực tế.
    - Cấp/hiển thị chứng nhận hoàn thành (đúng thời gian hoàn thành, mã duy nhất) và in 1 trang A4 ngang.
    - Hiển thị lịch sử giao dịch và tự động cập nhật giao diện khi đăng nhập/đăng xuất từ tab khác.
*/

var daGanSuKienInChungNhan = false;
var daGanSuKienKetThucInChungNhan = false;

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    hienThiKhoaHocVaDonHangCuaToi();
    ganSuKienMoVideoBaiGiang();
});

/* === 1. SU KIEN KHOA HOC & CHUNG NHAN === */

function ganSuKienMoVideoBaiGiang() {
    var khungLuoi = document.getElementById('luoi-khoa-hoc-da-mua');
    if (khungLuoi) {
        khungLuoi.addEventListener('click', function(e) {
            var nutXemVideo = e.target.closest('.nut-xem-video-bai-giang');
            if (nutXemVideo) {
                var maKhoaHoc = nutXemVideo.getAttribute('data-ma-khoa-hoc');
                if (maKhoaHoc) {
                    moHopThoaiVideoBaiGiang(maKhoaHoc);
                }
                return;
            }
            var nutHoanThanh = e.target.closest('.nut-hoan-thanh-khoa-hoc');
            if (nutHoanThanh) {
                var maHoanThanh = nutHoanThanh.getAttribute('data-ma-khoa-hoc');
                if (maHoanThanh) {
                    var khTim = typeof timKhoaHocTheoMa === 'function' ? timKhoaHocTheoMa(maHoanThanh) : null;
                    var tenKH = khTim && khTim.title ? khTim.title : maHoanThanh;
                    var thucHienHoanThanhNhanh = function() {
                        var ketQuaTienDo = capNhatTienDoHocTap(maHoanThanh, 100);
                        if (ketQuaTienDo && ketQuaTienDo.success) {
                            hienThiKhoaHocVaDonHangCuaToi();
                            hienThiThongBao('Chúc mừng! Bạn đã đánh dấu hoàn thành 100% khóa học (Chế độ demo).', 'success');
                        } else {
                            hienThiThongBao((ketQuaTienDo && ketQuaTienDo.message) || 'Không thể lưu tiến độ học tập.', 'danger');
                        }
                    };
                    if (typeof xacNhanHanhDongBootstrap === 'function') {
                        xacNhanHanhDongBootstrap(
                            'Xác nhận hoàn thành nhanh (Chế độ demo)',
                            'Bạn muốn đánh dấu hoàn thành nhanh 100% khóa học "' + tenKH + '" để kiểm thử cấp chứng nhận? Tiến độ hiện tại sẽ được cập nhật lên 100%.',
                            thucHienHoanThanhNhanh
                        );
                    } else if (window.confirm('Chế độ demo: Đánh dấu hoàn thành nhanh 100% khóa học "' + tenKH + '"?')) {
                        thucHienHoanThanhNhanh();
                    }
                }
                return;
            }

            var nutChungNhan = e.target.closest('.nut-xem-chung-nhan');
            if (nutChungNhan) {
                var maChungNhan = nutChungNhan.getAttribute('data-ma-khoa-hoc');
                if (maChungNhan) {
                    moHopThoaiChungNhan(maChungNhan);
                }
            }
        });
    }

    var nutIn = document.getElementById('nut-in-chung-nhan');
    if (nutIn && !daGanSuKienInChungNhan) {
        daGanSuKienInChungNhan = true;
        nutIn.addEventListener('click', function() {
            document.body.classList.add('edu-print-certificate');
            window.print();
        });
    }

    if (!daGanSuKienKetThucInChungNhan) {
        daGanSuKienKetThucInChungNhan = true;
        window.addEventListener('afterprint', function() {
            document.body.classList.remove('edu-print-certificate');
        });
    }

    var hopVideo = document.getElementById('hop-thoai-video-bai-giang');
    if (hopVideo && hopVideo.getAttribute('data-da-gan-dung-video') !== '1') {
        hopVideo.setAttribute('data-da-gan-dung-video', '1');
        hopVideo.addEventListener('hidden.bs.modal', function() {
            var khungVideo = document.getElementById('khung-chua-video-bai-giang');
            if (khungVideo) khungVideo.innerHTML = '';
        });
    }
}

/* === 2. HIEN THI KHOA HOC DA MUA & LICH SU DON HANG === */

// Lấy mốc thời gian mua (ms) để sắp xếp khóa học mới mua lên đầu trang Khóa học của tôi
function layMocThoiGianDonHangMyCourses(donHang) {
    if (!donHang) return 0;
    if (donHang.paidAtISO) {
        var tPaid = Date.parse(donHang.paidAtISO);
        if (!isNaN(tPaid)) return tPaid;
    }
    if (donHang.dateISO) {
        var tIso = Date.parse(donHang.dateISO);
        if (!isNaN(tIso)) return tIso;
    }
    if (donHang.createdAt) {
        var raw = String(donHang.createdAt).trim();
        var m = raw.match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (m) {
            return new Date(Number(m[6]), Number(m[5]) - 1, Number(m[4]), Number(m[1]), Number(m[2]), Number(m[3] || 0)).getTime();
        }
        var m2 = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (m2) {
            return new Date(Number(m2[3]), Number(m2[2]) - 1, Number(m2[1])).getTime();
        }
        var tFallback = Date.parse(raw);
        if (!isNaN(tFallback)) return tFallback;
    }
    return 0;
}

function layDanhSachKhoaHocDaMuaTuDon(donHangCuaToi) {
    var danhSachSapXep = (Array.isArray(donHangCuaToi) ? donHangCuaToi.slice() : []).sort(function(a, b) {
        return layMocThoiGianDonHangMyCourses(b) - layMocThoiGianDonHangMyCourses(a);
    });
    var ketQua = [];
    for (var m = 0; m < danhSachSapXep.length; m++) {
        var donHang = danhSachSapXep[m];
        if (!kiemTraTrangThaiDonHopLe(donHang)) continue;
        var danhSachMon = donHang.items || [];
        for (var n = 0; n < danhSachMon.length; n++) {
            var mon = danhSachMon[n];
            if (!mon || !mon.id) continue;
            var maMonChuan = String(mon.id);
            var daCo = false;
            for (var p = 0; p < ketQua.length; p++) {
                if (String(ketQua[p].id) === maMonChuan) { daCo = true; break; }
            }
            if (!daCo) {
                var kh = timKhoaHocTheoMa(mon.id);
                ketQua.push({
                    id: mon.id,
                    title: mon.title,
                    instructor: mon.instructor || (kh ? kh.instructor : 'Giảng viên EduCourses'),
                    image: mon.image || (kh ? kh.image : ''),
                    orderId: donHang.orderId,
                    itemStatus: chuanHoaTrangThaiDonHang(mon.itemStatus || 'Đã kích hoạt')
                });
            }
        }
    }
    return ketQua;
}

function taoTheKhoaHocDaMua(khoaHoc) {
    var anhAnToan = maHoaHTML(kiemTraDuongDanAnToan(khoaHoc.image, ''));
    var maAnToan = maHoaHTML(khoaHoc.id);
    var maUrl = encodeURIComponent(khoaHoc.id || '');
    var tienDo = Math.max(0, Math.min(100, Number(layTienDoHocTap(khoaHoc.id) || 0)));
    var mauThanh = tienDo >= 100 ? 'bg-success' : 'bg-primary';
    var nhanTienDo = tienDo >= 100 ? 'Hoàn thành 100%' : (tienDo > 0 ? ('Đang học ' + tienDo + '%') : 'Chưa bắt đầu (0%)');
    var nhanNutVaoHoc = tienDo >= 100 ? 'Xem lại khóa học' : (tienDo > 0 ? 'Tiếp tục học' : 'Vào học ngay');
    var nutTienDo = tienDo < 100
        ? '<button type="button" class="btn btn-outline-success btn-sm fw-semibold nut-hoan-thanh-khoa-hoc" data-ma-khoa-hoc="' + maAnToan + '" title="Chế độ demo: hoàn thành nhanh 100% để kiểm thử chứng nhận"><i class="bi bi-check2-circle me-1"></i> Hoàn thành nhanh (Demo)</button>'
        : '<button type="button" class="btn btn-warning btn-sm fw-semibold text-dark nut-xem-chung-nhan" data-ma-khoa-hoc="' + maAnToan + '"><i class="bi bi-award-fill me-1"></i> Xem chứng nhận</button>';

    return '<article class="card border-0 shadow-sm the-khoa-hoc">' +
        '  <img src="' + anhAnToan + '" class="card-img-top" alt="' + maHoaHTML(khoaHoc.title) + '">' +
        '  <div class="than-the-khoa-hoc">' +
        '    <div class="thong-tin-phu-khoa-hoc">' +
        '      <small class="badge bg-success-subtle text-success fw-semibold"><i class="bi bi-check-circle-fill me-1"></i>' + maHoaHTML(khoaHoc.itemStatus) + '</small>' +
        '      <small class="text-muted">Mã ĐH: ' + maHoaHTML(khoaHoc.orderId) + '</small>' +
        '    </div>' +
        '    <h5 class="card-title fw-bold fs-6 mb-1">' + maHoaHTML(khoaHoc.title) + '</h5>' +
        '    <p class="text-muted small mb-2">Giảng viên: ' + maHoaHTML(khoaHoc.instructor) + '</p>' +
        '    <div class="small fw-semibold text-secondary mb-1">Tiến độ: ' + nhanTienDo + '</div>' +
        '    <div class="progress thanh-tien-trinh-mong bg-light border mb-3"><div class="progress-bar ' + mauThanh + '" role="progressbar" style="width: ' + tienDo + '%" aria-valuenow="' + tienDo + '" aria-valuemin="0" aria-valuemax="100"></div></div>' +
        '    <div class="chan-the-khoa-hoc"><div class="nhom-nut-khoa-hoc">' +
        '      <a href="course-detail.html?id=' + maUrl + '&autoplay=1" class="btn btn-primary btn-sm fw-semibold"><i class="bi bi-play-circle-fill me-1"></i> ' + nhanNutVaoHoc + '</a>' +
        '      ' + nutTienDo +
        '      <a href="course-detail.html?id=' + maUrl + '" class="btn btn-outline-secondary btn-sm">Xem chi tiết & Đánh giá sao</a>' +
        '    </div></div>' +
        '  </div></article>';
}

function taoHangLichSuDonHang(don) {
    var cacMon = don.items || [];
    var danhSachHTML = '<ul class="mb-0 ps-3 small">';
    for (var s = 0; s < cacMon.length; s++) {
        danhSachHTML += '<li>' + maHoaHTML((cacMon[s].title || '') + ' (x' + (cacMon[s].quantity || 1) + ')') + '</li>';
    }
    danhSachHTML += '</ul>';
    var lopBadge = kiemTraTrangThaiDonHopLe(don) ? 'bg-success' : 'bg-secondary';
    var phuMaTT = don.paymentCode ? ('<div class="text-muted small fw-normal">CK: ' + maHoaHTML(don.paymentCode) + '</div>') : '';

    var phuongThucHienThi = typeof chuanHoaPhuongThucThanhToan === 'function'
        ? chuanHoaPhuongThucThanhToan(don.paymentMethod)
        : String(don.paymentMethod || 'Quét mã QR');
    var trangThaiHienThi = typeof chuanHoaTrangThaiDonHang === 'function'
        ? chuanHoaTrangThaiDonHang(don.status)
        : String(don.status || 'Không xác định');
    var trangThaiRutGon = trangThaiHienThi;
    var maTrangThai = don.orderStatus ? String(don.orderStatus).toLowerCase() : '';
    if (kiemTraTrangThaiDonHopLe(don) || trangThaiHienThi.indexOf('Đã kích hoạt') > -1) {
        trangThaiRutGon = 'Đã kích hoạt';
    } else if (maTrangThai === 'pending' || trangThaiHienThi.indexOf('Chờ xác nhận') > -1) {
        trangThaiRutGon = 'Chờ xác nhận';
        lopBadge = 'bg-warning text-dark';
    } else if (maTrangThai === 'cancelled' || trangThaiHienThi.indexOf('hủy') > -1 || trangThaiHienThi.indexOf('đóng') > -1 || trangThaiHienThi.indexOf('thay thế') > -1) {
        trangThaiRutGon = 'Đã hủy';
        lopBadge = 'bg-secondary';
    }

    return '<tr>' +
        '  <td class="fw-bold text-primary">' + maHoaHTML(don.orderId) + phuMaTT + '</td>' +
        '  <td class="text-secondary small">' + maHoaHTML(don.createdAt) + '</td>' +
        '  <td><div class="fw-semibold">' + danhSachHTML + '</div></td>' +
        '  <td><div class="badge bg-info-subtle text-dark border text-wrap">' + maHoaHTML(phuongThucHienThi) + '</div></td>' +
        '  <td class="fw-bold text-danger">' + maHoaHTML(dinhDangTienVND(don.totalAmount)) + '</td>' +
        '  <td><div class="badge text-wrap ' + lopBadge + '" title="' + maHoaHTML(trangThaiHienThi) + '">' + maHoaHTML(trangThaiRutGon) + '</div></td>' +
        '</tr>';
}

function hienThiKhoaHocVaDonHangCuaToi() {
    var khungLuoi = document.getElementById('luoi-khoa-hoc-da-mua');
    var thanBangLichSu = document.getElementById('bang-lich-su-don-hang');
    if (!khungLuoi || !thanBangLichSu) return;

    var nguoiDungHienTai = layNguoiDungHienTai();
    if (!nguoiDungHienTai || !nguoiDungHienTai.email) {
        khungLuoi.className = '';
        khungLuoi.innerHTML = '<article class="card border-0 shadow-sm text-center py-5"><div class="mb-3"><i class="bi bi-lock text-primary bieu-tuong-trang-thai-trong"></i></div><h5 class="fw-bold text-secondary">Bạn chưa đăng nhập tài khoản</h5><p class="text-muted mb-3">Vui lòng đăng nhập để xem các khóa học đã kích hoạt và lịch sử đơn hàng của riêng bạn.</p><div><a href="login.html" class="btn btn-primary px-4 fw-semibold">Đăng nhập ngay</a></div></article>';
        thanBangLichSu.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Vui lòng đăng nhập để xem lịch sử giao dịch.</td></tr>';
        return;
    }

    var danhSachDonHang = layTatCaDonHang();
    var emailDangNhap = String(nguoiDungHienTai.email).trim().toLowerCase();
    var donHangCuaToi = [];
    for (var i = 0; i < danhSachDonHang.length; i++) {
        var emailDon = danhSachDonHang[i].customerEmail ? String(danhSachDonHang[i].customerEmail).trim().toLowerCase() : '';
        if (emailDon === emailDangNhap) donHangCuaToi.push(danhSachDonHang[i]);
    }

    var danhSachKhoaHocDaMua = layDanhSachKhoaHocDaMuaTuDon(donHangCuaToi);
    if (danhSachKhoaHocDaMua.length === 0) {
        khungLuoi.className = '';
        khungLuoi.innerHTML = '<article class="card border-0 shadow-sm text-center py-5"><div class="mb-3"><i class="bi bi-journal-x text-muted bieu-tuong-trang-thai-trong"></i></div><h5 class="fw-bold text-secondary">Bạn chưa có khóa học nào được kích hoạt</h5><p class="text-muted mb-3">Hãy chọn khóa học yêu thích và hoàn tất thanh toán mô phỏng để mở khóa bài giảng!</p><div><a href="courses.html" class="btn btn-primary px-4 fw-semibold">Khám phá khóa học</a></div></article>';
    } else {
        khungLuoi.className = 'khung-khoa-hoc-3';
        var maHTMLLuoi = '';
        for (var k = 0; k < danhSachKhoaHocDaMua.length; k++) {
            maHTMLLuoi += taoTheKhoaHocDaMua(danhSachKhoaHocDaMua[k]);
        }
        khungLuoi.innerHTML = maHTMLLuoi;
    }

    if (donHangCuaToi.length === 0) {
        thanBangLichSu.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có giao dịch thanh toán mô phỏng nào.</td></tr>';
    } else {
        var maHTMLBang = '';
        for (var r = 0; r < donHangCuaToi.length; r++) {
            maHTMLBang += taoHangLichSuDonHang(donHangCuaToi[r]);
        }
        thanBangLichSu.innerHTML = maHTMLBang;
    }
}

/* === 3. HOP THOAI VIDEO & CHUNG NHAN === */

function moHopThoaiVideoBaiGiang(maKhoaHoc) {
    if (!kiemTraDaMuaKhoaHoc(maKhoaHoc)) {
        hienThiThongBao('Bạn chưa có quyền truy cập khóa học này (cần đơn hàng hợp lệ).', 'danger');
        return false;
    }
    var khoaHoc = timKhoaHocTheoMa(maKhoaHoc);
    var tieuDe = khoaHoc ? khoaHoc.title : 'Bài giảng khóa học';
    var giangVien = khoaHoc ? khoaHoc.instructor : 'Giảng viên EduCourses';
    var duongDanVideo = (khoaHoc && khoaHoc.videoUrl)
        ? kiemTraDuongDanAnToan(khoaHoc.videoUrl, 'https://www.w3schools.com/html/mov_bbb.mp4')
        : 'https://www.w3schools.com/html/mov_bbb.mp4';

    var oTieuDe = document.getElementById('tieu-de-video-bai-giang');
    var oGiangVien = document.getElementById('giang-vien-video-bai-giang');
    if (oTieuDe) oTieuDe.textContent = tieuDe;
    if (oGiangVien) oGiangVien.textContent = 'Giảng viên hướng dẫn: ' + giangVien;

    var khungChuaVideo = document.getElementById('khung-chua-video-bai-giang');
    var nutMoYouTube = document.getElementById('nut-mo-youtube-bai-giang');
    var ketQuaPhat = typeof taoTrinhPhatVideoHTML === 'function'
        ? taoTrinhPhatVideoHTML(duongDanVideo, tieuDe)
        : null;
    if (khungChuaVideo && ketQuaPhat) {
        khungChuaVideo.innerHTML = ketQuaPhat.htmlTrinhPhat;
    } else {
        var phanTuVideo = document.getElementById('khung-video-bai-giang');
        if (phanTuVideo) {
            phanTuVideo.src = duongDanVideo;
        }
    }
    if (nutMoYouTube) {
        if (ketQuaPhat && ketQuaPhat.linkYouTube) {
            nutMoYouTube.href = ketQuaPhat.linkYouTube;
            nutMoYouTube.classList.remove('d-none');
        } else {
            nutMoYouTube.href = '#';
            nutMoYouTube.classList.add('d-none');
        }
    }

    capNhatTienDoHocTap(maKhoaHoc, 50);
    hienThiKhoaHocVaDonHangCuaToi();

    var phanTuHopThoai = document.getElementById('hop-thoai-video-bai-giang');
    if (phanTuHopThoai) {
        moHopThoai(phanTuHopThoai);
    }
    return true;
}

function moHopThoaiChungNhan(maKhoaHoc) {
    var ketQua = layHoacCapChungNhanKhoaHoc(maKhoaHoc);
    if (!ketQua.hopLe) {
        hienThiThongBao(ketQua.thongBao || 'Không đủ điều kiện xem chứng nhận.', 'warning');
        return false;
    }

    var khoaHoc = timKhoaHocTheoMa(maKhoaHoc);
    var hopThoai = document.getElementById('hop-thoai-chung-nhan');
    if (!khoaHoc) {
        return false;
    }

    var chungNhan = ketQua.chungNhan;
    var oTenHV = document.getElementById('chung-nhan-ten-hoc-vien');
    var oTenKH = document.getElementById('chung-nhan-ten-khoa-hoc');
    var oGV = document.getElementById('chung-nhan-giang-vien');
    var oBatDau = document.getElementById('chung-nhan-ngay-bat-dau');
    var oNgay = document.getElementById('chung-nhan-ngay-cap');
    var oMa = document.getElementById('chung-nhan-ma-so');
    var oThoiLuong = document.getElementById('chung-nhan-thoi-luong');

    var ngayBatDau = chungNhan.startedAt || '';
    if (!ngayBatDau && typeof layTatCaDonHang === 'function') {
        var nguoiDungHT = typeof layNguoiDungHienTai === 'function' ? layNguoiDungHienTai() : null;
        var emailHT = nguoiDungHT && nguoiDungHT.email ? String(nguoiDungHT.email).trim().toLowerCase() : '';
        var dsDon = layTatCaDonHang();
        for (var idxDon = dsDon.length - 1; idxDon >= 0; idxDon--) {
            var donItem = dsDon[idxDon];
            if (!donItem || (emailHT && String(donItem.customerEmail || '').trim().toLowerCase() !== emailHT)) continue;
            if (typeof kiemTraTrangThaiDonHopLe === 'function' && !kiemTraTrangThaiDonHopLe(donItem)) continue;
            var itemsDon = Array.isArray(donItem.items) ? donItem.items : [];
            var coKhoa = false;
            for (var jIt = 0; jIt < itemsDon.length; jIt++) {
                var monIt = itemsDon[jIt];
                if (monIt === maKhoaHoc || (monIt && typeof monIt === 'object' && monIt.id === maKhoaHoc)) {
                    coKhoa = true;
                    break;
                }
            }
            if (coKhoa) {
                ngayBatDau = donItem.createdAt || donItem.dateISO || '';
                break;
            }
        }
    }
    if (!ngayBatDau) ngayBatDau = chungNhan.issuedAt || new Date().toLocaleDateString('vi-VN');

    if (oTenHV) oTenHV.textContent = (chungNhan.userName || 'Học viên EduCourses').toUpperCase();
    if (oTenKH) oTenKH.textContent = khoaHoc.title || '';
    if (oGV) oGV.textContent = khoaHoc.instructor || 'Đội ngũ EduCourses';
    if (oBatDau) oBatDau.textContent = ngayBatDau;
    if (oNgay) oNgay.textContent = chungNhan.completedAt || chungNhan.issuedAt || (new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'));
    if (oMa) oMa.textContent = chungNhan.certCode || ('CERT-EDU-' + (khoaHoc.id || 'EDU'));
    if (oThoiLuong) oThoiLuong.textContent = khoaHoc.duration || '12 giờ học';

    if (hopThoai) {
        moHopThoai(hopThoai);
    }
    return true;
}

// Lắng nghe đồng bộ đa tab (khi đăng xuất, hoàn thành bài hoặc có đơn mới duyệt ở tab khác)
function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (!khoaThayDoi || khoaThayDoi === 'donHang' || khoaThayDoi === 'chungNhan' || khoaThayDoi === KHOA_LUU_TAI_KHOAN || khoaThayDoi === 'khoaHoc' || khoaThayDoi === 'user' || khoaThayDoi === 'phienDangNhap' || String(khoaThayDoi).indexOf('tienDo') === 0) {
        hienThiKhoaHocVaDonHangCuaToi();
    }
}
