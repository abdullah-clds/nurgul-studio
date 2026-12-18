import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HorseProgress } from './HorseProgress';

interface DownloadToastState {
  visible: boolean;
  filename: string;
  progress: number;
  done: boolean;
}

/**
 * Global Apple Liquid Glass floating toast with galloping horse
 * that animates 0% -> 100% whenever any of the 30 tools downloads a file.
 */
export const HorseDownloadToast: React.FC = () => {
  const [state, setState] = useState<DownloadToastState>({
    visible: false,
    filename: '',
    progress: 0,
    done: false,
  });

  useEffect(() => {
    let timers: number[] = [];

    const onDownload = (e: Event) => {
      const custom = e as CustomEvent<{ filename: string }>;
      const filename = custom.detail?.filename || 'dosya';
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];

      setState({ visible: true, filename, progress: 18, done: false });
      timers.push(
        window.setTimeout(() => setState((s) => ({ ...s, progress: 64 })), 160),
        window.setTimeout(() => setState((s) => ({ ...s, progress: 100, done: true })), 460),
        window.setTimeout(
          () => setState((s) => ({ ...s, visible: false })),
          2400
        )
      );
    };

    window.addEventListener('nurgul:download', onDownload);
    return () => {
      window.removeEventListener('nurgul:download', onDownload);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  if (!state.visible) return null;

  return (
    <div className="fixed right-4 bottom-24 z-50 w-[330px] max-w-[calc(100vw-2rem)] animate-zoom-in lg:right-5 lg:bottom-5">
      <div className="relative">
        <HorseProgress
          progress={state.progress}
          label={state.done ? `İndirildi: ${state.filename}` : `Hazırlanıyor: ${state.filename}`}
          compact
        />
        {state.done && (
          <div className="mt-1.5 flex items-center justify-end gap-1.5 px-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Dosya cihazına kaydedildi
          </div>
        )}
      </div>
    </div>
  );
};
