// Telefonda menüyü aç / kapat
var KUYETA_KOK = (document.currentScript && document.currentScript.src || '').replace(/site\.js[^\/]*$/, '');
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('ana-menu');
  var altlar = nav ? [].slice.call(nav.querySelectorAll('.alt-menu')) : [];
  // Bilgisayarda açılan menüler (Biz Kimiz?, Arşiv): biri açılınca öbürü, dışarı tıklayınca ya da Esc ile hepsi kapanır
  var telefon = function () { return btn && getComputedStyle(btn).display !== 'none'; };
  if (altlar.length) document.addEventListener('click', function (e) {
    if (!telefon()) altlar.forEach(function (alt) { if (!alt.contains(e.target)) alt.open = false; });
  });
  altlar.forEach(function (alt) {
    alt.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && alt.open && !telefon()) { alt.open = false; alt.querySelector('summary').focus(); }
    });
  });
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var acik = nav.classList.toggle('acik');
      btn.setAttribute('aria-expanded', acik ? 'true' : 'false');
      altlar.forEach(function (alt) { alt.open = acik; }); // telefonda alt başlıklar menüyle birlikte görünür
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        altlar.forEach(function (alt) { alt.open = false; });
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

// Telif koruması: altbilgi notu, kopyalanan metne kaynak satırı, görsel uyarısı
(function () {
  var NOT = '© 2003–2027 KUYETA ve yazarları. Tüm hakları saklıdır. Metin ve görseller 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur; kaynak gösterilmesi şartıyla kısmen kopyalanabilir; tamamı izinsiz çoğaltılamaz.';

  // Sayfanın kaynak satırı. Sayı sayfası window.kuyetaKaynak ile ayrıntı (sayı, ay, yıl) verir.
  window.kuyetaKaynakSatiri = function (ek) {
    var k = window.kuyetaKaynak || ('Kuşadası Yerel Tarih (KUYETA), "' + document.title.split(' · ')[0] + '"');
    var adres = location.href.split('#')[0];
    return '\n\n' + kuyetaCevir('— Kaynak: ') + k + (ek ? ', ' + kuyetaCevir(ek) : '') + '. ' + adres + '\n' + kuyetaCevir(NOT);
  };

  function altbilgi() {
    if (document.querySelector('footer') || document.querySelector('.telif-not')) return;
    var f = document.createElement('footer');
    f.className = 'telif-not';
    f.innerHTML = '<strong>© 2003–2027 KUYETA ve yazarları. Tüm hakları saklıdır. Yazılar ve görseller izinsiz kopyalanamaz, çoğaltılamaz. Kaynak gösterilmesi şartıyla kısmen kopyalanabilir. İzin için: <a href="mailto:kuyeta@kuyeta.org">kuyeta@kuyeta.org</a></strong> Metin ve görseller 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur. <a href="' + KUYETA_KOK + 'telif.html">Telif ve kullanım koşulları</a>';
    document.body.appendChild(f);
  }

  function uyari(metin) {
    var u = document.querySelector('.telif-uyari');
    if (!u) { u = document.createElement('div'); u.className = 'telif-uyari'; u.setAttribute('role', 'status'); document.body.appendChild(u); }
    u.textContent = metin;
    u.classList.add('gorunur');
    clearTimeout(u._t);
    u._t = setTimeout(function () { u.classList.remove('gorunur'); }, 6000);
  }

  // Seçip kopyalanan metnin sonuna kaynak satırı eklenir (kısa seçimler hariç)
  document.addEventListener('copy', function (e) {
    var sec = String(window.getSelection ? window.getSelection() : '');
    if (sec.trim().length < 80 || !e.clipboardData) return;
    var n = window.getSelection().anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement), bl = el && el.closest('[data-kaynak-ek]');
    e.clipboardData.setData('text/plain', sec + window.kuyetaKaynakSatiri(bl ? bl.dataset.kaynakEk : ''));
    e.preventDefault();
    uyari('Kopyaladığınız metnin sonuna kaynak satırı eklendi. Alıntı yaparken lütfen kaynağı silmeyin.');
  });

  // Görselde sağ tık: engellemez, yalnızca uyarır
  document.addEventListener('contextmenu', function (e) {
    if (e.target.tagName === 'IMG') uyari('Görseller KUYETA arşivine aittir. Kullanmak için kuyeta@kuyeta.org adresinden izin isteyin ve kaynak gösterin.');
  });

  // Dergi okuma sayfalarında öne çıkan telif uyarısı
  function okumaUyarisi() {
    var main = document.querySelector('#sayfalar') ? document.querySelector('main') : document.getElementById('gor');
    if (!main || main.querySelector('.telif-kutu')) return;
    var k = document.createElement('div');
    k.className = 'telif-kutu';
    k.setAttribute('role', 'note');
    k.innerHTML = '<strong>Telif uyarısı:</strong> Bu dergideki yazılar, fotoğraflar ve görseller yazarlarımızın ve KUYETA\'nın telif hakkı altındadır. ' +
      '<strong>İzinsiz kopyalanamaz, çoğaltılamaz, başka bir yerde yayımlanamaz.</strong> ' +
      'Kaynak gösterilmesi şartıyla kısmen kopyalanabilir. İzin için: <a href="mailto:kuyeta@kuyeta.org">kuyeta@kuyeta.org</a> · <a href="' + KUYETA_KOK + 'telif.html">Koşullar</a>';
    if (window.kuyetaDil === 'en') {
      k.lang = 'en';
      k.innerHTML = '<strong>Copyright notice:</strong> The articles, photographs and images in this magazine are the copyright of our authors and KUYETA. ' +
        '<strong>They may not be copied, reproduced or published elsewhere without permission.</strong> ' +
        'Short extracts may be copied if the source is given. For permission: <a href="mailto:kuyeta@kuyeta.org">kuyeta@kuyeta.org</a> · <a href="' + KUYETA_KOK + 'telif.html">Terms</a>';
    }
    main.insertBefore(k, main.firstChild);
  }

  function hazir() { altbilgi(); okumaUyarisi(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir); else hazir();
})();
