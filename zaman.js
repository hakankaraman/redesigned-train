// Kuşadası saati, ay evresi, ay takvimi ve renk temaları (otomatik, gündüz, gece, gül, gri, saman, adaçayı).
// Hesaplar tarayıcıda yapılır (Meeus, Astronomical Algorithms); Türkiye saati UTC+3.
(function () {
  var ENLEM = 37.8579, BOYLAM = 27.2610, SAAT_FARKI = 3;
  var D2R = Math.PI / 180;
  var KOK = (document.currentScript && document.currentScript.src || '').replace(/zaman\.js[^\/]*$/, '');
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  function sin(x) { return Math.sin(x * D2R); }
  function cos(x) { return Math.cos(x * D2R); }
  function n360(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function jd(t) { return t / 86400000 + 2440587.5; }
  function jdTarih(j) { return new Date((j - 2440587.5) * 86400000); }
  // Kuşadası yerel saatini UTC alanlarında taşıyan tarih
  function yerel(t) { return new Date(t + SAAT_FARKI * 3600000); }
  function iki(n) { return (n < 10 ? '0' : '') + n; }
  function saatYaz(t) { var y = yerel(t); return iki(y.getUTCHours()) + '.' + iki(y.getUTCMinutes()); }

  // ---- Güneş doğuş / batış (yerel gün için, ms) ----
  function gunes(y, a, g) {
    var n = Math.round(jd(Date.UTC(y, a, g, 12 - SAAT_FARKI)) - 2451545);
    var J = n - BOYLAM / 360;
    var M = n360(357.5291 + 0.98560028 * J);
    var C = 1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M);
    var L = n360(M + C + 180 + 102.9372);
    var gecis = 2451545 + J + 0.0053 * sin(M) - 0.0069 * sin(2 * L);
    var dek = Math.asin(sin(L) * sin(23.4397)) / D2R;
    var w = Math.acos((sin(-0.833) - sin(ENLEM) * sin(dek)) / (cos(ENLEM) * cos(dek))) / D2R;
    return { dogus: jdTarih(gecis - w / 360).getTime(), batis: jdTarih(gecis + w / 360).getTime() };
  }

  // ---- Ayın aydınlık oranı ve evresi (Meeus 48, düşük duyarlık) ----
  function ayDurum(t) {
    var T = (jd(t) - 2451545) / 36525;
    var D = n360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
    var M = n360(357.5291092 + 35999.0502909 * T);
    var Mp = n360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
    var i = 180 - D - 6.289 * sin(Mp) + 2.1 * sin(M) - 1.274 * sin(2 * D - Mp) - 0.658 * sin(2 * D) - 0.214 * sin(2 * Mp) - 0.11 * sin(D);
    return { oran: (1 + cos(i)) / 2, buyuyen: D < 180, yas: D / 360 };
  }

  // ---- Ana evre anları (Meeus 49). tur: 0 yeni ay, 1 ilk dördün, 2 dolunay, 3 son dördün ----
  function evreAni(k, tur) {
    k = k + tur / 4;
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var J = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
    var E = 1 - 0.002516 * T - 0.0000074 * T2;
    var M = 2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3;
    var Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
    var F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
    var O = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;
    var d;
    if (tur === 0 || tur === 2) {
      var yeni = tur === 0;
      d = (yeni ? -0.4072 : -0.40614) * sin(Mp) + (yeni ? 0.17241 : 0.17302) * E * sin(M) +
        (yeni ? 0.01608 : 0.01614) * sin(2 * Mp) + (yeni ? 0.01039 : 0.01043) * sin(2 * F) +
        (yeni ? 0.00739 : 0.00734) * E * sin(Mp - M) - (yeni ? 0.00514 : 0.00515) * E * sin(Mp + M) +
        (yeni ? 0.00208 : 0.00209) * E * E * sin(2 * M) - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) +
        0.00056 * E * sin(2 * Mp + M) - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) +
        0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O) -
        0.00007 * sin(Mp + 2 * M) + 0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) +
        0.00003 * sin(Mp + M - 2 * F) + 0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) +
        0.00003 * sin(Mp - M + 2 * F) - 0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp);
    } else {
      d = -0.62801 * sin(Mp) + 0.17172 * E * sin(M) - 0.01183 * E * sin(Mp + M) + 0.00862 * sin(2 * Mp) +
        0.00804 * sin(2 * F) + 0.00454 * E * sin(Mp - M) + 0.00204 * E * E * sin(2 * M) - 0.0018 * sin(Mp - 2 * F) -
        0.0007 * sin(Mp + 2 * F) - 0.0004 * sin(3 * Mp) - 0.00034 * E * sin(2 * Mp - M) + 0.00032 * E * sin(M + 2 * F) +
        0.00032 * E * sin(M - 2 * F) - 0.00028 * E * E * sin(Mp + 2 * M) + 0.00027 * E * sin(2 * Mp + M) -
        0.00017 * sin(O) - 0.00005 * sin(Mp - M - 2 * F) + 0.00004 * sin(2 * Mp + 2 * F) - 0.00004 * sin(Mp + M + 2 * F) +
        0.00004 * sin(Mp - 2 * M) + 0.00003 * sin(Mp + M - 2 * F) + 0.00003 * sin(3 * M) + 0.00002 * sin(2 * Mp - 2 * F) +
        0.00002 * sin(Mp - M + 2 * F) - 0.00002 * sin(3 * Mp + M);
      var W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(Mp) - 0.00002 * cos(Mp - M) + 0.00002 * cos(Mp + M) + 0.00002 * cos(2 * F);
      d += tur === 1 ? W : -W;
    }
    // JDE (TT) → UT: ΔT ≈ 69 sn
    return jdTarih(J + d - 69 / 86400).getTime();
  }
  var EVRE_ADI = ['Yeni Ay', 'İlk Dördün', 'Dolunay', 'Son Dördün'];
  // [bas, son) aralığındaki ana evreler
  function evreler(bas, son) {
    var y = 2000 + (bas - Date.UTC(2000, 0, 6)) / (365.25 * 86400000);
    var k = Math.floor(y * 12.3685 - 2000 * 12.3685) - 1, out = [];
    for (var i = 0; i < 80; i++, k++) {
      for (var tur = 0; tur < 4; tur++) {
        var t = evreAni(k, tur);
        if (t >= son) return out;
        if (t >= bas) out.push({ t: t, tur: tur, ad: EVRE_ADI[tur] });
      }
    }
    return out;
  }
  function evreAdi(d) {
    var y = d.yas;
    if (y < 0.034 || y > 0.966) return 'Yeni Ay';
    if (Math.abs(y - 0.25) < 0.034) return 'İlk Dördün';
    if (Math.abs(y - 0.5) < 0.034) return 'Dolunay';
    if (Math.abs(y - 0.75) < 0.034) return 'Son Dördün';
    if (y < 0.25) return 'Büyüyen hilal';
    if (y < 0.5) return 'Büyüyen şişkin ay';
    if (y < 0.75) return 'Küçülen şişkin ay';
    return 'Küçülen hilal';
  }

  // Ay resmi (kuzey yarıküre: büyürken sağ yarısı aydınlık)
  function aySvg(d, boy, etiket) {
    var r = 10, c = 12, k = d.oran, rx = Math.abs(1 - 2 * k) * r, ic;
    var ust = c + ',' + (c - r), alt = c + ',' + (c + r);
    if (k > 0.995) ic = '<circle cx="12" cy="12" r="10" fill="var(--ay-isik)"/>';
    else if (k < 0.005) ic = '';
    else {
      var s1 = d.buyuyen ? 1 : 0, s2 = d.buyuyen ? (k < 0.5 ? 0 : 1) : (k < 0.5 ? 1 : 0);
      ic = '<path fill="var(--ay-isik)" d="M' + ust + ' A' + r + ' ' + r + ' 0 0 ' + s1 + ' ' + alt + ' A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + s2 + ' ' + ust + 'Z"/>';
    }
    return '<svg class="ay-svg" width="' + boy + '" height="' + boy + '" viewBox="0 0 24 24" role="img" aria-label="' + (etiket || '') + '">' +
      '<circle cx="12" cy="12" r="10" fill="var(--ay-golge)"/>' + ic +
      '<circle cx="12" cy="12" r="10" fill="none" stroke="var(--cizgi2)" stroke-width=".8"/></svg>';
  }

  // ---- Tema ----
  var html = document.documentElement, ANAHTAR = 'kuyeta-tema', secim = 'oto';
  try { secim = localStorage.getItem(ANAHTAR) || 'oto'; } catch (e) {}
  if (!/^(oto|gunduz|gece|gul|gri|saman|adacayi)$/.test(secim)) secim = 'oto';
  function otoTema() {
    var y = yerel(Date.now()), g = gunes(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate()), t = Date.now();
    return t >= g.dogus && t < g.batis ? 'gunduz' : 'gece';
  }
  function temaUygula() { html.setAttribute('data-tema', secim === 'oto' ? otoTema() : secim); }
  temaUygula();

  var GUNES_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
  var AY_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="currentColor"/></svg>';
  var PALET_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16.6A4.4 4.4 0 0 0 21 10.8C21 6.5 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="7.5" cy="11" r="1.4" fill="currentColor"/><circle cx="10" cy="7.3" r="1.4" fill="currentColor"/><circle cx="14.5" cy="7.3" r="1.4" fill="currentColor"/><circle cx="17.2" cy="10.6" r="1.4" fill="currentColor"/></svg>';
  // Seçilebilir görünümler: [anahtar, ad, açıklama, örnek renkler (zemin, kart, metin, vurgu)]
  var TEMALAR = [
    ['oto', 'Otomatik', 'Kuşadası\'nda güneş doğunca gündüz, batınca gece', null],
    ['gunduz', 'Gündüz', 'Açık, kâğıt rengi', ['#F5EFE2', '#FFFFFF', '#1E2A32', '#A4502E']],
    ['gece', 'Gece', 'Yumuşak koyu, mavimsi', ['#2E3842', '#3C4854', '#ECE5D6', '#EE9F78']],
    ['gul', 'Gül', 'Yumuşak pembe', ['#F3E4E6', '#FFF8F8', '#3A2328', '#A13D5C']],
    ['gri', 'Gri', 'Softimage tonlarında yumuşak gri', ['#DADAD8', '#F1F1EF', '#1C1C1C', '#8A4A14']],
    ['saman', 'Saman', 'Yumuşak sarı', ['#F6EDC9', '#FFFBEA', '#2F2A14', '#8A5500']],
    ['adacayi', 'Adaçayı', 'Yumuşak yeşil', ['#E3ECDF', '#F8FBF6', '#1D2B1F', '#3A6B45']]
  ];
  function temaAdi(k) { for (var i = 0; i < TEMALAR.length; i++) if (TEMALAR[i][0] === k) return TEMALAR[i][1]; return ''; }
  function temaDugme(b) {
    var su = html.getAttribute('data-tema');
    b.innerHTML = (secim === 'oto' ? (su === 'gece' ? AY_IKON : GUNES_IKON) : PALET_IKON) + '<span class="tema-ad">' + temaAdi(secim) + '</span>';
    b.title = 'Görünüm (renk teması) seçin';
    b.setAttribute('aria-label', 'Görünüm: ' + temaAdi(secim) + '. Değiştirmek için açın');
  }
  function ornek(r) {
    if (!r) return '<span class="tema-ornek oto"><i style="background:#F5EFE2"></i><i style="background:#2E3842"></i></span>';
    return '<span class="tema-ornek" style="background:' + r[0] + ';border-color:' + r[2] + '33"><i style="background:' + r[1] + '"></i><b style="background:' + r[2] + '"></b><b style="background:' + r[3] + '"></b></span>';
  }
  function temaSecici(kap, btn) {
    var menu = document.createElement('div');
    menu.className = 'tema-menu'; menu.id = 'tema-menu'; menu.setAttribute('role', 'menu'); menu.hidden = true;
    menu.innerHTML = '<div class="tema-menu-bas">Görünüm</div>' + TEMALAR.map(function (t) {
      return '<button type="button" role="menuitemradio" data-k="' + t[0] + '">' + ornek(t[3]) +
        '<span class="tema-yazi"><b>' + t[1] + '</b><small>' + t[2] + '</small></span></button>';
    }).join('');
    kap.appendChild(menu);
    btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-controls', 'tema-menu'); btn.setAttribute('aria-expanded', 'false');
    function isaretle() {
      menu.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.k === secim ? 'true' : 'false'); });
    }
    function ac(acik) {
      menu.hidden = !acik; btn.setAttribute('aria-expanded', acik ? 'true' : 'false');
      if (acik) { isaretle(); var s = menu.querySelector('[aria-checked="true"]'); if (s) s.focus(); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); ac(menu.hidden); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      secim = b.dataset.k;
      try { if (secim === 'oto') localStorage.removeItem(ANAHTAR); else localStorage.setItem(ANAHTAR, secim); } catch (er) {}
      temaUygula(); temaDugme(btn); ac(false); btn.focus();
    });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) ac(false); });
    menu.addEventListener('keydown', function (e) {
      var l = Array.prototype.slice.call(menu.querySelectorAll('button')), i = l.indexOf(document.activeElement);
      if (e.key === 'Escape') { ac(false); btn.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); l[(i + 1) % l.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); l[(i - 1 + l.length) % l.length].focus(); }
    });
  }

  // ---- Sayfa hazır olunca ----
  function hazir() {
    var serit = document.createElement('div');
    serit.className = 'zaman-serit';
    serit.innerHTML = '<div class="ic"><span class="tarih"></span><span class="saat" aria-label="Kuşadası saati"></span>' +
      '<a class="ay" href="' + KOK + 'onemli-gunler.html"></a>' +
      '<span class="sayac" title="Sitenin okuyucu sayısı" hidden></span>' +
      '<button type="button" class="tema-btn"></button></div>';
    var bant = document.querySelector('.test-bandi');
    if (bant) bant.insertAdjacentElement('afterend', serit); else document.body.insertBefore(serit, document.body.firstChild);
    var mb = document.createElement('div');
    mb.className = 'maarif-bant';
    mb.innerHTML = '<div class="ic"><div class="maarif" aria-label="Saatli Maarif: tarihler, ezan vakitleri, halk takvimi, günün yemeği, isim önerisi"></div></div>';
    serit.insertAdjacentElement('afterend', mb);
    var btn = serit.querySelector('.tema-btn');
    if (window.kuyetaDilTusu) serit.querySelector('.ic').appendChild(window.kuyetaDilTusu()); // sağ üst köşe
    temaDugme(btn);
    temaSecici(serit.querySelector('.ic'), btn);

    var tarihEl = serit.querySelector('.tarih'), saatEl = serit.querySelector('.saat'),
      ayEl = serit.querySelector('.ay'), gunesYazi = '', sonDakika = -1, sonGun = '';
    function tik() {
      var t = Date.now(), y = yerel(t);
      saatEl.textContent = iki(y.getUTCHours()) + ':' + iki(y.getUTCMinutes());
      var gun = y.getUTCDate() + ' ' + AYLAR[y.getUTCMonth()];
      if (gun !== sonGun) {
        sonGun = gun;
        tarihEl.innerHTML = gun + '<span class="gn"> ' + GUNLER[y.getUTCDay()] + '</span>';
        tarihEl.title = 'Kuşadası, ' + gun + ' ' + y.getUTCFullYear() + ' ' + GUNLER[y.getUTCDay()];
        var g = gunes(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate());
        gunesYazi = 'Gün doğumu ' + saatYaz(g.dogus) + ', gün batımı ' + saatYaz(g.batis);
        document.querySelectorAll('[data-bugun]').forEach(function (el) { el.textContent = gun; });
      }
      if (y.getUTCMinutes() !== sonDakika) {
        sonDakika = y.getUTCMinutes();
        var d = ayDurum(t), ad = evreAdi(d);
        ayEl.innerHTML = aySvg(d, 20, ad) + '<span>' + ad + '</span>';
        ayEl.title = ad + ', ayın %' + Math.round(d.oran * 100) + '\'i aydınlık. ' + gunesYazi + '. Ay takvimi için tıklayın.';
        if (secim === 'oto' && html.getAttribute('data-tema') !== otoTema()) { temaUygula(); temaDugme(btn); }
      }
    }
    tik();
    setInterval(tik, 1000);
    sayac(serit.querySelector('.sayac'));

    // Banttaki hava durumu hakan'ın isteğiyle şimdilik kaldırıldı (17 Ara 2026); hava() ileride geri eklenebilir.
    var kutu = document.getElementById('ay-takvimi');
    if (kutu) takvim(kutu);
    var bg = document.querySelector('#bugun-gok .bg-icerik');
    document.querySelectorAll('.maarif').forEach(maarif);
    if (bg) bugunGok(bg);
  }

  // ---- Okuyucu sayacı (Abacus: kayıtsız, anahtarsız, çerezsiz; bir tarayıcı oturumunda bir kez sayılır) ----
  var SAYAC = 'https://abacus.jasoncameron.dev/';
  function sayac(el) {
    if (!el || !window.fetch) return;
    var sayildi = false;
    try { sayildi = sessionStorage.getItem('kuyeta-sayildi') === '1'; } catch (e) {}
    fetch(SAYAC + (sayildi ? 'get' : 'hit') + '/kuyeta-org/okuyucu').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || typeof j.value !== 'number') return;
      try { sessionStorage.setItem('kuyeta-sayildi', '1'); } catch (e) {}
      el.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' +
        '<span>' + j.value.toLocaleString(window.kuyetaDil === 'en' ? 'en-GB' : 'tr-TR') + '<span class="sayac-ad"> okuyucu</span></span>';
      el.hidden = false;
    }).catch(function () {});
  }

  // ---- Kuşadası hava durumu (Open-Meteo, anahtarsız; 15 dakikada bir) ----
  var HAVA_KOD = { 0: 'Açık', 1: 'Az bulutlu', 2: 'Parçalı bulutlu', 3: 'Kapalı', 45: 'Sisli', 48: 'Kırağılı sis',
    51: 'Hafif çisenti', 53: 'Çisenti', 55: 'Yoğun çisenti', 56: 'Donan çisenti', 57: 'Donan çisenti',
    61: 'Hafif yağmur', 63: 'Yağmurlu', 65: 'Kuvvetli yağmur', 66: 'Donan yağmur', 67: 'Donan yağmur',
    71: 'Hafif kar', 73: 'Karlı', 75: 'Yoğun kar', 77: 'Kar taneli', 80: 'Sağanak', 81: 'Sağanak', 82: 'Kuvvetli sağanak',
    85: 'Kar sağanağı', 86: 'Kar sağanağı', 95: 'Gök gürültülü', 96: 'Dolulu fırtına', 99: 'Dolulu fırtına' };
  var YONLER = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  function havaIkon(kod, gunduz) {
    var g = 'stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    var bulut = '<path ' + g + ' d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 11.5 3.3 3.3 0 0 0 7 18z"/>';
    var gok = gunduz ? '<circle cx="12" cy="12" r="4.5" ' + g + '/><path ' + g + ' d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'
      : '<path ' + g + ' d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z"/>';
    var ic;
    if (kod <= 1) ic = gok;
    else if (kod <= 3) ic = bulut;
    else if (kod <= 48) ic = '<path ' + g + ' d="M4 9h16M3 13h18M5 17h14"/>';
    else if (kod >= 71 && kod <= 77 || kod === 85 || kod === 86) ic = bulut.replace('18h10', '15h10') + '<path ' + g + ' d="M9 20h.01M12 21h.01M15 20h.01"/>';
    else if (kod >= 95) ic = bulut.replace('18h10', '15h10') + '<path ' + g + ' d="M12 15l-2 4h3l-2 4"/>';
    else ic = bulut.replace('18h10', '15h10') + '<path ' + g + ' d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/>';
    return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + ic + '</svg>';
  }
  // Şu anki hava (takvimde bugünün panelinde gösterilir; 15 dakikada bir yenilenir)
  var anlik = null, anlikDinleyen = [];
  function anlikHava(bitti) {
    anlikDinleyen.push(bitti);
    if (anlikDinleyen.length > 1 || !window.fetch) return;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + ENLEM + '&longitude=' + BOYLAM +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day&wind_speed_unit=kmh&timezone=Europe%2FIstanbul';
    function yukle() {
      fetch(url).then(function (r) { return r.json(); }).then(function (j) {
        if (!j.current) return; anlik = j.current;
        anlikDinleyen.forEach(function (f) { f(); });
      }).catch(function () {});
    }
    yukle(); setInterval(yukle, 15 * 60000);
  }
  function anlikYazi() {
    if (!anlik) return '';
    var c = anlik, sayi = function (x) { return String(Math.round(x)).replace('-', '−'); };
    return '<div class="simdi-hava"><dt>Şu an</dt><dd>' + havaIkon(c.weather_code, c.is_day) + '<b>' + sayi(c.temperature_2m) + '°</b> ' + (HAVA_KOD[c.weather_code] || '') +
      ' · hissedilen ' + sayi(c.apparent_temperature) + '° · nem %' + Math.round(c.relative_humidity_2m) +
      ' · rüzgâr ' + YONLER[Math.round(c.wind_direction_10m / 45) % 8] + ' ' + Math.round(c.wind_speed_10m) + ' km/s</dd></div>';
  }
  function hava(el) {
    if (!el || !window.fetch) return;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + ENLEM + '&longitude=' + BOYLAM +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day&wind_speed_unit=kmh&timezone=Europe%2FIstanbul';
    function yukle() {
      fetch(url).then(function (r) { return r.json(); }).then(function (j) {
        var c = j.current; if (!c) return;
        var ad = HAVA_KOD[c.weather_code] || '';
        var sayi = function (x) { return String(Math.round(x)).replace('-', '−'); };
        el.innerHTML = havaIkon(c.weather_code, c.is_day) +
          '<b>' + sayi(c.temperature_2m) + '°</b>';
        el.title = 'Kuşadası: ' + ad + ', ' + sayi(c.temperature_2m) + '°, hissedilen ' + sayi(c.apparent_temperature) + '°, nem %' + Math.round(c.relative_humidity_2m) + ', rüzgâr ' + YONLER[Math.round(c.wind_direction_10m / 45) % 8] + ' ' + Math.round(c.wind_speed_10m) + ' km/s (Open-Meteo)';
      }).catch(function () {});
    }
    yukle();
    setInterval(yukle, 15 * 60000);
  }

  // ---- Resmî tatiller (dinî bayramlar Diyanet takvimine göre; yalnız bilinen yıllar) ----
  var SABIT = { '01-01': ['Yılbaşı', 'Yılbaşı'], '04-23': ['23 Nisan', 'Ulusal Egemenlik ve Çocuk Bayramı'], '05-01': ['1 Mayıs', 'Emek ve Dayanışma Günü'],
    '05-19': ['19 Mayıs', 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı'], '07-15': ['15 Temmuz', 'Demokrasi ve Millî Birlik Günü'],
    '08-30': ['Zafer Bayramı', 'Zafer Bayramı'], '10-28': ['Arife', 'Cumhuriyet Bayramı arifesi (yarım gün)'], '10-29': ['Cumhuriyet Bayramı', 'Cumhuriyet Bayramı'] };
  var DINI = {};
  [['2026-03-19', 'Ramazan', 3], ['2026-05-26', 'Kurban', 4], ['2027-03-08', 'Ramazan', 3], ['2027-05-15', 'Kurban', 4]].forEach(function (b) {
    var t = Date.parse(b[0] + 'T12:00:00Z');
    DINI[b[0]] = ['Arife', b[1] + ' Bayramı arifesi (yarım gün)'];
    for (var i = 1; i <= b[2]; i++) DINI[new Date(t + i * 86400000).toISOString().slice(0, 10)] = [b[1] + ' Bayramı', b[1] + ' Bayramı ' + i + '. gün'];
  });
  function tatil(y, a, g) { var k = iki(a + 1) + '-' + iki(g); return DINI[y + '-' + k] || SABIT[k] || null; }
  var HAVA_AD = { 0: 'Açık', 1: 'Az bulutlu', 2: 'Parçalı bulutlu', 3: 'Kapalı', 45: 'Sisli', 48: 'Sisli', 51: 'Çisenti', 53: 'Çisenti', 55: 'Çisenti',
    61: 'Hafif yağmur', 63: 'Yağmurlu', 65: 'Kuvvetli yağmur', 71: 'Hafif kar', 73: 'Karlı', 75: 'Yoğun kar', 80: 'Sağanak', 81: 'Sağanak', 82: 'Kuvvetli sağanak', 95: 'Gök gürültülü', 96: 'Dolu', 99: 'Dolu' };
  function havaTur(k) { return k <= 1 ? 'gunesli' : k <= 3 ? 'bulutlu' : k <= 48 ? 'sisli' : (k >= 71 && k <= 77) || k === 85 || k === 86 ? 'karli' : 'yagmurlu'; }
  function kucukHava(k) {
    var g = 'stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"', t = havaTur(k), ic;
    if (t === 'gunesli') ic = '<circle cx="12" cy="12" r="4.5" ' + g + '/><path ' + g + ' d="M12 3v2M12 19v2M3 12h2M19 12h2"/>';
    else if (t === 'bulutlu') ic = '<path ' + g + ' d="M7 18h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 11.5 3.3 3.3 0 0 0 7 18z"/>';
    else if (t === 'sisli') ic = '<path ' + g + ' d="M4 9h16M3 13h18M5 17h14"/>';
    else if (t === 'karli') ic = '<path ' + g + ' d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.5 3.3 3.3 0 0 0 7 14zM9 19h.01M12 21h.01M15 19h.01"/>';
    else ic = '<path ' + g + ' d="M7 14h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 7.5 3.3 3.3 0 0 0 7 14zM9 17l-1 3M13 17l-1 3M17 17l-1 3"/>';
    return '<svg class="hv hv-' + t + '" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' + ic + '</svg>';
  }
  var havaOnbellek = {};
  // Geçmiş günlerin hava durumu (Open-Meteo; yakın geçmiş tahmin arşivinden, eskisi tarihsel arşivden)
  function gecmisHava(yil, ay, bitti) {
    var anahtar = yil + '-' + ay;
    if (havaOnbellek[anahtar]) return bitti(havaOnbellek[anahtar]);
    var bugun = yerel(Date.now()), bugunS = bugun.toISOString().slice(0, 10);
    var bas = yil + '-' + iki(ay + 1) + '-01', son = new Date(Date.UTC(yil, ay + 1, 0)).toISOString().slice(0, 10);
    if (bas > bugunS) return bitti({});
    if (son > bugunS) son = bugunS;
    var sinir = new Date(bugun.getTime() - 85 * 86400000).toISOString().slice(0, 10), istekler = [];
    var ortak = '?latitude=' + ENLEM + '&longitude=' + BOYLAM + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Europe%2FIstanbul';
    if (son >= sinir) istekler.push('https://api.open-meteo.com/v1/forecast' + ortak + '&start_date=' + (bas > sinir ? bas : sinir) + '&end_date=' + son);
    if (bas < sinir) istekler.push('https://archive-api.open-meteo.com/v1/archive' + ortak + '&start_date=' + bas + '&end_date=' + (son < sinir ? son : sinir));
    Promise.all(istekler.map(function (u) { return fetch(u).then(function (r) { return r.json(); }).catch(function () { return {}; }); })).then(function (lar) {
      var o = {};
      lar.forEach(function (j) {
        var d = j.daily; if (!d || !d.time) return;
        d.time.forEach(function (t, i) {
          if (d.weather_code[i] == null || o[t]) return;
          o[t] = { k: d.weather_code[i], mx: d.temperature_2m_max[i], mn: d.temperature_2m_min[i], y: d.precipitation_sum[i] };
        });
      });
      havaOnbellek[anahtar] = o; bitti(o);
    });
  }
  // Önemli günler (ajanda kronolojisinden, gün ve ayı belli olaylar)
  var olaylar = null;
  function olayYukle(bitti) {
    if (olaylar) return bitti();
    fetch(KOK + 'onemli-gunler.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (j) { olaylar = j.gunler || {}; bitti(); });
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function derece(x) { return String(Math.round(x)).replace('-', '−') + '°'; }

  // ---- Ajanda: haftalık, aylık, yıllık görünüm, seçili güne not, yedek, günün ve ayın fotoğrafı ----
  // Notlar yalnız bu tarayıcıda durur (localStorage): { "2027-01-05": [{ s: "14:30", m: "…", b: true }] }; s saat, b bitti
  var NOT_ANAHTAR = 'kuyeta-ajanda';
  function notOku() { try { return JSON.parse(localStorage.getItem(NOT_ANAHTAR)) || {}; } catch (e) { return {}; } }
  function notYaz(n) { try { localStorage.setItem(NOT_ANAHTAR, JSON.stringify(n)); return true; } catch (e) { return false; } }
  function notSirala(l) { l.sort(function (x, y) { return (x.s || '99') < (y.s || '99') ? -1 : (x.s || '99') > (y.s || '99') ? 1 : 0; }); }
  // Yedek dosyasındaki geçerli notları eldekilere ekler (aynı not ikinci kez eklenmez); eklenen sayıyı, dosya yedek değilse -1 döndürür
  function yedekKat(hepsi, metin) {
    var j; try { j = JSON.parse(metin); } catch (e) { return -1; }
    var gelen = j && j.tur === NOT_ANAHTAR && j.notlar, eklenen = 0;
    if (!gelen || typeof gelen !== 'object') return -1;
    Object.keys(gelen).forEach(function (ts) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ts) || !Array.isArray(gelen[ts])) return;
      var l = hepsi[ts] || [];
      gelen[ts].forEach(function (n) {
        if (!n || typeof n.m !== 'string' || !n.m.trim()) return;
        var yeni = { s: /^\d{2}:\d{2}$/.test(n.s) ? n.s : '', m: n.m.trim().slice(0, 300) };
        if (n.b === true) yeni.b = true;
        if (l.some(function (x) { return x.m === yeni.m && (x.s || '') === yeni.s; })) return;
        l.push(yeni); eklenen++;
      });
      if (l.length) { notSirala(l); hepsi[ts] = l; }
    });
    return eklenen;
  }
  var GONDER = 'mailto:kuyeta@kuyeta.org?subject=' + encodeURIComponent('Günün fotoğrafı') + '&body=' +
    encodeURIComponent('Fotoğrafı bu e-postaya ekleyin.\n\nAdım:\nFotoğrafın yeri ve tarihi:\n\nFotoğraf bana ait, adımla birlikte sitede yayımlanmasına izin veriyorum.');
  if (window.kuyetaDil === 'en') GONDER = 'mailto:kuyeta@kuyeta.org?subject=' + encodeURIComponent('Photograph of the day') + '&body=' +
    encodeURIComponent('Please attach the photograph to this e-mail.\n\nMy name:\nPlace and date of the photograph:\n\nThe photograph is mine and I agree to its publication on the site with my name.');
  // gunler/<gün>-<ay>.html adreslerindeki ay adları (scripts/onemli_gunler_sayfa.py ile aynı)
  var AY_ADRES = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];
  function takvim(kutu) {
    var simdi = yerel(Date.now()), yil = simdi.getUTCFullYear(), ay = simdi.getUTCMonth(), secili = simdi.getUTCDate(), hava = {}, gorsel = null, gorunum = 'ay';
    kutu.innerHTML = '<div class="ay-bas"><div class="ay-gez"><button type="button" class="geri">‹</button>' +
      '<h3 aria-live="polite"></h3><button type="button" class="ileri">›</button></div>' +
      '<div class="ay-sec"><button type="button" class="bugune">Bugün</button><span class="gorunum" role="group" aria-label="Görünüm">' +
      '<button type="button" data-v="hafta">Hafta</button><button type="button" data-v="ay">Ay</button><button type="button" data-v="yil">Yıl</button></span></div></div>' +
      '<div class="ay-izgara"></div>' +
      '<div class="ay-lejant"><span><i class="l-not"></i>Notum var</span><span><i class="l-olay"></i>Tarihte önemli gün</span><span><i class="l-tatil"></i>Resmî tatil</span></div>' +
      '<section class="ay-gun" aria-label="Seçili gün"><div class="ay-gun-bas" aria-live="polite"></div>' +
      '<div class="notlar"><ul></ul><form><input class="n-metin" type="text" name="m" maxlength="300" autocomplete="off" aria-label="Not" placeholder="Bu güne not yazın…">' +
      '<label>Saat <input class="n-saat" type="time" name="s"></label><button type="submit">Ekle</button></form></div>' +
      '<div class="ay-gun-bilgi"></div></section>' +
      '<div class="yedek"><p>Notlar yalnız sizin tarayıcınızda saklanır; tarayıcı verileri temizlenmediği sürece kalır. Ara sıra yedek alın.</p>' +
      '<div><button type="button" class="y-indir">Notları yedekle</button><button type="button" class="y-yukle">Yedekten yükle</button>' +
      '<input type="file" accept=".json,application/json" hidden></div><p class="n-bilgi" role="status"></p></div>' +
      '<div class="gun-resim"><section class="gun-olay" aria-label="Kuşadası tarihinde bu gün" hidden></section><div class="foto-kartlar"></div></div>';
    // Önemli günler sayfasında (.resim-sol) günün olayı da resimlerin yanında, büyük durur
    var olayYeri = kutu.closest('.resim-sol') ? kutu.querySelector('.gun-olay') : null;
    var form = kutu.querySelector('.notlar form'), liste = kutu.querySelector('.notlar ul'), bilgi = kutu.querySelector('.n-bilgi'), dosya = kutu.querySelector('.yedek input');
    var KAYIT_YOK = 'Not kaydedilemedi: tarayıcı bu sitenin kayıt tutmasına izin vermiyor.';
    function tarih(y, a, g) { return y + '-' + iki(a + 1) + '-' + iki(g); }
    function tarihS(g) { return tarih(yil, ay, g); }
    function gunBilgi(g) {
      var d = ayDurum(Date.UTC(yil, ay, g, 21 - SAAT_FARKI)), gs = gunes(yil, ay, g), tt = tatil(yil, ay, g);
      var bas = Date.UTC(yil, ay, g) - SAAT_FARKI * 3600000, e = evreler(bas, bas + 86400000)[0], ts = tarihS(g);
      return { d: d, gs: gs, tt: tt, e: e, h: hava[ts], o: olaylar && olaylar[ts.slice(5)] };
    }
    function bugunS() { return yerel(Date.now()).toISOString().slice(0, 10); }
    function ilkGun(y, a) { return (new Date(Date.UTC(y, a, 1)).getUTCDay() + 6) % 7; }
    function gunSayisi(y, a) { return new Date(Date.UTC(y, a + 1, 0)).getUTCDate(); }
    function ciz() {
      var izgara = kutu.querySelector('.ay-izgara'), notlar = olayYeri ? {} : notOku();
      izgara.className = 'ay-izgara g-' + gorunum;
      kutu.querySelectorAll('.gorunum button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === gorunum); });
      var ad = { hafta: 'hafta', ay: 'ay', yil: 'yıl' }[gorunum];
      kutu.querySelector('.geri').setAttribute('aria-label', 'Önceki ' + ad);
      kutu.querySelector('.ileri').setAttribute('aria-label', 'Sonraki ' + ad);
      var c = { hafta: haftaCiz, ay: ayCiz, yil: yilCiz }[gorunum](notlar);
      kutu.querySelector('h3').textContent = c.baslik;
      izgara.innerHTML = c.h;
      gunCiz(); notCiz(); fotoCiz();
    }
    function ayCiz(notlar) {
      var gunSay = gunSayisi(yil, ay), bugun = bugunS(), ilk = ilkGun(yil, ay), h = '';
      ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].forEach(function (g) { h += '<div class="gn">' + g + '</div>'; });
      for (var i = 0; i < ilk; i++) h += '<div></div>';
      for (var g = 1; g <= gunSay; g++) {
        var b = gunBilgi(g), hafta = (ilk + g - 1) % 7 >= 5, n = (notlar[tarihS(g)] || []).length;
        var etiket = g + ' ' + AYLAR[ay] + (b.tt ? ', ' + b.tt[1] : '') + (n ? ', ' + n + ' not' : '') + (b.o ? ', tarihte önemli gün' : '') + (b.e ? ', ' + b.e.ad : '');
        h += '<button type="button" data-t="' + tarihS(g) + '" class="gun' + (tarihS(g) === bugun ? ' bugun' : '') + (b.tt ? ' tatil' : '') +
          (hafta ? ' hafta-sonu' : '') + (g === secili ? ' secili' : '') + '" aria-label="' + etiket + '"' + (g === secili ? ' aria-current="date"' : '') + '>' +
          '<span class="gun-ust"><span class="no">' + g + '</span>' + aySvg(b.d, 16, '') + '</span>' +
          (b.tt ? '<small class="t-ad">' + b.tt[0] + '</small>' : '') +
          '<span class="noktalar">' + (n ? '<i class="l-not"></i>' : '') + (b.o ? '<i class="l-olay"></i>' : '') + '</span></button>';
      }
      return { baslik: AYLAR[ay] + ' ' + yil, h: h };
    }
    // Seçili günün haftası, pazartesiden pazara: her gün bir satır, notlar açık yazılı
    function haftaCiz(notlar) {
      var kayma = (new Date(Date.UTC(yil, ay, secili)).getUTCDay() + 6) % 7, bugun = bugunS(), h = '', ilk, son;
      for (var i = 0; i < 7; i++) {
        var d = new Date(Date.UTC(yil, ay, secili - kayma + i)), a = d.getUTCMonth(), g = d.getUTCDate(), ts = d.toISOString().slice(0, 10);
        var tt = tatil(d.getUTCFullYear(), a, g), l = notlar[ts] || [], sec = i === kayma;
        if (!i) ilk = d; son = d;
        h += '<button type="button" data-t="' + ts + '" class="h-gun' + (ts === bugun ? ' bugun' : '') + (tt ? ' tatil' : '') + (i > 4 ? ' hafta-sonu' : '') +
          (sec ? ' secili" aria-current="date' : '') + '"><span class="h-tarih"><b>' + g + ' ' + AYLAR[a] + '</b><small>' + GUNLER[d.getUTCDay()] + '</small></span><span class="h-ic">' +
          (tt ? '<span class="t-ad">' + tt[1] + '</span>' : '') +
          l.map(function (n) { return '<span class="h-not' + (n.b ? ' bitti' : '') + '">' + (n.s ? '<b>' + esc(n.s).replace(':', '.') + '</b> ' : '') + esc(n.m) + '</span>'; }).join('') +
          '</span>' + (olaylar && olaylar[ts.slice(5)] ? '<i class="l-olay" title="Tarihte önemli gün"></i>' : '') + '</button>';
      }
      var y1 = ilk.getUTCFullYear(), y2 = son.getUTCFullYear(), a1 = ilk.getUTCMonth(), a2 = son.getUTCMonth();
      return { h: h, baslik: ilk.getUTCDate() + (a1 !== a2 ? ' ' + AYLAR[a1] : '') + (y1 !== y2 ? ' ' + y1 : '') + ' – ' + son.getUTCDate() + ' ' + AYLAR[a2] + ' ' + y2 };
    }
    // On iki küçük ay; aya basınca aylık görünüm açılır
    function yilCiz(notlar) {
      var bugun = bugunS(), h = '';
      for (var a = 0; a < 12; a++) {
        var ilk = ilkGun(yil, a), n = 0, s = '';
        for (var i = 0; i < ilk; i++) s += '<i></i>';
        for (var g = 1; g <= gunSayisi(yil, a); g++) {
          var ts = tarih(yil, a, g), nt = (notlar[ts] || []).length; n += nt;
          var c = (tatil(yil, a, g) ? ' tatil' : '') + (nt ? ' notlu' : '') + (ts === bugun ? ' bugun' : '');
          s += '<i' + (c ? ' class="' + c.slice(1) + '"' : '') + '>' + g + '</i>';
        }
        h += '<button type="button" class="y-ay" data-ay="' + a + '" aria-label="' + AYLAR[a] + ' ' + yil + (n ? ', ' + n + ' not' : '') + '"><b>' + AYLAR[a] + '</b><span class="y-gunler" aria-hidden="true">' + s + '</span></button>';
      }
      return { baslik: String(yil), h: h };
    }
    function gunCiz() {
      var g = secili, b = gunBilgi(g), s = yerel(Date.now());
      var bugunMu = g === s.getUTCDate() && ay === s.getUTCMonth() && yil === s.getUTCFullYear();
      kutu.querySelector('.ay-gun-bas').innerHTML = '<h4>' + g + ' ' + AYLAR[ay] + ' ' + yil + ' ' + GUNLER[new Date(Date.UTC(yil, ay, g)).getUTCDay()] + '</h4>' +
        (b.tt ? '<p class="t-ad">' + b.tt[1] + '</p>' : '');
      var olay = b.o ? '<div class="olaylar"><h5>Kuşadası tarihinde bu gün</h5><ul>' + b.o.map(function (x) {
        return '<li><b>' + esc(x.t) + '</b> ' + esc(x.m) + '</li>'; }).join('') + '</ul><p style="margin:12px 0 0"><a href="' + KOK + 'gunler/' + g + '-' + AY_ADRES[ay] + '.html">Bu günün sayfası →</a></p></div>' : '';
      kutu.querySelector('.ay-gun-bilgi').innerHTML =
        '<p class="gok">' + aySvg(b.d, 18, '') + '<span>' + (b.e ? b.e.ad + ' ' + saatYaz(b.e.t) : evreAdi(b.d)) + '</span><span>Gün doğumu ' + saatYaz(b.gs.dogus) + '</span><span>Gün batımı ' + saatYaz(b.gs.batis) + '</span>' +
        (!bugunMu && b.h ? '<span>' + kucukHava(b.h.k) + (HAVA_AD[b.h.k] || '') + ' ' + derece(b.h.mx) + ' / ' + derece(b.h.mn) + '</span>' : '') + '</p>' +
        (bugunMu && anlikYazi() ? '<dl>' + anlikYazi() + '</dl>' : '') +
        (olayYeri ? '' : olay) +
        '<p class="dg-link"><a href="' + KOK + 'dogum-gunu.html">Doğum gününüzde Kuşadası →</a></p>';
      if (olayYeri) { olayYeri.hidden = !olay; olayYeri.innerHTML = olay; }
    }
    function notCiz() {
      var l = notOku()[tarihS(secili)] || [];
      liste.innerHTML = l.map(function (n, i) {
        return '<li' + (n.b ? ' class="bitti"' : '') + '><label><input type="checkbox" data-i="' + i + '"' + (n.b ? ' checked' : '') + '>' +
          (n.s ? '<b>' + esc(n.s).replace(':', '.') + '</b>' : '') + '<span>' + esc(n.m) + '</span></label>' +
          '<button type="button" data-sil="' + i + '" aria-label="Notu sil: ' + esc(n.m) + '">Sil</button></li>';
      }).join('');
    }
    // seçili günün notlarını değiştirir ve kaydeder
    function notDegistir(f) {
      var hepsi = notOku(), ts = tarihS(secili), l = hepsi[ts] || [];
      f(l);
      notSirala(l);
      if (l.length) hepsi[ts] = l; else delete hepsi[ts];
      var oldu = notYaz(hepsi);
      bilgi.textContent = oldu ? '' : KAYIT_YOK;
      ciz();
      return oldu;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.m.value.trim(), s = form.s.value;
      if (!m) { form.m.focus(); return; }
      if (notDegistir(function (l) { l.push({ s: s, m: m }); })) form.reset();
      form.m.focus();
    });
    liste.addEventListener('change', function (e) {
      var i = e.target.dataset.i; if (i == null) return;
      notDegistir(function (l) { l[i].b = e.target.checked; });
      var k = liste.querySelector('[data-i="' + i + '"]'); if (k) k.focus();
    });
    liste.addEventListener('click', function (e) {
      var i = e.target.dataset.sil; if (i == null) return;
      notDegistir(function (l) { l.splice(i, 1); }); form.m.focus();
    });
    kutu.querySelector('.y-indir').addEventListener('click', function () {
      var n = notOku();
      if (!Object.keys(n).length) { bilgi.textContent = 'Yedeklenecek not yok.'; return; }
      var a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ tur: NOT_ANAHTAR, notlar: n }, null, 1)], { type: 'application/json' }));
      a.href = u; a.download = 'kuyeta-ajanda-yedek-' + bugunS() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      bilgi.textContent = 'Yedek dosyası indirildi: ' + a.download;
    });
    kutu.querySelector('.y-yukle').addEventListener('click', function () { dosya.click(); });
    dosya.addEventListener('change', function () {
      var f = dosya.files[0], o = new FileReader(); if (!f) return;
      o.onload = function () {
        var hepsi = notOku(), n = yedekKat(hepsi, o.result);
        bilgi.textContent = n < 0 ? 'Bu dosya bir ajanda yedeği değil.' : !n ? 'Yedekteki notlar zaten burada.' : notYaz(hepsi) ? n + ' not geri yüklendi.' : KAYIT_YOK;
        ciz();
      };
      o.onerror = function () { bilgi.textContent = 'Dosya okunamadı.'; };
      o.readAsText(f); dosya.value = '';
    });
    addEventListener('storage', function (e) { if (e.key === NOT_ANAHTAR) ciz(); });

    // Günün fotoğrafı: o güne konmuş fotoğraf, yoksa gelenler sırayla. Ayın fotoğrafı: "Ay:" yazılmış arşiv görseli, yoksa arşiv sırayla.
    function sirayla(l, n) { return l.length ? l[((n % l.length) + l.length) % l.length] : null; }
    function kart(baslik, alt, f, yol, bos, ek) {
      return '<figure class="foto-kart"><h4>' + baslik + '</h4><span class="alt">' + alt + '</span>' +
        (f ? '<a href="' + esc(yol) + '"><img src="' + esc(KOK + f.img) + '" alt="' + esc(f.baslik || baslik) + '" loading="lazy"></a>' : '<div class="foto-bos">' + bos + '</div>') +
        '<figcaption>' + (f ? '<span>' + esc([f.baslik, f.tarih].filter(Boolean).join(', ')) + (f.gonderen ? ' · ' + esc(f.gonderen) : '') + '</span>' : '') + ek + '</figcaption></figure>';
    }
    function fotoCiz() {
      if (!gorsel) return;
      var ts = tarihS(secili), gunler = gorsel.gunun || {}, eski = (gorsel.bolumler || {}).fotograflar || [];
      var g = gunler[ts] || gunler[ts.slice(5)] || sirayla(Object.keys(gunler).sort().map(function (k) { return gunler[k]; }), Math.round(Date.UTC(yil, ay, secili) / 86400000));
      var a = eski.filter(function (x) { return x.ay === ts.slice(0, 7); })[0] || sirayla(eski, yil * 12 + ay);
      var h = kart('Günün fotoğrafı', 'Sizden gelenler', g, g ? KOK + g.img : '', 'İlk fotoğrafı siz gönderin', '<a href="' + GONDER + '">Siz de gönderin</a>') +
        kart('Ayın fotoğrafı', 'Eski Kuşadası', a, KOK + 'arsiv.html#fotograflar', 'Yakında', '<a href="' + KOK + 'arsiv.html#gorsel">Görsel arşiv</a>');
      var kap = kutu.querySelector('.foto-kartlar');
      if (kap.dataset.h !== h) { kap.dataset.h = h; kap.innerHTML = h; }
    }
    fetch(KOK + 'gorsel-arsivi.json').then(function (r) { return r.json(); }).then(function (j) { gorsel = j; fotoCiz(); }).catch(function () {});

    function havaYukle() {
      var y0 = yil, a0 = ay; hava = {};
      gecmisHava(yil, ay, function (o) { if (y0 === yil && a0 === ay) { hava = o; gunCiz(); } });
    }
    // Seçili günü değiştirir; ay taşmalarını Date düzeltir
    function git(y, a, g) {
      var d = new Date(Date.UTC(y, a, g)), ayni = d.getUTCFullYear() === yil && d.getUTCMonth() === ay;
      yil = d.getUTCFullYear(); ay = d.getUTCMonth(); secili = d.getUTCDate();
      ciz(); if (!ayni) havaYukle();
    }
    function kaydir(yon) {
      if (gorunum === 'hafta') git(yil, ay, secili + 7 * yon);
      else if (gorunum === 'ay') git(yil, ay + yon, 1);
      else git(yil + yon, ay, 1);
    }
    kutu.querySelector('.ay-izgara').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t],[data-ay]'); if (!b) return;
      if (b.dataset.t) {
        var p = b.dataset.t.split('-'); git(+p[0], p[1] - 1, +p[2]);
        kutu.querySelector('.ay-izgara .secili').focus({ preventScroll: true });
      } else {
        gorunum = 'ay'; git(yil, +b.dataset.ay, +b.dataset.ay === ay ? secili : 1);
        kutu.querySelector('.ay-izgara .secili').focus({ preventScroll: true });
      }
    });
    kutu.querySelector('.gorunum').addEventListener('click', function (e) { if (e.target.dataset.v) { gorunum = e.target.dataset.v; ciz(); } });
    kutu.querySelector('.geri').addEventListener('click', function () { kaydir(-1); });
    kutu.querySelector('.ileri').addEventListener('click', function () { kaydir(1); });
    kutu.querySelector('.bugune').addEventListener('click', function () { var s = yerel(Date.now()); git(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate()); });
    // Önemli günler sayfasında not tutulmaz (hakan, 30 Ara 2026); ana sayfadaki notlar ve kayıtlı veriler durur
    if (olayYeri) [kutu.querySelector('.notlar'), kutu.querySelector('.yedek'), kutu.querySelector('.ay-lejant .l-not').parentNode].forEach(function (x) { x.remove(); });
    ciz(); havaYukle(); olayYukle(ciz);
    anlikHava(gunCiz);
  }

  // ---- Ana sayfa: bugünün gökyüzü kartı (ay, gün doğumu/batımı) ----
  function bugunGok(el) {
    var t = Date.now(), y = yerel(t), d = ayDurum(t), ad = evreAdi(d), g = gunes(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate());
    var ts = y.getUTCFullYear() + '-' + iki(y.getUTCMonth() + 1) + '-' + iki(y.getUTCDate());
    el.innerHTML = '<div class="bg-ay">' + aySvg(d, 48, ad) + '<span><b>' + ad + '</b><br>Ayın %' + Math.round(d.oran * 100) + '\'i aydınlık</span></div>' +
      '<p class="bg-gunes">Gün doğumu ' + saatYaz(g.dogus) + ' · batımı ' + saatYaz(g.batis) + '</p>';
  }

  // ---- Saatli Maarif yaprağı: miladi, hicri, rumi tarih, Kasım/Hızır günü, ezan vakitleri (Diyanet) ----
  var RUMI_AY = ['Kânunusani', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Teşrinievvel', 'Teşrinisani', 'Kânunuevvel'];
  function rumi(y, a, g) {
    // Miladi (Gregoryen) tarihten Jülyen tarihe, sonra Rumi yıl (Mart başı, Jülyen yıl − 584)
    var jd = Math.floor(Date.UTC(y, a, g) / 86400000) + 2440588;
    var c = jd + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    var gun = e - Math.floor((153 * m + 2) / 5) + 1, ay = m + 3 - 12 * Math.floor(m / 10), yil = d - 4800 + Math.floor(m / 10);
    return { g: gun, a: ay - 1, y: yil - (ay >= 3 ? 584 : 585) };
  }
  function kasimHizir(y, a, g) {
    var t = Date.UTC(y, a, g), gun = 86400000;
    var hizir = Date.UTC(y, 4, 6), kasim = Date.UTC(y, 10, 8);
    if (t >= hizir && t < kasim) return 'Hızır ' + (Math.round((t - hizir) / gun) + 1);
    var k = t >= kasim ? kasim : Date.UTC(y - 1, 10, 8);
    return 'Kasım ' + (Math.round((t - k) / gun) + 1);
  }
  var VAKIT_ADRES = 'https://ezanvakti.emushaf.net/vakitler/9263'; // Diyanet, Kuşadası (ilçe 9263)
  function vakitler(bitti) {
    var bugun = yerel(Date.now()), anahtar = iki(bugun.getUTCDate()) + '.' + iki(bugun.getUTCMonth() + 1) + '.' + bugun.getUTCFullYear();
    function bul(liste) { return (liste || []).filter(function (x) { return x.MiladiTarihKisa === anahtar; })[0]; }
    var bellek = null;
    try { bellek = JSON.parse(localStorage.getItem('kuyeta-vakit') || 'null'); } catch (e) {}
    var v = bellek && bul(bellek);
    if (v) return bitti(v);
    if (!window.fetch) return bitti(null);
    fetch(VAKIT_ADRES).then(function (r) { return r.ok ? r.json() : null; }).then(function (liste) {
      var v = bul(liste);
      if (v) try { localStorage.setItem('kuyeta-vakit', JSON.stringify(liste)); } catch (e) {}
      bitti(v || null);
    }).catch(function () { bitti(null); });
  }

  // ---- Saatli Maarif yaprağı: halk takvimi, günün yemeği, isim önerisi ----
  // Halk takvimi: Zemheri/Hamsin/cemre tarihleri yaygın halk takviminden (Milli Gazete, 2026-27);
  // adı olan fırtınalar Wikiderya "Fırtına Takvimi"nden. Tarihler kaynağa göre bir iki gün oynayabilir.
  var HALK = {
    '01-09': 'Zemheri fırtınası', '01-31': 'Hamsin başlar (50 gün)', '02-20': 'Birinci cemre havaya düşer',
    '02-27': 'İkinci cemre suya düşer', '03-06': 'Üçüncü cemre toprağa düşer', '03-11': 'Kocakarı soğukları (berdelacûz) başlar',
    '03-21': 'Nevruz', '03-24': 'Kozkavuran fırtınası', '03-26': 'Çardak fırtınası', '04-07': 'Kırlangıç fırtınası',
    '04-18': 'Kuğu fırtınası', '05-04': 'Çiçek fırtınası', '05-06': 'Hıdırellez, Hızır günleri başlar', '05-16': 'Filizkıran fırtınası',
    '05-22': 'Ülker fırtınası', '06-21': 'Yılın en uzun günü', '06-22': 'Gündönümü fırtınası', '06-27': 'Kızılerik fırtınası',
    '07-01': 'Yaprak fırtınası', '07-09': 'Çark dönümü fırtınası', '07-26': 'Karaerik fırtınası', '08-31': 'Mercan fırtınası',
    '09-06': 'Bıldırcın geçimi fırtınası', '09-13': 'Çaylak fırtınası', '09-24': 'Kestane karası fırtınası',
    '10-01': 'Turna geçimi fırtınası', '10-04': 'Kuş geçimi fırtınası', '10-19': 'Bağbozumu fırtınası', '10-28': 'Balık fırtınası',
    '11-08': 'Kasım günleri başlar', '11-17': 'Koç katımı fırtınası', '11-24': 'Ülker dönümü fırtınası',
    '12-10': 'Karakış fırtınası', '12-21': 'Yılın en uzun gecesi, gündönümü fırtınası', '12-22': 'Zemheri (erbain) başlar (40 gün)'
  };
  var YEMEK = { // mevsime göre: çorba, ana yemek, yanında, tatlı/meyve
    kis: [['Ezogelin çorbası', 'Tarhana çorbası', 'Mercimek çorbası', 'Yayla çorbası', 'Paça çorbası', 'Şehriye çorbası', 'Toyga çorbası'],
      ['Kuru fasulye', 'Etli nohut', 'Zeytinyağlı pırasa', 'Zeytinyağlı kereviz', 'Lahana sarması', 'Fırında hamsi', 'Karnabahar graten', 'Etli ıspanak', 'Ispanaklı börek', 'Tavuklu pilav', 'Fırında levrek'],
      ['Pirinç pilavı', 'Bulgur pilavı', 'Turşu', 'Roka salatası', 'Cacık', 'Havuç tarator'],
      ['Ayva tatlısı', 'Sütlaç', 'İrmik helvası', 'Portakal', 'Kabak tatlısı']],
    bahar: [['Mercimek çorbası', 'Yayla çorbası', 'Şehriye çorbası', 'Domates çorbası', 'Ezogelin çorbası', 'Tavuk suyu çorba', 'Sebze çorbası'],
      ['Zeytinyağlı enginar', 'Taze bakla', 'Kuzu tandır', 'Ebegümeci kavurma', 'Arapsaçı', 'Şevketibostan', 'Radika salatası ile köfte', 'Kuşkonmaz', 'Zeytinyağlı börülce', 'Otlu börek', 'Fırında barbunya'],
      ['Pirinç pilavı', 'Bulgur pilavı', 'Cacık', 'Yeşil salata', 'Turp otu salatası', 'Semizotu salatası'],
      ['Sütlaç', 'Muhallebi', 'Çilek', 'Revani', 'Erik']],
    yaz: [['Soğuk cacık', 'Domates çorbası', 'Yayla çorbası', 'Mercimek çorbası', 'Şehriye çorbası', 'Ayran aşı', 'Sebze çorbası'],
      ['Zeytinyağlı taze fasulye', 'İmam bayıldı', 'Karnıyarık', 'Biber dolması', 'Kabak çiçeği dolması', 'Barbunya pilaki', 'Izgara sardalye', 'Bamya', 'Türlü', 'Kabak mücver', 'Izgara köfte'],
      ['Pirinç pilavı', 'Bulgur pilavı', 'Çoban salatası', 'Cacık', 'Piyaz', 'Semizotu salatası'],
      ['Karpuz', 'Kavun', 'İncir', 'Keşkül', 'Üzüm']],
    guz: [['Tarhana çorbası', 'Mercimek çorbası', 'Ezogelin çorbası', 'Yayla çorbası', 'Domates çorbası', 'Şehriye çorbası', 'Tavuk suyu çorba'],
      ['Etli bamya', 'Zeytinyağlı pırasa', 'Etli kuru fasulye', 'Mantar sote', 'Patlıcan musakka', 'Fırında palamut', 'Ispanak yemeği', 'Etli nohut', 'Lahana dolması', 'Kabak yemeği', 'Tavuk sote'],
      ['Pirinç pilavı', 'Bulgur pilavı', 'Cacık', 'Turşu', 'Mevsim salatası', 'Piyaz'],
      ['Ayva tatlısı', 'Kabak tatlısı', 'Nar', 'Aşure', 'Sütlaç']]
  };
  var KIZ = ['Ayşe', 'Elif', 'Zeynep', 'Fatma', 'Emine', 'Hatice', 'Meryem', 'Melek', 'Nazlı', 'Gül', 'Sevgi', 'Leyla', 'Selin', 'Defne', 'Deniz',
    'Ece', 'Ela', 'Esra', 'Feride', 'Gönül', 'Hülya', 'İpek', 'Lale', 'Nilüfer', 'Nermin', 'Pınar', 'Rabia', 'Saadet', 'Sema', 'Serap',
    'Şule', 'Tülay', 'Yasemin', 'Zehra', 'Aylin', 'Belgin', 'Cemile', 'Dilek', 'Ebru', 'Filiz', 'Gülsüm', 'Hande', 'Işıl', 'Kevser',
    'Mine', 'Neslihan', 'Özlem', 'Reyhan', 'Sevim', 'Şükran', 'Tuba', 'Ümran', 'Vildan', 'Yıldız', 'Zübeyde', 'Asiye', 'Berrin', 'Canan',
    'Duygu', 'Eda', 'Fadime'];
  var ERKEK = ['Ahmet', 'Mehmet', 'Mustafa', 'Ali', 'Hasan', 'Hüseyin', 'İbrahim', 'İsmail', 'Osman', 'Yusuf', 'Ömer', 'Murat', 'Kemal', 'Emre',
    'Deniz', 'Ege', 'Kaan', 'Can', 'Cem', 'Barış', 'Burak', 'Doğan', 'Erdem', 'Fikret', 'Gökhan', 'Halil', 'İlhan', 'Kerem', 'Levent',
    'Mert', 'Nazım', 'Orhan', 'Rıza', 'Selim', 'Şükrü', 'Tarık', 'Umut', 'Volkan', 'Yavuz', 'Zeki', 'Ayhan', 'Bülent', 'Cengiz', 'Dursun',
    'Ercan', 'Ferit', 'Hakan', 'İlker', 'Kadir', 'Metin', 'Necati', 'Oğuz', 'Recep', 'Sinan', 'Turgut', 'Uğur', 'Vedat', 'Yılmaz', 'Zafer'];
  function yilGunu(y, a, g) { return Math.round((Date.UTC(y, a, g) - Date.UTC(y, 0, 1)) / 86400000); }
  function donem(y, a, g) { // Zemheri 22 Ara–30 Oca, Hamsin 31 Oca'dan 50 gün
    var t = Date.UTC(y, a, g), gun = 86400000, z = t >= Date.UTC(y, 11, 22) ? Date.UTC(y, 11, 22) : Date.UTC(y - 1, 11, 22);
    var n = Math.round((t - z) / gun) + 1;
    if (n <= 40) return 'Zemheri ' + n + '. gün';
    var h = Math.round((t - Date.UTC(y, 0, 31)) / gun) + 1;
    if (h >= 1 && h <= 50) return 'Hamsin ' + h + '. gün';
    return '';
  }
  function halkYazi(y, a, g) {
    var k = iki(a + 1) + '-' + iki(g), bugun = HALK[k], d = donem(y, a, g), sira = '';
    if (!bugun) for (var i = 1; i < 60 && !sira; i++) {
      var s = new Date(Date.UTC(y, a, g + i)), kk = iki(s.getUTCMonth() + 1) + '-' + iki(s.getUTCDate());
      if (HALK[kk]) sira = s.getUTCDate() + ' ' + AYLAR[s.getUTCMonth()] + ': ' + HALK[kk];
    }
    return [bugun ? '<b>' + bugun + '</b>' : '', d, sira ? 'Sıradaki ' + sira : ''].filter(Boolean);
  }
  function maarif(el) {
    var y = yerel(Date.now()), yil = y.getUTCFullYear(), ay = y.getUTCMonth(), g = y.getUTCDate();
    var r = rumi(yil, ay, g), hicriYedek = '', n = yilGunu(yil, ay, g) + yil;
    try { hicriYedek = new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(yil, ay, g, 12))).replace(/^Hicri\s*/i, '').replace(/\s*AH$/, '').replace(/^0/, ''); } catch (e) {}
    var m = YEMEK[ay <= 1 || ay === 11 ? 'kis' : ay <= 4 ? 'bahar' : ay <= 7 ? 'yaz' : 'guz'];
    var yemek = m.map(function (l, j) { return l[(n * (j + 1) + j * 3) % l.length]; });
    function sp(c, x) { return '<span class="' + c + '">' + x + '</span>'; }
    var sayfalar = [
      '',
      sp('m-baslik', 'Halk takviminde') + halkYazi(yil, ay, g).map(function (x) { return sp('m-oge', x); }).join(''),
      sp('m-baslik', 'Günün yemeği') + yemek.map(function (x) { return sp('m-oge', x); }).join(''),
      sp('m-baslik', 'İsim önerisi') + sp('m-oge', 'Kız: <b>' + KIZ[n % KIZ.length] + '</b>') + sp('m-oge', 'Erkek: <b>' + ERKEK[(n * 7) % ERKEK.length] + '</b>')
    ];
    var basliklar = ['Tarihler ve ezan vakitleri', 'Halk takvimi', 'Günün yemeği', 'İsim önerisi'];
    function vakitSayfa(v) {
      var hicri = v ? v.HicriTarihUzun : hicriYedek;
      var vk = v ? [['İmsak', v.Imsak], ['Güneş', v.Gunes], ['Öğle', v.Ogle], ['İkindi', v.Ikindi], ['Akşam', v.Aksam], ['Yatsı', v.Yatsi]] : [];
      return sp('m-baslik', 'Saatli Maarif') +
        (hicri ? '<span class="m-hicri" title="Hicrî tarih' + (v ? ' (Diyanet)' : '') + '">' + hicri + '</span>' : '') +
        '<span class="m-rumi" title="Rumî tarih">Rumî ' + r.g + ' ' + RUMI_AY[r.a] + ' ' + r.y + '</span>' +
        '<span class="m-kasim">' + kasimHizir(yil, ay, g) + '</span>' +
        (vk.length ? '<span class="m-vakit" title="Ezan vakitleri, Kuşadası (Diyanet)">' + vk.map(function (x, i) {
          return '<span class="v' + i + '">' + x[0] + ' <b>' + x[1].replace(':', '.') + '</b></span>'; }).join('') + '</span>' : '');
    }
    sayfalar[0] = vakitSayfa(null);
    el.innerHTML = '<div class="m-pencere" aria-live="off"><div class="m-sayfa"></div></div><span class="m-noktalar">' +
      basliklar.map(function (b, i) { return '<button type="button" data-i="' + i + '" aria-label="' + b + '" title="' + b + '"></button>'; }).join('') + '</span>';
    el.querySelector('.m-pencere').title = 'Halk takvimi tarihleri yaygın halk takviminden ve Wikiderya fırtına takviminden alınmıştır; kaynağa göre bir iki gün oynayabilir.';
    var sayfa = el.querySelector('.m-sayfa'), pencere = el.querySelector('.m-pencere'), noktalar = el.querySelectorAll('.m-noktalar button');
    var su = 0, zaman = null, dur = false, bitis = 0, az = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.body.classList.contains('ana-sayfa')) az = true; // ana sayfa durağan: satır kendiliğinden değişmez, noktalara tıklayınca değişir
    function goster(i) {
      su = (i + sayfalar.length) % sayfalar.length;
      sayfa.style.animation = 'none'; sayfa.style.transform = '';
      sayfa.innerHTML = sayfalar[su];
      noktalar.forEach(function (b, k) { b.setAttribute('aria-current', k === su ? 'true' : 'false'); });
      var fazla = sayfa.scrollWidth - pencere.clientWidth, sure = 7000;
      if (fazla > 4 && !az) { // sığmayan satır yavaşça kayar
        var kay = Math.round(fazla / 30 * 1000);
        sayfa.style.setProperty('--kay', -fazla + 'px');
        sayfa.style.animation = 'm-kay ' + kay + 'ms linear 2000ms forwards';
        sure = kay + 4500;
      } else if (!az) { sayfa.style.animation = 'm-gir .4s ease'; }
      planla(sure);
    }
    function planla(sure) { clearTimeout(zaman); bitis = Date.now() + sure; if (!az && !dur) zaman = setTimeout(function () { goster(su + 1); }, sure); }
    el.addEventListener('mouseenter', function () { dur = true; clearTimeout(zaman); });
    el.addEventListener('mouseleave', function () { dur = false; planla(Math.max(3000, bitis - Date.now())); });
    el.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); goster(b ? +b.dataset.i : su + 1); });
    goster(0);
    vakitler(function (v) { sayfalar[0] = vakitSayfa(v); if (su === 0) { sayfa.innerHTML = sayfalar[0]; } });
  }

  window.kuyetaAy = { ayDurum: ayDurum, evreler: evreler, gunes: gunes };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir); else hazir();
})();
