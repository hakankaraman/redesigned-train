// Dergi arşivi: makaleler.json içinden anlık arama
(function () {
  var SAYFA = 30;
  var veriler = [];
  var gosterilen = SAYFA;

  function norm(s) {
    return (s || '').toLocaleLowerCase('tr')
      .replace(/[çc]/g, 'c').replace(/[ğg]/g, 'g').replace(/[ıi̇i]/g, 'i')
      .replace(/[öo]/g, 'o').replace(/[şs]/g, 's').replace(/[üu]/g, 'u')
      .replace(/[âà]/g, 'a').replace(/[îì]/g, 'i').replace(/[ûù]/g, 'u')
      .replace(/[’'`"“”.,:;!?()\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function vurgula(metin, kelimeler) {
    var e = esc(metin);
    if (!kelimeler.length) return e;
    // Aksan duyarsız vurgulama: karakter karakter eşleştir
    var isaret = new Array(metin.length).fill(false);
    // norm() uzunluğu değiştirebildiği için basit yaklaşım: kelimeyi orijinal metinde büyük/küçük harf duyarsız ara
    var dusuk = metin.toLocaleLowerCase('tr');
    kelimeler.forEach(function (k) {
      var i = dusuk.indexOf(k);
      while (k && i > -1) { for (var j = i; j < i + k.length; j++) isaret[j] = true; i = dusuk.indexOf(k, i + 1); }
    });
    if (isaret.indexOf(true) < 0) return e;
    var out = '', acik = false;
    for (var i = 0; i < metin.length; i++) {
      if (isaret[i] && !acik) { out += '<mark>'; acik = true; }
      if (!isaret[i] && acik) { out += '</mark>'; acik = false; }
      out += esc(metin[i]);
    }
    return out + (acik ? '</mark>' : '');
  }

  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), yazar = $('f-yazar'), yil = $('f-yil'), sMin = $('f-min'), sMax = $('f-max');
  var liste = $('sonuclar'), ozet = $('ozet'), dahaBtn = $('daha');

  function sayiNo(s) { var m = String(s).match(/\d+/); return m ? +m[0] : null; }

  function filtrele() {
    var kel = norm(q.value).split(' ').filter(Boolean);
    var y = norm(yazar.value), yl = yil.value;
    var mn = sMin.value ? +sMin.value : null, mx = sMax.value ? +sMax.value : null;
    return veriler.filter(function (m) {
      if (yl && m.yil !== yl) return false;
      if (y && m._yazar.indexOf(y) < 0) return false;
      if (mn !== null || mx !== null) {
        var n = sayiNo(m.sayi);
        if (n === null) return false;
        if (mn !== null && n < mn) return false;
        if (mx !== null && n > mx) return false;
      }
      for (var i = 0; i < kel.length; i++) if (m._ara.indexOf(kel[i]) < 0) return false;
      return true;
    });
  }

  // Arama varken kapak şeridi ve tanıtım gizlenir, sonuçlar kutunun hemen altına gelir
  function arananGoster(ac) { document.querySelector('.arsiv-dergi').classList.toggle('araniyor', ac); }

  function ciz(sifirla) {
    if (q.value.trim()) arananGoster(true); else if (!yazar.value && !yil.value && !sMin.value && !sMax.value) arananGoster(false);
    if (sifirla) gosterilen = SAYFA;
    var r = filtrele();
    var hamKel = q.value.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
    var bos = !q.value.trim() && !yazar.value.trim() && !yil.value && !sMin.value && !sMax.value;
    $('mak-say').innerHTML = '<strong style="color:var(--metin)">' + r.length.toLocaleString('tr') + ' makale</strong>' +
      (bos ? ' · tüm arşiv, en yeni sayı önce' : (q.value.trim() ? ' · “' + esc(q.value.trim()) + '”' : ''));
    liste.innerHTML = r.slice(0, gosterilen).map(function (m) {
      var yerel = m.mag >= 3 && m.mag <= 15;
      var url = 'sayi.html?m=' + m.mag + (parseInt(m.sayfa, 10) ? '&s=' + parseInt(m.sayfa, 10) : '');
      return '<article class="makale">' +
        '<div class="makale-bilgi">' +
        '<span class="makale-ust">' + esc([m.yil, m.donem].filter(Boolean).join(' ')) +
        (m.sayi ? ' · Sayı ' + esc(m.sayi) : '') + (m.sayfa ? ' · s. ' + esc(m.sayfa) : '') + '</span>' +
        '<h2>' + vurgula(m._en || m.baslik, hamKel) + '</h2>' +
        (m.yazar ? '<button type="button" class="yazar-link" data-yazar="' + esc(m.yazar) + '">' + vurgula(m.yazar, hamKel) + '</button>' : '') +
        '</div>' +
        '<div class="makale-dugme"><a href="' + url + '">' + (yerel ? 'Tam metni oku' : 'Sayıyı aç') + (m.sayfa ? ', s. ' + esc(m.sayfa.split(',')[0]) : '') + '</a></div>' +
        '</article>';
    }).join('') || '<p class="bos">Sonuç bulunamadı. Başka bir kelime deneyin ya da süzgeçleri temizleyin.</p>';
    dahaBtn.hidden = r.length <= gosterilen;
    dahaBtn.textContent = 'Daha fazla göster (' + (r.length - gosterilen).toLocaleString('tr') + ' kaldı)';
  }

  var zaman;
  function gecikmeli() { clearTimeout(zaman); zaman = setTimeout(function () { ciz(true); urlGuncelle(); }, 120); }
  function urlGuncelle() {
    var p = new URLSearchParams(location.search); // açık sayının m, s, g, gq değerleri kalır
    [['q', q.value.trim()], ['yazar', yazar.value.trim()], ['yil', yil.value]].forEach(function (x) {
      if (x[1]) p.set(x[0], x[1]); else p.delete(x[0]);
    });
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  [q, yazar, sMin, sMax].forEach(function (el) { el.addEventListener('input', gecikmeli); });
  yil.addEventListener('change', gecikmeli);
  $('arama-form').addEventListener('submit', function (e) { e.preventDefault(); ciz(true); urlGuncelle(); if (!$('gor').hidden) ozet.scrollIntoView(); else if (innerWidth <= 820) { q.blur(); $('arama-form').scrollIntoView(); } });
  $('temizle').addEventListener('click', function () { q.value = yazar.value = yil.value = sMin.value = sMax.value = ''; ciz(true); urlGuncelle(); });
  dahaBtn.addEventListener('click', function () { gosterilen += SAYFA; ciz(false); });
  liste.addEventListener('click', function (e) {
    var b = e.target.closest('.yazar-link');
    if (b) { yazar.value = b.dataset.yazar; ciz(true); urlGuncelle(); window.scrollTo({ top: $('arama-form').offsetTop - 10, behavior: 'smooth' }); }
  });

  // İngilizce sitede makale adları İngilizce görünür; arama iki dilde de bulur
  Promise.all([
    fetch('makaleler.json').then(function (r) { return r.json(); }),
    window.kuyetaDil === 'en' ? window.kuyetaAdlar('basliklar.json') : {}
  ]).then(function (iki) {
    var d = iki[0], en = iki[1];
    veriler = d.makaleler.map(function (m) {
      m._en = en[m.baslik];
      m._yazar = norm(m.yazar);
      m._ara = norm([m.baslik, m._en, m.yazar, m.yil, m.donem, m.sayi].join(' '));
      return m;
    });
    var yillar = Array.from(new Set(veriler.map(function (m) { return m.yil; }).filter(Boolean))).sort().reverse();
    yil.insertAdjacentHTML('beforeend', yillar.map(function (y) { return '<option>' + y + '</option>'; }).join(''));
    var yazarlar = Array.from(new Set(veriler.map(function (m) { return m.yazar; }).filter(Boolean))).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
    $('yazar-listesi').innerHTML = yazarlar.map(function (y) { return '<option value="' + esc(y) + '">'; }).join('');
    var p = new URLSearchParams(location.search);
    if (p.get('q')) q.value = p.get('q');
    if (p.get('yazar')) yazar.value = p.get('yazar');
    if (p.get('yil')) yil.value = p.get('yil');
    if (p.get('yazar') || p.get('yil')) arananGoster(true);
    $('toplam').textContent = veriler.length.toLocaleString('tr');
    ciz(true);
  }).catch(function () {
    $('mak-say').textContent = 'Makale listesi yüklenemedi. Sayfayı yenileyin.';
  });
})();

// Dergi arşivi: ilk 142 sayının kapakları ve tam metninde arama (ilk-sayilar.json)
(function () {
  var kapaklar = document.getElementById('ilk-kapaklar'), bulunan = document.getElementById('ilk-bulunan'), q = document.getElementById('q');
  if (!kapaklar) return;
  var A = window.kuyetaArama, ADIM = 20, YOL = 'İlk 142 sayının tam metninde ';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var sayfalar = null, hata = false, sinir = 4, sonuc = [], sonHam = null;
  function bul(c) { // yan yana geçenler önce, sonra aynı paragrafta, sonra aynı sayfada geçenler
    var r = [];
    sayfalar.forEach(function (x, i) {
      var d = A.derece(x.a, c);
      if (d > -1) r.push({ x: x, d: d, i: i, k: d ? c.tek : c.ifade });
    });
    if (!r.length) sayfalar.forEach(function (x, i) { // kelime başında yoksa kelime içinde
      if (x.a.some(function (t) { return A.araliklar(t, c.parca).length; })) r.push({ x: x, d: 0, i: i, k: c.parca });
    });
    return r.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
  }
  function parca(o) { // kalıpların en çoğunun geçtiği paragraftan kısa bölüm
    var en = -1, puan = 0;
    o.x.a.forEach(function (t, i) {
      var p = o.k.filter(function (k) { return A.araliklar(t, [k]).length; }).length;
      if (p > puan) { puan = p; en = i; }
    });
    var t = o.x.t[en], l = A.araliklar(o.x.a[en], o.k)[0], bas = Math.max(0, l[0] - 100), son = Math.min(t.length, l[1] + 140);
    return A.vurgula((bas ? '…' : '') + t.slice(bas, son) + (son < t.length ? '…' : ''), o.k);
  }
  function ara() {
    var ham = q.value.trim(), c = A.coz(ham), say = document.getElementById('tam-say');
    if (!c) { bulunan.innerHTML = ''; bulunan.className = ''; say.innerHTML = ''; return; }
    bulunan.className = 'ilk-bulunan';
    if (!sayfalar) {
      var d = hata ? 'Tam metinler yüklenemedi. Sayfayı yenileyin.' : 'Tam metinde aranıyor…';
      bulunan.innerHTML = '<h3>' + d + '</h3>'; say.textContent = ' · ' + d; return;
    }
    if (ham !== sonHam) { sonuc = bul(c); sonHam = ham; }
    var r = sonuc;
    say.innerHTML = ' · <a href="#ilk-bulunan">tam metinde ' + (r.length ? r.length.toLocaleString('tr') + ' sayfa' : 'sonuç yok') + '</a>';
    bulunan.innerHTML = '<h3>' + YOL + (r.length ? r.length.toLocaleString('tr') + ' sayfada geçiyor' : 'bulunamadı') + '</h3>' +
      r.slice(0, sinir).map(function (o) {
        var x = o.x;
        return '<a class="bul" href="arsiv.html?m=' + x.s.mag + '&s=' + x.p + '&gq=' + encodeURIComponent(ham) + '">' +
          '<small>Sayı ' + esc(x.s.sayi) + ' · ' + esc(x.s.donem + ' ' + x.s.yil) + ' · s. ' + x.p + '</small><span>' + parca(o) + '</span></a>';
      }).join('') +
      (r.length > sinir ? '<button type="button" id="ilk-hepsi">Daha fazla göster (' + (r.length - sinir).toLocaleString('tr') + ' kaldı)</button>' : '');
  }
  bulunan.addEventListener('click', function (e) { if (e.target.id === 'ilk-hepsi') { sinir += ADIM; ara(); } });
  var z;
  q.addEventListener('input', function () { sinir = 4; clearTimeout(z); z = setTimeout(ara, 200); });
  document.getElementById('arama-form').addEventListener('submit', function () { setTimeout(ara, 0); });
  document.getElementById('temizle').addEventListener('click', function () { setTimeout(ara, 0); });
  if (!q.value) { var q0 = new URLSearchParams(location.search).get('q'); if (q0) q.value = q0; }
  ara();
  window.kuyetaSayilar.then(function (d) {
    kapaklar.innerHTML = d.sayilar.map(function (s) {
      return '<a class="kapak" data-mag="' + s.mag + '" href="arsiv.html?m=' + s.mag + '"><img loading="lazy" src="' + esc(s.sayfalar[0].img.replace(/\/(\d+)\.jpg$/, '/k/$1.jpg')) + '" alt="Sayı ' + esc(s.sayi) + ' kapağı">' +
        '<strong>Sayı ' + esc(s.sayi) + '</strong><span>' + esc(s.donem + ' ' + s.yil) + '</span></a>';
    }).join('');
    window.kuyetaSeciliKapak();
    if (window.kuyetaDil === 'en') window.kuyetaIngilizce().then(function (l) { // çevirisi olan sayılar işaretlenir
      l.forEach(function (m) { var a = kapaklar.querySelector('[data-mag="' + m + '"]'); if (a) a.insertAdjacentHTML('beforeend', '<em class="en-var">In English</em>'); });
    });
    sayfalar = [];
    d.sayilar.forEach(function (s) {
      s.sayfalar.forEach(function (p) {
        var t = p.metin.map(function (x) { return x.replace(/^#+ /, ''); });
        sayfalar.push({ s: s, p: p.n, t: t, a: t.map(A.sade) });
      });
    });
    ara();
    if (location.hash === '#ilk-sayilar') document.getElementById('ilk-sayilar').scrollIntoView();
  }).catch(function () { hata = true; ara(); });
})();
