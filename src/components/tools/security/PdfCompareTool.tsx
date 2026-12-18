import React, { useState } from 'react';
import { GitCompare, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { readFileAsArrayBuffer } from '../../../utils/fileHelpers';
import {
  extractTextFromPdf,
  loadPdfJsDocument,
  renderPdfPageToDataUrl,
} from '../../../utils/pdfEngine';

interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

function computeLineDiff(aText: string, bText: string): DiffLine[] {
  const aLines = aText.split('\n').map((s) => s.trim()).filter(Boolean);
  const bLines = bText.split('\n').map((s) => s.trim()).filter(Boolean);
  const setA = new Set(aLines);
  const setB = new Set(bLines);

  const result: DiffLine[] = [];
  for (const line of aLines) {
    if (!setB.has(line)) result.push({ type: 'removed', text: line });
    else result.push({ type: 'same', text: line });
  }
  for (const line of bLines) {
    if (!setA.has(line)) result.push({ type: 'added', text: line });
  }
  return result;
}

export const PdfCompareTool: React.FC = () => {
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [bytesA, setBytesA] = useState<ArrayBuffer | null>(null);
  const [bytesB, setBytesB] = useState<ArrayBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [pageIdx, setPageIdx] = useState(1);
  const [maxPages, setMaxPages] = useState(0);
  const [imgA, setImgA] = useState<string | null>(null);
  const [imgB, setImgB] = useState<string | null>(null);
  const [diffLines, setDiffLines] = useState<DiffLine[]>([]);
  const [onlyChanges, setOnlyChanges] = useState(true);

  const runCompare = async (
    bufA: ArrayBuffer,
    bufB: ArrayBuffer,
    targetPage = 1
  ) => {
    setBusy(true);
    try {
      const [docA, docB] = await Promise.all([
        loadPdfJsDocument(bufA),
        loadPdfJsDocument(bufB),
      ]);
      setMaxPages(Math.max(docA.numPages, docB.numPages));

      const [urlA, urlB] = await Promise.all([
        targetPage <= docA.numPages
          ? renderPdfPageToDataUrl(docA, targetPage, 1.1, 'image/jpeg', 0.82)
          : Promise.resolve(null),
        targetPage <= docB.numPages
          ? renderPdfPageToDataUrl(docB, targetPage, 1.1, 'image/jpeg', 0.82)
          : Promise.resolve(null),
      ]);
      setImgA(urlA);
      setImgB(urlB);

      const [textA, textB] = await Promise.all([
        extractTextFromPdf(bufA),
        extractTextFromPdf(bufB),
      ]);
      const pA = textA[targetPage - 1]?.text || '';
      const pB = textB[targetPage - 1]?.text || '';
      setDiffLines(computeLineDiff(pA, pB));
    } finally {
      setBusy(false);
    }
  };

  const handleCompareClick = () => {
    if (bytesA && bytesB) {
      setPageIdx(1);
      runCompare(bytesA, bytesB, 1);
    }
  };

  const changePage = (next: number) => {
    setPageIdx(next);
    if (bytesA && bytesB) runCompare(bytesA, bytesB, next);
  };

  const visibleDiff = onlyChanges
    ? diffLines.filter((d) => d.type !== 'same')
    : diffLines;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <FileDropzone
          accept=".pdf,application/pdf"
          compact
          onFiles={async (fs) => {
            setFileA(fs[0]);
            setBytesA(await readFileAsArrayBuffer(fs[0]));
          }}
          title={fileA ? `Eski Versiyon: ${fileA.name}` : '1. PDF (Eski / Orijinal Versiyon)'}
          subtitle="Karşılaştırılacak ilk PDF dosyasını seçin"
        />
        <FileDropzone
          accept=".pdf,application/pdf"
          compact
          onFiles={async (fs) => {
            setFileB(fs[0]);
            setBytesB(await readFileAsArrayBuffer(fs[0]));
          }}
          title={fileB ? `Yeni Versiyon: ${fileB.name}` : '2. PDF (Yeni / Revize Versiyon)'}
          subtitle="Karşılaştırılacak ikinci PDF dosyasını seçin"
        />
      </div>

      {bytesA && bytesB && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCompareClick}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitCompare className="h-4 w-4" />}
            Karşılaştırmayı Başlat
          </button>

          {maxPages > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => changePage(Math.max(1, pageIdx - 1))}
                disabled={pageIdx <= 1 || busy}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
              >
                Önceki Sayfa
              </button>
              <span className="text-xs font-bold">
                Sayfa {pageIdx} / {maxPages}
              </span>
              <button
                onClick={() => changePage(Math.min(maxPages, pageIdx + 1))}
                disabled={pageIdx >= maxPages || busy}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
              >
                Sonraki Sayfa
              </button>
            </div>
          )}
        </div>
      )}

      {(imgA || imgB) && (
        <div className="space-y-6">
          {/* Side by side visual */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-xs font-bold text-rose-600 dark:text-rose-400">
                1. Belge — Sayfa {pageIdx}
              </p>
              {imgA ? (
                <img src={imgA} alt="PDF A" className="w-full rounded border border-slate-200" />
              ) : (
                <div className="py-20 text-center text-xs text-slate-400">Bu sayfa 1. belgede yok</div>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                2. Belge — Sayfa {pageIdx}
              </p>
              {imgB ? (
                <img src={imgB} alt="PDF B" className="w-full rounded border border-slate-200" />
              ) : (
                <div className="py-20 text-center text-xs text-slate-400">Bu sayfa 2. belgede yok</div>
              )}
            </div>
          </div>

          {/* Text Diff */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Metin Fark Analizi (Sayfa {pageIdx})
              </h3>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={onlyChanges}
                  onChange={(e) => setOnlyChanges(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Sadece değişen satırları göster
              </label>
            </div>

            {visibleDiff.length === 0 ? (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                Bu sayfada metin farkı tespit edilmedi — iki belge aynı görünüyor.
              </p>
            ) : (
              <div className="max-h-72 space-y-1 overflow-y-auto font-mono text-xs">
                {visibleDiff.map((d, i) => (
                  <div
                    key={i}
                    className={`rounded px-2.5 py-1 ${
                      d.type === 'added'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : d.type === 'removed'
                        ? 'bg-rose-50 text-rose-800 line-through dark:bg-rose-950/50 dark:text-rose-300'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="mr-2 font-bold">
                      {d.type === 'added' ? '+' : d.type === 'removed' ? '-' : ' '}
                    </span>
                    {d.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
