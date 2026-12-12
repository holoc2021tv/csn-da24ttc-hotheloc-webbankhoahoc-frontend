/**
 * TỆP: src/js/auth.js
 * NHIỆM VỤ: Quản lý thanh điều hướng dùng chung, thanh thông báo chạy ngang, tìm kiếm toàn cục, đăng nhập đa phiên và hộp thoại yêu thích.
 */

/* ==========================================================================
   MUC LUC HAM - TAI KHOAN VA GIAO DIEN CHUNG (src/js/auth.js)
   - capNhatChiSoHeader() : Cap nhat badge gio hang va yeu thich
   - kiemTraQuyenTruyCapQuanTriNgay() : Kiem tra trang thai phien va quyen admin
   - themThanhTimKiemVaNutYeuThichVaoMenu() : Them tien ich tim kiem vao navbar
   - moHopThoaiYeuThichChung() : Mo hop thoai danh sach yeu thich
   - hienThiNoiDungHopThoaiYeuThich() : Render danh sach yeu thich
   - hienThiLichSuChatHoTro() : Render lich su chat ho tro demo
   - hienThiThongBao(noiDungThongBao, loaiThongBao) : Hien thi thong bao trang
   - ganSuKienAnHienMatKhau() : Xu ly nut hien/che mat khau
   - hienThiDanhSachGoogle() : Render tai khoan Google da luu tren thiet bi
   ========================================================================== */

var EMAIL_QUAN_TRI_MAC_DINH = 'admin@gmail.com';
// Dan Google OAuth 2.0 Web Client ID tu Google Cloud Console de mo cua so chon tai khoan Google that:
var GOOGLE_CLIENT_ID = '889890946704-fl5tp8d3fbko61iu00ckskk66u6p0dfd.apps.googleusercontent.com';
var MAT_KHAU_QUAN_TRI_MAC_DINH = '123123123';

function khoiTaoThanhThongBaoChayNgang() {
    if (document.getElementById('thanh-thong-bao-chay-ngang')) {
        return;
    }
    var dauTrang = document.querySelector('header');
    if (!dauTrang) {
        return;
    }

    var dsTinMacDinh = [
        {
            tuKhoa: 'FLASH SALE 24H',
            moTa: 'Ưu đãi lộ trình CNTT đổi mới mỗi ngày',
            nhanNut: 'Săn sale ngay →',
            duongDan: layDuongDanTrang('courses.html?group=promo')
        },
        {
            tuKhoa: 'TRI ÂN HỘI VIÊN VIP',
            moTa: 'Tích lũy chạm mốc 3.000.000đ nhận ngay Voucher giảm 30% gửi về Hộp thư',
            nhanNut: 'Khám phá ngay →',
            duongDan: layDuongDanTrang('courses.html')
        },
        {
            tuKhoa: 'ĐẶC QUYỀN SINH VIÊN',
            moTa: 'Nhập mã TVU2026 hoặc EDU50K khi thanh toán VietQR tự động',
            nhanNut: 'Nhận ưu đãi →',
            duongDan: layDuongDanTrang('courses.html?group=promo')
        },
        {
            tuKhoa: 'HỌC THỰC CHIẾN 24/7',
            moTa: '55 khóa học đa chuyên ngành, kích hoạt tức thì sau đối soát',
            nhanNut: 'Xem lộ trình →',
            duongDan: layDuongDanTrang('courses.html')
        }
    ];
    var dsTin = dsTinMacDinh;
    try {
        var tho = localStorage.getItem('EDU_ANNOUNCEMENTS');
        if (tho) {
            var daParse = JSON.parse(tho);
            if (Array.isArray(daParse) && daParse.length > 0) {
                dsTin = [];
                for (var k = 0; k < daParse.length; k++) {
                    var item = daParse[k];
                    if (item && item.tuKhoa && item.moTa) {
                        dsTin.push({
                            tuKhoa: String(item.tuKhoa),
                            moTa: String(item.moTa),
                            nhanNut: String(item.nhanNut || 'Xem ngay →'),
                            duongDan: layDuongDanTrang(item.duongDan || 'courses.html')
                        });
                    }
                }
                if (dsTin.length === 0) dsTin = dsTinMacDinh;
            }
        }
    } catch (err) {}

    var motVongHTML = '';
    for (var i = 0; i < dsTin.length; i++) {
        var tin = dsTin[i];
        motVongHTML += '<div class="muc-thong-bao-chay">' +
            '<strong>' + maHoaHTML(tin.tuKhoa) + '</strong>' +
            ' · <em>' + maHoaHTML(tin.moTa) + '</em> · ' +
            '<a href="' + maHoaHTML(tin.duongDan) + '">' + maHoaHTML(tin.nhanNut) + '</a>' +
            '</div>' +
            '<div class="ngan-cach-thong-bao" aria-hidden="true">•</div>';
    }

    var thanh = document.createElement('div');
    thanh.id = 'thanh-thong-bao-chay-ngang';
    thanh.className = 'thanh-thong-bao-chay-ngang';
    thanh.setAttribute('role', 'region');
    thanh.setAttribute('aria-label', 'Thông báo ưu đãi EduCourses');
    thanh.innerHTML = '<div class="day-thong-bao-chay-ngang">' + motVongHTML + motVongHTML + '</div>';
    dauTrang.insertBefore(thanh, dauTrang.firstChild);
}

// [capNhatChiSoHeader] Cap nhat dong bo so luong gio hang va yeu thich tren thanh menu
function capNhatChiSoHeader() {
    if (typeof capNhatHuyHieuGioHang === 'function') {
        capNhatHuyHieuGioHang();
    }
    if (typeof capNhatHuyHieuYeuThich === 'function') {
        capNhatHuyHieuYeuThich();
    }
}

kiemTraQuyenTruyCapQuanTriNgay();
window.addEventListener('pageshow', function() { kiemTraQuyenTruyCapQuanTriNgay(); });

document.addEventListener('DOMContentLoaded', function() {
    damBaoTaiKhoanQuanTri();
    var duongDan = String(window.location.pathname || '').toLowerCase();
    var laTrangQuanTri = (duongDan.indexOf('admin.html') > -1 || duongDan.indexOf('admin-login.html') > -1);

    if (!laTrangQuanTri) {
        khoiTaoThanhThongBaoChayNgang();
        themThanhTimKiemVaNutYeuThichVaoMenu();
        capNhatThanhMenu();
        capNhatChiSoHeader();
        khoiTaoKhungChatHoTroDemo();
    }
    kiemTraVaHienThiThongBaoCho();
    ganSuKienAnHienMatKhau();
    ganSuKienDangNhapGoogleChung();
    ganSuKienDongBoNhieuTab();
    ganDuPhongAnhLoiToanTrang();
});

function timTaiKhoanTrongHeThong(email) {
    if (!email) {
        return null;
    }
    var ketQua = docDuLieuJSONCoTrangThai('EDU_USERS', true);
    if (!ketQua.tonTai || !ketQua.hopLe) {
        return null;
    }
    var emailChuan = String(email).toLowerCase();
    for (var i = 0; i < ketQua.duLieu.length; i++) {
        if (ketQua.duLieu[i].email && String(ketQua.duLieu[i].email).toLowerCase() === emailChuan) {
            return ketQua.duLieu[i];
        }
    }
    return null;
}

function kiemTraTaiKhoanBiKhoa(taiKhoan) {
    return Boolean(taiKhoan && taiKhoan.status === 'locked');
}

function kiemTraQuyenTruyCapQuanTriNgay() {
    var duongDanHienTai = String(window.location.pathname || '').toLowerCase();

    var phienHocVien = layNguoiDungHienTai();
    if (phienHocVien && phienHocVien.role === 'admin') {
        xoaNguoiDungHienTai();
        phienHocVien = null;
    }

    if (phienHocVien && phienHocVien.email) {
        var banGhiGoc = timTaiKhoanTrongHeThong(phienHocVien.email);
        if (banGhiGoc && kiemTraTaiKhoanBiKhoa(banGhiGoc)) {
            dangXuatPhienNguoiDungHienTai();
            luuThongBaoChoChuyenTrang('Tài khoản của bạn đã bị tạm khóa bởi Quản trị viên.', 'danger');
            if (duongDanHienTai.indexOf('login.html') === -1 && duongDanHienTai.indexOf('admin') === -1) {
                window.location.replace(layDuongDanTrang('login.html'));
                return;
            }
        }
    }

    if (duongDanHienTai.indexOf('admin.html') > -1 && duongDanHienTai.indexOf('admin-login.html') === -1) {
        var phienAdmin = layQuanTriVienHienTai();
        var banGhiAdmin = (phienAdmin && phienAdmin.email) ? timTaiKhoanTrongHeThong(phienAdmin.email) : null;
        var hopLeAdmin = Boolean(
            phienAdmin &&
            phienAdmin.role === 'admin' &&
            banGhiAdmin &&
            banGhiAdmin.role === 'admin' &&
            !kiemTraTaiKhoanBiKhoa(banGhiAdmin)
        );
        if (!hopLeAdmin) {
            xoaQuanTriVienHienTai();
            luuThongBaoChoChuyenTrang('Vui lòng đăng nhập qua Cổng Quản trị viên (Admin) để tiếp tục.', 'warning');
            window.location.replace(layDuongDanTrang('admin-login.html'));
        }
    }
}

function damBaoTaiKhoanQuanTri() {
    var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_USERS', true);
    if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
        return;
    }

    var danhSachNguoiDung = ketQuaDoc.duLieu.slice();
    var daCoAdmin = false;
    var coThayDoi = false;

    for (var i = 0; i < danhSachNguoiDung.length; i++) {
        if (danhSachNguoiDung[i].role === 'admin' && danhSachNguoiDung[i].status !== 'locked') {
            daCoAdmin = true;
        }
        if (danhSachNguoiDung[i] && typeof danhSachNguoiDung[i].email === 'string' && danhSachNguoiDung[i].email.toLowerCase() === EMAIL_QUAN_TRI_MAC_DINH) {
            if (!danhSachNguoiDung[i].status) {
                danhSachNguoiDung[i].status = 'active';
                coThayDoi = true;
            }
        }
    }

    if (!daCoAdmin) {
        danhSachNguoiDung.unshift({
            id: 'USR_ADMIN_MAIN',
            fullName: 'Quản Trị Viên EduCourses',
            email: EMAIL_QUAN_TRI_MAC_DINH,
            phone: '0372765126',
            address: 'Trường Đại học Trà Vinh, Việt Nam',
            password: MAT_KHAU_QUAN_TRI_MAC_DINH,
            role: 'admin',
            status: 'active',
            createdAt: '01/01/2026'
        });
        coThayDoi = true;
    }

    if (coThayDoi || !ketQuaDoc.tonTai) {
        luuDuLieuJSON('EDU_USERS', danhSachNguoiDung);
    }
}

function kiemTraLaQuanTriVien() {
    var phienAdmin = layQuanTriVienHienTai();
    if (!phienAdmin || phienAdmin.role !== 'admin') {
        return false;
    }
    var banGhiGoc = timTaiKhoanTrongHeThong(phienAdmin.email);
    return Boolean(banGhiGoc && banGhiGoc.role === 'admin' && !kiemTraTaiKhoanBiKhoa(banGhiGoc));
}

function themThanhTimKiemVaNutYeuThichVaoMenu() {
    var thanhMenu = document.getElementById('thanh-menu-chinh');
    if (!thanhMenu) {
        return;
    }

    if (!document.getElementById('bieu-mau-tim-kiem-toan-cuc')) {
        var bieuMauTim = document.createElement('form');
        bieuMauTim.id = 'bieu-mau-tim-kiem-toan-cuc';
        bieuMauTim.className = 'khung-tim-kiem-menu my-2 my-lg-0 mx-lg-3';
        bieuMauTim.setAttribute('role', 'search');

        var maTim = '';
        maTim += '<div class="input-group input-group-sm">';
        maTim += '  <input type="text" id="o-tim-kiem-toan-cuc" class="form-control" placeholder="Tìm khóa học..." aria-label="Tìm kiếm khóa học">';
        maTim += '  <button type="button" id="nut-tim-kiem-giong-noi-menu" class="btn btn-outline-secondary" title="Tìm kiếm bằng giọng nói">';
        maTim += '    <i class="bi bi-mic-fill"></i>';
        maTim += '  </button>';
        maTim += '  <button type="submit" class="btn btn-primary" title="Tìm kiếm">';
        maTim += '    <i class="bi bi-search"></i>';
        maTim += '  </button>';
        maTim += '</div>';
        bieuMauTim.innerHTML = maTim;

        var danhSachLink = thanhMenu.querySelector('.navbar-nav');
        if (danhSachLink && danhSachLink.parentNode) {
            danhSachLink.parentNode.insertBefore(bieuMauTim, danhSachLink.nextSibling);
        }

        bieuMauTim.addEventListener('submit', function(e) {
            e.preventDefault();
            var tuKhoa = document.getElementById('o-tim-kiem-toan-cuc').value.trim();
            var oTrangKhoaHoc = document.getElementById('o-tim-kiem-khoa-hoc');
            if (oTrangKhoaHoc) {
                oTrangKhoaHoc.value = tuKhoa;
                oTrangKhoaHoc.dispatchEvent(new Event('input'));
                return;
            }
            var duongDanDich = layDuongDanTrang('courses.html');
            if (tuKhoa !== '') {
                duongDanDich += '?q=' + encodeURIComponent(tuKhoa);
            }
            window.location.href = duongDanDich;
        });

        var oTimToanCuc = document.getElementById('o-tim-kiem-toan-cuc');
        if (oTimToanCuc) {
            ganGoiYTimKiemTuDong(oTimToanCuc, bieuMauTim);
        }
        var nutMicro = document.getElementById('nut-tim-kiem-giong-noi-menu');
        if (nutMicro) {
            nutMicro.addEventListener('click', function() {
                khoiChayTimKiemGiongNoi(document.getElementById('o-tim-kiem-toan-cuc'), nutMicro, function(ketQuaGiongNoi) {
                    var oTrangKhoaHoc = document.getElementById('o-tim-kiem-khoa-hoc');
                    if (oTrangKhoaHoc) {
                        oTrangKhoaHoc.value = ketQuaGiongNoi;
                        oTrangKhoaHoc.dispatchEvent(new Event('input'));
                    } else {
                        window.location.href = layDuongDanTrang('courses.html?q=' + encodeURIComponent(ketQuaGiongNoi));
                    }
                });
            });
        }
    }

    if (!document.getElementById('nut-mo-yeu-thich-menu')) {
        var nutGioHang = thanhMenu.querySelector('a[href$="cart.html"]');
        if (nutGioHang && nutGioHang.parentNode) {
            var nutYeuThich = document.createElement('button');
            nutYeuThich.type = 'button';
            nutYeuThich.id = 'nut-mo-yeu-thich-menu';
            nutYeuThich.className = 'btn btn-outline-danger position-relative';
            nutYeuThich.title = 'Xem khóa học yêu thích';
            nutYeuThich.innerHTML = '<i class="bi bi-heart-fill me-1"></i>Yêu thích <strong id="so-luong-yeu-thich" class="badge bg-danger rounded-pill position-absolute top-0 start-100 translate-middle">0</strong>';
            nutGioHang.parentNode.insertBefore(nutYeuThich, nutGioHang);

            nutYeuThich.addEventListener('click', function() {
                moHopThoaiYeuThichChung();
            });
        }
    }
}

function ganGoiYTimKiemTuDong(oNhap, vungNeo) {
    if (!oNhap || !vungNeo || oNhap.getAttribute('data-da-gan-goi-y') === '1') {
        return;
    }
    oNhap.setAttribute('data-da-gan-goi-y', '1');
    vungNeo.classList.add('position-relative');

    var khungGoiY = document.createElement('div');
    khungGoiY.className = 'khung-goi-y-tim-kiem shadow-lg border rounded-3 bg-white d-none';
    vungNeo.appendChild(khungGoiY);

    function dongGoiY() {
        khungGoiY.classList.add('d-none');
    }

    function hienThiGoiY() {
        var tuKhoa = boDauTiengViet(oNhap.value);
        if (tuKhoa === '') {
            dongGoiY();
            return;
        }
        var tatCa = typeof layTatCaKhoaHoc === 'function' ? layTatCaKhoaHoc() : [];
        var ketQua = [];
        for (var i = 0; i < tatCa.length; i++) {
            var kh = tatCa[i];
            if (typeof kiemTraKhoaHocDangMo === 'function' && !kiemTraKhoaHocDangMo(kh)) {
                continue;
            }
            var tenKD = boDauTiengViet(kh.title || '');
            var gvKD = boDauTiengViet(kh.instructor || '');
            var dmKD = boDauTiengViet(kh.category || '');
            if (tenKD.indexOf(tuKhoa) > -1 || gvKD.indexOf(tuKhoa) > -1 || dmKD.indexOf(tuKhoa) > -1) {
                ketQua.push(kh);
                if (ketQua.length >= 6) {
                    break;
                }
            }
        }

        if (ketQua.length === 0) {
            khungGoiY.innerHTML = '<div class="p-3 text-center text-muted small">Không tìm thấy khóa học phù hợp với "' + maHoaHTML(oNhap.value.trim()) + '".</div>';
            khungGoiY.classList.remove('d-none');
            return;
        }

        var maHTML = '';
        for (var j = 0; j < ketQua.length; j++) {
            var item = ketQua[j];
            var giaSo = Number(item.salePrice || 0);
            var chuoiGia = giaSo === 0 ? 'Miễn phí' : dinhDangTienVND(giaSo);
            var anh = kiemTraDuongDanAnToan(item.image, '');
            var link = layDuongDanTrang('course-detail.html?id=' + encodeURIComponent(item.id || ''));
            maHTML += '<a href="' + link + '" class="muc-goi-y-tim-kiem d-flex align-items-center gap-2 p-2 text-decoration-none border-bottom" data-ma-khoa-hoc="' + maHoaHTML(item.id) + '">';
            maHTML += '  <img src="' + maHoaHTML(anh) + '" alt="' + maHoaHTML(item.title) + '" class="rounded anh-goi-y-tim-kiem">';
            maHTML += '  <div class="overflow-hidden flex-grow-1">';
            maHTML += '    <div class="fw-semibold text-dark small text-truncate">' + maHoaHTML(item.title) + '</div>';
            maHTML += '    <div class="text-muted small text-truncate">' + maHoaHTML(item.category || '') + ' • ' + maHoaHTML(item.instructor || '') + '</div>';
            maHTML += '  </div>';
            maHTML += '  <strong class="small ' + (giaSo === 0 ? 'text-success' : 'text-danger') + ' text-nowrap">' + maHoaHTML(chuoiGia) + '</strong>';
            maHTML += '</a>';
        }
        maHTML += '<a href="' + layDuongDanTrang('courses.html?q=' + encodeURIComponent(oNhap.value.trim())) + '" class="d-block text-center py-2 small fw-semibold text-primary text-decoration-none bg-light">Xem tất cả kết quả <i class="bi bi-arrow-right ms-1"></i></a>';
        khungGoiY.innerHTML = maHTML;
        khungGoiY.classList.remove('d-none');

        var cacMuc = khungGoiY.querySelectorAll('.muc-goi-y-tim-kiem');
        for (var m = 0; m < cacMuc.length; m++) {
            cacMuc[m].addEventListener('click', function() {
                var maKH = this.getAttribute('data-ma-khoa-hoc');
                if (maKH && typeof tangLuotClickKhoaHoc === 'function') {
                    tangLuotClickKhoaHoc(maKH);
                }
            });
        }
    }

    oNhap.addEventListener('input', hienThiGoiY);
    oNhap.addEventListener('focus', function() {
        if (oNhap.value.trim() !== '') {
            hienThiGoiY();
        }
    });
    oNhap.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            dongGoiY();
        }
    });
    document.addEventListener('click', function(e) {
        if (!vungNeo.contains(e.target)) {
            dongGoiY();
        }
    });
}

function khoiChayTimKiemGiongNoi(oNhapDich, nutMicro, hamSauKhiNhan) {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
        hienThiThongBao('Trình duyệt hiện tại chưa hỗ trợ tìm kiếm bằng giọng nói (khuyến nghị dùng Chrome hoặc Edge).', 'warning');
        return;
    }

    try {
        var nhanDang = new SpeechRec();
        nhanDang.lang = 'vi-VN';
        nhanDang.interimResults = false;
        nhanDang.maxAlternatives = 1;

        if (nutMicro) {
            nutMicro.classList.add('dang-ghi-am-giong-noi');
        }

        nhanDang.onresult = function(suKien) {
            if (suKien.results && suKien.results[0] && suKien.results[0][0]) {
                var vanBan = String(suKien.results[0][0].transcript || '').trim();
                if (oNhapDich) {
                    oNhapDich.value = vanBan;
                }
                if (typeof hamSauKhiNhan === 'function') {
                    hamSauKhiNhan(vanBan);
                }
            }
        };

        nhanDang.onerror = function() {
            hienThiThongBao('Không thể thu âm giọng nói. Hãy kiểm tra quyền micro của trình duyệt.', 'warning');
        };

        nhanDang.onend = function() {
            if (nutMicro) {
                nutMicro.classList.remove('dang-ghi-am-giong-noi');
            }
        };

        nhanDang.start();
    } catch (loi) {
        if (nutMicro) {
            nutMicro.classList.remove('dang-ghi-am-giong-noi');
        }
        hienThiThongBao('Không thể khởi chạy tính năng tìm kiếm giọng nói trên môi trường này.', 'warning');
    }
}

function moHopThoaiYeuThichChung() {
    var hopThoai = document.getElementById('hop-thoai-yeu-thich-chung');
    if (!hopThoai) {
        hopThoai = document.createElement('div');
        hopThoai.id = 'hop-thoai-yeu-thich-chung';
        hopThoai.className = 'modal fade';
        hopThoai.setAttribute('tabindex', '-1');
        hopThoai.setAttribute('aria-hidden', 'true');

        var maKhung = '';
        maKhung += '<div class="modal-dialog modal-lg modal-dialog-scrollable">';
        maKhung += '  <div class="modal-content border-0 shadow">';
        maKhung += '    <div class="modal-header bg-danger text-white">';
        maKhung += '      <h5 class="modal-title fw-bold"><i class="bi bi-heart-fill me-2"></i>Khóa Học Bạn Đã Yêu Thích</h5>';
        maKhung += '      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Đóng"></button>';
        maKhung += '    </div>';
        maKhung += '    <div class="modal-body" id="noi-dung-hop-thoai-yeu-thich"></div>';
        maKhung += '    <div class="modal-footer bg-light">';
        maKhung += '      <a href="' + layDuongDanTrang('courses.html') + '" class="btn btn-outline-primary btn-sm">Khám phá thêm khóa học</a>';
        maKhung += '      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Đóng</button>';
        maKhung += '    </div>';
        maKhung += '  </div>';
        maKhung += '</div>';
        hopThoai.innerHTML = maKhung;
        document.body.appendChild(hopThoai);
    }

    hienThiNoiDungHopThoaiYeuThich();
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(hopThoai).show();
    }
}

function hienThiNoiDungHopThoaiYeuThich() {
    var vungNoiDung = document.getElementById('noi-dung-hop-thoai-yeu-thich');
    if (!vungNoiDung) {
        return;
    }
    var danhSach = layDanhSachKhoaHocYeuThich();
    capNhatChiSoHeader();

    if (layEmailYeuThichHopLe() === '') {
        vungNoiDung.innerHTML = '<div class="text-center py-4 text-muted"><i class="bi bi-lock fs-1 d-block mb-2 text-secondary"></i>Vui lòng <a href="' + layDuongDanTrang('login.html') + '" class="fw-bold text-decoration-none">đăng nhập tài khoản</a> để lưu và xem danh sách khóa học yêu thích của riêng bạn.</div>';
        return;
    }
    if (danhSach.length === 0) {
        vungNoiDung.innerHTML = '<div class="text-center py-4 text-muted"><i class="bi bi-heart fs-1 d-block mb-2 text-secondary"></i>Bạn chưa lưu khóa học yêu thích nào. Hãy bấm biểu tượng trái tim trên khóa học bạn quan tâm!</div>';
        return;
    }

    var maHTML = '<div class="list-group list-group-flush">';
    for (var i = 0; i < danhSach.length; i++) {
        var kh = danhSach[i];
        var maAnToan = maHoaHTML(kh.id);
        var linkChiTiet = layDuongDanTrang('course-detail.html?id=' + encodeURIComponent(kh.id));
        var anhAnToan = kiemTraDuongDanAnToan(kh.image, '');
        maHTML += '<div class="list-group-item px-0 py-3 d-flex align-items-center justify-content-between gap-3 flex-wrap">';
        maHTML += '  <div class="d-flex align-items-center gap-3">';
        maHTML += '    <img src="' + maHoaHTML(anhAnToan) + '" alt="' + maHoaHTML(kh.title) + '" class="rounded anh-khoa-hoc-nho">';
        maHTML += '    <div>';
        maHTML += '      <a href="' + linkChiTiet + '" class="fw-bold text-dark text-decoration-none d-block">' + maHoaHTML(kh.title) + '</a>';
        maHTML += '      <small class="text-muted d-block">' + maHoaHTML(kh.category) + ' • GV: ' + maHoaHTML(kh.instructor) + '</small>';
        maHTML += '      <strong class="text-danger small">' + maHoaHTML(dinhDangTienVND(kh.salePrice)) + '</strong>';
        maHTML += '    </div>';
        maHTML += '  </div>';
        maHTML += '  <div class="d-flex gap-2">';
        maHTML += '    <button type="button" class="btn btn-primary btn-sm nut-them-gio-tu-yeu-thich" data-ma-khoa-hoc="' + maAnToan + '"><i class="bi bi-cart-plus me-1"></i>Thêm giỏ</button>';
        maHTML += '    <button type="button" class="btn btn-outline-danger btn-sm nut-bo-yeu-thich-modal" data-ma-khoa-hoc="' + maAnToan + '" title="Bỏ yêu thích"><i class="bi bi-trash"></i></button>';
        maHTML += '  </div>';
        maHTML += '</div>';
    }
    maHTML += '</div>';
    vungNoiDung.innerHTML = maHTML;

    var cacNutThem = vungNoiDung.querySelectorAll('.nut-them-gio-tu-yeu-thich');
    for (var j = 0; j < cacNutThem.length; j++) {
        cacNutThem[j].addEventListener('click', function() {
            var ma = this.getAttribute('data-ma-khoa-hoc');
            var kq = themVaoGio(ma, 1);
            hienThiThongBao(kq.message, kq.success ? 'success' : 'warning');
        });
    }

    var cacNutBo = vungNoiDung.querySelectorAll('.nut-bo-yeu-thich-modal');
    for (var k = 0; k < cacNutBo.length; k++) {
        cacNutBo[k].addEventListener('click', function() {
            var ma = this.getAttribute('data-ma-khoa-hoc');
            var ketQua = batTatKhoaHocYeuThich(ma);
            if (!ketQua.success) {
                hienThiThongBao(ketQua.message || 'Không thể cập nhật danh sách Yêu thích.', 'danger');
                return;
            }
            hienThiNoiDungHopThoaiYeuThich();
            hienThiThongBao('Đã xóa khóa học khỏi danh sách yêu thích.', 'info');
        });
    }
}

/* === CAP NHAT THANH DIEU HUONG KHI DANG NHAP === */

function thayNutDangNhapBangDropdown(lopBtn, nhanHTML, tenAnToan, emailAnToan, cacMucHTML) {
    var cacLienKet = document.querySelectorAll('a[href$="login.html"], a[href$="register.html"]');
    for (var i = 0; i < cacLienKet.length; i++) {
        var lienKet = cacLienKet[i];
        var cha = lienKet.parentElement;
        if (!cha || !cha.querySelector('a[href$="cart.html"]')) {
            continue;
        }
        var khung = document.createElement('div');
        khung.className = 'dropdown';
        khung.innerHTML =
            '<button class="btn ' + lopBtn + ' dropdown-toggle d-flex align-items-center gap-1" type="button" data-bs-toggle="dropdown" aria-expanded="false">' +
            nhanHTML + ' ' + tenAnToan +
            '</button>' +
            '<ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2 menu-tai-khoan-rong">' +
            '  <li class="px-3 py-2 border-bottom"><div class="fw-bold small text-dark">' + tenAnToan + '</div><div class="text-muted small">' + emailAnToan + '</div></li>' +
            cacMucHTML +
            '</ul>';
        cha.replaceChild(khung, lienKet);
        return khung;
    }
    return null;
}

function capNhatThanhMenu() {
    var nguoiDung = layNguoiDungHienTai();
    var phienAdmin = kiemTraLaQuanTriVien() ? layQuanTriVienHienTai() : null;

    if ((!nguoiDung || !nguoiDung.email) && !phienAdmin) {
        return;
    }

    if ((!nguoiDung || !nguoiDung.email) && phienAdmin) {
        var tenAdmin = maHoaHTML(phienAdmin.fullName || 'Quản trị viên');
        var mucAdmin =
            '<li><a class="dropdown-item py-2 fw-semibold text-primary" href="' + layDuongDanTrang('admin.html') + '"><i class="bi bi-speedometer2 me-2"></i>Mở Admin Dashboard</a></li>' +
            '<li><a class="dropdown-item py-2" href="' + layDuongDanTrang('login.html?mode=add') + '"><i class="bi bi-person-plus me-2 text-success"></i>Đăng nhập tài khoản Học viên</a></li>' +
            '<li><hr class="dropdown-divider"></li>' +
            '<li><button type="button" class="dropdown-item py-2 text-danger nut-dang-xuat-quan-tri-menu"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất Admin</button></li>';
        var khungAdmin = thayNutDangNhapBangDropdown('btn-dark', '<i class="bi bi-shield-lock-fill text-warning"></i>', tenAdmin, maHoaHTML(phienAdmin.email || ''), mucAdmin);
        var nutThoatAdmin = khungAdmin ? khungAdmin.querySelector('.nut-dang-xuat-quan-tri-menu') : null;
        if (nutThoatAdmin) {
            nutThoatAdmin.addEventListener('click', function() {
                xoaQuanTriVienHienTai();
                datPhienRiengCuaTab('__guest__');
                luuThongBaoChoChuyenTrang('Đã đăng xuất tài khoản Quản trị viên.', 'info');
                window.location.href = layDuongDanTrang('index.html');
            });
        }
        return;
    }

    var tenUser = maHoaHTML(nguoiDung.fullName || nguoiDung.email);
    var urlAvatar = nguoiDung.avatar ? kiemTraDuongDanAnToan(nguoiDung.avatar, '') : '';
    var avatarHTML = urlAvatar ? '<img src="' + maHoaHTML(urlAvatar) + '" alt="Ảnh đại diện" class="anh-dai-dien-menu-google" referrerpolicy="no-referrer">' : '<i class="bi bi-person-circle"></i>';
    var mucUser =
        '<li><a class="dropdown-item py-2" href="' + layDuongDanTrang('profile.html') + '"><i class="bi bi-person-vcard me-2 text-primary"></i>Hồ sơ cá nhân</a></li>' +
        '<li><a class="dropdown-item py-2" href="' + layDuongDanTrang('my-courses.html') + '"><i class="bi bi-journal-check me-2 text-success"></i>Khóa học của tôi</a></li>' +
        '<li><hr class="dropdown-divider"></li>' +
        '<li><button type="button" class="dropdown-item py-2 text-danger nut-dang-xuat-tai-khoan"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</button></li>';
    var khungUser = thayNutDangNhapBangDropdown('btn-primary', avatarHTML, tenUser, maHoaHTML(nguoiDung.email), mucUser);
    var nutDangXuat = khungUser ? khungUser.querySelector('.nut-dang-xuat-tai-khoan') : null;
    if (nutDangXuat) {
        nutDangXuat.addEventListener('click', function() {
            var phienConLai = dangXuatPhienNguoiDungHienTai();
            if (phienConLai) {
                luuThongBaoChoChuyenTrang('Đã đăng xuất tài khoản hiện tại. Đang tiếp tục với tài khoản ' + phienConLai.fullName + '.', 'info');
                window.location.reload();
            } else {
                luuThongBaoChoChuyenTrang('Đã đăng xuất khỏi tài khoản thành công.', 'info');
                window.location.href = layDuongDanTrang('index.html');
            }
        });
    }
}

function khoiTaoKhungChatHoTroDemo() {
    if (document.getElementById('khung-chat-ho-tro-demo')) {
        return;
    }

    var bocChat = document.createElement('aside');
    bocChat.id = 'khung-chat-ho-tro-demo';
    bocChat.className = 'khung-chat-noi';

    var maChat = '';
    maChat += '<div id="hop-chat-ho-tro" class="card shadow-lg border-0 hop-chat-mo-rong d-none">';
    maChat += '  <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center py-2 px-3">';
    maChat += '    <div class="fw-bold small"><i class="bi bi-headset me-2"></i>Hỗ Trợ EduCourses</div>';
    maChat += '    <button type="button" id="nut-dong-khung-chat" class="btn btn-sm btn-link text-white p-0 text-decoration-none" title="Thu gọn"><i class="bi bi-x-lg"></i></button>';
    maChat += '  </div>';
    maChat += '  <div id="danh-sach-tin-nhan-chat" class="card-body p-3 vung-tin-nhan-chat"></div>';
    maChat += '  <div class="px-3 pb-2 d-flex flex-wrap gap-1 border-top pt-2 bg-light">';
    maChat += '    <button type="button" class="btn btn-outline-primary btn-sm nut-goi-y-chat" data-cau-hoi="Cách mua khóa học và thanh toán?">Cách mua khóa học?</button>';
    maChat += '    <button type="button" class="btn btn-outline-primary btn-sm nut-goi-y-chat" data-cau-hoi="Hiện có mã giảm giá nào?">Mã giảm giá?</button>';
    maChat += '    <button type="button" class="btn btn-outline-primary btn-sm nut-goi-y-chat" data-cau-hoi="Thông tin liên hệ hỗ trợ?">Liên hệ hỗ trợ?</button>';
    maChat += '  </div>';
    maChat += '  <form id="bieu-mau-gui-chat-ho-tro" class="card-footer bg-white p-2 d-flex gap-2">';
    maChat += '    <input type="text" id="o-nhap-tin-nhan-chat" class="form-control form-control-sm" placeholder="Nhập câu hỏi cần hỗ trợ..." aria-label="Nhập câu hỏi cần hỗ trợ" required>';
    maChat += '    <button type="submit" class="btn btn-primary btn-sm px-3" title="Gửi tin nhắn"><i class="bi bi-send-fill"></i></button>';
    maChat += '  </form>';
    maChat += '</div>';
    maChat += '<button type="button" id="nut-mo-khung-chat" class="btn btn-primary rounded-pill shadow-lg px-3 py-2 fw-semibold nut-chat-noi-goc">';
    maChat += '  <i class="bi bi-chat-dots-fill me-2"></i>Hỗ trợ';
    maChat += '</button>';

    bocChat.innerHTML = maChat;
    document.body.appendChild(bocChat);

    var hopChat = document.getElementById('hop-chat-ho-tro');
    var nutMo = document.getElementById('nut-mo-khung-chat');
    var nutDong = document.getElementById('nut-dong-khung-chat');
    var bieuMauChat = document.getElementById('bieu-mau-gui-chat-ho-tro');
    var oNhapChat = document.getElementById('o-nhap-tin-nhan-chat');

    if (nutMo) {
        nutMo.addEventListener('click', function() {
            hopChat.classList.toggle('d-none');
            if (!hopChat.classList.contains('d-none')) {
                hienThiLichSuChatHoTro();
                if (oNhapChat) oNhapChat.focus();
            }
        });
    }

    if (nutDong) {
        nutDong.addEventListener('click', function() {
            hopChat.classList.add('d-none');
        });
    }

    var cacNutGoiY = bocChat.querySelectorAll('.nut-goi-y-chat');
    for (var i = 0; i < cacNutGoiY.length; i++) {
        cacNutGoiY[i].addEventListener('click', function() {
            var cauHoi = this.getAttribute('data-cau-hoi');
            guiTinNhanChatDemo(cauHoi);
        });
    }

    if (bieuMauChat) {
        bieuMauChat.addEventListener('submit', function(e) {
            e.preventDefault();
            var noiDung = oNhapChat.value.trim();
            if (noiDung === '') return;
            oNhapChat.value = '';
            guiTinNhanChatDemo(noiDung);
        });
    }
}

function taoPhanHoiTuDongDemo(cauHoi) {
    var chuan = boDauTiengViet(cauHoi);
    if (chuan.indexOf('giam gia') > -1 || chuan.indexOf('voucher') > -1 || chuan.indexOf('coupon') > -1 || chuan.indexOf('ma') > -1) {
        return 'Hiện tại bạn có thể dùng thử mã TVU2026 (giảm 10%) hoặc EDU50K (giảm 50.000đ cho đơn từ 200.000đ) tại trang Thanh toán.';
    }
    if (chuan.indexOf('mua') > -1 || chuan.indexOf('thanh toan') > -1 || chuan.indexOf('qr') > -1 || chuan.indexOf('gio hang') > -1) {
        return 'Bạn chỉ cần thêm khóa học vào Giỏ hàng -> sang trang Thanh toán. Mỗi lần mua hệ thống sẽ tự sinh một Mã thanh toán và Nội dung chuyển khoản riêng biệt cho tài khoản của bạn.';
    }
    if (chuan.indexOf('lien he') > -1 || chuan.indexOf('sdt') > -1 || chuan.indexOf('zalo') > -1 || chuan.indexOf('email') > -1) {
        return 'Bạn có thể liên hệ hỗ trợ qua SĐT/Zalo: 0372765126 hoặc Email: holoc2021.tv@gmail.com, hoặc gửi biểu mẫu tại trang Liên hệ.';
    }
    return 'Cảm ơn bạn đã nhắn tin! Đây là khung chat hỗ trợ mô phỏng (Demo) của EduCourses. Bạn có thể hỏi về cách mua khóa học, mã giảm giá, thanh toán hoặc thông tin liên hệ.';
}

function guiTinNhanChatDemo(noiDungNguoiDung) {
    var lichSu = layLichSuChatHoTro();
    var gio = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    lichSu.push({ nguoiGui: 'user', noiDung: noiDungNguoiDung, thoiGian: gio });
    lichSu.push({ nguoiGui: 'bot', noiDung: taoPhanHoiTuDongDemo(noiDungNguoiDung), thoiGian: gio });
    if (lichSu.length > 30) {
        lichSu = lichSu.slice(lichSu.length - 30);
    }
    if (!luuLichSuChatHoTro(lichSu)) {
        hienThiThongBao('Không thể lưu lịch sử chat vào LocalStorage.', 'danger');
        return;
    }
    hienThiLichSuChatHoTro();
}

function hienThiLichSuChatHoTro() {
    var vungTinNhan = document.getElementById('danh-sach-tin-nhan-chat');
    if (!vungTinNhan) {
        return;
    }
    var lichSu = layLichSuChatHoTro();
    if (lichSu.length === 0) {
        lichSu = [{
            nguoiGui: 'bot',
            noiDung: 'Xin chào! Tôi là trợ lý hỗ trợ demo của EduCourses. Bạn cần giải đáp gì về khóa học hoặc thanh toán?',
            thoiGian: 'Trực tuyến'
        }];
    }
    var maHTML = '';
    for (var i = 0; i < lichSu.length; i++) {
        var tin = lichSu[i];
        if (!tin || typeof tin !== 'object') {
            continue;
        }
        var laNguoiDung = (tin.nguoiGui === 'user');
        maHTML += '<div class="mb-2 d-flex ' + (laNguoiDung ? 'justify-content-end' : 'justify-content-start') + '">';
        maHTML += '  <div class="tin-nhan-chat ' + (laNguoiDung ? 'tin-nhan-nguoi-dung' : 'tin-nhan-he-thong') + '">';
        maHTML += '    <div>' + maHoaHTML(tin.noiDung) + '</div>';
        maHTML += '    <small class="d-block text-end opacity-75 mt-1">' + maHoaHTML(tin.thoiGian || '') + '</small>';
        maHTML += '  </div>';
        maHTML += '</div>';
    }
    vungTinNhan.innerHTML = maHTML;
    vungTinNhan.scrollTop = vungTinNhan.scrollHeight;
}

function xacNhanHanhDongBootstrap(tieuDe, noiDung, hamDongY, hamHuy) {
    var hopThoai = document.getElementById('hop-thoai-xac-nhan-chung-edu');
    if (!hopThoai) {
        hopThoai = document.createElement('div');
        hopThoai.id = 'hop-thoai-xac-nhan-chung-edu';
        hopThoai.className = 'modal fade';
        hopThoai.setAttribute('tabindex', '-1');
        hopThoai.setAttribute('aria-hidden', 'true');
        var ma = '';
        ma += '<div class="modal-dialog modal-dialog-centered">';
        ma += '  <div class="modal-content border-0 shadow">';
        ma += '    <div class="modal-header bg-primary text-white">';
        ma += '      <h5 class="modal-title fw-bold" id="tieu-de-xac-nhan-chung">Xác nhận thao tác</h5>';
        ma += '      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Đóng"></button>';
        ma += '    </div>';
        ma += '    <div class="modal-body p-4" id="noi-dung-xac-nhan-chung"></div>';
        ma += '    <div class="modal-footer bg-light">';
        ma += '      <button type="button" class="btn btn-outline-secondary" id="nut-huy-xac-nhan-chung" data-bs-dismiss="modal">Hủy bỏ</button>';
        ma += '      <button type="button" class="btn btn-primary fw-bold" id="nut-dong-y-xac-nhan-chung">Xác nhận</button>';
        ma += '    </div>';
        ma += '  </div>';
        ma += '</div>';
        hopThoai.innerHTML = ma;
        document.body.appendChild(hopThoai);
    }

    var elTieuDe = document.getElementById('tieu-de-xac-nhan-chung');
    var elNoiDung = document.getElementById('noi-dung-xac-nhan-chung');
    if (elTieuDe) elTieuDe.textContent = String(tieuDe || 'Xác nhận thao tác');
    if (elNoiDung) elNoiDung.textContent = String(noiDung || '');

    var nutCu = document.getElementById('nut-dong-y-xac-nhan-chung');
    var nutMoi = nutCu.cloneNode(true);
    nutCu.parentNode.replaceChild(nutMoi, nutCu);

    var nutHuyCu = document.getElementById('nut-huy-xac-nhan-chung');
    var nutHuyMoi = nutHuyCu.cloneNode(true);
    nutHuyCu.parentNode.replaceChild(nutHuyMoi, nutHuyCu);

    var daChonDongY = false;
    nutMoi.addEventListener('click', function() {
        daChonDongY = true;
        if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
            bootstrap.Modal.getOrCreateInstance(hopThoai).hide();
        }
        if (typeof hamDongY === 'function') {
            hamDongY();
        }
    });

    nutHuyMoi.addEventListener('click', function() {
        if (!daChonDongY && typeof hamHuy === 'function') {
            hamHuy();
        }
    });

    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(hopThoai).show();
    } else if (typeof hamDongY === 'function') {
        hamDongY();
    }
}

function hienThiThongBao(noiDungThongBao, loaiThongBao) {
    var vungChua = document.getElementById('vung-chua-thong-bao-edu');
    if (!vungChua) {
        vungChua = document.createElement('div');
        vungChua.id = 'vung-chua-thong-bao-edu';
        vungChua.className = 'toast-container position-fixed end-0 p-3 khung-thong-bao-noi';
        document.body.appendChild(vungChua);
    }

    var mangLopMau = {
        success: 'text-bg-success',
        danger: 'text-bg-danger',
        warning: 'text-bg-warning',
        info: 'text-bg-primary'
    };
    var mangBieuTuong = {
        success: 'bi-check-circle-fill',
        danger: 'bi-exclamation-triangle-fill',
        warning: 'bi-exclamation-circle-fill',
        info: 'bi-info-circle-fill'
    };
    var loaiHopLe = mangLopMau[loaiThongBao] ? loaiThongBao : 'info';

    var theThongBao = document.createElement('div');
    theThongBao.className = 'toast align-items-center border-0 shadow ' + mangLopMau[loaiHopLe];
    theThongBao.setAttribute('role', 'alert');
    theThongBao.setAttribute('aria-live', 'assertive');
    theThongBao.setAttribute('aria-atomic', 'true');

    var khayNoiDung = document.createElement('div');
    khayNoiDung.className = 'd-flex';

    var thanThongBao = document.createElement('div');
    thanThongBao.className = 'toast-body fw-semibold d-flex align-items-center gap-2';

    var bieuTuong = document.createElement('i');
    bieuTuong.className = 'bi ' + mangBieuTuong[loaiHopLe];
    thanThongBao.appendChild(bieuTuong);

    var doanChu = document.createElement('div');
    doanChu.textContent = String(noiDungThongBao || '');
    thanThongBao.appendChild(doanChu);

    var nutDong = document.createElement('button');
    nutDong.type = 'button';
    nutDong.className = 'btn-close me-2 m-auto' + (loaiHopLe === 'warning' ? '' : ' btn-close-white');
    nutDong.setAttribute('data-bs-dismiss', 'toast');
    nutDong.setAttribute('aria-label', 'Đóng');

    khayNoiDung.appendChild(thanThongBao);
    khayNoiDung.appendChild(nutDong);
    theThongBao.appendChild(khayNoiDung);
    vungChua.appendChild(theThongBao);

    if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
        var doiTuongToast = new bootstrap.Toast(theThongBao, { delay: 3500 });
        doiTuongToast.show();
        theThongBao.addEventListener('hidden.bs.toast', function() {
            if (theThongBao.parentNode) {
                theThongBao.parentNode.removeChild(theThongBao);
            }
        });
    } else {
        theThongBao.classList.add('show');
        setTimeout(function() {
            if (theThongBao.parentNode) {
                theThongBao.parentNode.removeChild(theThongBao);
            }
        }, 3500);
    }
}

function luuThongBaoChoChuyenTrang(noiDungThongBao, loaiThongBao) {
    luuDuLieuJSON('EDU_PENDING_TOAST', {
        noiDung: String(noiDungThongBao || ''),
        loai: loaiThongBao || 'info'
    });
}

function kiemTraVaHienThiThongBaoCho() {
    var thongBaoCho = docDuLieuJSON('EDU_PENDING_TOAST', null);
    if (thongBaoCho && thongBaoCho.noiDung) {
        xoaDuLieuKho('EDU_PENDING_TOAST');
        hienThiThongBao(thongBaoCho.noiDung, thongBaoCho.loai || 'info');
    }
}

function ganSuKienAnHienMatKhau() {
    var cacNutMatKhau = document.querySelectorAll('.nut-hien-mat-khau');
    for (var i = 0; i < cacNutMatKhau.length; i++) {
        var nut = cacNutMatKhau[i];
        nut.type = 'button';
        if (nut.getAttribute('data-da-gan-mat-khau') === '1') continue;

        var nhap = document.getElementById(nut.getAttribute('data-o-nhap-muc-tieu'));
        var bieuTuong = nut.querySelector('i');
        if (!nhap || !bieuTuong) continue;

        nut.setAttribute('data-da-gan-mat-khau', '1');
        nhap.type = 'password';
        bieuTuong.className = 'bi bi-eye';
        nut.setAttribute('aria-pressed', 'false');
        nut.setAttribute('aria-label', 'Hiện mật khẩu');
        nut.setAttribute('title', 'Hiện mật khẩu');

        nut.addEventListener('click', function() {
            var maO = this.getAttribute('data-o-nhap-muc-tieu');
            var oMatKhau = document.getElementById(maO);
            var icon = this.querySelector('i');
            if (!oMatKhau || !icon) return;

            if (oMatKhau.type === 'password') {
                oMatKhau.type = 'text';
                icon.className = 'bi bi-eye-slash';
                this.setAttribute('aria-pressed', 'true');
                this.setAttribute('aria-label', 'Ẩn mật khẩu');
                this.setAttribute('title', 'Ẩn mật khẩu');
            } else {
                oMatKhau.type = 'password';
                icon.className = 'bi bi-eye';
                this.setAttribute('aria-pressed', 'false');
                this.setAttribute('aria-label', 'Hiện mật khẩu');
                this.setAttribute('title', 'Hiện mật khẩu');
            }
        });
    }
}

function ganDuPhongAnhLoiToanTrang() {
    window.addEventListener('error', function(e) {
        var phanTu = e && e.target;
        if (phanTu && phanTu.tagName === 'IMG' && phanTu.getAttribute('data-da-du-phong-anh') !== '1') {
            phanTu.setAttribute('data-da-du-phong-anh', '1');
            phanTu.src = laTrangTrongThuMucHtml() ? '../assets/images/logo-chinh.svg' : 'src/assets/images/logo-chinh.svg';
        }
    }, true);
}

function ganSuKienDongBoNhieuTab() {
    window.addEventListener('edu-data-updated', function(ev) {
        var k = (ev && ev.detail && ev.detail.key) ? ev.detail.key : '';
        if (k && typeof capNhatGiaoDienKhiDongBoTab === 'function') {
            capNhatGiaoDienKhiDongBoTab(k);
        }
    });
    window.addEventListener('storage', function(e) {
        if (!e || !e.key) {
            return;
        }
        if (e.key === 'EDU_CART_ITEMS' || e.key === 'EDU_PURCHASES') {
            capNhatHuyHieuGioHang();
        }
        if (e.key === 'EDU_FAVORITES') {
            capNhatChiSoHeader();
            var hopYeuThich = document.getElementById('hop-thoai-yeu-thich-chung');
            if (hopYeuThich && hopYeuThich.classList.contains('show')) {
                hienThiNoiDungHopThoaiYeuThich();
            }
        }
        if (e.key === 'EDU_CURRENT_USER' || e.key === 'EDU_CURRENT_ADMIN' || e.key === 'EDU_ACTIVE_SESSIONS' || e.key === 'EDU_USERS' || e.key === 'EDU_COURSES' || e.key === 'EDU_PURCHASES' || e.key === 'EDU_ANALYTICS_LOGS' || e.key === 'EDU_REVIEWS' || e.key === 'EDU_CONTACTS' || e.key === 'EDU_CATEGORIES' || e.key === 'EDU_COUPONS' || e.key === 'EDU_FAVORITES' || e.key === 'EDU_RECENT_VIEWED' || e.key === 'EDU_FEATURED_CONFIG' || e.key === 'EDU_VIEW_LOGS' || e.key === 'EDU_CART_LOGS') {
            kiemTraQuyenTruyCapQuanTriNgay();
            if (typeof capNhatGiaoDienKhiDongBoTab === 'function') {
                capNhatGiaoDienKhiDongBoTab(e.key);
            }
        }
    });
}

function layGoogleClientIdHieuLuc() {
    var tuMaNguon = (typeof GOOGLE_CLIENT_ID === 'string') ? GOOGLE_CLIENT_ID.trim() : '';
    if (tuMaNguon !== '') return tuMaNguon;
    return (typeof layGoogleClientIdLuu === 'function') ? layGoogleClientIdLuu() : '';
}

function khoiChayPopupGoogleThat(clientId) {
    var dangChayHttp = Boolean(window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:'));
    if (!dangChayHttp) {
        hienThiThongBao('Google chặn đăng nhập thật trên file://. Hãy mở dự án bằng VS Code Live Server (http://127.0.0.1:5500)!', 'warning');
        return false;
    }
    if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
        hienThiThongBao('Chưa tải được thư viện Google Identity Services (kiểm tra kết nối Internet).', 'warning');
        return false;
    }
    try {
        var boXinToken = window.google.accounts.oauth2.initTokenClient({
            client_id: String(clientId).trim(),
            scope: 'openid email profile',
            prompt: 'select_account',
            callback: function(phanHoi) {
                if (!phanHoi || !phanHoi.access_token) {
                    hienThiThongBao('Bạn đã hủy đăng nhập Google hoặc chưa cấp quyền.', 'warning');
                    return;
                }
                layThongTinTaiKhoanGoogleTuToken(phanHoi.access_token);
            }
        });
        boXinToken.requestAccessToken();
        return true;
    } catch (errGis) {
        hienThiThongBao('Client ID chưa hợp lệ hoặc chưa thêm http://127.0.0.1:5500 vào Authorized JavaScript origins.', 'danger');
        return false;
    }
}

function ganSuKienDangNhapGoogleChung() {
    var nutGoogle = document.getElementById('nut-dang-nhap-google');
    if (!nutGoogle || nutGoogle.getAttribute('data-da-gan-google') === '1') {
        return;
    }
    nutGoogle.setAttribute('data-da-gan-google', '1');

    nutGoogle.addEventListener('click', function() {
        var clientId = layGoogleClientIdHieuLuc();
        if (clientId !== '' && khoiChayPopupGoogleThat(clientId)) {
            return;
        }
        moHopThoaiChonTaiKhoanGoogle();
    });
}

function layThongTinTaiKhoanGoogleTuToken(accessToken) {
    try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'https://www.googleapis.com/oauth2/v3/userinfo', true);
        xhr.setRequestHeader('Authorization', 'Bearer ' + accessToken);
        xhr.onreadystatechange = function() {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var hoSo = JSON.parse(xhr.responseText);
                    if (hoSo && hoSo.email) {
                        thucHienDangNhapGoogle(hoSo.name || hoSo.email.split('@')[0], hoSo.email, hoSo.picture || '');
                    } else {
                        hienThiThongBao('Không đọc được địa chỉ email từ tài khoản Google.', 'danger');
                    }
                } catch (eParse) {
                    hienThiThongBao('Lỗi phân tích thông tin tài khoản Google.', 'danger');
                }
            } else {
                hienThiThongBao('Không thể kết nối máy chủ Google để lấy thông tin tài khoản.', 'danger');
            }
        };
        xhr.send();
    } catch (eReq) {
        hienThiThongBao('Không thể gửi yêu cầu xác thực Google.', 'danger');
    }
}

function moHopThoaiChonTaiKhoanGoogle() {
    var hopThoai = document.getElementById('hop-thoai-dang-nhap-google');
    if (!hopThoai) {
        hopThoai = document.createElement('div');
        hopThoai.id = 'hop-thoai-dang-nhap-google';
        hopThoai.className = 'modal fade';
        hopThoai.setAttribute('tabindex', '-1');
        hopThoai.setAttribute('aria-hidden', 'true');

        var dangChayFile = Boolean(window.location && window.location.protocol === 'file:');
        var canhBaoFile = dangChayFile
            ? '<div class="alert alert-warning small py-2 mb-3"><i class="bi bi-exclamation-triangle-fill me-1"></i>Bạn đang mở bằng <strong>file://</strong> nên Google chặn cửa sổ đăng nhập thật. Hãy mở bằng <strong>VS Code Live Server</strong> (http://127.0.0.1:5500).</div>'
            : '';

        var ma = '';
        ma += '<div class="modal-dialog modal-dialog-centered">';
        ma += '  <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden hop-thoai-google-toi">';
        ma += '    <div class="modal-header border-secondary px-4 py-3">';
        ma += '      <div class="d-flex align-items-center gap-2 text-white fw-semibold small">';
        ma += '        <i class="bi bi-google text-warning"></i> Đăng nhập bằng Google';
        ma += '      </div>';
        ma += '      <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Đóng"></button>';
        ma += '    </div>';
        ma += '    <div class="modal-body p-4 text-white">';
        ma += canhBaoFile;
        ma += '      <div class="mb-2">';
        ma += '        <h6 class="fw-bold mb-1">Chọn tài khoản</h6>';
        ma += '        <div class="small text-secondary">Tiếp tục tới <strong class="text-info">EduCourses</strong></div>';
        ma += '      </div>';
        ma += '      <div id="danh-sach-tai-khoan-google" class="list-group list-group-flush mb-2"></div>';
        ma += '      <button type="button" id="nut-hien-form-google-moi" class="btn btn-outline-light btn-sm w-100 text-start py-2 px-3 d-flex align-items-center gap-3 border-secondary">';
        ma += '        <i class="bi bi-person-circle fs-5 text-secondary"></i>';
        ma += '        <strong>Sử dụng một tài khoản khác</strong>';
        ma += '      </button>';
        ma += '      <form id="bieu-mau-tai-khoan-google-moi" class="border border-secondary rounded-3 p-3 mt-3 d-none">';
        ma += '        <div class="mb-2">';
        ma += '          <label for="google-ho-ten-moi" class="form-label small text-light mb-1">Họ tên hiển thị *</label>';
        ma += '          <input type="text" id="google-ho-ten-moi" class="form-control form-control-sm" placeholder="VD: Nguyễn Văn A" required>';
        ma += '        </div>';
        ma += '        <div class="mb-2">';
        ma += '          <label for="google-email-moi" class="form-label small text-light mb-1">Địa chỉ Gmail *</label>';
        ma += '          <input type="email" id="google-email-moi" class="form-control form-control-sm" placeholder="tenban@gmail.com" required>';
        ma += '        </div>';
        ma += '        <button type="submit" class="btn btn-primary btn-sm w-100 fw-bold mt-1">Tiếp tục với tài khoản này</button>';
        ma += '      </form>';
        ma += '    </div>';
        ma += '  </div>';
        ma += '</div>';
        hopThoai.innerHTML = ma;
        document.body.appendChild(hopThoai);

        var nutHienFormMoi = document.getElementById('nut-hien-form-google-moi');
        var formMoi = document.getElementById('bieu-mau-tai-khoan-google-moi');
        if (nutHienFormMoi && formMoi) {
            nutHienFormMoi.addEventListener('click', function() {
                formMoi.classList.toggle('d-none');
            });
        }
        if (formMoi) {
            formMoi.addEventListener('submit', function(e) {
                e.preventDefault();
                var hoTen = document.getElementById('google-ho-ten-moi').value.trim();
                var email = document.getElementById('google-email-moi').value.trim().toLowerCase();
                if (hoTen === '' || !kiemTraEmailHopLe(email)) {
                    hienThiThongBao('Vui lòng nhập đầy đủ họ tên và email Google hợp lệ!', 'danger');
                    return;
                }
                if (email === EMAIL_QUAN_TRI_MAC_DINH) {
                    hienThiThongBao('Email này không hợp lệ để đăng nhập tại đây. Vui lòng dùng email cá nhân khác!', 'danger');
                    return;
                }
                thucHienDangNhapGoogle(hoTen, email, '');
            });
        }
    }

    hienThiDanhSachGoogle();
    var formCu = document.getElementById('bieu-mau-tai-khoan-google-moi');
    if (formCu) formCu.classList.add('d-none');
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(hopThoai).show();
    }
}

function hienThiDanhSachGoogle() {
    var khung = document.getElementById('danh-sach-tai-khoan-google');
    if (!khung) return;
    var ds = layDanhSachTaiKhoanGoogle();
    var html = '';
    for (var i = 0; i < ds.length; i++) {
        var tk = ds[i];
        if (!tk || typeof tk !== 'object' || !tk.email) {
            continue;
        }
        var chuDau = (tk.fullName && tk.fullName.length > 0) ? tk.fullName.trim().charAt(0).toUpperCase() : 'G';
        html += '<button type="button" class="list-group-item list-group-item-action bg-transparent text-white border-secondary d-flex align-items-center gap-3 py-3 px-2 nut-chon-tai-khoan-google" data-ten="' + maHoaHTML(tk.fullName) + '" data-email="' + maHoaHTML(tk.email) + '">';
        html += '  <div class="anh-dai-dien-google-nho">' + maHoaHTML(chuDau) + '</div>';
        html += '  <div class="text-start overflow-hidden">';
        html += '    <div class="fw-bold text-white small text-truncate">' + maHoaHTML(tk.fullName) + '</div>';
        html += '    <div class="text-secondary small text-truncate">' + maHoaHTML(tk.email) + '</div>';
        html += '  </div>';
        html += '</button>';
    }
    khung.innerHTML = html;
    var cacNut = khung.querySelectorAll('.nut-chon-tai-khoan-google');
    for (var j = 0; j < cacNut.length; j++) {
        cacNut[j].addEventListener('click', function() {
            thucHienDangNhapGoogle(this.getAttribute('data-ten'), this.getAttribute('data-email'), '');
        });
    }
}

function thucHienDangNhapGoogle(hoTen, email, anhDaiDien) {
    var emailChuan = String(email || '').trim().toLowerCase();
    if (!emailChuan || emailChuan.indexOf('@') < 1) {
        hienThiThongBao('Địa chỉ email Google không hợp lệ!', 'danger');
        return;
    }
    damBaoTaiKhoanQuanTri();
    if (typeof EMAIL_QUAN_TRI_MAC_DINH === 'string' && emailChuan === EMAIL_QUAN_TRI_MAC_DINH.toLowerCase()) {
        hienThiThongBao('Tài khoản Quản trị viên không được phép đăng nhập qua Google tại cổng học viên!', 'danger');
        return;
    }

    var ketQuaDoc = docDuLieuJSONCoTrangThai('EDU_USERS', true);
    var danhSach = ketQuaDoc.duLieu.slice();
    var taiKhoan = null;
    var viTriTaiKhoan = -1;

    for (var i = 0; i < danhSach.length; i++) {
        if (danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() === emailChuan) {
            taiKhoan = danhSach[i];
            viTriTaiKhoan = i;
            break;
        }
    }

    if (taiKhoan && taiKhoan.role === 'admin') {
        hienThiThongBao('Tài khoản Quản trị viên không được phép đăng nhập qua Google tại cổng học viên!', 'danger');
        return;
    }
    if (taiKhoan && taiKhoan.status === 'locked') {
        hienThiThongBao('Tài khoản này đang bị tạm khóa bởi Quản trị viên. Không thể đăng nhập.', 'danger');
        return;
    }

    var laTaiKhoanMoi = false;
    var tenTuGoogle = String(hoTen || '').trim();
    if (!taiKhoan) {
        laTaiKhoanMoi = true;
        taiKhoan = {
            id: taoMaDuyNhat('USR_', danhSach, 'id'),
            fullName: tenTuGoogle || emailChuan.split('@')[0],
            email: emailChuan,
            phone: '',
            address: '',
            avatar: anhDaiDien || '',
            authProvider: 'google',
            googleLinked: true,
            hasPassword: false,
            password: '',
            role: 'user',
            status: 'active',
            createdAt: new Date().toLocaleDateString('vi-VN')
        };
        danhSach.push(taiKhoan);
        luuDuLieuJSON('EDU_USERS', danhSach);
    } else {
        var canCapNhatTaiKhoan = false;
        if (!taiKhoan.googleLinked) {
            taiKhoan.googleLinked = true;
            canCapNhatTaiKhoan = true;
        }
        if (anhDaiDien && !taiKhoan.avatar) {
            taiKhoan.avatar = anhDaiDien;
            canCapNhatTaiKhoan = true;
        }
        if (typeof taiKhoan.hasPassword === 'undefined') {
            taiKhoan.hasPassword = Boolean(taiKhoan.password);
            canCapNhatTaiKhoan = true;
        }
        if (canCapNhatTaiKhoan && viTriTaiKhoan >= 0) {
            danhSach[viTriTaiKhoan] = taiKhoan;
            luuDuLieuJSON('EDU_USERS', danhSach);
        }
    }

    luuTaiKhoanGoogle({ fullName: taiKhoan.fullName, email: taiKhoan.email });
    var phien = {
        id: taiKhoan.id,
        fullName: taiKhoan.fullName,
        email: taiKhoan.email,
        phone: taiKhoan.phone || '',
        address: taiKhoan.address || '',
        avatar: taiKhoan.avatar || anhDaiDien || '',
        role: 'user',
        createdAt: taiKhoan.createdAt || '',
        rememberSession: true
    };
    themHoacCapNhatPhienNguoiDung(phien);
    var soLoc = locBoKhoaHocDaSoHuuKhoiGio();
    var ghiChu = soLoc > 0 ? (' (Đã lọc ' + soLoc + ' khóa học đã sở hữu).') : '';
    var thongDiep = laTaiKhoanMoi
        ? ('Đã tạo tài khoản và đăng nhập Google thành công! Chào mừng ' + phien.fullName + '.')
        : ('Đăng nhập Google thành công! Chào mừng ' + phien.fullName + ' quay lại.' + ghiChu);
    luuThongBaoChoChuyenTrang(thongDiep, 'success');
    var duongDanQuayLai = layVaXoaDuongDanQuayLai();
    window.location.href = duongDanQuayLai ? duongDanQuayLai : layDuongDanTrang('index.html');
}
