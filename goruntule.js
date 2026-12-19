// Dergi görüntüleyici: goruntule.html?m=<mag>&s=<sayfa>&q=<arama>&g=<goruntu|yanyana|metin>
// Veriler: ilk-sayilar.json (sayfa görüntüsü + düzeltilmiş metin), konumlar/<mag>.json (kelime kutuları,
// scripts/kelime_konumlari.py üretir), küçük resimler ilk-sayilar/<mag>/k/<n>.jpg (scripts/yayinla.py üretir).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  // aksan ve büyük/küçük harf duyarsız biçim; uzunluğu korur
  function sade(s) {
    return String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[çğıöşüâîû]/g, function (c) { return HARF[c]; });
  }
  function kelimeSade(s) { return sade(s).replace(/[^0-9a-z]/g, ''); }
  function vurgula(metin, k) {
    var e = esc(metin);
    if (!k) return e;
    var s = sade(metin), out = '', i = 0, j;
    while ((j = s.indexOf(k, i)) > -1) {
      out += esc(metin.slice(i, j)) + '<mark>' + esc(metin.slice(j, j + k.length)) + '</mark>';
      i = j + k.length;
    }
    return out + esc(metin.slice(i));
  }

  var gor = $('gor'), bakis = $('gor-bakis'), sahne = $('gor-sahne'), img = $('gor-img');
  var url = new URLSearchParams(location.search);
  var S, sira = 0, q = '', k = '', konum = null, konumSoz = null, eslesmeler = [], secili = -1;
  var gorunum = url.get('g') || (innerWidth > 1100 ? 'yanyana' : 'goruntu');
  var z = 1, tx = 0, ty = 0, W = 971, H = 1334, kip = 'sigdir'; // kip: sigdir | en | serbest

  fetch('ilk-sayilar.json').then(function (r) { return r.json(); }).then(function (d) {
    var m = url.get('m');
    S = d.sayilar.filter(function (x) { return String(x.mag) === m; })[0] || d.sayilar[0];
    var i = d.sayilar.indexOf(S);
    kur(d.sayilar[i - 1], d.sayilar[i + 1]);
  }).catch(function () { $('gor-ad').textContent = 'Sayı yüklenemedi. Sayfayı yenileyin.'; });

  function etiket() { return 'Sayı ' + S.sayi + ' · ' + S.donem + ' ' + S.yil; }
  function sayfa() { return S.sayfalar[sira]; }

  function kur(onceki, sonraki) {
    document.title = etiket() + ' · Görüntüleyici · Kuyeta org test sayfası';
    $('gor-ad').textContent = 'Sayı ' + S.sayi;
    $('gor-tarih').innerHTML = esc(S.donem + ' ' + S.yil) + ' · ' + S.sayfalar.length + ' sayfa · <a href="sayi.html?m=' + S.mag + '">Okuma sayfası</a>' +
      (onceki ? ' · <a href="goruntule.html?m=' + onceki.mag + '">← Sayı ' + esc(onceki.sayi) + '</a>' : '') +
      (sonraki ? ' · <a href="goruntule.html?m=' + sonraki.mag + '">Sayı ' + esc(sonraki.sayi) + ' →</a>' : '');
    $('gor-top').textContent = '/ ' + S.sayfalar.length;
    $('gor-no').max = S.sayfalar.length;
    $('i-pdf').href = S.drive || '#';
    if (!S.drive) $('i-pdf').hidden = true;

    $('sk-sayfalar').innerHTML = S.sayfalar.map(function (p, i) {
      return '<button type="button" class="gor-kucuk" data-i="' + i + '" aria-label="Sayfa ' + p.n + '">' +
        '<img loading="lazy" src="' + esc(kucukYol(p)) + '" data-buyuk="' + esc(p.img) + '" alt=""><span>' + p.n + '</span></button>';
    }).join('');
    $('sk-sayfalar').querySelectorAll('img').forEach(function (im) {
      im.addEventListener('error', function () { if (im.src.indexOf('/k/') > -1) im.src = im.dataset.buyuk; });
    });

    function foto(no) { // dergi sayfa numarasından fotoğraf sırasına
      var en = 1, fark = no - 1;
      S.sayfalar.forEach(function (x) { if (x.dergi && x.dergi <= no && no - x.dergi <= fark) { en = x.n; fark = no - x.dergi; } });
      return Math.min(S.sayfalar.length, en + fark);
    }
    $('sk-icindekiler').innerHTML = S.makaleler.length ? '<ol>' + S.makaleler.map(function (m) {
      var ilk = parseInt(String(m.sayfa).split(/[,\-.]/)[0], 10);
      return '<li><a' + (ilk ? ' data-n="' + foto(ilk) + '"' : '') + '>' + esc(m.baslik) + '</a><small>' + esc(m.yazar) + (m.sayfa ? ' · s. ' + esc(m.sayfa) : '') + '</small></li>';
    }).join('') + '</ol>' : '<p class="gor-bos">Bu sayının içindekiler listesi yok.</p>';

    var n = parseInt(url.get('s'), 10) || parseInt((location.hash.match(/\d+/) || [])[0], 10) || 1;
    sira = Math.max(0, Math.min(S.sayfalar.length - 1, n - 1));
    gorunumSec(gorunum);
    if (url.get('q')) { $('gor-q').value = url.get('q'); ara(url.get('q'), true); }
    git(sira);
    if (!scrollY) setTimeout(function () { scrollTo(0, gor.getBoundingClientRect().top + scrollY); }, 0);
  }

  // yalnız kutunun içini kaydır (scrollIntoView bütün sayfayı da kaydırıyor)
  function icineKaydir(kap, el, orta) {
    if (kap.hidden || !kap.clientHeight) return;
    var y = el.getBoundingClientRect().top - kap.getBoundingClientRect().top + kap.scrollTop;
    if (orta) kap.scrollTop = y - kap.clientHeight / 3;
    else if (y < kap.scrollTop) kap.scrollTop = y - 8;
    else if (y + el.offsetHeight > kap.scrollTop + kap.clientHeight) kap.scrollTop = y + el.offsetHeight - kap.clientHeight + 8;
  }
  function kucukYol(p) { return p.img.replace(/\/(\d+)\.jpg$/, '/k/$1.jpg'); }

  // ---------- sayfa değiştirme ----------
  function git(i, eslesmeyeGit) {
    sira = Math.max(0, Math.min(S.sayfalar.length - 1, i));
    var p = sayfa();
    $('gor-no').value = p.n;
    $('b-ilk').disabled = $('b-onceki').disabled = sira === 0;
    $('b-son').disabled = $('b-sonraki').disabled = sira === S.sayfalar.length - 1;
    $('i-sayfa').href = p.img;
    $('i-sayfa').setAttribute('download', 'kuyeta-sayi-' + S.sayi + '-sayfa-' + p.n + '.jpg');
    $('sk-sayfalar').querySelectorAll('.gor-kucuk').forEach(function (b) {
      var on = +b.dataset.i === sira;
      b.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) icineKaydir($('sk-sayfalar'), b);
    });
    $('sk-bulunan').querySelectorAll('.gor-bul').forEach(function (b) { b.setAttribute('aria-current', +b.dataset.i === sira ? 'true' : 'false'); });
    metniYaz();
    durum();
    bakis.classList.add('gor-yukleniyor');
    if (img.getAttribute('src') !== p.img) {
      img.onload = function () { bakis.classList.remove('gor-yukleniyor'); boyutla(); isaretle(eslesmeyeGit); };
      img.src = p.img;
      var sn = S.sayfalar[sira + 1]; if (sn) (new Image()).src = sn.img;
    } else { bakis.classList.remove('gor-yukleniyor'); isaretle(eslesmeyeGit); }
  }

  function durum() {
    var u = new URLSearchParams();
    u.set('m', S.mag); u.set('s', sayfa().n);
    if (q) u.set('q', q);
    if (gorunum !== 'goruntu') u.set('g', gorunum);
    history.replaceState(null, '', location.pathname + '?' + u.toString());
    $('gor-arsiv-ara').href = 'arsiv.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  }

  // ---------- metin görünümü ----------
  function metniYaz() {
    var p = sayfa();
    var ic = p.metin.length ? p.metin.map(function (t) {
      var h = t.indexOf('# ') === 0;
      var x = vurgula(h ? t.slice(2) : t, k).replace(/\[okunamadı\]/g, '<span class="okunamadi">[okunamadı]</span>');
      return h ? '<h3>' + x + '</h3>' : '<p>' + x + '</p>';
    }).join('') : '<p class="gor-bos">Bu sayfada okunabilir metin yok (fotoğraf ya da görsel ağırlıklı sayfa).</p>';
    $('gor-metin').innerHTML = '<div class="metin-ust"><span>Sayfa ' + p.n + (p.dergi ? ' · dergi sayfa ' + p.dergi : '') + ' · ' +
      (p.duzeltildi ? 'fotoğraftan okunarak düzeltildi' : 'otomatik OCR, harf hataları olabilir') + '</span>' +
      (p.metin.length ? '<button type="button" id="b-kopya">Metni kopyala</button>' : '') + '</div>' + ic;
    $('gor-metin').scrollTop = 0;
    var m = $('gor-metin').querySelector('mark');
    if (m && gorunum !== 'goruntu') icineKaydir($('gor-metin'), m, true);
  }
  function sayfaMetni(p) { return p.metin.map(function (t) { return t.replace(/^# /, ''); }).join('\n\n'); }
  function kaynak(p) {
    return 'Kaynak: Kuşadası Yerel Tarih (KUYETA), ' + etiket() + (p ? ', sayfa ' + p.n : '') + '. ' + location.origin + location.pathname.replace(/[^/]*$/, '') +
      'goruntule.html?m=' + S.mag + (p ? '&s=' + p.n : '');
  }
  function indir(ad, metin) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + metin], { type: 'text/plain;charset=utf-8' }));
    a.download = ad; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  $('gor-metin').addEventListener('click', function (e) {
    if (e.target.id !== 'b-kopya') return;
    var b = e.target;
    navigator.clipboard.writeText(sayfaMetni(sayfa()) + '\n\n' + kaynak(sayfa())).then(function () { b.textContent = 'Kopyalandı'; }, function () { b.textContent = 'Kopyalanamadı'; });
  });
  $('i-sayfa-metin').addEventListener('click', function () {
    indir('kuyeta-sayi-' + S.sayi + '-sayfa-' + sayfa().n + '.txt', sayfaMetni(sayfa()) + '\n\n' + kaynak(sayfa()) + '\n'); menuKapat();
  });
  $('i-sayi-metin').addEventListener('click', function () {
    indir('kuyeta-sayi-' + S.sayi + '.txt', etiket() + '\n\n' + S.sayfalar.map(function (p) {
      return '--- Sayfa ' + p.n + ' ---\n\n' + sayfaMetni(p);
    }).join('\n\n') + '\n\n' + kaynak() + '\n'); menuKapat();
  });

  // ---------- yakınlaştırma ve kaydırma ----------
  function bw() { return bakis.clientWidth; }
  function bh() { return bakis.clientHeight; }
  function sinirla() {
    var gw = W * z, gh = H * z, pay = 40;
    tx = gw <= bw() ? (bw() - gw) / 2 : Math.min(pay, Math.max(bw() - gw - pay, tx));
    ty = gh <= bh() ? (bh() - gh) / 2 : Math.min(pay, Math.max(bh() - gh - pay, ty));
  }
  function uygula() {
    sinirla();
    sahne.style.width = W + 'px'; sahne.style.height = H + 'px';
    sahne.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
    $('gor-oran').textContent = Math.round(z * 100) + '%';
  }
  function sigdir() { kip = 'sigdir'; z = Math.min((bw() - 24) / W, (bh() - 24) / H); tx = ty = 0; uygula(); }
  function ene() { kip = 'en'; z = (bw() - 24) / W; tx = 0; ty = 12; uygula(); }
  function boyutla() {
    if (img.naturalWidth) { W = img.naturalWidth; H = img.naturalHeight; }
    if (kip === 'en') ene(); else if (kip === 'sigdir') sigdir(); else uygula();
  }
  var ZMIN = 0.1, ZMAX = 4;
  function yakinlas(f, cx, cy) {
    if (cx == null) { cx = bw() / 2; cy = bh() / 2; }
    var nz = Math.max(ZMIN, Math.min(ZMAX, z * f));
    var qx = (cx - tx) / z, qy = (cy - ty) / z;
    z = nz; tx = cx - z * qx; ty = cy - z * qy; kip = 'serbest'; uygula();
  }
  function noktaya(x, y, en) { // sahne koordinatındaki noktayı ortala (en: o genişliği görünür yap)
    if (en) z = Math.max(z, Math.min(2, bw() / (en * 3)));
    tx = bw() / 2 - x * z; ty = bh() / 2 - y * z; kip = 'serbest'; uygula();
  }
  $('b-yakin').addEventListener('click', function () { yakinlas(1.25); });
  $('b-uzak').addEventListener('click', function () { yakinlas(0.8); });
  $('b-sigdir').addEventListener('click', sigdir);
  $('b-en').addEventListener('click', ene);
  bakis.addEventListener('wheel', function (e) {
    e.preventDefault();
    var r = bakis.getBoundingClientRect();
    if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) yakinlas(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0018)), e.clientX - r.left, e.clientY - r.top);
    else { tx -= e.deltaX; kip = 'serbest'; uygula(); }
  }, { passive: false });
  bakis.addEventListener('dblclick', function (e) {
    var r = bakis.getBoundingClientRect();
    yakinlas(e.shiftKey ? 0.5 : 2, e.clientX - r.left, e.clientY - r.top);
  });
  var imler = {}, son = null;
  function iki() { var a = Object.keys(imler).map(function (k) { return imler[k]; }); return a.length > 1 ? a.slice(0, 2) : null; }
  bakis.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.gor-eslesme')) return;
    bakis.setPointerCapture(e.pointerId);
    imler[e.pointerId] = { x: e.clientX, y: e.clientY };
    bakis.classList.add('surukle');
    son = null;
  });
  bakis.addEventListener('pointermove', function (e) {
    if (!imler[e.pointerId]) return;
    var r = bakis.getBoundingClientRect(), p = iki();
    if (p) {
      imler[e.pointerId] = { x: e.clientX, y: e.clientY }; p = iki();
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx = (p[0].x + p[1].x) / 2 - r.left, my = (p[0].y + p[1].y) / 2 - r.top;
      if (son) { tx += mx - son.mx; ty += my - son.my; yakinlas(d / son.d, mx, my); }
      son = { d: d, mx: mx, my: my };
      return;
    }
    var o = imler[e.pointerId];
    tx += e.clientX - o.x; ty += e.clientY - o.y; kip = 'serbest';
    imler[e.pointerId] = { x: e.clientX, y: e.clientY };
    uygula();
  });
  function birak(e) { delete imler[e.pointerId]; son = null; if (!Object.keys(imler).length) bakis.classList.remove('surukle'); }
  bakis.addEventListener('pointerup', birak);
  bakis.addEventListener('pointercancel', birak);
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(boyutla, 80); });

  // ---------- arama ----------
  function ara(deger, ilk) {
    q = (deger || '').trim(); k = sade(q);
    var kutu = $('sk-bulunan');
    $('sk-sayfalar').querySelectorAll('.gor-kucuk b').forEach(function (b) { b.remove(); });
    eslesmeler = []; secili = -1;
    if (k.length < 2) {
      q = k = ''; $('gor-bul-say').textContent = '';
      kutu.innerHTML = '<p class="gor-bos">Üstteki kutuya bir kelime yazın. Bulunan yerler sayfa görüntüsünde de işaretlenir.</p>';
      if (S) { metniYaz(); isaretle(); durum(); }
      return;
    }
    var toplam = 0, satirlar = [];
    S.sayfalar.forEach(function (p, i) {
      var adet = 0, parca = '';
      p.metin.forEach(function (t) {
        t = t.replace(/^# /, '');
        var a = sade(t), j = a.indexOf(k);
        while (j > -1) {
          if (!parca) { var bas = Math.max(0, j - 60), son = Math.min(t.length, j + k.length + 80); parca = (bas ? '…' : '') + t.slice(bas, son) + (son < t.length ? '…' : ''); }
          adet++; j = a.indexOf(k, j + k.length);
        }
      });
      if (adet) {
        toplam += adet;
        satirlar.push('<a class="gor-bul" data-i="' + i + '"><strong>Sayfa ' + p.n + ' · ' + adet + ' kez</strong>' + vurgula(parca, k) + '</a>');
        var b = $('sk-sayfalar').querySelector('[data-i="' + i + '"]');
        if (b) b.insertAdjacentHTML('beforeend', '<b>' + adet + '</b>');
      }
    });
    $('gor-bul-say').textContent = toplam;
    kutu.innerHTML = toplam ? '<p class="gor-bos">“' + esc(q) + '” ' + satirlar.length + ' sayfada, ' + toplam + ' kez geçiyor.</p>' + satirlar.join('')
      : '<p class="gor-bos">“' + esc(q) + '” bu sayıda bulunamadı. <a href="arsiv.html?q=' + encodeURIComponent(q) + '">Bütün arşivde ara</a></p>';
    sekme('bulunan');
    if (!S) return;
    metniYaz(); durum();
    konumYukle().then(function () {
      if (!ilk && satirlar.length && !sayfaEslesmesi(sira).length) {
        var ilkI = +satirlar[0].match(/data-i="(\d+)"/)[1];
        git(ilkI, true);
      } else isaretle(!ilk);
    });
  }
  $('gor-ara').addEventListener('submit', function (e) { e.preventDefault(); ara($('gor-q').value); });
  var za; $('gor-q').addEventListener('input', function () {
    clearTimeout(za); za = setTimeout(function () { if (!$('gor-q').value.trim()) ara(''); }, 200);
  });

  function konumYukle() {
    if (konum || !S) return Promise.resolve();
    if (!konumSoz) konumSoz = fetch('konumlar/' + S.mag + '.json').then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { konum = (d && d.sayfalar) || {}; }).catch(function () { konum = {}; });
    return konumSoz;
  }
  // sayfadaki kutular: sorgunun kelimeleri ardışık kelimelerde geçiyorsa (ilk ve son kelime parça olabilir)
  function sayfaEslesmesi(i) {
    var p = S.sayfalar[i], kutular = konum && konum[String(p.n)];
    if (!kutular || !k) return [];
    var parcalar = k.split(/\s+/).map(kelimeSade).filter(Boolean), out = [];
    if (!parcalar.length) return out;
    var ks = kutular.map(function (b) { return kelimeSade(b[0]); });
    for (var j = 0; j + parcalar.length <= ks.length; j++) {
      var tamam = parcalar.every(function (t, x) {
        var w = ks[j + x];
        if (parcalar.length === 1) return w.indexOf(t) > -1;
        if (x === 0) return w.slice(-t.length) === t || w === t;
        if (x === parcalar.length - 1) return w.indexOf(t) === 0;
        return w === t;
      });
      if (tamam) out.push(kutular.slice(j, j + parcalar.length));
    }
    return out;
  }
  function isaretle(odakla) {
    var kat = $('gor-isaret');
    eslesmeler = S ? sayfaEslesmesi(sira) : [];
    kat.innerHTML = eslesmeler.map(function (grup, gi) {
      return grup.map(function (b) {
        return '<i data-g="' + gi + '" style="left:' + (b[1] - 3) / 10 + '%;top:' + (b[2] - 2) / 10 + '%;width:' + (b[3] + 6) / 10 + '%;height:' + (b[4] + 4) / 10 + '%"></i>';
      }).join('');
    }).join('');
    $('gor-eslesme').hidden = !eslesmeler.length;
    secili = -1;
    if (eslesmeler.length) { $('gor-eslesme-yazi').textContent = eslesmeler.length + ' işaret'; if (odakla) sec(0); }
  }
  function sec(i) {
    if (!eslesmeler.length) return;
    secili = (i + eslesmeler.length) % eslesmeler.length;
    $('gor-isaret').querySelectorAll('i').forEach(function (el) { el.classList.toggle('secili', +el.dataset.g === secili); });
    $('gor-eslesme-yazi').textContent = (secili + 1) + ' / ' + eslesmeler.length;
    var g = eslesmeler[secili], b0 = g[0], b1 = g[g.length - 1];
    var x = (b0[1] + (b1[1] + b1[3] - b0[1]) / 2) * W / 1000, y = (b0[2] + b0[4] / 2) * H / 1000;
    if (gorunum !== 'metin') noktaya(x, y, (b1[1] + b1[3] - b0[1]) * W / 1000);
  }
  function eslesmeAdim(yon) {
    if (eslesmeler.length && secili + yon >= 0 && secili + yon < eslesmeler.length) return sec(secili + yon);
    // sonraki/önceki eşleşen sayfaya geç
    for (var d = 1; d < S.sayfalar.length; d++) {
      var i = sira + yon * d;
      if (i < 0 || i >= S.sayfalar.length) break;
      if (sayfaEslesmesi(i).length) {
        git(i);
        var bekle = function () { isaretle(); sec(yon > 0 ? 0 : eslesmeler.length - 1); };
        if (img.complete && img.getAttribute('src') === S.sayfalar[i].img) bekle(); else img.addEventListener('load', bekle, { once: true });
        return;
      }
    }
  }
  $('b-es').addEventListener('click', function () { eslesmeAdim(1); });
  $('b-eo').addEventListener('click', function () { eslesmeAdim(-1); });

  // ---------- kenar çubuğu, görünüm, menü ----------
  function sekme(ad) {
    document.querySelectorAll('.gor-sekmeler button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.sekme === ad ? 'true' : 'false'); });
    ['sayfalar', 'icindekiler', 'bulunan'].forEach(function (x) { $('sk-' + x).hidden = x !== ad; });
    if (ad === 'sayfalar') { var c = $('sk-sayfalar').querySelector('[aria-current="true"]'); if (c) icineKaydir($('sk-sayfalar'), c); }
  }
  document.querySelector('.gor-sekmeler').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) sekme(b.dataset.sekme); });
  var dar = matchMedia('(max-width:820px)');
  function yanAc(ac) {
    $('gor-yan').hidden = !ac; $('b-yan').setAttribute('aria-expanded', ac ? 'true' : 'false');
    setTimeout(boyutla, 0);
  }
  if (dar.matches) yanAc(false);
  $('b-yan').addEventListener('click', function () { yanAc($('gor-yan').hidden); });
  $('gor-yan').addEventListener('click', function (e) {
    var t = e.target.closest('[data-i],[data-n]');
    if (!t) return;
    if (t.dataset.n) git(+t.dataset.n - 1); else git(+t.dataset.i, t.classList.contains('gor-bul'));
    if (dar.matches) yanAc(false);
  });
  function gorunumSec(g) {
    if (['goruntu', 'yanyana', 'metin'].indexOf(g) < 0) g = 'goruntu';
    gorunum = g; gor.dataset.gorunum = g;
    document.querySelectorAll('.gor-mod button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.gorunum === g ? 'true' : 'false'); });
    setTimeout(boyutla, 0);
    if (S) durum();
  }
  document.querySelector('.gor-mod').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) gorunumSec(b.dataset.gorunum); });
  $('b-ilk').addEventListener('click', function () { git(0); });
  $('b-son').addEventListener('click', function () { git(S.sayfalar.length - 1); });
  $('b-onceki').addEventListener('click', function () { git(sira - 1); });
  $('b-sonraki').addEventListener('click', function () { git(sira + 1); });
  $('gor-no').addEventListener('change', function () {
    var n = parseInt(this.value, 10), i = S.sayfalar.findIndex(function (p) { return p.n === n; });
    git(i > -1 ? i : n - 1);
  });
  function menuKapat() { $('gor-indir-menu').hidden = true; $('b-indir').setAttribute('aria-expanded', 'false'); }
  $('b-indir').addEventListener('click', function (e) {
    e.stopPropagation();
    var ac = $('gor-indir-menu').hidden;
    $('gor-indir-menu').hidden = !ac; $('b-indir').setAttribute('aria-expanded', ac ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.gor-indir')) menuKapat(); });
  $('i-sayfa').addEventListener('click', menuKapat);
  $('i-pdf').addEventListener('click', menuKapat);
  function tamEkran() {
    if (gor.requestFullscreen && !document.fullscreenElement) gor.requestFullscreen().catch(function () { gor.classList.toggle('tam'); setTimeout(boyutla, 0); });
    else if (document.fullscreenElement) document.exitFullscreen();
    else { gor.classList.toggle('tam'); setTimeout(boyutla, 0); }
  }
  $('b-tam').addEventListener('click', tamEkran);
  document.addEventListener('fullscreenchange', function () { setTimeout(boyutla, 50); });

  document.addEventListener('keydown', function (e) {
    if (!S || e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
    var ks = { ArrowRight: function () { git(sira + 1); }, ArrowLeft: function () { git(sira - 1); },
      PageDown: function () { git(sira + 1); }, PageUp: function () { git(sira - 1); },
      Home: function () { git(0); }, End: function () { git(S.sayfalar.length - 1); },
      '+': function () { yakinlas(1.25); }, '=': function () { yakinlas(1.25); }, '-': function () { yakinlas(0.8); },
      '0': sigdir, f: tamEkran, F: tamEkran,
      Escape: function () { menuKapat(); if (gor.classList.contains('tam')) { gor.classList.remove('tam'); boyutla(); } } };
    if (ks[e.key]) { e.preventDefault(); ks[e.key](); }
  });
})();
