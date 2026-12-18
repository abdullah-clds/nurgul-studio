export type ToolCategory =
  | 'pdf-edit'
  | 'pdf-security'
  | 'pdf-convert'
  | 'office'
  | 'image'
  | 'utilities';

export interface ToolDefinition {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  category: ToolCategory;
  icon: string;
  badge?: string;
  keywords: string[];
}

export const CATEGORIES: {
  id: ToolCategory | 'all';
  label: string;
  color: string;
}[] = [
  { id: 'all', label: 'Tüm Araçlar', color: 'indigo' },
  { id: 'pdf-edit', label: 'PDF Düzenle', color: 'rose' },
  { id: 'pdf-security', label: 'İmza & Güvenlik', color: 'amber' },
  { id: 'pdf-convert', label: 'PDF Dönüştür', color: 'blue' },
  { id: 'office', label: 'Word & Excel', color: 'emerald' },
  { id: 'image', label: 'Görsel Dönüşümleri', color: 'purple' },
  { id: 'utilities', label: 'OCR & Ofis', color: 'cyan' },
];

export const TOOLS: ToolDefinition[] = [
  // PDF Düzenle
  {
    id: 'pdf-merge',
    title: 'PDF Birleştir',
    shortTitle: 'Birleştir',
    description: 'Birden fazla PDF dosyasını sürükleyip sıralayarak tek PDF haline getirin.',
    category: 'pdf-edit',
    icon: 'Layers',
    badge: 'Popüler',
    keywords: ['merge', 'birleştir', 'ekle', 'combine', 'pdf'],
  },
  {
    id: 'pdf-split',
    title: 'PDF Böl & Sayfa Ayıkla',
    shortTitle: 'Böl / Ayıkla',
    description: 'Sayfa aralığına göre bölün, her sayfayı ayrı PDF yapın veya ZIP indirin.',
    category: 'pdf-edit',
    icon: 'Scissors',
    keywords: ['split', 'böl', 'ayır', 'extract', 'sayfa'],
  },
  {
    id: 'pdf-organize',
    title: 'Sayfa Düzenle, Döndür & Sil',
    shortTitle: 'Sayfa Düzenle',
    description: 'Tüm sayfaları önizleyin, sıralamasını değiştirin, 90° döndürün veya silin.',
    category: 'pdf-edit',
    icon: 'LayoutGrid',
    badge: 'Görsel',
    keywords: ['organize', 'rotate', 'döndür', 'sil', 'sırala', 'reorder', 'delete'],
  },
  {
    id: 'pdf-compress',
    title: 'PDF Sıkıştır',
    shortTitle: 'Sıkıştır',
    description: 'Büyük PDF dosyalarının boyutunu akıllı sıkıştırma ile küçültün.',
    category: 'pdf-edit',
    icon: 'Minimize2',
    badge: 'Popüler',
    keywords: ['compress', 'sıkıştır', 'küçült', 'mb', 'optimize'],
  },
  {
    id: 'pdf-nup',
    title: 'Sayfa Boyutlandır & N-Up',
    shortTitle: 'N-Up / A4',
    description: 'Tek sayfaya 2 veya 4 sayfa yerleştirin (N-Up) ya da tüm sayfaları A4 yapın.',
    category: 'pdf-edit',
    icon: 'Grid2x2',
    keywords: ['nup', '2-up', '4-up', 'a4', 'resize', 'boyutlandır', 'yazdır'],
  },

  // İmza & Güvenlik
  {
    id: 'pdf-sign',
    title: 'PDF İmzala & Kaşe Ekle',
    shortTitle: 'İmzala & Kaşe',
    description: 'El yazısı imza çizin veya PNG kaşe yükleyip PDF üzerinde istediğiniz yere yerleştirin.',
    category: 'pdf-security',
    icon: 'PenTool',
    badge: 'Pro',
    keywords: ['sign', 'imza', 'kaşe', 'stamp', 'paraf'],
  },
  {
    id: 'pdf-watermark',
    title: 'Filigran Ekle',
    shortTitle: 'Filigran',
    description: 'Türkçe karakter destekli metin veya logo filigranı tüm sayfalara ekleyin.',
    category: 'pdf-security',
    icon: 'Stamp',
    keywords: ['watermark', 'filigran', 'gizli', 'taslak', 'logo'],
  },
  {
    id: 'pdf-page-numbers',
    title: 'Sayfa Numarası Ekle',
    shortTitle: 'Sayfa No',
    description: '6 farklı konum ve özel formatla (Sayfa 1 / 10) otomatik numaralandırma.',
    category: 'pdf-security',
    icon: 'Hash',
    keywords: ['page number', 'sayfa numarası', 'numaralandır', 'footer'],
  },
  {
    id: 'pdf-redact',
    title: 'PDF Sansürle (Karartma)',
    shortTitle: 'Sansürle',
    description: 'TC Kimlik, IBAN veya gizli bilgileri kalıcı olarak karartın — kopyalanamaz.',
    category: 'pdf-security',
    icon: 'EyeOff',
    badge: 'Güvenli',
    keywords: ['redact', 'sansür', 'karart', 'gizle', 'kvkk', 'tc'],
  },
  {
    id: 'pdf-protect',
    title: 'PDF Şifrele (Parola Koru)',
    shortTitle: 'Şifrele',
    description: 'PDF dosyalarınıza açılış parolası ve yazdırma/kopyalama kısıtlaması ekleyin.',
    category: 'pdf-security',
    icon: 'Lock',
    keywords: ['protect', 'encrypt', 'şifrele', 'parola', 'kilit'],
  },
  {
    id: 'pdf-unlock',
    title: 'PDF Şifre Kaldır',
    shortTitle: 'Şifre Kaldır',
    description: 'Parolasını bildiğiniz şifreli PDF dosyasının kilidini kalıcı olarak kaldırın.',
    category: 'pdf-security',
    icon: 'Unlock',
    keywords: ['unlock', 'decrypt', 'şifre kaldır', 'kilit aç'],
  },
  {
    id: 'pdf-metadata',
    title: 'Metadata Düzenle & Temizle',
    shortTitle: 'Metadata',
    description: 'PDF başlık, yazar, konu bilgilerini düzenleyin veya gizlilik için tek tıkla silin.',
    category: 'pdf-security',
    icon: 'FileSearch',
    keywords: ['metadata', 'yazar', 'özellikler', 'temizle', 'gizlilik'],
  },
  {
    id: 'pdf-compare',
    title: 'İki PDF Karşılaştır',
    shortTitle: 'Karşılaştır',
    description: 'İki sözleşme veya belge versiyonunu yan yana görsel ve metin farkıyla karşılaştırın.',
    category: 'pdf-security',
    icon: 'GitCompare',
    badge: 'Yeni',
    keywords: ['compare', 'diff', 'karşılaştır', 'fark', 'sözleşme'],
  },

  // PDF Dönüştür
  {
    id: 'pdf-to-images',
    title: 'PDF → Görsel (PNG/JPG)',
    shortTitle: 'PDF → Görsel',
    description: 'PDF sayfalarını yüksek çözünürlüklü PNG, JPG veya WebP görsellere çevirin.',
    category: 'pdf-convert',
    icon: 'FileImage',
    keywords: ['pdf to png', 'pdf to jpg', 'görsel', 'resim', 'çevir'],
  },
  {
    id: 'images-to-pdf',
    title: 'Görsel → PDF',
    shortTitle: 'Görsel → PDF',
    description: 'JPG, PNG, WebP fotoğraflarını sıralayıp tek bir A4 veya tam boyut PDF yapın.',
    category: 'pdf-convert',
    icon: 'Images',
    badge: 'Popüler',
    keywords: ['jpg to pdf', 'png to pdf', 'fotoğraf', 'resimden pdf'],
  },
  {
    id: 'pdf-to-word',
    title: 'PDF → Word (.docx) & TXT',
    shortTitle: 'PDF → Word',
    description: 'PDF içindeki metinleri sayfa yapısıyla birlikte düzenlenebilir Word (.docx) dosyasına aktarın.',
    category: 'pdf-convert',
    icon: 'FileText',
    keywords: ['pdf to word', 'docx', 'metin', 'extract text'],
  },
  {
    id: 'pdf-to-pptx',
    title: 'PDF → PowerPoint (.pptx)',
    shortTitle: 'PDF → Sunum',
    description: 'Her PDF sayfasını yüksek kaliteli bir PowerPoint slaydına (.pptx) dönüştürün.',
    category: 'pdf-convert',
    icon: 'Presentation',
    keywords: ['pdf to pptx', 'powerpoint', 'sunum', 'slayt'],
  },

  // Ofis Belgeleri
  {
    id: 'word-to-pdf',
    title: 'Word (.docx) → PDF & HTML',
    shortTitle: 'Word → PDF',
    description: 'Word belgelerini önizleyin ve anında PDF, HTML veya düz metin olarak dışa aktarın.',
    category: 'office',
    icon: 'FileType',
    keywords: ['word', 'docx', 'pdf', 'html', 'belge'],
  },
  {
    id: 'excel-converter',
    title: 'Excel, CSV & JSON Dönüştürücü',
    shortTitle: 'Excel / CSV',
    description: 'XLSX, XLS, CSV, JSON ve Markdown tabloları arasında anında dönüşüm yapın ve PDF alın.',
    category: 'office',
    icon: 'Table',
    badge: 'Güçlü',
    keywords: ['excel', 'xlsx', 'csv', 'json', 'tablo', 'spreadsheet'],
  },
  {
    id: 'markdown-pdf',
    title: 'Markdown / HTML → PDF & Word',
    shortTitle: 'MD / HTML → PDF',
    description: 'Hazır ofis şablonlarıyla (Tutanak, Dilekçe, Teklif) yazın, PDF veya Word indirin.',
    category: 'office',
    icon: 'FileCode',
    keywords: ['markdown', 'html', 'pdf', 'dilekçe', 'tutanak', 'editör'],
  },

  // Görsel Dönüşümleri
  {
    id: 'image-converter',
    title: 'Toplu Görsel Format Dönüştür',
    shortTitle: 'Format Dönüştür',
    description: 'PNG, JPG, WebP, SVG, BMP dosyalarını topluca dönüştürün ve EXIF verilerini temizleyin.',
    category: 'image',
    icon: 'ImageIcon',
    badge: 'Popüler',
    keywords: ['image', 'webp', 'png', 'jpg', 'svg', 'bmp', 'dönüştür', 'toplu'],
  },
  {
    id: 'image-target-compress',
    title: 'Hedef KB/MB Görsel Sıkıştır',
    shortTitle: 'KB Sıkıştır',
    description: 'E-Devlet ve başvuru portalları için görseli otomatik 100 KB / 200 KB / 500 KB altına indirin.',
    category: 'image',
    icon: 'Gauge',
    badge: 'Çok Kullanılan',
    keywords: ['kb', 'mb', 'sıkıştır', 'e-devlet', 'portal', 'compress', 'küçült'],
  },
  {
    id: 'image-resize',
    title: 'Görsel Boyutlandır (Vesikalık/px)',
    shortTitle: 'Boyutlandır',
    description: 'Vesikalık, biyometrik, 16:9 sunum, kare profil veya özel piksel ölçülerine getirin.',
    category: 'image',
    icon: 'Maximize2',
    keywords: ['resize', 'boyutlandır', 'vesikalık', 'biyometrik', 'piksel', 'px'],
  },
  {
    id: 'image-bg-remove',
    title: 'Arka Plan Temizle (Şeffaf PNG)',
    shortTitle: 'Şeffaf PNG',
    description: 'Beyaz kağıttaki imza, şirket kaşesi veya logonun arka planını kaldırıp şeffaf PNG yapın.',
    category: 'image',
    icon: 'Eraser',
    badge: 'Yeni',
    keywords: ['arka plan', 'background', 'şeffaf', 'transparent', 'png', 'imza', 'kaşe', 'logo'],
  },
  {
    id: 'image-merge',
    title: 'Kimlik & Görsel Birleştir (Kolaj)',
    shortTitle: 'Görsel Birleştir',
    description: 'Kimlik ön-arka yüzünü veya çoklu fotoğrafları alt alta / yan yana tek görsel veya A4 PDF yapın.',
    category: 'image',
    icon: 'LayoutPanelLeft',
    badge: 'Pratik',
    keywords: ['kimlik', 'ön arka', 'birleştir', 'kolaj', 'collage', 'yan yana'],
  },
  {
    id: 'image-editor',
    title: 'Görsel Döndür & Belge Tarama',
    shortTitle: 'Görsel Düzenle',
    description: 'Hızlı döndürme, çevirme, parlaklık/kontrast ve siyah-beyaz belge tarama filtresi.',
    category: 'image',
    icon: 'SlidersHorizontal',
    keywords: ['crop', 'rotate', 'filter', 'tarama', 'belge', 'düzelt'],
  },

  // OCR & Ofis Yardımcıları
  {
    id: 'ocr-tool',
    title: 'OCR — Resim/PDF Metin Okuma',
    shortTitle: 'OCR Metin Oku',
    description: 'Taranmış PDF veya belge fotoğraflarındaki Türkçe/İngilizce yazıları metne çevirin.',
    category: 'utilities',
    icon: 'ScanText',
    badge: 'Yapay Zeka',
    keywords: ['ocr', 'taranmış', 'metin oku', 'tesseract', 'fotoğraftan yazı'],
  },
  {
    id: 'qr-generator',
    title: 'QR Kod Oluşturucu',
    shortTitle: 'QR Kod',
    description: 'Link, Wi-Fi, vCard Kartvizit veya IBAN için yüksek çözünürlüklü PNG/SVG QR kod.',
    category: 'utilities',
    icon: 'QrCode',
    keywords: ['qr', 'barkod', 'wifi', 'vcard', 'kartvizit'],
  },
  {
    id: 'zip-tool',
    title: 'ZIP Arşiv Oluştur & Aç',
    shortTitle: 'ZIP Yönetici',
    description: 'Dosyaları tek tıkla ZIP yapın veya mevcut ZIP arşivini açıp içindekileri indirin.',
    category: 'utilities',
    icon: 'FolderArchive',
    keywords: ['zip', 'arşiv', 'sıkıştır', 'unzip', 'çıkar'],
  },
  {
    id: 'text-tools',
    title: 'Ofis Metin & Veri Araçları',
    shortTitle: 'Metin & JSON',
    description: 'Türkçe harf büyütme/küçültme, tekrar silme, kelime sayacı, JSON biçimlendirici & Base64.',
    category: 'utilities',
    icon: 'Wand2',
    keywords: ['metin', 'json', 'base64', 'kelime sayacı', 'büyük harf', 'temizle'],
  },
];
