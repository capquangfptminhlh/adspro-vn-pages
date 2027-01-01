/* ==========================================================================
   AdsPro VN - landing.js: chuyển động riêng của trang chủ.
   Không có JS thì mọi nội dung vẫn hiện đủ ở trạng thái cuối.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* ---------- 1. Cảnh đầu trang ----------
     draw(ms) vẽ đúng một khung theo thời điểm, nên dừng, chạy tiếp hay đứng yên đều dùng chung một hàm. */
  var scene = $('#scene');
  if (scene) {
    var SHOTS = [
      { q: 'sửa điều hòa quận 7', name: 'Thợ điều hòa của bạn', d: 'M210 460H350V330H640', from: [210, 460], pin: [640, 330] },
      { q: 'nha khoa gần tôi', name: 'Phòng khám của bạn', d: 'M640 190V460H350', from: [640, 190], pin: [350, 460] },
      { q: 'cơm trưa quận 1', name: 'Quán cơm của bạn', d: 'M350 190V330H500V460', from: [350, 190], pin: [500, 460] }
    ];
    var LEN = 9200, REST = 7000;
    var el = {};
    ['route', 'routeUnder', 'customer', 'pinSpot', 'pin', 'pinRing', 'pinLabel', 'pinLabelBox', 'pinLabelText', 'bikeSpot', 'bike', 'sceneQuery', 'sceneCaret', 'sceneBiz', 'sceneName', 'sceneState', 'sceneCall', 'sceneGo', 'scenePause'].forEach(function (id) { el[id] = document.getElementById(id); });
    var shot = -1, total = 0;

    var part = function (t, a, b) { return clamp((t - a) / (b - a)); };
    var out = function (x) { return 1 - Math.pow(1 - x, 3); };
    var inOut = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    var bounce = function (x) {
      if (x < .55) return (x / .55) * (x / .55);
      x = (x - .775) / .225;
      return 1 - .16 * (1 - x * x);
    };
    var setText = function (n, s) { if (n.textContent !== s) n.textContent = s; };

    var load = function (i) {
      shot = i;
      var s = SHOTS[i];
      el.route.setAttribute('d', s.d); el.routeUnder.setAttribute('d', s.d);
      total = el.route.getTotalLength();
      el.route.style.strokeDasharray = el.routeUnder.style.strokeDasharray = total + ' ' + total;
      el.customer.setAttribute('transform', 'translate(' + s.from + ')');
      el.pinSpot.setAttribute('transform', 'translate(' + s.pin + ')');
      setText(el.pinLabelText, s.name); setText(el.sceneName, s.name);
      var w = Math.max(120, el.pinLabelText.getComputedTextLength() + 30);
      el.pinLabelBox.setAttribute('width', w); el.pinLabelBox.setAttribute('x', -w / 2);
    };

    var draw = function (ms) {
      var i = Math.floor(ms / LEN) % SHOTS.length, t = ms % LEN;
      if (i !== shot) load(i);
      var s = SHOTS[i], gone = part(t, LEN - 450, LEN), show = 1 - gone;

      setText(el.sceneQuery, s.q.slice(0, Math.round(s.q.length * part(t, 250, 1500))));
      el.sceneCaret.style.opacity = t < 1900 && Math.floor(t / 280) % 2 === 0 ? 1 : 0;
      el.customer.style.opacity = part(t, 0, 300) * show;

      var drop = part(t, 1900, 2600);
      el.pin.style.transform = 'translateY(' + (-190 * (1 - bounce(drop))) + 'px)';
      el.pin.style.opacity = clamp(drop * 6) * show;
      var ring = part(t, 2280, 3100);
      el.pinRing.setAttribute('rx', 12 + 62 * out(ring)); el.pinRing.setAttribute('ry', 12 + 62 * out(ring));
      el.pinRing.style.opacity = ring > 0 && ring < 1 ? 1 - ring : 0;
      var label = part(t, 2650, 2950);
      el.pinLabel.style.opacity = label * show;
      el.pinLabel.style.transform = 'translateY(' + 12 * (1 - out(label)) + 'px)';

      var card = out(part(t, 2700, 3200));
      el.sceneBiz.style.opacity = card * show;
      el.sceneBiz.style.transform = 'translateY(' + 40 * (1 - card) + 'px)';

      var ride = inOut(part(t, 3500, 6100)), at = total * ride;
      el.route.style.strokeDashoffset = el.routeUnder.style.strokeDashoffset = total - at;
      var on = t > 3450;
      el.route.style.opacity = on ? show : 0; el.routeUnder.style.opacity = on ? .35 * show : 0;
      var p = el.route.getPointAtLength(at), q = el.route.getPointAtLength(Math.min(total, at + 2));
      if (at + 2 > total) { q = p; p = el.route.getPointAtLength(total - 2); }
      el.bikeSpot.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      var hop = ride > 0 && ride < 1 ? Math.abs(Math.sin(t / 70)) * -2.500 : 0;
      el.bike.style.transform = 'translateY(' + hop + 'px) scaleX(' + (q.x < p.x - .5 ? -1 : 1) + ')';
      el.bikeSpot.style.opacity = part(t, 3300, 3500) * (1 - part(t, 6150, 6400));

      var calling = t > 6400 && t < LEN - 450;
      el.sceneGo.classList.toggle('is-on', t > 3400 && t < 6200);
      el.sceneCall.classList.toggle('is-on', calling);
      setText(el.sceneState, calling ? 'Khách đang gọi cho bạn' : t > 3400 && t < 6400 ? 'Khách đang tới' : 'Đang mở cửa');
    };

    if (reduce) {
      draw(REST);
      el.bikeSpot.style.opacity = 0;
    } else {
      var clock = 0, last = 0, raf = 0, seen = true, stopped = false;
      var tick = function (now) {
        if (last) clock += Math.min(now - last, 60);
        last = now; draw(clock);
        raf = requestAnimationFrame(tick);
      };
      var sync = function () {
        var run = seen && !stopped && !document.hidden;
        if (run && !raf) { last = 0; raf = requestAnimationFrame(tick); }
        if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      draw(0);
      if (hasIO) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(scene);
      document.addEventListener('visibilitychange', sync);
      el.scenePause.hidden = false;
      el.scenePause.addEventListener('click', function () {
        stopped = !stopped;
        scene.classList.toggle('is-paused', stopped);
        el.scenePause.setAttribute('aria-pressed', String(stopped));
        $('use', el.scenePause).setAttribute('href', stopped ? '#i-play' : '#i-pause');
        $('span', el.scenePause).textContent = stopped ? 'Chạy tiếp' : 'Dừng hình';
        sync();
      });
      sync();
      scene.drawAt = draw;
    }
  }

  /* ---------- 2. Lọc từ khóa: gạch dần từng dòng ---------- */
  var tabs = $$('.tabs [role="tab"]');
  if (tabs.length) {
    var panelOf = function (t) { return document.getElementById(t.getAttribute('aria-controls')); };
    var sweep = function (list) {
      if (reduce) return;
      list.classList.add('is-raw');
      void list.offsetWidth;            // chốt trạng thái đầu trước khi chạy
      setTimeout(function () { list.classList.remove('is-raw'); }, 350);
    };
    var pick = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        panelOf(t).hidden = !on;
      });
      if (focus) tab.focus();
      sweep(panelOf(tab));
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (step) { e.preventDefault(); pick(tabs[(i + step + tabs.length) % tabs.length], true); }
      });
    });
    if (!reduce && hasIO) {
      var first = panelOf(tabs[0]), replay = $('#termsReplay');
      first.classList.add('is-raw');
      var once = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { once.disconnect(); sweep(first); }
      }, { threshold: .35 });
      once.observe(first);
      replay.hidden = false;
      replay.addEventListener('click', function () { sweep($('.terms:not([hidden])')); });
    }
  }

  /* ---------- 3. Hồ sơ Google Map: phần đang đọc sáng lên ---------- */
  var profile = $('#profile'), gains = $$('.gain');
  if (profile && gains.length && hasIO) {
    var light = function (g) {
      profile.classList.add('is-live');
      gains.forEach(function (x) { x.classList.toggle('is-on', x === g); });
      $$('.profile__part', profile).forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-part') === g.getAttribute('data-for')); });
    };
    var reading = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) light(e.target); });
    }, { rootMargin: '-42% 0px -50% 0px' });
    gains.forEach(function (g) { reading.observe(g); g.addEventListener('mouseenter', function () { light(g); }); });
  }

  /* ---------- 4. Quy trình: xe chạy theo vị trí cuộn ---------- */
  var road = $('#road');
  if (road) {
    var stops = $$('.road__stops li', road), queued = false;
    var drive = function () {
      queued = false;
      var r = road.getBoundingClientRect(), vh = window.innerHeight;
      var p = reduce ? 1 : clamp((vh * .82 - r.top) / (vh * .45 + Math.max(0, r.height - 320)));
      road.style.setProperty('--p', p.toFixed(4));
      stops.forEach(function (s, i) { s.classList.toggle('is-passed', p >= i / stops.length + .04); });
    };
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(drive); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    drive();
  }

  /* ---------- 5. Chữ "Nhắn Zalo" cỡ lớn: từng chữ nảy lên ---------- */
  var num = $('#signNum');
  if (num && hasIO && !reduce) {
    var txt = num.textContent; num.textContent = '';
    txt.split('').forEach(function (c, i) {
      var s = document.createElement('span');
      s.textContent = c; s.style.setProperty('--n', i); num.appendChild(s);
    });
    var hop = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { hop.disconnect(); num.classList.add('is-in'); setTimeout(function () { num.classList.remove('is-in'); }, 1500); }
    }, { threshold: .5 });
    hop.observe(num);
  }
})();
