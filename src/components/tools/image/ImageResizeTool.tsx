import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, Link2, Link2Off, Maximize2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadBlob, stripExtension } from '../../../utils/fileHelpers';

const SIZE_PRESETS = [
  { label: 'Vesikalık (600×800)', w: 600, h: 800 },
  { label: 'Biyometrik (500×600)', w: 500, h: 600 },
  { label: 'Kare Profil (1080×1080)', w: 1080, h: 1080 },
  { label: 'Full HD Sunum (1920×1080)', w: 1920, h: 1080 },
  { label: 'Instagram Story (1080×1920)', w: 1080, h: 1920 },
  { label: 'Web Banner (1200×630)', w: 1200, h: 630 },
];

export const ImageResizeTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [fitMode, setFitMode] = useState<'cover' | 'contain' | 'stretch'>('cover');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!imgEl || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const maxPreview = 420;
    const ratio = Math.min(1, maxPreview / Math.max(width, height));
    const pw = Math.max(40, Math.round(width * ratio));
    const ph = Math.max(40, Math.round(height * ratio));
    canvas.width = pw;
    canvas.height = ph;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pw, ph);
    if (fitMode === 'stretch') {
      ctx.drawImage(imgEl, 0, 0, pw, ph);
    } else if (fitMode === 'contain') {
      const scale = Math.min(pw / imgEl.naturalWidth, ph / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (pw - dw) / 2, (ph - dh) / 2, dw, dh);
    } else {
      const scale = Math.max(pw / imgEl.naturalWidth, ph / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (pw - dw) / 2, (ph - dh) / 2, dw, dh);
    }
  }, [imgEl, width, height, fitMode]);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setFile(f);
      setImgEl(img);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    };
    img.src = url;
  };

  const onWidthChange = (nextW: number) => {
    const w = Math.max(16, nextW || 16);
    setWidth(w);
    if (lockRatio && imgEl) {
      setHeight(Math.max(16, Math.round((w * imgEl.naturalHeight) / imgEl.naturalWidth)));
    }
  };

  const onHeightChange = (nextH: number) => {
    const h = Math.max(16, nextH || 16);
    setHeight(h);
    if (lockRatio && imgEl) {
      setWidth(Math.max(16, Math.round((h * imgEl.naturalWidth) / imgEl.naturalHeight)));
    }
  };

  const handleExport = () => {
    if (!imgEl || !file) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }

    if (fitMode === 'stretch') {
      ctx.drawImage(imgEl, 0, 0, width, height);
    } else if (fitMode === 'contain') {
      const scale = Math.min(width / imgEl.naturalWidth, height / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (width - dw) / 2, (height - dh) / 2, dw, dh);
    } else {
      // cover crop centered
      const scale = Math.max(width / imgEl.naturalWidth, height / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }

    const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';
    canvas.toBlob(
      (b) => {
        if (b) downloadBlob(b, `${stripExtension(file.name)}-${width}x${height}.${ext}`);
      },
      format,
      0.92
    );
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        onFiles={handleFile}
        compact={!!file}
        title={
          file && imgEl
            ? `${file.name} (Orijinal: ${imgEl.naturalWidth}×${imgEl.naturalHeight}px)`
            : 'Boyutlandırmak istediğiniz görseli seçin'
        }
        subtitle="Vesikalık, biyometrik, sunum, sosyal medya veya özel piksel boyutlandırma"
      />

      {imgEl && (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              Hazır Ölçüler:
            </p>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => {
                    setLockRatio(false);
                    setWidth(p.w);
                    setHeight(p.h);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-purple-400 hover:bg-purple-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label className="mb-1 block text-xs font-semibold">Genişlik (px)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => onWidthChange(parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Yükseklik (px)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => onHeightChange(parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Sığdırma Modu</label>
              <select
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as typeof fitMode)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="cover">Ortala & Doldur (Önerilen)</option>
                <option value="contain">Kırpmadan Sığdır</option>
                <option value="stretch">Esnet</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setLockRatio((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {lockRatio ? <Link2 className="h-4 w-4 text-purple-500" /> : <Link2Off className="h-4 w-4" />}
              {lockRatio ? 'Oran Kilitli' : 'Oran Serbest'}
            </button>

            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
            >
              <Maximize2 className="h-4 w-4" />
              Yeniden Boyutlandır ve İndir ({width}×{height})
              <Download className="h-4 w-4" />
            </button>
          </div>

          {/* Live Resized Canvas Preview */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
              <Eye className="h-3.5 w-3.5 text-purple-500" />
              Canlı Çıktı Önizleme ({width}×{height}px — {fitMode === 'cover' ? 'Ortala & Doldur' : fitMode === 'contain' ? 'Kırpmadan Sığdır' : 'Esnet'})
            </p>
            <div className="flex items-center justify-center rounded-xl bg-slate-200/60 p-4 dark:bg-slate-950/60">
              <canvas
                ref={previewCanvasRef}
                className="max-h-[360px] max-w-full rounded-lg border border-slate-300 bg-white shadow-md dark:border-slate-700"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
