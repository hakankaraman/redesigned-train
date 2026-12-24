#!/usr/bin/env python3
"""Dergi metinlerindeki kelime ve cümleleri sayar.

Kelime: içinde harf ya da rakam olan, boşlukla ayrılmış her parça ("[okunamadı]"
işaretleri sayılmaz). Cümle: . ! ? … ile biten, en az iki kelimelik parça;
başlıklar, tablolar ve noktalamasız listeler cümle sayılmaz. Kısaltmalar (Dr.),
ad baş harfleri (M.) ve sıra sayıları (19. Yüzyıl) cümle bitirmez; bu yüzden
cümle sayısı yaklaşıktır. "Görsel:" satırları siteye eklenmiş açıklamalardır,
derginin kendi metni olmadığı için ikisine de katılmaz.
"""
import json, os, re, sys

KISALTMA = set('''dr prof doç yrd öğr gör uzm av op alb yzb bnb ütğm tğm org korg tümg tuğg
sn st hz mr mrs no nu tel fax faks cad sk sok mah bul blv apt kat ltd şti vb vs vd bkz s ss
yy cm km mm kg gr m ö mö ms ykl yak örn haz çev ed der yay müd bşk gen mim müh ecz dt vet
ing fr alm yun lat ar far osm tc'''.split())
SON = re.compile(r'''[.!?…]+["'”’»)\]]*$''')


def kelimeler(satir):
    satir = re.sub(r'\[okunamadı[^\]]*\]', ' ', satir)
    return [k for k in satir.split() if re.search(r'\w', k)]


def cumle_say(satir):
    if satir.startswith(('#', 'Tablo:')):
        return 0
    kel = kelimeler(satir)
    n = uzunluk = 0
    for i, k in enumerate(kel):
        uzunluk += 1
        if not SON.search(k):
            continue
        sonuncu = i + 1 == len(kel)
        if not sonuncu:
            # Sonraki kelime küçük harfle başlıyorsa cümle sürüyordur
            if re.sub(r'^\W+', '', kel[i + 1])[0].islower():
                continue
            if re.search(r'''\.["'”’»)\]]*$''', k) and not k.endswith(('..', '…')):
                govde = re.sub(r'\W+$', '', k).split('.')[-1].lstrip('("“‘\'').replace('İ', 'i').lower()
                if govde in KISALTMA or len(govde) == 1 or re.fullmatch(r'\d{1,2}|[ivxlc]+', govde):
                    continue
        if uzunluk >= 2:
            n += 1
        uzunluk = 0
    return n


def say(sayilar):
    kelime = cumle = 0
    for s in sayilar:
        for p in s['sayfalar']:
            for satir in p['metin']:
                if satir.startswith('Görsel:'):
                    continue
                kelime += len(kelimeler(re.sub(r'^(#+|Tablo:)\s*', '', satir)))
                cumle += cumle_say(satir)
    return kelime, cumle


if __name__ == '__main__':
    kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    veri = json.load(open(os.path.join(kok, 'ilk-sayilar.json'), encoding='utf-8'))
    print('%d kelime, %d cümle' % say(veri['sayilar']))
