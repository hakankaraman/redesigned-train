#!/usr/bin/env python3
"""Sayfa görüntülerindeki kelimelerin konumunu çıkarır (görüntüleyicide vurgu için).

Kullanım: python3 scripts/kelime_konumlari.py [mag ...]   (boşsa tam metni olan bütün sayılar)

Her sayfa fotoğrafı (ilk-sayilar/<mag>/<n>.jpg) 2 kat büyütülüp tesseract (tur, psm 1)
ile okunur; kelime kutuları düzeltilmiş metinle hizalanır, böylece OCR'ın yanlış
okuduğu kelimeler de düzeltilmiş halleriyle aranabilir. Çıktı: konumlar/<mag>.json
  {"mag": 21, "sayfalar": {"5": [["Kuşadası", x, y, g, y], ...]}}
Koordinatlar görüntü eni/boyuna göre binde birdir (0-1000).
Gerekenler: tesseract-ocr, tesseract-ocr-tur, Pillow.
"""
import difflib, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HARF = str.maketrans('çğıöşüâîû', 'cgiosuaiu')


def sade(s):
    s = s.replace('İ', 'i').replace('I', 'ı').lower().translate(HARF)
    return re.sub(r'[^\w]', '', s)


def ocr(img):
    im = Image.open(img).convert('L')
    G, Y = im.size
    with tempfile.TemporaryDirectory() as t:
        b = os.path.join(t, 'p.png')
        im.resize((G * 2, Y * 2), Image.LANCZOS).save(b)
        subprocess.run(['tesseract', b, os.path.join(t, 'o'), '-l', 'tur', '--psm', '1', 'tsv'],
                       env=dict(os.environ, OMP_THREAD_LIMIT='1'), capture_output=True, check=True)
        satirlar = open(os.path.join(t, 'o.tsv'), encoding='utf-8').read().splitlines()[1:]
    kel = []
    for s in satirlar:
        r = s.split('\t')
        if len(r) != 12 or not r[11].strip() or float(r[10]) < 0:
            continue
        x, y, g, h = (int(v) / 2 for v in r[6:10])
        if g < 2 or h < 2:
            continue
        kel.append([r[11].strip(), round(x * 1000 / G), round(y * 1000 / Y),
                    max(1, round(g * 1000 / G)), max(1, round(h * 1000 / Y))])
    return kel


def hizala(kutular, metin):
    """OCR kutularına düzeltilmiş metnin kelimelerini yerleştirir."""
    duz = [t for p in metin for t in re.sub(r'^# ', '', p).split() if sade(t)]
    a = [sade(k[0]) for k in kutular]
    b = [sade(t) for t in duz]
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
            for i, j in zip(range(i1, i2), range(j1, j2)):
                out.append([re.sub(r'^[^\w]+|[^\w]+$', '', duz[j])] + kutular[i][1:])
        elif op in ('replace', 'delete'):
            # eşleşmeyen OCR kelimeleri de kalsın (düzeltilmemiş sayfalar, başlıklar)
            for i in range(i1, i2):
                if len(a[i]) > 2:
                    out.append([re.sub(r'^[^\w]+|[^\w]+$', '', kutular[i][0])] + kutular[i][1:])
    return [k for k in out if k[0]]


def sayi(s):
    def sayfa(p):
        yol = os.path.join(KOK, p['img'])
        return str(p['n']), hizala(ocr(yol), p['metin']) if os.path.exists(yol) else []
    with ThreadPoolExecutor(os.cpu_count() or 2) as ex:
        sayfalar = dict(ex.map(sayfa, s['sayfalar']))
    os.makedirs(os.path.join(KOK, 'konumlar'), exist_ok=True)
    with open(os.path.join(KOK, 'konumlar', f"{s['mag']}.json"), 'w', encoding='utf-8') as f:
        json.dump({'mag': s['mag'], 'sayfalar': sayfalar}, f, ensure_ascii=False, separators=(',', ':'))
    return sum(len(v) for v in sayfalar.values())


if __name__ == '__main__':
    veri = json.load(open(os.path.join(KOK, 'ilk-sayilar.json'), encoding='utf-8'))['sayilar']
    for f in os.listdir(os.path.join(KOK, 'metinler')):
        if f.endswith('.json'):
            m = json.load(open(os.path.join(KOK, 'metinler', f), encoding='utf-8'))
            veri = [x for x in veri if x['mag'] != m['mag']] + [m]
    iste = {int(a) for a in sys.argv[1:]}
    for s in sorted(veri, key=lambda x: x['mag']):
        if not iste or s['mag'] in iste:
            print(s['mag'], sayi(s), 'kelime', flush=True)
