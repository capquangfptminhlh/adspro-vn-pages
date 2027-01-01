/* ==========================================================================
   AdsPro VN - main.js
   - Không dùng inline script / eval (tương thích CSP script-src 'self')
   - Không dùng innerHTML với dữ liệu người dùng (chống XSS)
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- 1. Header đổi trạng thái khi cuộn ---------- */
  var header = $('#header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 2. Menu di động ---------- */
  var navToggle = $('#navToggle');
  var nav = $('#nav');
  if (navToggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    };
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !navToggle.contains(e.target)) setNav(false);
    });
  }

  /* ---------- 3. Hiệu ứng xuất hiện khi cuộn ---------- */
  var reveals = $$('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* ---------- 4. Năm hiện tại ở footer ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 5. Công cụ ước tính phí quản lý Google Ads ---------- */
  // Phí quản lý: 5% chi tiêu Google Ads thực tế mỗi tháng. Chỉnh ở đây nếu đổi chính sách.
  // VAT 10% áp trên phí dịch vụ; tiền quảng cáo khách trả trực tiếp cho Google, không tính qua AdsPro VN.
  var FEE_RATE = 0.05;
  var VAT = 0.10;
  var MIN_SPEND = 5000000;
  var MAX_SPEND = 2000000000;

  var fmtVND = function (n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫';
  };
  var fmtNum = function (n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };
  var parseNum = function (s) {
    var digits = String(s).replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  };

  var calcSpend = $('#calcSpend'), calcRange = $('#calcRange');
  if (calcSpend && calcRange) {
    var outSpend = $('#outSpend'), outFee = $('#outFee'), outVat = $('#outVat'), outTotal = $('#outTotal');
    var calcRate = $('#calcRate');
    calcRate.textContent = Math.round(FEE_RATE * 100) + '%';

    // Thanh kéo chia theo tỷ lệ (log): mức 5-100 triệu chiếm nửa thanh, dễ chỉnh hơn chia đều
    var STEPS = 1000, SPAN = Math.log(MAX_SPEND / MIN_SPEND);
    var toPos = function (v) { return Math.round(STEPS * Math.log(v / MIN_SPEND) / SPAN); };
    var fromPos = function (p) { return Math.round(MIN_SPEND * Math.exp(SPAN * p / STEPS) / 1000000) * 1000000; };

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shown = null, rafId = null;
    var paint = function (v) {
      outSpend.textContent = fmtVND(v.spend);
      outFee.textContent = fmtVND(v.fee);
      outVat.textContent = fmtVND(v.vat);
      outTotal.textContent = fmtVND(v.total);
    };
    // Số chạy nhẹ từ giá trị cũ sang giá trị mới (280 ms). Tắt khi người dùng bật giảm chuyển động.
    var tweenTo = function (to) {
      if (rafId) cancelAnimationFrame(rafId);
      if (!shown || reduceMotion) { shown = to; paint(to); return; }
      var from = shown, start = null, DUR = 280;
      var step = function (ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / DUR, 1);
        var e = 1 - Math.pow(1 - t, 3);
        var cur = {};
        ['spend', 'fee', 'vat', 'total'].forEach(function (k) { cur[k] = from[k] + (to[k] - from[k]) * e; });
        shown = cur;
        paint(cur);
        rafId = t < 1 ? requestAnimationFrame(step) : null;
      };
      rafId = requestAnimationFrame(step);
    };

    var presets = $$('.presets button[data-spend]');
    presets.forEach(function (button) {
      button.addEventListener('click', function () {
        calcSpend.value = fmtNum(render(Number(button.dataset.spend)));
      });
    });

    var render = function (spend) {
      spend = Math.min(Math.max(spend, MIN_SPEND), MAX_SPEND);
      var fee = spend * FEE_RATE;
      var vat = fee * VAT;
      tweenTo({ spend: spend, fee: fee, vat: vat, total: fee + vat });
      if (presets.length) {
        $('#quickSpend').textContent = fmtVND(spend);
        $('#quickFee').textContent = fmtVND(fee);
        presets.forEach(function (button) {
          button.setAttribute('aria-pressed', String(Number(button.dataset.spend) === spend));
        });
      }
      if (fromPos(+calcRange.value) !== spend) calcRange.value = String(toPos(spend));
      calcRange.style.setProperty('--fill', calcRange.value / STEPS * 100 + '%');
      calcRange.setAttribute('aria-valuetext', fmtVND(spend));
      return spend;
    };

    calcSpend.addEventListener('input', function () {
      var v = parseNum(calcSpend.value);
      if (v) render(v);
    });
    calcSpend.addEventListener('blur', function () {
      var v = render(parseNum(calcSpend.value) || MIN_SPEND);
      calcSpend.value = fmtNum(v);
    });
    calcRange.addEventListener('input', function () {
      var v = render(fromPos(parseInt(calcRange.value, 10)));
      calcSpend.value = fmtNum(v);
    });
    render(parseNum(calcSpend.value) || 100000000);
  }

  /* ---------- 6. Form liên hệ: xác thực + chống bot + giới hạn tần suất ---------- */
  var form = $('#contactForm');
  if (form) {
    var threshold = $('#fThreshold');
    var chosen = new URLSearchParams(location.search).get('nguong');
    if (threshold && chosen) threshold.value = chosen;
    var status = $('#formStatus');
    var submitBtn = $('#submitBtn');
    var formTs = $('#formTs');
    var loadedAt = Date.now();
    if (formTs) formTs.value = String(loadedAt);

    var MIN_FILL_MS = 3000;          // bot thường gửi < 3 giây
    var COOLDOWN_MS = 60 * 1000;     // 1 lần / 60 giây trên cùng trình duyệt
    var LS_KEY = 'adspro_last_submit';

    var setStatus = function (type, msg) {
      status.className = 'form__status' + (type ? ' is-' + type : '');
      status.textContent = msg || '';
    };
    var setError = function (inputId, errId, msg) {
      var input = $('#' + inputId), err = $('#' + errId);
      if (err) err.textContent = msg || '';
      if (input) {
        if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      }
    };
    var clean = function (s, max) {
      // Loại ký tự điều khiển, gọn khoảng trắng, cắt độ dài
      return String(s || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
    };
    var normalizePhone = function (p) { return String(p || '').replace(/[\s.\-()]/g, ''); };
    var PHONE_RE = /^(\+84|0)(2\d{9}|[35789]\d{8})$/;
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var validate = function () {
      var ok = true;
      var name = clean(form.elements.namedItem('name').value, 80);
      var phone = normalizePhone(form.phone.value);
      var email = clean(form.email.value, 120);
      var budget = form.budget.value;
      var consent = form.consent.checked;

      if (name.length < 2) { setError('fName', 'errName', 'Vui lòng nhập họ tên (tối thiểu 2 ký tự).'); ok = false; } else setError('fName', 'errName', '');
      if (!PHONE_RE.test(phone)) { setError('fPhone', 'errPhone', 'Số điện thoại không hợp lệ (ví dụ 0912 345 678).'); ok = false; } else setError('fPhone', 'errPhone', '');
      if (email && !EMAIL_RE.test(email)) { setError('fEmail', 'errEmail', 'Email không hợp lệ.'); ok = false; } else setError('fEmail', 'errEmail', '');
      if (!budget) { setError('fBudget', 'errBudget', 'Vui lòng chọn mức ngân sách.'); ok = false; } else setError('fBudget', 'errBudget', '');
      if (!consent) { setError('fConsent', 'errConsent', 'Bạn cần đồng ý để chúng tôi liên hệ tư vấn.'); ok = false; } else setError('fConsent', 'errConsent', '');
      return ok;
    };

    // Xóa lỗi khi người dùng sửa
    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { el.removeAttribute('aria-invalid'); var err = document.getElementById('err' + el.id.slice(1)); if (err) err.textContent = ''; });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      if (submitBtn.disabled) return;
      if (form.company_website && form.company_website.value) {
        setStatus('error', 'Không thể xác nhận yêu cầu. Hãy kiểm tra lại chế độ tự động điền.');
        return;
      }
      if (!validate()) {
        setStatus('error', 'Vui lòng kiểm tra các trường được đánh dấu.');
        var firstErr = $('[aria-invalid="true"]', form);
        if (firstErr) firstErr.focus();
        return;
      }
      // Gửi quá nhanh sau khi tải trang -> nghi bot
      if (Date.now() - loadedAt < MIN_FILL_MS) {
        setStatus('error', 'Vui lòng kiểm tra lại thông tin trước khi gửi.');
        return;
      }
      // Giới hạn tần suất phía client
      try {
        var last = parseInt(localStorage.getItem(LS_KEY) || '0', 10);
        if (last && Date.now() - last < COOLDOWN_MS) {
          setStatus('info', 'Bạn vừa gửi yêu cầu. Vui lòng đợi một phút trước khi gửi lại.');
          return;
        }
      } catch (_) { /* localStorage bị chặn: bỏ qua */ }

      var payload = {
        name: clean(form.elements.namedItem('name').value, 80),
        phone: normalizePhone(form.phone.value),
        email: clean(form.email.value, 120),
        budget: form.budget.value,
        website: clean(form.website.value, 200),
        message: clean((threshold && threshold.value ? 'Báo giá tài khoản Google Ads Việt Nam ngưỡng ' + threshold.value + '. ' : '') + form.message.value, 1000),
        consent: true,
        form_ts: formTs ? formTs.value : '',
        company_website: '',
        page: location.pathname
      };

      var endpoint = form.dataset.endpoint;
      if (endpoint) {
        payload.threshold = threshold.value;
        payload.message = clean(form.message.value, 1000);
        payload.fillMs = Date.now() - loadedAt;
      }
      submitBtn.disabled = true;
      setStatus('info', 'Đang gửi yêu cầu...');

      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

      fetch(endpoint || form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': endpoint ? 'text/plain;charset=UTF-8' : 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin',
        referrerPolicy: 'no-referrer',
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        if (timer) clearTimeout(timer);
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      }).then(function (r) {
        if (r.ok && r.data && r.data.ok === true) {
          try { localStorage.setItem(LS_KEY, String(Date.now())); } catch (_) {}
          form.reset();
          loadedAt = Date.now();
          if (formTs) formTs.value = String(Date.now());
          setStatus('success', 'Đã nhận yêu cầu! Chuyên viên sẽ gọi lại hoặc nhắn Zalo cho bạn.');
        } else if (r.status === 429 || (r.data && r.data.code === 429)) {
          setStatus('info', 'Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau.');
        } else {
          var msg = (r.data && typeof r.data.error === 'string') ? r.data.error : 'Hệ thống đang bận.';
          setStatus('error', msg + ' Vui lòng thử lại sau.');
        }
      }).catch(function () {
        if (timer) clearTimeout(timer);
        setStatus('error', 'Chưa xác nhận được yêu cầu. Thông tin vẫn còn trong biểu mẫu, bạn có thể thử lại sau.');
      }).then(function () {
        submitBtn.disabled = false;
      });
    });
    if (form.dataset.endpoint) {
      // A blank POST checks that the Apps Script deployment accepts visitors.
      // It fails validation before sending email and contains no visitor details.
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn btn--outline';
      retry.textContent = 'Kiểm tra lại kết nối';
      var checkContact = function () {
        retry.remove();
        setStatus('info', 'Đang kiểm tra kết nối…');
        var probe = new AbortController();
        var timeout = setTimeout(function () { probe.abort(); }, 12000);
        fetch(form.dataset.endpoint, {
          method: 'POST', body: '{}', credentials: 'omit',
          referrerPolicy: 'no-referrer', signal: probe.signal
        }).then(function (res) {
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          if (data.ok !== false || typeof data.error !== 'string') throw new Error();
          submitBtn.disabled = false;
          setStatus('', '');
        }).catch(function () {
          setStatus('error', 'Chưa kết nối được với hộp thư tư vấn. Vui lòng thử lại sau.');
          status.after(retry);
        }).finally(function () { clearTimeout(timeout); });
      };
      retry.addEventListener('click', checkContact);
      var watcher;
      if ('IntersectionObserver' in window) {
        watcher = new IntersectionObserver(function (entries) {
          if (entries.some(function (entry) { return entry.isIntersecting; })) {
            watcher.disconnect();
            checkContact();
          }
        }, {rootMargin:'500px'});
        watcher.observe(form);
      } else {
        checkContact();
      }
    }
  }
  /* ---------- 7. Thanh tiến trình đọc và nút về đầu trang ---------- */
  var progress = $('#progress');
  var toTop = $('#toTop');
  var ticking = false;
  var onScrollUi = function () {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScrollUi); }
  }, { passive: true });
  window.addEventListener('resize', onScrollUi);
  onScrollUi();
  if (toTop) {
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 8. Menu tự đánh dấu mục đang xem ---------- */
  var navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var linksById = {};
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id && document.getElementById(id)) (linksById[id] = linksById[id] || []).push(a);
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var current = en.target.id;
        Object.keys(linksById).forEach(function (id) {
          linksById[id].forEach(function (a) {
            var on = id === current;
            a.classList.toggle('is-active', on);
            if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
          });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(linksById).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }
})();
