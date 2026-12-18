import React, { useEffect, useState } from 'react';
import { NurgulLogo } from './NurgulLogo';

interface CinematicIntroProps {
  onComplete: () => void;
}

/**
 * Slow, elite entrance intro aligned with Nurgül Studio's Apple Liquid Glass typography.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'enter' | 'welcome' | 'exit'>('enter');

  useEffect(() => {
    const tWelcome = window.setTimeout(() => setPhase('welcome'), 1200);
    const tExit = window.setTimeout(() => setPhase('exit'), 4000);
    const tDone = window.setTimeout(() => onComplete(), 5150);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setPhase('exit');
        window.setTimeout(onComplete, 550);
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(tWelcome);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setPhase('exit');
    window.setTimeout(onComplete, 500);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#07080c] select-none transition-all duration-[1150ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === 'exit'
          ? 'scale-[1.06] opacity-0 blur-md pointer-events-none'
          : 'scale-100 opacity-100 blur-0'
      }`}
    >
      {/* Ultra-soft Champagne Pearl & Midnight Aura */}
      <div
        className="elite-aura pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 46%, rgba(232, 213, 183, 0.13) 0%, rgba(148, 163, 184, 0.06) 42%, rgba(7, 8, 12, 0.98) 78%)',
        }}
      />

      {/* Delicate Top & Bottom Architectural Hairlines */}
      <div className="pointer-events-none absolute top-[8vh] left-1/2 h-px w-[min(82vw,680px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent" />
      <div className="pointer-events-none absolute bottom-[8vh] left-1/2 h-px w-[min(82vw,680px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent" />

      {/* Center Stage */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Emblem emerging slowly from soft focus */}
        <div className="elite-emblem-reveal mb-7">
          <div className="rounded-[22px] p-[1px] bg-gradient-to-b from-amber-100/40 via-white/15 to-transparent shadow-[0_24px_80px_rgba(232,213,183,0.18)]">
            <div className="rounded-[21px] bg-[#0c0e14]/90 p-3 backdrop-blur-xl">
              <NurgulLogo size={58} />
            </div>
          </div>
        </div>

        {/* Clean Overline matching site Inter style */}
        <p className="elite-overline mb-2.5 text-xs font-medium tracking-[0.18em] text-amber-200/75 uppercase">
          Kişisel Stüdyo
        </p>

        {/* Main Brand Title matching site Plus Jakarta Sans tight Apple tracking */}
        <h1 className="elite-title font-display bg-gradient-to-b from-white via-stone-100 to-amber-200/90 bg-clip-text text-4xl font-extrabold tracking-[-0.035em] text-transparent sm:text-6xl">
          Nurgül Studio
        </h1>

        {/* Slow Expanding Champagne Hairline */}
        <div
          className={`mt-6 h-px bg-gradient-to-r from-transparent via-amber-200/50 to-transparent transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            phase === 'enter' ? 'w-0 opacity-0' : 'w-44 opacity-100 sm:w-56'
          }`}
        />

        {/* Refined Welcome Line in exact site display voice */}
        <p
          className={`mt-5 font-display text-base font-semibold tracking-[-0.02em] text-stone-200/95 transition-all duration-[1300ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-xl ${
            phase === 'enter'
              ? 'translate-y-3 opacity-0 blur-[3px]'
              : 'translate-y-0 opacity-100 blur-0'
          }`}
        >
          Nurgül Studio&apos;ya hoş geldiniz
        </p>

        <p
          className={`mt-2.5 text-xs font-medium tracking-[0.06em] text-stone-400 transition-all duration-[1400ms] delay-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            phase === 'enter' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          PDF &bull; Görsel &bull; Ofis Araçları
        </p>
      </div>

      {/* Minimal Whisper Skip Control */}
      <button
        onClick={handleSkip}
        className="absolute right-6 bottom-[10vh] z-20 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-stone-400 backdrop-blur-md transition hover:border-white/25 hover:bg-white/10 hover:text-stone-100"
      >
        Geç
      </button>
    </div>
  );
};
