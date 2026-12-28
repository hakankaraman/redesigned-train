#!/usr/bin/env python3
"""Çeviri metnini siteye uygun JSON'a çevirir ve Türkçesiyle karşılaştırır.

Kullanım: python3 scripts/ceviri_kur.py <mag>.txt [...]
Girdi: "@M" altında makale başlıkları (Türkçedeki sırayla, satır başına bir),
sonra her sayfa için "@@ <sayfa>" ve satır başına bir paragraf.
Çıktı: ceviri-en/<mag>.json. Paragraf sayısı, başlık işareti (# ), [okunamadı]
yerleri ve sayılar Türkçe metinle tutmazsa bildirir; yapı tutmuyorsa yazmaz.
ceviri-en/liste.json çevirisi olan sayıların listesidir.
"""
import glob, json, os, re, sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, 'ceviri-en')
os.makedirs(CIKTI, exist_ok=True)
tr = {s['mag']: s for s in json.load(open(os.path.join(KOK, 'ilk-sayilar.json'), encoding='utf-8'))['sayilar']}
kalan = 0

for dosya in sys.argv[1:]:
    mag = int(re.search(r'(\d+)\.txt$', dosya).group(1))
    s = tr[mag]
    basliklar, sayfalar, hedef = [], {}, None
    for satir in open(dosya, encoding='utf-8'):
        satir = satir.strip()
        if satir == '@M':
            hedef = basliklar
        elif satir.startswith('@@ '):
            hedef = sayfalar.setdefault(int(satir[3:]), [])
        elif satir:
            hedef.append(satir)
    hata = []
    if len(basliklar) != len(s['makaleler']):
        hata.append(f"makale {len(basliklar)}/{len(s['makaleler'])}")
    for p in s['sayfalar']:
        e = sayfalar.get(p['n'])
        if e is None or len(e) != len(p['metin']):
            hata.append(f"s.{p['n']}: paragraf {None if e is None else len(e)}/{len(p['metin'])}")
            continue
        for i, (a, b) in enumerate(zip(p['metin'], e), 1):
            if a.startswith('# ') != b.startswith('# '):
                hata.append(f"s.{p['n']} §{i}: başlık işareti")
            if a.count('[okunamadı]') != b.count('[illegible]'):
                hata.append(f"s.{p['n']} §{i}: okunamadı {a.count('[okunamadı]')}/{b.count('[illegible]')}")
            eksik = set(re.findall(r'\d{2,}', a)) - set(re.findall(r'\d{2,}', b))
            if eksik:
                print(f"{mag} s.{p['n']} §{i}: sayı bakılsın {sorted(eksik)}")
    if hata:
        kalan += 1
        print(f'{mag} YAZILMADI:', '; '.join(hata))
        continue
    with open(os.path.join(CIKTI, f'{mag}.json'), 'w', encoding='utf-8') as f:
        json.dump({'mag': mag, 'makaleler': basliklar, 'sayfalar': [sayfalar[p['n']] for p in s['sayfalar']]},
                  f, ensure_ascii=False, separators=(',', ':'))
    print(mag, 'tamam')

liste = sorted(int(os.path.basename(f)[:-5]) for f in glob.glob(os.path.join(CIKTI, '[0-9]*.json')))
json.dump(liste, open(os.path.join(CIKTI, 'liste.json'), 'w'))
sys.exit(1 if kalan else 0)
