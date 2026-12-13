// ===== لوحة الشرف الحية =====
// بتجيب من السيرفر (لوحة الأدمن) الطلاب اللي معدلهم العام (متوسط كل امتحاناتهم) الحد الأدنى اللي بيحدده الأدمن (الافتراضي 75%)،
// وبتستبدل القائمة تلقائياً. إذا فشل الاتصال بتضل القائمة القديمة ظاهرة.
(function(){
  var API = (window.StudentAccountConfig && window.StudentAccountConfig.api) || 'https://162-35-38-7.sslip.io';
  var body = document.getElementById('rankingBody');
  if (!body) return;

  function fmt(n){ n = Math.round(Number(n) * 10) / 10; return String(n).replace(/\.0$/, ''); }

  function render(list, medals){
    var md = medals || { count: 3, icons: ['🥇','🥈','🥉'], rest: '🏅' };
    var frag = document.createDocumentFragment();
    list.forEach(function(s, i){
      var tr = document.createElement('tr');
      tr.setAttribute('data-name', s.name);
      var a = document.createElement('td');
      if (i < md.count) {
        var ic = document.createElement('span'); ic.className = 'medal'; ic.textContent = i < 3 ? md.icons[i] : md.rest;
        tr.className = i < 3 ? 'medal-' + (i + 1) : 'medal-n';
        a.appendChild(ic);
      }
      a.appendChild(document.createTextNode(s.name));
      var b = document.createElement('td'); b.textContent = fmt(s.avg) + '/100';
      var c = document.createElement('td'); c.textContent = (s.exams != null ? s.exams : '');
      tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); frag.appendChild(tr);
    });
    body.innerHTML = '';
    body.appendChild(frag);
    var input = document.getElementById('rankingSearch');
    if (input) input.dispatchEvent(new Event('input'));     // يحدّث العدّاد والفلترة
  }

  var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 12000);
  fetch(API + '/api/honor', ctrl ? { signal: ctrl.signal } : {})
    .then(function(r){ return r.json(); })
    .then(function(d){
      clearTimeout(timer);
      if (d && d.ok && d.min) { var nb = document.querySelector('.honor-note b'); if (nb) nb.textContent = d.min + '% فأكثر'; }
      if (d && d.ok && Array.isArray(d.students)) render(d.students, d.medals);   // الأدمن هو المرجع: لو فاضية بتظهر فاضية (ما بنرجع للقائمة القديمة المكتوبة بالصفحة)
    })
    .catch(function(){ clearTimeout(timer); });
})();
