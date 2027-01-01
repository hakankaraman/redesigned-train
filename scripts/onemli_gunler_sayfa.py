#!/usr/bin/env python3
"""onemli-gunler.json'daki bütün olayları onemli-gunler.html sayfasına düz metin olarak yazar.

Takvim betikle çizildiği için arama motorları olayları her zaman okuyamaz; bu liste
sayfanın kendi HTML'inde durur, "Kuşadası önemli günler" aramasında bulunur.
Liste <!-- onemli-gunler:liste --> ile <!-- /onemli-gunler:liste --> arasına yazılır.
Yayında her seferinde çalışır; onemli-gunler.json değişince sayfa da güncellenir.

Kaydı olan her gün için ayrıca gunler/<gün>-<ay>.html yazar (ör. gunler/7-eylul.html):
o günün olayları ve bir fotoğraf. Fotoğraf gunun-fotografi/ klasöründe o güne konmuşsa odur,
yoksa görsel arşivden sıradakidir (kendi alt yazısıyla, "Arşivden" diye). Üst menü
onemli-gunler.html'den alınır. gunler/tarihler.json her günün son değiştiği tarihi tutar;
sayfadaki ve site haritasındaki tarih yalnız içerik değişince yenilenir (dosyayı depoya ekleyin).
"""
import datetime
import hashlib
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


def ad(k):
    return f"{int(k[3:])} {AYLAR[int(k[:2]) - 1]}"


def sayfa_yolu(k):
    return f"gunler/{int(k[3:])}-{KIMLIK[int(k[:2]) - 1]}.html"


def tarih_yaz(s):
    y, a, g = s.split("-")
    return f"{int(g)} {AYLAR[int(a) - 1]} {y}"


def tarihler(gunler):
    """Her günün içeriğinin son değiştiği tarih: {"09-07": {"ozet": …, "tarih": "2027-01-01"}}"""
    p = os.path.join(KOK, "gunler", "tarihler.json")
    try:
        with open(p, encoding="utf-8") as f:
            eski = json.load(f)
    except (OSError, ValueError):
        eski = {}
    bugun = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)).date().isoformat()
    yeni = {}
    for k in sorted(gunler):
        ozet = hashlib.sha1(json.dumps(gunler[k], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
        e = eski.get(k)
        yeni[k] = e if e and e.get("ozet") == ozet else {"ozet": ozet, "tarih": bugun}
    with open(p, "w", encoding="utf-8") as f:
        json.dump(yeni, f, ensure_ascii=False, indent=0)
        f.write("\n")
    return yeni


def fotograflar():
    with open(os.path.join(KOK, "gorsel-arsivi.json"), encoding="utf-8") as f:
        d = json.load(f)
    b = d.get("bolumler", {})
    return d.get("gunun", {}), [x for n in ("fotograflar", "gravurler", "panoramalar") for x in b.get(n, [])]


def gun_sayfalari(gunler, sablon, tarih):
    """gunler/ altındaki sayfaları yazar; artık kaydı olmayan günün sayfasını siler."""
    klasor = os.path.join(KOK, "gunler")
    ust = sablon[:sablon.index("</header>") + len("</header>")]
    ust = re.sub(r'((?:href|src)=")(?!https?:|#|/|mailto:)', r"\1../", ust)
    gunun, arsiv = fotograflar()
    sira = sorted(gunler)
    yazilan = set()
    e = html.escape
    for i, k in enumerate(sira):
        olaylar = sorted(gunler[k], key=yil)
        g = ad(k)
        metin = " ".join(f'{o.get("t", "")}: {o.get("m", "").strip()}' for o in olaylar)
        ozet = f"{g}, Kuşadası tarihinde bu gün. {metin}"
        if len(ozet) > 155:
            ozet = ozet[:155].rsplit(" ", 1)[0] + "…"
        bas = re.sub(r"<title>.*?</title>", lambda m: f"<title>{g} Kuşadası: tarihte bu gün · KUYETA</title>", ust, count=1)
        bas = re.sub(r'<meta name="description" content="[^"]*">', lambda m: f'<meta name="description" content="{e(ozet)}">', bas, count=1)
        foto = gunun.get(k)
        etiket = "Günün fotoğrafı"
        if not foto and arsiv:
            foto, etiket = arsiv[i % len(arsiv)], "Arşivden"
        resim = ""
        if foto:
            yazi = ", ".join(x for x in (foto.get("baslik"), foto.get("tarih")) if x)
            kaynak = f'<br><small>{e(foto["kaynak"])}</small>' if foto.get("kaynak") else ""
            resim = (f'<figure style="margin: 0"><p style="margin: 0 0 6px; color: var(--soluk)">{etiket}</p>'
                     f'<img src="../{e(foto["img"])}" alt="{e(yazi)}" style="display: block; width: 100%; height: auto; border-radius: 6px">'
                     f'<figcaption style="margin-top: 6px; font-size: 14px; color: var(--soluk)"><span>{e(yazi)}</span>{kaynak}</figcaption></figure>')
        maddeler = "\n".join(f'<li><b>{e(o.get("t", ""))}</b> {e(o.get("m", "").strip())}</li>' for o in olaylar)
        once, sonra = sira[i - 1], sira[(i + 1) % len(sira)]
        t = f"""{bas}

<main style="max-width: 820px; margin: 0 auto; padding: 40px 32px 64px; display: flex; flex-direction: column; gap: 24px">
<p style="margin: 0"><a href="../onemli-gunler.html">← Kuşadası Önemli Günler</a></p>
<h1 style="margin: 0; font-size: 40px; line-height: 1.1">{g} Kuşadası</h1>
<section class="gun-olay"><div class="olaylar"><h2 style="margin: 0 0 10px; font-size: 20px">Kuşadası tarihinde bu gün</h2>
<ul>
{maddeler}
</ul></div></section>
{resim}
<nav aria-label="Öbür günler" style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; font-weight: 500"><a href="../{sayfa_yolu(once)}">← <span>{ad(once)}</span></a><a href="../{sayfa_yolu(sonra)}"><span>{ad(sonra)}</span> →</a></nav>
<p style="margin: 0; font-size: 14px; color: var(--soluk)"><span>Son güncelleme:</span> <time datetime="{tarih[k]["tarih"]}">{tarih_yaz(tarih[k]["tarih"])}</time></p>
</main>
</div>
</body>
</html>
"""
        yazilan.add(os.path.basename(sayfa_yolu(k)))
        with open(os.path.join(KOK, sayfa_yolu(k)), "w", encoding="utf-8") as f:
            f.write(t)
    for d in os.listdir(klasor):
        if d.endswith(".html") and d not in yazilan:
            os.remove(os.path.join(klasor, d))
    return len(yazilan)


def liste(gunler, tarih):
    parca = ['<nav aria-label="Aylar" style="display: flex; flex-wrap: wrap; gap: 6px 16px; font-weight: 500">' +
             "".join(f'<a href="#{KIMLIK[i]}">{AYLAR[i]}</a>' for i in range(12)) + "</nav>"]
    son = max((x["tarih"] for x in tarih.values()), default="")
    if son:
        parca.append(f'<p style="margin: 0; font-size: 14px; color: var(--soluk)"><span>Son güncelleme:</span> <time datetime="{son}">{tarih_yaz(son)}</time></p>')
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
                parca.append(f'<li><a href="{sayfa_yolu(k)}"><strong>{html.escape(o.get("t", ""))}</strong></a> · {html.escape(o.get("m", "").strip())}</li>')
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
    os.makedirs(os.path.join(KOK, "gunler"), exist_ok=True)
    tarih = tarihler(gunler)
    t = ARALIK.sub(lambda m: m.group(1) + "\n" + liste(gunler, tarih) + "\n" + m.group(2), t, count=1)
    with open(p, "w", encoding="utf-8") as f:
        f.write(t)
    print("onemli-gunler.html:", sum(len(v) for v in gunler.values()), "olay yazıldı")
    print("gunler/:", gun_sayfalari(gunler, t, tarih), "gün sayfası yazıldı")
