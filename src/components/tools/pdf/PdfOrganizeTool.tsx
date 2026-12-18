import React, { useState } from 'react';
import { PDFDocument, degrees } from '@cantoo/pdf-lib';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Download,
  FilePlus,
  Loader2,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../../utils/pdfEngine';

interface PageCard {
  id: string;
  originalIndex: number | null; // null means blank page
  rotation: number;
  thumb: string | null;
}

export const PdfOrganizeTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [pages, setPages] = useState<PageCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setLoading(true);
    setError(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const pdfJsDoc = await loadPdfJsDocument(buf);
      const list: PageCard[] = [];
      for (let i = 1; i <= pdfJsDoc.numPages; i++) {
        const thumb = await renderPdfPageToDataUrl(pdfJsDoc, i, 0.45, 'image/jpeg', 0.75);
        list.push({
          id: `p-${i}-${Date.now()}`,
          originalIndex: i - 1,
          rotation: 0,
          thumb,
        });
      }
      setFile(f);
      setBytes(buf);
      setPages(list);
    } catch {
      setError('PDF önizlemesi oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  const rotatePage = (id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const rotateAll = () => {
    setPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + 90) % 360 })));
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    setPages((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const duplicatePage = (idx: number) => {
    setPages((prev) => {
      const item = prev[idx];
      const copy: PageCard = { ...item, id: `dup-${Date.now()}-${Math.random()}` };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const insertBlankPage = () => {
    setPages((prev) => [
      ...prev,
      { id: `blank-${Date.now()}`, originalIndex: null, rotation: 0, thumb: null },
    ]);
  };

  const handleSave = async () => {
    if (!bytes || !file || pages.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();

      for (const p of pages) {
        if (p.originalIndex === null) {
          outDoc.addPage([595.28, 841.89]); // A4 blank
        } else {
          const [copied] = await outDoc.copyPages(srcDoc, [p.originalIndex]);
          if (p.rotation !== 0) {
            const existingRot = copied.getRotation().angle;
            copied.setRotation(degrees((existingRot + p.rotation) % 360));
          }
          outDoc.addPage(copied);
        }
      }

      const outBytes = await outDoc.save({ useObjectStreams: true });
      downloadUint8Array(outBytes, `${stripExtension(file.name)}-duzenlenmis.pdf`);
    } catch (err) {
      setError(`Kaydetme hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFile}
        compact={!!file}
        title={file ? `${file.name} — ${pages.length} sayfa` : 'Sayfalarını düzenlemek istediğiniz PDF dosyasını seçin'}
        subtitle="Sayfaları sıralayın, 90° döndürün, kopyalayın, boş sayfa ekleyin veya silin"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          Sayfalar önizleniyor...
        </div>
      )}

      {pages.length > 0 && !loading && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={rotateAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCw className="h-3.5 w-3.5" /> Tümünü 90° Döndür
              </button>
              <button
                onClick={insertBlankPage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <FilePlus className="h-3.5 w-3.5" /> Boş A4 Sayfa Ekle
              </button>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              Yeni PDF İndir ({pages.length} Sayfa)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((p, idx) => (
              <div
                key={p.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-slate-100 p-2 dark:bg-slate-950">
                  <span className="absolute top-2 left-2 z-10 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  {p.thumb ? (
                    <img
                      src={p.thumb}
                      alt={`Sayfa ${idx + 1}`}
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                      className="max-h-full max-w-full object-contain shadow-xs transition-transform duration-200"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                      Boş A4 Sayfa
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-1.5 py-1.5 dark:border-slate-800">
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => movePage(idx, -1)}
                      disabled={idx === 0}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                      title="Sola Taşı"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => movePage(idx, 1)}
                      disabled={idx === pages.length - 1}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                      title="Sağa Taşı"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => rotatePage(p.id)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="90° Döndür"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => duplicatePage(idx)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Sayfayı Çoğalt"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setPages((prev) => prev.filter((x) => x.id !== p.id))}
                      className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20"
                      title="Sayfayı Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
