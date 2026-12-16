"""gunun-resmi/ klasöründeki tarih adlı fotoğraflardan fotograflar.json yazar.

Dosya adları: AA-GG.jpg (her yıl) ya da YYYY-AA-GG.jpg (yalnız o gün).
Aynı adlı .txt dosyası varsa içindeki satır fotoğrafın açıklaması olur.
"""
import json
import os
import re
import sys

KLASOR = "gunun-resmi"
HEDEF = sys.argv[1] if len(sys.argv) > 1 else "fotograflar.json"
ADLAR = re.compile(r"^((?:\d{4}-)?\d{2}-\d{2})\.(jpe?g|png|webp)$", re.I)

fotolar = {}
for ad in sorted(os.listdir(KLASOR)) if os.path.isdir(KLASOR) else []:
    m = ADLAR.match(ad)
    if not m:
        continue
    kayit = {"img": f"{KLASOR}/{ad}"}
    txt = os.path.join(KLASOR, m.group(1) + ".txt")
    if os.path.exists(txt):
        kayit["aciklama"] = open(txt, encoding="utf-8").read().strip()
    fotolar[m.group(1)] = kayit

veri = {
    "not": "Bu dosya gunun-resmi/ klasöründen otomatik üretilir (scripts/gunun_resmi.py). Elle düzenlemeyin; fotoğrafı klasöre tarih adıyla koyun.",
    "fotograflar": fotolar,
}
with open(HEDEF, "w", encoding="utf-8") as f:
    json.dump(veri, f, ensure_ascii=False, indent=1)
print(len(fotolar), "fotoğraf")
