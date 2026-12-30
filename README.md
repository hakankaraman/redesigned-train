# Kuyeta org test sayfası

Kuyeta web sitesinin test sürümü (düz HTML). GitHub Pages ile yayınlanır.

- index.html: ana sayfa
- guncel.html: haberler (haberler/ klasörü, bkz. haberler/BENIOKU.md)
- arsiv.html: tek arşiv sayfası, üç bölüm (arsiv.js): dergi (#dergi), video (#video), görsel (#gorsel). Dergide kapaklardan seçilen sayı aynı sayfadaki görüntüleyicide açılır (goruntule.js; eski goruntule.html yönlendirir)
- gorsel-arsiv.html / videolar.html: arşiv sayfasındaki bölümlere yönlendirir. Görseller: gorsel-arsivi/ klasörü (bkz. gorsel-arsivi/BENIOKU.md)
- scripts/icerik_listele.py: iki klasörden haberler.json ve gorsel-arsivi.json üretir (yayında otomatik çalışır)
- takvim.html: önemli günler (solda günün resmi, olayı ve ayın resmi; sağda takvim). onemli-gunler.html buraya yönlendirir
- dinle.js: sesli okuma (tarayıcının Türkçe sesi); sayi.html ve arşiv görüntüleyicisindeki "Dinle" düğmeleri
- sesli.html / ses.js: hazır MP3'ü olan yazılar. Dosyalar ses/ klasöründe, listesi ses/liste.json; scripts/seslendir.py üretir (Piper, tr_TR-dfki-medium, CC BY-NC-SA 4.0). MP3'ler başka yere taşınırsa liste.json'daki "taban" adresi değiştirilir
- site.css / site.js: ortak stil, telefon menüsü
- ilk-sayilar.html / sayi.html / ilk-sayilar.js: ilk 13 sayının (2003 Sayı 1-2, 2008 Sayı 3-13) sayfa fotoğrafları ve OCR ile çıkarılmış tam metni
- ilk-sayilar.json + ilk-sayilar/: bu sayıların verisi ve sayfa görselleri (kaynak: kuyeta.org'daki Google Drive PDF'leri)
- ceviri-en/: sayıların İngilizce çevirisi (scripts/ceviri_kur.py üretir ve Türkçesiyle karşılaştırır); sayi.html?m=<mag>&dil=en ile okunur
