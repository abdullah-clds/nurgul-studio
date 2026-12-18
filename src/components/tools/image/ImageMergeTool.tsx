import React, { useEffect, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Eye, LayoutPanelLeft, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadBlob, downloadUint8Array } from '../../../utils/fileHelpers';

type MergeDirection = 'vertical' | 'horizontal' | 'grid';

export const ImageMergeTool: React.FC = () => {
  const [files, setFiles] = useState<{ id: string; file: File; url: string }[]>([]);
  const [direction, setDirection] = useState<MergeDirection>('vertical');
  const [gap, setGap] = useState(24);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [livePreviewUrl, setLivePreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (files.length < 2) {
      setLivePreviewUrl(null);
      return;
    }
    let cancelled = false;
    renderMergedCanvas()
      .then((c) => {
        if (!cancelled) setLivePreviewUrl(c.toDataURL('image/jpeg', 0.8));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [files, direction, gap, bgColor]);

  const handleAdd = (added: File[]) => {
    const imgs = added
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        url: URL.createObjectURL(f),
      }));
    setFiles((prev) => [...prev, ...imgs]);
  };

  const renderMergedCanvas = async (): Promise<HTMLCanvasElement> => {
    const loaded = await Promise.all(
      files.map(
        (item) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = item.url;
          })
      )
    );

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    if (direction === 'vertical') {
      const targetW = Math.min(1600, Math.max(...loaded.map((i) => i.naturalWidth)));
      const scaled = loaded.map((i) => ({
        img: i,
        w: targetW,
        h: Math.round((i.naturalHeight * targetW) / i.naturalWidth),
      }));
      canvas.width = targetW + gap * 2;
      canvas.height = scaled.reduce((a, b) => a + b.h, 0) + gap * (scaled.length + 1);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let y = gap;
      for (const s of scaled) {
        ctx.drawImage(s.img, gap, y, s.w, s.h);
        y += s.h + gap;
      }
    } else if (direction === 'horizontal') {
      const targetH = Math.min(1200, Math.max(...loaded.map((i) => i.naturalHeight)));
      const scaled = loaded.map((i) => ({
        img: i,
        h: targetH,
        w: Math.round((i.naturalWidth * targetH) / i.naturalHeight),
      }));
      canvas.width = scaled.reduce((a, b) => a + b.w, 0) + gap * (scaled.length + 1);
      canvas.height = targetH + gap * 2;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let x = gap;
      for (const s of scaled) {
        ctx.drawImage(s.img, x, gap, s.w, s.h);
        x += s.w + gap;
      }
    } else {
      const cols = 2;
      const rows = Math.ceil(loaded.length / cols);
      const cellW = 700;
      const cellH = 520;
      canvas.width = cols * cellW + gap * (cols + 1);
      canvas.height = rows * cellH + gap * (rows + 1);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      loaded.forEach((img, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const scale = Math.min(cellW / img.naturalWidth, cellH / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        const x = gap + col * (cellW + gap) + (cellW - w) / 2;
        const y = gap + row * (cellH + gap) + (cellH - h) / 2;
        ctx.drawImage(img, x, y, w, h);
      });
    }

    return canvas;
  };

  const exportImage = async (mime: 'image/jpeg' | 'image/png') => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const canvas = await renderMergedCanvas();
      canvas.toBlob(
        (b) => {
          if (b)
            downloadBlob(
              b,
              `birlestirilmis-gorsel.${mime === 'image/png' ? 'png' : 'jpg'}`
            );
        },
        mime,
        0.92
      );
    } finally {
      setBusy(false);
    }
  };

  const exportA4Pdf = async () => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const canvas = await renderMergedCanvas();
      const jpgBuf = await new Promise<ArrayBuffer>((resolve) =>
        canvas.toBlob((b) => b!.arrayBuffer().then(resolve), 'image/jpeg', 0.92)
      );
      const pdf = await PDFDocument.create();
      const img = await pdf.embedJpg(jpgBuf);
      const A4W = 595.28;
      const A4H = 841.89;
      const page = pdf.addPage([A4W, A4H]);
      const margin = 28;
      const scale = Math.min((A4W - margin * 2) / img.width, (A4H - margin * 2) / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      page.drawImage(img, { x: (A4W - w) / 2, y: (A4H - h) / 2, width: w, height: h });
      downloadUint8Array(await pdf.save(), 'kimlik-belge-birlestirilmis.pdf');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        multiple
        onFiles={handleAdd}
        compact={files.length > 0}
        title={
          files.length > 0
            ? `${files.length} görsel seçildi — daha fazla ekleyin`
            : 'Birleştirmek istediğiniz görselleri bırakın (Ör: Kimlik Ön + Arka Yüz)'
        }
        subtitle="Görselleri alt alta, yan yana veya 2×2 kolaj olarak tek görsel ya da tek sayfa A4 PDF yapın"
      />

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {files.map((item, idx) => (
              <div
                key={item.id}
                className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="absolute top-2 left-2 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {idx + 1}
                </span>
                <button
                  onClick={() => setFiles((p) => p.filter((x) => x.id !== item.id))}
                  className="absolute top-2 right-2 rounded bg-rose-600 p-1 text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
                <img src={item.url} alt="" className="h-28 w-full object-contain" />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label className="mb-1 block text-xs font-semibold">Yerleşim Düzeni</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as MergeDirection)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="vertical">Alt Alta (Kimlik Ön-Arka için ideal)</option>
                <option value="horizontal">Yan Yana</option>
                <option value="grid">2×2 Izgara Kolaj</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Boşluk ({gap}px)</label>
              <input
                type="range"
                min={0}
                max={60}
                value={gap}
                onChange={(e) => setGap(parseInt(e.target.value, 10))}
                className="mt-2 accent-purple-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Arka Plan</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-16 cursor-pointer rounded-lg border border-slate-300 p-0.5"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => exportImage('image/jpeg')}
              disabled={busy || files.length < 2}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LayoutPanelLeft className="h-4 w-4" />}
              JPG İndir
            </button>
            <button
              onClick={() => exportImage('image/png')}
              disabled={busy || files.length < 2}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> PNG İndir
            </button>
            <button
              onClick={exportA4Pdf}
              disabled={busy || files.length < 2}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Tek Sayfa A4 PDF İndir
            </button>
          </div>

          {/* Live Combined Collage Preview */}
          {livePreviewUrl && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <Eye className="h-3.5 w-3.5 text-purple-500" />
                Canlı Birleştirilmiş Görsel Önizleme
              </p>
              <div className="flex justify-center rounded-xl bg-slate-200/60 p-4 dark:bg-slate-950/60">
                <img
                  src={livePreviewUrl}
                  alt="Birleştirilmiş Önizleme"
                  className="max-h-[420px] max-w-full rounded-lg border border-slate-300 shadow-md dark:border-slate-700"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
