// Hazır ses dosyaları (MP3). ses/liste.json: { taban, yazilar: { "<mag>-<yazı sırası>": {baslik, yazar, sayi, …, sure, boyut} } }
// Dosyayı scripts/seslendir.py üretir. MP3'ler başka bir yere taşınırsa yalnız "taban" adresi değişir (sonu / ile biter).
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var soz = null;
  function liste() { return soz = soz || fetch('ses/liste.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function dakika(sn) { return Math.floor(sn / 60) + ':' + ('0' + sn % 60).slice(-2); }

  // İçindekiler listesinde MP3'ü olan yazıların "Dinle" tuşunun yanına bağlantı koyar
  window.kuyetaSes = {
    isaretle: function (kap, S) {
      liste().then(function (d) {
        kap.querySelectorAll('[data-dinle]').forEach(function (b) {
          var y = d.yazilar[S.mag + '-' + b.dataset.dinle], m = S.makaleler[+b.dataset.dinle];
          if (!y || y.baslik !== m.baslik || b.parentNode.querySelector('.mp3-bag')) return;
          b.insertAdjacentHTML('afterend', ' <a class="dinle-yazi mp3-bag" href="sesli.html#y' + S.mag + '-' + b.dataset.dinle + '" aria-label="MP3: ' + esc(m.baslik) + '">MP3</a>');
        });
      }).catch(function () {});
    }
  };

  var kutu = document.getElementById('sesli');
  if (!kutu) return;
  liste().then(function (d) {
    var kodlar = Object.keys(d.yazilar).sort(function (a, b) { return d.yazilar[a].baslik.localeCompare(d.yazilar[b].baslik, 'tr'); });
    kutu.innerHTML = kodlar.map(function (k) {
      var y = d.yazilar[k], adres = esc(d.taban + k + '.mp3');
      return '<article class="sesli" id="y' + k + '"><h2>' + esc(y.baslik) + '</h2>' +
        '<p><span>' + esc(y.yazar) + '</span> · <span>Sayı ' + esc(y.sayi) + '</span> · <span>' + esc(y.donem + ' ' + y.yil) + '</span> · <span>' + dakika(y.sure) + '</span></p>' +
        '<audio controls preload="none" src="' + adres + '" aria-label="' + esc(y.baslik) + '"></audio>' +
        '<div class="sesli-bag"><a href="arsiv.html?m=' + y.mag + '&amp;s=' + y.sayfa + '&amp;g=metin">Dergide oku</a>' +
        '<a href="' + adres + '" download="' + esc('KUYETA - ' + y.baslik.replace(/[\\/:*?"<>|]/g, '') + '.mp3') + '">İndir (' + (y.boyut / 1e6).toFixed(1).replace('.', ',') + ' MB)</a></div></article>';
    }).join('');
    // Biri başlayınca öbürü sussun
    kutu.addEventListener('play', function (e) { kutu.querySelectorAll('audio').forEach(function (a) { if (a !== e.target) a.pause(); }); }, true);
    var h = document.getElementById(location.hash.slice(1));
    if (h) { h.classList.add('secili'); h.scrollIntoView(); } // sonradan eklenen öğede :target çalışmıyor
  }).catch(function () { kutu.innerHTML = '<p>Ses listesi yüklenemedi. Sayfayı yenileyin.</p>'; });
})();
