import React from 'react';
import { Sparkles } from 'lucide-react';

interface HorseProgressProps {
  /** 0 to 100. If omitted, runs smooth indeterminate gallop. */
  progress?: number;
  label?: string;
  compact?: boolean;
}

/**
 * Sleek animated galloping horse SVG that races from 0% to 100% along a Liquid Glass track.
 */
export const GallopingHorseSvg: React.FC<{ className?: string }> = ({
  className = 'h-9 w-12',
}) => (
  <svg
    viewBox="0 0 80 52"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`horse-gallop-body ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="horse-grad" x1="10" y1="8" x2="72" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F43F5E" />
        <stop offset="52%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#4F46E5" />
      </linearGradient>
    </defs>

    {/* Flowing Tail */}
    <path
      d="M17 22C10 21 6 25 3 31C8 30 12 28 16 27"
      stroke="url(#horse-grad)"
      strokeWidth="3.2"
      strokeLinecap="round"
      className="horse-tail"
    />

    {/* Hind Legs */}
    <g className="horse-leg-back">
      <path
        d="M23 30L16 42L12 48"
        stroke="url(#horse-grad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 31L25 43L21 49"
        stroke="url(#horse-grad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
    </g>

    {/* Front Legs */}
    <g className="horse-leg-front">
      <path
        d="M52 29L60 40L67 45"
        stroke="url(#horse-grad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M48 31L52 43L57 49"
        stroke="url(#horse-grad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
    </g>

    {/* Torso, Neck & Head */}
    <path
      d="M19 25C20 19 28 17 38 18C45 18.5 50 17 55 12L60 7C61.2 5.8 63 6.2 63.5 7.5L65 11L72 14.5C73.4 15.2 73.2 17.4 71.7 18L65 20C62 21 59 25 56 29C51 33 41 33 30 32C23 31.5 18 29.5 19 25Z"
      fill="url(#horse-grad)"
    />

    {/* Subtle Ear & Mane Highlight */}
    <path
      d="M57 10L59 5.5L61.5 9.5"
      fill="url(#horse-grad)"
    />
    <path
      d="M54 12C50 13 46 15 43 17.5"
      stroke="#FFFFFF"
      strokeOpacity="0.6"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const HorseProgress: React.FC<HorseProgressProps> = ({
  progress,
  label = 'Hazırlanıyor...',
  compact = false,
}) => {
  const indeterminate = progress === undefined;
  const clamped = Math.max(0, Math.min(100, Math.round(progress ?? 0)));
  const isDone = !indeterminate && clamped >= 100;

  return (
    <div
      className={`apple-glass overflow-hidden rounded-[22px] ${
        compact ? 'p-3.5' : 'p-5'
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Sparkles className="h-3.5 w-3.5 text-rose-500" />
          <span>{isDone ? 'Tamamlandı!' : label}</span>
        </div>
        {!indeterminate && (
          <span className="rounded-full bg-gradient-to-r from-rose-500/15 to-indigo-500/15 px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">
            %{clamped}
          </span>
        )}
      </div>

      {/* Galloping Track */}
      <div className="relative pt-8 pb-1">
        {/* Horse riding at current progress edge */}
        <div
          className={`pointer-events-none absolute top-0 ${
            indeterminate
              ? 'horse-indeterminate-run'
              : 'transition-[left] duration-300 ease-out'
          }`}
          style={
            indeterminate
              ? undefined
              : {
                  left: `calc(${clamped}% - 26px)`,
                }
          }
        >
          <div className="relative flex items-center">
            {/* Sparkle dust trail behind hooves */}
            <span className="horse-dust -mr-1.5 mt-4 h-1.5 w-1.5 rounded-full bg-rose-400/80" />
            <span className="horse-dust-2 -mr-1 mt-5 h-1 w-1 rounded-full bg-indigo-400/80" />
            <GallopingHorseSvg className={compact ? 'h-8 w-11' : 'h-9 w-12'} />
          </div>
        </div>

        {/* Frosted Track Rail */}
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
          {indeterminate ? (
            <div className="horse-track-shimmer h-full w-1/2 rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500" />
          ) : (
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 transition-[width] duration-300 ease-out"
              style={{ width: `${clamped}%` }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
