// Sayı sayfası (ilk 13 sayı dışındakiler): kapak, içindekiler ve dergi bağlantısı.
// Veriler sitenin kendi dosyalarından gelir: sayilar.json + makaleler.json.
function kapakYazi(s) {
  if (!s || !(s.on_kapak || s.arka_kapak)) return '';
  var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  return '<figcaption class="kapak-yazi">' + (s.on_kapak ? '<span><b>Ön kapak:</b> ' + e(s.on_kapak) + '</span>' : '') +
    (s.arka_kapak ? '<span><b>Arka kapak:</b> ' + e(s.arka_kapak) + '</span>' : '') + '</figcaption>';
}
window.kapakYazi = kapakYazi;
(function () {
  var p = new URLSearchParams(location.search), m = parseInt(p.get('m'), 10);
  if ([3,4,5,6,7,8,9,10,11,12,13,14,15,21,22,23,24,25,27,28,29,30,31,32,33,34,35,36,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,141,142,143,144,145,146,147,148,149,151,152,155].indexOf(m) >= 0) return; // tam metni olan sayılar: okuyucu (ilk-sayilar.js), scripts/yayinla.py yazar
  window.sayiOzet = true;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ad(s) { return s.sayi ? 'Sayı ' + s.sayi.replace(/-/g, ' · ') : s.donem; }
  function tarih(s) { return s.sayi ? s.donem.replace(/ - /g, ' – ') + ' ' + s.yil : s.yil; }
  var AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
  function ay(s) { var i = AYLAR.indexOf(String(s.donem).split(/\s|-/)[0].toLocaleLowerCase('tr')); return i < 0 ? 12 : i; }
  function sira(a, b) { return (+a.yil - +b.yil) || (ay(a) - ay(b)) || (a.mag - b.mag); }
  Promise.all([fetch('sayilar.json').then(function (r) { return r.json(); }),
    fetch('makaleler.json').then(function (r) { return r.json(); }).catch(function () { return { makaleler: [] }; })])
    .then(function (v) {
      var hepsi = v[0].sayilar.slice().sort(sira);
      var s = hepsi.filter(function (x) { return x.mag === m; })[0];
      if (!s) { $('baslik').innerHTML = '<h1 style="margin:0;font-size:40px;line-height:1.1">Sayı bulunamadı</h1><p><a href="arsiv.html">Dergi arşivine dön</a></p>'; return; }
      document.title = ad(s) + ' · ' + tarih(s) + ' · Kuyeta org test sayfası';
      var i = hepsi.indexOf(s), onceki = hepsi[i - 1], sonraki = hepsi[i + 1];
      $('geri').innerHTML = '← Dergi arşivi'; $('geri').href = 'arsiv.html';
      $('baslik').innerHTML = '<h1 style="margin:0;font-size:40px;line-height:1.1">' + esc(ad(s)) + '</h1>' +
        '<p style="margin:0;color:var(--metin2);font-size:20px">' + esc(tarih(s)) + '</p>' +
        '<p style="margin:0;display:flex;gap:16px;flex-wrap:wrap;font-weight:500">' +
        (onceki ? '<a href="sayi.html?m=' + onceki.mag + '">← ' + esc(ad(onceki)) + '</a>' : '') +
        (sonraki ? '<a href="sayi.html?m=' + sonraki.mag + '">' + esc(ad(sonraki)) + ' →</a>' : '') + '</p>';
      var s0 = parseInt(p.get('s'), 10);
      var mk = v[1].makaleler.filter(function (x) { return +x.mag === m; }).sort(function (a, b) {
        return (parseInt(a.sayfa, 10) || 999) - (parseInt(b.sayfa, 10) || 999);
      });
      var oku = s.pdf ? '<a class="sayi-dugme" href="' + esc(s.pdf) + '" target="_blank" rel="noopener">Dergiyi oku (PDF)</a>' : '';
      $('icindekiler').innerHTML = '<div class="sayi-ozet">' +
        (s.kapak ? '<figure class="sayi-kapak-kutu"><img class="sayi-kapak" src="' + esc(s.kapak) + '" alt="' + esc(ad(s)) + ' kapağı">' + kapakYazi(s) + '</figure>' : '') +
        '<div class="sayi-sag">' + oku +
        (mk.length ? '<section class="icindekiler"><h2>İçindekiler</h2><ol>' + mk.map(function (x) {
          var bu = s0 && String(x.sayfa).split(/[,\s]+/).some(function (n) { return parseInt(n, 10) === s0; });
          return '<li' + (bu ? ' class="secili"' : '') + '><span>' + esc(x.baslik) + '</span> <span style="color:var(--soluk)">· ' +
            '<a href="arsiv.html?yazar=' + encodeURIComponent(x.yazar || '') + '">' + esc(x.yazar) + '</a>' + (x.sayfa ? ' · s. ' + esc(x.sayfa) : '') + '</span></li>';
        }).join('') + '</ol></section>' : '<p class="ocr-not">Bu sayının içindekiler listesi henüz eklenmedi.</p>') +
        '<p class="ocr-not">Bu sayının tam metni sırayla eklenecek. Şimdilik dergiyi ' + (s.yumpu ? 'aşağıdaki okuyucuda' : 'PDF olarak') + ' okuyabilirsiniz.</p>' +
        '</div></div>' +
        (s.yumpu ? '<iframe class="sayi-yumpu" src="https://www.yumpu.com/tr/embed/view/' + encodeURIComponent(s.yumpu) + '" title="' + esc(ad(s)) + ' dergi okuyucu" allowfullscreen></iframe>' : '');
      $('sayfa-nav').remove(); $('sayfalar').remove();
      var not = document.querySelector('main > .ocr-not'); if (not) not.remove();
      var secili = document.querySelector('.secili'); if (secili) secili.scrollIntoView({ block: 'center' });
    });
})();
