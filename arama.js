// Dergi arşivi: makaleler.json içinden anlık arama
(function () {
  var KAYNAK = 'https://kuyeta.org/onceki-sayilar/?magID=';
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

  function ciz(sifirla) {
    if (sifirla) gosterilen = SAYFA;
    var r = filtrele();
    var hamKel = q.value.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
    var bos = !q.value.trim() && !yazar.value.trim() && !yil.value && !sMin.value && !sMax.value;
    ozet.innerHTML = '<strong style="color:#1E2A32">' + r.length.toLocaleString('tr') + ' makale</strong>' +
      (bos ? ' · tüm arşiv, en yeni sayı önce' : (q.value.trim() ? ' · “' + esc(q.value.trim()) + '”' : ''));
    liste.innerHTML = r.slice(0, gosterilen).map(function (m) {
      var yerel = m.mag >= 3 && m.mag <= 15;
      var url = yerel ? 'sayi.html?m=' + m.mag + (parseInt(m.sayfa, 10) ? '&s=' + parseInt(m.sayfa, 10) : '') : KAYNAK + m.mag;
      return '<article class="makale">' +
        '<div class="makale-bilgi">' +
        '<span class="makale-ust">' + esc([m.yil, m.donem].filter(Boolean).join(' ')) +
        (m.sayi ? ' · Sayı ' + esc(m.sayi) : '') + (m.sayfa ? ' · s. ' + esc(m.sayfa) : '') + '</span>' +
        '<h2>' + vurgula(m.baslik, hamKel) + '</h2>' +
        (m.yazar ? '<button type="button" class="yazar-link" data-yazar="' + esc(m.yazar) + '">' + vurgula(m.yazar, hamKel) + '</button>' : '') +
        '</div>' +
        '<div class="makale-dugme"><a href="' + url + '"' + (yerel ? '' : ' target="_blank" rel="noopener"') + '>' + (yerel ? 'Tam metni oku' : 'Sayıyı aç') + (m.sayfa ? ', s. ' + esc(m.sayfa.split(',')[0]) : '') + '</a></div>' +
        '</article>';
    }).join('') || '<p class="bos">Sonuç bulunamadı. Başka bir kelime deneyin ya da süzgeçleri temizleyin.</p>';
    dahaBtn.hidden = r.length <= gosterilen;
    dahaBtn.textContent = 'Daha fazla göster (' + (r.length - gosterilen).toLocaleString('tr') + ' kaldı)';
  }

  var zaman;
  function gecikmeli() { clearTimeout(zaman); zaman = setTimeout(function () { ciz(true); urlGuncelle(); }, 120); }
  function urlGuncelle() {
    var p = new URLSearchParams();
    if (q.value.trim()) p.set('q', q.value.trim());
    if (yazar.value.trim()) p.set('yazar', yazar.value.trim());
    if (yil.value) p.set('yil', yil.value);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  [q, yazar, sMin, sMax].forEach(function (el) { el.addEventListener('input', gecikmeli); });
  yil.addEventListener('change', gecikmeli);
  $('arama-form').addEventListener('submit', function (e) { e.preventDefault(); ciz(true); urlGuncelle(); });
  $('temizle').addEventListener('click', function () { q.value = yazar.value = yil.value = sMin.value = sMax.value = ''; ciz(true); urlGuncelle(); });
  dahaBtn.addEventListener('click', function () { gosterilen += SAYFA; ciz(false); });
  liste.addEventListener('click', function (e) {
    var b = e.target.closest('.yazar-link');
    if (b) { yazar.value = b.dataset.yazar; ciz(true); urlGuncelle(); window.scrollTo({ top: $('arama-form').offsetTop - 10, behavior: 'smooth' }); }
  });

  fetch('makaleler.json').then(function (r) { return r.json(); }).then(function (d) {
    veriler = d.makaleler.map(function (m) {
      m._yazar = norm(m.yazar);
      m._ara = norm([m.baslik, m.yazar, m.yil, m.donem, m.sayi].join(' '));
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
    $('toplam').textContent = veriler.length.toLocaleString('tr');
    ciz(true);
  }).catch(function () {
    ozet.textContent = 'Makale listesi yüklenemedi. Sayfayı yenileyin.';
  });
})();
