#!/usr/bin/env python3
"""Tam metni hazır sayıları siteye ekler.

metinler/<mag>.json dosyalarını ilk-sayilar.json'a (mag sırasıyla) ekler ya da
günceller; arşiv sayfasındaki "İlk N sayı" yazılarını ve tarih aralığını
sayı adedine göre yeniler. Her yayından önce çalıştırılır.
"""
import glob, json, os, re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yol = lambda *p: os.path.join(KOK, *p)

veri = json.load(open(yol('ilk-sayilar.json'), encoding='utf-8'))
sayilar = {s['mag']: s for s in veri['sayilar']}
for f in glob.glob(yol('metinler', '*.json')):
    s = json.load(open(f, encoding='utf-8'))
    sayilar[s['mag']] = s
veri['sayilar'] = [sayilar[m] for m in sorted(sayilar)]
veri['not'] = ('Metinler basılı dergi sayfalarından OCR ile çıkarılıp sayfa fotoğrafıyla '
               'satır satır düzeltilmiştir; okunamayan yerler [okunamadı] diye işaretlidir.')
with open(yol('ilk-sayilar.json'), 'w', encoding='utf-8') as f:
    json.dump(veri, f, ensure_ascii=False, separators=(',', ':'))

n = len(veri['sayilar'])
ilk, son = veri['sayilar'][0], veri['sayilar'][-1]
aralik = f"{ilk['yil']} {ilk['donem']} – {son['yil']} {son['donem']}"

def degistir(dosya, kaliplar):
    p = yol(dosya)
    t = open(p, encoding='utf-8').read()
    for k, v in kaliplar:
        t = re.sub(k, v, t)
    open(p, 'w', encoding='utf-8').write(t)

degistir('arsiv.html', [
    (r'İlk \d+ sayıda kelime', f'İlk {n} sayıda kelime'),
    (r'İlk \d+ sayı, tam metin', f'İlk {n} sayı, tam metin'),
    (r'(<h2 id="ilk-baslik">[^<]*</h2><span>)[^·<]*·', rf'\g<1>{aralik} ·'),
])
degistir('arama.js', [
    (r'ilk \d+ sayının', f'ilk {n} sayının'),
    (r'İlk \d+ sayının', f'İlk {n} sayının'),
])
mags = ','.join(str(s['mag']) for s in veri['sayilar'])
degistir('sayi-ozet.js', [
    (r'if \(m >= 3 && m <= 15\) return;.*', f'if ([{mags}].indexOf(m) >= 0) return; // tam metni olan sayılar: okuyucu (ilk-sayilar.js), scripts/yayinla.py yazar'),
    (r'if \(\[[\d,]*\]\.indexOf\(m\) >= 0\) return;.*', f'if ([{mags}].indexOf(m) >= 0) return; // tam metni olan sayılar: okuyucu (ilk-sayilar.js), scripts/yayinla.py yazar'),
])
print(f'{n} sayı yayında: {aralik}')
