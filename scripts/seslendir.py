"""Dergi yazılarını Piper'ın Türkçe sesiyle MP3 yapar, ses/liste.json'u günceller.

Kurulum (bir kez):
  python3 -m venv ~/piper && ~/piper/bin/pip install piper-tts
  cd ~/piper && bin/python -m piper.download_voices tr_TR-dfki-medium
  ffmpeg ve node kurulu olmalı.

Kullanım:
  ~/piper/bin/python scripts/seslendir.py SES.onnx 31:5 63:2     # mag:yazı sırası
  ~/piper/bin/python scripts/seslendir.py SES.onnx 31 32 33      # bu sayıların bütün yazıları
  ~/piper/bin/python scripts/seslendir.py SES.onnx --hepsi --cikti ~/kuyeta-ses

Yarıda kesilirse aynı komut kaldığı yerden sürer: metni değişmemiş ve MP3'ü duran yazı yeniden üretilmez.
--cikti verilirse MP3'ler ve liste.json oraya yazılır (site 1 GB sınırına yakın; bütün arşiv depoya konmaz).
"""
import argparse, hashlib, json, os, re, subprocess
from pathlib import Path

try:
    from piper_tts import PiperVoice
except ImportError:
    from piper import PiperVoice

KOK = Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser()
a.add_argument("ses")
a.add_argument("yazilar", nargs="*")
a.add_argument("--hepsi", action="store_true")
a.add_argument("--cikti", type=Path, default=KOK / "ses")
a.add_argument("--kbps", type=int, default=32)
a = a.parse_args()

a.cikti.mkdir(parents=True, exist_ok=True)
liste_yolu = a.cikti / "liste.json"
liste = json.loads(liste_yolu.read_text("utf-8")) if liste_yolu.exists() else {"taban": "ses/", "yazilar": {}}
hedefler = a.yazilar or ([str(s["mag"]) for s in json.loads((KOK / "ilk-sayilar.json").read_text("utf-8"))["sayilar"]] if a.hepsi else [])
model = PiperVoice.load(a.ses)
hz = model.config.sample_rate


def seslendir(satirlar, hedef, baslik, yazar):
    """MP3'ü önce geçici dosyaya yazar; yarım kalan dosya listeye girmez. Saniye döndürür."""
    gecici = hedef.with_suffix(".yarim.mp3")
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(hz), "-ac", "1", "-i", "-",
         "-af", "loudnorm=I=-18:TP=-2", "-ar", str(hz), "-b:a", f"{a.kbps}k",
         "-metadata", f"title={baslik}", "-metadata", f"artist={yazar}", "-metadata", "album=Kuşadası Yerel Tarih (KUYETA)",
         "-metadata", "comment=Yapay ses: Piper tr_TR-dfki-medium, CC BY-NC-SA 4.0", str(gecici)], stdin=subprocess.PIPE)
    n = 0
    for satir in satirlar:
        for parca in model.synthesize(satir):
            for b in (parca.audio_int16_bytes, b"\0\0" * int(hz * 0.25)):
                ff.stdin.write(b)
                n += len(b) // 2
        ff.stdin.write(b"\0\0" * int(hz * 0.45))
        n += int(hz * 0.45)
    ff.stdin.close()
    if ff.wait():
        raise SystemExit(f"ffmpeg hata verdi: {hedef.name}")
    os.replace(gecici, hedef)
    return round(n / hz)


for h in hedefler:
    mag, _, no = h.partition(":")
    yazilar = json.loads(subprocess.run(["node", str(KOK / "scripts/ses_metni.js"), mag] + ([no] if no else []),
                                        check=True, capture_output=True, text=True).stdout)
    if no and not yazilar:
        print(f"{h}: yazının sayfadaki yeri kesin bulunamadı, atlandı")
    for y in yazilar:
        kod = f"{mag}-{y['no']}"
        if len(y["paragraflar"]) < 2:
            continue
        satirlar = [re.sub(r"[.\s]*$", ".", y["baslik"], count=1), f"Yazan: {y['yazar']}."] + y["paragraflar"]
        ozet = hashlib.sha256("\n".join(satirlar).encode()).hexdigest()[:12]
        hedef, eski = a.cikti / f"{kod}.mp3", liste["yazilar"].get(kod)
        if eski and eski.get("ozet") == ozet and (hedef.exists() or eski.get("drive")):
            continue
        sure = seslendir(satirlar, hedef, y["baslik"], y["yazar"])
        liste["yazilar"][kod] = {k: y[k] for k in ("baslik", "yazar", "sayi", "donem", "yil", "sayfa")} | {
            "mag": int(mag), "sure": sure, "boyut": hedef.stat().st_size, "ozet": ozet}
        gecici = liste_yolu.with_suffix(".yeni")
        gecici.write_text(json.dumps(liste, ensure_ascii=False, indent=1) + "\n", "utf-8")
        os.replace(gecici, liste_yolu)
        print(f"{kod}  {sure // 60}:{sure % 60:02d}  {hedef.stat().st_size / 1e6:.1f} MB  {y['baslik']}", flush=True)
