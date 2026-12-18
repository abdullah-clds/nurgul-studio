import React, { useState } from 'react';
import PptxGenJS from 'pptxgenjs';
import { Download, Loader2, Presentation } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../../utils/pdfEngine';

export const PdfToPptxTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSuccess(null);
    setFile(f);
    setBytes(await readFileAsArrayBuffer(f));
  };

  const handleConvert = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setProgress(0);
    setSuccess(null);
    try {
      const pdfDoc = await loadPdfJsDocument(bytes);
      const pptx = new PptxGenJS();
      pptx.layout = 'LAYOUT_16x9';

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const dataUrl = await renderPdfPageToDataUrl(pdfDoc, i, 2.0, 'image/jpeg', 0.9);
        const slide = pptx.addSlide();
        slide.addImage({
          data: dataUrl,
          x: 0,
          y: 0,
          w: '100%',
          h: '100%',
          sizing: { type: 'contain', w: 10, h: 5.625 },
        });
        setProgress(Math.round((i / pdfDoc.numPages) * 100));
      }

      await pptx.writeFile({ fileName: `${stripExtension(file.name)}.pptx` });
      setSuccess(`${pdfDoc.numPages} sayfalık PowerPoint sunumu (.pptx) indirildi!`);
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'PowerPoint (.pptx) yapmak istediğiniz PDF dosyasını seçin'}
        subtitle="Her PDF sayfası yüksek çözünürlüklü 16:9 PowerPoint slaydına dönüştürülür"
      />

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      {file && (
        <div className="space-y-4">
          {busy && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Slaytlar oluşturuluyor...</span>
                <span>%{progress}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <button
            onClick={handleConvert}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Presentation className="h-4 w-4" />}
            PowerPoint (.pptx) Oluştur ve İndir
            {!busy && <Download className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
};
