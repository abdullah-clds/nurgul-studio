import React, { useRef, useState } from 'react';
import mammoth from 'mammoth';
import DOMPurify from 'dompurify';
import { Download, FileCode, FileText, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadText,
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { htmlElementToPdfBytes } from '../../../utils/pdfEngine';

export const WordToPdfTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [html, setHtml] = useState('');
  const [rawText, setRawText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setBusy(true);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const [htmlRes, textRes] = await Promise.all([
        mammoth.convertToHtml({ arrayBuffer: buf }),
        mammoth.extractRawText({ arrayBuffer: buf }),
      ]);
      setFile(f);
      setHtml(DOMPurify.sanitize(htmlRes.value));
      setRawText(textRes.value);
    } catch {
      setError('Word (.docx) dosyası okunamadı. Lütfen geçerli bir .docx belgesi seçin.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportPdf = async () => {
    if (!previewRef.current || !file) return;
    setBusy(true);
    try {
      const pdfBytes = await htmlElementToPdfBytes(previewRef.current, {
        marginMm: 14,
        scale: 2,
      });
      downloadUint8Array(pdfBytes, `${stripExtension(file.name)}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Word (.docx) belgenizi buraya bırakın'}
        subtitle="Biçimlendirmesiyle birlikte önizleyin ve PDF, HTML veya TXT olarak dışa aktarın"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {html && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportPdf}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              PDF Olarak İndir
            </button>
            <button
              onClick={() =>
                downloadText(
                  `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${file?.name}</title><style>body{font-family:sans-serif;max-width:800px;margin:40px auto;line-height:1.6;padding:0 20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 10px}</style></head><body>${html}</body></html>`,
                  `${stripExtension(file!.name)}.html`,
                  'text/html;charset=utf-8'
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <FileCode className="h-4 w-4" /> HTML İndir
            </button>
            <button
              onClick={() => downloadText(rawText, `${stripExtension(file!.name)}.txt`)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <FileText className="h-4 w-4" /> Düz Metin (.txt)
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div
              ref={previewRef}
              className="doc-preview mx-auto max-w-[794px] rounded-lg bg-white p-10 text-slate-900 shadow-sm"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
