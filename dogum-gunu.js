// Doğum gününde Kuşadası: yazılan tarihe göre tebrik, bir olay ve arşivden bir fotoğraf.
// Tarih yalnızca bu sayfada kullanılır; kaydedilmez, hiçbir yere gönderilmez.
(function () {
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN = 86400000;

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bugun() { // Türkiye saatiyle bugün
    var d = new Date(Date.now() + 3 * 3600000);
    return { y: d.getUTCFullYear(), a: d.getUTCMonth(), g: d.getUTCDate() };
  }
  function yilSirasi(a, g) { return Math.round((Date.UTC(2024, a, g) - Date.UTC(2024, 0, 1)) / GUN); } // artık yıl: 0–365
  function json(ad) {
    return fetch(ad).then(function (r) { if (!r.ok) throw new Error(ad); return r.json(); });
  }

  // Önemli günlerden tebriğe uygun olanlar
  function olaylar(gunler, uygun) {
    var liste = [], alindi = {};
    Object.keys(gunler).forEach(function (k) {
      gunler[k].forEach(function (o) {
        if (uygun.indexOf(o.t) < 0 || alindi[o.t]) return;
        alindi[o.t] = true;
        var p = k.split('-');
        liste.push({ t: o.t, m: o.m, yil: +o.t.split(' ').pop(), sira: yilSirasi(p[0] - 1, +p[1]) });
      });
    });
    return liste;
  }

  // Yılın gününe en yakın olay; aynı uzaklıkta birden çoksa doğum yılına göre biri
  function olaySec(liste, sira, yil) {
    var en = 999, adaylar = [];
    liste.forEach(function (o) {
      var f = Math.abs(o.sira - sira); f = Math.min(f, 366 - f);
      if (f < en) { en = f; adaylar = []; }
      if (f === en) adaylar.push(o);
    });
    return adaylar.length ? { olay: adaylar[yil % adaylar.length], uzaklik: en } : null;
  }

  function farkYazi(olayYili, dogumYili) {
    var f = dogumYili - olayYili;
    if (f > 0) return 'Siz doğmadan ' + f + ' yıl önce.';
    if (f === 0) return 'Sizin doğduğunuz yıl.';
    return 'Siz ' + (-f) + ' yaşınızdayken.';
  }

  function tebrik(y, a, g) {
    var b = bugun(), simdi = Date.UTC(b.y, b.a, b.g);
    if (a === b.a && g === b.g) {
      return y === b.y ? ['Hoş geldin bebek!', 'Bugün doğdu; Kuşadası’ndan sağlıklı, mutlu bir ömür dileriz.']
        : ['Doğum gününüz kutlu olsun!', 'Bugün ' + (b.y - y) + ' yaşındasınız. Kuşadası’ndan sağlıklı, mutlu yıllar dileriz.'];
    }
    var sonraki = Date.UTC(b.y, a, g);
    if (sonraki < simdi) sonraki = Date.UTC(b.y + 1, a, g);
    var kalan = Math.round((sonraki - simdi) / GUN);
    // 29 Şubat, artık olmayan yılda 1 Mart'a düşer; o gün de kutlanır
    if (kalan === 0) return ['Doğum gününüz kutlu olsun!', 'Kuşadası’ndan sağlıklı, mutlu yıllar dileriz.'];
    return ['İyi ki doğdunuz!', (kalan === 1 ? 'Doğum gününüz yarın.' : 'Doğum gününüze ' + kalan + ' gün var.') + ' Şimdiden kutlar, Kuşadası’ndan sağlıklı, mutlu yıllar dileriz.'];
  }

  function kart(veri, y, a, g) {
    var sira = yilSirasi(a, g), t = tebrik(y, a, g), s = olaySec(veri.olaylar, sira, y);
    var f = veri.fotograflar.length ? veri.fotograflar[sira % veri.fotograflar.length] : null;
    var h = '';
    if (f) {
      h += '<figure><a href="' + esc(f.baglanti || 'arsiv.html#gorsel') + '"><img src="' + esc(f.img) + '" alt="' + esc(f.baslik || 'Kuşadası') + '"></a>' +
        '<figcaption><strong><span>' + esc(f.baslik || 'Kuşadası') + '</span>' + (f.tarih ? ', ' + esc(f.tarih) : '') + '</strong>' +
        (f.kaynak ? '<span>' + esc(f.kaynak) + '</span>' : '') + '<span>Gününüz için arşivimizden seçildi; o gün çekilmiş değildir.</span></figcaption></figure>';
    }
    h += '<div class="dg-yazi"><h2>' + t[0] + '</h2><p>' + t[1] + '</p>';
    if (s) {
      // İngilizcede dil.js olayı ceviri-en/adlar.json'dan birebir metinle bulur; sona nokta eklenmez
      var metin = window.kuyetaDil === 'en' ? s.olay.m : s.olay.m.replace(/\s*\.?\s*$/, '.');
      h += '<div class="dg-olay"><h3>' + (s.uzaklik === 0 ? 'Kuşadası tarihinde sizin gününüz' : 'Kuşadası tarihinde gününüze yakın bir olay') + '</h3>' +
        '<ul class="olaylar"><li><b>' + esc(s.olay.t) + '</b><span>' + esc(metin) + '</span></li></ul><p class="fark">' + farkYazi(s.olay.yil, y) + '</p></div>';
    }
    return h + '<a href="takvim.html">Kuşadası takvimindeki bütün önemli günler →</a></div>';
  }

  function kur(kutu) {
    kutu.innerHTML = '<form class="dg-form" novalidate>' +
      '<label>Gün<input class="gun" name="g" inputmode="numeric" maxlength="2" autocomplete="bday-day"></label>' +
      '<label class="ay">Ay<select name="a" autocomplete="bday-month"><option value="">Seçin</option>' +
      AYLAR.map(function (x, i) { return '<option value="' + (i + 1) + '">' + x + '</option>'; }).join('') + '</select></label>' +
      '<label>Yıl<input class="yil" name="y" inputmode="numeric" maxlength="4" autocomplete="bday-year"></label>' +
      '<button type="submit">Günümü göster</button></form>' +
      '<p class="dg-hata" role="alert" hidden></p>' +
      '<p class="dg-gizlilik">Yazdığınız tarih kaydedilmez ve hiçbir yere gönderilmez.</p>' +
      '<article class="dg-kart" tabindex="-1" aria-label="Doğum günü tebriği" hidden></article>';
    var form = kutu.querySelector('form'), hata = kutu.querySelector('.dg-hata'), sonuc = kutu.querySelector('.dg-kart'), veri = null;

    function yukle() {
      if (!veri) {
        veri = Promise.all([json('onemli-gunler.json'), json('dogum-gunu.json'), json('gorsel-arsivi.json')]).then(function (j) {
          return { olaylar: olaylar(j[0].gunler, j[1].uygun), fotograflar: j[2].bolumler.fotograflar.concat(j[2].bolumler.panoramalar) };
        });
        veri.catch(function () { veri = null; });
      }
      return veri;
    }
    function hataYaz(m) { hata.textContent = m; hata.hidden = !m; if (m) sonuc.hidden = true; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var al = function (ad) { var v = form.elements[ad].value.trim(); return /^\d+$/.test(v) ? +v : NaN; };
      var g = al('g'), a = al('a') - 1, y = al('y'), b = bugun(), d = new Date(Date.UTC(y, a, g));
      if (!g || !(a >= 0) || !y) return hataYaz('Gün, ay ve yılı yazın.');
      if (y < 1900) return hataYaz('Yılı dört haneli yazın, örneğin 1975.');
      if (d.getUTCMonth() !== a || d.getUTCDate() !== g) return hataYaz('Böyle bir tarih yok, günü ve ayı kontrol edin.');
      if (d.getTime() > Date.UTC(b.y, b.a, b.g)) return hataYaz('Bu tarih henüz gelmedi, yılı kontrol edin.');
      hataYaz('');
      yukle().then(function (v) {
        sonuc.innerHTML = kart(v, y, a, g);
        sonuc.hidden = false;
        sonuc.focus({ preventScroll: true });
        sonuc.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
      }).catch(function () { hataYaz('Kayıtlar yüklenemedi, biraz sonra yeniden deneyin.'); });
    });
  }

  function hazir() { var k = document.getElementById('dogum-gunu'); if (k) kur(k); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir); else hazir();
})();
