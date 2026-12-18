import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Grid2x2, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';

type LayoutMode = 'a4-fit' | '2-up' | '4-up';

export const PdfNupTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [mode, setMode] = useState<LayoutMode>('2-up');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setSuccess(null);
    setFile(f);
    setBytes(await readFileAsArrayBuffer(f));
  };

  const handleProcess = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setError(null);
    setSuccess(null);

    try {
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();
      const embeddedPages = await outDoc.embedPdf(srcDoc, srcDoc.getPageIndices());

      const A4_W = 595.28;
      const A4_H = 841.89;
      const margin = 20;

      if (mode === 'a4-fit') {
        for (const ep of embeddedPages) {
          const page = outDoc.addPage([A4_W, A4_H]);
          const scale = Math.min(
            (A4_W - margin * 2) / ep.width,
            (A4_H - margin * 2) / ep.height
          );
          const w = ep.width * scale;
          const h = ep.height * scale;
          page.drawPage(ep, {
            x: (A4_W - w) / 2,
            y: (A4_H - h) / 2,
            width: w,
            height: h,
          });
        }
      } else if (mode === '2-up') {
        // Landscape A4 with 2 pages side by side
        const pageW = A4_H;
        const pageH = A4_W;
        const slotW = (pageW - margin * 3) / 2;
        const slotH = pageH - margin * 2;

        for (let i = 0; i < embeddedPages.length; i += 2) {
          const page = outDoc.addPage([pageW, pageH]);
          for (let j = 0; j < 2 && i + j < embeddedPages.length; j++) {
            const ep = embeddedPages[i + j];
            const scale = Math.min(slotW / ep.width, slotH / ep.height);
            const w = ep.width * scale;
            const h = ep.height * scale;
            const slotX = margin + j * (slotW + margin);
            page.drawPage(ep, {
              x: slotX + (slotW - w) / 2,
              y: margin + (slotH - h) / 2,
              width: w,
              height: h,
            });
          }
        }
      } else {
        // Portrait A4 with 2x2 grid (4 pages per sheet)
        const slotW = (A4_W - margin * 3) / 2;
        const slotH = (A4_H - margin * 3) / 2;

        for (let i = 0; i < embeddedPages.length; i += 4) {
          const page = outDoc.addPage([A4_W, A4_H]);
          for (let j = 0; j < 4 && i + j < embeddedPages.length; j++) {
            const ep = embeddedPages[i + j];
            const col = j % 2;
            const row = Math.floor(j / 2); // 0 top, 1 bottom
            const scale = Math.min(slotW / ep.width, slotH / ep.height);
            const w = ep.width * scale;
            const h = ep.height * scale;
            const slotX = margin + col * (slotW + margin);
            const slotY = row === 0 ? A4_H - margin - slotH : margin;
            page.drawPage(ep, {
              x: slotX + (slotW - w) / 2,
              y: slotY + (slotH - h) / 2,
              width: w,
              height: h,
            });
          }
        }
      }

      const outBytes = await outDoc.save({ useObjectStreams: true });
      downloadUint8Array(outBytes, `${stripExtension(file.name)}-${mode}.pdf`);
      setSuccess(`Yeni düzen (${mode}) uygulandı — ${outDoc.getPageCount()} sayfa indirildi.`);
    } catch (err) {
      setError(`Hata: ${err instanceof Error ? err.message : 'İşlem başarısız'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Düzenlemek istediğiniz PDF dosyasını seçin'}
        subtitle="Kağıt tasarrufu için 2'li / 4'lü yazdırma düzeni veya standart A4 boyutlandırma"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      {file && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: '2-up' as LayoutMode, title: '2-Up (Yan Yana 2 Sayfa)', desc: 'Yatay A4 üzerine 2 sayfa — sunum/not yazdırma için ideal.' },
              { id: '4-up' as LayoutMode, title: '4-Up (2×2 Dörtlü Düzen)', desc: 'Dikey A4 üzerine 4 sayfa — %75 kağıt tasarrufu.' },
              { id: 'a4-fit' as LayoutMode, title: 'Standart A4 Boyutlandır', desc: 'Farklı boyutlu tüm sayfaları temiz A4 standardına getir.' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setMode(opt.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === opt.id
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{opt.title}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
              </button>
            ))}
          </div>

          <button
            onClick={handleProcess}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Grid2x2 className="h-4 w-4" />}
            {busy ? 'Oluşturuluyor...' : 'Uygula ve İndir'}
            {!busy && <Download className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
};
