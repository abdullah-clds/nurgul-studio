import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { CheckCircle2, Download, Gauge, Loader2, Minimize2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { HorseProgress } from '../../common/HorseProgress';
import { PdfLivePreview } from '../../common/PdfLivePreview';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../../../utils/pdfEngine';

type CompressPreset = 'lossless' | 'balanced' | 'extreme' | 'target-mb';

const TARGET_MB_PRESETS = [0.5, 1, 2, 5, 10];

interface RenderedPageData {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

async function buildPdfFromCanvases(
  rendered: RenderedPageData[],
  jpegQuality: number
): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();
  for (const item of rendered) {
    const jpgBuf = await new Promise<ArrayBuffer>((resolve) =>
      item.canvas.toBlob(
        (blob) => blob!.arrayBuffer().then(resolve),
        'image/jpeg',
        jpegQuality
      )
    );
    const embedded = await outDoc.embedJpg(jpgBuf);
    const page = outDoc.addPage([item.width, item.height]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: item.width,
      height: item.height,
    });
  }
  return await outDoc.save({ useObjectStreams: true });
}

export const PdfCompressTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [preset, setPreset] = useState<CompressPreset>('balanced');
  const [quality, setQuality] = useState(0.72);
  const [dpiScale, setDpiScale] = useState(1.35);
  const [targetMb, setTargetMb] = useState<string>('2');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('PDF sıkıştırılıyor...');
  const [result, setResult] = useState<{
    originalSize: number;
    newSize: number;
    bytes: Uint8Array;
    hitTarget?: boolean;
    targetBytes?: number;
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
    setProgress(5);
    setError(null);
    setResult(null);

    try {
      let outBytes: Uint8Array;
      let hitTarget: boolean | undefined;
      let targetBytes: number | undefined;

      if (preset === 'lossless') {
        setStatusLabel('Kayıpsız yapısal optimizasyon yapılıyor...');
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setProducer('Nurgül Studio');
        outBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
        setProgress(100);
      } else if (preset === 'target-mb') {
        const parsedMb = parseFloat(targetMb.replace(',', '.'));
        if (isNaN(parsedMb) || parsedMb <= 0.05) {
          setError('Lütfen geçerli bir hedef MB değeri girin (ör. 0.5, 1, 2, 5).');
          setBusy(false);
          return;
        }
        targetBytes = Math.round(parsedMb * 1024 * 1024);
        setStatusLabel(`Hedef ${parsedMb} MB altı için optimize ediliyor...`);

        const pdfJsDoc = await loadPdfJsDocument(bytes);
        const scales = [1.4, 1.05, 0.78, 0.58];
        let bestUnderTarget: Uint8Array | null = null;
        let smallestOverall: Uint8Array | null = null;

        for (let sIdx = 0; sIdx < scales.length; sIdx++) {
          const currentScale = scales[sIdx];
          setStatusLabel(
            `Hedef ${parsedMb} MB — Sayfalar hazırlanıyor (${sIdx + 1}/${scales.length})...`
          );

          const rendered: RenderedPageData[] = [];
          for (let i = 1; i <= pdfJsDoc.numPages; i++) {
            const origPage = await pdfJsDoc.getPage(i);
            const origVp = origPage.getViewport({ scale: 1 });
            const canvas = await renderPdfPageToCanvas(pdfJsDoc, i, currentScale);
            rendered.push({ canvas, width: origVp.width, height: origVp.height });
            const basePct = Math.round((sIdx / scales.length) * 80);
            const stepPct = Math.round((i / pdfJsDoc.numPages) * (80 / scales.length));
            setProgress(Math.min(88, 8 + basePct + stepPct));
          }

          // Binary search JPEG quality to get the sharpest PDF strictly under targetBytes
          let low = 0.18;
          let high = 0.88;
          let foundAtScale: Uint8Array | null = null;

          for (let iter = 0; iter < 5; iter++) {
            const mid = (low + high) / 2;
            setStatusLabel(
              `Hedef ${parsedMb} MB — Kalite ayarlanıyor (%${Math.round(mid * 100)})...`
            );
            const candidate = await buildPdfFromCanvases(rendered, mid);
            if (!smallestOverall || candidate.length < smallestOverall.length) {
              smallestOverall = candidate;
            }
            if (candidate.length <= targetBytes) {
              foundAtScale = candidate;
              low = mid; // try higher quality while still under target
            } else {
              high = mid; // need stronger compression
            }
          }

          if (foundAtScale) {
            bestUnderTarget = foundAtScale;
            break;
          }
        }

        outBytes = bestUnderTarget || smallestOverall!;
        hitTarget = outBytes.length <= targetBytes;
        setProgress(100);
      } else {
        setStatusLabel('PDF sıkıştırılıyor...');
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
        hitTarget,
        targetBytes,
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
        title={
          file
            ? `${file.name} (${formatBytes(file.size)})`
            : 'Sıkıştırmak istediğiniz PDF dosyasını bırakın'
        }
        subtitle="E-posta, UYAP ve portal limitleri için hazır seviyeler veya tam hedef MB sıkıştırma"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {file && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  id: 'target-mb' as CompressPreset,
                  title: 'Hedef MB’a Sıkıştır',
                  desc: 'İstediğiniz MB limitini yazın (ör. 1 MB, 2 MB), otomatik ayarlasın.',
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
                {
                  id: 'lossless' as CompressPreset,
                  title: 'Kayıpsız Optimizasyon',
                  desc: 'Metin seçilebilir kalır, gereksiz nesneler temizlenir.',
                },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => selectPreset(p.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    preset === p.id
                      ? 'border-indigo-500 bg-indigo-50/75 ring-1 ring-indigo-500 dark:bg-indigo-500/15'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.desc}</p>
                </button>
              ))}
            </div>

            {preset === 'target-mb' && (
              <div className="space-y-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-500/25 dark:bg-indigo-950/25">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <Gauge className="h-4 w-4 text-indigo-500" />
                  Hedef Maksimum Dosya Boyutu (MB)
                </label>

                <div className="flex flex-wrap gap-2">
                  {TARGET_MB_PRESETS.map((mb) => (
                    <button
                      key={mb}
                      type="button"
                      onClick={() => setTargetMb(String(mb))}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        parseFloat(targetMb.replace(',', '.')) === mb
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {mb} MB
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="number"
                    min={0.1}
                    max={200}
                    step={0.1}
                    value={targetMb}
                    onChange={(e) => setTargetMb(e.target.value)}
                    placeholder="Örn: 1.5"
                    className="w-36 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-300">MB</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    (Mevcut: {formatBytes(file.size)})
                  </span>
                </div>
              </div>
            )}

            {(preset === 'balanced' || preset === 'extreme') && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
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

            {busy && <HorseProgress progress={progress} label={statusLabel} />}

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleCompress}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : preset === 'target-mb' ? (
                  <Gauge className="h-4 w-4" />
                ) : (
                  <Minimize2 className="h-4 w-4" />
                )}
                {busy
                  ? 'Sıkıştırılıyor...'
                  : preset === 'target-mb'
                  ? `${targetMb || '2'} MB Altına Sıkıştır`
                  : 'PDF Sıkıştır'}
              </button>

              {result && (
                <button
                  onClick={() =>
                    downloadUint8Array(
                      result.bytes,
                      `${stripExtension(file.name)}-${
                        preset === 'target-mb' ? `${targetMb}mb` : 'sikistirilmis'
                      }.pdf`
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  İndir ({formatBytes(result.newSize)})
                </button>
              )}
            </div>

            {result && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/30">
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

                <div className="flex flex-wrap items-center gap-2">
                  {result.hitTarget && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Hedef Altında
                    </span>
                  )}
                  <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                    {savedPercent > 0 ? `%${savedPercent} Tasarruf` : 'Optimize Edildi'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <PdfLivePreview
              bytes={result ? result.bytes.slice().buffer : bytes}
              title={result ? 'Sıkıştırılmış Belge Önizleme' : 'Orijinal Belge Önizleme'}
            />
          </div>
        </div>
      )}
    </div>
  );
};
