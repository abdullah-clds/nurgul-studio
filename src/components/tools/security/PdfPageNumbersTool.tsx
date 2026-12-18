import React, { useState } from 'react';
import { PDFDocument, rgb } from '@cantoo/pdf-lib';
import { Download, Hash, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { PdfLivePreview } from '../../common/PdfLivePreview';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { embedTurkishFont } from '../../../utils/pdfEngine';

type PosKey =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right'
  | 'top-left';

export const PdfPageNumbersTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [position, setPosition] = useState<PosKey>('bottom-center');
  const [format, setFormat] = useState('Sayfa {n} / {total}');
  const [startNum, setStartNum] = useState(1);
  const [skipFirst, setSkipFirst] = useState(false);
  const [fontSize, setFontSize] = useState(11);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSuccess(null);
    setFile(f);
    setBytes(await readFileAsArrayBuffer(f));
  };

  const handleApply = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setSuccess(null);
    try {
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await embedTurkishFont(pdfDoc, false);
      const pages = pdfDoc.getPages();
      const total = pages.length;
      const margin = 28;

      pages.forEach((page, idx) => {
        if (skipFirst && idx === 0) return;
        const { width, height } = page.getSize();
        const num = idx + startNum;
        const label = format
          .replace(/\{n\}/g, String(num))
          .replace(/\{total\}/g, String(total + startNum - 1));
        const textW = font.widthOfTextAtSize(label, fontSize);

        let x = width / 2 - textW / 2;
        if (position.endsWith('left')) x = margin;
        if (position.endsWith('right')) x = width - margin - textW;

        const y = position.startsWith('top') ? height - margin : margin - 4;

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.25, 0.33),
        });
      });

      const out = await pdfDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-numarali.pdf`);
      setSuccess(`${total} sayfaya sayfa numarası eklendi ve indirildi.`);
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Numaralandırmak istediğiniz PDF dosyasını seçin'}
        subtitle="Rapor, tez ve sözleşmeler için otomatik sayfa numaralandırma"
      />

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      {file && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Konum Seçin
              </label>
              <div className="grid max-w-md grid-cols-3 gap-2">
                {[
                  { id: 'top-left' as PosKey, label: 'Üst Sol' },
                  { id: 'top-center' as PosKey, label: 'Üst Orta' },
                  { id: 'top-right' as PosKey, label: 'Üst Sağ' },
                  { id: 'bottom-left' as PosKey, label: 'Alt Sol' },
                  { id: 'bottom-center' as PosKey, label: 'Alt Orta' },
                  { id: 'bottom-right' as PosKey, label: 'Alt Sağ' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPosition(p.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      position === p.id
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Format ({`{n}`} = sayfa, {`{total}`} = toplam)
                </label>
                <input
                  type="text"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Başlangıç Numarası
                </label>
                <input
                  type="number"
                  min={1}
                  value={startNum}
                  onChange={(e) => setStartNum(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Yazı Boyutu ({fontSize}pt)
                </label>
                <input
                  type="range"
                  min={8}
                  max={20}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="mt-2 w-full accent-indigo-600"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={skipFirst}
                onChange={(e) => setSkipFirst(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              İlk sayfayı (kapak sayfası) numaralandırmadan atla
            </label>

            <button
              onClick={handleApply}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
              Sayfa Numaralarını Ekle ve İndir
              {!busy && <Download className="h-4 w-4" />}
            </button>
          </div>

          <div className="lg:col-span-5">
            <PdfLivePreview
              bytes={bytes}
              title="Canlı Sayfa Numarası Önizleme"
              overlay={({ page, total }) => {
                if (skipFirst && page === 1) {
                  return (
                    <div className="flex h-full items-end justify-center pb-3">
                      <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                        Kapak sayfası (numara atlandı)
                      </span>
                    </div>
                  );
                }
                const label = format
                  .replace(/\{n\}/g, String(page + startNum - 1))
                  .replace(/\{total\}/g, String(total + startNum - 1));
                const vert = position.startsWith('top') ? 'top-3' : 'bottom-3';
                const horiz = position.endsWith('left')
                  ? 'left-4'
                  : position.endsWith('right')
                  ? 'right-4'
                  : 'left-1/2 -translate-x-1/2';
                return (
                  <span
                    style={{ fontSize: `${Math.max(10, fontSize * 0.9)}px` }}
                    className={`absolute ${vert} ${horiz} rounded bg-indigo-600/12 px-2 py-0.5 font-semibold text-slate-800 ring-1 ring-indigo-500/40`}
                  >
                    {label}
                  </span>
                );
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
