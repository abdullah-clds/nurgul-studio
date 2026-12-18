import React, { useState } from 'react';
import { PDFDocument, degrees, rgb } from '@cantoo/pdf-lib';
import { Download, Loader2, Stamp } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { PdfLivePreview } from '../../common/PdfLivePreview';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';
import { embedTurkishFont } from '../../../utils/pdfEngine';

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return rgb(r, g, b);
}

export const PdfWatermarkTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [text, setText] = useState('GİZLİ — KOPYALANAMAZ');
  const [fontSize, setFontSize] = useState(44);
  const [opacity, setOpacity] = useState(0.22);
  const [angle, setAngle] = useState(45);
  const [color, setColor] = useState('#dc2626');
  const [tiled, setTiled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setSuccess(null);
    setFile(f);
    setBytes(await readFileAsArrayBuffer(f));
  };

  const handleApply = async () => {
    if (!bytes || !file || !text.trim()) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const font = await embedTurkishFont(pdfDoc, true);
      const fillColor = hexToRgb(color);
      const textWidth = font.widthOfTextAtSize(text, fontSize);

      for (const page of pdfDoc.getPages()) {
        const { width, height } = page.getSize();
        if (tiled) {
          const stepX = Math.max(textWidth + 80, 220);
          const stepY = 180;
          for (let x = 20; x < width; x += stepX) {
            for (let y = 40; y < height; y += stepY) {
              page.drawText(text, {
                x,
                y,
                size: Math.min(fontSize, 28),
                font,
                color: fillColor,
                opacity,
                rotate: degrees(angle),
              });
            }
          }
        } else {
          const rad = (angle * Math.PI) / 180;
          const x = width / 2 - (textWidth / 2) * Math.cos(rad);
          const y = height / 2 - (textWidth / 2) * Math.sin(rad);
          page.drawText(text, {
            x,
            y,
            size: fontSize,
            font,
            color: fillColor,
            opacity,
            rotate: degrees(angle),
          });
        }
      }

      const out = await pdfDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-filigranli.pdf`);
      setSuccess('Filigran tüm sayfalara Türkçe karakter desteğiyle eklendi.');
    } catch (err) {
      setError(`Hata: ${err instanceof Error ? err.message : 'İşlem başarısız'}`);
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Filigran eklemek istediğiniz PDF dosyasını seçin'}
        subtitle="Türkçe karakterler (ğ, ü, ş, ı, ö, ç) tam desteklenir"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      {file && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Filigran Metni
              </label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['GİZLİ', 'TASLAK', 'ONAYLANDI', 'ŞİRKET İÇİ KULLANIM', 'ÖRNEKTİR'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setText(p)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Yazı Boyutu ({fontSize}pt)
                </label>
                <input
                  type="range"
                  min={16}
                  max={84}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Opaklık (%{Math.round(opacity * 100)})
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.02}
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Açı ({angle}°)
                </label>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  value={angle}
                  onChange={(e) => setAngle(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Renk
                </label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-700"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={tiled}
                onChange={(e) => setTiled(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Döşeme modu (Tüm sayfayı tekrarlayan desenle kapla)
            </label>

            <button
              onClick={handleApply}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stamp className="h-4 w-4" />}
              Filigran Ekle ve İndir
              {!busy && <Download className="h-4 w-4" />}
            </button>
          </div>

          {/* Real Live PDF Page Preview with Watermark Overlay */}
          <PdfLivePreview
            bytes={bytes}
            title="Canlı Filigran Önizleme"
            overlay={() =>
              tiled ? (
                <div className="grid h-full w-full grid-cols-2 grid-rows-3 place-items-center p-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        color,
                        opacity,
                        transform: `rotate(${-angle}deg)`,
                        fontSize: `${Math.max(10, Math.min(fontSize, 28) * 0.65)}px`,
                      }}
                      className="whitespace-nowrap font-bold select-none"
                    >
                      {text}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span
                    style={{
                      color,
                      opacity,
                      transform: `rotate(${-angle}deg)`,
                      fontSize: `${Math.max(12, fontSize * 0.65)}px`,
                    }}
                    className="whitespace-nowrap font-bold select-none"
                  >
                    {text}
                  </span>
                </div>
              )
            }
          />
        </div>
      )}
    </div>
  );
};
