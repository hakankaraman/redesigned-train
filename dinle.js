// Sesli okuma: tarayıcının kendi Türkçe sesiyle (speechSynthesis) sayı metnini cümle cümle okur, okunan cümleyi boyar.
// Okuma sayfası (ilk-sayilar.js) ve arşiv görüntüleyicisi (goruntule.js) birer kaynak vererek kullanır:
//   { sayi: ilk-sayilar.json kaydı, goster(i): i. sayfayı ekrana getirip metin[] ile aynı sırada öğelerini verir,
//     kap(oge): metnin içinde kaydığı kutu ya da null }
// "Görsel:" ve "Tablo:" satırları ile [okunamadı] işaretleri okunmaz.
(function () {
  var ses = window.speechSynthesis, destek = !!(ses && window.SpeechSynthesisUtterance);
  var HIZLAR = [0.75, 1, 1.25, 1.5, 2], EN_UZUN = 160; // uzun söyleyişleri Chrome yarıda kesiyor
  function oku(ad) { try { return localStorage.getItem(ad); } catch (e) { return null; } }
  function sakla(ad, d) { try { localStorage.setItem(ad, d); } catch (e) {} }

  // ---------- metni cümlelere bölme ----------
  var KISALTMA = /^(dr|prof|doç|yrd|av|sn|hz|st|bkz|no|nr|tel|mah|cad|sok|sk|apt|müh|mim|em|alb|yzb|bnb|gen|org|ltd|şti|vb|vs|yy|ss|sf|sh|vr|cm|km|mm|kg|gr|çev|haz|ed|ens|üniv|ünv|fak|öğr|gör|uz|op|rek|mr|mrs)$/;
  function kucuk(s) { return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase(); }
  function cumleler(t) { // [[başlangıç, bitiş], …]
    var l = [], bas = 0, m, r = /[.!?…]+["'”’»)\]]*(?=\s)|\n+/g;
    function ekle(son) {
      var a = bas, b = son;
      while (a < b && /\s/.test(t[a])) a++;
      while (b > a && /\s/.test(t[b - 1])) b--;
      if (b > a) l.push([a, b]);
      bas = son;
    }
    while ((m = r.exec(t))) {
      var son = m.index + m[0].length;
      if (m[0][0] !== '\n') {
        if (!/^\s+["'“‘«(\[]*[\p{Lu}\p{N}]/u.test(t.slice(son, son + 12)) && !/^\s*\n/.test(t.slice(son))) continue;
        if (m[0] === '.') {
          var k = (t.slice(bas, m.index).match(/[\p{L}\p{N}]+$/u) || [''])[0];
          // kısaltma, tek harf (M. Kemal), sıra sayısı (2. Bayezid, XIV. Louis)
          if (KISALTMA.test(kucuk(k)) || /^\p{L}$/u.test(k) || /^\d{1,2}$/.test(k) || /^[IVX]+$/.test(k)) continue;
        }
      }
      ekle(son);
    }
    ekle(t.length);
    return l;
  }
  function parcala(t, a, b) { // uzun cümleyi virgül ya da boşluktan böl
    var l = [];
    while (b - a > EN_UZUN) {
      var d = t.slice(a, a + EN_UZUN), y = Math.max(d.lastIndexOf(', '), d.lastIndexOf('; '), d.lastIndexOf(': '));
      if (y < 50) y = d.lastIndexOf(' ');
      if (y < 1) y = EN_UZUN - 1;
      l.push([a, a + y + 1]); a += y + 1;
    }
    l.push([a, b]);
    return l;
  }

  // ---------- söyleyiş ----------
  var ACILIM = [['Yrd\\.\\s*Doç', 'Yardımcı Doçent'], ['Prof', 'Profesör'], ['Doç', 'Doçent'], ['Dr', 'Doktor'], ['Av', 'Avukat'], ['Hz', 'Hazreti'],
    ['Sn', 'Sayın'], ['Mah', 'Mahallesi'], ['Cad', 'Caddesi'], ['Sok|Sk', 'Sokak'], ['Müh', 'Mühendis'], ['Bkz', 'Bakınız'],
    ['vb', 've benzeri'], ['vs', 'vesaire'], ['yy', 'yüzyıl'], ['M\\.\\s?Ö', 'milattan önce'], ['M\\.\\s?S', 'milattan sonra']]
    .map(function (x) { return [new RegExp('(^|[^\\p{L}\\p{N}.])(?:' + x[0] + '|' + x[0].toLocaleUpperCase('tr').replace(/\\S/g, '\\s') + ')\\.(?!\\p{L})', 'gu'), '$1' + x[1] + ' ']; });
  function soyle(t) {
    var baslikMi = (t.match(/\p{Lu}/gu) || []).length > (t.match(/\p{Ll}/gu) || []).length; // bütünü büyük harfli satır
    t = t.replace(/\[okunamadı\]/g, ', ').replace(/\[\d+\]/g, ' ');
    ACILIM.forEach(function (x) { t = t.replace(x[0], x[1]); });
    t = t.replace(/(^|[\s(])ss?\.\s*(?=\d)/g, '$1sayfa ')
      .replace(/\s[—–]\s/g, ', ').replace(/&/g, ' ve ')
      .replace(/[*★♦◊•●■|_~^<>«»“”„"\[\]()=→✔♥]/g, ' ')
      // BÜYÜK HARFLİ sözcükleri harf harf okumasın (ünlüsü olmayan TBMM gibi kısaltmalar kalır)
      .replace(baslikMi ? /\p{Lu}{2,}/gu : /\p{Lu}{4,}/gu, function (w) { return /[AEIİOÖUÜ]/.test(w) && !/^[IVXLC]+$/.test(w) ? kucuk(w) : w; })
      .replace(/\s+/g, ' ').replace(/ ([.,;:!?…])/g, '$1').replace(/,+(?=[.,;:!?…])/g, '').replace(/^[\s.,;:!?…-]+/, '').trim();
    return /[a-zçğıöşü0-9]/i.test(t) ? t : ''; // yalnız Yunanca/işaret olan parçalar atlanır
  }
  function sayfaParcalari(metin) { // [{oge, a, b (cümle), metin}]
    var l = [];
    metin.forEach(function (t, i) {
      if (/^(Görsel|Tablo):/.test(t)) return;
      t = t.replace(/^# /, '');
      cumleler(t).forEach(function (c) {
        parcala(t, c[0], c[1]).forEach(function (p) {
          var s = soyle(t.slice(p[0], p[1]));
          if (s) l.push({ oge: i, a: c[0], b: c[1], metin: s });
        });
      });
    });
    return l;
  }

  // ---------- içindekilerden yazının yerini bulma ----------
  function duz(s) {
    return kucuk(s).replace(/[çğıöşüâîû]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c]; }).replace(/[^0-9a-z]/g, '');
  }
  function fotoSirasi(S, m) { // dergi sayfa numarasından fotoğraf sırasına (0'dan)
    var no = parseInt(String(m.sayfa).split(/[,\-.]/)[0], 10), en = 1, fark = no - 1;
    if (!no) return -1;
    S.sayfalar.forEach(function (x) { if (x.dergi && x.dergi <= no && no - x.dergi <= fark) { en = x.n; fark = no - x.dergi; } });
    return Math.min(S.sayfalar.length, en + fark) - 1;
  }
  function baslikYeri(S, m) { // yazının başlığı beklenen sayfanın en çok 3 sayfa yakınındaysa yeri
    var f = fotoSirasi(S, m), k = duz(m.baslik), en = null;
    if (f < 0 || k.length < 5) return null;
    S.sayfalar.forEach(function (p, i) {
      if (Math.abs(i - f) > 3) return;
      p.metin.forEach(function (t, j) {
        if (t.indexOf('# ') !== 0) return;
        var h = duz(t);
        if (h.length > 5 && (h.indexOf(k.slice(0, 18)) === 0 || k.indexOf(h) === 0) && (!en || Math.abs(i - f) < Math.abs(en.sayfa - f))) en = { sayfa: i, oge: j };
      });
    });
    return en;
  }
  function sonra(x, y) { return x.sayfa > y.sayfa || (x.sayfa === y.sayfa && x.oge > y.oge); }
  function yaziYeri(S, no) {
    var y = baslikYeri(S, S.makaleler[no]) || { sayfa: Math.max(0, fotoSirasi(S, S.makaleler[no])), oge: 0 }, son = null;
    S.makaleler.forEach(function (m, i) { // sıradaki yazının başlığında durulur
      var b = i !== no && baslikYeri(S, m);
      if (b && sonra(b, y) && (!son || sonra(son, b))) son = b;
    });
    y.son = son;
    return y;
  }

  // ---------- sesler ----------
  function turkceSesler() {
    return (destek ? ses.getVoices() : []).filter(function (v) { return /^(tr|tur)([-_]|$)/i.test(v.lang); }).sort(function (a, b) {
      function p(v) { return /natural|online|enhanced|premium|geliştirilmiş/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2; }
      return p(a) - p(b);
    });
  }
  function sesBekle(f) { // bazı tarayıcılar ses listesini geç verir
    var l = turkceSesler(), t0 = Date.now();
    if (l.length || (destek && ses.getVoices().length)) return f(l);
    var z = setInterval(function () {
      l = turkceSesler();
      if (l.length || Date.now() - t0 > 2500) { clearInterval(z); f(l); }
    }, 100);
  }
  if (destek) ses.getVoices();
  function sesYok() {
    var u = navigator.userAgent, y = /Android/i.test(u) ? 'Telefonun Ayarlar bölümünde "metin okuma" (metin-konuşma) araması yapın, oradan Türkçe ses verisini yükleyin.'
      : /iPhone|iPad|Macintosh/i.test(u) ? 'Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler bölümünden Türkçe ses ekleyin.'
      : /Windows/i.test(u) ? 'Windows Ayarlar › Zaman ve dil › Konuşma bölümünden Türkçe ses ekleyin ya da sayfayı Microsoft Edge ile açın.'
      : 'Cihazın ayarlarından Türkçe konuşma sesi ekleyin ya da başka bir tarayıcı deneyin.';
    return (destek ? 'Bu cihazda ya da tarayıcıda Türkçe ses bulunamadı, bu yüzden metin okunamıyor. ' : 'Bu tarayıcı sesli okumayı desteklemiyor. ') + y + ' Sonra sayfayı yenileyin.';
  }

  // ---------- çubuk ----------
  var cubuk, K = null, sayfa = 0, liste = [], no = 0, son = null, caliyor = false, tur = 0, soz = null, bekci, kilit = null, isaretler = [];
  var hiz = parseFloat(oku('kuyeta-dinle-hiz')); if (HIZLAR.indexOf(hiz) < 0) hiz = 1;
  function $(ad) { return cubuk.querySelector('[data-d="' + ad + '"]'); }
  function kur() {
    if (cubuk) return;
    cubuk = document.createElement('div');
    cubuk.className = 'dinle'; cubuk.setAttribute('role', 'region'); cubuk.setAttribute('aria-label', 'Sesli okuma');
    cubuk.innerHTML = '<div class="dinle-ic"><button type="button" data-d="geri" title="Önceki paragraf" aria-label="Önceki paragraf">‹</button>' +
      '<button type="button" data-d="cal" class="dinle-cal"></button>' +
      '<button type="button" data-d="ileri" title="Sonraki paragraf" aria-label="Sonraki paragraf">›</button>' +
      '<span data-d="yer" class="dinle-yer"></span>' +
      '<label>Hız <select data-d="hiz">' + HIZLAR.map(function (h) { return '<option value="' + h + '"' + (h === hiz ? ' selected' : '') + '>' + String(h).replace('.', ',') + '×</option>'; }).join('') + '</select></label>' +
      '<label data-d="ses-kutu" hidden>Ses <select data-d="ses"></select></label>' +
      '<button type="button" data-d="kapat">✕ Kapat</button></div><p data-d="not" class="dinle-not" role="status"></p>';
    $('cal').addEventListener('click', function () { if (caliyor) duraklat(); else cal(); });
    $('geri').addEventListener('click', function () { atla(-1); });
    $('ileri').addEventListener('click', function () { atla(1); });
    $('kapat').addEventListener('click', kapat);
    $('hiz').addEventListener('change', function () { hiz = parseFloat(this.value); sakla('kuyeta-dinle-hiz', hiz); if (caliyor) cal(); });
    $('ses').addEventListener('change', function () { sakla('kuyeta-dinle-ses', this.value); if (caliyor) cal(); });
  }
  function yerlestir() { // tam ekranda yalnız tam ekran öğesinin içi görünür
    if (cubuk && K) (document.fullscreenElement || document.body).appendChild(cubuk);
    document.body.classList.toggle('dinle-acik', !!K);
  }
  document.addEventListener('fullscreenchange', yerlestir);
  function seslerYaz(l) {
    var secili = oku('kuyeta-dinle-ses');
    $('ses').textContent = '';
    l.forEach(function (v) { var o = new Option(v.name.replace(/^Microsoft |\s*[-(].*$/g, '') || v.name, v.voiceURI); o.selected = v.voiceURI === secili; $('ses').add(o); });
    $('ses-kutu').hidden = l.length < 2;
  }
  function yaz(not) {
    $('cal').textContent = caliyor ? 'Duraklat' : 'Dinle';
    $('cal').setAttribute('aria-pressed', caliyor ? 'true' : 'false');
    $('yer').textContent = 'Sayı ' + K.sayi.sayi + ' · sayfa ' + K.sayi.sayfalar[sayfa].n;
    if (not != null) $('not').textContent = not;
  }
  function kilitle(ac) { // okurken telefonun ekranı kapanıp sesi kesmesin
    if (!ac) { if (kilit) kilit.release().catch(function () {}); kilit = null; return; }
    if (kilit || !navigator.wakeLock || document.hidden) return;
    navigator.wakeLock.request('screen').then(function (k) {
      if (!caliyor || kilit) return k.release();
      kilit = k; k.addEventListener('release', function () { if (kilit === k) kilit = null; });
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (caliyor && !document.hidden) kilitle(true); });

  // ---------- cümleyi boyama ----------
  function sil() {
    isaretler.forEach(function (s) {
      var p = s.parentNode; if (!p) return;
      while (s.firstChild) p.insertBefore(s.firstChild, s);
      s.remove(); p.normalize();
    });
    isaretler = [];
  }
  function alt() { return innerHeight - cubuk.offsetHeight - 16; } // çubuğun üstünde kalan alan
  function gorunur(el, kap) {
    var r = el.getBoundingClientRect(), k = kap ? kap.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return r.bottom > Math.max(0, k.top) && r.top < Math.min(alt(), k.bottom);
  }
  function kaydir(el, kap) {
    if (kap) {
      kap.scrollTop += el.getBoundingClientRect().top - kap.getBoundingClientRect().top - kap.clientHeight / 3;
      var r = el.getBoundingClientRect(); if (r.top >= 0 && r.bottom <= alt()) return;
    }
    scrollBy(0, el.getBoundingClientRect().top - innerHeight / 3);
  }
  function boya(zorla) {
    var p = liste[no], izliyor = zorla || !isaretler.length || !isaretler[0].isConnected || gorunur(isaretler[0], K.kap(isaretler[0]));
    sil();
    if (!p) return;
    var el = K.goster(sayfa)[p.oge]; if (!el) return;
    var g = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, x = 0, l = [];
    while ((n = g.nextNode())) { l.push([n, x]); x += n.length; }
    l.forEach(function (d) {
      var a = Math.max(0, p.a - d[1]), b = Math.min(d[0].length, p.b - d[1]);
      if (a >= b) return;
      var r = document.createRange(), s = document.createElement('span');
      r.setStart(d[0], a); r.setEnd(d[0], b);
      s.className = 'okunan'; r.surroundContents(s); isaretler.push(s);
    });
    // okuyan başka yere kaydırdıysa geri çekme; paragrafı izliyorsa ekranda tut
    if (isaretler.length && izliyor && el.offsetParent) {
      var kap = K.kap(el), s0 = isaretler[0].getBoundingClientRect(), k = kap && kap.getBoundingClientRect();
      if (zorla || s0.bottom > Math.min(alt(), k ? k.bottom - 20 : 1e9) || s0.top < Math.max(0, k ? k.top : 0)) kaydir(isaretler[0], kap);
    }
  }

  // ---------- okuma ----------
  function sus() { tur++; clearTimeout(bekci); if (destek) ses.cancel(); }
  function yukle(i) { sayfa = i; liste = sayfaParcalari(K.sayi.sayfalar[i].metin); no = 0; }
  function sonrakiSayfa() { // okunacak metni olan sonraki sayfaya geç
    for (var i = sayfa + 1; i < K.sayi.sayfalar.length; i++) {
      if (sayfaParcalari(K.sayi.sayfalar[i].metin).length) { yukle(i); return true; }
    }
    return false;
  }
  function cal(zorla) {
    sus();
    if (!liste[no] && !sonrakiSayfa()) { caliyor = false; kilitle(false); sil(); return yaz('Sayının sonuna gelindi.'); }
    caliyor = true; kilitle(true); yaz(''); boya(zorla);
    var t = tur;
    if (ses.speaking || ses.pending) setTimeout(function () { if (t === tur) konus(); }, 80); else konus();
  }
  function konus() {
    var t = tur, l = turkceSesler(), secili = oku('kuyeta-dinle-ses');
    var v = l.filter(function (x) { return x.voiceURI === secili; })[0] || l[0];
    soz = new SpeechSynthesisUtterance(liste[no].metin); // genel değişkende: Chrome okurken silmesin
    soz.lang = 'tr-TR'; soz.rate = hiz; if (v) soz.voice = v;
    soz.onstart = function () { if (t === tur) clearTimeout(bekci); };
    soz.onend = function () { if (t === tur) ilerle(); };
    soz.onerror = function (e) {
      if (t !== tur) return;
      duraklat(e.error === 'not-allowed' ? 'Tarayıcı sesi başlatmadı. Dinle tuşuna bir kez daha basın.'
        : 'Ses okunamadı. Türkçe ses yüklü olmayabilir ya da internet bağlantısı gerekebilir. Dinle tuşuyla yeniden deneyin.');
    };
    clearTimeout(bekci);
    bekci = setTimeout(function () { if (t === tur) duraklat('Ses başlamadı. Dinle tuşuyla yeniden deneyin; olmazsa cihazda Türkçe ses yüklü olmayabilir.'); }, 10000);
    ses.speak(soz);
  }
  function ilerle() {
    var once = liste[no], onceSayfa = sayfa;
    no++;
    if (!liste[no] && !sonrakiSayfa()) return cal();
    if (son && !sonra(son, { sayfa: sayfa, oge: liste[no].oge })) {
      son = null; sil();
      return duraklat('Yazı bitti. Dinle tuşu sıradaki yazıyla sürdürür.');
    }
    if (sayfa !== onceSayfa) return cal();
    tur++; if (liste[no].oge !== once.oge || liste[no].a !== once.a) boya();
    konus();
  }
  function duraklat(not) { // cancel: Android'de pause() çalışmıyor; devamda cümle parçası baştan okunur
    sus(); caliyor = false; kilitle(false);
    if (K) yaz(not || '');
  }
  function atla(yon) {
    var p = liste[no], i;
    son = null;
    if (yon > 0) {
      for (i = no; liste[i] && liste[i].oge === p.oge; i++);
      no = i;
      if (!liste[no] && !sonrakiSayfa()) no = liste.length;
    } else {
      // paragrafın içindeyse başına, başındaysa bir öncekine
      var bas = p ? liste.findIndex(function (x) { return x.oge === p.oge; }) : liste.length;
      if (bas === no || !p) {
        if (bas > 0) bas = liste.findIndex(function (x) { return x.oge === liste[bas - 1].oge; });
        else for (i = sayfa - 1; i >= 0; i--) if (sayfaParcalari(K.sayi.sayfalar[i].metin).length) {
          yukle(i); bas = liste.findIndex(function (x) { return x.oge === liste[liste.length - 1].oge; }); break;
        }
      }
      no = Math.max(0, bas);
    }
    if (caliyor || !liste[no]) cal(true); else { yaz(''); boya(true); }
  }
  function kapat() {
    if (!K) return;
    duraklat(); sil(); K = null; liste = []; cubuk.remove(); yerlestir();
  }
  function basla(kaynak, yer) { // yer: {sayfa, oge, son}
    kur(); sus(); sil();
    K = kaynak; caliyor = false; son = yer.son || null; yukle(yer.sayfa);
    var i = liste.findIndex(function (x) { return x.oge >= (yer.oge || 0); });
    no = i < 0 ? liste.length : i;
    yerlestir(); yaz('');
    var k = K;
    sesBekle(function (l) {
      if (K !== k) return;
      $('cal').disabled = $('geri').disabled = $('ileri').disabled = !l.length;
      if (!l.length) return yaz(sesYok());
      seslerYaz(l); cal(true);
    });
  }
  addEventListener('pagehide', function () { if (K && caliyor) duraklat(); });

  window.kuyetaDinle = {
    sayfadan: function (kaynak, i) { basla(kaynak, { sayfa: i }); },
    yazidan: function (kaynak, n) { basla(kaynak, yaziYeri(kaynak.sayi, n)); },
    kapat: kapat,
    // görüntüleyici sayfayı yeniden çizince çağırır: aynı sayfaysa boyayı tazele, değiştiyse okumayı oraya taşı
    yenilendi: function (sayi, i) {
      if (!K) return;
      if (K.sayi !== sayi) return kapat();
      if (i === sayfa) { isaretler = []; return cizimSirasi(); }
      var c = caliyor;
      sus(); son = null; yukle(i); isaretler = [];
      if (!liste.length) return duraklat('Bu sayfada okunacak metin yok. Dinle tuşu sonraki sayfadan sürdürür.');
      if (c) { clearTimeout(gecikme); caliyor = true; var t = tur; gecikme = setTimeout(function () { if (t === tur && K) cal(); }, 250); yaz(''); } else { yaz(''); cizimSirasi(); }
    },
    ic: { cumleler: cumleler, soyle: soyle, sayfaParcalari: sayfaParcalari, yaziYeri: yaziYeri } // deneme için
  };
  var gecikme, cizim;
  function cizimSirasi() { clearTimeout(cizim); cizim = setTimeout(function () { if (K && liste[no] && !isaretler.length) boya(); }, 0); }
})();
