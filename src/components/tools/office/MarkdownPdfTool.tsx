import React, { useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { Download, FileCode, FileText, Loader2 } from 'lucide-react';
import {
  downloadBlob,
  downloadText,
  downloadUint8Array,
} from '../../../utils/fileHelpers';
import { htmlElementToPdfBytes } from '../../../utils/pdfEngine';

const TEMPLATES: Record<string, string> = {
  tutanak: `# TOPLANTI TUTANAĞI

**Tarih:** ${new Date().toLocaleDateString('tr-TR')}  
**Konu:** Haftalık Proje Değerlendirme Toplantısı  
**Katılımcılar:** Ahmet Yılmaz, Ayşe Demir, Mehmet Kaya

---

## 1. Gündem Maddeleri
1. Q1 hedeflerinin değerlendirilmesi
2. Müşteri geri bildirimlerinin incelenmesi
3. Bütçe ve kaynak planlaması

## 2. Alınan Kararlar
| Sorumlu | Görev | Termin |
| :--- | :--- | :--- |
| Ahmet Yılmaz | Teknik şartnamenin güncellenmesi | 25.12.2026 |
| Ayşe Demir | Tasarım onayının alınması | 28.12.2026 |
| Mehmet Kaya | Tedarikçi tekliflerinin toplanması | 30.12.2026 |

> **Not:** Bir sonraki toplantı gelecek Pazartesi saat 10:00'da yapılacaktır.
`,
  dilekce: `# İLGİLİ MAKAMA

**Tarih:** ${new Date().toLocaleDateString('tr-TR')}  
**Konu:** Yıllık İzin Talebi Hakkında

Kurumunuz bünyesinde görev yapmaktayım. **... / ... / 2026** ile **... / ... / 2026** tarihleri arasında toplam **5 iş günü** yıllık iznimi kullanmak istiyorum.

Gereğini bilgilerinize arz ederim.

---

**Ad Soyad:** ..............................  
**Unvan / Departman:** ..............................  
**İmza:**
`,
  teklif: `# FİYAT TEKLİFİ

**Teklif No:** TKL-2026-001  
**Tarih:** ${new Date().toLocaleDateString('tr-TR')}  
**Geçerlilik Süresi:** 15 İş Günü

| Hizmet / Ürün | Adet | Birim Fiyat | Toplam |
| :--- | :---: | :---: | :---: |
| Kurumsal Danışmanlık | 1 | 25.000 TL | 25.000 TL |
| Yazılım Entegrasyonu | 1 | 40.000 TL | 40.000 TL |
| **Genel Toplam (KDV Hariç)** | | | **65.000 TL** |

**Ödeme Koşulları:** %50 peşin, %50 teslimatta.
`,
};

export const MarkdownPdfTool: React.FC = () => {
  const [content, setContent] = useState(TEMPLATES.tutanak);
  const [title, setTitle] = useState('ofis-belgesi');
  const [busy, setBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const renderedHtml = useMemo(() => {
    const raw = marked.parse(content, { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [content]);

  const exportPdf = async () => {
    if (!previewRef.current) return;
    setBusy(true);
    try {
      const pdfBytes = await htmlElementToPdfBytes(previewRef.current, { marginMm: 15, scale: 2 });
      downloadUint8Array(pdfBytes, `${title || 'belge'}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const exportDocx = async () => {
    const lines = content.split('\n');
    const doc = new Document({
      sections: [
        {
          children: lines.map(
            (line) =>
              new Paragraph({
                children: [
                  new TextRun({
                    text: line.replace(/^#+\s*/, '').replace(/\*\*/g, ''),
                    bold: line.startsWith('#') || line.startsWith('**'),
                    size: line.startsWith('# ') ? 32 : line.startsWith('## ') ? 26 : 22,
                    font: 'Calibri',
                  }),
                ],
                spacing: { after: 100 },
              })
          ),
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${title || 'belge'}.docx`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Hazır Şablonlar:</span>
          <button
            onClick={() => setContent(TEMPLATES.tutanak)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Toplantı Tutanağı
          </button>
          <button
            onClick={() => setContent(TEMPLATES.dilekce)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Resmi Dilekçe
          </button>
          <button
            onClick={() => setContent(TEMPLATES.teklif)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Fiyat Teklifi
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Dosya adı"
            className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            onClick={exportPdf}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            PDF İndir
          </button>
          <button
            onClick={exportDocx}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <FileText className="h-3.5 w-3.5" /> Word (.docx)
          </button>
          <button
            onClick={() =>
              downloadText(
                `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>body{font-family:sans-serif;max-width:780px;margin:40px auto;line-height:1.6}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:8px}</style></head><body>${renderedHtml}</body></html>`,
                `${title || 'belge'}.html`,
                'text/html;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileCode className="h-3.5 w-3.5" /> HTML
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">
            Markdown / HTML Editör
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">
            Canlı A4 Belge Önizleme
          </label>
          <div className="h-[465px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div
              ref={previewRef}
              className="doc-preview rounded-lg bg-white p-8 text-slate-900 shadow-xs"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
