import React, { useState } from 'react';
import JSZip from 'jszip';
import { Download, File, FolderArchive, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../common/FileDropzone';
import { downloadBlob, formatBytes } from '../../../utils/fileHelpers';

interface ZipEntry {
  name: string;
  size: number;
  dir: boolean;
  zipObj: JSZip.JSZipObject;
}

export const ZipTool: React.FC = () => {
  const [tab, setTab] = useState<'create' | 'extract'>('create');
  const [filesToZip, setFilesToZip] = useState<File[]>([]);
  const [zipName, setZipName] = useState('ofispak-arsiv.zip');
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [archiveName, setArchiveName] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreateZip = async () => {
    if (filesToZip.length === 0) return;
    setBusy(true);
    try {
      const zip = new JSZip();
      for (const f of filesToZip) {
        zip.file(f.name, f);
      }
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      downloadBlob(blob, zipName.endsWith('.zip') ? zipName : `${zipName}.zip`);
    } finally {
      setBusy(false);
    }
  };

  const handleOpenZip = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(f);
      const list: ZipEntry[] = [];
      zip.forEach((relativePath, zipObj) => {
        if (!zipObj.dir) {
          list.push({
            name: relativePath,
            size: (zipObj as unknown as { _data?: { uncompressedSize?: number } })._data
              ?.uncompressedSize || 0,
            dir: zipObj.dir,
            zipObj,
          });
        }
      });
      setArchiveName(f.name);
      setEntries(list);
    } finally {
      setBusy(false);
    }
  };

  const extractSingle = async (entry: ZipEntry) => {
    const blob = await entry.zipObj.async('blob');
    const cleanName = entry.name.split('/').pop() || entry.name;
    downloadBlob(blob, cleanName);
  };

  return (
    <div className="space-y-5">
      <div className="flex max-w-md rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/60">
        <button
          onClick={() => setTab('create')}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'create'
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          ZIP Oluştur (Sıkıştır)
        </button>
        <button
          onClick={() => setTab('extract')}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'extract'
              ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          ZIP Aç & İncele
        </button>
      </div>

      {tab === 'create' ? (
        <div className="space-y-4">
          <FileDropzone
            multiple
            onFiles={(fs) => setFilesToZip((prev) => [...prev, ...fs])}
            compact={filesToZip.length > 0}
            title="ZIP içine eklenecek tüm dosyaları sürükleyip bırakın"
            subtitle="Her türden dosya desteklenir (PDF, Word, Excel, görseller vb.)"
          />

          {filesToZip.length > 0 && (
            <div className="space-y-3">
              <div className="max-h-60 space-y-1.5 overflow-y-auto">
                {filesToZip.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <File className="h-4 w-4 text-indigo-500" />
                      <span className="truncate font-medium">{f.name}</span>
                      <span className="text-slate-400">({formatBytes(f.size)})</span>
                    </div>
                    <button
                      onClick={() => setFilesToZip((p) => p.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={zipName}
                  onChange={(e) => setZipName(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  onClick={handleCreateZip}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FolderArchive className="h-4 w-4" />}
                  ZIP Oluştur ve İndir ({filesToZip.length} Dosya)
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <FileDropzone
            accept=".zip,application/zip"
            onFiles={handleOpenZip}
            compact={entries.length > 0}
            title={archiveName ? `${archiveName} (${entries.length} dosya)` : 'Açmak istediğiniz ZIP dosyasını seçin'}
            subtitle="Arşiv içeriğini anında görüntüleyin ve istediğiniz dosyayı tek tek indirin"
          />

          {entries.length > 0 && (
            <div className="max-h-80 space-y-1.5 overflow-y-auto">
              {entries.map((e) => (
                <div
                  key={e.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-2 truncate">
                    <File className="h-4 w-4 text-cyan-500" />
                    <span className="truncate font-medium">{e.name}</span>
                    {e.size > 0 && <span className="text-slate-400">({formatBytes(e.size)})</span>}
                  </div>
                  <button
                    onClick={() => extractSingle(e)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                  >
                    <Download className="h-3.5 w-3.5" /> Çıkar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
