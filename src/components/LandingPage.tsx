import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  MessageSquare,
  SlidersHorizontal,
  Settings,
  Shield,
  Zap,
  Globe,
  Plus,
  X,
  ChevronDown,
  Smartphone,
  Monitor,
  Tablet,
  Users,
  Eye,
  EyeOff,
  ShieldAlert
} from 'lucide-react';
import type { UserSettings } from '../types/chat';
import { usePageMeta } from '../hooks/usePageMeta';
import { STATIC_PAGE_SEO } from '../data/seoPages';

interface LandingPageProps {
  onStartChat: (mode: 'video' | 'text') => void;
  onlineCount: number;
  settings: UserSettings;
  onOpenPrefs: () => void;
  onOpenSettings?: () => void;
  onUpdateInterests?: (interests: string[]) => void;
  isBlurred?: boolean;
  onToggleBlur?: () => void;
  onToggleAdultRoom?: (enabled: boolean) => void;
}

const POPULAR_SUGGESTIONS = [
  'gaming', 'anime', 'music', 'movies', 'coding', 'travel', 'cricket', 'dosti', 'tech', 'fitness'
];

const POPULAR_ROOMS = [
  { to: '/omegle-alternative-no-login', label: 'Omegle Alternative No Login' },
  { to: '/ometv-alternative', label: 'Free OmeTV Alternative' },
  { to: '/emerald-chat-alternative', label: 'Emerald Chat Alternative' },
  { to: '/joingy-alternative', label: 'Joingy Alternative' },
  { to: '/chatroulette-alternative', label: 'Chatroulette Alternative' },
  { to: '/monkey-app-alternative', label: 'Monkey App Web Alternative' },
  { to: '/random-video-chat-no-signup', label: 'Random Video Chat No Signup' },
  { to: '/talk-to-strangers-free', label: 'Talk to Strangers Free' },
  { to: '/anonymous-video-chat-no-signup', label: 'Anonymous Video Chat' },
  { to: '/gender-filter-video-chat', label: 'Gender Filter Video Chat' },
  { to: '/mobile-video-chat', label: 'Mobile Stranger Video Chat' },
  { to: '/ai-video-chat', label: 'AI Video Chat Platform' },
  { to: '/adult-video-chat', label: 'Adult Video Chat (18+)' },
  { to: '/18-plus-video-chat-no-signup', label: '18+ Video Chat No Signup' },
  { to: '/chamet-alternative', label: 'Chamet Alternative' },
  { to: '/dirtyroulette-alternative', label: 'Dirtyroulette Alternative' },
];

const REGIONAL_HUBS = [
  { to: '/hi', label: 'हिन्दी (Hindi)' },
  { to: '/bn', label: 'বাংলা (Bengali)' },
  { to: '/ta', label: 'தமிழ் (Tamil)' },
  { to: '/te', label: 'తెలుగు (Telugu)' },
  { to: '/mr', label: 'मराठी (Marathi)' },
  { to: '/gu', label: 'ગુજરાતી (Gujarati)' },
  { to: '/kn', label: 'ಕನ್ನಡ (Kannada)' },
  { to: '/ml', label: 'മലയാളം (Malayalam)' },
  { to: '/pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { to: '/ur', label: 'اردو (Urdu)' },
  { to: '/ne', label: 'नेपाली (Nepali)' },
  { to: '/si', label: 'සිංහල (Sinhala)' },
  { to: '/ar', label: 'العربية (Arabic)' },
  { to: '/chat/india', label: 'India Hub' },
];

const FAQS = [
  {
    q: 'Is Omeagle free to use?',
    category: 'Pricing',
    a: 'Yes. Random video chat and anonymous text chat are completely free with no subscriptions, coins, or sign-up wall.'
  },
  {
    q: 'Does it work on phones, tablets, and desktops?',
    category: 'Devices',
    a: 'Yes. The interface adapts automatically to phones (portrait and landscape), tablets, foldables, laptops, and widescreen monitors right in your browser.'
  },
  {
    q: 'Can I test my camera and microphone before starting?',
    category: 'Setup',
    a: 'Use the Camera & Mic Check button to preview your video feed, switch input devices, check your live microphone level, and toggle match chimes.'
  },
  {
    q: 'How are conversations kept private and safe?',
    category: 'Safety',
    a: 'Video and audio connect peer-to-peer over encrypted WebRTC, with no account or personal profile required. You can report or skip any match immediately.'
  }
];

function getCountryFlag(code: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartChat,
  onlineCount,
  settings,
  onOpenPrefs,
  onOpenSettings,
  onUpdateInterests,
  isBlurred = false,
  onToggleBlur,
  onToggleAdultRoom
}) => {
  const isAdultRoom = Boolean(settings.adultRoom);
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState<string[]>(settings.interests || []);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [strangerSrc, setStrangerSrc] = useState('/hero-stranger.jpg');
  const [youSrc, setYouSrc] = useState('/hero-you.jpg');
  const [previewImgErr, setPreviewImgErr] = useState<{ you: boolean; stranger: boolean }>({ you: false, stranger: false });

  const homeMeta = STATIC_PAGE_SEO['/'];
  usePageMeta(homeMeta.title, homeMeta.description, {
    canonicalPath: '/',
    keywords: homeMeta.keywords,
    includeHreflang: true,
    faqs: FAQS.map(f => ({ q: f.q, a: f.a })),
  });

  useEffect(() => {
    setInterests(settings.interests || []);
  }, [settings.interests]);

  const handleAddInterest = (tag: string) => {
    const clean = tag.trim().toLowerCase();
    if (!clean || interests.includes(clean) || interests.length >= 10) return;
    const updated = [...interests, clean];
    setInterests(updated);
    setInterestInput('');
    onUpdateInterests?.(updated);
  };

  const handleRemoveInterest = (tag: string) => {
    const updated = interests.filter(t => t !== tag);
    setInterests(updated);
    onUpdateInterests?.(updated);
  };

  const handleInterestKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddInterest(interestInput);
    }
  };

  const activeFilterParts: string[] = [];
  if (settings.country && settings.country !== 'global') {
    const flag = getCountryFlag(settings.country);
    activeFilterParts.push(flag ? `${flag} ${settings.country.toUpperCase()}` : settings.country);
  }
  if (settings.preferredGender && settings.preferredGender !== 'all' && settings.preferredGender !== 'any') {
    activeFilterParts.push(`Looking for ${settings.preferredGender}`);
  }
  if (interests.length > 0) {
    activeFilterParts.push(`${interests.length} interest${interests.length === 1 ? '' : 's'}`);
  }

  return (
    <div className="ow-landing">
      {/* Hero Split */}
      <section className="ow-hero">
        <div className="ow-hero-copy">
          <p className="ow-kicker tabular-nums">
            <Globe size={14} className="ow-kicker-globe" aria-hidden="true" />
            {onlineCount.toLocaleString()} online now · Free &amp; anonymous · 18+
          </p>

          <h1 className="ow-hero-title">
            Omeagle — Talk to Strangers Free
          </h1>

          <p className="ow-hero-subtitle">
            Meet new people worldwide with free random video and text chat straight in your browser. Zero sign-up, instant skip, and encrypted WebRTC on every screen.
          </p>

          {/* Room Mode Switcher (Standard 18+ vs Isolated Adult Room 18+ Opt-In) */}
          {onToggleAdultRoom && (
            <div className="ow-room-switch-wrap">
              <div className="ow-room-switch" role="radiogroup" aria-label="Chat room mode">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!isAdultRoom}
                  className={`ow-room-btn ${!isAdultRoom ? 'is-active' : ''}`}
                  onClick={() => onToggleAdultRoom(false)}
                >
                  Standard (18+)
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isAdultRoom}
                  className={`ow-room-btn is-adult ${isAdultRoom ? 'is-active' : ''}`}
                  onClick={() => onToggleAdultRoom(true)}
                >
                  <ShieldAlert size={14} />
                  <span>Adult Room (18+)</span>
                </button>
              </div>
              {isAdultRoom && (
                <p className="ow-adult-note">
                  Separate queue for consenting adults 18+. MatchBlur turns on by default so you choose when to reveal video.
                </p>
              )}
            </div>
          )}

          {/* Primary Actions */}
          <div className="ow-cta-row">
            <button
              type="button"
              className="ow-btn-primary"
              onClick={() => onStartChat('video')}
            >
              <Video size={18} />
              <span>Start Video Chat</span>
            </button>

            <button
              type="button"
              className="ow-btn-secondary"
              onClick={() => onStartChat('text')}
            >
              <MessageSquare size={18} />
              <span>Start Text Chat</span>
            </button>
          </div>

          {/* Interest Matcher */}
          <div className="ow-matcher-block">
            <div className="ow-matcher-header">
              <label htmlFor="landing-interest-input" className="ow-matcher-label">
                Add shared interests (optional)
              </label>
              <span className="ow-matcher-count tabular-nums">{interests.length}/10</span>
            </div>

            <div className="ow-input-row">
              <input
                id="landing-interest-input"
                type="text"
                className="ow-text-input"
                placeholder="Type gaming, music, anime..."
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={handleInterestKeyDown}
                maxLength={28}
              />
              <button
                type="button"
                className="ow-add-btn"
                onClick={() => handleAddInterest(interestInput)}
                disabled={!interestInput.trim()}
                aria-label="Add interest"
              >
                <Plus size={18} />
              </button>
            </div>

            {interests.length > 0 && (
              <div className="ow-selected-row" aria-label="Selected interests">
                {interests.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="ow-selected-tag"
                    onClick={() => handleRemoveInterest(tag)}
                    title={`Remove ${tag}`}
                  >
                    <span>#{tag}</span>
                    <X size={13} />
                  </button>
                ))}
              </div>
            )}

            <div className="ow-suggestions-row">
              {POPULAR_SUGGESTIONS.filter(t => !interests.includes(t)).slice(0, 7).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="ow-suggestion-btn"
                  onClick={() => handleAddInterest(tag)}
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Utility Row */}
          <div className="ow-utility-row">
            <button type="button" className="ow-utility-btn" onClick={onOpenPrefs}>
              <SlidersHorizontal size={16} />
              <span>Filters</span>
            </button>
            {onOpenSettings && (
              <button type="button" className="ow-utility-btn" onClick={onOpenSettings}>
                <Settings size={16} />
                <span>Camera &amp; Mic</span>
              </button>
            )}
            {onToggleBlur && (
              <button
                type="button"
                className={`ow-utility-btn ${isBlurred ? 'is-active' : ''}`}
                onClick={onToggleBlur}
                aria-pressed={isBlurred}
              >
                {isBlurred ? <EyeOff size={16} /> : <Eye size={16} />}
                <span>{isBlurred ? 'MatchBlur On' : 'MatchBlur Off'}</span>
              </button>
            )}
            {activeFilterParts.length > 0 && (
              <span className="ow-filter-summary">{activeFilterParts.join(' · ')}</span>
            )}
          </div>
        </div>

        {/* Featured Clickable 1-on-1 Video Chat Preview */}
        <div className="ow-hero-visual" aria-label="Random video chat preview">
          <div className="ow-preview-frame">
            <button
              type="button"
              className="ow-preview-stage"
              onClick={() => onStartChat('video')}
              aria-label="Start random video chat with a stranger on Omeagle"
            >
              {!previewImgErr.stranger ? (
                <img
                  src={strangerSrc}
                  alt="Smiling stranger waving hello on Omeagle random video chat"
                  className={`ow-stranger-img ${isBlurred ? 'is-blurred' : ''}`}
                  loading="eager"
                  {...({ fetchpriority: 'high' } as React.ImgHTMLAttributes<HTMLImageElement>)}
                  decoding="async"
                  onError={() => {
                    if (strangerSrc !== '/girl.webp') {
                      setStrangerSrc('/girl.webp');
                    } else {
                      setPreviewImgErr(prev => ({ ...prev, stranger: true }));
                    }
                  }}
                />
              ) : (
                <div className="ow-preview-fallback"><Users size={44} /></div>
              )}

              {isBlurred && (
                <div className="ow-blur-notice" aria-hidden="true">
                  <EyeOff size={20} />
                  <span>MatchBlur active</span>
                </div>
              )}

              <div className="ow-pip-card" aria-hidden="true">
                {!previewImgErr.you ? (
                  <img
                    src={youSrc}
                    alt=""
                    loading="eager"
                    decoding="async"
                    onError={() => {
                      if (youSrc !== '/boy.webp') {
                        setYouSrc('/boy.webp');
                      } else {
                        setPreviewImgErr(prev => ({ ...prev, you: true }));
                      }
                    }}
                  />
                ) : (
                  <div className="ow-preview-fallback"><Video size={22} /></div>
                )}
                <span className="ow-pip-label">You</span>
              </div>

              <div className="ow-stage-scrim">
                <span className="ow-stage-who">Meet someone new</span>
                <span className="ow-stage-hint">Tap to start</span>
              </div>
            </button>

            <div className="ow-preview-dock">
              <button
                type="button"
                className="ow-dock-cta"
                onClick={() => onStartChat('video')}
              >
                <Video size={18} />
                <span>Start Video Chat</span>
              </button>
              <span className="ow-preview-meta">Free · No login · Encrypted WebRTC</span>
            </div>
          </div>

          <div className="ow-device-strip">
            <span className="ow-device-item"><Monitor size={15} /> Desktop</span>
            <span className="ow-device-item"><Tablet size={15} /> Tablet</span>
            <span className="ow-device-item"><Smartphone size={15} /> Mobile</span>
          </div>
        </div>
      </section>

      {/* Feature Row */}
      <section className="ow-features-section" aria-label="Platform features">
        <div className="ow-feature-item">
          <Zap size={20} className="ow-feature-icon" />
          <h2>Instant Matching</h2>
          <p>Skip or switch partners in one tap or with the Esc key. Built-in WebRTC reconnect keeps video calls stable across Wi-Fi and mobile data.</p>
        </div>
        <div className="ow-feature-item">
          <Shield size={20} className="ow-feature-icon" />
          <h2>Private &amp; Moderated</h2>
          <p>Direct peer-to-peer streams with zero registration required. One-click reporting immediately blocks and connects you with someone new.</p>
        </div>
        <div className="ow-feature-item">
          <Globe size={20} className="ow-feature-icon" />
          <h2>13+ Language Hubs</h2>
          <p>Connect globally or jump straight into regional communities including Hindi, Bengali, Tamil, Telugu, Urdu, Arabic, and more.</p>
        </div>
      </section>

      {/* Regional Language Hubs */}
      <section className="ow-section">
        <div className="ow-section-head">
          <h2>Regional &amp; Language Hubs</h2>
          <p>Choose a local community room or chat worldwide.</p>
        </div>
        <div className="ow-lang-grid">
          {REGIONAL_HUBS.map((hub) => (
            <Link key={hub.to} to={hub.to} className="ow-lang-link">
              {hub.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Omegle Alternatives & Popular Chat Modes */}
      <section className="ow-section">
        <div className="ow-section-head">
          <h2>Omegle Alternatives &amp; Popular Chat Modes</h2>
          <p>Explore no-login video chat rooms and browser alternatives on Omeagle.</p>
        </div>
        <div className="ow-lang-grid ow-rooms-grid">
          {POPULAR_ROOMS.map((room) => (
            <Link key={room.to} to={room.to} className="ow-lang-link">
              {room.label}
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="ow-section">
        <div className="ow-section-head">
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="ow-faq-list">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="ow-faq-item">
                <button
                  type="button"
                  className="ow-faq-trigger"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                >
                  <span className="ow-faq-q">{faq.q}</span>
                  <span className="ow-faq-meta">
                    <span className="ow-faq-cat">{faq.category}</span>
                    <ChevronDown size={18} className={`ow-faq-chevron ${isOpen ? 'open' : ''}`} />
                  </span>
                </button>
                {isOpen && <p className="ow-faq-answer">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <style>{`
        .ow-landing {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.75rem 1.5rem 3.5rem;
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }

        /* Hero Split — compact lobby height so controls sit comfortably above the fold */
        .ow-hero {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.92fr);
          gap: 2.5rem;
          align-items: center;
          min-height: min(calc(100dvh - var(--header-height, 60px) - 5rem), 620px);
        }

        .ow-hero-copy {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
          min-width: 0;
        }

        .ow-kicker {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          margin: 0;
        }

        .ow-kicker-globe {
          color: var(--brand-blue);
          flex-shrink: 0;
          animation: ow-kicker-spin 12s linear infinite;
          transform-origin: center;
        }

        @keyframes ow-kicker-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .ow-hero-title {
          font-family: var(--font-heading);
          font-size: clamp(2rem, 4.2vw, 3.35rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          text-wrap: balance;
          margin: 0;
        }

        .ow-hero-subtitle {
          font-size: 1.05rem;
          line-height: 1.6;
          color: var(--text-secondary);
          max-width: 54ch;
          margin: 0;
        }

        /* Room Mode Switcher */
        .ow-room-switch-wrap {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
          max-width: 420px;
        }

        .ow-room-switch {
          display: inline-grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.4rem;
          padding: 0.28rem;
          border-radius: var(--radius-md);
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
        }

        .ow-room-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          min-height: 38px;
          padding: 0.4rem 0.75rem;
          border-radius: calc(var(--radius-md) - 3px);
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--text-secondary);
          white-space: nowrap;
          transition: background-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
        }

        .ow-room-btn.is-active {
          background: var(--bg-surface);
          color: var(--brand-blue);
          box-shadow: var(--shadow-sm);
        }

        .ow-room-btn.is-adult.is-active {
          background: rgba(220, 38, 38, 0.1);
          color: #DC2626;
          box-shadow: none;
        }

        .ow-adult-note {
          margin: 0;
          font-size: 0.8rem;
          line-height: 1.45;
          color: var(--text-muted);
        }

        /* CTAs */
        .ow-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-top: 0.25rem;
        }

        .ow-btn-primary,
        .ow-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          min-height: 48px;
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-md);
          font-size: 0.98rem;
          font-weight: 700;
          white-space: nowrap;
          transition: transform 0.14s ease, background-color 0.15s ease, border-color 0.15s ease;
        }

        .ow-btn-primary {
          position: relative;
          overflow: hidden;
          background: var(--brand-blue);
          color: #FFFFFF;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.28);
        }

        .ow-btn-primary::after,
        .ow-dock-cta::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            112deg,
            transparent 28%,
            rgba(255, 255, 255, 0.26) 50%,
            transparent 72%
          );
          transform: translateX(-115%);
          transition: transform 0.6s ease;
          pointer-events: none;
        }

        .ow-btn-primary:hover::after,
        .ow-dock-cta:hover::after {
          transform: translateX(115%);
        }

        [data-theme='dark'] .ow-btn-primary {
          background: #3B82F6;
          color: #FFFFFF;
        }

        .ow-btn-primary:hover {
          background: var(--brand-blue-hover);
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(37, 99, 235, 0.34);
        }

        [data-theme='dark'] .ow-btn-primary:hover {
          background: #2563EB;
        }

        .ow-btn-secondary {
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-color-input);
        }

        .ow-btn-secondary:hover {
          border-color: var(--brand-blue);
          color: var(--brand-blue);
          background: var(--brand-blue-light);
        }

        /* Interest Matcher */
        .ow-matcher-block {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 1.15rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-width: 560px;
        }

        .ow-matcher-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .ow-matcher-label {
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .ow-matcher-count {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .ow-input-row {
          display: flex;
          gap: 0.5rem;
          align-items: stretch;
        }

        .ow-text-input {
          flex: 1;
          min-width: 0;
          min-height: 44px;
          padding: 0 0.85rem;
          background: var(--bg-primary);
          border: 1px solid var(--border-color-input);
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          color: var(--text-primary);
          outline: none;
        }

        .ow-text-input:focus {
          border-color: var(--brand-blue);
        }

        .ow-add-btn {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border-radius: var(--radius-md);
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .ow-add-btn:not(:disabled):hover {
          background: var(--brand-blue);
          border-color: var(--brand-blue);
          color: #FFFFFF;
        }

        .ow-add-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .ow-selected-row,
        .ow-suggestions-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }

        .ow-selected-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.3rem 0.65rem;
          min-height: 32px;
          border-radius: var(--radius-sm);
          background: var(--brand-blue-light);
          color: var(--brand-blue);
          font-size: 0.82rem;
          font-weight: 600;
        }

        .ow-suggestion-btn {
          padding: 0.3rem 0.65rem;
          min-height: 32px;
          border-radius: var(--radius-sm);
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .ow-suggestion-btn:hover {
          border-color: var(--brand-blue);
          color: var(--brand-blue);
        }

        /* Utility Row */
        .ow-utility-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.75rem 1.15rem;
        }

        .ow-utility-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          min-height: 40px;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-secondary);
          padding: 0.25rem 0;
          border-bottom: 1px solid transparent;
        }

        .ow-utility-btn:hover {
          color: var(--brand-blue);
          border-bottom-color: var(--brand-blue);
        }

        .ow-utility-btn.is-active {
          color: var(--brand-blue);
          border-bottom-color: var(--brand-blue);
        }

        .ow-filter-summary {
          font-size: 0.82rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        /* Featured Hero Visual */
        .ow-hero-visual {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          min-width: 0;
        }

        .ow-hero-visual::before {
          content: '';
          position: absolute;
          top: -18px;
          right: -18px;
          width: 210px;
          height: 210px;
          border-radius: 999px;
          border: 1.5px dashed rgba(37, 99, 235, 0.24);
          pointer-events: none;
          z-index: 0;
          animation: ow-kicker-spin 34s linear infinite;
        }

        .ow-preview-frame {
          position: relative;
          z-index: 1;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 0.65rem;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }

        .ow-preview-stage {
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 4 / 4.4;
          max-height: 520px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: var(--bg-surface-secondary);
          padding: 0;
          border: 0;
          cursor: pointer;
          text-align: left;
        }

        .ow-preview-stage:focus-visible {
          outline: 3px solid var(--brand-blue);
          outline-offset: 2px;
        }

        .ow-stranger-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
          display: block;
          transition: transform 0.32s ease, filter 0.25s ease;
        }

        .ow-preview-stage:hover .ow-stranger-img:not(.is-blurred) {
          transform: scale(1.03);
        }

        .ow-stranger-img.is-blurred {
          filter: blur(22px);
          transform: scale(1.08);
        }

        .ow-blur-notice {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          color: #FFFFFF;
          font-size: 0.9rem;
          font-weight: 700;
          text-shadow: 0 2px 10px rgba(2, 6, 23, 0.55);
          background: rgba(15, 23, 42, 0.28);
          pointer-events: none;
        }

        .ow-pip-card {
          position: absolute;
          top: 0.85rem;
          right: 0.85rem;
          width: 27%;
          min-width: 82px;
          max-width: 122px;
          aspect-ratio: 3 / 4;
          border-radius: 12px;
          overflow: hidden;
          border: 2px solid rgba(255, 255, 255, 0.92);
          box-shadow: 0 10px 24px rgba(2, 6, 23, 0.32);
          background: var(--bg-surface-secondary);
        }

        .ow-pip-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          display: block;
        }

        .ow-pip-label {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 0.75rem 0.4rem 0.28rem;
          background: linear-gradient(to top, rgba(2, 6, 23, 0.72), transparent);
          color: #FFFFFF;
          font-size: 0.72rem;
          font-weight: 700;
          line-height: 1;
        }

        .ow-preview-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }

        .ow-stage-scrim {
          position: absolute;
          inset: auto 0 0 0;
          padding: 2.25rem 1rem 0.85rem;
          background: linear-gradient(to top, rgba(2, 6, 23, 0.78), rgba(2, 6, 23, 0.18) 65%, transparent);
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 0.75rem;
          color: #FFFFFF;
        }

        .ow-stage-who {
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: -0.01em;
        }

        .ow-stage-hint {
          font-size: 0.8rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
          white-space: nowrap;
        }

        .ow-preview-dock {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.45rem;
          padding: 0.15rem 0.15rem 0.25rem;
        }

        .ow-dock-cta {
          position: relative;
          overflow: hidden;
          width: 100%;
          min-height: 48px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          border-radius: var(--radius-md);
          background: var(--brand-blue);
          color: #FFFFFF;
          font-size: 0.98rem;
          font-weight: 700;
          box-shadow: 0 2px 10px rgba(37, 99, 235, 0.28);
          transition: background-color 0.15s ease, transform 0.14s ease, box-shadow 0.2s ease;
        }

        [data-theme='dark'] .ow-dock-cta {
          background: #3B82F6;
        }

        .ow-dock-cta:hover {
          background: var(--brand-blue-hover);
          transform: translateY(-1px);
        }

        [data-theme='dark'] .ow-dock-cta:hover {
          background: #2563EB;
        }

        .ow-preview-meta {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
          text-align: center;
        }

        .ow-device-strip {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .ow-device-item {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        @media (prefers-reduced-motion: reduce) {
          .ow-stranger-img,
          .ow-dock-cta,
          .ow-btn-primary::after,
          .ow-dock-cta::after {
            transition: none;
          }
          .ow-kicker-globe,
          .ow-hero-visual::before {
            animation: none;
          }
        }

        /* Features Section */
        .ow-features-section {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 2rem;
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
        }

        .ow-feature-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .ow-feature-icon {
          color: var(--brand-blue);
          margin-bottom: 0.25rem;
        }

        .ow-feature-item h2 {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .ow-feature-item p {
          font-size: 0.92rem;
          line-height: 1.6;
          color: var(--text-secondary);
          margin: 0;
        }

        /* Sections */
        .ow-section {
          padding-top: 2rem;
          border-top: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .ow-section-head h2 {
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .ow-section-head p {
          font-size: 0.92rem;
          color: var(--text-muted);
          margin: 0.25rem 0 0;
        }

        .ow-lang-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 0.6rem;
        }

        .ow-rooms-grid {
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        }

        .ow-lang-link {
          display: flex;
          align-items: center;
          min-height: 44px;
          padding: 0.6rem 0.9rem;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
          text-decoration: none;
          transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
        }

        .ow-lang-link:hover {
          border-color: var(--brand-blue);
          color: var(--brand-blue);
          background: var(--brand-blue-light);
        }

        /* FAQ */
        .ow-faq-list {
          display: flex;
          flex-direction: column;
          border-top: 1px solid var(--border-color);
        }

        .ow-faq-item {
          border-bottom: 1px solid var(--border-color);
        }

        .ow-faq-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 0;
          min-height: 52px;
          text-align: left;
          color: var(--text-primary);
        }

        .ow-faq-q {
          font-size: 0.98rem;
          font-weight: 600;
          line-height: 1.4;
        }

        .ow-faq-meta {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          flex-shrink: 0;
          color: var(--text-muted);
        }

        .ow-faq-cat {
          font-size: 0.78rem;
          font-weight: 500;
        }

        .ow-faq-chevron {
          transition: transform 0.18s ease;
        }

        .ow-faq-chevron.open {
          transform: rotate(180deg);
        }

        .ow-faq-answer {
          font-size: 0.94rem;
          line-height: 1.65;
          color: var(--text-secondary);
          padding-bottom: 1rem;
          max-width: 72ch;
          margin: 0;
        }

        /* Responsive */
        @media (max-width: 960px) {
          .ow-hero {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            min-height: 0;
          }
          .ow-hero-visual {
            order: -1;
          }
          .ow-preview-stage {
            aspect-ratio: 4 / 3.6;
            max-height: 440px;
          }
          .ow-pip-card {
            width: 24%;
            min-width: 78px;
          }
          .ow-matcher-block {
            max-width: 100%;
          }
          .ow-features-section {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 540px) {
          .ow-landing {
            padding: 1rem 0.9rem 2.5rem;
            gap: 2rem;
          }
          .ow-hero-visual::before {
            display: none;
          }
          .ow-preview-frame {
            padding: 0.5rem;
          }
          .ow-preview-stage {
            aspect-ratio: 4 / 3.9;
            max-height: 360px;
          }
          .ow-pip-card {
            top: 0.65rem;
            right: 0.65rem;
            width: 26%;
            min-width: 72px;
          }
          .ow-cta-row {
            flex-direction: column;
          }
          .ow-btn-primary,
          .ow-btn-secondary {
            width: 100%;
          }
          .ow-faq-cat {
            display: none;
          }
          .ow-lang-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ow-rooms-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
