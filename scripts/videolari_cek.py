"""KUYETA YouTube kanalının RSS akışından yeni videoları videolar.json'a ekler.

GitHub Actions içinde, site yayınlanmadan önce çalışır. Ağ hatasında mevcut
liste olduğu gibi kalır (yayın durmaz). RSS son 15 videoyu verir.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

DOSYA = sys.argv[1] if len(sys.argv) > 1 else "videolar.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

veri = json.load(open(DOSYA, encoding="utf-8"))
url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + veri["kanal_id"]
try:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; kuyeta-site/1.0)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        kok = ET.fromstring(r.read())
except Exception as e:  # ağ hatası: listeyi değiştirme
    print("RSS alınamadı, mevcut liste kullanılıyor:", e)
    sys.exit(0)

mevcut = {v["id"]: v for v in veri["videolar"]}
yeni = []
for e in kok.findall("a:entry", NS):
    vid = e.findtext("yt:videoId", namespaces=NS)
    baslik = re.sub(r"\s+", " ", e.findtext("a:title", "", NS)).strip()
    tarih = (e.findtext("a:published", "", NS) or "")[:10]
    if vid in mevcut:
        mevcut[vid]["baslik"] = baslik or mevcut[vid]["baslik"]
        if tarih:
            mevcut[vid]["tarih"] = tarih
    else:
        yeni.append({"id": vid, "baslik": baslik, "tarih": tarih})
veri["videolar"] = yeni + veri["videolar"]
json.dump(veri, open(DOSYA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(yeni), "yeni video,", len(veri["videolar"]), "toplam")
