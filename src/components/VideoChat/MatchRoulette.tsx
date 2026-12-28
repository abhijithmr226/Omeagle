import React, { useEffect, useState } from 'react';
import { Globe, SlidersHorizontal, Users, MessageSquare } from 'lucide-react';
import type { PartnerProfile } from '../../types/chat';
import { SpinningGlobe } from './SpinningGlobe';
import './MatchRoulette.css';

interface CountryItem {
  code: string;
  name: string;
  flag: string;
}

const COUNTRY_NAMES: Record<string, string> = {
  IN: 'India',
  US: 'United States',
  GB: 'United Kingdom',
  JP: 'Japan',
  BR: 'Brazil',
  KR: 'South Korea',
  DE: 'Germany',
  FR: 'France',
  AE: 'UAE',
  PH: 'Philippines',
  CA: 'Canada',
  AU: 'Australia',
  SG: 'Singapore',
  TR: 'Turkey',
  MX: 'Mexico',
  IT: 'Italy',
  PK: 'Pakistan',
  BD: 'Bangladesh',
  LK: 'Sri Lanka',
  NP: 'Nepal',
  ES: 'Spain',
  NL: 'Netherlands',
  SE: 'Sweden',
  NO: 'Norway',
  DK: 'Denmark',
  FI: 'Finland',
  PL: 'Poland',
  PT: 'Portugal',
  RU: 'Russia',
  SA: 'Saudi Arabia',
  TH: 'Thailand',
  VN: 'Vietnam',
  ID: 'Indonesia',
  MY: 'Malaysia',
  NG: 'Nigeria',
  ZA: 'South Africa',
  EG: 'Egypt',
  KE: 'Kenya',
  GH: 'Ghana',
  AR: 'Argentina',
  CO: 'Colombia',
  CL: 'Chile',
  PE: 'Peru',
  NZ: 'New Zealand',
  IE: 'Ireland',
  AT: 'Austria',
  CH: 'Switzerland',
  BE: 'Belgium',
  CZ: 'Czechia',
  UA: 'Ukraine',
  RO: 'Romania',
  GR: 'Greece',
  IL: 'Israel',
};

function codeToFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

const ROULETTE_COUNTRIES: CountryItem[] = [
  'IN', 'US', 'GB', 'JP', 'BR', 'KR', 'DE', 'FR', 'AE', 'PH',
  'CA', 'AU', 'SG', 'TR', 'MX', 'IT', 'PK', 'BD', 'LK', 'NP',
].map(code => ({
  code,
  name: COUNTRY_NAMES[code] || code,
  flag: codeToFlag(code),
}));

const SEARCH_LINES = [
  'Spinning the globe...',
  'Checking shared interests...',
  'Finding someone online...',
];

const BURST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export interface MatchRouletteProps {
  phase: 'searching' | 'connecting' | 'matched';
  partnerProfile?: PartnerProfile | null;
  searchStep?: number;
  compact?: boolean;
  onOpenPrefs?: () => void;
  onBrowseLounge?: () => void;
  onSwitchToText?: () => void;
  onDismiss?: () => void;
}

export const MatchRoulette: React.FC<MatchRouletteProps> = ({
  phase,
  partnerProfile,
  searchStep = 0,
  compact = false,
  onOpenPrefs,
  onBrowseLounge,
  onSwitchToText,
  onDismiss,
}) => {
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (phase === 'matched') return;
    const id = window.setInterval(() => {
      setLineIdx(prev => (prev + 1) % SEARCH_LINES.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [phase]);

  const rawCode = (partnerProfile?.country || '').toUpperCase();
  const hasRealCountry = /^[A-Z]{2}$/.test(rawCode);
  const confirmedFlag = hasRealCountry ? codeToFlag(rawCode) : '';
  const confirmedName = hasRealCountry ? (COUNTRY_NAMES[rawCode] || rawCode) : 'Global Match';
  const partnerName = partnerProfile?.displayName || 'Stranger';
  const sharedInterests = partnerProfile?.interests?.slice(0, 3) || [];

  const statusText =
    phase === 'connecting'
      ? 'Locking onto your match...'
      : searchStep >= 2
      ? 'Still searching — try Lounge, Text Chat, or filters'
      : searchStep === 1
      ? 'Broadened search worldwide for faster matching...'
      : SEARCH_LINES[lineIdx];

  if (phase === 'matched') {
    return (
      <div
        className={`mr-root is-matched ${compact ? 'is-compact' : ''}`}
        onClick={onDismiss}
        role="status"
        aria-live="polite"
        title="Tap to dismiss"
      >
        <div className="mr-lock-stage">
          <span className="mr-lock-ring" aria-hidden="true" />
          <span className="mr-lock-ring is-delayed" aria-hidden="true" />
          <div className="mr-burst" aria-hidden="true">
            {BURST_ANGLES.map(angle => (
              <span
                key={angle}
                className="mr-spark"
                style={{ '--angle': `${angle}deg` } as React.CSSProperties}
              />
            ))}
          </div>

          <div className="mr-confirmed-card">
            <div className="mr-confirmed-flag-wrap">
              {hasRealCountry ? (
                <span className="mr-confirmed-flag" role="img" aria-label={confirmedName}>
                  {confirmedFlag}
                </span>
              ) : (
                <Globe size={compact ? 26 : 36} className="mr-confirmed-globe" />
              )}
              <span className="mr-confirmed-check" aria-hidden="true">
                <svg
                  className="mr-check-svg"
                  viewBox="0 0 16 16"
                  width={compact ? 11 : 14}
                  height={compact ? 11 : 14}
                  fill="none"
                >
                  <path
                    className="mr-check-path"
                    d="M3.2 8.4 L6.6 11.7 L12.8 4.8"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <div className="mr-confirmed-copy">
              <span className="mr-confirmed-kicker">Matched!</span>
              <strong className="mr-confirmed-country">{confirmedName}</strong>
              {!compact && partnerName !== 'Stranger' && (
                <span className="mr-confirmed-sub">{partnerName}</span>
              )}
            </div>
          </div>

          {sharedInterests.length > 0 && (
            <div className="mr-shared-row">
              {sharedInterests.map(tag => (
                <span key={tag} className="mr-shared-tag">#{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`mr-root is-searching ${compact ? 'is-compact' : ''}`} role="status" aria-live="polite">
      <div className="mr-radar" aria-hidden="true">
        <span className="mr-radar-ring" />
        <span className="mr-radar-ring is-second" />
      </div>

      <SpinningGlobe
        size={compact ? 'sm' : 'md'}
        mood={phase === 'connecting' ? 'locking' : 'searching'}
        showFlags={!compact}
        className="mr-globe"
      />

      <div className={`mr-reel-shell ${phase === 'connecting' ? 'is-locking' : ''}`}>
        <div className="mr-target-frame" aria-hidden="true">
          <span className="mr-target-notch is-top" />
          <span className="mr-target-notch is-bottom" />
        </div>

        <div className="mr-reel-viewport" aria-hidden="true">
          <div className="mr-reel-sheen" />
          <div className={`mr-reel-track ${phase === 'connecting' ? 'is-locking' : ''}`}>
            {[...ROULETTE_COUNTRIES, ...ROULETTE_COUNTRIES].map((item, idx) => (
              <div key={`${item.code}-${idx}`} className="mr-flag-slot">
                <span className="mr-flag-emoji">{item.flag}</span>
                {!compact && <span className="mr-flag-code">{item.code}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mr-status-line">{statusText}</p>

      {!compact && searchStep >= 2 && (onBrowseLounge || onSwitchToText || onOpenPrefs) && (
        <div className="mr-fallback-actions">
          {onBrowseLounge && (
            <button type="button" className="mr-filter-btn" onClick={onBrowseLounge}>
              <Users size={14} />
              <span>Browse Lounge</span>
            </button>
          )}
          {onSwitchToText && (
            <button type="button" className="mr-filter-btn is-secondary" onClick={onSwitchToText}>
              <MessageSquare size={14} />
              <span>Try Text</span>
            </button>
          )}
          {onOpenPrefs && (
            <button type="button" className="mr-filter-btn is-secondary" onClick={onOpenPrefs}>
              <SlidersHorizontal size={14} />
              <span>Filters</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
