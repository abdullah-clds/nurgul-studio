import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Loader2 } from 'lucide-react';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../utils/pdfEngine';

interface PdfLivePreviewProps {
  bytes: ArrayBuffer | null;
  pageNumber?: number;
  onPageChange?: (page: number) => void;
  onPageCount?: (count: number) => void;
  title?: string;
  /** Optional live overlay rendered directly over the PDF page (e.g. watermark, page numbers, lock badge) */
  overlay?: (info: { page: number; total: number }) => React.ReactNode;
  maxWidthClass?: string;
}

/**
 * Reusable live PDF document previewer with page navigation and real-time overlay support.
 */
export const PdfLivePreview: React.FC<PdfLivePreviewProps> = ({
  bytes,
  pageNumber,
  onPageChange,
  onPageCount,
  title = 'Canlı Belge Önizleme',
  overlay,
  maxWidthClass = 'max-w-md',
}) => {
  const [internalPage, setInternalPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const currentPage = pageNumber ?? internalPage;

  const setPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages || 1, next));
    setInternalPage(clamped);
    onPageChange?.(clamped);
  };

  useEffect(() => {
    if (!bytes) {
      setImgUrl(null);
      setTotalPages(0);
      return;
    }
    let cancelled = false;
    setLoading(true);
    loadPdfJsDocument(bytes)
      .then(async (doc) => {
        if (cancelled) return;
        setTotalPages(doc.numPages);
        onPageCount?.(doc.numPages);
        const safePage = Math.min(currentPage, doc.numPages);
        const url = await renderPdfPageToDataUrl(doc, safePage, 1.25, 'image/jpeg', 0.86);
        if (!cancelled) setImgUrl(url);
      })
      .catch(() => {
        if (!cancelled) setImgUrl(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bytes, currentPage]);

  if (!bytes) return null;

  return (
    <div className="rounded-[22px] border border-white/60 bg-slate-900/[0.03] p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.03]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
          <Eye className="h-3.5 w-3.5 text-indigo-500" />
          {title}
        </span>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1 || loading}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300/80 bg-white/80 text-slate-700 transition hover:bg-white disabled:opacity-35 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
              title="Önceki Sayfa"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages || loading}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300/80 bg-white/80 text-slate-700 transition hover:bg-white disabled:opacity-35 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
              title="Sonraki Sayfa"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className={`relative mx-auto overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-md dark:border-slate-700 ${maxWidthClass}`}>
        {loading && !imgUrl ? (
          <div className="flex aspect-[1/1.41] items-center justify-center text-xs text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          </div>
        ) : imgUrl ? (
          <div className="relative select-none">
            <img src={imgUrl} alt={`Sayfa ${currentPage}`} className="block w-full" draggable={false} />
            {overlay && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {overlay({ page: currentPage, total: totalPages || 1 })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex aspect-[1/1.41] items-center justify-center p-6 text-center text-xs text-slate-400">
            Önizleme oluşturulamadı (belge şifreli olabilir).
          </div>
        )}
      </div>
    </div>
  );
};
