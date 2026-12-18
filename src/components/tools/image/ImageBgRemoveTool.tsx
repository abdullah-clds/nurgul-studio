import React, { useEffect, useRef, useState } from 'react';
import { Download, Eraser } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadBlob, stripExtension } from '../../../utils/fileHelpers';

function hexToRgbTuple(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  return [
    parseInt(c.slice(0, 2), 16),
    parseInt(c.slice(2, 4), 16),
    parseInt(c.slice(4, 6), 16),
  ];
}

export const ImageBgRemoveTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [targetColor, setTargetColor] = useState('#ffffff');
  const [tolerance, setTolerance] = useState(48);
  const [smoothEdge, setSmoothEdge] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFile = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      setFile(f);
      setImgEl(img);
    };
    img.src = url;
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const c = canvasRef.current;
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(imgEl, 0, 0);

    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const data = imgData.data;
    const [tr, tg, tb] = hexToRgbTuple(targetColor);
    const maxDist = tolerance * 2.2;

    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - tr;
      const dg = data[i + 1] - tg;
      const db = data[i + 2] - tb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= maxDist) {
        data[i + 3] = 0;
      } else if (smoothEdge && dist <= maxDist + 28) {
        const factor = (dist - maxDist) / 28;
        data[i + 3] = Math.round(data[i + 3] * factor);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, [imgEl, targetColor, tolerance, smoothEdge]);

  const handleDownload = () => {
    if (!canvasRef.current || !file) return;
    canvasRef.current.toBlob((b) => {
      if (b) downloadBlob(b, `${stripExtension(file.name)}-seffaf.png`);
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        onFiles={handleFile}
        compact={!!file}
        title={
          file
            ? file.name
            : 'Arka planını şeffaf yapmak istediğiniz logo, imza veya kaşeyi seçin'
        }
        subtitle="Beyaz kağıda atılmış imza, şirket logosu veya kaşeyi tek tıkla şeffaf PNG yapın"
      />

      {imgEl && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Kaldırılacak Arka Plan Rengi
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={targetColor}
                    onChange={(e) => setTargetColor(e.target.value)}
                    className="h-9 w-16 cursor-pointer rounded-lg border border-slate-300 p-0.5"
                  />
                  <button
                    onClick={() => setTargetColor('#ffffff')}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Beyaz
                  </button>
                  <button
                    onClick={() => setTargetColor('#000000')}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Siyah
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span>Hassasiyet (Tolerans)</span>
                  <span>{tolerance}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={140}
                  value={tolerance}
                  onChange={(e) => setTolerance(parseInt(e.target.value, 10))}
                  className="w-full accent-purple-600"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={smoothEdge}
                  onChange={(e) => setSmoothEdge(e.target.checked)}
                  className="rounded accent-purple-600"
                />
                Yumuşak kenar geçişi
              </label>
            </div>

            <button
              onClick={handleDownload}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
            >
              <Eraser className="h-4 w-4" /> Şeffaf PNG İndir
              <Download className="h-4 w-4" />
            </button>
          </div>

          <div
            className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-4 lg:col-span-8 dark:border-slate-800"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              backgroundColor: '#f8fafc',
            }}
          >
            <canvas ref={canvasRef} className="max-h-[460px] max-w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
