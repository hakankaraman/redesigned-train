#!/usr/bin/env python3
"""onemli-gunler.json'daki bütün olayları onemli-gunler.html sayfasına düz metin olarak yazar.

Takvim betikle çizildiği için arama motorları olayları her zaman okuyamaz; bu liste
sayfanın kendi HTML'inde durur, "Kuşadası önemli günler" aramasında bulunur.
Liste <!-- onemli-gunler:liste --> ile <!-- /onemli-gunler:liste --> arasına yazılır.
Yayında her seferinde çalışır; onemli-gunler.json değişince sayfa da güncellenir.
"""
import html
import json
import os
import re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
KIMLIK = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"]
ARALIK = re.compile(r"(<!-- onemli-gunler:liste -->).*?(<!-- /onemli-gunler:liste -->)", re.S)


def yil(olay):
    m = re.search(r"(\d{3,4})\s*$", olay.get("t", ""))
    return int(m.group(1)) if m else 9999


def liste(gunler):
    parca = ['<nav aria-label="Aylar" style="display: flex; flex-wrap: wrap; gap: 6px 16px; font-weight: 500">' +
             "".join(f'<a href="#{KIMLIK[i]}">{AYLAR[i]}</a>' for i in range(12)) + "</nav>"]
    for i in range(12):
        gun_l = sorted(k for k in gunler if k.startswith(f"{i + 1:02d}-"))
        parca.append(f'<section id="{KIMLIK[i]}" aria-labelledby="{KIMLIK[i]}-b" style="scroll-margin-top: 16px">')
        parca.append(f'<h3 id="{KIMLIK[i]}-b" style="margin: 16px 0 8px; font-size: 22px">{AYLAR[i]}</h3>')
        if not gun_l:
            parca.append('<p style="margin: 0; color: var(--soluk)">Bu ay için henüz kayıt yok.</p></section>')
            continue
        parca.append('<ul style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px">')
        for k in gun_l:
            for o in sorted(gunler[k], key=yil):
                parca.append(f'<li><strong>{html.escape(o.get("t", ""))}</strong> · {html.escape(o.get("m", "").strip())}</li>')
        parca.append("</ul></section>")
    return "\n".join(parca)


if __name__ == "__main__":
    with open(os.path.join(KOK, "onemli-gunler.json"), encoding="utf-8") as f:
        gunler = json.load(f).get("gunler", {})
    p = os.path.join(KOK, "onemli-gunler.html")
    with open(p, encoding="utf-8") as f:
        t = f.read()
    if not ARALIK.search(t):
        raise SystemExit("onemli-gunler.html içinde liste işaretleri yok")
    t = ARALIK.sub(lambda m: m.group(1) + "\n" + liste(gunler) + "\n" + m.group(2), t, count=1)
    with open(p, "w", encoding="utf-8") as f:
        f.write(t)
    print("onemli-gunler.html:", sum(len(v) for v in gunler.values()), "olay yazıldı")
