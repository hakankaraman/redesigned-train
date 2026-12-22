#!/usr/bin/env python3
"""Klasörlere bırakılan dosyalardan sitenin görsel arşiv ve haber listelerini yazar.

gorsel-arsivi/<bölüm>/<ad>.jpg + <ad>.txt  -> gorsel-arsivi.json
gunun-fotografi/AA-GG.jpg ya da YYYY-AA-GG.jpg (+ .txt) -> gorsel-arsivi.json "gunun"
haberler/YYYY-AA-GG-<ad>.txt (+ aynı adlı .jpg) -> haberler.json

.txt biçimi: "Başlık: …", "Tarih: …", "Kaynak: …", "Not: …", "Bağlantı: …", "Gönderen: …"
(günün fotoğrafı) ve "Ay: 2027-01" (o ayın "Eski Kuşadası" fotoğrafı) satırları;
boş satırdan sonrası haber metnidir. Yazılmayan alan sitede uydurulmaz, eksik olduğu belirtilir.
"""
import json
import os
import re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOLUMLER = ["fotograflar", "gravurler", "haritalar", "panoramalar"]
RESIM = re.compile(r"\.(jpe?g|png|webp)$", re.I)
ALANLAR = {"başlık": "baslik", "tarih": "tarih", "kaynak": "kaynak", "not": "not", "bağlantı": "baglanti",
           "gönderen": "gonderen", "ay": "ay"}


def oku(yol):
    """Alan satırlarını ve boş satırdan sonraki metni döndürür."""
    kayit = {}
    if not os.path.exists(yol):
        return kayit
    with open(yol, encoding="utf-8-sig") as f:
        bas, _, metin = f.read().replace("\r\n", "\n").strip().partition("\n\n")
    for satir in bas.split("\n"):
        ad, iki, deger = satir.partition(":")
        # Türkçe büyük harfler: "BAŞLIK".lower() noktalı i üretmesin
        alan = ALANLAR.get(ad.strip().replace("I", "ı").replace("İ", "i").lower())
        if iki and alan and deger.strip():
            kayit[alan] = deger.strip()
    if metin.strip():
        kayit["metin"] = metin.strip()
    return kayit


def yaz(ad, veri):
    with open(os.path.join(KOK, ad), "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
        f.write("\n")


def gorseller():
    out = {}
    for b in BOLUMLER:
        klasor = os.path.join(KOK, "gorsel-arsivi", b)
        liste = []
        for ad in sorted(os.listdir(klasor)) if os.path.isdir(klasor) else []:
            if RESIM.search(ad):
                kok = os.path.join(klasor, RESIM.sub("", ad))
                liste.append({"img": f"gorsel-arsivi/{b}/{ad}", **oku(kok + ".txt")})
        out[b] = liste
    return out


def gunun():
    klasor = os.path.join(KOK, "gunun-fotografi")
    out = {}
    for ad in sorted(os.listdir(klasor)) if os.path.isdir(klasor) else []:
        m = re.match(r"^((?:\d{4}-)?\d{2}-\d{2})\.(?:jpe?g|png|webp)$", ad, re.I)
        if m:
            out[m.group(1)] = {"img": f"gunun-fotografi/{ad}", **oku(os.path.join(klasor, m.group(1) + ".txt"))}
    return out


def haberler():
    klasor = os.path.join(KOK, "haberler")
    adlar = sorted(os.listdir(klasor), reverse=True) if os.path.isdir(klasor) else []
    out = []
    for ad in adlar:
        m = re.match(r"^(\d{4}-\d{2}-\d{2})(.*)\.txt$", ad)
        if not m:
            continue
        kayit = {"gun": m.group(1), **oku(os.path.join(klasor, ad))}
        resim = [r for r in adlar if RESIM.search(r) and RESIM.sub("", r) == ad[:-4]]
        if resim:
            kayit["img"] = f"haberler/{resim[0]}"
        out.append(kayit)
    return out


NOT = "Bu dosya scripts/icerik_listele.py ile otomatik üretilir. Elle düzenlemeyin; dosyayı klasöre ekleyin."
g, h, f = gorseller(), haberler(), gunun()
yaz("gorsel-arsivi.json", {"not": NOT, "bolumler": g, "gunun": f})
yaz("haberler.json", {"not": NOT, "haberler": h})
print(", ".join(f"{len(v)} {k}" for k, v in g.items()), "·", len(h), "haber ·", len(f), "günün fotoğrafı")
