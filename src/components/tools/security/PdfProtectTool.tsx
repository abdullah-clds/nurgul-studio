import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Loader2, Lock } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { PdfLivePreview } from '../../common/PdfLivePreview';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';

export const PdfProtectTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
  const [allowModify, setAllowModify] = useState(false);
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

  const handleProtect = async () => {
    if (!bytes || !file) return;
    if (!userPassword.trim()) {
      setError('Lütfen bir açılış parolası belirleyin.');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      pdfDoc.encrypt({
        userPassword: userPassword.trim(),
        ownerPassword: ownerPassword.trim() || userPassword.trim(),
        permissions: {
          printing: allowPrint ? 'highResolution' : false,
          copying: allowCopy,
          modifying: allowModify,
          annotating: allowModify,
          fillingForms: allowModify,
          contentAccessibility: allowCopy,
          documentAssembly: allowModify,
        },
      });
      const out = await pdfDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-sifreli.pdf`);
      setSuccess('PDF başarıyla şifrelendi ve indirildi.');
    } catch (err) {
      setError(`Şifreleme hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Şifrelemek istediğiniz PDF dosyasını seçin'}
        subtitle="Açılış parolası ve yazdırma/kopyalama izinleri belirleyin"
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
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Açılış Parolası (Zorunlu)
              </label>
              <input
                type="password"
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                placeholder="Örn: Sirket2026!"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Yönetici Parolası (Opsiyonel)
              </label>
              <input
                type="password"
                value={ownerPassword}
                onChange={(e) => setOwnerPassword(e.target.value)}
                placeholder="Boş bırakılabilir"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Belge İzinleri</p>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={allowPrint}
                onChange={(e) => setAllowPrint(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Yazdırmaya izin ver
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={allowCopy}
                onChange={(e) => setAllowCopy(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Metin / görsel kopyalamaya izin ver
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={allowModify}
                onChange={(e) => setAllowModify(e.target.checked)}
                className="rounded accent-indigo-600"
              />
              Belge düzenlemeye izin ver
            </label>
          </div>

          <button
            onClick={handleProtect}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            PDF Şifrele ve İndir
            {!busy && <Download className="h-4 w-4" />}
          </button>
          </div>

          <div className="lg:col-span-5">
            <PdfLivePreview
              bytes={bytes}
              title="Şifrelenecek Belge Önizleme"
              overlay={() =>
                userPassword.trim() ? (
                  <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-1 text-[10px] font-bold text-white shadow">
                    <Lock className="h-3 w-3" /> Parola Korumalı
                  </div>
                ) : null
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};
