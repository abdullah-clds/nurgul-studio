import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Loader2, Minimize2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../../../utils/pdfEngine';

type CompressPreset = 'lossless' | 'balanced' | 'extreme';

export const PdfCompressTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [preset, setPreset] = useState<CompressPreset>('balanced');
  const [quality, setQuality] = useState(0.72);
  const [dpiScale, setDpiScale] = useState(1.35);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{
    originalSize: number;
    newSize: number;
    bytes: Uint8Array;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setResult(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      setFile(f);
      setBytes(buf);
    } catch {
      setError('Dosya okunamadı.');
    }
  };

  const selectPreset = (p: CompressPreset) => {
    setPreset(p);
    if (p === 'balanced') {
      setQuality(0.72);
      setDpiScale(1.35);
    } else if (p === 'extreme') {
      setQuality(0.48);
      setDpiScale(1.0);
    }
  };

  const handleCompress = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      let outBytes: Uint8Array;

      if (preset === 'lossless') {
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setProducer('OfisPak Studio');
        outBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
        setProgress(100);
      } else {
        const pdfJsDoc = await loadPdfJsDocument(bytes);
        const outDoc = await PDFDocument.create();

        for (let i = 1; i <= pdfJsDoc.numPages; i++) {
          const origPage = await pdfJsDoc.getPage(i);
          const origVp = origPage.getViewport({ scale: 1 });
          const canvas = await renderPdfPageToCanvas(pdfJsDoc, i, dpiScale);

          const jpgBuf = await new Promise<ArrayBuffer>((resolve) =>
            canvas.toBlob(
              (blob) => blob!.arrayBuffer().then(resolve),
              'image/jpeg',
              quality
            )
          );

          const embedded = await outDoc.embedJpg(jpgBuf);
          const page = outDoc.addPage([origVp.width, origVp.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: origVp.width,
            height: origVp.height,
          });
          setProgress(Math.round((i / pdfJsDoc.numPages) * 100));
        }

        outBytes = await outDoc.save({ useObjectStreams: true });
      }

      setResult({
        originalSize: file.size,
        newSize: outBytes.length,
        bytes: outBytes,
      });
    } catch (err) {
      setError(`Sıkıştırma hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
    } finally {
      setBusy(false);
    }
  };

  const savedPercent = result
    ? Math.round(((result.originalSize - result.newSize) / result.originalSize) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Sıkıştırmak istediğiniz PDF dosyasını bırakın'}
        subtitle="E-posta ve portal yükleme limitlerine uygun boyut küçültme"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {file && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                id: 'lossless' as CompressPreset,
                title: 'Kayıpsız Optimizasyon',
                desc: 'Metin seçilebilir kalır, gereksiz nesneler temizlenir.',
              },
              {
                id: 'balanced' as CompressPreset,
                title: 'Dengeli (Önerilen)',
                desc: 'Okunaklı kalite + %50-80 arası güçlü boyut düşüşü.',
              },
              {
                id: 'extreme' as CompressPreset,
                title: 'Maksimum Sıkıştırma',
                desc: 'E-posta limitleri için en küçük dosya boyutu.',
              },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => selectPreset(p.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  preset === p.id
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:bg-indigo-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.desc}</p>
              </button>
            ))}
          </div>

          {preset !== 'lossless' && (
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>JPEG Kalitesi</span>
                  <span>{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={0.92}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Çözünürlük Ölçeği</span>
                  <span>{dpiScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={2.0}
                  step={0.05}
                  value={dpiScale}
                  onChange={(e) => setDpiScale(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          )}

          {busy && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span>Sıkıştırılıyor...</span>
                <span>%{progress}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCompress}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Minimize2 className="h-4 w-4" />}
              {busy ? 'Sıkıştırılıyor...' : 'PDF Sıkıştır'}
            </button>

            {result && (
              <button
                onClick={() =>
                  downloadUint8Array(result.bytes, `${stripExtension(file.name)}-sikistirilmis.pdf`)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                İndir ({formatBytes(result.newSize)})
              </button>
            )}
          </div>

          {result && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/30">
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="block text-xs text-slate-500">Orijinal</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {formatBytes(result.originalSize)}
                  </span>
                </div>
                <span className="text-slate-400">→</span>
                <div>
                  <span className="block text-xs text-slate-500">Yeni Boyut</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {formatBytes(result.newSize)}
                  </span>
                </div>
              </div>
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                {savedPercent > 0 ? `%${savedPercent} Tasarruf` : 'Optimize Edildi'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
