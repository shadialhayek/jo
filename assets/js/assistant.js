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
  try { DEV = localStorage.getItem('sa_device_id') || ''; } catch (e) {}

  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/js\/assistant\.js.*$/, '') : 'assets/') + 'assistant.css?v=4';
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
      '<footer class="ms-foot"><form class="ms-form" id="msForm"><textarea class="ms-in" id="msIn" rows="1" maxlength="400" placeholder="اكتب سؤالك هون..." aria-label="سؤالك"></textarea>' +
        '<button class="ms-send" id="msSend" type="submit" aria-label="إرسال"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></form>' +
        '<div class="ms-note">بجاوب من معلومات الموقع بس. للأمور الثانية راسل الأستاذ على واتساب.</div></footer>' +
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

  function send(text) {
    text = String(text || '').trim().slice(0, 400);
    if (!text || busy) return;
    var c = $('msChips'); if (c) c.remove();
    add('user', text);
    var sendHist = hist.slice(-12);
    hist.push({ role: 'user', content: text }); save();
    $('msIn').value = ''; grow();
    busy = true; $('msSend').disabled = true; typing(true);
    var t0 = Date.now();
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 35000);
    fetch(API + '/api/assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': DEV },
      body: JSON.stringify({ message: text, history: sendHist }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, d: d }; }); })
      .then(function (x) { var wait = Math.max(0, 2200 - (Date.now() - t0)); return new Promise(function (ok) { setTimeout(function () { ok(x); }, wait); }); })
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
  function close() { root.classList.remove('open'); }

  function init(info) {
    if (info && info.on === false) return;
    if (info && info.greeting) greeting = info.greeting;
    document.body.appendChild(root);
    $('msFab').onclick = open; $('msLabel').onclick = open; $('msTip').onclick = open;
    $('msTip').onkeydown = function (e) { if (e.key === 'Enter') open(); };
    $('msClose').onclick = close;
    $('msClear').onclick = function () { hist = []; save(); render(); };
    $('msForm').onsubmit = function (e) { e.preventDefault(); send($('msIn').value); };
    $('msIn').addEventListener('input', grow);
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
