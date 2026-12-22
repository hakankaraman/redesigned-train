// Güncel haberler (haberler.json) ve görsel arşiv (gorsel-arsivi.json).
// İki dosyayı da scripts/icerik_listele.py klasörlerden üretir.
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function al(ad) { return fetch(ad).then(function (r) { if (!r.ok) throw new Error(ad); return r.json(); }); }
  // yalnız site içi ya da http(s) bağlantılar
  function guvenli(y) { return y && (/^https?:\/\//i.test(y) || !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(y)) ? y : ''; }
  function disari(y) { return /^https?:/i.test(y) ? ' target="_blank" rel="noopener"' : ''; }
  var BOLUM = [['fotograflar', 'Fotoğraflar', 'fotoğraf'], ['gravurler', 'Gravürler', 'gravür'], ['haritalar', 'Haritalar', 'harita'], ['panoramalar', 'Panoramalar', 'panorama']];
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  // ---------- haberler ----------
  document.querySelectorAll('[data-haberler]').forEach(function (kutu) {
    al('haberler.json').then(function (d) {
      var n = parseInt(kutu.dataset.haberler, 10) || d.haberler.length;
      kutu.innerHTML = d.haberler.slice(0, n).map(function (h) {
        var g = h.gun.split('-'), y = guvenli(h.baglanti), b = esc(h.baslik || 'Başlıksız haber');
        return '<article class="haber">' + (h.img ? '<img src="' + esc(h.img) + '" alt="" loading="lazy">' : '') +
          '<time datetime="' + h.gun + '">' + (+g[2]) + ' ' + AYLAR[g[1] - 1] + ' ' + g[0] + '</time>' +
          '<h3>' + (y ? '<a href="' + esc(y) + '"' + disari(y) + '>' + b + '</a>' : b) + '</h3>' +
          (h.metin ? '<p>' + esc(h.metin).replace(/\n+/g, '<br>') + '</p>' : '') + '</article>';
      }).join('') || '<p class="bos">Henüz haber yok.</p>';
    }).catch(function () { kutu.innerHTML = '<p class="bos">Haberler yüklenemedi. Sayfayı yenileyin.</p>'; });
  });

  // ---------- görsel arşiv ----------
  var ana = document.querySelector('[data-gorsel-bolumler]'), arsiv = document.getElementById('gorsel-arsiv');
  if (!ana && !arsiv) return;
  function tarih(g) { return g.tarih || 'Tarih bilinmiyor'; }
  function kaynak(g) { return g.kaynak ? 'Kaynak: ' + g.kaynak : 'Kaynak eklenecek'; }
  function ad(g) { return g.baslik || 'Adsız görsel'; }
  al('gorsel-arsivi.json').then(function (d) {
    if (ana) ana.innerHTML = BOLUM.map(function (b) {
      var l = d.bolumler[b[0]] || [];
      return '<a class="gorsel-bolum" href="gorsel-arsiv.html#' + b[0] + '">' +
        (l.length ? '<img src="' + esc(l[0].img) + '" alt="" loading="lazy">' : '<span class="bos-kapak">Hazırlanıyor</span>') +
        '<strong>' + b[1] + '</strong><span>' + (l.length ? l.length + ' ' + b[2] : 'Yakında') + '</span></a>';
    }).join('');
    if (arsiv) sayfa(d.bolumler);
  }).catch(function () { (ana || arsiv).innerHTML = '<p class="bos">Görseller yüklenemedi. Sayfayı yenileyin.</p>'; });

  function sayfa(bolumler) {
    var hepsi = [];
    arsiv.innerHTML = '<nav class="gorsel-sekme" aria-label="Görsel arşiv bölümleri">' + BOLUM.map(function (b) {
      return '<a href="#' + b[0] + '">' + b[1] + ' (' + (bolumler[b[0]] || []).length + ')</a>';
    }).join('') + '</nav>' + BOLUM.map(function (b) {
      var l = bolumler[b[0]] || [];
      return '<section class="gorsel-kume" id="' + b[0] + '" aria-labelledby="b-' + b[0] + '"><h2 id="b-' + b[0] + '">' + b[1] + '</h2>' +
        (l.length ? '<div class="gorsel-izgara">' + l.map(function (g) {
          return '<button type="button" class="gorsel" data-i="' + (hepsi.push(g) - 1) + '"><img src="' + esc(g.img) + '" alt="" loading="lazy">' +
            '<span><strong>' + esc(ad(g)) + '</strong><span>' + esc(tarih(g)) + '</span><span>' + esc(kaynak(g)) + '</span></span></button>';
        }).join('') + '</div>' : '<p class="bos">Bu bölüm hazırlanıyor.</p>') + '</section>';
    }).join('');
    if (location.hash) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }

    var p = document.createElement('dialog'), i = 0;
    p.className = 'gorsel-pencere';
    p.setAttribute('aria-label', 'Büyük görsel');
    p.innerHTML = '<div class="gorsel-arac"><button type="button" data-yon="-1" aria-label="Önceki görsel">‹</button>' +
      '<button type="button" data-yon="1" aria-label="Sonraki görsel">›</button><button type="button" data-kapat>✕ Kapat</button></div><div class="gorsel-ic" aria-live="polite"></div>';
    document.body.appendChild(p);
    function goster(n) {
      i = (n + hepsi.length) % hepsi.length;
      var g = hepsi[i], y = guvenli(g.baglanti);
      p.querySelector('.gorsel-ic').innerHTML = '<img src="' + esc(g.img) + '" alt="' + esc(ad(g)) + '"><h2>' + esc(ad(g)) + '</h2>' +
        '<p>' + esc(tarih(g)) + '</p><p>' + esc(kaynak(g)) + '</p>' + (g.not ? '<p>' + esc(g.not) + '</p>' : '') +
        (y ? '<p><a href="' + esc(y) + '"' + disari(y) + '>Kaynağı aç</a></p>' : '');
    }
    arsiv.addEventListener('click', function (e) {
      var b = e.target.closest('.gorsel'); if (!b) return;
      goster(+b.dataset.i); p.showModal();
    });
    p.addEventListener('click', function (e) {
      if (e.target === p || e.target.closest('[data-kapat]')) return p.close();
      var b = e.target.closest('[data-yon]'); if (b) goster(i + +b.dataset.yon);
    });
    p.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') goster(i + 1); else if (e.key === 'ArrowLeft') goster(i - 1);
    });
  }
})();
