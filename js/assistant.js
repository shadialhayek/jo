/* المعلم الصغير: بوت دردشة بيجاوب من محتوى الموقع (بيحكي مع السيرفر /api/assistant/chat) */
(function () {
  'use strict';
  if (window.__msBot) return;
  window.__msBot = true;
  var CFG = window.StudentAccountConfig || {};
  var API = String(CFG.api || '').replace(/\/$/, '');
  if (!API) return;
  var HKEY = 'ms_chat_v1';

  var DEV = '';

  // هوية الطالب (لو مسجّل دخول) عشان البوت يجاوب على «نقاط ضعفي» و«رابط الدعوة»
  function authHeaders(h) { try { var t = localStorage.getItem('student_acct_token'); if (!t) { var m = /(?:^|; )student_acct_token=([^;]+)/.exec(document.cookie); t = m && decodeURIComponent(m[1]); } if (t && /^[A-Za-z0-9_-]{20,100}$/.test(t)) h.Authorization = 'Bearer ' + t; } catch (e) {} return h; }  try { DEV = localStorage.getItem('sa_device_id') || ''; } catch (e) {}

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/js\/assistant\.js.*$/, '') : 'assets/') + 'assistant.css?v=5';
  document.head.appendChild(css);

  var ROBOT = '<svg viewBox="0 0 120 140" aria-hidden="true" overflow="visible"><defs>' +
    '<linearGradient id="msH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c2149"/><stop offset="1" stop-color="#52102a"/></linearGradient>' +
    '<linearGradient id="msG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD65C"/><stop offset="1" stop-color="#e29a0c"/></linearGradient></defs>' +
    '<ellipse cx="60" cy="135" rx="30" ry="4.5" fill="rgba(0,0,0,.35)"/>' +
    '<g class="ms-leg-l"><rect x="38" y="108" width="14" height="20" rx="6" fill="#3a0a1a" stroke="#FDBA21" stroke-width="2"/><rect x="33" y="123" width="24" height="9" rx="4.5" fill="url(#msG)"/></g>' +
    '<g class="ms-leg-r"><rect x="68" y="108" width="14" height="20" rx="6" fill="#3a0a1a" stroke="#FDBA21" stroke-width="2"/><rect x="63" y="123" width="24" height="9" rx="4.5" fill="url(#msG)"/></g>' +
    '<rect x="34" y="76" width="52" height="38" rx="14" fill="url(#msH)" stroke="#FDBA21" stroke-width="2.5"/>' +
    '<circle cx="60" cy="92" r="7" fill="url(#msG)"/><path d="M56.5 92h7M60 88.500v7" stroke="#3a0a1a" stroke-width="2.2" stroke-linecap="round"/>' +
    '<rect x="34" y="102" width="52" height="7" fill="#3a0a1a" stroke="#FDBA21" stroke-width="1.5"/><rect x="54" y="100.500" width="12" height="10" rx="2.500" fill="url(#msG)"/>' +
    '<g class="ms-arm-l"><rect x="12" y="82" width="16" height="12" rx="6" fill="#52102a" stroke="#FDBA21" stroke-width="2"/></g>' +
    '<g class="ms-arm-r"><rect x="92" y="82" width="16" height="12" rx="6" fill="#52102a" stroke="#FDBA21" stroke-width="2"/></g>' +
    '<rect x="6" y="46" width="9" height="20" rx="4.5" fill="url(#msG)"/><rect x="105" y="46" width="9" height="20" rx="4.5" fill="url(#msG)"/>' +
    '<rect x="12" y="28" width="96" height="58" rx="24" fill="url(#msH)" stroke="#FDBA21" stroke-width="3"/>' +
    '<rect x="22" y="38" width="76" height="38" rx="17" fill="#240510"/>' +
    '<g class="ms-eyes"><ellipse cx="45" cy="54" rx="7" ry="9" fill="#FFD65C"/><ellipse cx="75" cy="54" rx="7" ry="9" fill="#FFD65C"/><circle cx="47" cy="51" r="2.6" fill="#fff"/><circle cx="77" cy="51" r="2.6" fill="#fff"/></g>' +
    '<path d="M50 66q10 8 20 0" fill="none" stroke="#FFD65C" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="30" cy="66" r="4" fill="#ff8a8a" opacity=".55"/><circle cx="90" cy="66" r="4" fill="#ff8a8a" opacity=".55"/>' +
    /* قبعة التخرّج */
    '<path d="M60 4 100 20 60 34 20 20z" fill="#3a0a1a" stroke="#FDBA21" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M38 28v10q22 10 44 0V28" fill="#52102a" stroke="#FDBA21" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M96 22v14" stroke="#FDBA21" stroke-width="2.5" stroke-linecap="round"/><circle cx="96" cy="39" r="3.5" fill="url(#msG)"/></svg>';

  var root = document.createElement('div');
  root.id = 'msBot';
  root.innerHTML =
    '<button type="button" id="msLabel" tabindex="-1" aria-hidden="true">اسأل المعلم الصغير 💬</button>' +
    '<div id="msTip" role="button" tabindex="0">أهلاً! أنا <b>المعلم الصغير</b> 👋<br>اسألني عن أي شي بالموقع</div>' +
    '<button id="msFab" type="button" aria-label="افتح دردشة المعلم الصغير" aria-haspopup="dialog">' + ROBOT + '</button>' +
    '<section id="msPanel" role="dialog" aria-label="المعلم الصغير" aria-modal="false">' +
      '<header class="ms-head"><span class="ms-ava">' + ROBOT.replace(/ms(H|G)/g, 'ma$1') + '</span>' +
        '<div class="ms-ttl"><b>المعلم الصغير</b><span>مساعد موقع الأستاذ شادي الحايك</span></div>' +
        '<button type="button" class="ms-hbtn" id="msClear" title="محادثة جديدة" aria-label="محادثة جديدة">↺</button>' +
        '<button type="button" class="ms-hbtn" id="msClose" title="إغلاق" aria-label="إغلاق">✕</button></header>' +
      '<div class="ms-body" id="msBody" aria-live="polite"></div>' +
      '<footer class="ms-foot"><div class="ms-prev" id="msPrev" hidden><img id="msPrevImg" alt="الصورة المرفقة"><button type="button" id="msPrevX" aria-label="إزالة الصورة">✕</button></div>' +
      '<form class="ms-form" id="msForm"><button class="ms-tool" id="msPic" type="button" aria-label="أرفق صورة سؤال" title="صوّر سؤال">📷</button><button class="ms-tool" id="msMic" type="button" aria-label="اسأل بالصوت" title="اسأل بالصوت">🎤</button><input type="file" id="msFile" accept="image/*" hidden><textarea class="ms-in" id="msIn" rows="1" maxlength="400" placeholder="اكتب سؤالك أو صوّره أو احكيه..." aria-label="سؤالك"></textarea>' +
        '<button class="ms-send" id="msSend" type="submit" aria-label="إرسال"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>' +
        '<div class="ms-note">بجاوب على أسئلتك، وللأمور الخاصة راسل الأستاذ على واتساب.</div></footer>' +
    '</section>';

  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(HKEY) || '[]').slice(-16); } catch (e) {}
  var greeting = 'أهلاً فيك! أنا المعلم الصغير 👋 بساعدك بمعلومات الموقع: مواعيد الحصص، جروبات الواتساب، الحصص والامتحانات، وطرق التواصل مع الأستاذ شادي.';
  var CHIPS = ['مواعيد الحصص', 'جروبات الواتساب', 'كيف أشاهد الحصص؟', 'كيف أتواصل مع الأستاذ؟'];
  var busy = false;

  function $(id) { return document.getElementById(id); }
  function save() { try { sessionStorage.setItem(HKEY, JSON.stringify(hist.slice(-16))); } catch (e) {} }

  // نص آمن + روابط https قابلة للضغط (بدون innerHTML من النص)
  function fill(el, text) {
    var re = /(https?:\/\/[^\s<>"'،؛)]+)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = document.createElement('a');
      a.href = m[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = m[1].replace(/^https?:\/\//, '').replace(/\/$/, '');
      el.appendChild(a); last = m.index + m[1].length;
    }
    if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
  }
  function add(role, text) {
    var d = document.createElement('div');
    d.className = 'ms-m ' + (role === 'user' ? 'me' : 'bot');
    fill(d, text);
    $('msBody').appendChild(d);
    scroll();
    return d;
  }
  function scroll() { var b = $('msBody'); b.scrollTop = b.scrollHeight; }
  function chips() {
    var w = document.createElement('div'); w.className = 'ms-chips'; w.id = 'msChips';
    CHIPS.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ms-chip'; b.textContent = c;
      b.onclick = function () { send(c); };
      w.appendChild(b);
    });
    $('msBody').appendChild(w); scroll();
  }
  function render() {
    $('msBody').innerHTML = '';
    add('assistant', greeting);
    hist.forEach(function (h) { add(h.role, h.content); });
    if (!hist.length) chips();
  }
  function typing(on) {
    var t = $('msTyping');
    if (on && !t) { t = document.createElement('div'); t.id = 'msTyping'; t.className = 'ms-typing'; t.innerHTML = '<i></i><i></i><i></i>'; $('msBody').appendChild(t); scroll(); }
    if (!on && t) t.remove();
  }


  var pendingImg = '';
  function showPrev() { var w = $('msPrev'); if (pendingImg) { $('msPrevImg').src = pendingImg; w.hidden = false; } else { w.hidden = true; $('msPrevImg').removeAttribute('src'); } }
  // تصغير الصورة قبل الإرسال (أقصى 1280px، JPEG) عشان تطلع خفيفة وسريعة
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1280, w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
        var q = 0.82, out = cv.toDataURL('image/jpeg', q);
        while (out.length > 700000 && q > 0.4) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
        cb(out.length <= 780000 ? out : '');
      };
      im.onerror = function () { cb(''); };
      im.src = fr.result;
    };
    fr.onerror = function () { cb(''); };
    fr.readAsDataURL(file);
  }
  // الصوت: التعرّف على الكلام من المتصفح (مجاني، بالعربي)
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  function stopMic() { listening = false; var b = $('msMic'); if (b) b.classList.remove('on'); try { rec && rec.stop(); } catch (e) {} }
  function toggleMic() {
    if (!SR) { add('assistant', 'متصفحك ما بيدعم الإدخال الصوتي. جرّب Chrome، أو اكتب سؤالك 🙏'); return; }
    if (listening) { stopMic(); return; }
    rec = new SR(); rec.lang = 'ar-JO'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    var base = $('msIn').value ? $('msIn').value + ' ' : '', finalTxt = '';
    rec.onresult = function (e) {
      var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      finalTxt = t; $('msIn').value = (base + t).slice(0, 400); grow();
    };
    rec.onerror = function (e) { stopMic(); if (e.error === 'not-allowed' || e.error === 'service-not-allowed') add('assistant', 'لازم تسمح للموقع باستخدام المايكروفون من إعدادات المتصفح 🎤'); };
    rec.onend = function () { var was = listening; stopMic(); if (was && finalTxt.trim()) send($('msIn').value); };
    try { rec.start(); listening = true; $('msMic').classList.add('on'); } catch (e) { stopMic(); }
  }

  function send(text) {
    text = String(text || '').trim().slice(0, 400);
    var img = pendingImg;
    if ((!text && !img) || busy) return;
    if (!text) text = 'حل لي هذا السؤال';
    var c = $('msChips'); if (c) c.remove();
    var um = add('user', (img ? '📷 ' : '') + text);
    if (img) { var th = document.createElement('img'); th.src = img; th.className = 'ms-thumb'; um.appendChild(th); }
    pendingImg = ''; showPrev();
    var sendHist = hist.slice(-12);
    hist.push({ role: 'user', content: (img ? '[صورة] ' : '') + text }); save();
    $('msIn').value = ''; grow();
    busy = true; $('msSend').disabled = true; typing(true);
    var t0 = Date.now();
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, img ? 50000 : 35000);
    fetch(API + '/api/assistant/chat', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json', 'X-Device-Id': DEV }),
      body: JSON.stringify({ message: text, history: sendHist, image: img || undefined }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, d: d }; }); })
      .then(function (x) { var wait = Math.max(0, 900 - (Date.now() - t0)); return new Promise(function (ok) { setTimeout(function () { ok(x); }, wait); }); })
      .then(function (x) {
        typing(false);
        var ans = x.ok && x.d.answer ? x.d.answer : (x.status === 429 ? 'أسئلتك كثيرة بوقت قصير، جرّب بعد شوي 🙏' : (x.d && x.d.error) || 'صار خطأ، جرّب مرة ثانية.');
        add('assistant', ans);
        if (x.ok && x.d.answer) { hist.push({ role: 'assistant', content: x.d.answer }); save(); }
      })
      .catch(function () { typing(false); add('assistant', 'تعذّر الاتصال بالخادم. تأكد من الإنترنت وجرّب مرة ثانية.'); })
      .then(function () { clearTimeout(timer); busy = false; $('msSend').disabled = false; $('msIn').focus(); });
  }
  function grow() { var i = $('msIn'); i.style.height = 'auto'; i.style.height = Math.min(96, i.scrollHeight) + 'px'; }

  function open() {
    root.classList.add('open'); render(); setTimeout(function () { $('msIn').focus(); }, 60);
    try { sessionStorage.setItem('ms_tip_done', '1'); } catch (e) {}
  }
  function close() { stopMic(); root.classList.remove('open'); }

  function init(info) {
    if (info && info.on === false) return;
    if (info && info.greeting) greeting = info.greeting;
    document.body.appendChild(root);
    $('msFab').onclick = open; $('msLabel').onclick = open; $('msTip').onclick = open;
    $('msTip').onkeydown = function (e) { if (e.key === 'Enter') open(); };
    $('msClose').onclick = close;
    $('msClear').onclick = function () { hist = []; pendingImg = ''; showPrev(); stopMic(); save(); render(); };
    $('msForm').onsubmit = function (e) { e.preventDefault(); send($('msIn').value); };
    $('msIn').addEventListener('input', grow);
    $('msMic').onclick = toggleMic;
    $('msPic').onclick = function () { $('msFile').click(); };
    $('msFile').onchange = function () {
      var f = this.files && this.files[0]; this.value = '';
      if (!f) return;
      if (!/^image\//.test(f.type)) { add('assistant', 'هاي مش صورة، اختار صورة السؤال 🙏'); return; }
      shrink(f, function (d) { if (!d) { add('assistant', 'ما قدرت أجهّز الصورة، جرّب صورة ثانية.'); return; } pendingImg = d; showPrev(); $('msIn').focus(); });
    };
    $('msPrevX').onclick = function () { pendingImg = ''; showPrev(); };
    $('msIn').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('msIn').value); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('open')) close(); });
    var seen = false; try { seen = sessionStorage.getItem('ms_tip_done') === '1'; } catch (e) {}
    if (!seen) {
      setTimeout(function () { if (!root.classList.contains('open')) $('msTip').classList.add('show'); }, 4000);
      setTimeout(function () { $('msTip').classList.remove('show'); try { sessionStorage.setItem('ms_tip_done', '1'); } catch (e) {} }, 13000);
    }
  }
  function start() {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(API + '/api/assistant/info', { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { clearTimeout(t); if (d && d.ok) init(d); })
      .catch(function () { clearTimeout(t); /* السيرفر مش متاح: ما بنظهر البوت */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
