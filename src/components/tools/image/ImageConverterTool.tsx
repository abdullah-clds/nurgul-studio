import React, { useState } from 'react';
import { Download, FileArchive, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadAsZip,
  downloadBlob,
  formatBytes,
  stripExtension,
} from '../../../utils/fileHelpers';

interface ConvertedImg {
  id: string;
  originalName: string;
  originalSize: number;
  newSize: number;
  blob: Blob;
  preview: string;
  width: number;
  height: number;
}

export const ImageConverterTool: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(0.82);
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = original
  const [results, setResults] = useState<ConvertedImg[]>([]);
  const [busy, setBusy] = useState(false);

  const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';

  const handleConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setResults([]);
    const out: ConvertedImg[] = [];

    for (const file of files) {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = reject;
          i.src = url;
        });

        let w = img.naturalWidth || 1200;
        let h = img.naturalHeight || 900;
        if (maxWidth > 0 && w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }

        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d')!;
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);

        const blob = await new Promise<Blob>((resolve) =>
          c.toBlob((b) => resolve(b!), format, quality)
        );
        out.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          originalName: file.name,
          originalSize: file.size,
          newSize: blob.size,
          blob,
          preview: URL.createObjectURL(blob),
          width: w,
          height: h,
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    setResults(out);
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        multiple
        onFiles={(fs) => {
          setFiles((prev) => [...prev, ...fs.filter((f) => f.type.startsWith('image/'))]);
          setResults([]);
        }}
        compact={files.length > 0}
        title={
          files.length > 0
            ? `${files.length} görsel seçildi — daha fazla ekleyin`
            : 'Dönüştürmek veya sıkıştırmak istediğiniz görselleri bırakın'
        }
        subtitle="PNG, JPG, WebP, SVG, BMP — EXIF konum/kamera verileri otomatik temizlenir"
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hedef Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="image/webp">WebP (En küçük boyut)</option>
                <option value="image/jpeg">JPG (Evrensel)</option>
                <option value="image/png">PNG (Şeffaf / Kayıpsız)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kalite (%{Math.round(quality * 100)})
              </label>
              <input
                type="range"
                min={0.3}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                disabled={format === 'image/png'}
                className="mt-2 w-full accent-indigo-600 disabled:opacity-40"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Maksimum Genişlik (px, 0 = Orijinal)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={maxWidth}
                onChange={(e) => setMaxWidth(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleConvert}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
              {busy ? 'Dönüştürülüyor...' : `${files.length} Görseli Dönüştür`}
            </button>

            {results.length > 1 && (
              <button
                onClick={() =>
                  downloadAsZip(
                    results.map((r) => ({
                      name: `${stripExtension(r.originalName)}.${ext}`,
                      data: r.blob,
                    })),
                    'donusturulmus-gorseller.zip'
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <FileArchive className="h-4 w-4" /> Tümünü ZIP İndir
              </button>
            )}

            <button
              onClick={() => {
                setFiles([]);
                setResults([]);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Trash2 className="h-4 w-4" /> Temizle
            </button>
          </div>

          {results.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r) => {
                const diff = Math.round(((r.originalSize - r.newSize) / r.originalSize) * 100);
                return (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <img
                      src={r.preview}
                      alt={r.originalName}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {stripExtension(r.originalName)}.{ext}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {r.width}×{r.height} • {formatBytes(r.originalSize)} →{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {formatBytes(r.newSize)}
                        </strong>
                        {diff > 0 && ` (-%${diff})`}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        downloadBlob(r.blob, `${stripExtension(r.originalName)}.${ext}`)
                      }
                      className="rounded-lg bg-indigo-50 p-2 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                      title="İndir"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
