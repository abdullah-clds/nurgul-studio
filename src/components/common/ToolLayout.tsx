import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { ToolDefinition } from '../../types/tools';
import { ToolIcon } from './IconMap';

interface ToolLayoutProps {
  tool: ToolDefinition;
  onBack: () => void;
  children: React.ReactNode;
}

const CATEGORY_GRADIENT: Record<string, string> = {
  'pdf-edit': 'bg-gradient-to-br from-rose-500 to-pink-600 text-white',
  'pdf-security': 'bg-gradient-to-br from-amber-400 to-orange-500 text-white',
  'pdf-convert': 'bg-gradient-to-br from-sky-500 to-blue-600 text-white',
  office: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
  image: 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white',
  utilities: 'bg-gradient-to-br from-cyan-400 to-indigo-500 text-white',
};

export const ToolLayout: React.FC<ToolLayoutProps> = ({ tool, onBack, children }) => {
  return (
    <div className="notebook-stage mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
      <div className="animate-notebook-open">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="apple-glass flex h-11 w-11 items-center justify-center rounded-2xl text-slate-700 transition hover:scale-105 hover:text-slate-950 active:scale-95 dark:text-slate-200 dark:hover:text-white"
              title="Tüm Araçlara Dön"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div
              className={`apple-squircle flex h-12 w-12 items-center justify-center rounded-[16px] ${
                CATEGORY_GRADIENT[tool.category] || 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white'
              }`}
            >
              <ToolIcon name={tool.icon} className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white sm:text-2xl">
                {tool.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {tool.description}
              </p>
            </div>
          </div>

          <div className="apple-pill-bar hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 sm:inline-flex">
            <ShieldCheck className="h-4 w-4" />
            Cihaz İçi Güvenli İşlem
          </div>
        </div>

        <div className="apple-glass notebook-sheen relative overflow-hidden rounded-[28px] p-5 sm:p-7">
          {children}
        </div>
      </div>
    </div>
  );
};
