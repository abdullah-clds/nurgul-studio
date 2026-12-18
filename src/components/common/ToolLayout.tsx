import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { ToolDefinition } from '../../types/tools';
import { ToolIcon } from './IconMap';

interface ToolLayoutProps {
  tool: ToolDefinition;
  onBack: () => void;
  children: React.ReactNode;
}

const CATEGORY_ACCENT: Record<string, string> = {
  'pdf-edit': 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  'pdf-security': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  'pdf-convert': 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  office: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  image: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  utilities: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
};

export const ToolLayout: React.FC<ToolLayoutProps> = ({ tool, onBack, children }) => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Tüm Araçlara Dön"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              CATEGORY_ACCENT[tool.category] || 'bg-indigo-500/10 text-indigo-600'
            }`}
          >
            <ToolIcon name={tool.icon} className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {tool.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 sm:inline-flex">
          <ShieldCheck className="h-4 w-4" />
          Yerel İşlem — Sıfır Veri Paylaşımı
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80 sm:p-6">
        {children}
      </div>
    </div>
  );
};
