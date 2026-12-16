/* تثبيت الموقع كتطبيق: تسجيل الخدمة + زر "ثبّت التطبيق" (بيظهر مرة وحدة لما المتصفح بيسمح) */
(function () {
  'use strict';
  // كود الدعوة: ?ref=ABC123 بينحفظ لحد ما الطالب يسجّل
  try { var rf = new URLSearchParams(location.search).get('ref'); if (rf && /^[A-Za-z0-9]{4,8}$/.test(rf)) localStorage.setItem('jo_ref', rf.toUpperCase()); } catch (e) {}
  if ('serviceWorker' in navigator && /^https:|^http:\/\/localhost/.test(location.protocol + '//' + location.host)) {
    var base = (document.currentScript && document.currentScript.src || '').replace(/assets\/js\/pwa\.js.*$/, '');
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
  }
  var ev = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); ev = e; window.__pwaEvent = e;
    try { if (localStorage.getItem('pwa_dismissed') === '1') return; } catch (x) {}
    var b = document.createElement('div');
    b.setAttribute('dir', 'rtl');
    b.style.cssText = 'position:fixed;inset-inline:12px;bottom:12px;z-index:99998;background:#52102a;color:#FFD65C;border:1px solid #FDBA21;border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 30px rgba(0,0,0,.5);font:600 14px system-ui,sans-serif;max-width:420px;margin-inline:auto';
    b.innerHTML = '<span style="flex:1">📲 ثبّت موقع الأستاذ شادي كتطبيق على جوالك</span>';
    var ok = document.createElement('button'), no = document.createElement('button');
    ok.textContent = 'تثبيت'; no.textContent = '✕';
    ok.style.cssText = 'border:0;border-radius:10px;background:#FDBA21;color:#240510;padding:8px 14px;font-weight:700;cursor:pointer';
    no.style.cssText = 'border:0;background:transparent;color:#fff;font-size:18px;cursor:pointer';
    ok.onclick = function () { b.remove(); ev.prompt(); ev = null; window.__pwaEvent = null; };
    no.onclick = function () { b.remove(); try { localStorage.setItem('pwa_dismissed', '1'); } catch (x) {} };
    b.append(ok, no); document.body.appendChild(b);
  });
})();
