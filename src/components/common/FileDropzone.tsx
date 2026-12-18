import React, { useRef, useState } from 'react';
import { Upload, ShieldCheck, CheckCircle2 } from 'lucide-react';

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
  const [justDropped, setJustDropped] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    setJustDropped(true);
    setTimeout(() => setJustDropped(false), 1200);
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
      className={`group relative cursor-pointer overflow-hidden rounded-[22px] border border-dashed transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isDragging
          ? 'scale-[1.018] border-indigo-500 bg-indigo-500/12 shadow-xl shadow-indigo-500/20'
          : justDropped
          ? 'scale-[0.99] border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/15'
          : 'border-slate-300/90 bg-white/45 hover:scale-[1.005] hover:border-indigo-400 hover:bg-white/75 dark:border-white/15 dark:bg-white/[0.03] dark:hover:border-indigo-400/60 dark:hover:bg-white/[0.06]'
      } ${compact ? 'p-5' : 'p-10 sm:p-12'} text-center backdrop-blur-md`}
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
          className={`apple-squircle flex items-center justify-center rounded-[18px] transition-all duration-300 group-hover:scale-108 ${
            justDropped
              ? 'scale-110 bg-gradient-to-br from-emerald-400 to-teal-600 text-white'
              : isDragging
              ? 'scale-110 bg-gradient-to-br from-indigo-500 to-blue-600 text-white'
              : 'bg-gradient-to-br from-slate-900 to-slate-700 text-white dark:from-indigo-500 dark:to-violet-600'
          } ${compact ? 'h-11 w-11' : 'h-14 w-14'}`}
        >
          {justDropped ? (
            <CheckCircle2 className={compact ? 'h-5 w-5' : 'h-7 w-7'} />
          ) : (
            <Upload className={compact ? 'h-5 w-5' : 'h-7 w-7'} />
          )}
        </div>

        <div>
          <p
            className={`font-semibold tracking-[-0.015em] text-slate-900 dark:text-white ${
              compact ? 'text-sm' : 'text-base sm:text-lg'
            }`}
          >
            {title}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {!compact && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dosyalar sunucuya yüklenmez — %100 cihazınızda işlenir
          </div>
        )}
      </div>
    </div>
  );
};
