/*
  TỆP: src/js/courses.js
  VAI TRÒ: Điều khiển Trang Danh sách khóa học (courses.html).
  CHỨC NĂNG CHÍNH:
    - Lọc khóa học theo từ khóa không dấu, danh mục, trình độ, khoảng giá và nhóm ưu đãi.
    - Sắp xếp linh hoạt và phân trang mượt mà trên dữ liệu thực tế từ localStorage.
*/

var SO_KHOA_HOC_MOI_TRANG = 9;
var trangHienTai = 1;
var danhSachDaLocHienTai = [];
var nhomLocDangChon = 'ALL';

document.addEventListener('DOMContentLoaded', function() {
    capNhatHuyHieuGioHang();
    dongBoDanhMucBoLoc();

    var danhMucTuUrl = layGiaTriThamSoUrl('category');
    var boLocDanhMuc = document.getElementById('bo-loc-danh-muc');
    if (danhMucTuUrl && boLocDanhMuc) {
        var chuanDM = danhMucTuUrl.trim().toLowerCase();
        for (var optIdx = 0; optIdx < boLocDanhMuc.options.length; optIdx++) {
            if (String(boLocDanhMuc.options[optIdx].value || '').trim().toLowerCase() === chuanDM) {
                boLocDanhMuc.value = boLocDanhMuc.options[optIdx].value;
                break;
            }
        }
    }
    var tuKhoaTuUrl = layGiaTriThamSoUrl('q');
    var oTimKiemUrl = document.getElementById('o-tim-kiem-khoa-hoc');
    var oTimKiemMenu = document.getElementById('o-tim-kiem-toan-cuc');
    if (tuKhoaTuUrl && oTimKiemUrl) {
        oTimKiemUrl.value = tuKhoaTuUrl;
    }
    if (tuKhoaTuUrl && oTimKiemMenu) {
        oTimKiemMenu.value = tuKhoaTuUrl;
    }
    var nhomTuUrl = layGiaTriThamSoUrl('group');
    if (nhomTuUrl === 'featured' || nhomTuUrl === 'trending' || nhomTuUrl === 'promo' || nhomTuUrl === 'new') {
        nhomLocDangChon = nhomTuUrl;
        capNhatTrangThaiNutNhomLoc();
    }

    apDungBoLocKhoaHoc();
    ganSuKienBoLocKhoaHoc();
    ganSuKienDanhSachKhoaHoc();
});

function ganSuKienDanhSachKhoaHoc() {
    var khungDanhSach = document.getElementById('danh-sach-khoa-hoc');
    if (khungDanhSach) {
        khungDanhSach.addEventListener('click', function(e) {
            var nutYeuThich = e.target.closest('.nut-yeu-thich-danh-sach');
            if (nutYeuThich) {
                var maKhoaHoc = nutYeuThich.getAttribute('data-ma-khoa-hoc');
                if (maKhoaHoc) {
                    xuLyNutYeuThichChung(maKhoaHoc, nutYeuThich);
                }
                return;
            }

            var nutThemGio = e.target.closest('.nut-them-gio-danh-sach');
            if (nutThemGio) {
                var maThem = nutThemGio.getAttribute('data-ma-khoa-hoc');
                if (maThem) {
                    xuLyThemGioHangDanhSach(maThem);
                }
                return;
            }

            var lienKetChiTiet = e.target.closest('.lien-ket-dem-click-danh-sach');
            if (lienKetChiTiet) {
                var maClick = lienKetChiTiet.getAttribute('data-ma-khoa-hoc');
                if (maClick) {
                    tangLuotClickKhoaHoc(maClick);
                }
            }
        });
    }

    var thanhPhanTrang = document.getElementById('thanh-phan-trang-khoa-hoc');
    if (thanhPhanTrang) {
        thanhPhanTrang.addEventListener('click', function(e) {
            var nutTrang = e.target.closest('.nut-chuyen-trang');
            if (nutTrang) {
                e.preventDefault();
                var soTrang = Number(nutTrang.getAttribute('data-trang'));
                if (soTrang >= 1) {
                    trangHienTai = soTrang;
                    hienThiDanhSachKhoaHoc(danhSachDaLocHienTai);
                }
            }
        });
    }
}

function ganSuKienBoLocKhoaHoc() {
    var oTimKiem = document.getElementById('o-tim-kiem-khoa-hoc');
    var nutTimKiem = document.getElementById('nut-tim-kiem-khoa-hoc');
    var boLocDanhMuc = document.getElementById('bo-loc-danh-muc');
    var boLocTrinhDo = document.getElementById('bo-loc-trinh-do');
    var boLocMucGia = document.getElementById('bo-loc-muc-gia');
    var boLocSapXep = document.getElementById('bo-loc-sap-xep');
    var nutDatLai = document.getElementById('nut-dat-lai-bo-loc');

    if (nutTimKiem) {
        nutTimKiem.addEventListener('click', function() {
            trangHienTai = 1;
            apDungBoLocKhoaHoc();
            var vungKH = document.getElementById('vung-tim-kiem-trang-khoa-hoc');
            if (vungKH) {
                vungKH.classList.remove('dang-mo-goi-y-trang-kh');
                var kg = vungKH.querySelector('.khung-goi-y-tim-kiem');
                if (kg) kg.classList.add('d-none');
            }
        });
    }
    if (oTimKiem) {
        var locKhoaHocTre = typeof chongGoiLienTuc === 'function'
            ? chongGoiLienTuc(function() {
                trangHienTai = 1;
                apDungBoLocKhoaHoc();
            }, 150)
            : function() {
                trangHienTai = 1;
                apDungBoLocKhoaHoc();
            };
        oTimKiem.addEventListener('input', function() {
            locKhoaHocTre();
            var oMenu = document.getElementById('o-tim-kiem-toan-cuc');
            if (oMenu && oMenu.value !== oTimKiem.value) {
                oMenu.value = oTimKiem.value;
                var nutXoaMenu = document.getElementById('nut-xoa-nhanh-tim-kiem-menu');
                if (nutXoaMenu) nutXoaMenu.classList.toggle('d-none', oMenu.value.trim() === '');
            }
        });
        var vungNeoKH = document.getElementById('vung-tim-kiem-trang-khoa-hoc') || oTimKiem.parentElement;
        if (typeof ganGoiYTimKiemTuDong === 'function' && vungNeoKH) {
            ganGoiYTimKiemTuDong(oTimKiem, vungNeoKH);
        }
    }
    if (boLocDanhMuc) boLocDanhMuc.addEventListener('change', function() { trangHienTai = 1; apDungBoLocKhoaHoc(); });
    if (boLocTrinhDo) boLocTrinhDo.addEventListener('change', function() { trangHienTai = 1; apDungBoLocKhoaHoc(); });
    if (boLocMucGia) boLocMucGia.addEventListener('change', function() { trangHienTai = 1; apDungBoLocKhoaHoc(); });
    if (boLocSapXep) boLocSapXep.addEventListener('change', function() { trangHienTai = 1; apDungBoLocKhoaHoc(); });

    var nutGiongNoi = document.getElementById('nut-tim-kiem-giong-noi-khoa-hoc');
    if (nutGiongNoi && oTimKiem) {
        nutGiongNoi.addEventListener('click', function() {
            khoiChayTimKiemGiongNoi(oTimKiem, nutGiongNoi, function() {
                trangHienTai = 1;
                apDungBoLocKhoaHoc();
            });
        });
    }

    var cacNutNhom = document.querySelectorAll('.nut-loc-nhom-khoa-hoc');
    for (var g = 0; g < cacNutNhom.length; g++) {
        cacNutNhom[g].addEventListener('click', function() {
            nhomLocDangChon = this.getAttribute('data-nhom-loc') || 'ALL';
            capNhatTrangThaiNutNhomLoc();
            trangHienTai = 1;
            apDungBoLocKhoaHoc();
        });
    }

    if (nutDatLai) {
        nutDatLai.addEventListener('click', function() {
            oTimKiem.value = '';
            var oMenu = document.getElementById('o-tim-kiem-toan-cuc');
            if (oMenu) oMenu.value = '';
            var nxKH = document.getElementById('nut-xoa-nhanh-tim-kiem-khoa-hoc');
            if (nxKH) nxKH.classList.add('d-none');
            var nxMenu = document.getElementById('nut-xoa-nhanh-tim-kiem-menu');
            if (nxMenu) nxMenu.classList.add('d-none');
            boLocDanhMuc.value = 'ALL';
            if (boLocTrinhDo) boLocTrinhDo.value = 'ALL';
            boLocMucGia.value = 'ALL';
            boLocSapXep.value = 'DEFAULT';
            nhomLocDangChon = 'ALL';
            capNhatTrangThaiNutNhomLoc();
            trangHienTai = 1;
            if (window.history && typeof window.history.replaceState === 'function' && window.location.search) {
                window.history.replaceState({}, '', window.location.pathname);
            }
            apDungBoLocKhoaHoc();
            hienThiThongBao('Đã đặt lại bộ lọc khóa học!', 'info');
        });
    }
}

function apDungBoLocKhoaHoc() {
    var tuKhoa = boDauTiengViet(document.getElementById('o-tim-kiem-khoa-hoc').value);
    var danhMuc = document.getElementById('bo-loc-danh-muc').value;
    var boLocTrinhDo = document.getElementById('bo-loc-trinh-do');
    var trinhDo = boLocTrinhDo ? boLocTrinhDo.value : 'ALL';
    var mucGia = document.getElementById('bo-loc-muc-gia').value;
    var kieuSapXep = document.getElementById('bo-loc-sap-xep').value;

    var tatCaKhoaHoc = layTatCaKhoaHoc();
    var danhSachDaLoc = [];

    for (var i = 0; i < tatCaKhoaHoc.length; i++) {
        var khoaHoc = tatCaKhoaHoc[i];
        if (!kiemTraKhoaHocDangMo(khoaHoc)) {
            continue;
        }
        var maKhoaHocKhongDau = boDauTiengViet(khoaHoc.id || '');
        var tieuDeKhongDau = boDauTiengViet(khoaHoc.title || '');
        var giangVienKhongDau = boDauTiengViet(khoaHoc.instructor || '');
        var danhMucKhongDau = boDauTiengViet(khoaHoc.category || '');

        var khopTuKhoa = (tuKhoa === '') || (maKhoaHocKhongDau.indexOf(tuKhoa) > -1) || (tieuDeKhongDau.indexOf(tuKhoa) > -1) || (giangVienKhongDau.indexOf(tuKhoa) > -1) || (danhMucKhongDau.indexOf(tuKhoa) > -1);
        var khopNhom = true;
        if (nhomLocDangChon === 'featured') {
            khopNhom = true;
        } else if (nhomLocDangChon === 'promo') {
            var gocKM = Number(khoaHoc.originalPrice || 0);
            var banKM = Number(khoaHoc.salePrice || 0);
            var ptKM = (banKM > 0 && gocKM > banKM) ? Math.round(((gocKM - banKM) / gocKM) * 100) : 0;
            var hanKM = khoaHoc.saleEndDate ? Date.parse(khoaHoc.saleEndDate) : NaN;
            khopNhom = (ptKM >= 10) && (isNaN(hanKM) || hanKM >= Date.now());
        } else if (nhomLocDangChon === 'new') {
            var ngayPhatHanh = khoaHoc.publishedAt || khoaHoc.createdAt || '';
            var tsPhatHanh = ngayPhatHanh ? Date.parse(ngayPhatHanh) : 0;
            var moc60Ngay = Date.now() - (60 * 24 * 60 * 60 * 1000);
            khopNhom = Boolean(khoaHoc.isNew) || (!isNaN(tsPhatHanh) && tsPhatHanh >= moc60Ngay);
        }
        var khopDanhMuc = (danhMuc === 'ALL') || (khoaHoc.category === danhMuc);
        var khopTrinhDo = (trinhDo === 'ALL') || ((khoaHoc.level || 'Cơ bản') === trinhDo);

        var khopGia = true;
        if (mucGia === 'FREE') {
            khopGia = Number(khoaHoc.salePrice) === 0;
        } else if (mucGia === 'UNDER_300') {
            khopGia = khoaHoc.salePrice < 300000;
        } else if (mucGia === '300_TO_450') {
            khopGia = (khoaHoc.salePrice >= 300000 && khoaHoc.salePrice <= 450000);
        } else if (mucGia === 'OVER_450') {
            khopGia = khoaHoc.salePrice > 450000;
        }

        if (khopTuKhoa && khopNhom && khopDanhMuc && khopTrinhDo && khopGia) {
            danhSachDaLoc.push(khoaHoc);
        }
    }

    if (kieuSapXep === 'PRICE_ASC') {
        danhSachDaLoc.sort(function(a, b) { return a.salePrice - b.salePrice; });
    } else if (kieuSapXep === 'PRICE_DESC') {
        danhSachDaLoc.sort(function(a, b) { return b.salePrice - a.salePrice; });
    } else if (kieuSapXep === 'RATING_DESC') {
        danhSachDaLoc.sort(function(a, b) { return Number(b.rating || 0) - Number(a.rating || 0); });
    } else if (nhomLocDangChon === 'trending' && typeof taoBanDoTuongTac30Ngay === 'function') {
        var tt30 = taoBanDoTuongTac30Ngay();
        danhSachDaLoc.sort(function(a, b) {
            var dA = (Number(tt30.xem[a.id] || 0) * 1) + (Number(tt30.thich[a.id] || 0) * 3) + (Number(tt30.gio[a.id] || 0) * 5);
            var dB = (Number(tt30.xem[b.id] || 0) * 1) + (Number(tt30.thich[b.id] || 0) * 3) + (Number(tt30.gio[b.id] || 0) * 5);
            if (dB !== dA) return dB - dA;
            return (Number(b.views || 0) + Number(b.clicks || 0)) - (Number(a.views || 0) + Number(a.clicks || 0));
        });
    } else if (nhomLocDangChon === 'promo') {
        danhSachDaLoc.sort(function(a, b) {
            var ptA = (Number(a.salePrice) > 0 && Number(a.originalPrice) > Number(a.salePrice)) ? Math.round(((a.originalPrice - a.salePrice) / a.originalPrice) * 100) : 0;
            var ptB = (Number(b.salePrice) > 0 && Number(b.originalPrice) > Number(b.salePrice)) ? Math.round(((b.originalPrice - b.salePrice) / b.originalPrice) * 100) : 0;
            if (ptB !== ptA) return ptB - ptA;
            return Number(b.purchases || b.students || 0) - Number(a.purchases || a.students || 0);
        });
    } else if (nhomLocDangChon === 'new') {
        danhSachDaLoc.sort(function(a, b) {
            var tA = Date.parse(a.publishedAt || a.createdAt || '') || 0;
            var tB = Date.parse(b.publishedAt || b.createdAt || '') || 0;
            return tB - tA;
        });
    } else if (nhomLocDangChon === 'featured' || nhomLocDangChon === 'ALL') {
        danhSachDaLoc = sapXepTuDongKhoaHoc(danhSachDaLoc);
    }

    danhSachDaLocHienTai = danhSachDaLoc;
    hienThiDanhSachKhoaHoc(danhSachDaLoc);
}

// Tự động xếp hạng: lượt mua thật → điểm sao → số đánh giá → lượt xem → khóa Admin gắn nổi bật → thứ tự gốc
function sapXepTuDongKhoaHoc(danhSach) {
    if (typeof tinhChiSoMotKhoaHoc !== 'function' || typeof locNhomNoiBatTrangChu !== 'function') {
        return danhSach;
    }
    var demMuaMap = (typeof taoBanDoDonHangHopLeTheoKhoa === 'function' && typeof layTatCaDonHang === 'function') ? taoBanDoDonHangHopLeTheoKhoa(layTatCaDonHang()) : {};
    var danhGiaMap = (typeof taoBanDoDanhGiaTheoKhoa === 'function' && typeof layTatCaDanhGia === 'function') ? taoBanDoDanhGiaTheoKhoa(layTatCaDanhGia()) : {};
    var tt30 = (typeof taoBanDoTuongTac30Ngay === 'function') ? taoBanDoTuongTac30Ngay() : { xem: {}, thich: {}, gio: {} };
    var dsChiSo = [];
    var i;
    for (i = 0; i < danhSach.length; i++) {
        dsChiSo.push(tinhChiSoMotKhoaHoc(danhSach[i], i, demMuaMap, danhGiaMap, tt30));
    }
    var daSap = locNhomNoiBatTrangChu(dsChiSo);
    var ketQua = [];
    for (i = 0; i < daSap.length; i++) {
        ketQua.push(daSap[i].khoaHoc);
    }
    return ketQua;
}

function hienThiDanhSachKhoaHoc(danhSachKhoaHoc) {
    var khungDanhSach = document.getElementById('danh-sach-khoa-hoc');
    var nhanKetQua = document.getElementById('so-ket-qua-khoa-hoc');
    var thanhPhanTrang = document.getElementById('thanh-phan-trang-khoa-hoc');
    if (!khungDanhSach) {
        return;
    }

    var tongSoTrang = Math.ceil(danhSachKhoaHoc.length / SO_KHOA_HOC_MOI_TRANG);
    if (tongSoTrang < 1) tongSoTrang = 1;
    if (trangHienTai > tongSoTrang) trangHienTai = tongSoTrang;

    if (nhanKetQua) {
        nhanKetQua.textContent = 'Hiển thị ' + danhSachKhoaHoc.length + ' khóa học phù hợp (Trang ' + trangHienTai + '/' + tongSoTrang + ')';
    }

    if (danhSachKhoaHoc.length === 0) {
        var maHTMLRong = '';
        maHTMLRong += '<div class="alert alert-light border text-center py-4 mb-0">';
        maHTMLRong += '  <p class="mb-0 text-muted">Không tìm thấy khóa học nào khớp với bộ lọc của bạn.</p>';
        maHTMLRong += '</div>';
        khungDanhSach.innerHTML = maHTMLRong;
        if (thanhPhanTrang) thanhPhanTrang.innerHTML = '';
        return;
    }

    var viTriBatDau = (trangHienTai - 1) * SO_KHOA_HOC_MOI_TRANG;
    var viTriKetThuc = viTriBatDau + SO_KHOA_HOC_MOI_TRANG;
    var danhSachTrang = danhSachKhoaHoc.slice(viTriBatDau, viTriKetThuc);

    var maHTML = '';
    for (var i = 0; i < danhSachTrang.length; i++) {
        maHTML += taoMaHTMLTheKhoaHoc(danhSachTrang[i], 'danh-sach');
    }
    khungDanhSach.innerHTML = maHTML;

    if (thanhPhanTrang) {
        if (tongSoTrang <= 1) {
            thanhPhanTrang.innerHTML = '';
        } else {
            var maTrang = '';
            for (var p = 1; p <= tongSoTrang; p++) {
                var lopActive = (p === trangHienTai) ? ' active' : '';
                maTrang += '<li class="page-item' + lopActive + '"><a class="page-link nut-chuyen-trang" href="#" data-trang="' + p + '">' + p + '</a></li>';
            }
            thanhPhanTrang.innerHTML = maTrang;
        }
    }
}

function xuLyThemGioHangDanhSach(maKhoaHoc) {
    tangLuotClickKhoaHoc(maKhoaHoc);
    var ketQua = themVaoGio(maKhoaHoc, 1);
    hienThiThongBao(ketQua.message, ketQua.success ? 'success' : 'warning');
    apDungBoLocKhoaHoc();
}

function dongBoDanhMucBoLoc() {
    var boLocDanhMuc = document.getElementById('bo-loc-danh-muc');
    if (!boLocDanhMuc) {
        return;
    }
    var giaTriCu = boLocDanhMuc.value || 'ALL';
    var dsDanhMucMo = typeof layDanhMucDangMo === 'function' ? layDanhMucDangMo() : [];
    var tatCaKhoaHoc = layTatCaKhoaHoc();
    var danhMucDaCo = {};
    var danhSachTen = [];
    var i;

    for (i = 0; i < dsDanhMucMo.length; i++) {
        var tenDM = dsDanhMucMo[i] && dsDanhMucMo[i].name ? String(dsDanhMucMo[i].name).trim() : '';
        if (tenDM && !danhMucDaCo[tenDM]) {
            danhMucDaCo[tenDM] = true;
            danhSachTen.push(tenDM);
        }
    }
    for (i = 0; i < tatCaKhoaHoc.length; i++) {
        if (!kiemTraKhoaHocDangMo(tatCaKhoaHoc[i])) continue;
        var dm = tatCaKhoaHoc[i].category ? String(tatCaKhoaHoc[i].category).trim() : '';
        if (dm && !danhMucDaCo[dm]) {
            danhMucDaCo[dm] = true;
            danhSachTen.push(dm);
        }
    }

    boLocDanhMuc.innerHTML = '';
    var optAll = document.createElement('option');
    optAll.value = 'ALL';
    optAll.textContent = 'Tất cả danh mục';
    boLocDanhMuc.appendChild(optAll);

    for (i = 0; i < danhSachTen.length; i++) {
        var tuyChon = document.createElement('option');
        tuyChon.value = danhSachTen[i];
        tuyChon.textContent = danhSachTen[i];
        boLocDanhMuc.appendChild(tuyChon);
    }

    boLocDanhMuc.value = danhMucDaCo[giaTriCu] ? giaTriCu : 'ALL';
}

function capNhatTrangThaiNutNhomLoc() {
    var cacNut = document.querySelectorAll('.nut-loc-nhom-khoa-hoc');
    for (var i = 0; i < cacNut.length; i++) {
        var nhom = cacNut[i].getAttribute('data-nhom-loc');
        cacNut[i].classList.remove('btn-primary', 'btn-warning', 'btn-danger', 'btn-success', 'text-dark', 'btn-outline-primary', 'btn-outline-warning', 'btn-outline-danger', 'btn-outline-success');
        if (nhom === nhomLocDangChon) {
            if (nhom === 'trending') cacNut[i].classList.add('btn-warning', 'text-dark');
            else if (nhom === 'promo') cacNut[i].classList.add('btn-danger');
            else if (nhom === 'new') cacNut[i].classList.add('btn-success');
            else cacNut[i].classList.add('btn-primary');
        } else {
            if (nhom === 'trending') cacNut[i].classList.add('btn-outline-warning');
            else if (nhom === 'promo') cacNut[i].classList.add('btn-outline-danger');
            else if (nhom === 'new') cacNut[i].classList.add('btn-outline-success');
            else cacNut[i].classList.add('btn-outline-primary');
        }
    }
}

function capNhatGiaoDienKhiDongBoTab(khoaThayDoi) {
    if (khoaThayDoi === 'khoaHoc' || String(khoaThayDoi).indexOf('yeuThich') === 0 || khoaThayDoi === 'danhMuc') {
        if (typeof dongBoDanhMucBoLoc === 'function') {
            dongBoDanhMucBoLoc();
        }
        apDungBoLocKhoaHoc();
    }
}
