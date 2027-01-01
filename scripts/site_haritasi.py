#!/usr/bin/env python3
"""Google için site haritası (sitemap.xml) ve robots.txt yazar.

Adresler sitenin asıl alan adına göre yazılır (varsayılan https://kuyeta.org).
Listede: ana sayfalar, önemli günlerin gün sayfaları (gunler/), dergi arşivindeki her sayı (sayi.html?m=<mag>) ve
İngilizce çevirisi olan sayıların İngilizce adresi (…&dil=en). Yönlendirme
sayfaları (takvim, videolar, gorsel-arsiv, goruntule) listeye girmez. Yayında her seferinde çalışır; yeni sayı eklenince harita da
kendiliğinden güncellenir.

--dizine-ac: haritadaki sayfalardan <meta name="robots" content="noindex…">
satırını siler. Test adresinde (github.io) sayfalar Google'a kapalı kalsın diye
bu yalnız site kuyeta.org'da yayınlanırken çalıştırılır (bkz. .github/workflows/static.yml).
"""
import argparse
import json
import os
import re
from xml.sax.saxutils import escape

from onemli_gunler_sayfa import sayfa_yolu

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
yol = lambda *p: os.path.join(KOK, *p)

# Google'da çıkması istenen sayfalar (sıra önem sırası)
SAYFALAR = [
    ("index.html", "", "1.0"),
    ("guncel.html", "guncel.html", "0.8"),
    ("onemli-gunler.html", "onemli-gunler.html", "0.8"),
    ("arsiv.html", "arsiv.html", "0.9"),
    ("ilk-sayilar.html", "ilk-sayilar.html", "0.6"),
    ("sesli.html", "sesli.html", "0.6"),
    ("grubumuz.html", "grubumuz.html", "0.6"),
    ("telif.html", "telif.html", "0.3"),
]
NOINDEX = re.compile(r'[ \t]*<meta name="robots" content="noindex[^"]*">\r?\n?')


def oku(dosya):
    with open(yol(dosya), encoding="utf-8") as f:
        return json.load(f)


def gun_sayfalari():
    """gunler/ altındaki gün sayfaları: [(dosya, son değişiklik tarihi), …]"""
    try:
        t = oku(os.path.join("gunler", "tarihler.json"))
    except (OSError, ValueError):
        return []
    return [(sayfa_yolu(k), t[k]["tarih"]) for k in sorted(t) if os.path.exists(yol(sayfa_yolu(k)))]


def adresler(taban):
    """(adres, öncelik, [(dil, adres), …]) listesi."""
    liste = [(taban + yer, onc, []) for _, yer, onc in SAYFALAR]
    try:
        ingilizce = set(oku(os.path.join("ceviri-en", "liste.json")))
    except (OSError, ValueError):
        ingilizce = set()
    for dosya, _ in gun_sayfalari():
        liste.append((taban + dosya, "0.6", []))
    maglar = sorted({s["mag"] for s in oku("sayilar.json")["sayilar"]})
    for m in maglar:
        tr = f"{taban}sayi.html?m={m}"
        if m in ingilizce:
            en = tr + "&dil=en"
            es = [("tr", tr), ("en", en)]
            liste.append((tr, "0.7", es))
            liste.append((en, "0.5", es))
        else:
            liste.append((tr, "0.7", []))
    return liste


def yaz(taban):
    satirlar = ['<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    liste = adresler(taban)
    gunler = gun_sayfalari()
    degisti = {taban + d: t for d, t in gunler}
    if gunler:
        degisti[taban + "onemli-gunler.html"] = max(t for _, t in gunler)
    for adres, onc, esler in liste:
        satirlar.append("  <url>")
        satirlar.append(f"    <loc>{escape(adres)}</loc>")
        for dil, a in esler:
            satirlar.append(f'    <xhtml:link rel="alternate" hreflang="{dil}" href="{escape(a)}"/>')
        if adres in degisti:
            satirlar.append(f"    <lastmod>{degisti[adres]}</lastmod>")
        satirlar.append(f"    <priority>{onc}</priority>")
        satirlar.append("  </url>")
    satirlar.append("</urlset>")
    with open(yol("sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(satirlar) + "\n")
    with open(yol("robots.txt"), "w", encoding="utf-8") as f:
        f.write("User-agent: *\nAllow: /\n\nSitemap: " + taban + "sitemap.xml\n")
    return len(liste)


def dizine_ac():
    acilan = []
    for dosya, _, _ in SAYFALAR + [("sayi.html", "", "")] + [(d, "", "") for d, _ in gun_sayfalari()]:
        p = yol(dosya)
        with open(p, encoding="utf-8") as f:
            t = f.read()
        y = NOINDEX.sub("", t, count=1)
        if y != t:
            with open(p, "w", encoding="utf-8") as f:
                f.write(y)
            acilan.append(dosya)
    return acilan


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    a.add_argument("--taban", default="https://kuyeta.org/", help="sitenin asıl adresi")
    a.add_argument("--dizine-ac", action="store_true", help="haritadaki sayfalardan noindex satırını sil")
    g = a.parse_args()
    taban = g.taban if g.taban.endswith("/") else g.taban + "/"
    print(f"sitemap.xml: {yaz(taban)} adres ({taban})")
    if g.dizine_ac:
        print("noindex silinen sayfa:", len(dizine_ac()))
