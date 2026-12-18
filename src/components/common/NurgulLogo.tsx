import React from 'react';

interface NurgulLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke Apple-style layered glass prism "N" monogram for Nurgül Studio.
 */
export const NurgulLogo: React.FC<NurgulLogoProps> = ({ size = 40, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Nurgül Studio Logo"
    >
      <defs>
        <linearGradient id="ns-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="48%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id="ns-sheen" x1="12" y1="6" x2="48" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ns-ribbon" x1="19" y1="18" x2="45" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
        <linearGradient id="ns-ribbon-diag" x1="22" y1="18" x2="43" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#FBCFE8" />
        </linearGradient>
      </defs>

      {/* macOS Squircle Base */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ns-bg)" />

      {/* Inner Top Glass Specular Rim */}
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="white"
        strokeOpacity="0.32"
        strokeWidth="1.5"
      />

      {/* Ambient Top-Left Glass Sheen */}
      <path
        d="M18 3H46C54.2843 3 61 9.71573 61 18V25C45 31 24 31 3 23V18C3 9.71573 9.71573 3 18 3Z"
        fill="url(#ns-sheen)"
      />

      {/* Layered Geometric "N" Prism Monogram */}
      {/* Left vertical pillar */}
      <rect x="17.5" y="17.5" width="7" height="29" rx="3.5" fill="url(#ns-ribbon)" fillOpacity="0.88" />
      {/* Right vertical pillar */}
      <rect x="39.5" y="17.5" width="7" height="29" rx="3.5" fill="url(#ns-ribbon)" fillOpacity="0.88" />
      {/* Luminous diagonal prism bridge */}
      <path
        d="M20.5 18.2C22.2 17.1 24.4 17.7 25.4 19.4L43.5 43.2C44.6 44.8 44.1 47 42.4 48C40.8 49 38.6 48.5 37.5 46.8L19.4 23C18.3 21.4 18.8 19.2 20.5 18.2Z"
        fill="url(#ns-ribbon-diag)"
      />

      {/* Subtle Diamond Star Sparkle Accent */}
      <path
        d="M49 12L50.1 14.9L53 16L50.1 17.1L49 20L47.9 17.1L45 16L47.9 14.9L49 12Z"
        fill="#FFFFFF"
        fillOpacity="0.92"
      />
    </svg>
  );
};
