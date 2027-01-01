// İlk sayılar: kapak listesi, tam metin arama ve sayı okuyucu (ilk-sayilar.json)
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Türkçe harfleri sadeleştir (aksan duyarsız arama); uzunluğu korur
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  function sade(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (c) { return HARF[c]; });
  }
  function vurgula(metin, kel) {
    var e = esc(metin);
    if (!kel) return e;
    var s = sade(metin), out = '', i = 0, j;
    while ((j = s.indexOf(kel, i)) > -1) {
      out += esc(metin.slice(i, j)) + '<mark>' + esc(metin.slice(j, j + kel.length)) + '</mark>';
      i = j + kel.length;
    }
    return out + esc(metin.slice(i));
  }
  function etiket(s) { return 'Sayı ' + s.sayi + ' · ' + s.donem + ' ' + s.yil; }

  if (window.sayiOzet && !$('kapaklar')) return;
  var json = function (r) { if (!r.ok) throw new Error(r.status); return r.json(); };
  // Kapak listesi ve tam metin arama bütün sayıları ister (ilk-sayilar.json). Okuyucu yalnız açılan sayıyı
  // ve künye dizinini yükler (sayi-metin/, scripts/sayilari_bol.py): dosya küçük kalır, Google metni okur.
  function okuyucuVerisi() {
    var m0 = +new URLSearchParams(location.search).get('m');
    return fetch('sayi-metin/dizin.json').then(json).then(function (d) {
      var x = d.sayilar.filter(function (y) { return y.mag === m0; })[0] || d.sayilar[0];
      return fetch('sayi-metin/' + x.mag + '.json').then(json).then(function (tam) {
        d.sayilar[d.sayilar.indexOf(x)] = tam;
        return d;
      });
    });
  }
  ($('kapaklar') ? fetch('ilk-sayilar.json').then(json) : okuyucuVerisi()).then(function (d) {
    if ($('kapaklar')) return liste(d.sayilar);
    // İngilizce çeviri (scripts/ceviri_kur.py üretir): ceviri-en/liste.json çevrilmiş sayılar, ceviri-en/<mag>.json metin
    var u = new URLSearchParams(location.search), m = u.get('m') || d.sayilar[0].mag;
    return fetch('ceviri-en/liste.json').then(function (r) { return r.json(); }).catch(function () { return []; }).then(function (ingilizce) {
      if (window.kuyetaDil !== 'en' || ingilizce.indexOf(+m) < 0) return okuyucu(d.sayilar, ingilizce);
      return fetch('ceviri-en/' + (+m) + '.json').then(function (r) { return r.json(); }).then(function (c) { okuyucu(d.sayilar, ingilizce, c); });
    });
  }).catch(function () {
    var o = $('ozet') || document.querySelector('#baslik h1');
    if (o) o.textContent = 'Sayılar yüklenemedi. Sayfayı yenileyin.';
  });

  function liste(sayilar) {
    $('kapaklar').innerHTML = sayilar.map(function (s) {
      return '<a class="kapak" href="sayi.html?m=' + s.mag + '">' +
        '<img loading="lazy" src="' + esc(s.sayfalar[0].img) + '" alt="' + esc(etiket(s)) + ' kapağı">' +
        '<strong>Sayı ' + esc(s.sayi) + '</strong><span>' + esc(s.donem + ' ' + s.yil) + ' · ' + s.sayfalar.length + ' sayfa</span></a>';
    }).join('');
    var top = sayilar.reduce(function (a, s) { return a + s.sayfalar.length; }, 0);
    var bos = '<strong style="color:var(--metin)">' + sayilar.length + ' sayı, ' + top + ' sayfa</strong> · bir kelime yazın';
    $('ozet').innerHTML = bos;

    var parcalar = [];
    sayilar.forEach(function (s) {
      s.sayfalar.forEach(function (p) {
        p.metin.forEach(function (t) { t = t.replace(/^# /, ''); parcalar.push({ s: s, p: p.n, t: t, a: sade(t) }); });
      });
    });

    function ara() {
      var k = sade($('q').value.trim());
      history.replaceState(null, '', location.pathname + (k ? '?q=' + encodeURIComponent($('q').value.trim()) : ''));
      if (k.length < 2) { $('bulunan').innerHTML = ''; $('ozet').innerHTML = bos; return; }
      var r = parcalar.filter(function (x) { return x.a.indexOf(k) > -1; });
      $('ozet').innerHTML = '<strong style="color:var(--metin)">' + r.length + ' yerde geçiyor</strong> · “' + esc($('q').value.trim()) + '”';
      $('bulunan').innerHTML = r.slice(0, 60).map(function (x) {
        var i = x.a.indexOf(k), bas = Math.max(0, i - 120), son = Math.min(x.t.length, i + k.length + 160);
        var parca = (bas ? '…' : '') + x.t.slice(bas, son) + (son < x.t.length ? '…' : '');
        return '<a class="bul" href="goruntule.html?m=' + x.s.mag + '&s=' + x.p + '&q=' + encodeURIComponent($('q').value.trim()) + '">' +
          '<small>' + esc(etiket(x.s)) + ' · s. ' + x.p + '</small><span>' + vurgula(parca, k) + '</span></a>';
      }).join('') + (r.length > 60 ? '<p class="ocr-not">İlk 60 sonuç gösteriliyor; aramayı daraltın.</p>' : '');
    }
    var z;
    $('q').addEventListener('input', function () { clearTimeout(z); z = setTimeout(ara, 150); });
    $('ara-form').addEventListener('submit', function (e) { e.preventDefault(); ara(); });
    var q0 = new URLSearchParams(location.search).get('q');
    if (q0) { $('q').value = q0; ara(); }
  }

  var AY = { 'Ocak': 'January', 'Şubat': 'February', 'Mart': 'March', 'Nisan': 'April', 'Mayıs': 'May', 'Haziran': 'June', 'Temmuz': 'July', 'Ağustos': 'August', 'Eylül': 'September', 'Ekim': 'October', 'Kasım': 'November', 'Aralık': 'December' };
  function donemEn(d) {
    return d.replace(/^(.*) Özel Sayı(sı)?$/, 'Special Issue: $1').replace(/^(.*) Anısına$/, 'In Memory of $1').replace(/[A-Za-zÇĞİÖŞÜçğıöşü]+/g, function (w) { return AY[w] || w; });
  }

  // c: İngilizce çeviri (yoksa Türkçe okuma)
  function okuyucuEn(sayilar, ingilizce, c, s, p) {
    var adEn = function (x) { return x.sayi ? 'Issue ' + x.sayi : donemEn(x.donem); };
    var tarih = (s.sayi ? donemEn(s.donem) + ' ' : '') + s.yil;
    var k = sade((p.get('q') || '').trim()), tr = 'sayi.html?m=' + s.mag + '&dil=tr';
    document.title = adEn(s) + ' · ' + tarih + ' · KUYETA';
    document.querySelector('main').lang = 'en';
    window.kuyetaKaynak = 'Kuşadası Yerel Tarih (KUYETA), ' + adEn(s) + ', ' + tarih + ' (English translation)';
    if ($('geri')) $('geri').textContent = '← Magazine archive';
    document.querySelector('main > .ocr-not').textContent = 'The Turkish text was transcribed from photographs of the printed magazine. Passages that could not be read are shown as [illegible].';
    var sirali = sayilar.filter(function (x) { return ingilizce.indexOf(x.mag) > -1; }), i = sirali.indexOf(s), onceki = sirali[i - 1], sonraki = sirali[i + 1];
    $('baslik').innerHTML = '<h1 style="margin:0;font-family:\'Source Serif 4\',Georgia,serif;font-size:40px;line-height:1.1">' + esc(adEn(s)) + '</h1>' +
      '<p style="margin:0;color:var(--metin2);font-size:20px">' + esc(tarih) + ' · ' + s.sayfalar.length + ' pages · <a href="' + esc(s.drive) + '" target="_blank" rel="noopener">Open the PDF</a></p>' +
      '<p style="margin:0;display:flex;gap:16px;flex-wrap:wrap;font-weight:500"><a href="' + tr + '" hreflang="tr" lang="tr">Türkçe oku</a>' +
      (onceki ? '<a href="sayi.html?m=' + onceki.mag + '&dil=en">← ' + esc(adEn(onceki)) + '</a>' : '') +
      (sonraki ? '<a href="sayi.html?m=' + sonraki.mag + '&dil=en">' + esc(adEn(sonraki)) + ' →</a>' : '') + '</p>' +
      '<p class="kaynak-not" style="margin:0">This English translation was made with artificial intelligence from the Turkish text. If the two differ, the Turkish original prevails.</p>';
    function foto(no) {
      var en = 1, fark = no - 1;
      s.sayfalar.forEach(function (x) { if (x.dergi && x.dergi <= no && no - x.dergi <= fark) { en = x.n; fark = no - x.dergi; } });
      return Math.min(s.sayfalar.length, en + fark);
    }
    $('icindekiler').innerHTML = (s.makaleler.length ? '<section class="icindekiler"><h2>Contents</h2><ol>' + s.makaleler.map(function (m, mi) {
      var ilk = parseInt(String(m.sayfa).split(/[,\-.]/)[0], 10);
      return '<li><a' + (ilk ? ' href="#s' + foto(ilk) + '"' : '') + '>' + esc(c.makaleler[mi]) + '</a> <span style="color:var(--soluk)">· ' + esc(m.yazar) + (m.sayfa ? ' · p. ' + esc(m.sayfa) : '') + '</span></li>';
    }).join('') + '</ol></section>' : '') +
      '<p class="atif"><strong>How to cite:</strong> Author, "Article title", ' + esc(window.kuyetaKaynak) + ', p. … , ' + esc(location.href.split(/[?#]/)[0]) + '?m=' + esc(s.mag) + '&amp;dil=en. Short quotations are free if the source is given; <a href="telif.html">permission is required</a> to reproduce the whole.</p>';
    $('sayfa-nav').innerHTML = s.sayfalar.map(function (x) { return '<a href="#s' + x.n + '" aria-label="Page ' + x.n + '">' + x.n + '</a>'; }).join('');
    $('sayfalar').innerHTML = s.sayfalar.map(function (x, xi) {
      var metin = c.sayfalar[xi].map(function (t) {
        var h = t.indexOf('# ') === 0;
        var ic = vurgula(h ? t.slice(2) : t, k).replace(/\[illegible\]/g, '<span class="okunamadi">[illegible]</span>');
        return h ? '<h3>' + ic + '</h3>' : '<p>' + ic + '</p>';
      }).join('') || '<p style="color:var(--soluk)">There is no readable text on this page (mostly photographs or images).</p>';
      return '<section class="sayfa" id="s' + x.n + '" data-kaynak-ek="' + (x.dergi ? 'magazine page ' + x.dergi : 'photograph ' + x.n) + '">' +
        '<figure><img loading="lazy" src="' + esc(x.img) + '" alt="' + esc(adEn(s)) + ', page photograph ' + x.n + '"></figure>' +
        '<div><h2><span>Photograph ' + x.n + (x.dergi ? ' <small style="font:400 14px \'Source Sans 3\',sans-serif;color:var(--soluk)">· magazine page ' + x.dergi + '</small>' : '') + '</span>' +
        '<a class="gor-ac" href="' + tr + '#s' + x.n + '" lang="tr">Türkçesi</a></h2>' +
        '<div class="metin">' + metin + '</div></div></section>';
    }).join('');
    var h = location.hash && document.querySelector(location.hash);
    if (h) h.scrollIntoView();
    buyutme();
  }

  function okuyucu(sayilar, ingilizce, c) {
    var p = new URLSearchParams(location.search);
    var s = sayilar.filter(function (x) { return String(x.mag) === p.get('m'); })[0] || sayilar[0];
    if (c) return okuyucuEn(sayilar, ingilizce, c, s, p);
    var k = sade((p.get('q') || '').trim());
    document.title = etiket(s) + ' · KUYETA';
    window.kuyetaKaynak = 'Kuşadası Yerel Tarih (KUYETA), Sayı ' + s.sayi + ', ' + s.donem + ' ' + s.yil;
    var i = sayilar.indexOf(s), onceki = sayilar[i - 1], sonraki = sayilar[i + 1];
    $('baslik').innerHTML = '<h1 style="margin:0;font-family:\'Source Serif 4\',Georgia,serif;font-size:40px;line-height:1.1">Sayı ' + esc(s.sayi) + '</h1>' +
      '<p style="margin:0;color:var(--metin2);font-size:20px">' + esc(s.donem + ' ' + s.yil) + ' · ' + s.sayfalar.length + ' sayfa · <a href="goruntule.html?m=' + s.mag + (k ? '&q=' + encodeURIComponent(p.get('q').trim()) : '') + '">Görüntüleyicide aç</a> · <a href="' + esc(s.drive) + '" target="_blank" rel="noopener">PDF\'i aç</a></p>' +
      '<p style="margin:0;display:flex;gap:16px;flex-wrap:wrap;font-weight:500">' +
      (window.kuyetaDil === 'en' && ingilizce.indexOf(s.mag) < 0 ? '<span>Bu sayının İngilizce çevirisi henüz hazır değil; Türkçe metin gösteriliyor.</span>' : '') +
      (ingilizce.indexOf(s.mag) > -1 ? '<a href="sayi.html?m=' + s.mag + '&dil=en" hreflang="en" lang="en">Read in English</a>' : '') +
      (onceki ? '<a href="sayi.html?m=' + onceki.mag + '">← Sayı ' + esc(onceki.sayi) + '</a>' : '') +
      (sonraki ? '<a href="sayi.html?m=' + sonraki.mag + '">Sayı ' + esc(sonraki.sayi) + ' →</a>' : '<a href="sayi.html?m=127">2009 sayıları →</a>') + '</p>';
    if (window.fetch && window.kapakYazi) fetch('sayilar.json').then(function (r) { return r.json(); }).then(function (d) {
      var k = d.sayilar.filter(function (x) { return x.mag === s.mag; })[0], y = window.kapakYazi(k);
      if (y) $('baslik').insertAdjacentHTML('beforeend', y.replace('figcaption', 'p').replace('</figcaption>', '</p>'));
    }).catch(function () {});
    // Dergi sayfa numarasından fotoğraf sırasına (sayfa başlığından okunan numaralarla tahmin)
    function foto(no) {
      var en = 1, fark = no - 1;
      s.sayfalar.forEach(function (x) { if (x.dergi && x.dergi <= no && no - x.dergi <= fark) { en = x.n; fark = no - x.dergi; } });
      return Math.min(s.sayfalar.length, en + fark);
    }
    $('icindekiler').innerHTML = s.makaleler.length ? '<section class="icindekiler"><h2>İçindekiler</h2><ol>' + s.makaleler.map(function (m, mi) {
      var ilk = parseInt(String(m.sayfa).split(/[,\-.]/)[0], 10);
      var hedef = ilk ? ' href="#s' + foto(ilk) + '"' : '';
      return '<li><a' + hedef + '>' + esc(m.baslik) + '</a> <span style="color:var(--soluk)">· ' + esc(m.yazar) + (m.sayfa ? ' · s. ' + esc(m.sayfa) : '') + '</span>' + (ilk ? ' <button type="button" class="dinle-yazi" data-dinle="' + mi + '" aria-label="Dinle: ' + esc(m.baslik) + '">Dinle</button>' : '') + '</li>';
    }).join('') + '</ol></section>' : '';
    if (window.kuyetaSes) kuyetaSes.isaretle($('icindekiler'), s);
    $('icindekiler').insertAdjacentHTML('beforeend', '<p class="atif"><strong>Nasıl kaynak gösterilir:</strong> Yazar, "Yazı başlığı", ' + esc(window.kuyetaKaynak) + ', s. … , ' + esc(location.href.split(/[?#]/)[0]) + '?m=' + esc(s.mag) + '. Kısa alıntılar kaynak gösterilerek serbesttir; tamamını çoğaltmak için <a href="telif.html">izin gerekir</a>.</p>');
    $('sayfa-nav').innerHTML = s.sayfalar.map(function (x) { return '<a href="#s' + x.n + '" aria-label="Fotoğraf ' + x.n + '">' + x.n + '</a>'; }).join('');
    $('sayfalar').innerHTML = s.sayfalar.map(function (x) {
      var metin = x.metin.length ? x.metin.map(function (t) {
          var h = t.indexOf('# ') === 0;
          var ic = vurgula(h ? t.slice(2) : t, k).replace(/\[okunamadı\]/g, '<span class="okunamadi">[okunamadı]</span>');
          return h ? '<h3>' + ic + '</h3>' : '<p>' + ic + '</p>';
        }).join('')
        : '<p style="color:var(--soluk)">Bu sayfada okunabilir metin bulunamadı (fotoğraf ya da görsel ağırlıklı sayfa).</p>';
      return '<section class="sayfa" id="s' + x.n + '" data-kaynak-ek="' + (x.dergi ? 'dergi sayfa ' + x.dergi : 'fotoğraf ' + x.n) + '">' +
        '<figure><img loading="lazy" src="' + esc(x.img) + '" alt="Sayı ' + esc(s.sayi) + ', fotoğraf ' + x.n + '"></figure>' +
        '<div><h2><span>Fotoğraf ' + x.n + (x.dergi ? ' <small style="font:400 14px \'Source Sans 3\',sans-serif;color:var(--soluk)">· dergi sayfa ' + x.dergi + '</small>' : '') + '</span>' + '<span style="display:flex;gap:8px;flex-wrap:wrap"><a class="gor-ac" href="goruntule.html?m=' + s.mag + '&s=' + x.n + (k ? '&q=' + encodeURIComponent(p.get('q').trim()) : '') + '">Görüntüleyicide aç</a>' + (x.metin.length ? '<button type="button" data-dinle-sayfa="' + (x.n - 1) + '">Dinle</button><button type="button" data-kopya="' + x.n + '">Metni kopyala</button>' : '') + '</span>' + '</h2>' +
        '<p class="kaynak-not">' + (x.duzeltildi ? 'Metin sayfa fotoğrafından okunarak düzeltildi.' : 'Otomatik OCR metni; harf hataları olabilir.') + '</p>' +
        '<div class="metin">' + metin + '</div></div></section>';
    }).join('');
    var hedefId = location.hash || (parseInt(p.get('s'), 10) ? '#s' + foto(parseInt(p.get('s'), 10)) : '');
    if (hedefId) { var h = document.querySelector(hedefId); if (h) h.scrollIntoView(); }

    var kaynak = {
      sayi: s,
      goster: function (i) { return $('s' + s.sayfalar[i].n).querySelectorAll('.metin > h3, .metin > p'); },
      kap: function (el) { var k = el.closest('.metin'); return k && k.scrollHeight > k.clientHeight + 1 ? k : null; }
    };
    $('icindekiler').addEventListener('click', function (e) {
      var d = e.target.closest('[data-dinle]');
      if (d) kuyetaDinle.yazidan(kaynak, +d.dataset.dinle);
    });

    $('sayfalar').addEventListener('click', function (e) {
      var ds = e.target.closest('[data-dinle-sayfa]');
      if (ds) return kuyetaDinle.sayfadan(kaynak, +ds.dataset.dinleSayfa);
      var b = e.target.closest('[data-kopya]');
      if (b) {
        var t = s.sayfalar[+b.dataset.kopya - 1].metin.map(function (x) { return x.replace(/^# /, ''); }).join('\n\n') + window.kuyetaKaynakSatiri(b.closest('.sayfa').dataset.kaynakEk);
        navigator.clipboard.writeText(t).then(function () { b.textContent = 'Kopyalandı'; }, function () { b.textContent = 'Kopyalanamadı'; });
        return;
      }
    });
    buyutme();
  }

  // Sayfa fotoğrafına tıklayınca büyüt
  function buyutme() {
    $('sayfalar').addEventListener('click', function (e) {
      var img = e.target.closest('figure img');
      if (img) {
        var d = document.createElement('div');
        d.className = 'buyuk';
        d.innerHTML = '<img src="' + esc(img.getAttribute('src')) + '" alt="">';
        d.addEventListener('click', function () { d.remove(); });
        document.body.appendChild(d);
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var d = document.querySelector('.buyuk'); if (d) d.remove(); } });
  }
})();
