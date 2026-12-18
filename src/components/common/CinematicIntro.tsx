import React, { useEffect, useState } from 'react';
import { NurgulLogo } from './NurgulLogo';

interface CinematicIntroProps {
  onComplete: () => void;
}

const FLIP_FRAMES = [
  { tag: 'PDF STÜDYO', sub: 'BİRLEŞTİR • BÖL • SIKIŞTIR', accent: 'from-rose-600/85 to-red-900/90' },
  { tag: 'İMZA & KAŞE', sub: 'KVKK KARARTMA • ŞİFRELE', accent: 'from-amber-600/85 to-rose-900/90' },
  { tag: 'GÖRSEL STÜDYO', sub: 'VESİKALIK • ŞEFFAF PNG • KB', accent: 'from-fuchsia-600/85 to-purple-950/90' },
  { tag: 'OFİS PAKETİ', sub: 'WORD • EXCEL • POWERPOINT', accent: 'from-indigo-600/85 to-slate-950/90' },
  { tag: 'YAPAY ZEKA OCR', sub: 'TÜRKÇE METİN OKUMA', accent: 'from-cyan-600/85 to-indigo-950/90' },
  { tag: '30 ARAÇ', sub: '%100 CİHAZ İÇİ • SINIRSIZ', accent: 'from-rose-600/90 to-indigo-950/95' },
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'flip' | 'reveal' | 'exit'>('flip');
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    // Rapid Marvel-style page flip cadence
    const flipInterval = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % FLIP_FRAMES.length);
    }, 155);

    const tReveal = window.setTimeout(() => {
      window.clearInterval(flipInterval);
      setPhase('reveal');
    }, 1050);

    const tExit = window.setTimeout(() => {
      setPhase('exit');
    }, 3150);

    const tDone = window.setTimeout(() => {
      onComplete();
    }, 3850);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setPhase('exit');
        window.setTimeout(onComplete, 350);
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearInterval(flipInterval);
      window.clearTimeout(tReveal);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setPhase('exit');
    window.setTimeout(onComplete, 320);
  };

  const activeFrame = FLIP_FRAMES[frameIdx];

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#05060b] select-none ${
        phase === 'exit' ? 'cinema-warp-exit' : ''
      }`}
    >
      {/* Dramatic Crimson-to-Indigo Hollywood Vignette Backdrop */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          phase === 'flip' ? 'opacity-100' : 'opacity-90'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(225,29,72,0.34) 0%, rgba(79,70,229,0.22) 38%, rgba(5,6,11,0.98) 78%)',
        }}
      />

      {/* Subtle Cinema Film Grain Lines */}
      <div className="cinema-scanlines pointer-events-none absolute inset-0 opacity-20" />

      {/* Top & Bottom Hollywood Widescreen Letterbox Bars */}
      <div
        className={`pointer-events-none absolute top-0 left-0 right-0 z-30 h-[9vh] bg-black transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === 'exit' ? '-translate-y-full' : 'translate-y-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute bottom-0 left-0 right-0 z-30 h-[9vh] bg-black transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          phase === 'exit' ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* PHASE 1: Marvel-style Rapid Flipping Studio Panels */}
      {phase === 'flip' && (
        <div className="cinema-flip-stage relative z-10 flex items-center justify-center px-6">
          <div
            key={frameIdx}
            className={`cinema-page-flip flex h-56 w-[min(88vw,560px)] flex-col items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br ${activeFrame.accent} px-8 text-center shadow-[0_0_90px_rgba(225,29,72,0.45)] backdrop-blur-md sm:h-64`}
          >
            <span className="text-[11px] font-bold tracking-[0.42em] text-rose-200/90 uppercase">
              NURGÜL STUDIO PRESENTS
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[0.12em] text-white sm:text-5xl">
              {activeFrame.tag}
            </h2>
            <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-white/80 uppercase">
              {activeFrame.sub}
            </p>
          </div>
        </div>
      )}

      {/* PHASE 2 & 3: Grand Hollywood Camera Pull-Back Title Reveal */}
      {phase !== 'flip' && (
        <div className="cinema-title-pullback relative z-20 flex flex-col items-center px-6 text-center">
          {/* Anamorphic Horizontal Lens Flare */}
          <div className="cinema-lens-flare pointer-events-none absolute top-1/2 left-1/2 h-[2px] w-[110vw] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-rose-300 to-transparent opacity-80 blur-[1px]" />
          <div className="cinema-lens-flare pointer-events-none absolute top-1/2 left-1/2 h-16 w-[70vw] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-rose-500/35 to-transparent blur-2xl" />

          {/* Glowing Bespoke Prism "N" Monogram */}
          <div className="mb-5 animate-zoom-in">
            <NurgulLogo
              size={68}
              className="drop-shadow-[0_0_32px_rgba(244,63,94,0.65)]"
            />
          </div>

          {/* Marvel-Inspired Crimson/Glass Studio Title Plate */}
          <div className="relative overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-r from-rose-600/90 via-red-600/90 to-indigo-700/90 px-7 py-3.5 shadow-[0_0_80px_rgba(225,29,72,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] sm:px-12 sm:py-4">
            <div className="cinema-title-sheen pointer-events-none absolute inset-0" />
            <h1 className="font-display text-3xl font-extrabold tracking-[0.18em] text-white uppercase drop-shadow-md sm:text-5xl md:text-6xl">
              NURGÜL STUDIO
            </h1>
          </div>

          {/* Expanding Hollywood Subtitle Divider + Welcome Line */}
          <div className="mt-6 flex items-center gap-4">
            <span className="cinema-line-expand h-[1px] w-12 bg-gradient-to-r from-transparent to-rose-400/90 sm:w-20" />
            <p className="cinema-subtitle-reveal font-display text-sm font-bold tracking-[0.26em] text-rose-100 uppercase sm:text-lg">
              NURGÜL STUDIO&apos;YA HOŞ GELDİNİZ
            </p>
            <span className="cinema-line-expand h-[1px] w-12 bg-gradient-to-l from-transparent to-indigo-400/90 sm:w-20" />
          </div>

          <p className="cinema-subtitle-reveal mt-3 text-[11px] font-medium tracking-[0.32em] text-slate-400 uppercase">
            30 PROFESYONEL ARAÇ • SINIRSIZ &bull; ÖZEL TASARIM
          </p>
        </div>
      )}

      {/* Subtle Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute right-6 bottom-[11vh] z-40 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white"
      >
        Atla →
      </button>
    </div>
  );
};
