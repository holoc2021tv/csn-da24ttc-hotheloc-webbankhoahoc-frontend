/*
  TỆP: src/js/login.js
  VAI TRÒ: Xử lý đăng nhập Học viên và khôi phục mật khẩu OTP (login.html).
  CHỨC NĂNG CHÍNH:
    - Chặn tài khoản Quản trị đăng nhập nhầm tại cổng học viên; xác thực mật khẩu và mã Captcha.
    - Lưu phiên học viên vào localStorage (user), tự gộp giỏ hàng khách và hỗ trợ khôi phục mật khẩu qua EmailJS OTP.
*/

var maXacThucDangNhapHienTai = '';

function laCheDoThemTaiKhoan() {
    return layGiaTriThamSoUrl('mode') === 'add';
}

document.addEventListener('DOMContentLoaded', function() {
    if (typeof ganSuKienAnHienMatKhau === 'function') {
        ganSuKienAnHienMatKhau();
    }
    var phienHienTai = layNguoiDungHienTai();
    if (phienHienTai && phienHienTai.email && !laCheDoThemTaiKhoan()) {
        window.location.replace(layDuongDanTrang('index.html'));
        return;
    }
    if (phienHienTai && phienHienTai.email && laCheDoThemTaiKhoan()) {
        var cacLienKetDangKy = document.querySelectorAll('a[href="register.html"]');
        for (var idxDk = 0; idxDk < cacLienKetDangKy.length; idxDk++) {
            cacLienKetDangKy[idxDk].setAttribute('href', 'register.html?mode=add');
        }
    }
    damBaoTaiKhoanQuanTri();
    taoMaXacThucDangNhap();
    ganSuKienBieuMauDangNhap();
    ganSuKienQuenMatKhau();
});

function taoMaXacThucDangNhap() {
    maXacThucDangNhapHienTai = taoMaCaptcha(5);
    var phanTuHienThi = document.getElementById('hien-thi-ma-xac-thuc-dang-nhap');
    if (phanTuHienThi) {
        phanTuHienThi.textContent = maXacThucDangNhapHienTai;
    }
}

function ganSuKienBieuMauDangNhap() {
    var bieuMauDangNhap = document.getElementById('bieu-mau-dang-nhap');
    var nutDoiMa = document.getElementById('nut-doi-ma-xac-thuc-dang-nhap');
    var oNhapMaXacThuc = document.getElementById('o-nhap-ma-xac-thuc-dang-nhap');

    if (nutDoiMa) {
        nutDoiMa.addEventListener('click', function() {
            taoMaXacThucDangNhap();
            if (oNhapMaXacThuc) {
                oNhapMaXacThuc.value = '';
                oNhapMaXacThuc.focus();
            }
        });
    }

    if (!bieuMauDangNhap) {
        return;
    }

    bieuMauDangNhap.addEventListener('submit', function(e) {
        e.preventDefault();

        var email = document.getElementById('email-dang-nhap').value.trim();
        var matKhau = document.getElementById('mat-khau-dang-nhap').value;
        var maDaNhap = oNhapMaXacThuc ? oNhapMaXacThuc.value.trim().toUpperCase() : '';

        if (maDaNhap !== maXacThucDangNhapHienTai) {
            hienThiThongBao('Mã xác thực Captcha không chính xác! Vui lòng nhập lại.', 'danger');
            taoMaXacThucDangNhap();
            if (oNhapMaXacThuc) {
                oNhapMaXacThuc.value = '';
                oNhapMaXacThuc.focus();
            }
            return;
        }

        damBaoTaiKhoanQuanTri();
        var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
        if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
            hienThiThongBao('Dữ liệu tài khoản trong LocalStorage đang bị lỗi định dạng JSON.', 'danger');
            return;
        }

        var danhSachNguoiDung = ketQuaDoc.duLieu;
        var nguoiDungTheoEmail = null;
        var nguoiDungKhop = null;
        for (var i = 0; i < danhSachNguoiDung.length; i++) {
            if (danhSachNguoiDung[i] && typeof danhSachNguoiDung[i].email === 'string' && danhSachNguoiDung[i].email.toLowerCase() === email.toLowerCase()) {
                nguoiDungTheoEmail = danhSachNguoiDung[i];
                if (danhSachNguoiDung[i].password && danhSachNguoiDung[i].password === matKhau) {
                    nguoiDungKhop = danhSachNguoiDung[i];
                }
                break;
            }
        }

        if (nguoiDungTheoEmail && !nguoiDungKhop && nguoiDungTheoEmail.role !== 'admin' && nguoiDungTheoEmail.authProvider === 'google' && (nguoiDungTheoEmail.hasPassword === false || !nguoiDungTheoEmail.password)) {
            hienThiThongBao('Tài khoản này được tạo qua Google và chưa có mật khẩu riêng. Vui lòng chọn "Tiếp tục với Google" hoặc dùng "Quên mật khẩu" để thiết lập mật khẩu.', 'warning');
            taoMaXacThucDangNhap();
            return;
        }

        if (nguoiDungKhop) {
            if (nguoiDungKhop.role === 'admin' || nguoiDungKhop.email.toLowerCase() === EMAIL_QUAN_TRI_MAC_DINH) {
                hienThiThongBao('Email hoặc mật khẩu không chính xác! Vui lòng kiểm tra lại.', 'danger');
                taoMaXacThucDangNhap();
                return;
            }

            if (nguoiDungKhop.status === 'locked') {
                hienThiThongBao('Tài khoản này đang bị tạm khóa bởi Quản trị viên. Không thể đăng nhập.', 'danger');
                taoMaXacThucDangNhap();
                return;
            }

            var nguoiDungHienTai = {
                id: nguoiDungKhop.id,
                fullName: nguoiDungKhop.fullName,
                email: nguoiDungKhop.email,
                phone: nguoiDungKhop.phone || '',
                address: nguoiDungKhop.address || '',
                avatar: nguoiDungKhop.avatar || '',
                role: 'user',
                createdAt: nguoiDungKhop.createdAt || ''
            };

            if (!themHoacCapNhatPhienNguoiDung(nguoiDungHienTai)) {
                hienThiThongBao('Không thể lưu phiên đăng nhập vào trình duyệt (bộ nhớ đầy hoặc bị chặn).', 'danger');
                return;
            }

            locBoKhoaHocDaSoHuuKhoiGio();

            luuThongBaoChoChuyenTrang('Đăng nhập thành công! Chào mừng học viên ' + nguoiDungKhop.fullName + ' quay trở lại.', 'success');
            var duongDanQuayLai = layVaXoaDuongDanQuayLai();
            window.location.href = duongDanQuayLai ? duongDanQuayLai : layDuongDanTrang('index.html');
        } else {
            hienThiThongBao('Email hoặc mật khẩu không chính xác! Vui lòng kiểm tra lại.', 'danger');
            taoMaXacThucDangNhap();
            if (oNhapMaXacThuc) {
                oNhapMaXacThuc.value = '';
            }
            document.getElementById('mat-khau-dang-nhap').value = '';
            document.getElementById('mat-khau-dang-nhap').focus();
        }
    });
}

// Cấu hình EmailJS miễn phí để gửi mã OTP thật qua Email (điền 3 mã từ trang quản trị EmailJS của bạn)
var CAU_HINH_EMAILJS_OTP = {
    serviceId: 'service_8enivcp',
    templateId: 'template_ki8p6tl',
    publicKey: 'uZ-XX8FImo2f0sVzD'
};

var phienOtpQuenMatKhau = {
    email: '',
    fullName: '',
    code: '',
    expiresAt: 0,
    attempts: 0,
    verified: false,
    timerId: null
};

function sinhMaOtp6So() {
    var ma = '';
    for (var i = 0; i < 6; i++) {
        ma += String(Math.floor(Math.random() * 10));
    }
    return ma;
}

function guiEmailOtpQuaEmailJS(emailNhan, tenNhan, maOtp) {
    if (!CAU_HINH_EMAILJS_OTP.serviceId || !CAU_HINH_EMAILJS_OTP.templateId || !CAU_HINH_EMAILJS_OTP.publicKey) {
        return Promise.reject(new Error('Chưa cấu hình khóa EmailJS (serviceId, templateId, publicKey) trong tệp src/js/login.js.'));
    }
    var hanSuDung = new Date(Date.now() + 2 * 60 * 1000);
    var gioHetHan = ('0' + hanSuDung.getHours()).slice(-2) + ':' + ('0' + hanSuDung.getMinutes()).slice(-2);
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            service_id: CAU_HINH_EMAILJS_OTP.serviceId,
            template_id: CAU_HINH_EMAILJS_OTP.templateId,
            user_id: CAU_HINH_EMAILJS_OTP.publicKey,
            template_params: {
                email: emailNhan,
                to_email: emailNhan,
                user_email: emailNhan,
                reply_to: emailNhan,
                to_name: tenNhan || 'Học viên',
                user_name: tenNhan || 'Học viên',
                otp_code: maOtp,
                passcode: maOtp,
                time: gioHetHan,
                expire_minutes: '2',
                app_name: 'EduCourses'
            }
        })
    }).then(function(res) {
        if (!res.ok) {
            return res.text().then(function(txt) {
                throw new Error(txt || ('Lỗi máy chủ EmailJS (' + res.status + ')'));
            });
        }
        return true;
    });
}

function chuyenBuocQuenMatKhau(buoc) {
    var b1 = document.getElementById('bieu-mau-qmk-buoc-1');
    var b2 = document.getElementById('bieu-mau-qmk-buoc-2');
    var b3 = document.getElementById('bieu-mau-qmk-buoc-3');
    if (b1) b1.classList.toggle('d-none', buoc !== 1);
    if (b2) b2.classList.toggle('d-none', buoc !== 2);
    if (b3) b3.classList.toggle('d-none', buoc !== 3);

    var cacBuoc = document.querySelectorAll('.buoc-qmk-item');
    for (var i = 0; i < cacBuoc.length; i++) {
        var so = Number(cacBuoc[i].getAttribute('data-buoc-qmk'));
        cacBuoc[i].classList.toggle('active', so === buoc);
        cacBuoc[i].classList.toggle('completed', so < buoc);
    }
}

function dungDemNguocOtp() {
    if (phienOtpQuenMatKhau.timerId) {
        clearInterval(phienOtpQuenMatKhau.timerId);
        phienOtpQuenMatKhau.timerId = null;
    }
}

function batDauDemNguocOtp(giay) {
    dungDemNguocOtp();
    var oDem = document.getElementById('dem-nguoc-otp-qmk');
    var nutGuiLai = document.getElementById('nut-gui-lai-otp-qmk');
    var conLai = giay;
    var choGuiLai = Math.min(45, giay);
    if (oDem) oDem.textContent = conLai + 's';
    if (nutGuiLai) {
        nutGuiLai.disabled = true;
        nutGuiLai.textContent = 'Gửi lại sau ' + choGuiLai + 's';
    }

    phienOtpQuenMatKhau.timerId = setInterval(function() {
        conLai -= 1;
        if (choGuiLai > 0) choGuiLai -= 1;
        if (nutGuiLai) {
            if (choGuiLai <= 0) {
                nutGuiLai.disabled = false;
                nutGuiLai.textContent = 'Gửi lại mã';
            } else {
                nutGuiLai.textContent = 'Gửi lại sau ' + choGuiLai + 's';
            }
        }
        if (conLai <= 0) {
            dungDemNguocOtp();
            if (oDem) oDem.textContent = 'Hết hạn';
            if (nutGuiLai) {
                nutGuiLai.disabled = false;
                nutGuiLai.textContent = 'Gửi lại mã';
            }
        } else {
            if (oDem) oDem.textContent = conLai + 's';
        }
    }, 1000);
}

function xoaTrangCacOOtp() {
    var cacO = document.querySelectorAll('.o-nhap-otp-qmk');
    for (var i = 0; i < cacO.length; i++) {
        cacO[i].value = '';
    }
    if (cacO.length > 0) cacO[0].focus();
}

function layChuoiOtpDaNhap() {
    var cacO = document.querySelectorAll('.o-nhap-otp-qmk');
    var kq = '';
    for (var i = 0; i < cacO.length; i++) {
        kq += (cacO[i].value || '').trim();
    }
    return kq;
}

function datLaiPhienQuenMatKhau() {
    dungDemNguocOtp();
    phienOtpQuenMatKhau.email = '';
    phienOtpQuenMatKhau.fullName = '';
    phienOtpQuenMatKhau.code = '';
    phienOtpQuenMatKhau.expiresAt = 0;
    phienOtpQuenMatKhau.attempts = 0;
    phienOtpQuenMatKhau.verified = false;
    var b1 = document.getElementById('bieu-mau-qmk-buoc-1');
    var b3 = document.getElementById('bieu-mau-qmk-buoc-3');
    if (b1) b1.reset();
    if (b3) b3.reset();
    xoaTrangCacOOtp();
    capNhatThanhDoManhMatKhau('');
    chuyenBuocQuenMatKhau(1);
}

function capNhatThanhDoManhMatKhau(mk) {
    var thanh = document.getElementById('thanh-do-manh-mk-qmk');
    var nhan = document.getElementById('nhan-do-manh-mk-qmk');
    if (!thanh || !nhan) return;
    if (!mk) {
        thanh.style.width = '0%';
        thanh.className = 'progress-bar bg-danger';
        nhan.textContent = '';
        return;
    }
    var diem = 0;
    if (mk.length >= 6) diem += 1;
    if (mk.length >= 8) diem += 1;
    if (/[A-Z]/.test(mk) && /[a-z]/.test(mk)) diem += 1;
    if (/[0-9]/.test(mk)) diem += 1;
    if (/[^A-Za-z0-9]/.test(mk)) diem += 1;

    if (diem <= 2) {
        thanh.style.width = '35%';
        thanh.className = 'progress-bar bg-danger';
        nhan.textContent = 'Độ mạnh mật khẩu: Yếu';
    } else if (diem <= 3) {
        thanh.style.width = '70%';
        thanh.className = 'progress-bar bg-warning';
        nhan.textContent = 'Độ mạnh mật khẩu: Trung bình';
    } else {
        thanh.style.width = '100%';
        thanh.className = 'progress-bar bg-success';
        nhan.textContent = 'Độ mạnh mật khẩu: Mạnh';
    }
}

function ganSuKienQuenMatKhau() {
    var nutMo = document.getElementById('nut-mo-quen-mat-khau');
    var hopThoai = document.getElementById('hop-thoai-quen-mat-khau');
    var formB1 = document.getElementById('bieu-mau-qmk-buoc-1');
    var formB2 = document.getElementById('bieu-mau-qmk-buoc-2');
    var formB3 = document.getElementById('bieu-mau-qmk-buoc-3');
    var nutQuayLaiB1 = document.getElementById('nut-quay-lai-buoc-1-qmk');
    var nutGuiLaiOtp = document.getElementById('nut-gui-lai-otp-qmk');
    var oMkMoi = document.getElementById('mat-khau-moi-khoi-phuc');

    if (nutMo && hopThoai) {
        nutMo.addEventListener('click', function() {
            datLaiPhienQuenMatKhau();
            moHopThoai(hopThoai);
        });
        hopThoai.addEventListener('hidden.bs.modal', function() {
            dungDemNguocOtp();
        });
    }

    if (oMkMoi) {
        oMkMoi.addEventListener('input', function() {
            capNhatThanhDoManhMatKhau(this.value);
        });
    }

    // Tự động chuyển ô, lùi ô và hỗ trợ dán 6 số cho các ô OTP
    var cacOOtp = document.querySelectorAll('.o-nhap-otp-qmk');
    for (var idx = 0; idx < cacOOtp.length; idx++) {
        (function(i) {
            cacOOtp[i].addEventListener('input', function() {
                this.value = this.value.replace(/\D/g, '').slice(0, 1);
                if (this.value && i < cacOOtp.length - 1) {
                    cacOOtp[i + 1].focus();
                }
            });
            cacOOtp[i].addEventListener('keydown', function(ev) {
                if (ev.key === 'Backspace' && !this.value && i > 0) {
                    cacOOtp[i - 1].focus();
                }
            });
            cacOOtp[i].addEventListener('paste', function(ev) {
                ev.preventDefault();
                var text = (ev.clipboardData || window.clipboardData).getData('text') || '';
                var digits = text.replace(/\D/g, '').slice(0, 6);
                for (var k = 0; k < cacOOtp.length; k++) {
                    cacOOtp[k].value = digits[k] || '';
                }
                var viTri = Math.min(digits.length, cacOOtp.length - 1);
                cacOOtp[viTri].focus();
            });
        })(idx);
    }

    function thucHienGuiOtp(email, ten, nutBam) {
        var maMoi = sinhMaOtp6So();
        var nhanCu = nutBam ? nutBam.innerHTML : '';
        if (nutBam) {
            nutBam.disabled = true;
            nutBam.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Đang gửi...';
        }
        guiEmailOtpQuaEmailJS(email, ten, maMoi).then(function() {
            phienOtpQuenMatKhau.email = email;
            phienOtpQuenMatKhau.fullName = ten;
            phienOtpQuenMatKhau.code = maMoi;
            phienOtpQuenMatKhau.expiresAt = Date.now() + 120000;
            phienOtpQuenMatKhau.attempts = 0;
            phienOtpQuenMatKhau.verified = false;

            var hienEmail = document.getElementById('hien-thi-email-nhan-otp');
            if (hienEmail) hienEmail.textContent = email;
            chuyenBuocQuenMatKhau(2);
            xoaTrangCacOOtp();
            batDauDemNguocOtp(120);
            if (nutBam && nutBam.id !== 'nut-gui-lai-otp-qmk') {
                nutBam.disabled = false;
                nutBam.innerHTML = nhanCu;
            }
            hienThiThongBao('Đã gửi mã OTP 6 chữ số tới email ' + email + '. Vui lòng kiểm tra Hộp thư đến hoặc mục Thư rác (Spam).', 'success');
        }).catch(function(err) {
            if (nutBam) {
                nutBam.disabled = false;
                nutBam.innerHTML = nhanCu;
            }
            hienThiThongBao('Không thể gửi mã OTP qua Email: ' + (err && err.message ? err.message : 'Lỗi kết nối EmailJS.'), 'danger');
        });
    }

    // Bước 1: Kiểm tra email học viên hợp lệ (chặn tuyệt đối tài khoản Admin)
    if (formB1) {
        formB1.addEventListener('submit', function(e) {
            e.preventDefault();
            var email = document.getElementById('email-quen-mat-khau').value.trim().toLowerCase();
            if (!email) {
                hienThiThongBao('Vui lòng nhập địa chỉ email tài khoản.', 'warning');
                return;
            }

            damBaoTaiKhoanQuanTri();
            var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
            if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
                hienThiThongBao('Dữ liệu tài khoản trong LocalStorage đang bị lỗi định dạng JSON.', 'danger');
                return;
            }

            var taiKhoan = null;
            for (var i = 0; i < ketQuaDoc.duLieu.length; i++) {
                var u = ketQuaDoc.duLieu[i];
                if (u && typeof u.email === 'string' && u.email.toLowerCase() === email) {
                    taiKhoan = u;
                    break;
                }
            }

            if (!taiKhoan) {
                hienThiThongBao('Email này chưa được đăng ký trong hệ thống!', 'danger');
                return;
            }
            if (taiKhoan.role === 'admin' || email === EMAIL_QUAN_TRI_MAC_DINH) {
                hienThiThongBao('Tài khoản Quản trị viên không hỗ trợ đặt lại mật khẩu tại cổng học viên. Vui lòng đổi mật khẩu bên trong Trang quản trị sau khi đăng nhập.', 'warning');
                return;
            }
            if (taiKhoan.status === 'locked') {
                hienThiThongBao('Tài khoản này đang bị tạm khóa. Không thể khôi phục mật khẩu.', 'danger');
                return;
            }

            thucHienGuiOtp(email, taiKhoan.fullName || 'Học viên', document.getElementById('nut-gui-otp-qmk'));
        });
    }

    if (nutQuayLaiB1) {
        nutQuayLaiB1.addEventListener('click', function() {
            dungDemNguocOtp();
            chuyenBuocQuenMatKhau(1);
        });
    }

    if (nutGuiLaiOtp) {
        nutGuiLaiOtp.addEventListener('click', function() {
            if (!phienOtpQuenMatKhau.email) return;
            thucHienGuiOtp(phienOtpQuenMatKhau.email, phienOtpQuenMatKhau.fullName, nutGuiLaiOtp);
        });
    }

    // Bước 2: Xác nhận mã OTP 6 chữ số
    if (formB2) {
        formB2.addEventListener('submit', function(e) {
            e.preventDefault();
            var maNhap = layChuoiOtpDaNhap();
            if (maNhap.length !== 6) {
                hienThiThongBao('Vui lòng nhập đầy đủ 6 chữ số mã OTP.', 'warning');
                return;
            }
            if (!phienOtpQuenMatKhau.code || Date.now() > phienOtpQuenMatKhau.expiresAt) {
                hienThiThongBao('Mã OTP đã hết hiệu lực. Vui lòng bấm Gửi lại mã.', 'danger');
                return;
            }
            if (maNhap !== phienOtpQuenMatKhau.code) {
                phienOtpQuenMatKhau.attempts += 1;
                if (phienOtpQuenMatKhau.attempts >= 5) {
                    phienOtpQuenMatKhau.code = '';
                    dungDemNguocOtp();
                    var nutGuiLai = document.getElementById('nut-gui-lai-otp-qmk');
                    if (nutGuiLai) nutGuiLai.disabled = false;
                    hienThiThongBao('Bạn đã nhập sai OTP quá 5 lần. Mã đã bị hủy, vui lòng gửi lại mã mới.', 'danger');
                } else {
                    hienThiThongBao('Mã OTP không chính xác! Còn ' + (5 - phienOtpQuenMatKhau.attempts) + ' lần thử.', 'danger');
                }
                xoaTrangCacOOtp();
                return;
            }

            phienOtpQuenMatKhau.verified = true;
            phienOtpQuenMatKhau.code = '';
            dungDemNguocOtp();
            chuyenBuocQuenMatKhau(3);
            var oMk = document.getElementById('mat-khau-moi-khoi-phuc');
            if (oMk) oMk.focus();
            hienThiThongBao('Xác thực mã OTP thành công! Hãy đặt mật khẩu mới.', 'success');
        });
    }

    // Bước 3: Lưu mật khẩu mới vào LocalStorage
    if (formB3) {
        formB3.addEventListener('submit', function(e) {
            e.preventDefault();
            if (!phienOtpQuenMatKhau.verified || !phienOtpQuenMatKhau.email) {
                hienThiThongBao('Phiên xác thực OTP không hợp lệ. Vui lòng thực hiện lại từ đầu.', 'danger');
                datLaiPhienQuenMatKhau();
                return;
            }

            var matKhauMoi = document.getElementById('mat-khau-moi-khoi-phuc').value;
            var xacNhanMk = document.getElementById('xac-nhan-mat-khau-moi-khoi-phuc').value;

            if (matKhauMoi.length < 6) {
                hienThiThongBao('Mật khẩu mới phải có tối thiểu 6 ký tự.', 'warning');
                return;
            }
            if (matKhauMoi !== xacNhanMk) {
                hienThiThongBao('Xác nhận mật khẩu mới chưa khớp!', 'danger');
                return;
            }

            damBaoTaiKhoanQuanTri();
            var ketQuaDoc = docDuLieuJSONCoTrangThai(KHOA_LUU_TAI_KHOAN, true);
            if (ketQuaDoc.tonTai && !ketQuaDoc.hopLe) {
                hienThiThongBao('Dữ liệu tài khoản trong LocalStorage đang bị lỗi định dạng JSON.', 'danger');
                return;
            }

            var danhSach = ketQuaDoc.duLieu.slice();
            var daTimThay = false;
            for (var i = 0; i < danhSach.length; i++) {
                if (danhSach[i] && typeof danhSach[i].email === 'string' && danhSach[i].email.toLowerCase() === phienOtpQuenMatKhau.email && danhSach[i].role !== 'admin') {
                    danhSach[i].password = matKhauMoi;
                    danhSach[i].hasPassword = true;
                    daTimThay = true;
                    break;
                }
            }

            if (!daTimThay) {
                hienThiThongBao('Không tìm thấy tài khoản học viên để cập nhật mật khẩu!', 'danger');
                return;
            }

            if (!luuDuLieuJSON(KHOA_LUU_TAI_KHOAN, danhSach)) {
                hienThiThongBao('Không thể lưu mật khẩu mới vào LocalStorage.', 'danger');
                return;
            }

            var emailDaKhoiPhuc = phienOtpQuenMatKhau.email;
            datLaiPhienQuenMatKhau();
            dongHopThoai(hopThoai);
            var oEmailDangNhap = document.getElementById('email-dang-nhap');
            if (oEmailDangNhap) oEmailDangNhap.value = emailDaKhoiPhuc;
            hienThiThongBao('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.', 'success');
        });
    }
}

document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        window.location.href = layDuongDanTrang('admin-login.html');
    }
});
