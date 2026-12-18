import React, { useEffect, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, EyeOff, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../../../utils/pdfEngine';

interface RedactBox {
  id: string;
  page: number; // 1-based
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
}

export const PdfRedactTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageImg, setPageImg] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  const loadPreview = async (buf: ArrayBuffer, pageNum: number) => {
    const doc = await loadPdfJsDocument(buf);
    setNumPages(doc.numPages);
    const canvas = await renderPdfPageToCanvas(doc, pageNum, 1.35);
    setPageImg(canvas.toDataURL('image/jpeg', 0.88));
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const buf = await readFileAsArrayBuffer(f);
    setFile(f);
    setBytes(buf);
    setBoxes([]);
    setCurrentPage(1);
    await loadPreview(buf, 1);
  };

  useEffect(() => {
    if (bytes) loadPreview(bytes, currentPage).catch(() => {});
  }, [currentPage]);

  const getRel = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = getRel(e);
    setDragStart(p);
    setDraftBox({ x: p.x, y: p.y, w: 0, h: 0 });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    const p = getRel(e);
    setDraftBox({
      x: Math.min(dragStart.x, p.x),
      y: Math.min(dragStart.y, p.y),
      w: Math.abs(p.x - dragStart.x),
      h: Math.abs(p.y - dragStart.y),
    });
  };

  const onPointerUp = () => {
    if (draftBox && draftBox.w > 0.01 && draftBox.h > 0.008) {
      setBoxes((prev) => [
        ...prev,
        { id: `r-${Date.now()}-${Math.random()}`, page: currentPage, ...draftBox },
      ]);
    }
    setDragStart(null);
    setDraftBox(null);
  };

  const handleSave = async () => {
    if (!bytes || !file || boxes.length === 0) return;
    setBusy(true);
    try {
      const pdfJsDoc = await loadPdfJsDocument(bytes);
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= pdfJsDoc.numPages; i++) {
        const pageBoxes = boxes.filter((b) => b.page === i);
        if (pageBoxes.length === 0) {
          const [copied] = await outDoc.copyPages(srcDoc, [i - 1]);
          outDoc.addPage(copied);
        } else {
          // Permanently flatten & destroy underlying text on redacted pages
          const origPage = await pdfJsDoc.getPage(i);
          const vp1 = origPage.getViewport({ scale: 1 });
          const canvas = await renderPdfPageToCanvas(pdfJsDoc, i, 2.0);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#000000';
            for (const b of pageBoxes) {
              ctx.fillRect(
                b.x * canvas.width,
                b.y * canvas.height,
                b.w * canvas.width,
                b.h * canvas.height
              );
            }
          }
          const jpgBuf = await new Promise<ArrayBuffer>((resolve) =>
            canvas.toBlob((blob) => blob!.arrayBuffer().then(resolve), 'image/jpeg', 0.92)
          );
          const embedded = await outDoc.embedJpg(jpgBuf);
          const page = outDoc.addPage([vp1.width, vp1.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: vp1.width, height: vp1.height });
        }
      }

      const out = await outDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-sansurlu.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const pageBoxes = boxes.filter((b) => b.page === currentPage);

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${numPages} sayfa)` : 'Sansürlemek istediğiniz PDF dosyasını seçin'}
        subtitle="KVKK uyumlu kalıcı karartma — karartılan sayfalardaki alttaki metin tamamen silinir"
      />

      {file && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
              >
                Önceki
              </button>
              <span className="text-xs font-bold">
                Sayfa {currentPage} / {numPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                disabled={currentPage >= numPages}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
              >
                Sonraki
              </button>
            </div>

            <div className="flex items-center gap-2">
              {pageBoxes.length > 0 && (
                <button
                  onClick={() => setBoxes((prev) => prev.filter((b) => b.page !== currentPage))}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Bu Sayfadakileri Temizle ({pageBoxes.length})
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={busy || boxes.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <EyeOff className="h-4 w-4" />}
                Kalıcı Sansürle ve İndir ({boxes.length} Alan)
                {!busy && <Download className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Gizlemek istediğiniz bilgilerin (TC Kimlik, IBAN, telefon vb.) üzerine fare ile sürükleyerek siyah kutu çizin. Kutuya tıklayarak kaldırabilirsiniz.
          </p>

          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            className="relative mx-auto w-full max-w-2xl cursor-crosshair select-none overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md touch-none dark:border-slate-700"
          >
            {pageImg && (
              <img src={pageImg} alt="PDF" className="block w-full" draggable={false} />
            )}

            {pageBoxes.map((b) => (
              <div
                key={b.id}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setBoxes((prev) => prev.filter((x) => x.id !== b.id))}
                title="Kaldırmak için tıklayın"
                style={{
                  left: `${b.x * 100}%`,
                  top: `${b.y * 100}%`,
                  width: `${b.w * 100}%`,
                  height: `${b.h * 100}%`,
                }}
                className="absolute cursor-pointer bg-black hover:ring-2 hover:ring-rose-500"
              />
            ))}

            {draftBox && (
              <div
                style={{
                  left: `${draftBox.x * 100}%`,
                  top: `${draftBox.y * 100}%`,
                  width: `${draftBox.w * 100}%`,
                  height: `${draftBox.h * 100}%`,
                }}
                className="pointer-events-none absolute border-2 border-dashed border-rose-500 bg-black/70"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
