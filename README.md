# Kuyeta org test sayfası

Kuyeta web sitesinin test sürümü (düz HTML). GitHub Pages ile yayınlanır.

- index.html: ana sayfa
- guncel.html: haberler (haberler/ klasörü, bkz. haberler/BENIOKU.md)
- arsiv.html: tek arşiv sayfası, üç bölüm (arsiv.js): dergi (#dergi), video (#video), görsel (#gorsel). Dergide kapaklardan seçilen sayı aynı sayfadaki görüntüleyicide açılır (goruntule.js; eski goruntule.html yönlendirir)
- gorsel-arsiv.html / videolar.html: arşiv sayfasındaki bölümlere yönlendirir. Görseller: gorsel-arsivi/ klasörü (bkz. gorsel-arsivi/BENIOKU.md)
- scripts/icerik_listele.py: iki klasörden haberler.json ve gorsel-arsivi.json üretir (yayında otomatik çalışır)
- onemli-gunler.html: Kuşadası tarihinde önemli günler (solda günün resmi, olayı ve ayın resmi; sağda takvim; altta yılın bütün olayları ay ay, düz metin). Liste onemli-gunler.json'dan scripts/onemli_gunler_sayfa.py ile yazılır (yayında otomatik çalışır). Aynı takvim guncel.html'de "Önemli günler" bölümü olarak da durur (guncel.html#onemli-gunler). takvim.html buraya yönlendirir
- gunler/: kaydı olan her günün kendi sayfası (gunler/7-eylul.html), aynı betik yazar; elle düzenlemeyin. gunler/tarihler.json içeriğin son değiştiği tarihleri tutar, olay ekleyince betiği çalıştırıp bu dosyayı da depoya ekleyin
- sitemap.xml / robots.txt: Google için site haritası, kuyeta.org adresleriyle (ana sayfalar, her sayı, İngilizcesi olan sayıların İngilizce adresi). scripts/site_haritasi.py yazar (yayında otomatik çalışır). Sayfalardaki noindex satırı test adresinde kalır; site kuyeta.org'da yayınlanınca aynı betik (--dizine-ac) siler
- dinle.js: sesli okuma (tarayıcının Türkçe sesi); sayi.html ve arşiv görüntüleyicisindeki "Dinle" düğmeleri
- sesli.html / ses.js: hazır MP3'ü olan yazılar. Dosyalar ses/ klasöründe, listesi ses/liste.json; scripts/seslendir.py üretir (Piper, tr_TR-dfki-medium, CC BY-NC-SA 4.0). MP3'ler başka yere taşınırsa liste.json'daki "taban" adresi değiştirilir
- site.css / site.js: ortak stil, telefon menüsü
- ilk-sayilar.html / sayi.html / ilk-sayilar.js: ilk 13 sayının (2003 Sayı 1-2, 2008 Sayı 3-13) sayfa fotoğrafları ve OCR ile çıkarılmış tam metni
- ilk-sayilar.json + ilk-sayilar/: bu sayıların verisi ve sayfa görselleri (kaynak: kuyeta.org'daki Google Drive PDF'leri)
- ceviri-en/: sayıların İngilizce çevirisi (scripts/ceviri_kur.py üretir ve Türkçesiyle karşılaştırır); sayi.html?m=<mag>&dil=en ile okunur
- sayi-metin/: ilk-sayilar.json'un sayı sayı bölünmüşü (<mag>.json) ve künye dizini (dizin.json). sayi.html yalnız bunları yükler, böylece her sayfa küçük kalır ve Google metni okuyabilir (Google bir dosyanın ilk 15 MB'ını okur). scripts/sayilari_bol.py yazar; yayinla.py sonunda ve yayında çalışır. Tam metin arama ilk-sayilar.json'u kullanmaya devam eder
