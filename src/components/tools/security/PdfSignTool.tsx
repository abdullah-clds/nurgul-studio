import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import {
  Download,
  Eraser,
  Loader2,
  PenTool,
  Upload,
} from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  readFileAsArrayBuffer,
  readFileAsDataURL,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../../utils/pdfEngine';

type SigMode = 'draw' | 'type' | 'upload';

export const PdfSignTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageImg, setPageImg] = useState<string | null>(null);
  const [sigMode, setSigMode] = useState<SigMode>('draw');
  const [inkColor, setInkColor] = useState('#0f172a');
  const [typedText, setTypedText] = useState('Ad Soyad');
  const [sigDataUrl, setSigDataUrl] = useState<string | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0.72, y: 0.85 }); // normalized 0..1
  const [sigWidthPct, setSigWidthPct] = useState(22);
  const [applyAll, setApplyAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const loadPagePreview = async (buf: ArrayBuffer, pageNum: number) => {
    const doc = await loadPdfJsDocument(buf);
    setNumPages(doc.numPages);
    const url = await renderPdfPageToDataUrl(doc, pageNum, 1.3, 'image/jpeg', 0.85);
    setPageImg(url);
  };

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    const buf = await readFileAsArrayBuffer(f);
    setFile(f);
    setBytes(buf);
    setCurrentPage(1);
    await loadPagePreview(buf, 1);
  };

  useEffect(() => {
    if (bytes && currentPage >= 1) {
      loadPagePreview(bytes, currentPage).catch(() => {});
    }
  }, [currentPage]);

  // Generate typed signature PNG
  useEffect(() => {
    if (sigMode !== 'type') return;
    const c = document.createElement('canvas');
    c.width = 600;
    c.height = 180;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = inkColor;
    ctx.font = 'italic 64px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedText || 'İmza', c.width / 2, c.height / 2);
    setSigDataUrl(c.toDataURL('image/png'));
  }, [sigMode, typedText, inkColor]);

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * c.width,
      ((e.clientY - rect.top) / rect.height) * c.height
    );
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * c.width,
      ((e.clientY - rect.top) / rect.height) * c.height
    );
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const c = canvasRef.current;
    if (c) setSigDataUrl(c.toDataURL('image/png'));
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
    setSigDataUrl(null);
  };

  const handleUploadSig = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = await readFileAsDataURL(f);
    setSigDataUrl(url);
  };

  const handlePlaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    setPos({ x, y });
  };

  const handleSave = async () => {
    if (!bytes || !file || !sigDataUrl) {
      setError('Lütfen önce bir imza çizin, yazın veya yükleyin.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const res = await fetch(sigDataUrl);
      const sigBytes = await res.arrayBuffer();
      const embedded = sigDataUrl.startsWith('data:image/jpeg')
        ? await pdfDoc.embedJpg(sigBytes)
        : await pdfDoc.embedPng(sigBytes);

      const targetIndices = applyAll
        ? pdfDoc.getPageIndices()
        : [Math.min(currentPage - 1, pdfDoc.getPageCount() - 1)];

      for (const idx of targetIndices) {
        const page = pdfDoc.getPage(idx);
        const { width, height } = page.getSize();
        const drawW = (sigWidthPct / 100) * width;
        const drawH = (embedded.height / embedded.width) * drawW;
        const drawX = pos.x * width - drawW / 2;
        const drawY = (1 - pos.y) * height - drawH / 2;

        page.drawImage(embedded, {
          x: drawX,
          y: drawY,
          width: drawW,
          height: drawH,
        });
      }

      const out = await pdfDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-imzali.pdf`);
    } catch (err) {
      setError(`İmzalama hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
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
        title={file ? `${file.name} (${numPages} sayfa)` : 'İmzalamak veya kaşe eklemek istediğiniz PDF dosyasını seçin'}
        subtitle="İmzanızı çizin, yazın veya şeffaf PNG kaşe yükleyin"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {file && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/60">
              {[
                { id: 'draw' as SigMode, label: 'Çiz' },
                { id: 'type' as SigMode, label: 'Yaz' },
                { id: 'upload' as SigMode, label: 'Kaşe/PNG Yükle' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSigMode(tab.id)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    sigMode === tab.id
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {sigMode !== 'upload' && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Mürekkep:
                </span>
                {['#0f172a', '#1d4ed8', '#b91c1c'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setInkColor(c)}
                    className={`h-6 w-6 rounded-full border-2 ${
                      inkColor === c ? 'border-indigo-500 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            )}

            {sigMode === 'draw' && (
              <div className="space-y-2">
                <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-white dark:border-slate-700">
                  <canvas
                    ref={canvasRef}
                    width={500}
                    height={170}
                    onPointerDown={startDraw}
                    onPointerMove={moveDraw}
                    onPointerUp={endDraw}
                    onPointerLeave={endDraw}
                    className="h-40 w-full touch-none cursor-crosshair"
                  />
                  <button
                    onClick={clearCanvas}
                    className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
                  >
                    <Eraser className="h-3.5 w-3.5" /> Temizle
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Fare veya dokunmatik ekranla yukarıdaki alana imzanızı çizin.
                </p>
              </div>
            )}

            {sigMode === 'type' && (
              <input
                type="text"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                placeholder="Adınız Soyadınız"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base italic text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            )}

            {sigMode === 'upload' && (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-6 text-center hover:border-indigo-400 dark:border-slate-700">
                <Upload className="h-6 w-6 text-indigo-500" />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Şeffaf PNG İmza veya Şirket Kaşesi Seçin
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={handleUploadSig}
                />
              </label>
            )}

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>İmza / Kaşe Boyutu</span>
                  <span>%{sigWidthPct}</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={50}
                  value={sigWidthPct}
                  onChange={(e) => setSigWidthPct(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {numPages > 1 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Sayfa Seçimi:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage <= 1}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs disabled:opacity-40 dark:border-slate-700"
                    >
                      Önceki
                    </button>
                    <span className="text-xs font-bold">
                      {currentPage} / {numPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                      disabled={currentPage >= numPages}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs disabled:opacity-40 dark:border-slate-700"
                    >
                      Sonraki
                    </button>
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={applyAll}
                  onChange={(e) => setApplyAll(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Tüm sayfalara aynı konuma uygula (Paraf / Kaşe için ideal)
              </label>
            </div>

            <button
              onClick={handleSave}
              disabled={busy || !sigDataUrl}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenTool className="h-4 w-4" />}
              İmzalı PDF İndir
              {!busy && <Download className="h-4 w-4" />}
            </button>
          </div>

          {/* Right Live Placement Preview */}
          <div className="lg:col-span-7">
            <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              İmzayı yerleştirmek için önizleme üzerinde istediğiniz noktaya tıklayın:
            </p>
            <div
              onClick={handlePlaceClick}
              className="relative mx-auto w-full max-w-lg cursor-crosshair overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md dark:border-slate-700"
            >
              {pageImg && (
                <img
                  src={pageImg}
                  alt="PDF Önizleme"
                  className="block w-full select-none"
                  draggable={false}
                />
              )}
              {sigDataUrl && (
                <img
                  src={sigDataUrl}
                  alt="İmza"
                  draggable={false}
                  style={{
                    left: `${pos.x * 100}%`,
                    top: `${pos.y * 100}%`,
                    width: `${sigWidthPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="pointer-events-none absolute rounded border border-dashed border-indigo-500 bg-indigo-500/5 p-0.5"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
