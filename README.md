# OfisPak Studio — Ücretsiz PDF & Ofis Dosya Stüdyosu

**OfisPak Studio**, ücretli online PDF sitelerine (iLovePDF, Smallpdf, Adobe Online vb.) güçlü bir alternatif olarak geliştirilmiş, **%100 tarayıcı tabanlı**, reklamsız, sınırsız ve gizlilik odaklı bir ofis dosya dönüştürme ve düzenleme paketidir.

> **Gizlilik Garantisi:** Tüm PDF, Word, Excel, görsel ve OCR işlemleri tamamen kendi tarayıcınızda (WebAssembly / JavaScript) çalışır. Dosyalarınız hiçbir sunucuya yüklenmez.

## İçerdiği 26 Profesyonel Araç

### PDF Düzenleme
- **PDF Birleştir:** Sürükle-sırala ve sayfa aralığı seçerek tek PDF yapma
- **PDF Böl & Ayıkla:** Belirli sayfaları çıkarma, her N sayfada bölme veya tüm sayfaları ZIP yapma
- **Görsel Sayfa Düzenleyici:** Thumbnail önizleme ile sırala, 90° döndür, çoğalt, boş A4 ekle veya sil
- **PDF Sıkıştır:** Kayıpsız, Dengeli ve Maksimum sıkıştırma + tasarruf yüzdesi
- **Sayfa Boyutlandır & N-Up:** 2-Up, 4-Up yazdırma düzeni veya standart A4 boyutlandırma

### İmza & Güvenlik
- **PDF İmzala & Kaşe Ekle:** Çizim, yazılı imza veya şeffaf PNG şirket kaşesini canlı önizleme üzerinde yerleştirme
- **Filigran Ekle:** Türkçe karakter destekli (Lato TTF) metin ve döşeme filigranı
- **Sayfa Numarası Ekle:** 6 konum, özel format (`Sayfa {n} / {total}`), kapak atlama
- **PDF Sansürle (KVKK Karartma):** Hassas bilgileri kalıcı olarak karartır ve alttaki metni yok eder
- **PDF Şifrele & Şifre Kaldır:** Parola koruması ve yazdırma/kopyalama izin yönetimi
- **Metadata Düzenle & Temizle:** Yazar/başlık bilgilerini düzenleme veya gizlilik için sıfırlama
- **İki PDF Karşılaştır:** Yan yana görsel + satır bazlı metin fark analizi

### Dönüştürücüler & Ofis Belgeleri
- **PDF → Görsel (PNG/JPG/WebP)** & **Görsel → PDF**
- **PDF → Word (.docx) & TXT** & **PDF → PowerPoint (.pptx)**
- **Word (.docx) → PDF / HTML / TXT**
- **Excel, CSV & JSON Dönüştürücü:** XLSX ↔ CSV ↔ JSON ↔ Markdown Tablo ↔ PDF Tablo
- **Markdown / HTML → PDF & Word:** Hazır Türkçe ofis şablonları (Tutanak, Dilekçe, Teklif)

### Görsel, OCR & Ofis Yardımcıları
- **Toplu Görsel Dönüştür & Sıkıştır** (EXIF temizleyici ile)
- **Görsel Düzenleyici & Belge Tarama Filtresi**
- **OCR — Resim & Taranmış PDF Metin Okuma** (Türkçe + İngilizce Tesseract.js)
- **QR Kod Oluşturucu** (URL, Wi-Fi, vCard Kartvizit — PNG & SVG)
- **ZIP Arşiv Oluştur & Aç**
- **Ofis Metin & Veri Araçları** (Türkçe harf dönüşümü, tekrar silme, JSON biçimlendirici, Base64)

## GitHub Pages ile Ücretsiz Canlıya Alma

1. GitHub'da yeni bir repo oluşturun (ör. `ofispak-studio`).
2. Bu klasörde terminali açıp projeyi gönderin:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: OfisPak Studio"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADINIZ/ofispak-studio.git
   git push -u origin main
   ```
3. GitHub repo ayarlarına gidin: **Settings → Pages → Build and deployment → Source: `GitHub Actions`** seçin.
4. Yaklaşık 1 dakika içinde siteniz `https://KULLANICI_ADINIZ.github.io/ofispak-studio/` adresinde kalıcı olarak yayına girer!

## Yerel Geliştirme

```bash
npm install
npm run dev
```
