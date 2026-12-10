"""kuyeta.org içindekiler listesinden tüm makaleleri çekip makaleler.json yazar.

GitHub Actions içinde, site yayınlanmadan önce çalışır.
Kaynak: https://kuyeta.org/onceki-sayilar/ (yazara göre listeleme)
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

SAYFA = "https://kuyeta.org/onceki-sayilar/"
LISTE = "https://kuyeta.org/wp-content/plugins/ck-magazine/modules/icindekiler/lib/searchlist.php/"
UA = "Mozilla/5.0 (compatible; kuyeta-arsiv-test/1.0)"


def al(url, veri=None):
    if veri is not None:
        veri = urllib.parse.urlencode(veri).encode()
    for deneme in range(4):
        try:
            req = urllib.request.Request(url, data=veri, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # ağ hatasında tekrar dene
            if deneme == 3:
                raise
            time.sleep(2 + deneme * 3)


def temiz(s):
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def yazarlar():
    s = al(SAYFA)
    m = re.search(r'<select[^>]*id=["\']?selectedYazar["\']?[^>]*>(.*?)</select>', s, re.S | re.I)
    if not m:
        raise SystemExit("Yazar listesi bulunamadı")
    adlar = []
    for a, b, c in re.findall(r'<option[^>]*?value=(?:"([^"]*)"|\'([^\']*)\'|([^\s>]*))', m.group(1), re.I):
        adlar.append(html.unescape(a or b or c).strip())
    adlar = list(dict.fromkeys(adlar))
    if len(adlar) < 10:
        print(m.group(1)[:500])
    return adlar


def ayristir(s):
    out = []
    for blok in s.split('<div class="contentBar">')[1:]:
        mag = re.search(r"magID=(\d+)", blok)
        yil = re.search(r'yearColumn[^>]*>(.*?)</div>', blok, re.S)
        yaz = re.search(r'writerColumn[^>]*>(.*?)</div>', blok, re.S)
        kon = re.search(r'subjectColumn[^>]*>(.*?)</div>', blok, re.S)
        if not (mag and kon):
            continue
        parcalar = [temiz(p) for p in re.findall(r"<a[^>]*>(.*?)</a>", yil.group(1), re.S)] if yil else []
        parcalar += [""] * 4
        rec = {
            "mag": int(mag.group(1)),
            "yil": parcalar[0].replace("-", "").strip(),
            "donem": parcalar[1],
            "sayi": re.sub(r"^Sayı\s*", "", parcalar[2]),
            "sayfa": re.sub(r"^Sayfa\s*", "", parcalar[3].strip("() ")),
            "yazar": temiz(yaz.group(1)) if yaz else "",
            "baslik": temiz(kon.group(1)),
        }
        # Sayfa bilgisi 3. sırada değil de son sırada olabilir
        for p in parcalar[2:4]:
            if p.startswith("(Sayfa") or p.startswith("Sayfa"):
                rec["sayfa"] = re.sub(r"^\(?Sayfa\s*", "", p).rstrip(")").strip()
            if rec["sayi"].startswith("(Sayfa"):
                rec["sayi"] = ""
        if rec["baslik"]:
            out.append(rec)
    return out


def main(hedef):
    adlar = yazarlar()
    print(f"{len(adlar)} yazar bulundu")

    def cek(ad):
        return ayristir(al(LISTE, {"searchList": "getWriter", "selectedYazar": ad, "selectedYear": "2026"}))

    with ThreadPoolExecutor(max_workers=4) as ex:
        sonuc = list(ex.map(cek, adlar))
    gor, makaleler = set(), []
    for liste in sonuc:
        for m in liste:
            k = (m["mag"], m["sayfa"], m["yazar"], m["baslik"])
            if k not in gor:
                gor.add(k)
                makaleler.append(m)

    def sira(m):
        n = re.search(r"\d+", m["sayi"] or "")
        return (-(int(m["yil"]) if m["yil"].isdigit() else 0), -m["mag"], -(int(n.group()) if n else 0), m["sayfa"])

    makaleler.sort(key=sira)
    print(f"{len(makaleler)} makale")
    if len(makaleler) < 500:
        raise SystemExit("Beklenenden az makale geldi, yayın durduruldu")
    with open(hedef, "w", encoding="utf-8") as f:
        json.dump({"kaynak": SAYFA, "guncelleme": time.strftime("%Y-%m-%d"), "makaleler": makaleler},
                  f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "makaleler.json")
