import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { CATEGORIES, TOOLS, ToolCategory } from '../../types/tools';
import { ToolIcon } from './IconMap';

const SQUIRCLE_MAP: Record<ToolCategory, string> = {
  'pdf-edit': 'bg-gradient-to-br from-rose-500 to-pink-600 text-white',
  'pdf-security': 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
  'pdf-convert': 'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
  office: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
  image: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white',
  utilities: 'bg-gradient-to-br from-cyan-400 to-indigo-500 text-white',
};

interface SpotlightModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (id: string) => void;
  favorites: string[];
}

export const SpotlightModal: React.FC<SpotlightModalProps> = ({
  open,
  onClose,
  onSelectTool,
  favorites,
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) {
      // Show favorites first, then popular tools
      const favTools = TOOLS.filter((t) => favorites.includes(t.id));
      const rest = TOOLS.filter((t) => !favorites.includes(t.id));
      return [...favTools, ...rest].slice(0, 8);
    }
    return TOOLS.filter(
      (t) =>
        t.title.toLocaleLowerCase('tr-TR').includes(q) ||
        t.description.toLocaleLowerCase('tr-TR').includes(q) ||
        t.keywords.some((k) => k.toLocaleLowerCase('tr-TR').includes(q))
    );
  }, [query, favorites]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) =>
          results.length ? (i - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        onSelectTool(results[activeIdx].id);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIdx, onClose, onSelectTool]);

  if (!open) return null;

  const getCategoryLabel = (cat: ToolCategory) =>
    CATEGORIES.find((c) => c.id === cat)?.label || '';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/35 px-4 pt-[12vh] backdrop-blur-sm transition-opacity dark:bg-black/55"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="apple-spotlight-panel w-full max-w-2xl overflow-hidden rounded-[26px]"
      >
        {/* Spotlight Input Row */}
        <div className="flex items-center gap-3.5 border-b border-slate-900/8 px-5 py-4 dark:border-white/10">
          <Search className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Spotlight Arama — araç adı veya işlem yazın..."
            className="w-full bg-transparent text-[17px] font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900/10 text-slate-600 transition hover:bg-slate-900/20 dark:bg-white/15 dark:text-slate-200 dark:hover:bg-white/25"
              title="Temizle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-900/10 bg-slate-900/5 px-2 py-0.5 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-900/10 dark:border-white/10 dark:bg-white/10 dark:text-slate-400"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[52vh] overflow-y-auto p-2.5">
          <div className="mb-1.5 px-3 pt-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {query.trim()
              ? `Sonuçlar (${results.length})`
              : 'Hızlı Erişim — Favoriler & Araçlar'}
          </div>

          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              &ldquo;{query}&rdquo; ile eşleşen bir araç bulunamadı.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((tool, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={tool.id}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      onSelectTool(tool.id);
                      onClose();
                    }}
                    className={`flex w-full items-center gap-3.5 rounded-[16px] px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                        : 'text-slate-800 hover:bg-slate-900/5 dark:text-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <div
                      className={`apple-squircle flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${
                        SQUIRCLE_MAP[tool.category]
                      }`}
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-semibold ${
                          isSelected ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {tool.title}
                      </p>
                      <p
                        className={`truncate text-xs ${
                          isSelected
                            ? 'text-blue-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tool.description}
                      </p>
                    </div>

                    <span
                      className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold sm:inline-block ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-900/6 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {getCategoryLabel(tool.category)}
                    </span>

                    {isSelected && (
                      <CornerDownLeft className="h-4 w-4 shrink-0 text-white/85" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Spotlight Footer Hints */}
        <div className="flex items-center justify-between border-t border-slate-900/8 bg-slate-900/[0.025] px-5 py-2.5 text-[11px] text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Gezin</span>
            <span>↵ Aç</span>
            <span>ESC Kapat</span>
          </div>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            Nurgül Studio Spotlight
          </span>
        </div>
      </div>
    </div>
  );
};
