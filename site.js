// Telefonda menüyü aç / kapat
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('ana-menu');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var acik = nav.classList.toggle('acik');
      btn.setAttribute('aria-expanded', acik ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('acik');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Önemli günler: tür ve ay düğmeleri
  document.querySelectorAll('[data-secim]').forEach(function (grup) {
    var dugmeler = grup.querySelectorAll('button');
    dugmeler.forEach(function (b) {
      b.addEventListener('click', function () {
        dugmeler.forEach(function (d) {
          d.setAttribute('style', d === b ? grup.dataset.on : grup.dataset.off);
          d.setAttribute(grup.dataset.attr, d === b ? grup.dataset.yes : 'false');
        });
      });
    });
  });
});
