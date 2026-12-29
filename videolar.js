// KUYETA YouTube videoları: kapak resmine tıklayınca sayfada oynatılır (videolar.json)
(function () {
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var kutular = document.querySelectorAll('[data-videolar]');
  if (!kutular.length) return;
  fetch('videolar.json').then(function (r) { return r.json(); }).then(function (d) {
    kutular.forEach(function (kutu) {
      var adet = +kutu.getAttribute('data-videolar') || d.videolar.length;
      kutu.innerHTML = d.videolar.slice(0, adet).map(function (v) {
        var baslik = v.site_basligi || v.baslik, t = v.tarih ? v.tarih.split('-') : null;
        return '<article class="video" data-id="' + esc(v.id) + '">' +
          '<button type="button" class="oynat" aria-label="Oynat: ' + esc(baslik) + '">' +
          '<img loading="lazy" src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="">' +
          (v.sure ? '<span class="sure">' + esc(v.sure) + '</span>' : '') + '</button>' +
          '<strong>' + esc(baslik) + '</strong>' +
          '<span>' + (t ? AYLAR[+t[1] - 1] + ' ' + t[0] + ' · ' : '') +
          '<a href="https://www.youtube.com/watch?v=' + esc(v.id) + '" target="_blank" rel="noopener">YouTube\'da aç</a></span></article>';
      }).join('');
    });
  }).catch(function () {
    kutular.forEach(function (k) { k.innerHTML = '<p class="bos">Video listesi yüklenemedi. Sayfayı yenileyin.</p>'; });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.video .oynat');
    if (!b) return;
    var id = b.parentNode.getAttribute('data-id');
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
    f.title = b.getAttribute('aria-label').replace(/^(Oynat|Play): /, '');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    b.replaceWith(f);
  });
})();
