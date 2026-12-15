/* 手机体检中心 /tests/ 共享脚本：语言、侧边栏、各测试模块。
   纯本地运行，不上传任何数据。检测不到的如实提示，不编造结果。 */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 语言 ---------- */
  function getLang() {
    try {
      var v = localStorage.getItem('droid10_lang') || localStorage.getItem('playmini_lang');
      if (v === 'zh' || v === 'en') return v;
    } catch (e) {}
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  }
  var lang = getLang();
  function applyLang() {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    var t = document.body.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    var btn = $('#tsLang');
    if (btn) btn.textContent = lang === 'zh' ? 'EN' : '中文';
  }
  function t(zh, en) { return lang === 'zh' ? zh : en; }
  applyLang();
  var langBtn = $('#tsLang');
  if (langBtn) langBtn.addEventListener('click', function () {
    lang = lang === 'zh' ? 'en' : 'zh';
    try {
      localStorage.setItem('droid10_lang', lang);
      localStorage.setItem('playmini_lang', lang);
    } catch (e) {}
    applyLang();
    document.dispatchEvent(new CustomEvent('ts-lang'));
  });

  /* ---------- 侧边栏抽屉 ---------- */
  var side = $('#tsSide'), overlay = $('#tsOverlay');
  function drawer(open) {
    if (!side) return;
    side.classList.toggle('open', open);
    if (overlay) overlay.classList.toggle('open', open);
  }
  var burger = $('#tsBurger'), close = $('#tsClose');
  if (burger) burger.addEventListener('click', function () { drawer(true); });
  if (close) close.addEventListener('click', function () { drawer(false); });
  if (overlay) overlay.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });

  function status(el, html, bad) {
    if (!el) return;
    el.innerHTML = html;
    el.className = 'ts-status show' + (bad ? ' bad' : '');
  }

  var test = document.body.getAttribute('data-test');

  /* ---------- 麦克风 ---------- */
  if (test === 'microphone') {
    var mBtn = $('#micStart'), mStop = $('#micStop'), mStatus = $('#micStatus'),
        mBar = $('#micBar'), mLevel = $('#micLevel'), mPeak = $('#micPeak'),
        mWave = $('#micWave'), stream = null, raf = 0, peak = 0, mCtx = null;
    function micStop() {
      cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
      stream = null;
      if (mCtx) { mCtx.close().catch(function () {}); mCtx = null; }
      mBtn.disabled = false; mStop.disabled = true;
    }
    mBtn.addEventListener('click', function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        status(mStatus, t('此浏览器不支持麦克风访问，请用 Chrome 或 Safari 打开。',
          'This browser cannot access the microphone. Try Chrome or Safari.'), true);
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s; peak = 0;
        mBtn.disabled = true; mStop.disabled = false;
        var label = s.getAudioTracks()[0] ? s.getAudioTracks()[0].label : '';
        status(mStatus, t('正在监听，说话试试。声音只在本页处理，不上传。',
          'Listening — say something. Audio is processed on this page only, never uploaded.') +
          (label ? '<br>' + t('设备：', 'Device: ') + label : ''));
        var AC = window.AudioContext || window.webkitAudioContext;
        var ctx = mCtx = new AC(), src = ctx.createMediaStreamSource(s), an = ctx.createAnalyser();
        an.fftSize = 2048; src.connect(an);
        var data = new Uint8Array(an.fftSize), ctx2 = mWave.getContext('2d');
        (function draw() {
          raf = requestAnimationFrame(draw);
          an.getByteTimeDomainData(data);
          var sum = 0, i, v;
          for (i = 0; i < data.length; i++) { v = (data[i] - 128) / 128; sum += v * v; }
          var rms = Math.sqrt(sum / data.length);
          var pct = Math.min(100, Math.round(rms * 220));
          if (pct > peak) peak = pct;
          mBar.style.width = pct + '%';
          mLevel.textContent = pct + '%';
          mPeak.textContent = peak + '%';
          var w = mWave.width = mWave.clientWidth * 2, h = mWave.height = 240;
          ctx2.clearRect(0, 0, w, h);
          ctx2.strokeStyle = '#1E7A46'; ctx2.lineWidth = 3; ctx2.beginPath();
          for (i = 0; i < data.length; i++) {
            var x = i / data.length * w, y = data[i] / 255 * h;
            i === 0 ? ctx2.moveTo(x, y) : ctx2.lineTo(x, y);
          }
          ctx2.stroke();
        })();
      }).catch(function () {
        status(mStatus, t('没有拿到麦克风权限。请在浏览器弹窗里允许，或到浏览器设置里开启本站麦克风权限后重试。',
          'Microphone permission was not granted. Allow it in the browser prompt, or enable it in site settings and retry.'), true);
      });
    });
    mStop.addEventListener('click', function () {
      micStop();
      status(mStatus, t('已停止。峰值音量 ', 'Stopped. Peak level was ') + peak + '%。' +
        (peak > 5 ? t('麦克风工作正常。', 'Your microphone works.')
                  : t('几乎没收到声音，检查是否被静音或被其它应用占用。',
                      'Almost no sound was picked up — check mute or another app using it.')));
    });
  }

  /* ---------- 键盘 ---------- */
  if (test === 'keyboard') {
    var kbBox = $('#kbBox'), kLast = $('#kbLast'), kCount = $('#kbCount'), kStatus = $('#kbStatus');
    var rows = [
      ['`','1','2','3','4','5','6','7','8','9','0','-','=','Backspace'],
      ['Tab','Q','W','E','R','T','Y','U','I','O','P','[',']','\\'],
      ['CapsLock','A','S','D','F','G','H','J','K','L',';','\'','Enter'],
      ['Shift','Z','X','C','V','B','N','M',',','.','/','Shift'],
      ['Control','Alt',' ','Alt','Control']
    ];
    var keyEls = {};
    rows.forEach(function (row) {
      var r = document.createElement('div'); r.className = 'ts-kb-row';
      row.forEach(function (k) {
        var el = document.createElement('div');
        el.className = 'ts-key' + (k === ' ' ? ' space' : k.length > 1 ? ' wide' : '');
        el.textContent = k === ' ' ? 'Space' : k;
        r.appendChild(el);
        (keyEls[k.toUpperCase()] = keyEls[k.toUpperCase()] || []).push(el);
      });
      kbBox.appendChild(r);
    });
    var pressed = {}, count = 0;
    function mark(key, down) {
      var name = key === ' ' ? ' ' : key.toUpperCase();
      (keyEls[name] || []).forEach(function (el) {
        el.classList.toggle('hit', down);
        if (!down) el.classList.add('done');
      });
      if (down) {
        kLast.textContent = key === ' ' ? 'Space' : key;
        if (!pressed[name]) { pressed[name] = 1; count++; kCount.textContent = count; }
      }
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') e.preventDefault();
      mark(e.key, true);
    });
    document.addEventListener('keyup', function (e) { mark(e.key, false); });
    $('#kbReset').addEventListener('click', function () {
      pressed = {}; count = 0; kCount.textContent = '0'; kLast.textContent = '—';
      $$('.ts-key', kbBox).forEach(function (el) { el.classList.remove('done', 'hit'); });
    });
    var kInput = $('#kbInput');
    if (kInput) kInput.addEventListener('input', function () {
      var v = kInput.value;
      if (v) { mark(v.slice(-1), true); setTimeout(function () { mark(v.slice(-1), false); }, 180); }
    });
    status(kStatus, t('按任意键试试，绿色表示这个键已测过。手机上点下面的输入框用软键盘测。',
      'Press any key — green means that key has been tested. On a phone, tap the input below to test the soft keyboard.'));
  }

  /* ---------- 电池 ---------- */
  if (test === 'battery') {
    var bStatus = $('#batStatus'), bLevel = $('#batLevel'), bState = $('#batState'),
        bTime = $('#batTime'), bBar = $('#batBar');
    function fmtTime(sec) {
      if (!isFinite(sec)) return '—';
      var h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60);
      return h + 'h ' + m + 'm';
    }
    if (navigator.getBattery) {
      navigator.getBattery().then(function (b) {
        function upd() {
          var pct = Math.round(b.level * 100);
          bLevel.textContent = pct + '%';
          bBar.style.width = pct + '%';
          bState.textContent = b.charging ? t('充电中', 'Charging') : t('未充电', 'Not charging');
          bTime.textContent = b.charging ? fmtTime(b.chargingTime) : fmtTime(b.dischargingTime);
          status(bStatus, t('数据来自浏览器电池接口，实时更新。插拔充电器看状态是否变化。',
            'Live data from the browser battery API. Plug or unplug the charger and watch the state change.'));
        }
        upd();
        ['levelchange', 'chargingchange', 'chargingtimechange', 'dischargingtimechange']
          .forEach(function (ev) { b.addEventListener(ev, upd); });
      });
    } else {
      bLevel.textContent = '—';
      status(bStatus, t('此浏览器不提供电池信息（iPhone 的 Safari 和 Firefox 都不支持）。安卓 Chrome 可以读到电量和充电状态，换它打开本页即可。',
        'This browser does not expose battery info (Safari on iPhone and Firefox do not support it). Chrome on Android can read level and charging state.'), true);
    }
  }

  /* ---------- 摄像头 ---------- */
  if (test === 'camera') {
    var cBtn = $('#camStart'), cStop = $('#camStop'), cSwitch = $('#camSwitch'),
        cShot = $('#camShot'), cVideo = $('#camVideo'), cStatus = $('#camStatus'),
        cStream = null, facing = 'user';
    function camStop() {
      if (cStream) cStream.getTracks().forEach(function (tr) { tr.stop(); });
      cStream = null; cVideo.srcObject = null;
      cBtn.disabled = false; cStop.disabled = true; cSwitch.disabled = true; cShot.disabled = true;
    }
    function camStart() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        status(cStatus, t('此浏览器不支持摄像头访问，请用 Chrome 或 Safari 打开。',
          'This browser cannot access the camera. Try Chrome or Safari.'), true);
        return;
      }
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 3840 }, height: { ideal: 2160 } },
        audio: false
      })
        .then(function (s) {
          cStream = s; cVideo.srcObject = s;
          cBtn.disabled = true; cStop.disabled = false; cSwitch.disabled = false; cShot.disabled = false;
          var track = s.getVideoTracks()[0], st = track.getSettings ? track.getSettings() : {};
          status(cStatus, t('摄像头已打开，画面只在本页显示，不上传。', 'Camera is on. Video stays on this page, never uploaded.') +
            (st.width ? '<br>' + t('分辨率：', 'Resolution: ') + st.width + '×' + st.height : '') +
            (track.label ? '<br>' + t('设备：', 'Device: ') + track.label : ''));
        }).catch(function () {
          status(cStatus, t('没有拿到摄像头权限。请在浏览器弹窗里允许，或到浏览器设置里开启本站摄像头权限后重试。',
            'Camera permission was not granted. Allow it in the browser prompt, or enable it in site settings and retry.'), true);
        });
    }
    cBtn.addEventListener('click', camStart);
    cStop.addEventListener('click', function () { camStop(); status(cStatus, t('已停止。', 'Stopped.')); });
    cSwitch.addEventListener('click', function () {
      facing = facing === 'user' ? 'environment' : 'user';
      camStop(); camStart();
    });
    cShot.addEventListener('click', function () {
      var cv = document.createElement('canvas');
      cv.width = cVideo.videoWidth; cv.height = cVideo.videoHeight;
      cv.getContext('2d').drawImage(cVideo, 0, 0);
      var a = document.createElement('a');
      a.href = cv.toDataURL('image/png'); a.download = 'camera-test.png'; a.click();
    });
  }

  /* ---------- 全屏纯色（坏点 / 屏幕色彩共用） ---------- */
  function fullscreenColors(colors) {
    var box = $('#tsFull'), idx = 0;
    function show(i) {
      idx = (i + colors.length) % colors.length;
      box.style.background = colors[idx];
      box.classList.add('show');
      // 不用原生 requestFullscreen：浏览器会弹 "To exit fullscreen" 提示挡画面。
      // 纯 CSS fixed 覆盖层铺满页面即可。
    }
    function hide() {
      box.classList.remove('show');
    }
    box.addEventListener('click', function () { show(idx + 1); });
    // × 可拖动（怕挡住要看的区域）：拖动不退出，轻点才退出。
    var exitBtn = box.querySelector('.exit');
    if (exitBtn) {
      var drag = null, moved = false;
      exitBtn.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        exitBtn.setPointerCapture(e.pointerId);
        var r = exitBtn.getBoundingClientRect();
        drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        moved = false;
      });
      exitBtn.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var x = e.clientX - drag.dx, y = e.clientY - drag.dy;
        if (Math.abs(x - exitBtn.offsetLeft) + Math.abs(y - exitBtn.offsetTop) > 6) moved = true;
        exitBtn.style.left = Math.max(0, Math.min(innerWidth - 52, x)) + 'px';
        exitBtn.style.top = Math.max(0, Math.min(innerHeight - 52, y)) + 'px';
        exitBtn.style.right = 'auto';
      });
      exitBtn.addEventListener('pointerup', function () { drag = null; });
      exitBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!moved) hide();
        moved = false;
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('show')) return;
      if (e.key === 'Escape') hide();
      if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    });
    return show;
  }
  if (test === 'dead-pixel' || test === 'screen') {
    var showColor = fullscreenColors(
      ['#000000', '#FFFFFF', '#FF0000', '#00C853', '#2962FF', '#808080', '#FFFF00', '#00E5FF']);
    $$('.ts-swatch').forEach(function (el, i) {
      el.addEventListener('click', function () { showColor(i); });
    });
    var startBtn = $('#colorStart');
    if (startBtn) startBtn.addEventListener('click', function () { showColor(0); });
  }
  if (test === 'screen') {
    var grad = $('#screenGrad');
    if (grad) {
      var g = grad.getContext('2d');
      function drawGrad() {
        var w = grad.width = grad.clientWidth * 2, h = grad.height = 320;
        var lg = g.createLinearGradient(0, 0, w, 0);
        lg.addColorStop(0, '#000'); lg.addColorStop(1, '#fff');
        g.fillStyle = lg; g.fillRect(0, 0, w, h / 2);
        for (var i = 0; i < 16; i++) {
          var v = Math.round(i / 15 * 255);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(i * w / 16, h / 2, w / 16 + 1, h / 2);
        }
      }
      drawGrad();
      window.addEventListener('resize', drawGrad);
    }
  }

  /* ---------- 声音（扬声器 / 耳机共用） ---------- */
  if (test === 'speaker' || test === 'headphone') {
    var sStatus = $('#sndStatus'), actx = null, osc = null, gain = null;
    function ensureCtx() {
      if (!actx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC();
        gain = actx.createGain(); gain.gain.value = 0.15; gain.connect(actx.destination);
      }
      if (actx.state === 'suspended') actx.resume();
    }
    function stopTone() { if (osc) { try { osc.stop(); } catch (e) {} osc.disconnect(); osc = null; } }
    function tone(freq, pan, secs) {
      ensureCtx(); stopTone();
      osc = actx.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
      var node = osc;
      if (actx.createStereoPanner) {
        var p = actx.createStereoPanner(); p.pan.value = pan;
        osc.connect(p); p.connect(gain);
      } else { osc.connect(gain); }
      osc.start();
      if (secs) setTimeout(stopTone, secs * 1000);
    }
    $$('[data-tone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-tone').split(':');
        tone(parseInt(parts[0], 10), parseFloat(parts[1]), 2);
        status(sStatus, t('正在播放 ', 'Playing ') + parts[0] + ' Hz' +
          (parts[1] === '-1' ? t('（左声道）', ' (left channel)')
            : parts[1] === '1' ? t('（右声道）', ' (right channel)')
            : t('（双声道）', ' (both channels)')) + '。');
      });
    });
    var sweepBtn = $('#sndSweep');
    if (sweepBtn) sweepBtn.addEventListener('click', function () {
      ensureCtx(); stopTone();
      osc = actx.createOscillator(); osc.type = 'sine';
      var now = actx.currentTime;
      osc.frequency.setValueAtTime(20, now);
      osc.frequency.exponentialRampToValueAtTime(16000, now + 8);
      osc.connect(gain); osc.start(); osc.stop(now + 8);
      var label = $('#sndFreq'), t0 = Date.now();
      (function tick() {
        var k = (Date.now() - t0) / 8000;
        if (k >= 1) { label.textContent = '—'; return; }
        label.textContent = Math.round(20 * Math.pow(800, k)) + ' Hz';
        requestAnimationFrame(tick);
      })();
      status(sStatus, t('扫频 20 Hz → 16 kHz，听不到的高频段是正常的，留意有没有破音和共振杂音。',
        'Sweeping 20 Hz to 16 kHz. Not hearing the top end is normal; listen for distortion or rattling.'));
    });
    var vol = $('#sndVol');
    if (vol) vol.addEventListener('input', function () {
      ensureCtx(); gain.gain.value = vol.value / 100 * 0.4;
    });
  }

  /* ---------- 触摸屏 ---------- */
  if (test === 'touch') {
    var cv = $('#touchCanvas'), ctx3 = cv.getContext('2d'),
        tStatus = $('#touchStatus'), tMax = $('#touchMax'), tCover = $('#touchCover'),
        active = {}, maxPts = 0, cells = {}, COLS = 12, ROWS = 8;
    function sizeCanvas() {
      var wrap = $('#touchWrap');
      cv.width = cv.clientWidth * 2;
      cv.height = wrap && wrap.classList.contains('fs')
        ? cv.clientHeight * 2 : Math.max(560, cv.clientWidth * 1.1);
      ctx3.fillStyle = '#FFFDF6'; ctx3.fillRect(0, 0, cv.width, cv.height);
      ctx3.strokeStyle = '#E7DFC9'; ctx3.lineWidth = 2;
      for (var i = 1; i < COLS; i++) { ctx3.beginPath(); ctx3.moveTo(i * cv.width / COLS, 0); ctx3.lineTo(i * cv.width / COLS, cv.height); ctx3.stroke(); }
      for (var j = 1; j < ROWS; j++) { ctx3.beginPath(); ctx3.moveTo(0, j * cv.height / ROWS); ctx3.lineTo(cv.width, j * cv.height / ROWS); ctx3.stroke(); }
    }
    sizeCanvas();
    var COLORS = ['#1E7A46', '#F5B301', '#2962FF', '#E91E63', '#7B1FA2', '#00838F', '#EF6C00', '#4E342E', '#283593', '#00695C'];
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
    }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      active[e.pointerId] = pos(e);
      var n = Object.keys(active).length;
      if (n > maxPts) { maxPts = n; tMax.textContent = maxPts; }
      draw(e);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!active[e.pointerId]) return;
      e.preventDefault(); draw(e);
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      cv.addEventListener(ev, function (e) { delete active[e.pointerId]; });
    });
    function draw(e) {
      var p = pos(e), prev = active[e.pointerId] || p;
      ctx3.strokeStyle = COLORS[e.pointerId % COLORS.length];
      ctx3.lineWidth = 7; ctx3.lineCap = 'round';
      ctx3.beginPath(); ctx3.moveTo(prev.x, prev.y); ctx3.lineTo(p.x, p.y); ctx3.stroke();
      ctx3.fillStyle = COLORS[e.pointerId % COLORS.length];
      ctx3.beginPath(); ctx3.arc(p.x, p.y, 13, 0, 7); ctx3.fill();
      active[e.pointerId] = p;
      var c = Math.floor(p.x / cv.width * COLS), r = Math.floor(p.y / cv.height * ROWS);
      cells[c + ':' + r] = 1;
      tCover.textContent = Math.round(Object.keys(cells).length / (COLS * ROWS) * 100) + '%';
    }
    // 全屏模式：覆盖层铺满，× 可拖动、轻点退出（同坏点测试）。
    var tWrap = $('#touchWrap'), tExit = $('#touchExit');
    $('#touchFull').addEventListener('click', function () {
      tWrap.classList.add('fs');
      sizeCanvas();
    });
    if (tExit) {
      var tDrag = null, tMoved = false;
      tExit.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        tExit.setPointerCapture(e.pointerId);
        var r = tExit.getBoundingClientRect();
        tDrag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        tMoved = false;
      });
      tExit.addEventListener('pointermove', function (e) {
        if (!tDrag) return;
        var x = e.clientX - tDrag.dx, y = e.clientY - tDrag.dy;
        if (Math.abs(x - tExit.offsetLeft) + Math.abs(y - tExit.offsetTop) > 6) tMoved = true;
        tExit.style.left = Math.max(0, Math.min(innerWidth - 52, x)) + 'px';
        tExit.style.top = Math.max(0, Math.min(innerHeight - 52, y)) + 'px';
        tExit.style.right = 'auto';
      });
      tExit.addEventListener('pointerup', function () { tDrag = null; });
      tExit.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!tMoved) { tWrap.classList.remove('fs'); sizeCanvas(); }
        tMoved = false;
      });
    }
    $('#touchClear').addEventListener('click', function () {
      cells = {}; maxPts = 0; tMax.textContent = '0'; tCover.textContent = '0%';
      sizeCanvas();
    });
    status(tStatus, t('在框里滑动涂满格子，断线的地方就是触摸不灵的区域。多根手指同时按，看最大触点数。',
      'Draw over the grid — gaps in the line show dead touch areas. Press with several fingers to see the max touch points.'));
  }

  /* ---------- 刷新率 ---------- */
  if (test === 'refresh') {
    var rBtn = $('#refStart'), rHz = $('#refHz'), rMs = $('#refMs'), rStatus = $('#refStatus'),
        rBox = $('#refBox');
    var anim = 0, x = 0, dir = 1;
    (function move() {
      anim = requestAnimationFrame(move);
      if (!rBox || document.hidden) return;
      var w = rBox.parentElement.clientWidth - 64;
      x += dir * 6;
      if (x > w || x < 0) dir *= -1;
      rBox.style.transform = 'translateX(' + x + 'px)';
    })();
    rBtn.addEventListener('click', function () {
      rBtn.disabled = true;
      status(rStatus, t('测量中，保持页面在前台不要切换…', 'Measuring — keep this page in the foreground…'));
      var frames = [], last = performance.now(), start = last;
      (function tick(now) {
        frames.push(now - last); last = now;
        if (now - start < 3000) { requestAnimationFrame(tick); return; }
        frames.shift();
        frames.sort(function (a, b) { return a - b; });
        var med = frames[Math.floor(frames.length / 2)];
        var hz = Math.round(1000 / med);
        var snap = [24, 30, 48, 60, 75, 90, 120, 144, 165, 240]
          .reduce(function (a, b) { return Math.abs(b - hz) < Math.abs(a - hz) ? b : a; });
        rHz.textContent = snap + ' Hz';
        rMs.textContent = med.toFixed(2) + ' ms';
        status(rStatus, t('实测帧间隔中位数 ', 'Median frame interval ') + med.toFixed(2) +
          t(' ms，对应约 ', ' ms, about ') + hz + ' Hz。' +
          t('浏览器或省电模式可能限制刷新率，插电并关闭省电再测一次更准。',
            'The browser or battery saver may cap the rate; plug in and disable battery saver for a truer reading.'));
        rBtn.disabled = false;
      })(performance.now());
    });
  }

  /* ---------- 震动 ---------- */
  if (test === 'vibration') {
    var vStatus = $('#vibStatus');
    if (!navigator.vibrate) {
      status(vStatus, t('此设备或浏览器不支持网页震动（iPhone 不支持）。安卓 Chrome 可以测。',
        'This device or browser does not support web vibration (iPhone does not). Chrome on Android works.'), true);
    }
    $$('[data-vib]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pat = btn.getAttribute('data-vib').split(',').map(Number);
        if (navigator.vibrate) navigator.vibrate(pat);
        status(vStatus, t('已发出震动指令：', 'Vibration sent: ') + pat.join(' / ') + ' ms。' +
          t('没感觉到的话，检查系统震动开关和勿扰模式。',
            'If you felt nothing, check the system vibration toggle and Do Not Disturb.'));
      });
    });
    var vRange = $('#vibRange'), vVal = $('#vibVal');
    if (vRange) {
      vRange.addEventListener('input', function () { vVal.textContent = vRange.value + ' ms'; });
      $('#vibCustom').addEventListener('click', function () {
        if (navigator.vibrate) navigator.vibrate(parseInt(vRange.value, 10));
      });
    }
  }

  /* ---------- 传感器 ---------- */
  if (test === 'sensor') {
    var sBtn = $('#senStart'), sStop = $('#senStop'), sStatus = $('#senStatus'),
        sAlpha = $('#senAlpha'), sBeta = $('#senBeta'), sGamma = $('#senGamma'),
        sAcc = $('#senAcc'), sNeedle = $('#senNeedle'), got = false;
    function onOrient(e) {
      got = true;
      if (e.alpha != null) {
        sAlpha.textContent = Math.round(e.alpha) + '°';
        if (sNeedle) sNeedle.style.transform = 'rotate(' + (360 - e.alpha) + 'deg)';
      }
      if (e.beta != null) sBeta.textContent = Math.round(e.beta) + '°';
      if (e.gamma != null) sGamma.textContent = Math.round(e.gamma) + '°';
    }
    function onMotion(e) {
      var a = e.accelerationIncludingGravity;
      if (a && a.x != null) {
        got = true;
        sAcc.textContent = [a.x, a.y, a.z].map(function (v) { return v.toFixed(1); }).join(' / ');
      }
    }
    function senStop() {
      window.removeEventListener('deviceorientation', onOrient);
      window.removeEventListener('devicemotion', onMotion);
      sBtn.disabled = false; if (sStop) sStop.disabled = true;
    }
    if (sStop) sStop.addEventListener('click', function () {
      senStop();
      status(sStatus, t('已停止监听传感器。', 'Sensor listening stopped.'));
    });
    sBtn.addEventListener('click', function () {
      function listen() {
        got = false;
        window.addEventListener('deviceorientation', onOrient);
        window.addEventListener('devicemotion', onMotion);
        sBtn.disabled = true; if (sStop) sStop.disabled = false;
        status(sStatus, t('转动或倾斜手机，数值应实时变化。指南针角度是相对值，部分机型不准。',
          'Rotate or tilt the phone — values should update live. Heading is relative and approximate on some models.'));
        setTimeout(function () {
          if (!got) status(sStatus, t('没有收到传感器数据。此浏览器可能不支持，或设备没有相应传感器。桌面电脑通常没有。',
            'No sensor data received. This browser may not support it, or the device lacks the sensors. Desktops usually have none.'), true);
        }, 2500);
      }
      if (typeof DeviceOrientationEvent !== 'undefined' &&
          typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') listen();
          else status(sStatus, t('传感器权限被拒绝，允许后才能测。', 'Sensor permission denied; allow it to run the test.'), true);
        }).catch(function () { listen(); });
      } else { listen(); }
    });
  }

})();
