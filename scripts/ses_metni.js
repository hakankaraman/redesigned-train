// Seslendirilecek yazıların okunacak metnini çıkarır (scripts/seslendir.py çağırır).
// Kullanım: node scripts/ses_metni.js MAG [yazı sırası]  →  JSON: [{no, baslik, yazar, sayi, donem, yil, sayfa, paragraflar}]
// Yazının yerini ve söyleyiş temizliğini sitedeki "Dinle" ile aynı koddan (dinle.js) alır. Yeri kesin bulunamayan yazılar atlanır.
const fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '..');
global.window = global;
global.document = { addEventListener() {} };
global.addEventListener = () => {};
(0, eval)(fs.readFileSync(path.join(KOK, 'dinle.js'), 'utf8'));
const { yaziYeri, sayfaParcalari } = window.kuyetaDinle.ic;

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
function yaziyla(n) {
  if (n === 0) return 'sıfır';
  const b = Math.floor(n / 1000), y = Math.floor(n / 100) % 10;
  return [b ? (b > 1 ? yaziyla(b) + ' ' : '') + 'bin' : '', y ? (y > 1 ? BIR[y] + ' ' : '') + 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
}
const duz = s => s.toLocaleLowerCase('tr').replace(/â/g, 'a').replace(/[^\p{L}]/gu, '');
const BASLIK_DISI = /^(Fotoğraf altı|Fotoğraf içindeki yazı|Fotoğraf|Dipnot(lar)?|Kaynak(lar|ça)?|Not(lar)?)\s*:|^# (Dipnot(lar)?|Kaynak(lar|ça)?)\s*:?$/i;

function ekle(n, ek) { // 1900'lu → bin dokuz yüzlü (ekin ünlüsü okunan sayıya uysun)
  const y = yaziyla(n), son = (y.match(/[aeıioöuü](?=[^aeıioöuü]*$)/) || ['e'])[0];
  return y + ek.replace(/^l[ıiuü]/, 'l' + { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[son]);
}

function hazirla(t) {
  return t.replace(/^#+ /, '# ').replace(/''/g, ' ').replace(/[‘’'](?=\s|$)|(^|\s)[‘’']/g, '$1')
    .replace(/(\d)[–—](?=\d)/g, '$1-').replace(/^\s*[–—]\s*/, '')
    .replace(/(sabah|akşam|saat) (\d{2})\.(\d{2})(?!\d|\.\d)/gi, (_, o, s, d) => o + ' ' + yaziyla(+s) + (+d ? ' ' + yaziyla(+d) : ''))
    .replace(/[¹²³⁴-⁹⁰]/g, '')
    .replace(/(\p{Ll}{2})([.!?…])(?=[\p{Lu}\d])/gu, '$1$2 ')       // "duruyordu.15" → "duruyordu. 15"
    .replace(/,(?=\p{L})/gu, ', ')
    .replace(/\s*\(([^()]{1,120})\)/g, (_, i) => /\p{L}/u.test(i) ? ', ' + i.trim() + ',' : ' ')
    .replace(/(^|[^\d.,])(\d{4})['’]? (?=[dt][ea](n|ki)?(?!\p{L}))/gu, "$1$2'") // "1927 de" → "1927'de"
    .replace(/(^|[^\d.,])(\d{1,4})['’](\p{Ll}+)/gu, (_, o, s, ek) => o + ekle(+s, ek)); // "1950'de" → "bin dokuz yüz ellide"
}

function yazi(S, no) {
  const m = S.makaleler[no], y = yaziYeri(S, no);
  const ilk = S.sayfalar[y.sayfa].metin[y.oge] || '';
  if (!y.son || !ilk.startsWith('# ')) return null;
  const par = [];
  for (let s = y.sayfa; s <= y.son.sayfa; s++) {
    S.sayfalar[s].metin.forEach((t, j) => {
      if ((s === y.sayfa && j <= y.oge) || (s === y.son.sayfa && j >= y.son.oge)) return;
      if (BASLIK_DISI.test(t)) return;
      const ad = duz(m.yazar.split(/\s+/)[0]), soyad = duz(m.yazar.split(/\s+/).pop());
      if (!par.length && t.length < 130 && !/[.!?…]\s*$/.test(t) && duz(t).includes(ad) && duz(t).includes(soyad)) return; // yazar satırı
      if (/^#*\s*\p{Lu}+$/u.test(t)) return; // "ANMA" gibi bölüm etiketleri
      const p = sayfaParcalari([hazirla(t)]).map(x => x.metin).join(' ').trim();
      if (p) par.push(p);
    });
  }
  while (par.length > 1 && par[par.length - 1].length < 45 && !/[.!?…]$/.test(par[par.length - 1])) par.pop(); // sıradaki yazının üst başlığı
  return { no, baslik: m.baslik, yazar: m.yazar, sayi: S.sayi, donem: S.donem, yil: S.yil, sayfa: S.sayfalar[y.sayfa].n, paragraflar: par };
}

const [mag, tek] = process.argv.slice(2);
const S = JSON.parse(fs.readFileSync(path.join(KOK, 'ilk-sayilar.json'), 'utf8')).sayilar.find(s => String(s.mag) === mag);
if (!S) { console.error('Sayı bulunamadı: ' + mag); process.exit(1); }
const nolar = tek === undefined ? S.makaleler.map((_, i) => i) : [+tek];
console.log(JSON.stringify(nolar.map(i => yazi(S, i)).filter(Boolean)));
