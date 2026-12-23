// Arşiv sayfasının üç bölümü: arsiv.html (dergi), arsiv.html#video, arsiv.html#gorsel (ve #fotograflar, #gravurler, …)
// <head> içinde çalışır; seçilmeyen bölümleri site.css'teki html[data-bolum] kuralları gizler.
(function () {
  var GORSEL = ['gorsel', 'fotograflar', 'gravurler', 'haritalar', 'panoramalar'];
  function sec() {
    var h = location.hash.slice(1), b = h === 'video' ? 'video' : GORSEL.indexOf(h) > -1 ? 'gorsel' : 'dergi';
    document.documentElement.dataset.bolum = b;
    document.querySelectorAll('[data-bolum-link]').forEach(function (a) {
      if (a.dataset.bolumLink === b) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  sec();
  document.addEventListener('DOMContentLoaded', sec);
  addEventListener('hashchange', function () {
    sec();
    var y = document.getElementById(location.hash.slice(1)); // gizliyken kaydırılamayan görsel bölümü
    if (y) y.scrollIntoView();
  });
})();
