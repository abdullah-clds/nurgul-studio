import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, FileArchive, Loader2, Scissors } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadAsZip,
  downloadUint8Array,
  formatBytes,
  parsePageRanges,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../../utils/pdfEngine';

type SplitMode = 'extract' | 'every-n' | 'all-single';

export const PdfSplitTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [mode, setMode] = useState<SplitMode>('extract');
  const [rangeText, setRangeText] = useState('1-3');
  const [everyN, setEveryN] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setSuccess(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setFile(f);
      setBytes(buf);
      setPageCount(doc.getPageCount());
      setRangeText(`1-${Math.min(3, doc.getPageCount())}`);
      setThumbs([]);
      loadPdfJsDocument(buf)
        .then(async (pdfJsDoc) => {
          const urls: string[] = [];
          const limit = Math.min(pdfJsDoc.numPages, 24);
          for (let i = 1; i <= limit; i++) {
            urls.push(await renderPdfPageToDataUrl(pdfJsDoc, i, 0.35, 'image/jpeg', 0.72));
          }
          setThumbs(urls);
        })
        .catch(() => {});
    } catch {
      setError('PDF dosyası okunamadı.');
    }
  };

  const handleSplit = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const base = stripExtension(file.name);

      if (mode === 'extract') {
        const indices = parsePageRanges(rangeText, pageCount);
        if (indices.length === 0) {
          setError('Geçerli bir sayfa aralığı girin (ör. 1-3, 5).');
          setBusy(false);
          return;
        }
        const out = await PDFDocument.create();
        const copied = await out.copyPages(srcDoc, indices);
        copied.forEach((p) => out.addPage(p));
        const outBytes = await out.save();
        downloadUint8Array(outBytes, `${base}-sayfalar.pdf`);
        setSuccess(`${indices.length} sayfa ayıklandı ve indirildi.`);
      } else if (mode === 'all-single') {
        const zipItems: { name: string; data: Uint8Array }[] = [];
        for (let i = 0; i < pageCount; i++) {
          const out = await PDFDocument.create();
          const [p] = await out.copyPages(srcDoc, [i]);
          out.addPage(p);
          const outBytes = await out.save();
          zipItems.push({
            name: `${base}-sayfa-${String(i + 1).padStart(3, '0')}.pdf`,
            data: outBytes,
          });
        }
        await downloadAsZip(zipItems, `${base}-tum-sayfalar.zip`);
        setSuccess(`${pageCount} sayfa ayrı PDF'ler halinde ZIP olarak indirildi.`);
      } else {
        const step = Math.max(1, everyN);
        const zipItems: { name: string; data: Uint8Array }[] = [];
        let part = 1;
        for (let i = 0; i < pageCount; i += step) {
          const slice: number[] = [];
          for (let j = i; j < Math.min(i + step, pageCount); j++) slice.push(j);
          const out = await PDFDocument.create();
          const copied = await out.copyPages(srcDoc, slice);
          copied.forEach((p) => out.addPage(p));
          const outBytes = await out.save();
          zipItems.push({
            name: `${base}-bolum-${part}_s${i + 1}-${Math.min(i + step, pageCount)}.pdf`,
            data: outBytes,
          });
          part++;
        }
        await downloadAsZip(zipItems, `${base}-bolunmus.zip`);
        setSuccess(`PDF ${zipItems.length} parçaya bölündü ve ZIP olarak indirildi.`);
      }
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
        title={file ? `${file.name} (${pageCount} sayfa, ${formatBytes(file.size)})` : 'Bölmek istediğiniz PDF dosyasını seçin'}
        subtitle={file ? 'Farklı bir PDF seçmek için tıklayın' : 'Sayfa aralığı ayıklama veya çoklu parça bölme'}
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
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                id: 'extract' as SplitMode,
                title: 'Belirli Sayfaları Ayıkla',
                desc: 'Ör: 1-3, 5, 8-10 tek PDF yap',
              },
              {
                id: 'every-n' as SplitMode,
                title: 'Her N Sayfada Bir Böl',
                desc: 'Eşit parçalara ayır ve ZIP indir',
              },
              {
                id: 'all-single' as SplitMode,
                title: 'Her Sayfayı Ayrı PDF Yap',
                desc: `${pageCount} ayrı PDF dosyasını ZIP indir`,
              },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setMode(opt.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === opt.id
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {opt.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>
              </button>
            ))}
          </div>

          {mode === 'extract' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sayfa Aralığı (Toplam {pageCount} sayfa)
              </label>
              <input
                type="text"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="Örn: 1-3, 5, 7-9"
                className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          )}

          {mode === 'every-n' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Her Dosyada Kaç Sayfa Olsun?
              </label>
              <input
                type="number"
                min={1}
                max={pageCount}
                value={everyN}
                onChange={(e) => setEveryN(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-32 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          )}

          <button
            onClick={handleSplit}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'extract' ? (
              <Scissors className="h-4 w-4" />
            ) : (
              <FileArchive className="h-4 w-4" />
            )}
            {busy
              ? 'İşleniyor...'
              : mode === 'extract'
              ? 'Sayfaları Ayıkla ve İndir'
              : 'Böl ve ZIP Olarak İndir'}
          </button>

          {/* Live Visual Page Split Preview */}
          {thumbs.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="mb-3 text-xs font-bold text-slate-700 dark:text-slate-200">
                Canlı Sayfa Önizleme — {mode === 'extract' ? 'Seçilen sayfalar yeşil çerçeveyle gösterilir (tıklayarak ekleyip çıkarabilirsiniz)' : 'Bölünecek bölümler aşağıda gösterilir'}
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {thumbs.map((src, idx) => {
                  const selectedSet = new Set(parsePageRanges(rangeText, pageCount));
                  const isIncluded = mode !== 'extract' || selectedSet.has(idx);
                  const partNum =
                    mode === 'every-n'
                      ? Math.floor(idx / Math.max(1, everyN)) + 1
                      : mode === 'all-single'
                      ? idx + 1
                      : 1;

                  const togglePage = () => {
                    if (mode !== 'extract') return;
                    const next = new Set(selectedSet);
                    if (next.has(idx)) next.delete(idx);
                    else next.add(idx);
                    const sorted = Array.from(next)
                      .sort((a, b) => a - b)
                      .map((n) => n + 1);
                    setRangeText(sorted.join(', '));
                  };

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={togglePage}
                      className={`group relative overflow-hidden rounded-xl border-2 bg-white p-1.5 text-left transition ${
                        isIncluded
                          ? 'border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
                          : 'border-slate-200 opacity-45 grayscale hover:opacity-80 dark:border-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-2 left-2 z-10 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white ${
                          isIncluded ? 'bg-emerald-600' : 'bg-slate-600'
                        }`}
                      >
                        {mode === 'extract' ? `S.${idx + 1}` : `Bölüm ${partNum}`}
                      </span>
                      <img
                        src={src}
                        alt={`Sayfa ${idx + 1}`}
                        className="aspect-[3/4] w-full rounded object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
