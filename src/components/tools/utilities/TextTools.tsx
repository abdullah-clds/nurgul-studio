import React, { useState } from 'react';
import { Copy, Eraser } from 'lucide-react';

export const TextTools: React.FC = () => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatus(msg);
    setTimeout(() => setStatus(null), 2200);
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const lines = text ? text.split('\n').length : 0;
  const readMins = Math.max(1, Math.ceil(words / 200));

  const actions = [
    {
      label: 'BÜYÜK HARF (TR)',
      fn: () => setText(text.toLocaleUpperCase('tr-TR')),
    },
    {
      label: 'küçük harf (TR)',
      fn: () => setText(text.toLocaleLowerCase('tr-TR')),
    },
    {
      label: 'Başlık Düzeni',
      fn: () =>
        setText(
          text
            .toLocaleLowerCase('tr-TR')
            .replace(/(^|\s)\S/g, (l) => l.toLocaleUpperCase('tr-TR'))
        ),
    },
    {
      label: 'Tekrar Satırları Sil',
      fn: () => {
        const unique = Array.from(new Set(text.split('\n')));
        setText(unique.join('\n'));
        notify('Tekrarlayan satırlar temizlendi.');
      },
    },
    {
      label: 'Boş Satırları Temizle',
      fn: () =>
        setText(
          text
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .join('\n')
        ),
    },
    {
      label: 'A → Z Sırala',
      fn: () =>
        setText(
          text
            .split('\n')
            .sort((a, b) => a.localeCompare(b, 'tr'))
            .join('\n')
        ),
    },
    {
      label: 'JSON Biçimlendir',
      fn: () => {
        try {
          setText(JSON.stringify(JSON.parse(text), null, 2));
          notify('Geçerli JSON biçimlendirildi.');
        } catch {
          notify('Hata: Geçersiz JSON formatı!');
        }
      },
    },
    {
      label: 'JSON Sıkıştır',
      fn: () => {
        try {
          setText(JSON.stringify(JSON.parse(text)));
          notify('JSON tek satıra sıkıştırıldı.');
        } catch {
          notify('Hata: Geçersiz JSON formatı!');
        }
      },
    },
    {
      label: 'Base64 Kodla',
      fn: () => {
        try {
          const bytes = new TextEncoder().encode(text);
          let bin = '';
          bytes.forEach((b) => (bin += String.fromCharCode(b)));
          setText(btoa(bin));
        } catch {
          notify('Kodlama hatası.');
        }
      },
    },
    {
      label: 'Base64 Çöz',
      fn: () => {
        try {
          const bin = atob(text.trim());
          const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
          setText(new TextDecoder().decode(bytes));
        } catch {
          notify('Hata: Geçersiz Base64 verisi!');
        }
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={a.fn}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-500/20"
          >
            {a.label}
          </button>
        ))}
      </div>

      {status && (
        <div className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          {status}
        </div>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={14}
        placeholder="Metninizi, listenizi, JSON veya Base64 verinizi buraya yapıştırın..."
        className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap gap-4 font-medium text-slate-600 dark:text-slate-300">
          <span>
            <strong>{words}</strong> kelime
          </span>
          <span>
            <strong>{chars}</strong> karakter
          </span>
          <span>
            <strong>{lines}</strong> satır
          </span>
          <span>~{readMins} dk okuma</span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              navigator.clipboard.writeText(text);
              notify('Panoya kopyalandı!');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
          >
            <Copy className="h-3.5 w-3.5" /> Kopyala
          </button>
          <button
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <Eraser className="h-3.5 w-3.5" /> Temizle
          </button>
        </div>
      </div>
    </div>
  );
};
