import React, { useRef, useState } from 'react';
import { Upload, ShieldCheck } from 'lucide-react';

interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  accept,
  multiple = false,
  onFiles,
  title = 'Dosyaları buraya sürükleyip bırakın',
  subtitle = 'veya cihazınızdan seçmek için tıklayın',
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    onFiles(multiple ? arr : [arr[0]]);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`group relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 ${
        isDragging
          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 scale-[1.01]'
          : 'border-slate-300 bg-white/80 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-indigo-500/70 dark:hover:bg-slate-900'
      } ${compact ? 'p-5' : 'p-10 sm:p-12'} text-center`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="flex flex-col items-center justify-center gap-3">
        <div
          className={`flex items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
            isDragging
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
              : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
          } ${compact ? 'h-11 w-11' : 'h-14 w-14'}`}
        >
          <Upload className={compact ? 'h-5 w-5' : 'h-7 w-7'} />
        </div>

        <div>
          <p className={`font-semibold text-slate-800 dark:text-slate-100 ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
            {title}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {!compact && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dosyalar sunucuya yüklenmez — %100 cihazınızda işlenir
          </div>
        )}
      </div>
    </div>
  );
};
