#!/usr/bin/env python3
"""ilk-sayilar.json'u sayı sayı küçük dosyalara böler (sayi-metin/).

sayi-metin/<mag>.json : o sayının tam kaydı (sayfa görselleri ve metin)
sayi-metin/dizin.json : bütün sayıların künyesi (mag, sayi, dönem, yıl), metinsiz

Sayı okuma sayfası (sayi.html) yalnız bunları yükler. Google bir dosyanın ilk
15 MB'ını okur; ilk-sayilar.json bundan büyük olduğu için sayı sayfalarının metni
Google'a görünmüyordu. ilk-sayilar.json yine kalır: tam metin arama (arşiv ve ilk
sayılar sayfası) ile betikler onu kullanır. yayinla.py sonunda ve yayında çalışır.
"""
import glob
import json
import os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KLASOR = os.path.join(KOK, "sayi-metin")
KUNYE = ("mag", "sayi", "donem", "yil")


def yaz(yol, veri):
    with open(yol, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False, separators=(",", ":"))


def bol():
    with open(os.path.join(KOK, "ilk-sayilar.json"), encoding="utf-8") as f:
        sayilar = json.load(f)["sayilar"]
    os.makedirs(KLASOR, exist_ok=True)
    yeni = set()
    for s in sayilar:
        ad = f"{int(s['mag'])}.json"
        yaz(os.path.join(KLASOR, ad), s)
        yeni.add(ad)
    yaz(os.path.join(KLASOR, "dizin.json"),
        {"not": "scripts/sayilari_bol.py ilk-sayilar.json'dan üretir. Elle düzenlemeyin.",
         "sayilar": [{k: s[k] for k in KUNYE if k in s} for s in sayilar]})
    for eski in glob.glob(os.path.join(KLASOR, "*.json")):
        ad = os.path.basename(eski)
        if ad != "dizin.json" and ad not in yeni:
            os.remove(eski)
    return len(sayilar)


if __name__ == "__main__":
    print(f"sayi-metin/: {bol()} sayı ayrı dosyaya yazıldı")
