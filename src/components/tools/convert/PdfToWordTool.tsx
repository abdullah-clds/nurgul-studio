import React, { useState } from 'react';
import { Document, HeadingLevel, Packer, PageBreak, Paragraph, TextRun } from 'docx';
import { Copy, Download, FileText, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadBlob,
  downloadText,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { extractTextFromPdf } from '../../../utils/pdfEngine';

export const PdfToWordTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<{ pageNumber: number; text: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setBusy(true);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const extracted = await extractTextFromPdf(buf);
      setPages(extracted);
    } finally {
      setBusy(false);
    }
  };

  const fullText = pages
    .map((p) => `--- Sayfa ${p.pageNumber} ---\n${p.text}`)
    .join('\n\n');

  const exportDocx = async () => {
    if (!file || pages.length === 0) return;
    const children: Paragraph[] = [];

    pages.forEach((p, idx) => {
      if (idx > 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }
      children.push(
        new Paragraph({
          text: `Sayfa ${p.pageNumber}`,
          heading: HeadingLevel.HEADING_3,
          spacing: { after: 120 },
        })
      );
      const lines = p.text.split('\n');
      for (const line of lines) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: line, font: 'Calibri', size: 22 })],
            spacing: { after: 80 },
          })
        );
      }
    });

    const doc = new Document({
      sections: [{ children }],
    });

    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${stripExtension(file.name)}.docx`);
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Word (.docx) veya Metin çıkarmak istediğiniz PDF dosyasını seçin'}
        subtitle="PDF içeriğini düzenlenebilir Microsoft Word (.docx) veya TXT olarak indirin"
      />

      {busy && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          PDF metinleri çıkarılıyor...
        </div>
      )}

      {pages.length > 0 && !busy && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportDocx}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <FileText className="h-4 w-4" /> Word (.docx) İndir
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={() => downloadText(fullText, `${stripExtension(file!.name)}.txt`)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download className="h-4 w-4" /> TXT İndir
            </button>
            <button
              onClick={() => {
                navigator.clipboard.writeText(fullText);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Copy className="h-4 w-4" /> {copied ? 'Kopyalandı!' : 'Metni Kopyala'}
            </button>
          </div>

          <textarea
            value={fullText}
            readOnly
            rows={14}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          />

          <p className="text-xs text-slate-500">
            Not: PDF taranmış bir görsel ise (metin katmanı yoksa), sol menüdeki <strong>OCR Metin Okuma</strong> aracını kullanabilirsiniz.
          </p>
        </div>
      )}
    </div>
  );
};
