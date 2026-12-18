import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { ArrowDown, ArrowUp, Download, Images, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadUint8Array, formatBytes } from '../../../utils/fileHelpers';

interface ImgItem {
  id: string;
  file: File;
  preview: string;
}

type PageSizeOpt = 'a4' | 'a4-landscape' | 'fit';

async function imageFileToPngOrJpg(file: File): Promise<{ bytes: ArrayBuffer; isPng: boolean }> {
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return { bytes: await file.arrayBuffer(), isPng: false };
  }
  if (file.type === 'image/png') {
    return { bytes: await file.arrayBuffer(), isPng: true };
  }
  // Convert WebP / SVG / BMP / GIF via canvas to PNG
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || 1200;
    c.height = img.naturalHeight || 900;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const buf = await new Promise<ArrayBuffer>((resolve) =>
      c.toBlob((b) => b!.arrayBuffer().then(resolve), 'image/jpeg', 0.92)
    );
    return { bytes: buf, isPng: false };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const ImagesToPdfTool: React.FC = () => {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOpt>('a4');
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);

  const handleFiles = (files: File[]) => {
    const added = files
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        file: f,
        preview: URL.createObjectURL(f),
      }));
    setItems((prev) => [...prev, ...added]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev];
      const t = idx + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const handleCreate = async () => {
    if (items.length === 0) return;
    setBusy(true);
    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const { bytes, isPng } = await imageFileToPngOrJpg(item.file);
        const embedded = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        } else {
          const pw = pageSize === 'a4' ? 595.28 : 841.89;
          const ph = pageSize === 'a4' ? 841.89 : 595.28;
          const page = pdfDoc.addPage([pw, ph]);
          const maxW = pw - margin * 2;
          const maxH = ph - margin * 2;
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
          const w = embedded.width * scale;
          const h = embedded.height * scale;
          page.drawImage(embedded, {
            x: (pw - w) / 2,
            y: (ph - h) / 2,
            width: w,
            height: h,
          });
        }
      }

      const out = await pdfDoc.save();
      downloadUint8Array(out, 'gorsellerden-pdf.pdf');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        multiple
        onFiles={handleFiles}
        compact={items.length > 0}
        title={items.length > 0 ? 'Daha fazla görsel ekleyin' : 'PDF yapmak istediğiniz görselleri bırakın'}
        subtitle="JPG, PNG, WebP, SVG desteklenir — kimlik, fatura ve belge fotoğrafları için ideal"
      />

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Sayfa Boyutu
                </label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as PageSizeOpt)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="a4">A4 Dikey</option>
                  <option value="a4-landscape">A4 Yatay</option>
                  <option value="fit">Görsel Boyutuna Tam Sığdır</option>
                </select>
              </div>
              {pageSize !== 'fit' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kenar Boşluğu ({margin}pt)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    value={margin}
                    onChange={(e) => setMargin(parseInt(e.target.value, 10))}
                    className="mt-2 accent-indigo-600"
                  />
                </div>
              )}
            </div>

            <button
              onClick={handleCreate}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Images className="h-4 w-4" />}
              PDF Oluştur ({items.length} Görsel)
              {!busy && <Download className="h-4 w-4" />}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative aspect-[4/3] bg-slate-100 p-2 dark:bg-slate-950">
                  <span className="absolute top-2 left-2 rounded bg-slate-900/75 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <img src={item.preview} alt={item.file.name} className="h-full w-full object-contain" />
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-2 py-1.5 dark:border-slate-800">
                  <span className="truncate text-[11px] text-slate-500">
                    {formatBytes(item.file.size)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1 text-slate-500 disabled:opacity-30">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1 text-slate-500 disabled:opacity-30">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))} className="p-1 text-rose-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
