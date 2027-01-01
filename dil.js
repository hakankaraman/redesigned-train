// Site dili: Türkçe (asıl) ve İngilizce. Her sayfanın <head> bölümünde, öbür betiklerden önce yüklenir.
// Seçim tarayıcıda durur (localStorage kuyeta-dil); ?dil=en ya da ?dil=tr yalnız o sayfayı değiştirir.
// Sayfalar Türkçe yazılır; İngilizcede bu dosya ekrana gelen yazıları SOZ (birebir) ve KALIP (sayılı, tarihli)
// listelerinden çevirir. Listede olmayan yazı Türkçe kalır. Türkçe bir yazı değişirse buradaki karşılığı da değişmeli.
// Dergi metinleri burada çevrilmez: onlar ceviri-en/<mag>.json dosyalarından gelir.
(function () {
  var KOK = (document.currentScript && document.currentScript.src || '').replace(/dil\.js[^\/]*$/, '');
  var ANAHTAR = 'kuyeta-dil', secim = 'tr';
  try { if (localStorage.getItem(ANAHTAR) === 'en') secim = 'en'; } catch (e) {}
  var adres = new URLSearchParams(location.search).get('dil');
  var dil = adres === 'en' || adres === 'tr' ? adres : secim;
  window.kuyetaDil = dil;
  document.documentElement.lang = dil;

  // Üst şeritteki dil tuşu (zaman.js yerleştirir)
  window.kuyetaDilTusu = function () {
    var b = document.createElement('button'), yeni = dil === 'en' ? 'tr' : 'en';
    b.type = 'button'; b.className = 'dil-btn'; b.lang = yeni;
    b.innerHTML = yeni === 'en' ? '<span class="uzun">English</span><span class="kisa" aria-hidden="true">EN</span>' : '<span class="uzun">Türkçe</span><span class="kisa" aria-hidden="true">TR</span>';
    b.setAttribute('aria-label', yeni === 'en' ? 'English: view the site in English' : 'Türkçe: siteyi Türkçe göster');
    b.title = yeni === 'en' ? 'View the site in English' : 'Siteyi Türkçe göster';
    b.addEventListener('click', function () {
      var u = new URLSearchParams(location.search), saklandi = false;
      try { localStorage.setItem(ANAHTAR, yeni); saklandi = localStorage.getItem(ANAHTAR) === yeni; } catch (e) {}
      u.delete('dil'); u.delete('md');
      if (!saklandi) u.set('dil', yeni);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '') + location.hash);
      location.reload();
    });
    return b;
  };
  if (dil !== 'en') { window.kuyetaCevir = function (s) { return s; }; return; }

  var AY = { 'Ocak': 'January', 'Şubat': 'February', 'Mart': 'March', 'Nisan': 'April', 'Mayıs': 'May', 'Haziran': 'June', 'Temmuz': 'July', 'Ağustos': 'August', 'Eylül': 'September', 'Ekim': 'October', 'Kasım': 'November', 'Aralık': 'December',
    'Pazartesi': 'Monday', 'Salı': 'Tuesday', 'Çarşamba': 'Wednesday', 'Perşembe': 'Thursday', 'Cuma': 'Friday', 'Cumartesi': 'Saturday', 'Pazar': 'Sunday' };

  var SOZ = {
    // doğum günü sayfası
    'Doğum gününde Kuşadası': 'Kuşadası on your birthday', 'Doğum gününüzde Kuşadası': 'Kuşadası on your birthday',
    'Doğum tarihinizi yazın; o günlerde Kuşadası tarihinde ne olduğunu ve gününüz için arşivimizden seçtiğimiz fotoğrafı görün.': 'Enter your date of birth to see what happened in Kuşadası around that day, with a photograph chosen for you from our archive.',
    'Gün': 'Day', 'Seçin': 'Select', 'Günümü göster': 'Show my day', 'Doğum günü tebriği': 'Birthday greeting',
    'Yazdığınız tarih kaydedilmez ve hiçbir yere gönderilmez.': 'The date you enter is not saved or sent anywhere.',
    'Gün, ay ve yılı yazın.': 'Enter the day, month and year.', 'Yılı dört haneli yazın, örneğin 1975.': 'Enter the year with four digits, for example 1975.',
    'Böyle bir tarih yok, günü ve ayı kontrol edin.': 'There is no such date. Check the day and month.', 'Bu tarih henüz gelmedi, yılı kontrol edin.': 'This date has not come yet. Check the year.',
    'Kayıtlar yüklenemedi, biraz sonra yeniden deneyin.': 'The records could not be loaded. Please try again in a little while.',
    'Gününüz için arşivimizden seçildi; o gün çekilmiş değildir.': 'Chosen from our archive for your day; it was not taken on that date.',
    'Doğum gününüz kutlu olsun!': 'Happy birthday!', 'İyi ki doğdunuz!': 'Glad you were born!', 'Hoş geldin bebek!': 'Welcome, baby!',
    'Bugün doğdu; Kuşadası’ndan sağlıklı, mutlu bir ömür dileriz.': 'Born today. Kuşadası wishes you a long, healthy and happy life.',
    'Kuşadası’ndan sağlıklı, mutlu yıllar dileriz.': 'Kuşadası wishes you many healthy, happy years.',
    'Doğum gününüz yarın. Şimdiden kutlar, Kuşadası’ndan sağlıklı, mutlu yıllar dileriz.': 'Your birthday is tomorrow. Kuşadası wishes you many healthy, happy years.',
    'Kuşadası tarihinde sizin gününüz': 'Your day in the history of Kuşadası', 'Kuşadası tarihinde gününüze yakın bir olay': 'An event close to your day in the history of Kuşadası',
    'Sizin doğduğunuz yıl.': 'The year you were born.', 'Kuşadası takvimindeki bütün önemli günler': 'All important days in the Kuşadası calendar',

    // başlık, menü, altbilgi
    'Kuşadası Yerel Tarih Araştırmaları Grubu': 'Kuşadası Local History Research Group',
    'Kuşadası Yerel Tarih': 'Kuşadası Local History',
    'Menü': 'Menu', 'Ana menü': 'Main menu', 'Güncel': 'News', 'Arşiv': 'Archive', 'Dergi arşivi': 'Magazine archive', 'Video arşivi': 'Video archive', 'Görsel arşiv': 'Picture archive',
    'Önemli günler': 'Important days', 'Grubumuz': 'Our group', 'İletişim': 'Contact', 'Takvim': 'Calendar',
    '© 2003–2027 KUYETA ve yazarları. Tüm hakları saklıdır. Yazılar ve görseller izinsiz kopyalanamaz, çoğaltılamaz. Kaynak gösterilmesi şartıyla kısmen kopyalanabilir. İzin için:': '© 2003–2027 KUYETA and its authors. All rights reserved. Articles and images may not be copied or reproduced without permission. Short extracts may be copied if the source is given. For permission:',
    '© 2003–2027 KUYETA ve yazarları. Tüm hakları saklıdır. İzinsiz kopyalanamaz, çoğaltılamaz. Kaynak gösterilmesi şartıyla kısmen kopyalanabilir. İzin için: kuyeta@kuyeta.org': '© 2003–2027 KUYETA and its authors. All rights reserved. May not be copied or reproduced without permission. Short extracts may be copied if the source is given. For permission: kuyeta@kuyeta.org',
    '© 2003–2027 KUYETA ve yazarları. Tüm hakları saklıdır. Metin ve görseller 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur; kaynak gösterilmesi şartıyla kısmen kopyalanabilir; tamamı izinsiz çoğaltılamaz.': '© 2003–2027 KUYETA and its authors. All rights reserved. Texts and images are protected by Turkish Law No. 5846 on Intellectual and Artistic Works; short extracts may be copied if the source is given; the whole may not be reproduced without permission.',
    'Metin ve görseller 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur. Yazıların yasal sorumluluğu yazarlarına aittir.': 'Texts and images are protected by Turkish Law No. 5846 on Intellectual and Artistic Works. Legal responsibility for the articles rests with their authors.',
    'Metin ve görseller 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur.': 'Texts and images are protected by Turkish Law No. 5846 on Intellectual and Artistic Works.',
    'Telif ve kullanım koşulları': 'Copyright and terms of use',
    'Kopyaladığınız metnin sonuna kaynak satırı eklendi. Alıntı yaparken lütfen kaynağı silmeyin.': 'A source line was added to the end of the text you copied. Please keep it when you quote.',
    'Görseller KUYETA arşivine aittir. Kullanmak için kuyeta@kuyeta.org adresinden izin isteyin ve kaynak gösterin.': 'The images belong to the KUYETA archive. To use them, ask for permission at kuyeta@kuyeta.org and give the source.',

    // ana sayfa
    "Kuşadası'nın yerel tarihi, tek arşivde": 'The local history of Kuşadası in one archive',
    'Dergi makaleleri, videolar ve tarihte bugün: yazara, konuya, sayıya ya da yıla göre arayın.': 'Magazine articles, videos and this day in history: search by author, subject, issue or year.',
    'Arşivde ara': 'Search the archive', 'Makale, yazar, konu, yer…': 'Article, author, subject, place…', 'Ara': 'Search', 'Arama': 'Search',
    'Arşivde': 'The archive holds', 'özgün makale. Tam metni sitede olan ilk': 'original articles. The first', 'sayıda': 'issues, with full text on this site, contain', 'kelime, yaklaşık': 'words in about', 'cümle.': 'sentences.',
    'Tam metni sitede olan ilk': 'The first',
    'Kuşadası Önemli Günler': 'Important Days in Kuşadası', '← Kuşadası Önemli Günler': '← Important Days in Kuşadası', 'Bu günün sayfası →': 'Page for this day →', 'Son güncelleme:': 'Last updated:', 'Arşivden': 'From the archive', 'Öbür günler': 'Other days',
    'Tüm haberler →': 'All news →', 'Kuşadası ajandası': 'Kuşadası calendar', 'Takvim sayfası →': 'Calendar page →', 'Önemli günler sayfası →': 'Important days page →', 'Kuşadası tarihinde önemli günler': 'Important days in Kuşadası history', 'Yıl boyunca önemli günler': 'Important days through the year',
    'Kuşadası yerel tarihinde bugün ve yıl boyunca hangi gün ne oldu. Takvimde bir güne basınca o günün olayları açılır; yılın bütün önemli günleri aşağıda ay ay sıralı.': 'What happened on which day in Kuşadası local history, today and all year round. Tap a day in the calendar to see its events; all the important days of the year are listed below, month by month.', 'Tüm görseller →': 'All pictures →', 'Son sayılar': 'Latest issues',
    'Video kanalımız': 'Our video channel', 'Tüm videolar →': 'All videos →',

    // haberler, görseller, videolar
    'Haberler': 'News', 'Henüz haber yok.': 'No news yet.', 'Başlıksız haber': 'Untitled news', 'Haberler yüklenemedi. Sayfayı yenileyin.': 'The news could not be loaded. Please refresh the page.',
    'Fotoğraflar': 'Photographs', 'Gravürler': 'Engravings', 'Haritalar': 'Maps', 'Panoramalar': 'Panoramas', 'Hazırlanıyor': 'In preparation', 'Yakında': 'Coming soon',
    'Tarih bilinmiyor': 'Date unknown', 'Kaynak eklenecek': 'Source to be added', 'Adsız görsel': 'Untitled picture', 'Görseller yüklenemedi. Sayfayı yenileyin.': 'The pictures could not be loaded. Please refresh the page.',
    'Görsel arşiv bölümleri': 'Picture archive sections', 'Bu bölüm hazırlanıyor.': 'This section is in preparation.', 'Büyük görsel': 'Large picture', 'Önceki görsel': 'Previous picture', 'Sonraki görsel': 'Next picture', '✕ Kapat': '✕ Close', 'Kaynağı aç': 'Open the source',
    "YouTube'da aç": 'Open on YouTube', 'Video listesi yüklenemedi. Sayfayı yenileyin.': 'The video list could not be loaded. Please refresh the page.',
    "KUYETA'nın söyleşi, belgesel ve eski televizyon kayıtları. Kapağa tıklayın, video bu sayfada oynar. Tüm videolar": 'KUYETA interviews, documentaries and old television recordings. Click a cover to play the video on this page. All videos are on our', 'YouTube kanalımızda': 'YouTube channel',
    "Kuşadası'nın fotoğrafları, gravürleri, haritaları ve panoramaları. Büyütmek için görsele tıklayın.": 'Photographs, engravings, maps and panoramas of Kuşadası. Click a picture to enlarge it.',
    'Akyar Koyu, Kısmet Oteli, havadan': 'Akyar Bay and the Kısmet Hotel from the air', 'Balıkçı barınağından Kuşadası': 'Kuşadası from the fishing harbour', "Çıfıt Tepesi'nden Kuşadası sahili": 'The Kuşadası shore from Çıfıt Tepesi',
    'Kaleiçi Camii minaresinden Dağ Mahallesi': 'Dağ Mahallesi from the minaret of Kaleiçi Mosque', "Gazi Beğendi'den Kuşadası": 'Kuşadası from Gazi Beğendi', 'Kuşadası iskelesi, liman yapımı': 'Kuşadası pier, building the harbour', "1962'ler": 'around 1962',
    "Kuşadası'nda bir kahvehane": 'A coffee house in Kuşadası', 'Kaleiçi Camii': 'Kaleiçi Mosque', 'Kuşadası hatırası, Küçükada': 'Souvenir of Kuşadası, Küçükada', 'Kuşadası Limanı': 'Kuşadası Harbour', 'Kuşadası sahili': 'The Kuşadası shore',
    'Kuşadası gravürü': 'Engraving of Kuşadası', 'Kuşadası Körfezi, Richard Chandler': 'The Gulf of Kuşadası, Richard Chandler', 'Scalanova, renkli gravür': 'Scalanova, coloured engraving',
    'Kuşadası kent merkezi tarihi ve kültürel yerler haritası': 'Map of historical and cultural places in Kuşadası town centre', 'Kuşadası ve çevresinin antik dönem haritası, Heinrich Kiepert': 'Map of Kuşadası and its surroundings in antiquity, Heinrich Kiepert',
    'Kuşadası ilçesi tarihi ve kültürel yerler haritası': 'Map of historical and cultural places in Kuşadası district', 'Batı Anadolu jeolojik haritası, Alfred Philippson': 'Geological map of western Anatolia, Alfred Philippson', "Kese Dağı'ndan Kuşadası": 'Kuşadası from Kese Dağı',
    'Kapaktaki yazıda "19??", dergi dizininde 1970 yazıyor; tarih kesinleşmedi.': 'The cover caption says "19??", the magazine index says 1970; the date is not certain.', "Kapaktaki yazıda 1967, dergi dizininde 1930'lu yıllar yazıyor; tarih kesinleşmedi.": 'The cover caption says 1967, the magazine index says the 1930s; the date is not certain.',
    'Alt yazısı: "Veüe de Scalanova proche de Smyrne".': 'Caption: "Veüe de Scalanova proche de Smyrne".', 'Kaynak: Kuşadası Yerel Tarih Ajandası 2027': 'Source: Kuşadası Local History Diary 2027', 'Gün batımı': 'Sunset',

    // dergi arşivi
    'Arşiv bölümleri': 'Archive sections', "2003'ten bugüne": 'From 2003 to today:', 'Örn. Güvercinada, Atatürk, kale, balıkçı…': 'e.g. Güvercinada, Atatürk, kale, balıkçı…',
    'bir kapağa tıklayın, sayı hemen altta açılır': 'click a cover and the issue opens just below',
    'Süzgeçler': 'Filters', 'Yazar': 'Author', 'Ad yazın…': 'Type a name…', 'Yıl': 'Year', 'Tümü': 'All', 'Sayı aralığı': 'Issue range', 'En küçük sayı': 'Lowest issue', 'En büyük sayı': 'Highest issue', 'Süzgeçleri temizle': 'Clear filters',
    'Makale bilgileri derginin içindekiler listesinden alınmıştır. "Sayıyı aç" sayının sitedeki sayfasını açar.': 'Article details come from the magazine\'s contents lists, in Turkish. "Open issue" opens the issue\'s page on this site.',
    'Sonuçlar': 'Results', 'Makaleler yükleniyor…': 'Loading articles…', 'tüm arşiv, en yeni sayı önce': 'whole archive, newest issue first', 'Sonuç bulunamadı. Başka bir kelime deneyin ya da süzgeçleri temizleyin.': 'No results. Try another word or clear the filters.',
    'Daha fazla göster': 'Show more', 'Makale listesi yüklenemedi. Sayfayı yenileyin.': 'The article list could not be loaded. Please refresh the page.', 'Tam metinler yüklenemedi. Sayfayı yenileyin.': 'The full texts could not be loaded. Please refresh the page.', 'Tam metinde aranıyor…': 'Searching the full text…', 'tam metinde sonuç yok': 'no results in the full text',

    // görüntüleyici
    'Dergi görüntüleyici': 'Magazine viewer', 'Sayı yükleniyor…': 'Loading issue…', 'Sayı yüklenemedi. Sayfayı yenileyin.': 'The issue could not be loaded. Please refresh the page.', 'Bu sayıda ara': 'Search this issue', 'Bu sayıda ara…': 'Search this issue…', 'Görüntüleyiciyi kapat, kapaklara dön': 'Close the viewer, back to the covers',
    'Görüntüleyici araçları': 'Viewer tools', 'Kenar çubuğu': 'Sidebar', 'Sayfalar': 'Pages', 'Sayfa': 'Page', 'İlk sayfa': 'First page', 'Önceki sayfa (←)': 'Previous page (←)', 'Önceki sayfa': 'Previous page', 'Sonraki sayfa (→)': 'Next page (→)', 'Sonraki sayfa': 'Next page', 'Son sayfa': 'Last page',
    'Yakınlaştırma': 'Zoom', 'Uzaklaştır (−)': 'Zoom out (−)', 'Uzaklaştır': 'Zoom out', 'Yakınlaştır (+)': 'Zoom in (+)', 'Yakınlaştır': 'Zoom in', 'Sayfayı sığdır (0)': 'Fit page (0)', 'Sığdır': 'Fit', 'Ene sığdır': 'Fit width', 'Ene': 'Width',
    'Görünüm': 'View', 'Görüntü': 'Image', 'Yan yana': 'Side by side', 'Metin': 'Text', 'Dinle': 'Listen', 'Bu sayfadan başlayarak sesli oku': 'Read aloud in Turkish from this page', 'Dergi metnini İngilizce göster': 'Show the magazine text in English',
    "Sayının PDF'ini aç (Google Drive)": 'Open the PDF of the issue (Google Drive)', 'Yazdır ▾': 'Print ▾', 'Bu sayfa': 'This page', 'Bu sayfanın metni': 'Text of this page', 'Bütün sayı': 'Whole issue', 'İndir ▾': 'Download ▾', 'Bu sayfa (JPG)': 'This page (JPG)', 'Bu sayfanın metni (TXT)': 'Text of this page (TXT)', 'Sayının bütün metni (TXT)': 'Full text of the issue (TXT)',
    'Tam ekran': 'Full screen', 'Tam ekran (F)': 'Full screen (F)', 'İçindekiler': 'Contents', 'Üstteki kutuya bir kelime yazın. Bulunan yerler sayfa görüntüsünde de işaretlenir.': 'Type a word in the box above. Matches are also marked on the page image.',
    'Sayfa görüntüsü. Fareyle sürükleyin, tekerlekle yakınlaştırın.': 'Page image. Drag with the mouse, zoom with the wheel.', 'Önceki eşleşme': 'Previous match', 'Sonraki eşleşme': 'Next match',
    'Sürükleyerek gezin; görüntüye tıkladıktan sonra fare tekerleğiyle, telefonda iki parmakla yakınlaştırın; çift tıklayınca büyür. Klavye: ← → sayfa, + − yakınlaştır, 0 sığdır, F tam ekran. Metinler fotoğraftan okunarak düzeltilmiştir; okunamayan yerler [okunamadı] olarak gösterilir. Görüntüdeki işaretler otomatik okuma ile bulunur, birkaç kelime işaretlenmeyebilir.': 'Drag to move around; click the image and use the mouse wheel to zoom, or two fingers on a phone; double-click to enlarge. Keyboard: ← → page, + − zoom, 0 fit, F full screen. The Turkish texts were corrected against photographs of the pages; passages that could not be read are shown as [okunamadı], or [illegible] in the English translation. Marks on the image are found by automatic reading, so a few words may be missed.',
    'Bütün arşivde ara': 'Search the whole archive', 'Bu sayının içindekiler listesi yok.': 'This issue has no contents list.', 'Bu sayfada okunabilir metin yok (fotoğraf ya da görsel ağırlıklı sayfa).': 'There is no readable text on this page (mostly photographs or images).',
    'fotoğraftan okunarak düzeltildi': 'corrected against the photograph', 'otomatik OCR, harf hataları olabilir': 'automatic OCR, may contain errors', 'yapay zekâ ile İngilizceye çevrildi': 'translated into English with artificial intelligence', 'Metni kopyala': 'Copy text', 'Kopyalandı': 'Copied', 'Kopyalanamadı': 'Could not copy', 'Hazırlanıyor…': 'Preparing…', 'Okuma sayfası': 'Reading page',
    'Bu sayının İngilizce çevirisi henüz hazır değil; Türkçe metin gösteriliyor.': 'This issue has not been translated into English yet; the Turkish text is shown.',

    // okuma sayfası
    'Sayı okuma': 'Reading an issue', '← İlk sayılar (dergi arşivi)': '← Magazine archive', 'Görüntüleyicide aç': 'Open in the viewer', "PDF'i aç": 'Open the PDF', '2009 sayıları →': '2009 issues →', 'Sayı bulunamadı': 'Issue not found', 'Dergi arşivine dön': 'Back to the magazine archive', 'Dergiyi oku (PDF)': 'Read the magazine (PDF)',
    'Ön kapak:': 'Front cover:', 'Arka kapak:': 'Back cover:', 'Bu sayının içindekiler listesi henüz eklenmedi.': 'The contents list of this issue has not been added yet.',
    'Bu sayının tam metni sırayla eklenecek. Şimdilik dergiyi aşağıdaki okuyucuda okuyabilirsiniz.': 'The full text of this issue will be added in turn. For now you can read the magazine in the reader below, in Turkish.', 'Bu sayının tam metni sırayla eklenecek. Şimdilik dergiyi PDF olarak okuyabilirsiniz.': 'The full text of this issue will be added in turn. For now you can read the magazine as a PDF, in Turkish.',
    'Metinler basılı dergilerin fotoğraflarından çıkarılmıştır. Fotoğraftan okunarak düzeltilen sayfalar işaretlidir, diğerleri otomatik OCR\'dır ve sırayla düzeltilmektedir. Okunamayan yerler [okunamadı] olarak gösterilir.': 'The Turkish texts were transcribed from photographs of the printed magazines. Pages corrected against the photograph are marked; the others are automatic OCR and are being corrected in turn. Passages that could not be read are shown as [okunamadı].',
    'Metin sayfa fotoğrafından okunarak düzeltildi.': 'The text was corrected against the page photograph.', 'Otomatik OCR metni; harf hataları olabilir.': 'Automatic OCR text; may contain errors.', 'Bu sayfada okunabilir metin bulunamadı (fotoğraf ya da görsel ağırlıklı sayfa).': 'There is no readable text on this page (mostly photographs or images).',
    'Nasıl kaynak gösterilir:': 'How to cite:', 'izin gerekir': 'permission is required', 'Sayılar yüklenemedi. Sayfayı yenileyin.': 'The issues could not be loaded. Please refresh the page.',
    'İlk sayılar': 'First issues', 'İlk sayılar, tam metin': 'First issues, full text', "2003'teki ilk bültenden 2008 Aralık'a kadar ilk 13 sayı. Her sayfanın fotoğrafı ve içindeki metin yan yana; aşağıdan bu sayfaların içinde geçen her kelimeyi arayabilirsiniz.": 'The first 13 issues, from the first bulletin in 2003 to December 2008. A photograph of each page is shown beside its text; below you can search every word on these pages.',
    'Metinde ara': 'Search the text', 'Metinde ara: örn. Güvercinada, kuyu, Rosa, bando…': 'Search the text: e.g. Güvercinada, kuyu, Rosa, bando…', 'Sayılar yükleniyor…': 'Loading issues…', 'bir kelime yazın': 'type a word', 'İlk 60 sonuç gösteriliyor; aramayı daraltın.': 'Showing the first 60 results; narrow your search.',

    // sesli okuma
    'Sesli okuma': 'Read aloud', 'Önceki paragraf': 'Previous paragraph', 'Sonraki paragraf': 'Next paragraph', 'Hız': 'Speed', 'Ses': 'Voice', 'Duraklat': 'Pause', 'Sayının sonuna gelindi.': 'End of the issue.', 'Yazı bitti. Dinle tuşu sıradaki yazıyla sürdürür.': 'End of the article. Listen continues with the next one.', 'Bu sayfada okunacak metin yok. Dinle tuşu sonraki sayfadan sürdürür.': 'There is no text to read on this page. Listen continues from the next page.',
    'Tarayıcı sesi başlatmadı. Dinle tuşuna bir kez daha basın.': 'The browser did not start the voice. Press Listen once more.', 'Ses okunamadı. Türkçe ses yüklü olmayabilir ya da internet bağlantısı gerekebilir. Dinle tuşuyla yeniden deneyin.': 'The text could not be read aloud. A Turkish voice may not be installed, or an internet connection may be needed. Try again with Listen.', 'Ses başlamadı. Dinle tuşuyla yeniden deneyin; olmazsa cihazda Türkçe ses yüklü olmayabilir.': 'The voice did not start. Try again with Listen; a Turkish voice may not be installed on this device.',

    // üst şerit, görünüm
    'Kuşadası saati': 'Time in Kuşadası', 'Sitenin okuyucu sayısı': 'Number of visitors to the site', 'okuyucu': 'visitors', 'Görünüm (renk teması) seçin': 'Choose a colour theme',
    'Otomatik': 'Automatic', "Kuşadası'nda güneş doğunca gündüz, batınca gece": 'Day after sunrise in Kuşadası, night after sunset', 'Gündüz': 'Day', 'Açık, kâğıt rengi': 'Light, paper colour', 'Gece': 'Night', 'Yumuşak koyu, mavimsi': 'Soft dark, bluish', 'Gül': 'Rose', 'Yumuşak pembe': 'Soft pink', 'Gri': 'Grey', 'Softimage tonlarında yumuşak gri': 'Soft grey in Softimage tones', 'Saman': 'Straw', 'Yumuşak sarı': 'Soft yellow', 'Adaçayı': 'Sage', 'Yumuşak yeşil': 'Soft green',
    'Yeni Ay': 'New moon', 'İlk Dördün': 'First quarter', 'Dolunay': 'Full moon', 'Son Dördün': 'Last quarter', 'Büyüyen hilal': 'Waxing crescent', 'Büyüyen şişkin ay': 'Waxing gibbous', 'Küçülen şişkin ay': 'Waning gibbous', 'Küçülen hilal': 'Waning crescent',

    // ajanda
    'Bugün': 'Today', 'Hafta': 'Week', 'Ay': 'Month', 'Önceki hafta': 'Previous week', 'Önceki ay': 'Previous month', 'Önceki yıl': 'Previous year', 'Sonraki hafta': 'Next week', 'Sonraki ay': 'Next month', 'Sonraki yıl': 'Next year',
    'Pzt': 'Mon', 'Sal': 'Tue', 'Çar': 'Wed', 'Per': 'Thu', 'Cum': 'Fri', 'Cmt': 'Sat', 'Paz': 'Sun',
    'Notum var': 'I have a note', 'Tarihte önemli gün': 'Important day in history', 'tarihte önemli gün': 'important day in history', 'Resmî tatil': 'Public holiday', 'Seçili gün': 'Selected day', 'Not': 'Note', 'Bu güne not yazın…': 'Write a note for this day…', 'Saat': 'Time', 'Ekle': 'Add', 'Sil': 'Delete',
    'Notlar yalnız sizin tarayıcınızda saklanır; tarayıcı verileri temizlenmediği sürece kalır. Ara sıra yedek alın.': 'Notes are kept only in your browser and stay until its data is cleared. Make a backup now and then.', 'Notları yedekle': 'Back up notes', 'Yedekten yükle': 'Restore backup',
    'Not kaydedilemedi: tarayıcı bu sitenin kayıt tutmasına izin vermiyor.': 'The note could not be saved: the browser does not let this site store data.', 'Yedeklenecek not yok.': 'There are no notes to back up.', 'Bu dosya bir ajanda yedeği değil.': 'This file is not a calendar backup.', 'Yedekteki notlar zaten burada.': 'The notes in the backup are already here.', 'Dosya okunamadı.': 'The file could not be read.',
    'Günün fotoğrafı': 'Photograph of the day', 'Sizden gelenler': 'Sent in by you', 'İlk fotoğrafı siz gönderin': 'Send in the first photograph', 'Siz de gönderin': 'Send yours', 'Ayın fotoğrafı': 'Photograph of the month', 'Eski Kuşadası': 'Old Kuşadası', 'Kuşadası tarihinde bu gün': 'This day in Kuşadası history', 'Şu an': 'Now',
    'Yılbaşı': "New Year's Day", '23 Nisan': '23 April', 'Ulusal Egemenlik ve Çocuk Bayramı': "National Sovereignty and Children's Day", '1 Mayıs': '1 May', 'Emek ve Dayanışma Günü': 'Labour and Solidarity Day', '19 Mayıs': '19 May', "Atatürk'ü Anma, Gençlik ve Spor Bayramı": 'Commemoration of Atatürk, Youth and Sports Day', '15 Temmuz': '15 July', 'Demokrasi ve Millî Birlik Günü': 'Democracy and National Unity Day',
    'Zafer Bayramı': 'Victory Day', 'Arife': 'Eve', 'Cumhuriyet Bayramı arifesi (yarım gün)': 'Eve of Republic Day (half day)', 'Cumhuriyet Bayramı': 'Republic Day', 'Ramazan Bayramı': 'Ramadan Feast', 'Kurban Bayramı': 'Feast of the Sacrifice', 'Ramazan Bayramı arifesi (yarım gün)': 'Eve of the Ramadan Feast (half day)', 'Kurban Bayramı arifesi (yarım gün)': 'Eve of the Feast of the Sacrifice (half day)',

    // Grubumuz sayfası (grubumuz.html): tanıtım, künye, destekleyenler
    'Yerel Tarih ile ilgili ilk fikirler, Kuşadası yerel tarihinin parçaları olan mekânların, kişilerin, belge ve bilgilerin her geçen gün yok olmasının yarattığı endişeden dolayı bu konuya duyarlı ve meraklı bir avuç aydının bir araya gelmesi ile 80\'li yıllarda oluştu.': 'The first ideas about local history took shape in the 1980s, when a handful of thoughtful people who cared and were curious about the subject came together. They were worried that the places, people, documents and knowledge that make up Kuşadası\'s local history were being lost with every passing day.',
    'Bu amaçları şiar edinen yerel tarih meraklıları Kuşadası Yerel Tarih Araştırmaları Grubu (KUYETA) adı altında 2000\'li yılların başlarından itibaren 15 günde bir toplanmaya başladı.': 'From the early 2000s these local history enthusiasts, who had made these aims their own, began to meet every 15 days under the name Kuşadası Local History Research Group (KUYETA).',
    'Tarih meraklılarının bir araya geldiği bu grup yapılacak araştırma ve çalışmaların geniş kitlelere duyurulması ve Yerel Tarih araştırmalarına ilgiyi arttırmak maksadıyla bir yayın organı oluşturmaya karar vermiştir. Yayın organının aylık olarak yayınlanacak bir dergi olması gerektiği konusunda fikir birliği sağlanarak 2003 yılı Şubat ayında 6 sayfalık ilk sayı yayınlanmıştır.': 'The group decided to create a publication, to make its research and work known to a wide audience and to increase interest in local history research. It was agreed that this should be a monthly magazine, and the first issue, of 6 pages, was published in February 2003.',
    '2003 yılı Nisan ayında 5 sayfalık ikinci sayı yayınlanmış ancak maddi kaynak yetersizliğiyle dergi yayınına 5 yıllık ara verilmiştir. Mevcut tarihi birikimin kaybolmadan meraklılara ulaşmasının artık gecikemeyeceği endişesiyle eldeki tüm kaynaklar değerlendirilerek ve kısmen de olsa sponsor desteklerin bulunarak derginin yeniden yayınlanması kararlaştırılmıştır. 2008 yılı Şubat ayında 3. sayıdan itibaren periyodik olarak yayınlanmaya başlanmıştır.': 'The second issue, of 5 pages, was published in April 2003, but publication then stopped for 5 years for lack of funds. Out of concern that passing on the historical knowledge already gathered, before it was lost, could be delayed no longer, it was decided to bring the magazine back by using every available resource and finding some sponsor support. Regular publication began with the 3rd issue in February 2008.',
    '2009 yılı Ocak ayında dergi 28 sayfaya çıkarıldı ve renkli olarak basılmaya başlanmıştır. Derginin aylık olarak yayınlanması faaliyeti 2016 yılı Haziran ayında yayınlanan 102. sayısına kadar aksatmaksızın devam etmiştir.': 'In January 2009 the magazine grew to 28 pages and began to be printed in colour. It appeared every month without a break up to its 102nd issue, published in June 2016.',
    'Basım maliyetlerindeki artışlardan dolayı 2016 yılı Temmuz ayından itibaren dergi 52 sayfaya çıkarılarak iki ayda bir yayınlanmaya başlanmıştır. Basım maliyetlerinin yeniden artış göstermesi üzerine 2018 yılı Temmuz ayından itibaren 3 ayda bir 52 sayfa olarak yayınlanmaya devam etmektedir.': 'Because of rising printing costs, from July 2016 the magazine grew to 52 pages and was published every two months. When printing costs rose again, from July 2018 it continued as a 52-page magazine published every 3 months.',
    'Periyodik yayınlarımızdan başka dergimize katkı veren ve aramızdan ayrılan gönül dostlarımızı anmak maksadıyla özel vefa sayıları çıkarılmıştır.': 'Besides our regular issues, special tribute issues have been published in memory of dear friends who contributed to our magazine and are no longer with us.',
    'Bu süreç içerisinde diğer toplum kuruluşları ve derneklerle tarih alanında çalışma grupları oluşturarak katkı verilmiştir. Özellikle yerel tarih alanında tecrübelerimizi komşu il ve ilçelerdeki yerel tarih gruplarıyla paylaştık. Üniversitelerdeki akademisyenlere, lisans, lisans üstü ve doktora öğrencilerine bünyemizdeki bilgi ve belge arşivinden destek sağladık.': 'During this time we also contributed by forming history working groups with other civil society organisations and associations. In particular, we shared our experience of local history with local history groups in neighbouring provinces and districts. We supported university academics and undergraduate, postgraduate and doctoral students with information and documents from our archive.',
    'Yerel tarih alanında aile tarihlerinin yazılarak yerel tarihe alt yapı oluşturması maksadıyla çeşitli kampanyalar düzenledik. Bu kampanyalar arasında "Baba, dedem ne iş yapardı" ve "Düğünümüz var, bekleriz" başlıklı kampanyalara geniş katılım sağladık.': 'We organised various campaigns to encourage the writing of family histories as a foundation for local history. Among these, the campaigns "Dad, what did my grandfather do for a living?" and "We have a wedding, you are invited" drew wide participation.',
    'Yerel tarih birikimlerimizin geniş halk kitlelerinin ilgisini çekmesi için "Yüzbaşı Halit Kaya Aldoğan, Kuşadası Rumları, Mahmut Esat Bozkurt ve Mycale Dağı" başlıklı konferanslar düzenledik.': 'To bring our knowledge of local history to a wide public, we organised talks titled "Captain Halit Kaya Aldoğan, the Greeks of Kuşadası, Mahmut Esat Bozkurt and Mount Mycale".',
    'Yazarlarımızın kişisel çalışmaları sonucu ortaya çıkan birikimlerin kitaba dönüşmesine katkılar verdik. Bu kapsamda:': 'We helped turn the knowledge gathered through our authors\' own work into books. Among them:',
    'Ali Ergül\'ün yazdığı "Kuşadası, Cumhuriyet dönemine kadar siyasal ve sosyo-ekonomik yaşam"; Nail Topal\'ın yazdığı "Kuşadalı Mahmut Esat Bozkurt"; Mucize Özünal\'ın yazdığı "Kalpak ve Kartal" gibi kitaplara katkı sağladık.': 'We contributed to books such as "Kuşadası, Cumhuriyet dönemine kadar siyasal ve sosyo-ekonomik yaşam" (Kuşadası: political and socio-economic life up to the Republican period) by Ali Ergül, "Kuşadalı Mahmut Esat Bozkurt" (Mahmut Esat Bozkurt of Kuşadası) by Nail Topal, and "Kalpak ve Kartal" (The Kalpak and the Eagle) by Mucize Özünal.',
    'Dergi faaliyetlerimiz devam ederken, çeşitli koleksiyonerlerden toplanan ve kendi birikimlerimizden derlediğimiz her türlü belge ve dokümanı 2020 yılından itibaren "Efemera ve Yerel Tarih Dergisi Belleği Merkezimizde" sergilemeye başlayarak, araştırmacıların kullanımına açtık.': 'While our magazine work continued, in 2020 we began to exhibit documents of every kind, gathered from collectors and from our own holdings, at our "Ephemera and Local History Magazine Memory Centre", and opened them to researchers.',
    '2017 yılı Temmuz sayımızdan itibaren dergimizde Kuşadası\'nın geleceğine ışık tutacak projelerin ve düşüncelerin yer aldığı "Yeni Ada" başlıklı bölüme yer vermeye başladık. "Yeni Ada" bölümüne 2026 yılı sayılarından itibaren daha geniş yer vermeye başladık.': 'Starting with our July 2017 issue, we introduced a section called "Yeni Ada" (New Island), with projects and ideas that shed light on the future of Kuşadası. From the 2026 issues we began to give the "Yeni Ada" section more space.',
    'Kuşadası\'nın binlerce yıllık tarihî geçmişini, kültürel değerlerini, toplumsal yaşamını ve yerel belleğini araştırmak, belgelemek, korumak ve gelecek kuşaklara aktarmak.': 'To research, document and protect the thousands of years of Kuşadası\'s history, its cultural values, social life and local memory, and to pass them on to future generations.',
    'Bu amaç doğrultusunda;': 'To this end:',
    'Kuşadası\'nın antik dönemden günümüze uzanan tarihine ilişkin her türlü yazılı, görsel ve sözlü bilgi ve belgeyi toplamak, araştırmak ve arşivlemek.': 'To collect, research and archive written, visual and oral information and documents of every kind on the history of Kuşadası from antiquity to the present day.',
    'Kentin tarihine tanıklık etmiş kişilerin anılarını, deneyimlerini ve bilgi birikimlerini sözlü tarih çalışmalarıyla kayıt altına almak.': 'To record, through oral history work, the memories, experiences and knowledge of people who witnessed the town\'s history.',
    'Eski fotoğrafları, filmleri, haritaları, mektupları, gazete haberlerini ve diğer tarihî belgeleri koruyarak Kuşadası\'nın görsel ve belgesel hafızasını oluşturmak.': 'To build the visual and documentary memory of Kuşadası by preserving old photographs, films, maps, letters, newspaper reports and other historical documents.',
    'Toplanan bilgi ve belgeleri bilimsel araştırma yöntemleri ve tarihsel gerçeklik çerçevesinde değerlendirmek.': 'To assess the information and documents collected by scholarly research methods and with respect for historical fact.',
    'Araştırmaları dergi, kitap, belgesel ve diğer yayın araçlarıyla toplumun her kesimine ulaştırmak.': 'To bring research to every part of society through the magazine, books, documentaries and other publications.',
    'Kuşadası\'nın tarihine, kültürüne ve geçmişteki toplumsal yaşamına yönelik araştırmaları teşvik etmek ve bu alanda çalışan kişi ve kurumlarla iş birliği geliştirmek.': 'To encourage research on the history, culture and past social life of Kuşadası, and to develop cooperation with people and institutions working in this field.',
    'Yerel tarih çalışmalarını kişisel çabaların ötesine taşıyarak kalıcı, düzenli ve kurumsal bir yapıya kavuşturmak.': 'To take local history work beyond personal effort and give it a lasting, orderly and institutional structure.',
    'Temel misyonumuz, Kuşadası\'nın geçmişine ait hiçbir bilginin, belgenin, hatıranın ve kültürel değerin unutulmasına veya kaybolmasına izin vermemek; bunları toplumun ortak hafızasına kazandırmaktır.': 'Our core mission is to let no information, document, memory or cultural value from Kuşadası\'s past be forgotten or lost, and to make them part of society\'s shared memory.',
    'Kuşadası\'nın tarihî ve kültürel mirasını araştıran, koruyan, belgeleyen ve gelecek kuşaklara aktaran; yerel tarih alanında güvenilir, saygın ve öncü bir araştırma ve yayın kuruluşu olmak.': 'To be a reliable, respected and leading research and publishing organisation in the field of local history, one that researches, protects and documents the historical and cultural heritage of Kuşadası and passes it on to future generations.',
    'Bu doğrultuda;': 'To this end:',
    'Kuşadası\'nın tarihî ve kültürel mirasına ilişkin kapsamlı, sistemli ve erişilebilir bir kent belleği oluşturmak.': 'To build a comprehensive, systematic and accessible town memory of Kuşadası\'s historical and cultural heritage.',
    'Türkiye\'de yerel tarih araştırmaları alanında örnek gösterilen ve çalışmalarıyla referans kabul edilen bir kurum haline gelmek.': 'To become an institution seen as an example in local history research in Türkiye, whose work is accepted as a reference.',
    'Kuşadası\'nın yazılı, görsel ve sözlü tarih arşivini geliştirerek gelecek kuşaklara aktarılabilecek kalıcı bir kültürel miras oluşturmak.': 'To develop Kuşadası\'s written, visual and oral history archive and create a lasting cultural heritage that can be handed down to future generations.',
    'Yerel tarih araştırmalarını akademik çevrelerle, üniversitelerle, araştırmacılarla ve kültür kuruluşlarıyla buluşturmak.': 'To bring local history research together with academic circles, universities, researchers and cultural organisations.',
    'Derginin düzenli yayın hayatını sürdürerek uzun ömürlü, nitelikli ve güvenilir bir yayın geleneği oluşturmak.': 'To keep the magazine in regular publication and build a long-lived, high-quality and reliable publishing tradition.',
    'Kitaplar, özel yayınlar, dijital arşivler, belgeseller ve diğer kültürel çalışmalarla Kuşadası\'nın tarihini daha geniş kitlelere tanıtmak.': 'To introduce the history of Kuşadası to wider audiences through books, special publications, digital archives, documentaries and other cultural work.',
    'Kuşadası\'nın tarihî ve kültürel değerlerinin ulusal ve uluslararası düzeyde tanınmasına katkıda bulunmak.': 'To help the historical and cultural values of Kuşadası gain national and international recognition.',
    'Yerel tarih bilincini toplumun bütün kesimlerine, özellikle genç kuşaklara yaymak.': 'To spread awareness of local history to every part of society, especially to younger generations.',
    'Temel vizyonumuz, Kuşadası\'nın geçmişini yalnızca anlatan değil, onun tarihî ve kültürel hafızasını koruyan, geliştiren ve geleceğe taşıyan kalıcı bir kültür ve araştırma kurumu olmaktır.': 'Our core vision is to be a lasting cultural and research institution that does not only tell the story of Kuşadası\'s past, but protects and develops its historical and cultural memory and carries it into the future.',
    'Tarihsel doğruluk': 'Historical accuracy',
    'Bilgi ve belgelerin kaynaklara dayalı olarak değerlendirilmesi.': 'Assessing information and documents on the basis of sources.',
    'Belgeleme': 'Documentation',
    'Sözlü, yazılı ve görsel kaynakların kayıt altına alınması.': 'Recording oral, written and visual sources.',
    'Koruma': 'Preservation',
    'Tarihî belgelerin ve kültürel mirasın kaybolmasının önlenmesi.': 'Preventing the loss of historical documents and cultural heritage.',
    'Bilimsellik': 'Scholarly approach',
    'Araştırmalarda nesnellik ve bilimsel yöntemlerin esas alınması.': 'Basing research on objectivity and scholarly methods.',
    'Erişilebilirlik': 'Accessibility',
    'Biriktirilen bilgi ve belgelerin toplumla paylaşılması.': 'Sharing the information and documents gathered with society.',
    'Süreklilik': 'Continuity',
    'Araştırma ve yayın faaliyetlerinin kesintisiz sürdürülmesi.': 'Carrying on research and publishing without interruption.',
    'Kurumsallaşma': 'Institutional structure',
    'Çalışmaların kişilere bağlı kalmadan sürdürülebilir bir yapıya kavuşturulması.': 'Giving the work a sustainable structure that does not depend on individuals.',
    'İş birliği': 'Cooperation',
    'Araştırmacılar, üniversiteler ve kültür kurumlarıyla ortak çalışmalar yürütülmesi.': 'Carrying out joint work with researchers, universities and cultural institutions.',
    'Biz Kimiz?': 'Who We Are', 'Tarihçe': 'Our History', 'Misyonumuz': 'Our Mission', 'Vizyonumuz': 'Our Vision', 'Temel Çalışma İlkelerimiz': 'Our Core Working Principles',
    'KUYETA, Kuşadası Yerel Tarih Araştırmaları Grubu\'nun kısa adıdır. Kentimizin geçmişini belgelerden, fotoğraflardan ve tarihe tanıklık etmiş Kuşadalıların anlattıklarından derleyip kayda geçirmek için bir araya gelmiş gönüllülerden oluşur.': 'KUYETA is the short name of the Kuşadası Local History Research Group. It is made up of volunteers who came together to gather and record our town\'s past from documents, photographs and the accounts of Kuşadası people who witnessed its history.',
    'Dergimizde her sayıda o ay kentte yaşanmış önemli bir tarihsel olay, eski fotoğraf ve belgeler, tarihe tanıklık söyleşileri, mahallelerin, sokakların ve yapıların geçmişi yer alır. Yereli abartmadan, ulusal ve evrensel tarihin bir parçası olarak görmeye çalışıyoruz. Kentimiz hızla değişirken, tarihsel mekânlar ve kent belleğini taşıyan yaşlı tanıklar aramızdan ayrılırken, bu bilgiyi kaybolmadan kayda geçirmeyi görev sayıyoruz. Kentini tanıyan, onu sever ve sahiplenir.': 'Each issue of our magazine covers an important historical event that took place in the town in that month, old photographs and documents, interviews with witnesses to history, and the past of neighbourhoods, streets and buildings. We try to see the local as part of national and world history, without exaggerating it. As our town changes quickly, and as historic places and the elderly witnesses who carry its memory leave us, we see it as our duty to record this knowledge before it is lost. Those who know their town love it and make it their own.',
    'Bu site, derginin bütün sayılarını tek yerde ve aranabilir biçimde okura sunmak için hazırlandı. Yazara, konuya ve sayıya göre arama yapabilir, sayfaları dergideki görünümüyle okuyabilirsiniz. Kuşadası Yerel Tarih Ajandası 2027\'deki karekodlar da bu sitedeki sayfalara açılır.': 'This site was prepared to offer readers all issues of the magazine in one place and in searchable form. You can search by author, subject and issue, and read the pages as they appear in the magazine. The QR codes in the Kuşadası Local History Diary 2027 also open pages on this site.',
    'Yerel tarihimize ilgi duyan herkesi, elindeki belge, fotoğraf ve anılarla bu çabaya katılmaya çağırıyoruz.': 'We invite everyone interested in our local history to join this effort with the documents, photographs and memories they have.',
    'Sahibi ve Sorumlu Müdür': 'Owner and Responsible Manager',
    'Yayın Kurulu': 'Editorial Board',
    'Editör': 'Editor',
    'Redaksiyon': 'Copy-editing',
    'Hukuk Danışmanı': 'Legal Adviser',
    'İnternet Düzenleme': 'Internet Editing', 'Web sitesi': 'Website', 'Mizanpaj - Grafik': 'Layout and Graphic Design',
    'Dağıtım Pazarlama': 'Distribution and Marketing',
    'Baskı': 'Printing',
    'Kuşadası Belediyesi': 'Kuşadası Municipality',
    'Kuşadası Ticaret Odası': 'Kuşadası Chamber of Commerce',
    'Kuşadası Esnaf ve Sanatkârlar Odası': 'Kuşadası Chamber of Tradesmen and Craftsmen',
    'Kuşadası Eğitim ve Geliştirme Vakfı': 'Kuşadası Education and Development Foundation',
    'KUAKMER (Kuşadası Fatma Özel Arabul Kültür Merkezi)': 'KUAKMER (Kuşadası Fatma Özel Arabul Cultural Centre)',
    'KODER (Kuşadası Otelciler ve Yatırımcılar Derneği)': 'KODER (Kuşadası Hoteliers and Investors Association)',
    'EKODOSD (Ekosistemi Koruma ve Doğa Sevenler Derneği Kuşadası)': 'EKODOSD (Ecosystem Protection and Nature Lovers Association, Kuşadası)',
    'Kuşadası Yerel Tarih dergisinin yayın hayatını sürdürmesine katkı veren kurum, kuruluş ve dostlarımıza teşekkür ederiz.': 'We thank the institutions, organisations and friends who help the magazine Kuşadası Yerel Tarih (Kuşadası Local History) to continue.',
    'Künye': 'Imprint',
    'Hakkımızda': 'About us',
    'Destekleyenler': 'Supporters',
    'Kuşadası Yerel Tarih Araştırmaları Grubu adına': 'On behalf of the Kuşadası Local History Research Group',
    'Kurumlar': 'Institutions',
    'İşletmeler': 'Businesses',
    'Kişiler': 'Individuals',
    'Ahmet Dağyaran (Harita ve Kadastro Mühendisi)': 'Ahmet Dağyaran (Surveying and Cadastral Engineer)',
    'Rıza Saraç Ailesi': 'The Rıza Saraç Family',
    'Grubumuz, künye ve destekleyenler': 'Our group, imprint and supporters',

    // sesli yazılar
    'Sesli yazılar': 'Audio articles', 'Dergiden seçilmiş yazıları dinleyin. Dosyaları telefonunuza indirip internetsiz de dinleyebilirsiniz.': 'Listen to selected articles from the magazine, read in Turkish. You can also download the files and listen offline.',
    'Yazılar yükleniyor…': 'Loading articles…', 'Dergide oku': 'Read in the magazine', 'Ses listesi yüklenemedi. Sayfayı yenileyin.': 'The audio list could not be loaded. Please refresh the page.',
    'Sesin kaynağı': 'About the voice', 'Yazıları bilgisayar sesi okur; özel adlarda ve sayılarda söyleyiş hataları olabilir. Doğrusu için dergideki metne bakın.': 'The articles are read by a computer voice; names and numbers may be mispronounced. Please check the magazine text.',
    'Ses:': 'Voice:', '. Ses kayıtları:': '. Recordings:', '. Ses dosyaları ticari amaçla kullanılamaz. Yazıların telif hakkı yazarlarına ve KUYETA\'ya aittir.': '. The audio files may not be used commercially. The articles are the copyright of their authors and KUYETA.',

    // telif sayfası
    'Bu sitedeki dergi metinleri, makaleler, fotoğraflar, kapaklar, haritalar, dizinler ve videolar KUYETA (Kuşadası Yerel Tarih Araştırmaları Grubu) ile yazarlarına ve fotoğraf sahiplerine aittir. Tüm hakları saklıdır.': 'The magazine texts, articles, photographs, covers, maps, indexes and videos on this site belong to KUYETA (Kuşadası Local History Research Group), its authors and the owners of the photographs. All rights reserved.',
    'Önemli:': 'Important:', "Yazarlarımızın ve KUYETA'nın yazıları, fotoğrafları ve görselleri": 'The articles, photographs and images of our authors and KUYETA', 'izinsiz kopyalanamaz, çoğaltılamaz, başka bir sitede, yayında veya sosyal medyada yayımlanamaz.': 'may not be copied, reproduced or published on another site, in print or on social media without permission.', 'Kaynak gösterilmesi şartıyla kısmen kopyalanabilir. İzin için': 'Short extracts may be copied if the source is given. For permission:',
    'Yasal dayanak': 'Legal basis', "Sitedeki içerikler 5846 sayılı Fikir ve Sanat Eserleri Kanunu ile korunur. Eser sahipliğinden doğan haklar eserin yayımlanmasıyla birlikte kendiliğinden doğar; Türkiye'nin taraf olduğu Bern Sözleşmesi gereği bu koruma diğer ülkelerde de geçerlidir. Çeviriler de kanuna göre ayrı birer işlenme eser olarak korunur.": 'The content of this site is protected by Turkish Law No. 5846 on Intellectual and Artistic Works. The rights of authorship arise automatically when a work is published; under the Berne Convention, to which Türkiye is a party, this protection also applies in other countries. Translations are likewise protected by law as separate derivative works.',
    'Neler serbest': 'What is allowed', 'Okumak, araştırmada kullanmak ve sayfa bağlantısını paylaşmak.': 'Reading, using in research and sharing links to pages.', 'Kaynak gösterilmesi şartıyla kısmen kopyalamak ve alıntı yapmak.': 'Copying short extracts and quoting, if the source is given.', 'Yazar, yazı başlığı, dergi sayısı ve sayfa adresi belirtildiği sürece yazılardan alıntı yapılabilir (FSEK madde 35). Alıntı, yazının amacını aşacak kadar uzun olmamalı ve yazının yerini tutmamalıdır.': 'Articles may be quoted as long as the author, article title, magazine issue and page address are given (Law No. 5846, article 35). A quotation must not be longer than its purpose requires and must not replace the article.', 'Kişisel kullanım için sayfa yazdırmak.': 'Printing pages for personal use.',
    'Neler yazılı izin gerektirir': 'What needs written permission', 'Bir makalenin tamamını ya da büyük bölümünü başka bir sitede, kitapta, dergide veya sosyal medyada yayımlamak.': 'Publishing all or a large part of an article on another site, in a book or magazine, or on social media.', 'Fotoğrafları, kapakları ve haritaları kullanmak, kırpmak ya da üzerlerindeki kaynak bilgisini kaldırmak.': 'Using or cropping photographs, covers and maps, or removing the source information on them.', 'Metinleri başka dile çevirmek, özetleyip kendi eseriymiş gibi sunmak.': 'Translating the texts into another language, or summarising them and presenting them as your own work.', 'Her türlü ticari kullanım.': 'Any commercial use.', 'Siteden toplu metin veya görsel indirmek (otomatik tarama dahil) ve bu içerikleri yapay zekâ eğitiminde kullanmak.': 'Downloading texts or images from the site in bulk (including automated crawling) and using this content to train artificial intelligence.',
    'Nasıl kaynak gösterilir': 'How to cite', 'Yazar, "Yazı başlığı",': 'Author, "Article title",', ', Sayı 14, Ağustos 2010, s. 5. KUYETA, kuyeta.org (erişim tarihi).': ', Issue 14, August 2010, p. 5. KUYETA, kuyeta.org (date of access).', 'Siteden metin kopyaladığınızda kaynak satırı kopyanın sonuna kendiliğinden eklenir. Lütfen bu satırı silmeyin.': 'When you copy text from the site, a source line is added to the end automatically. Please do not delete it.',
    'İzin ve bildirim': 'Permission and reporting', 'İzin istekleri ve içeriğimizin izinsiz kullanıldığına dair bildirimler için': 'For permission requests and to report unauthorised use of our content, write to', 'adresine yazın. İzinsiz kullanımlarda önce kullanıcı uyarılır, sonuç alınamazsa yasal yollara başvurulur.': '. In cases of unauthorised use the user is warned first; if this has no effect, legal action is taken.', 'Yazıların içeriğinden doğan yasal sorumluluk yazarlarına aittir.': 'Legal responsibility for the content of the articles rests with their authors.'
  };

  // Saatli Maarif bandı (yalnız .maarif içinde kullanılır; yemek adları başka yerde kişi ya da yer adı olabilir)
  var MAARIF = {
    'Saatli Maarif': 'Almanac', 'Halk takviminde': 'Folk calendar', 'Halk takvimi': 'Folk calendar', 'Günün yemeği': 'Menu of the day', 'İsim önerisi': 'Name suggestions', 'Tarihler ve ezan vakitleri': 'Dates and prayer times', 'Kız:': 'Girl:', 'Erkek:': 'Boy:',
    'İmsak': 'Dawn', 'Güneş': 'Sunrise', 'Öğle': 'Noon', 'İkindi': 'Afternoon', 'Akşam': 'Sunset', 'Yatsı': 'Night', 'Hicrî tarih': 'Hijri date', 'Hicrî tarih (Diyanet)': 'Hijri date (Diyanet)', 'Rumî tarih': 'Rumi (Ottoman) date', 'Ezan vakitleri, Kuşadası (Diyanet)': 'Prayer times, Kuşadası (Diyanet)',
    'Saatli Maarif: tarihler, ezan vakitleri, halk takvimi, günün yemeği, isim önerisi': 'Almanac: dates, prayer times, folk calendar, menu of the day, name suggestions',
    'Halk takvimi tarihleri yaygın halk takviminden ve Wikiderya fırtına takviminden alınmıştır; kaynağa göre bir iki gün oynayabilir.': 'Folk calendar dates come from the common folk calendar and the Wikiderya storm calendar; they may vary by a day or two between sources.',
    'Zemheri fırtınası': 'Zemheri (midwinter) storm', 'Hamsin başlar (50 gün)': 'Hamsin begins (50 days)', 'Birinci cemre havaya düşer': 'First cemre: the air warms', 'İkinci cemre suya düşer': 'Second cemre: the water warms', 'Üçüncü cemre toprağa düşer': 'Third cemre: the earth warms', 'Kocakarı soğukları (berdelacûz) başlar': "The old woman's cold spell begins", 'Nevruz': 'Nowruz',
    'Kozkavuran fırtınası': 'Kozkavuran (walnut-scorcher) storm', 'Çardak fırtınası': 'Arbour storm', 'Kırlangıç fırtınası': 'Swallow storm', 'Kuğu fırtınası': 'Swan storm', 'Çiçek fırtınası': 'Blossom storm', 'Hıdırellez, Hızır günleri başlar': 'Hıdırellez, the Hızır (summer) days begin', 'Filizkıran fırtınası': 'Shoot-breaker storm', 'Ülker fırtınası': 'Pleiades storm', 'Yılın en uzun günü': 'Longest day of the year', 'Gündönümü fırtınası': 'Solstice storm', 'Kızılerik fırtınası': 'Red plum storm', 'Yaprak fırtınası': 'Leaf storm', 'Çark dönümü fırtınası': 'Turning-wheel storm', 'Karaerik fırtınası': 'Black plum storm', 'Mercan fırtınası': 'Sea bream storm', 'Bıldırcın geçimi fırtınası': 'Quail passage storm', 'Çaylak fırtınası': 'Kite storm', 'Kestane karası fırtınası': 'Chestnut storm', 'Turna geçimi fırtınası': 'Crane passage storm', 'Kuş geçimi fırtınası': 'Bird passage storm', 'Bağbozumu fırtınası': 'Grape harvest storm', 'Balık fırtınası': 'Fish storm', 'Kasım günleri başlar': 'The Kasım (winter) days begin', 'Koç katımı fırtınası': 'Ram storm', 'Ülker dönümü fırtınası': 'Turning of the Pleiades storm', 'Karakış fırtınası': 'Deep winter storm', 'Yılın en uzun gecesi, gündönümü fırtınası': 'Longest night of the year, solstice storm', 'Zemheri (erbain) başlar (40 gün)': 'Zemheri (midwinter) begins (40 days)',
    'Ezogelin çorbası': 'Ezogelin soup', 'Tarhana çorbası': 'Tarhana soup', 'Mercimek çorbası': 'Lentil soup', 'Yayla çorbası': 'Yoghurt soup', 'Paça çorbası': 'Trotter soup', 'Şehriye çorbası': 'Noodle soup', 'Toyga çorbası': 'Toyga soup', 'Domates çorbası': 'Tomato soup', 'Tavuk suyu çorba': 'Chicken broth', 'Sebze çorbası': 'Vegetable soup', 'Soğuk cacık': 'Chilled cacık', 'Ayran aşı': 'Cold yoghurt soup',
    'Kuru fasulye': 'White beans', 'Etli nohut': 'Chickpeas with meat', 'Zeytinyağlı pırasa': 'Leeks in olive oil', 'Zeytinyağlı kereviz': 'Celeriac in olive oil', 'Lahana sarması': 'Cabbage rolls', 'Fırında hamsi': 'Baked anchovies', 'Karnabahar graten': 'Cauliflower gratin', 'Etli ıspanak': 'Spinach with meat', 'Ispanaklı börek': 'Spinach börek', 'Tavuklu pilav': 'Chicken pilaf', 'Fırında levrek': 'Baked sea bass',
    'Pirinç pilavı': 'Rice pilaf', 'Bulgur pilavı': 'Bulgur pilaf', 'Turşu': 'Pickles', 'Roka salatası': 'Rocket salad', 'Cacık': 'Cacık', 'Havuç tarator': 'Carrot tarator', 'Ayva tatlısı': 'Quince dessert', 'Sütlaç': 'Rice pudding', 'İrmik helvası': 'Semolina helva', 'Portakal': 'Oranges', 'Kabak tatlısı': 'Pumpkin dessert',
    'Zeytinyağlı enginar': 'Artichokes in olive oil', 'Taze bakla': 'Fresh broad beans', 'Kuzu tandır': 'Slow-roast lamb', 'Ebegümeci kavurma': 'Sautéed mallow', 'Arapsaçı': 'Wild fennel', 'Şevketibostan': 'Blessed thistle', 'Radika salatası ile köfte': 'Meatballs with dandelion salad', 'Kuşkonmaz': 'Asparagus', 'Zeytinyağlı börülce': 'Black-eyed peas in olive oil', 'Otlu börek': 'Wild herb börek', 'Fırında barbunya': 'Baked red mullet', 'Yeşil salata': 'Green salad', 'Turp otu salatası': 'Wild radish salad', 'Semizotu salatası': 'Purslane salad', 'Muhallebi': 'Milk pudding', 'Çilek': 'Strawberries', 'Revani': 'Revani', 'Erik': 'Plums',
    'Zeytinyağlı taze fasulye': 'Green beans in olive oil', 'İmam bayıldı': 'İmam bayıldı', 'Karnıyarık': 'Aubergines stuffed with meat', 'Biber dolması': 'Stuffed peppers', 'Kabak çiçeği dolması': 'Stuffed courgette flowers', 'Barbunya pilaki': 'Borlotti beans in olive oil', 'Izgara sardalye': 'Grilled sardines', 'Bamya': 'Okra', 'Türlü': 'Mixed vegetable stew', 'Kabak mücver': 'Courgette fritters', 'Izgara köfte': 'Grilled meatballs', 'Çoban salatası': "Shepherd's salad", 'Piyaz': 'Bean salad', 'Karpuz': 'Watermelon', 'Kavun': 'Melon', 'İncir': 'Figs', 'Keşkül': 'Almond pudding', 'Üzüm': 'Grapes',
    'Etli bamya': 'Okra with meat', 'Etli kuru fasulye': 'White beans with meat', 'Mantar sote': 'Sautéed mushrooms', 'Patlıcan musakka': 'Aubergine moussaka', 'Fırında palamut': 'Baked bonito', 'Ispanak yemeği': 'Spinach stew', 'Lahana dolması': 'Stuffed cabbage', 'Kabak yemeği': 'Courgette stew', 'Tavuk sote': 'Sautéed chicken', 'Mevsim salatası': 'Seasonal salad', 'Nar': 'Pomegranate', 'Aşure': "Noah's pudding"
  };
  var HAVA = { 'Açık': 'Clear', 'Az bulutlu': 'Mostly clear', 'Parçalı bulutlu': 'Partly cloudy', 'Kapalı': 'Overcast', 'Sisli': 'Fog', 'Kırağılı sis': 'Rime fog', 'Hafif çisenti': 'Light drizzle', 'Çisenti': 'Drizzle', 'Yoğun çisenti': 'Heavy drizzle', 'Donan çisenti': 'Freezing drizzle', 'Hafif yağmur': 'Light rain', 'Yağmurlu': 'Rain', 'Kuvvetli yağmur': 'Heavy rain', 'Donan yağmur': 'Freezing rain', 'Hafif kar': 'Light snow', 'Karlı': 'Snow', 'Yoğun kar': 'Heavy snow', 'Kar taneli': 'Snow grains', 'Sağanak': 'Showers', 'Kuvvetli sağanak': 'Heavy showers', 'Kar sağanağı': 'Snow showers', 'Gök gürültülü': 'Thunderstorm', 'Dolulu fırtına': 'Thunderstorm with hail', 'Dolu': 'Hail' };
  var YON = { K: 'N', KD: 'NE', D: 'E', GD: 'SE', G: 'S', GB: 'SW', B: 'W', KB: 'NW' };

  function say(n) { return n.replace(/\./g, ','); } // 1.970 → 1,970
  function cogul(n, tek, cok) { return say(n) + ' ' + (n === '1' ? tek : cok); }
  // Özel sayılar ve tarihler: "Ali Alkış Özel Sayısı 2013", "2026 Temmuz – Eylül", "28 Aralık 2026 Pazartesi"
  var TARIH = new RegExp('^[\\d\\s.,:()–-]*(?:(?:' + Object.keys(AY).join('|') + ')[\\d\\s.,:()–-]*)+$');
  function tarih(s) {
    if (!TARIH.test(s)) return null;
    s = s.replace(/^(\d{4}) (\D+)$/, '$2 $1');
    return s.replace(/[A-Za-zÇĞİÖŞÜçğıöşü]+/g, function (w) { return AY[w]; });
  }
  var KALIP = [
    [/^Bugün (\d+) yaşındasınız\. (.+)$/, function (m) { return 'You are ' + m[1] + ' today. ' + c(m[2]); }],
    [/^Doğum gününüze (\d+) gün var\. Şimdiden kutlar, (.+)$/, function (m) { return m[1] + ' days until your birthday. ' + c(m[2]); }],
    [/^Siz doğmadan (\d+) yıl önce\.$/, function (m) { return cogul(m[1], 'year', 'years') + ' before you were born.'; }],
    [/^Siz (\d+) yaşınızdayken\.$/, function (m) { return 'When you were ' + m[1] + '.'; }],
    [/^\d{1,3}(?:\.\d{3})+$/, function (m) { return say(m[0]); }],
    [/^← (.+)$/, function (m) { return '← ' + c(m[1]); }],
    [/^(.+) →$/, function (m) { return c(m[1]) + ' →'; }],
    [/^(.+) kapağı$/, function (m) { return c(m[1]) + ' cover'; }],
    [/^(.+) Özel Sayı(?:sı)?( \d{4})?$/, function (m) { return 'Special Issue: ' + m[1] + (m[2] ? ',' + m[2] : ''); }],
    [/^(.+) Anısına( \d{4})?$/, function (m) { return 'In Memory of ' + m[1] + (m[2] ? ',' + m[2] : ''); }],
    [/^Sayı ?([\d–-]*)$/, function (m) { return m[1] ? (/\D/.test(m[1]) ? 'Issues ' : 'Issue ') + m[1] : 'Issue'; }],
    [/^s\. (.+)$/, function (m) { return 'p. ' + m[1]; }],
    [/^(Sayı [\d–-]+), (.+)$/, function (m) { return c(m[1]) + ', ' + c(m[2]); }],
    [/^(sayfa|Sayfa|fotoğraf|Fotoğraf|dergi sayfa) (\d+)$/, function (m) { return { sayfa: 'page', Sayfa: 'Page', 'fotoğraf': 'photograph', 'Fotoğraf': 'Photograph', 'dergi sayfa': 'magazine page' }[m[1]] + ' ' + m[2]; }],
    [/^(\d+) sayfa$/, function (m) { return cogul(m[1], 'page', 'pages'); }],
    [/^(\d+) kez$/, function (m) { return cogul(m[1], 'match', 'matches'); }],
    [/^(\d+) işaret$/, function (m) { return cogul(m[1], 'mark', 'marks'); }],
    [/^(\d+) not$/, function (m) { return cogul(m[1], 'note', 'notes'); }],
    [/^(\d+) (fotoğraf|gravür|harita|panorama)$/, function (m) { var a = { 'fotoğraf': 'photograph', 'gravür': 'engraving', harita: 'map', panorama: 'panorama' }[m[2]]; return cogul(m[1], a, a + 's'); }],
    [/^(Fotoğraflar|Gravürler|Haritalar|Panoramalar) \((\d+)\)$/, function (m) { return c(m[1]) + ' (' + m[2] + ')'; }],
    [/^([\d.]+) makale$/, function (m) { return cogul(m[1], 'article', 'articles'); }],
    [/^(\d+) sayı$/, function (m) { return cogul(m[1], 'issue', 'issues'); }],
    [/^(\d+) sayı, (\d+) sayfa$/, function (m) { return m[1] + ' issues, ' + m[2] + ' pages'; }],
    [/^(\d+) sayının tümü$/, function (m) { return 'All ' + m[1] + ' issues'; }],
    [/^2003'ten bu yana$/, function () { return 'Since 2003'; }],
    [/^İlk (\d+) sayı, tam metin$/, function (m) { return 'First ' + m[1] + ' issues, full text'; }],
    [/^özgün makale\. Bir kelime yazın; başlıkta ya da yazar adında geçen makaleler hemen listelenir\. İlk (\d+) sayıda kelime metnin içinde de aranır\.$/, function (m) { return 'original articles. Type a word to list the articles with that word in the title or author name. In the first ' + m[1] + ' issues the full Turkish text is searched too.'; }],
    [/^(\d{4} .+) – (\d{4} .+)$/, function (m) { var a = tarih(m[1]), b = tarih(m[2]); return a && b ? a + ' – ' + b : null; }],
    [/^(Tam metni oku|Sayıyı aç)(?:, s\. (.+))?$/, function (m) { return (m[1] === 'Sayıyı aç' ? 'Open issue' : 'Read full text') + (m[2] ? ', p. ' + m[2] : ''); }],
    [/^Daha fazla göster \(([\d.]+) kaldı\)$/, function (m) { return 'Show more (' + say(m[1]) + ' left)'; }],
    [/^tam metinde ([\d.]+) sayfa$/, function (m) { return cogul(m[1], 'page', 'pages') + ' in the full text'; }],
    [/^İlk (\d+) sayının tam metninde (?:([\d.]+) sayfada geçiyor|bulunamadı)$/, function (m) { return m[2] ? 'Found on ' + cogul(m[2], 'page', 'pages') + ' in the full Turkish text of the first ' + m[1] + ' issues' : 'Not found in the full Turkish text of the first ' + m[1] + ' issues'; }],
    [/^(\d+) yerde geçiyor$/, function (m) { return 'Found in ' + cogul(m[1], 'place', 'places'); }],
    [/^“(.+)” (\d+) sayfada, (\d+) kez geçiyor\.$/, function (m) { return '“' + m[1] + '”: ' + cogul(m[3], 'match', 'matches') + ' on ' + cogul(m[2], 'page', 'pages') + '.'; }],
    [/^“(.+)” bu sayıda bulunamadı\.$/, function (m) { return '“' + m[1] + '” was not found in this issue.'; }],
    [/^Bütün sayı \((\d+) sayfa\)$/, function (m) { return 'Whole issue (' + cogul(m[1], 'page', 'pages') + ')'; }],
    [/^İndir \((\d+),(\d) MB\)$/, function (m) { return 'Download (' + m[1] + '.' + m[2] + ' MB)'; }],
    [/^Dinle: (.+)$/, function (m) { return 'Listen: ' + m[1]; }],
    [/^Oynat: (.+)$/, function (m) { return 'Play: ' + m[1]; }],
    [/^(.+) dergi okuyucu$/, function (m) { return c(m[1]) + ' magazine reader'; }],
    [/^Yazar, "Yazı başlığı", Kuşadası Yerel Tarih \(KUYETA\), (.+), s\. … , (\S+)\. Kısa alıntılar kaynak gösterilerek serbesttir; tamamını çoğaltmak için$/, function (m) { return 'Author, "Article title", Kuşadası Yerel Tarih (KUYETA), ' + c(m[1]) + ', p. … , ' + m[2] + '. Short quotations are free if the source is given; to reproduce the whole,'; }],
    [/^(Kaynak: )?Kuşadası Yerel Tarih, Sayı (\d+) \(([^)]+)\), arka kapak(?:; (.+))?$/, function (m) { return (m[1] ? 'Source: ' : '') + 'Kuşadası Yerel Tarih, Issue ' + m[2] + ' (' + c(m[3]) + '), back cover' + (m[4] ? '; ' + m[4].replace(/ arşivi$/, ' archive').replace(/ koleksiyonu$/, ' collection') : ''); }],
    [/^— Kaynak: |^Kaynak: /, function (m) { return m[0].replace('Kaynak', 'Source') + c(m.input.slice(m[0].length)); }],
    [/^(.+) sayımız çıktı$/, function (m) { var t = tarih(m[1]); return t ? 'Our ' + t + ' issue is out' : null; }],
    [/^Dergimizin ([\d -]+)\. sayısı çıktı\.( Yeni sayımızı edinmek için bizimle iletişime geçebilirsiniz\.)?$/, function (m) { return (/-/.test(m[1]) ? 'Issues ' : 'Issue ') + m[1] + ' of our magazine ' + (/-/.test(m[1]) ? 'are' : 'is') + ' out.' + (m[2] ? ' To get a copy, please contact us.' : ''); }],
    [/^Görünüm: (.+)\. Değiştirmek için açın$/, function (m) { return 'Theme: ' + c(m[1]) + '. Open to change'; }],
    [/^(.+), ayın %(\d+)'i aydınlık\. Gün doğumu ([\d.]+), gün batımı ([\d.]+)\. Ay takvimi için tıklayın\.$/, function (m) { return c(m[1]) + ', ' + m[2] + '% of the moon is lit. Sunrise ' + m[3] + ', sunset ' + m[4] + '. Click for the calendar.'; }],
    [/^(Gün doğumu|Gün batımı) ([\d.]+)$/, function (m) { return (m[1] === 'Gün doğumu' ? 'Sunrise ' : 'Sunset ') + m[2]; }],
    [/^(Yeni Ay|İlk Dördün|Dolunay|Son Dördün) ([\d.]+)$/, function (m) { return c(m[1]) + ' ' + m[2]; }],
    [/^(Ramazan|Kurban) Bayramı (\d)\. gün$/, function (m) { return c(m[1] + ' Bayramı') + ', day ' + m[2]; }],
    [/^Notu sil: (.+)$/, function (m) { return 'Delete note: ' + m[1]; }],
    [/^Yedek dosyası indirildi: (.+)$/, function (m) { return 'Backup file downloaded: ' + m[1]; }],
    [/^(\d+) not geri yüklendi\.$/, function (m) { return cogul(m[1], 'note', 'notes') + ' restored.'; }],
    [/^(Bu cihazda ya da tarayıcıda Türkçe ses bulunamadı|Bu tarayıcı sesli okumayı desteklemiyor)/, function (m) { return m[1].indexOf('cihazda') > -1 ? 'No Turkish voice was found on this device or browser, so the text cannot be read aloud. Add a Turkish voice in the device settings and refresh the page.' : 'This browser does not support reading aloud. Try another browser.'; }],
    [/^Kuşadası, (\d.+)$/, function (m) { return 'Kuşadası, ' + c(m[1]); }],
    [/^hissedilen (.+)$/, function (m) { return 'feels like ' + m[1]; }],
    [/^nem %(\d+)$/, function (m) { return 'humidity ' + m[1] + '%'; }],
    [/^rüzgâr ([KDGB]{1,2}) (.+)$/, function (m) { return 'wind ' + YON[m[1]] + ' ' + m[2]; }],
    [/^(.+?) (−?\d+° \/ −?\d+°)$/, function (m) { return HAVA[m[1]] ? HAVA[m[1]] + ' ' + m[2] : null; }]
  ];
  var MKALIP = [
    [/^(Kasım|Hızır) (\d+)$/, function (m) { return m[1] + ' day ' + m[2]; }],
    [/^Rumî (.+)$/, function (m) { return 'Rumi ' + m[1]; }],
    [/^(Zemheri|Hamsin) (\d+)\. gün$/, function (m) { return m[1] + ', day ' + m[2]; }],
    [/^Sıradaki (.+?): (.+)$/, function (m) { return 'Next, ' + tarih(m[1]) + ': ' + (MAARIF[m[2]] || m[2]); }]
  ];
  function kalipla(s, l) {
    for (var i = 0; i < l.length; i++) { var m = l[i][0].exec(s), r = m && l[i][1](m); if (r != null) return r; }
    return null;
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  // Bilinmeyen yazıda null
  function bul(s) {
    if (has(SOZ, s)) return SOZ[s];
    if (has(HAVA, s)) return HAVA[s];
    var t = tarih(s);
    if (t) return t;
    if (s.indexOf(' · ') > -1) {
      var degisti = false, p = s.split(' · ').map(function (x) { var y = bul(x); if (y != null) degisti = true; return y == null ? x : y; });
      return degisti ? p.join(' · ') : null;
    }
    if ((t = kalipla(s, KALIP)) != null) return t;
    if (s.indexOf(', ') > -1) { // hepsi biliniyorsa: "1 Ocak, Yılbaşı, 2 not"
      var l = s.split(', ').map(bul);
      if (l.every(function (x) { return x != null; })) return l.join(', ');
    }
    return null;
  }
  function c(s) { var r = bul(s); return r == null ? s : r; }
  // Kenar boşluklarını ve baştaki/sondaki "·" işaretini koruyarak çevirir
  function cevir(ham, maarif) {
    var m = /^([\s·]*)([\s\S]*?)([\s·]*)$/.exec(ham);
    if (!m[2] || !/[A-Za-zÇĞİÖŞÜçğıöşü]|\d\.\d{3}/.test(m[2])) return ham;
    var s = m[2].replace(/\s+/g, ' '), r = null;
    if (maarif) r = has(MAARIF, s) ? MAARIF[s] : kalipla(s, MKALIP); else r = bul(s);
    if (r == null) return ham;
    return (r[0] === '.' ? m[1].replace(/\s+$/, '') : m[1]) + r + m[3];
  }
  window.kuyetaCevir = function (s) { return cevir(s); };

  // Kişilerin ve derginin kendi yazıları: olduğu gibi kalır
  var ATLA = '.sesli h2,.sesli p>span:first-child,.atif em,script,style,datalist,mark,.metin,#gor-metin>p:not(.gor-bos),#gor-metin>h3,.makale h2,.yazar-link,.icindekiler li>a,.icindekiler li>span:first-child,#sk-icindekiler li>a,.bul>span,.olaylar li,.h-not,.notlar li label,.video strong,.dil-btn';
  var NITELIK = ['title', 'aria-label', 'placeholder', 'alt'];
  // Makale, video ve olay adları: karşılıkları ceviri-en/ içindeki listelerden, gerektiğinde yüklenir
  var LISTE = [['.sesli h2,.icindekiler li>a,.icindekiler li>span:first-child,#sk-icindekiler:not([data-asil]) li>a', 'basliklar.json'], ['.video strong,.olaylar li', 'adlar.json']], yuklenen = {};
  window.kuyetaAdlar = function (dosya) {
    return yuklenen[dosya] = yuklenen[dosya] || fetch(KOK + 'ceviri-en/' + dosya).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
  };
  function adi(n, e) {
    LISTE.forEach(function (x) {
      if (!e.closest(x[0])) return;
      if (e.closest('.olaylar b')) { // "27 Ağustos 1922", "MÖ 27 Ağustos 479"
        var g = n.data.trim(), mo = /^MÖ /.test(g), y = tarih(g.replace(/^MÖ /, ''));
        if (y) n.data = y + (mo ? ' BC' : '');
        return;
      }
      window.kuyetaAdlar(x[1]).then(function (d) {
        var k = n.data.trim(), l = d.olay ? (e.closest('.olaylar') ? d.olay : d.video) : d;
        if (!has(l, k)) return;
        n.data = n.data.replace(k, function () { return l[k]; });
        var kap = e.closest('li,.video'), b = kap && kap.querySelector('[data-dinle],.oynat');
        if (b) b.setAttribute('aria-label', (b.matches('.oynat') ? 'Play: ' : 'Listen: ') + l[k]);
      });
    });
  }
  function yaziyi(n) {
    var e = n.parentElement;
    if (!e || !n.data.trim()) return;
    if (e.closest(ATLA)) return adi(n, e);
    var y = cevir(n.data, !!e.closest('.maarif'));
    if (y !== n.data) n.data = y;
  }
  function niteligi(e, ad) {
    var d = e.getAttribute(ad);
    if (!d || e.closest('.dil-btn')) return;
    var y = cevir(d, !!e.closest('.maarif'));
    if (y !== d) e.setAttribute(ad, y);
  }
  function agac(n) {
    if (n.nodeType === 3) return yaziyi(n);
    if (n.nodeType !== 1) return;
    NITELIK.forEach(function (a) { niteligi(n, a); });
    var g = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), x, l = [];
    while ((x = g.nextNode())) l.push(x);
    l.forEach(function (y) { if (y.nodeType === 3) yaziyi(y); else NITELIK.forEach(function (a) { if (y.hasAttribute(a)) niteligi(y, a); }); });
  }
  new MutationObserver(function (l) {
    l.forEach(function (d) {
      if (d.type === 'characterData') yaziyi(d.target);
      else if (d.type === 'attributes') niteligi(d.target, d.attributeName);
      else d.addedNodes.forEach(agac);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NITELIK });
})();
