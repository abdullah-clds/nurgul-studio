import React, { useState } from 'react';
import { Download, Gauge, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { HorseProgress } from '../../common/HorseProgress';
import { downloadBlob, formatBytes, stripExtension } from '../../../utils/fileHelpers';

const PRESETS_KB = [50, 100, 200, 500, 1024];

export const ImageTargetCompressTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState(200);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    blob: Blob;
    preview: string;
    width: number;
    height: number;
    qualityUsed: number;
  } | null>(null);

  const handleCompress = async () => {
    if (!file) return;
    setBusy(true);
    setResult(null);

    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = url;
      });

      const targetBytes = targetKb * 1024;
      let scale = 1.0;
      let bestBlob: Blob | null = null;
      let bestW = img.naturalWidth;
      let bestH = img.naturalHeight;
      let bestQ = 0.85;

      // Try binary search on quality first, then gradually downscale if still above target
      for (let attempt = 0; attempt < 6; attempt++) {
        const w = Math.max(120, Math.round(img.naturalWidth * scale));
        const h = Math.max(120, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let low = 0.12;
        let high = 0.95;
        let candidate: Blob | null = null;
        let candidateQ = 0.5;

        for (let step = 0; step < 7; step++) {
          const mid = (low + high) / 2;
          const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), format, mid)
          );
          if (blob.size <= targetBytes) {
            candidate = blob;
            candidateQ = mid;
            low = mid;
          } else {
            high = mid;
          }
        }

        if (candidate) {
          bestBlob = candidate;
          bestW = w;
          bestH = h;
          bestQ = candidateQ;
          break;
        }

        // Even at lowest quality it's bigger than target; keep smallest and shrink dimensions
        const minBlob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), format, 0.15)
        );
        bestBlob = minBlob;
        bestW = w;
        bestH = h;
        bestQ = 0.15;
        scale *= 0.72;
      }

      if (bestBlob) {
        setResult({
          blob: bestBlob,
          preview: URL.createObjectURL(bestBlob),
          width: bestW,
          height: bestH,
          qualityUsed: Math.round(bestQ * 100),
        });
      }
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  };

  const ext = format === 'image/jpeg' ? 'jpg' : 'webp';

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        onFiles={(fs) => {
          setFile(fs[0]);
          setResult(null);
        }}
        compact={!!file}
        title={
          file
            ? `${file.name} (${formatBytes(file.size)})`
            : 'Belirli KB/MB limitine sıkıştırılacak görseli seçin'
        }
        subtitle="E-Devlet, başvuru portalları ve e-posta limitleri için otomatik hedef boyut sıkıştırma"
      />

      {file && (
        <div className="space-y-4">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hedef Maksimum Boyut (KB)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {PRESETS_KB.map((kb) => (
                  <button
                    key={kb}
                    onClick={() => setTargetKb(kb)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      targetKb === kb
                        ? 'bg-purple-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {kb >= 1024 ? '1 MB' : `${kb} KB`}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={15}
                max={10240}
                value={targetKb}
                onChange={(e) => setTargetKb(Math.max(15, parseInt(e.target.value, 10) || 100))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Çıktı Formatı
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="image/jpeg">JPG (Resmi portallar için en uyumlu)</option>
                <option value="image/webp">WebP (Daha yüksek görsel kalite)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleCompress}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gauge className="h-4 w-4" />}
            {busy ? 'Hesaplanıyor...' : `${targetKb} KB Altına Sıkıştır`}
          </button>

          {busy && (
            <HorseProgress label={`Görsel ${targetKb} KB altına sıkıştırılıyor...`} />
          )}

          {result && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/30">
              <div className="flex items-center gap-4">
                <img
                  src={result.preview}
                  alt="Önizleme"
                  className="h-16 w-16 rounded-lg border border-slate-200 object-cover bg-white"
                />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {formatBytes(file.size)} →{' '}
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {formatBytes(result.blob.size)}
                    </span>
                  </p>
                  <p className="text-slate-500">
                    Boyut: {result.width}×{result.height}px • Kalite: %{result.qualityUsed}
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  downloadBlob(result.blob, `${stripExtension(file.name)}-${targetKb}kb.${ext}`)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" /> Görseli İndir
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
