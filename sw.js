/* خدمة بسيطة: بتخلي الموقع يتثبّت كتطبيق. ما بتخزّن أي صفحة (عشان التحديثات تظهر فوراً)، وبس بتعرض شاشة "لا يوجد إنترنت" لو انقطع النت */
const OFFLINE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لا يوجد اتصال</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#240510;color:#FFD65C;font-family:system-ui,sans-serif;text-align:center;padding:24px" dir="rtl"><div><div style="font-size:48px">📡</div><h2>ما في اتصال بالإنترنت</h2><p style="color:#fff">تأكد من النت وجرّب مرة ثانية.</p><button onclick="location.reload()" style="padding:12px 24px;border:0;border-radius:12px;background:#FDBA21;font-size:16px">إعادة المحاولة</button></div></body>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
