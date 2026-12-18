import React, { useState } from 'react';
import { Download, FileArchive, FileImage, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { HorseProgress } from '../../common/HorseProgress';
import {
  downloadAsZip,
  downloadBlob,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../../../utils/pdfEngine';

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
}

export const PdfToImagesTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [scale, setScale] = useState(2);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setBytes(await readFileAsArrayBuffer(f));
    setPages([]);
  };

  const handleConvert = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setProgress(0);
    setPages([]);
    try {
      const doc = await loadPdfJsDocument(bytes);
      const out: RenderedPage[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const canvas = await renderPdfPageToCanvas(doc, i, scale);
        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), format, 0.92)
        );
        const dataUrl = URL.createObjectURL(blob);
        out.push({ pageNumber: i, dataUrl, blob });
        setProgress(Math.round((i / doc.numPages) * 100));
      }
      setPages(out);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadAll = async () => {
    if (!file || pages.length === 0) return;
    const base = stripExtension(file.name);
    await downloadAsZip(
      pages.map((p) => ({
        name: `${base}-sayfa-${String(p.pageNumber).padStart(3, '0')}.${ext}`,
        data: p.blob,
      })),
      `${base}-gorseller.zip`
    );
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Görsele dönüştürmek istediğiniz PDF dosyasını seçin'}
        subtitle="Her sayfayı yüksek çözünürlüklü PNG, JPG veya WebP görsel olarak dışa aktarın"
      />

      {file && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Çıktı Formatı
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="image/png">PNG (Kayıpsız)</option>
              <option value="image/jpeg">JPG (Küçük Boyut)</option>
              <option value="image/webp">WebP (Modern Web)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Çözünürlük
            </label>
            <select
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={1}>Standart (72 DPI)</option>
              <option value={2}>Yüksek Kalite (150 DPI)</option>
              <option value={3}>Ultra HD Baskı (220+ DPI)</option>
            </select>
          </div>

          <button
            onClick={handleConvert}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
            {busy ? `Dönüştürülüyor (%${progress})` : 'Görsellere Çevir'}
          </button>

          {pages.length > 1 && (
            <button
              onClick={handleDownloadAll}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <FileArchive className="h-4 w-4" /> Tümünü ZIP İndir ({pages.length})
            </button>
          )}
        </div>
      )}

      {busy && (
        <HorseProgress progress={progress} label="PDF sayfaları görsellere dönüştürülüyor..." />
      )}

      {pages.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {pages.map((p) => (
            <div
              key={p.pageNumber}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-[3/4] bg-slate-100 p-2 dark:bg-slate-950">
                <img
                  src={p.dataUrl}
                  alt={`Sayfa ${p.pageNumber}`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Sayfa {p.pageNumber}
                </span>
                <button
                  onClick={() =>
                    downloadBlob(
                      p.blob,
                      `${stripExtension(file!.name)}-sayfa-${p.pageNumber}.${ext}`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  <Download className="h-3.5 w-3.5" /> İndir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
