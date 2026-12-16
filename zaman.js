// Kuşadası saati, ay evresi, ay takvimi ve gece/gündüz teması.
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
  function otoTema() {
    var y = yerel(Date.now()), g = gunes(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate()), t = Date.now();
    return t >= g.dogus && t < g.batis ? 'gunduz' : 'gece';
  }
  function temaUygula() { html.setAttribute('data-tema', secim === 'oto' ? otoTema() : secim); }
  temaUygula();

  var GUNES_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
  var AY_IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="currentColor"/></svg>';
  function temaDugme(b) {
    var su = html.getAttribute('data-tema');
    b.innerHTML = (su === 'gece' ? AY_IKON : GUNES_IKON) + (secim === 'oto' ? 'Otomatik' : su === 'gece' ? 'Gece' : 'Gündüz');
    b.title = secim === 'oto' ? 'Kuşadası\'nda güneş doğunca gündüz, batınca gece görünümü. Değiştirmek için tıklayın.' : 'Görünümü değiştir';
    b.setAttribute('aria-label', 'Görünüm: ' + b.textContent);
  }

  // ---- Sayfa hazır olunca ----
  function hazir() {
    var serit = document.createElement('div');
    serit.className = 'zaman-serit';
    serit.innerHTML = '<div class="ic"><span class="tarih"></span><span class="saat" aria-label="Kuşadası saati"></span>' +
      '<a class="ay" href="' + KOK + 'index.html#ay-takvimi"></a><span class="gunes"></span><span class="bosluk"><span class="hava" aria-live="off"></span></span>' +
      '<button type="button" class="tema-btn"></button></div>';
    var bant = document.querySelector('.test-bandi');
    if (bant) bant.insertAdjacentElement('afterend', serit); else document.body.insertBefore(serit, document.body.firstChild);
    var btn = serit.querySelector('.tema-btn');
    temaDugme(btn);
    btn.addEventListener('click', function () {
      var su = html.getAttribute('data-tema');
      // Otomatik → karşıt tema → diğer tema → otomatik
      if (secim === 'oto') secim = su === 'gece' ? 'gunduz' : 'gece';
      else if (secim === (otoTema() === 'gece' ? 'gunduz' : 'gece')) secim = otoTema();
      else secim = 'oto';
      try { if (secim === 'oto') localStorage.removeItem(ANAHTAR); else localStorage.setItem(ANAHTAR, secim); } catch (e) {}
      temaUygula(); temaDugme(btn);
    });

    var tarihEl = serit.querySelector('.tarih'), saatEl = serit.querySelector('.saat'),
      ayEl = serit.querySelector('.ay'), gunesEl = serit.querySelector('.gunes'), sonDakika = -1, sonGun = '';
    function tik() {
      var t = Date.now(), y = yerel(t);
      saatEl.textContent = iki(y.getUTCHours()) + ':' + iki(y.getUTCMinutes()) + ':' + iki(y.getUTCSeconds());
      var gun = y.getUTCDate() + ' ' + AYLAR[y.getUTCMonth()];
      if (gun !== sonGun) {
        sonGun = gun;
        tarihEl.textContent = 'Kuşadası · ' + gun + ' ' + y.getUTCFullYear() + ' ' + GUNLER[y.getUTCDay()];
        var g = gunes(y.getUTCFullYear(), y.getUTCMonth(), y.getUTCDate());
        gunesEl.textContent = 'Gün doğumu ' + saatYaz(g.dogus) + ' · batımı ' + saatYaz(g.batis);
        document.querySelectorAll('[data-bugun]').forEach(function (el) { el.textContent = gun; });
      }
      if (y.getUTCMinutes() !== sonDakika) {
        sonDakika = y.getUTCMinutes();
        var d = ayDurum(t), ad = evreAdi(d);
        ayEl.innerHTML = aySvg(d, 20, ad) + '<span>' + ad + ' · %' + Math.round(d.oran * 100) + '</span>';
        ayEl.title = 'Ay takvimi';
        if (secim === 'oto' && html.getAttribute('data-tema') !== otoTema()) { temaUygula(); temaDugme(btn); }
      }
    }
    tik();
    setInterval(tik, 1000);

    hava(serit.querySelector('.hava'));
    var kutu = document.getElementById('ay-takvimi');
    if (kutu) takvim(kutu);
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
          '<b>' + sayi(c.temperature_2m) + '°</b><span class="hava-ad">' + ad + '</span>' +
          '<span class="hava-ek">Hissedilen ' + sayi(c.apparent_temperature) + '°</span>' +
          '<span>Nem %' + Math.round(c.relative_humidity_2m) + '</span>' +
          '<span class="hava-ek">Rüzgâr ' + YONLER[Math.round(c.wind_direction_10m / 45) % 8] + ' ' + Math.round(c.wind_speed_10m) + ' km/s</span>';
        el.title = 'Kuşadası hava durumu · ' + ad + ' · kaynak: Open-Meteo';
      }).catch(function () {});
    }
    yukle();
    setInterval(yukle, 15 * 60000);
  }

  // ---- Ay takvimi (aylık ızgara) ----
  function takvim(kutu) {
    var simdi = yerel(Date.now()), yil = simdi.getUTCFullYear(), ay = simdi.getUTCMonth();
    kutu.innerHTML = '<div class="ay-ust"></div><div class="ay-bas"><button type="button" class="geri" aria-label="Önceki ay">‹</button>' +
      '<h3 aria-live="polite"></h3><span style="display:flex;gap:8px"><button type="button" class="bugune">Bugün</button>' +
      '<button type="button" class="ileri" aria-label="Sonraki ay">›</button></span></div><div class="ay-izgara"></div>' +
      '<p class="ay-not">Günlük ay resimleri Kuşadası\'nda saat 21.00\'deki görünüştür. Evre saatleri Türkiye saatiyle, hesaplanarak verilmiştir; bir iki dakika sapabilir.</p>';
    function ust() {
      var t = Date.now(), d = ayDurum(t), ad = evreAdi(d), yaklasan = evreler(t, t + 32 * 86400000).slice(0, 4);
      kutu.querySelector('.ay-ust').innerHTML = '<div class="buyuk-ay">' + aySvg(d, 112, ad) + '</div>' +
        '<div class="bilgi"><span>Şu an Kuşadası\'nda gökyüzünde</span><strong>' + ad + '</strong>' +
        '<span>Ayın %' + Math.round(d.oran * 100) + '\'i aydınlık · ay ' + (d.yas * 29.53).toFixed(1).replace('.', ',') + ' günlük</span></div>' +
        '<div class="ay-siradaki">' + yaklasan.map(function (e) {
          var y = yerel(e.t);
          return '<div>' + aySvg({ oran: [0, .5, 1, .5][e.tur], buyuyen: e.tur < 2 }, 30, e.ad) +
            '<span><b>' + e.ad + '</b><small>' + y.getUTCDate() + ' ' + AYLAR[y.getUTCMonth()] + ' · ' + saatYaz(e.t) + '</small></span></div>';
        }).join('') + '</div>';
    }
    function ciz() {
      kutu.querySelector('h3').textContent = AYLAR[ay] + ' ' + yil;
      var bas = Date.UTC(yil, ay, 1) - SAAT_FARKI * 3600000, gunSay = new Date(Date.UTC(yil, ay + 1, 0)).getUTCDate();
      var evre = {};
      evreler(bas, bas + gunSay * 86400000).forEach(function (e) { evre[yerel(e.t).getUTCDate()] = e; });
      var bugun = yerel(Date.now()), bugunNo = bugun.getUTCFullYear() === yil && bugun.getUTCMonth() === ay ? bugun.getUTCDate() : 0;
      var ilk = (new Date(Date.UTC(yil, ay, 1)).getUTCDay() + 6) % 7, h = '';
      ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].forEach(function (g) { h += '<div class="gn">' + g + '</div>'; });
      for (var i = 0; i < ilk; i++) h += '<div class="gun bos"></div>';
      for (var g = 1; g <= gunSay; g++) {
        var d = ayDurum(Date.UTC(yil, ay, g, 21 - SAAT_FARKI)), e = evre[g];
        var etiket = g + ' ' + AYLAR[ay] + ': ' + (e ? e.ad + ' ' + saatYaz(e.t) : evreAdi(d) + ', %' + Math.round(d.oran * 100));
        h += '<div class="gun' + (g === bugunNo ? ' bugun' : '') + (e ? ' evre' : '') + '" title="' + etiket + '"><span class="no">' + g + '</span>' +
          aySvg(d, 30, etiket) + (e ? '<small>' + e.ad + '<br>' + saatYaz(e.t) + '</small>' : '') + '</div>';
      }
      kutu.querySelector('.ay-izgara').innerHTML = h;
    }
    kutu.querySelector('.geri').addEventListener('click', function () { if (--ay < 0) { ay = 11; yil--; } ciz(); });
    kutu.querySelector('.ileri').addEventListener('click', function () { if (++ay > 11) { ay = 0; yil++; } ciz(); });
    kutu.querySelector('.bugune').addEventListener('click', function () { var s = yerel(Date.now()); yil = s.getUTCFullYear(); ay = s.getUTCMonth(); ciz(); });
    ust(); ciz();
    setInterval(ust, 60000);
  }

  window.kuyetaAy = { ayDurum: ayDurum, evreler: evreler, gunes: gunes };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir); else hazir();
})();
