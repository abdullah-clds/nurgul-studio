import React, { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { Copy, Download, FileText, Loader2, ScanText } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadBlob,
  downloadText,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToCanvas } from '../../../utils/pdfEngine';

export const OcrTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState<'tur' | 'eng' | 'tur+eng'>('tur+eng');
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [progress, setProgress] = useState(0);
  const [resultText, setResultText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunOcr = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResultText('');
    setProgress(0);
    setStatusText('OCR motoru hazırlanıyor (ilk kullanımda dil paketi indirilir)...');

    try {
      const worker = await createWorker(lang, 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const buf = await readFileAsArrayBuffer(file);
        const pdfDoc = await loadPdfJsDocument(buf);
        const pagesOut: string[] = [];

        for (let i = 1; i <= pdfDoc.numPages; i++) {
          setStatusText(`PDF Sayfa ${i} / ${pdfDoc.numPages} okunuyor...`);
          const canvas = await renderPdfPageToCanvas(pdfDoc, i, 2.0);
          const { data } = await worker.recognize(canvas);
          pagesOut.push(`--- Sayfa ${i} ---\n${data.text.trim()}`);
        }
        setResultText(pagesOut.join('\n\n'));
      } else {
        setStatusText('Görseldeki metin okunuyor...');
        const { data } = await worker.recognize(file);
        setResultText(data.text.trim());
      }

      await worker.terminate();
      setStatusText('Tamamlandı!');
      setProgress(100);
    } catch (err) {
      setError(`OCR hatası: ${err instanceof Error ? err.message : 'İşlem başarısız'}`);
    } finally {
      setBusy(false);
    }
  };

  const exportDocx = async () => {
    if (!resultText || !file) return;
    const doc = new Document({
      sections: [
        {
          children: resultText.split('\n').map(
            (line) =>
              new Paragraph({
                children: [new TextRun({ text: line, font: 'Calibri', size: 22 })],
              })
          ),
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadBlob(blob, `${stripExtension(file.name)}-ocr.docx`);
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*,.pdf,application/pdf"
        onFiles={(fs) => {
          setFile(fs[0]);
          setResultText('');
          setError(null);
        }}
        compact={!!file}
        title={
          file
            ? `${file.name} (${formatBytes(file.size)})`
            : 'Taranmış PDF, fatura veya belge fotoğrafını bırakın'
        }
        subtitle="Türkçe ve İngilizce yapay zeka destekli OCR — cihazınızda çalışır"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {file && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Belge Dili
            </label>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as typeof lang)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="tur+eng">Türkçe + İngilizce (Önerilen)</option>
              <option value="tur">Sadece Türkçe</option>
              <option value="eng">Sadece İngilizce</option>
            </select>
          </div>

          <button
            onClick={handleRunOcr}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanText className="h-4 w-4" />}
            {busy ? 'Metin Okunuyor...' : 'OCR Başlat'}
          </button>
        </div>
      )}

      {busy && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{statusText}</span>
            <span>%{progress}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {resultText && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(resultText);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Copy className="h-3.5 w-3.5" /> {copied ? 'Kopyalandı!' : 'Metni Kopyala'}
            </button>
            <button
              onClick={exportDocx}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <FileText className="h-3.5 w-3.5" /> Word (.docx) İndir
            </button>
            <button
              onClick={() => downloadText(resultText, `${stripExtension(file!.name)}-ocr.txt`)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" /> TXT İndir
            </button>
          </div>

          <textarea
            value={resultText}
            onChange={(e) => setResultText(e.target.value)}
            rows={14}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      )}
    </div>
  );
};
