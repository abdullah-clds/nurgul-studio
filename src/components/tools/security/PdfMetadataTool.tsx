import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Eraser, Loader2, Save } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { PdfLivePreview } from '../../common/PdfLivePreview';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';

export const PdfMetadataTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [meta, setMeta] = useState({
    title: '',
    author: '',
    subject: '',
    keywords: '',
    creator: '',
    producer: '',
  });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSuccess(null);
    const buf = await readFileAsArrayBuffer(f);
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
    setFile(f);
    setBytes(buf);
    setMeta({
      title: doc.getTitle() || '',
      author: doc.getAuthor() || '',
      subject: doc.getSubject() || '',
      keywords: doc.getKeywords() || '',
      creator: doc.getCreator() || '',
      producer: doc.getProducer() || '',
    });
  };

  const handleClearAll = () => {
    setMeta({
      title: '',
      author: '',
      subject: '',
      keywords: '',
      creator: '',
      producer: '',
    });
  };

  const handleSave = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setSuccess(null);
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      doc.setTitle(meta.title);
      doc.setAuthor(meta.author);
      doc.setSubject(meta.subject);
      doc.setKeywords(
        meta.keywords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );
      doc.setCreator(meta.creator);
      doc.setProducer(meta.producer);
      const out = await doc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-metadata.pdf`);
      setSuccess('Metadata güncellendi ve yeni PDF indirildi.');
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Metadata bilgilerini incelemek istediğiniz PDF dosyasını seçin'}
        subtitle="Yazar, başlık, yazılım bilgisini düzenleyin veya gizlilik için tamamen temizleyin"
      />

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      {file && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { key: 'title', label: 'Başlık (Title)' },
              { key: 'author', label: 'Yazar (Author)' },
              { key: 'subject', label: 'Konu (Subject)' },
              { key: 'keywords', label: 'Anahtar Kelimeler (virgülle ayırın)' },
              { key: 'creator', label: 'Oluşturan Uygulama (Creator)' },
              { key: 'producer', label: 'PDF Üreticisi (Producer)' },
            ].map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={meta[field.key as keyof typeof meta]}
                  onChange={(e) =>
                    setMeta((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleClearAll}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <Eraser className="h-4 w-4" /> Tüm Metadata&apos;yı Temizle (Gizlilik)
            </button>

            <button
              onClick={handleSave}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Kaydet ve İndir
              {!busy && <Download className="h-4 w-4" />}
            </button>
          </div>
          </div>

          <div className="lg:col-span-5">
            <PdfLivePreview bytes={bytes} title="Belge Önizleme" />
          </div>
        </div>
      )}
    </div>
  );
};
