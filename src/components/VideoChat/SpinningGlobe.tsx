import React from 'react';
import './SpinningGlobe.css';

interface SpinningGlobeProps {
  size?: 'sm' | 'md' | 'lg';
  mood?: 'idle' | 'searching' | 'locking';
  showFlags?: boolean;
  className?: string;
}

const ORBIT_FLAGS_A = ['🇮🇳', '🇺🇸', '🇯🇵'];
const ORBIT_FLAGS_B = ['🇧🇷', '🇬🇧', '🇦🇪'];

export const SpinningGlobe: React.FC<SpinningGlobeProps> = ({
  size = 'md',
  mood = 'searching',
  showFlags = true,
  className = '',
}) => {
  return (
    <div
      className={`sg-wrap is-${size} is-${mood} ${className}`.trim()}
      aria-hidden="true"
    >
      {/* Ambient starfield specks */}
      <span className="sg-star sg-s1" />
      <span className="sg-star sg-s2" />
      <span className="sg-star sg-s3" />
      <span className="sg-star sg-s4" />
      <span className="sg-star sg-s5" />

      {/* Outer atmospheric glow */}
      <div className="sg-halo" />

      {/* Tilted subtle polar ring behind/around sphere */}
      <span className="sg-polar-ring" />

      {/* 3D-feel Wireframe Sphere */}
      <div className="sg-sphere">
        <span className="sg-meridian sg-m1" />
        <span className="sg-meridian sg-m2" />
        <span className="sg-meridian sg-m3" />
        <span className="sg-meridian sg-m4" />

        <span className="sg-lat sg-l1" />
        <span className="sg-lat sg-l2" />
        <span className="sg-equator" />

        {/* Sweeping radar scan cone */}
        <span className="sg-radar-sweep" />

        {/* Animated signal flight arcs connecting regions */}
        <svg className="sg-arcs" viewBox="0 0 100 100" fill="none">
          <path
            className="sg-arc sg-arc-1"
            d="M 24 62 Q 46 18 76 38"
            stroke="url(#sgArcGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            className="sg-arc sg-arc-2"
            d="M 30 34 Q 58 24 72 64"
            stroke="url(#sgArcGradWarm)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            className="sg-arc sg-arc-3"
            d="M 20 48 Q 50 78 80 50"
            stroke="url(#sgArcGrad)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="sgArcGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#34D399" stopOpacity="1" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="sgArcGradWarm" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>

        {/* Subtle glossy highlight */}
        <span className="sg-shine" />

        {/* Surface beacon dots with expanding pulse rings */}
        <span className="sg-ping sg-p1" />
        <span className="sg-ping sg-p2" />
        <span className="sg-ping sg-p3" />
      </div>

      {/* Tilted Orbit Ring A + Flag Satellites */}
      {showFlags && (
        <>
          <div className="sg-orbit sg-orbit-a">
            <div className="sg-orbit-spinner">
              {ORBIT_FLAGS_A.map((flag, idx) => (
                <span
                  key={flag}
                  className="sg-sat"
                  style={{ '--sat-i': idx } as React.CSSProperties}
                >
                  <span className="sg-sat-inner">{flag}</span>
                </span>
              ))}
            </div>
          </div>

          {size !== 'sm' && (
            <div className="sg-orbit sg-orbit-b">
              <div className="sg-orbit-spinner is-reverse">
                {ORBIT_FLAGS_B.map((flag, idx) => (
                  <span
                    key={flag}
                    className="sg-sat"
                    style={{ '--sat-i': idx } as React.CSSProperties}
                  >
                    <span className="sg-sat-inner">{flag}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
