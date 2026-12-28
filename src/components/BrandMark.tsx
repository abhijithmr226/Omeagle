import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Symbol-only Omeagle logo mark (no text):
 * Interlocking cobalt-blue and coral-orange speech-bubble rings
 * meeting around a 4-point spark. Transparent background for light & dark themes.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 32, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="om-mark-blue" x1="6" y1="8" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="om-mark-orange" x1="24" y1="22" x2="58" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M25.5 10C15.835 10 8 17.611 8 27C8 31.305 9.654 35.236 12.382 38.23L9.6 46.2C9.24 47.23 10.22 48.21 11.25 47.84L19.45 44.91C21.37 45.62 23.4 46 25.5 46C35.165 46 43 38.389 43 29C43 18.507 35.165 10 25.5 10Z"
        stroke="url(#om-mark-blue)"
        strokeWidth="6.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M38.5 18C28.835 18 21 25.611 21 35C21 44.389 28.835 52 38.5 52C40.6 52 42.63 51.62 44.55 50.91L52.75 53.84C53.78 54.21 54.76 53.23 54.4 52.2L51.62 44.23C54.346 41.236 56 37.305 56 33C56 23.611 48.165 18 38.5 18Z"
        stroke="url(#om-mark-orange)"
        strokeWidth="6.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M39.9 19.6C41.88 22.28 43 25.53 43 29C43 30.65 42.75 32.24 42.3 33.74"
        stroke="url(#om-mark-blue)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M32 23.8C32.45 27.6 33.9 29.05 37.7 29.5C33.9 29.95 32.45 31.4 32 35.2C31.55 31.4 30.1 29.95 26.3 29.5C30.1 29.05 31.55 27.6 32 23.8Z"
        fill="var(--bg-surface, #FFFFFF)"
        stroke="rgba(15, 23, 42, 0.08)"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};
