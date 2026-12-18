import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadBlob, stripExtension } from '../../../utils/fileHelpers';

export const ImageEditorTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setFile(f);
      setImgEl(img);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setBrightness(100);
      setContrast(100);
      setGrayscale(0);
    };
    img.src = url;
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const c = canvasRef.current;
    const isSide = rotation % 180 !== 0;
    c.width = isSide ? imgEl.naturalHeight : imgEl.naturalWidth;
    c.height = isSide ? imgEl.naturalWidth : imgEl.naturalHeight;
    const ctx = c.getContext('2d')!;
    ctx.save();
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%)`;
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2);
    ctx.restore();
  }, [imgEl, rotation, flipH, flipV, brightness, contrast, grayscale]);

  const applyDocumentScanPreset = () => {
    setGrayscale(100);
    setBrightness(115);
    setContrast(155);
  };

  const resetAll = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setGrayscale(0);
  };

  const exportImg = (type: 'image/png' | 'image/jpeg') => {
    if (!canvasRef.current || !file) return;
    canvasRef.current.toBlob(
      (b) => {
        if (b)
          downloadBlob(
            b,
            `${stripExtension(file.name)}-duzenlenmis.${type === 'image/png' ? 'png' : 'jpg'}`
          );
      },
      type,
      0.92
    );
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        onFiles={handleFile}
        compact={!!file}
        title={file ? file.name : 'Düzenlemek istediğiniz görseli seçin'}
        subtitle="Döndürme, çevirme, parlaklık/kontrast ve tek tıkla Belge Tarama filtresi"
      />

      {imgEl && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              >
                <RotateCw className="h-4 w-4" /> 90° Sağa
              </button>
              <button
                onClick={() => setRotation((r) => (r + 270) % 360)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              >
                <RotateCcw className="h-4 w-4" /> 90° Sola
              </button>
              <button
                onClick={() => setFlipH((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              >
                <FlipHorizontal className="h-4 w-4" /> Yatay Çevir
              </button>
              <button
                onClick={() => setFlipV((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
              >
                <FlipVertical className="h-4 w-4" /> Dikey Çevir
              </button>
            </div>

            <button
              onClick={applyDocumentScanPreset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              <Sparkles className="h-4 w-4" /> Belge Tarama Efekti (Siyah-Beyaz Net)
            </button>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Parlaklık</span>
                  <span>%{brightness}</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={180}
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Kontrast</span>
                  <span>%{contrast}</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={220}
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Siyah-Beyaz</span>
                  <span>%{grayscale}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={grayscale}
                  onChange={(e) => setGrayscale(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>
              <button
                onClick={resetAll}
                className="w-full text-center text-xs font-medium text-slate-500 hover:underline"
              >
                Ayarları Sıfırla
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => exportImg('image/jpeg')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" /> JPG İndir
              </button>
              <button
                onClick={() => exportImg('image/png')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" /> PNG İndir
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-4 lg:col-span-8 dark:border-slate-800 dark:bg-slate-950">
            <canvas ref={canvasRef} className="max-h-[480px] max-w-full rounded shadow-sm object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
