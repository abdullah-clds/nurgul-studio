import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Loader2,
  Trash2,
} from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  formatBytes,
  parsePageRanges,
  readFileAsArrayBuffer,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../../utils/pdfEngine';

interface MergeItem {
  id: string;
  file: File;
  pageCount: number;
  range: string;
  bytes: ArrayBuffer;
  thumb?: string;
}

export const PdfMergeTool: React.FC = () => {
  const [items, setItems] = useState<MergeItem[]>([]);
  const [outputName, setOutputName] = useState('birlestirilmis-belge.pdf');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAddFiles = async (files: File[]) => {
    setError(null);
    setSuccess(null);
    const added: MergeItem[] = [];
    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        continue;
      }
      try {
        const bytes = await readFileAsArrayBuffer(file);
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        let thumb: string | undefined;
        try {
          const pdfJsDoc = await loadPdfJsDocument(bytes);
          thumb = await renderPdfPageToDataUrl(pdfJsDoc, 1, 0.35, 'image/jpeg', 0.72);
        } catch {
          thumb = undefined;
        }
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          pageCount: doc.getPageCount(),
          range: `1-${doc.getPageCount()}`,
          bytes,
          thumb,
        });
      } catch {
        setError(`"${file.name}" okunamadı. Şifreli veya bozuk olabilir.`);
      }
    }
    setItems((prev) => [...prev, ...added]);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Birleştirmek için en az 2 PDF dosyası ekleyin.');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const merged = await PDFDocument.create();
      let totalPages = 0;

      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const indices = item.range.trim()
          ? parsePageRanges(item.range, srcDoc.getPageCount())
          : srcDoc.getPageIndices();
        if (indices.length === 0) continue;
        const copied = await merged.copyPages(srcDoc, indices);
        copied.forEach((p) => merged.addPage(p));
        totalPages += copied.length;
      }

      const outBytes = await merged.save({ useObjectStreams: true });
      const finalName = outputName.endsWith('.pdf') ? outputName : `${outputName}.pdf`;
      downloadUint8Array(outBytes, finalName);
      setSuccess(
        `Başarılı! ${items.length} dosya, toplam ${totalPages} sayfa (${formatBytes(outBytes.length)}) olarak indirildi.`
      );
    } catch (err) {
      setError(`Birleştirme hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        multiple
        onFiles={handleAddFiles}
        compact={items.length > 0}
        title={items.length > 0 ? 'Daha fazla PDF ekleyin' : 'Birleştirilecek PDF dosyalarını bırakın'}
        subtitle="Birden fazla PDF seçebilirsiniz — sıralamayı aşağıdan değiştirebilirsiniz"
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

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Seçili Dosyalar ({items.length}) — Toplam{' '}
              {items.reduce((acc, i) => acc + i.pageCount, 0)} sayfa
            </h3>
            <button
              onClick={() => setItems([])}
              className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
            >
              Tümünü Temizle
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    {idx + 1}
                  </span>
                  {item.thumb ? (
                    <img
                      src={item.thumb}
                      alt={item.file.name}
                      className="h-12 w-9 shrink-0 rounded border border-slate-200 bg-white object-contain shadow-2xs"
                    />
                  ) : (
                    <FileText className="h-5 w-5 shrink-0 text-rose-500" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.pageCount} sayfa • {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Sayfalar:
                    <input
                      type="text"
                      value={item.range}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id ? { ...x, range: e.target.value } : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      placeholder="1-5"
                    />
                  </label>

                  <button
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-700"
                    title="Yukarı Taşı"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-700"
                    title="Aşağı Taşı"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20"
                    title="Kaldır"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex-1 min-w-[200px] max-w-sm">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Çıktı Dosya Adı
              </label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <button
              onClick={handleMerge}
              disabled={busy || items.length < 2}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {busy ? 'Birleştiriliyor...' : 'PDF Birleştir ve İndir'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
