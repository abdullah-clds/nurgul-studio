import React, { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Download, Loader2, Unlock } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import {
  downloadUint8Array,
  formatBytes,
  readFileAsArrayBuffer,
  stripExtension,
} from '../../../utils/fileHelpers';

export const PdfUnlockTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [password, setPassword] = useState('');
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

  const handleUnlock = async () => {
    if (!bytes || !file) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const pdfDoc = await PDFDocument.load(bytes, {
        password: password || undefined,
        ignoreEncryption: !password,
      });
      const out = await pdfDoc.save();
      downloadUint8Array(out, `${stripExtension(file.name)}-sifresiz.pdf`);
      setSuccess('PDF kilidi kaldırıldı ve şifresiz kopya indirildi.');
    } catch {
      setError('Parola hatalı veya bu şifreleme türü açılamadı. Lütfen doğru parolayı girin.');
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
        title={file ? `${file.name} (${formatBytes(file.size)})` : 'Şifresini kaldırmak istediğiniz PDF dosyasını seçin'}
        subtitle="Parolasını bildiğiniz PDF'ten kalıcı olarak şifre korumasını kaldırın"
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
        <div className="max-w-md space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mevcut PDF Parolası
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parolayı girin (sadece izin kilidi varsa boş bırakabilirsiniz)"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <button
            onClick={handleUnlock}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unlock className="h-4 w-4" />}
            Şifreyi Kaldır ve İndir
            {!busy && <Download className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
};
