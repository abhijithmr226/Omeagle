import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Moon,
  Sun,
  Menu,
  X,
  Shield,
  Info,
  Mail,
  BookOpen,
  Settings,
  Globe,
  User,
  FileText,
  Lock,
  Video,
  Users,
  Compass,
  Clock,
  Heart,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { lockBodyScroll } from '../lib/scrollLock';
import type { ChatMode, ThemeMode, UserProfile } from '../types/chat';

interface HeaderProps {
  currentMode: ChatMode;
  onSelectMode: (mode: ChatMode) => void;
  onlineCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings?: () => void;
  profile?: UserProfile;
  onOpenProfile?: () => void;
}

const LANGUAGE_LINKS = [
  { path: '/hi', label: 'हिन्दी (Hindi)' },
  { path: '/bn', label: 'বাংলা (Bengali)' },
  { path: '/ta', label: 'தமிழ் (Tamil)' },
  { path: '/te', label: 'తెలుగు (Telugu)' },
  { path: '/mr', label: 'मराठी (Marathi)' },
  { path: '/gu', label: 'ગુજરાતી (Gujarati)' },
  { path: '/kn', label: 'ಕನ್ನಡ (Kannada)' },
  { path: '/ml', label: 'മലയാളം (Malayalam)' },
  { path: '/pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { path: '/ur', label: 'اردو (Urdu)' },
  { path: '/ne', label: 'नेपाली (Nepali)' },
  { path: '/si', label: 'සිංහල (Sinhala)' },
  { path: '/ar', label: 'العربية (Arabic)' },
];

export const Header: React.FC<HeaderProps> = ({
  onSelectMode,
  onlineCount,
  theme,
  onToggleTheme,
  onOpenSettings,
  profile,
  onOpenProfile,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    return lockBodyScroll();
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  return (
    <>
    <header className="ow-site-header">
      <div className="ow-header-container">
        {/* Zone 1: Menu (mobile/tablet) + Symbol-only Brand Mark & single clean wordmark */}
        <div className="ow-header-left">
          <button
            type="button"
            className="ow-mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(prev => !prev)}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link
            to="/"
            onClick={() => onSelectMode('landing')}
            className="ow-logo-brand"
            title="Omeagle — Talk to strangers"
          >
            <BrandMark size={30} className="ow-logo-mark" />
            <span className="ow-logo-text">
              <span className="ow-logo-blue">Om</span>
              <span className="ow-logo-orange">eagle</span>
            </span>
          </Link>
        </div>

        {/* Zone 2: Live count & utility actions (primary nav lives cleanly in AppNav rail / bottom tabs) */}
        <div className="ow-header-right">
          <span className="ow-online-counter tabular-nums" title="Users online now">
            {onlineCount.toLocaleString()}<span className="ow-online-suffix"> online</span>
          </span>

          {onOpenSettings && (
            <button
              type="button"
              className="ow-header-icon-btn"
              onClick={onOpenSettings}
              title="Camera & Microphone Settings"
              aria-label="Camera and microphone settings"
            >
              <Settings size={18} />
            </button>
          )}

          <button
            type="button"
            className="ow-header-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* Profile button in header shown on mobile/tablet only (desktop rail already has Profile) */}
          {onOpenProfile && (
            <button
              type="button"
              className="ow-header-profile-btn ow-mobile-only-btn"
              onClick={onOpenProfile}
              style={{ backgroundColor: profile?.avatarColor || '#2563EB' }}
              title={`Profile: ${profile?.displayName || 'Guest'}`}
              aria-label="Edit your Lounge profile"
            >
              {((profile?.displayName || 'G').trim()[0] || 'G').toUpperCase()}
            </button>
          )}
        </div>
      </div>
    </header>

      {typeof document !== 'undefined' && createPortal(
        <>
          {mobileMenuOpen && (
            <div className="ow-mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
          )}

          {/* Slide-out Mobile Drawer (portaled to body so header backdrop-filter never clips it) */}
          <aside
            className={`ow-mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}
            ref={menuRef}
            aria-label="Mobile navigation menu"
            aria-hidden={!mobileMenuOpen}
          >
            <div className="ow-drawer-header">
              <div className="ow-drawer-brand">
                <BrandMark size={26} />
                <span className="ow-drawer-title">
                  <span className="ow-logo-blue">Om</span>
                  <span className="ow-logo-orange">eagle</span>
                </span>
              </div>
              <button
                type="button"
                className="ow-header-icon-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="ow-drawer-body">
              <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); navigate('/'); }}>
                <Video size={18} /> <span>Live Match</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); navigate('/lounge'); }}>
                <Users size={18} /> <span>Lounge</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); navigate('/discover'); }}>
                <Compass size={18} /> <span>Discover</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); navigate('/history'); }}>
                <Clock size={18} /> <span>History</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); navigate('/friends'); }}>
                <Heart size={18} /> <span>Friends</span>
              </button>

              <div className="ow-drawer-sep" />
              {onOpenProfile && (
                <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); onOpenProfile(); }}>
                  <User size={18} /> <span>Profile ({profile?.displayName || 'Guest'})</span>
                </button>
              )}
              {onOpenSettings && (
                <button type="button" className="ow-drawer-item" onClick={() => { setMobileMenuOpen(false); onOpenSettings(); }}>
                  <Settings size={18} /> <span>Camera &amp; Mic Settings</span>
                </button>
              )}

              <div className="ow-drawer-sep" />
              <div className="ow-drawer-section-label">
                <Globe size={14} /> <span>Regional Language Hubs</span>
              </div>
              <div className="ow-drawer-lang-grid">
                {LANGUAGE_LINKS.map(lang => (
                  <button
                    key={lang.path}
                    type="button"
                    className="ow-drawer-lang-btn"
                    onClick={() => { navigate(lang.path); setMobileMenuOpen(false); }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <div className="ow-drawer-sep" />
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/safety'); setMobileMenuOpen(false); }}>
                <Shield size={18} /> <span>Safety Center</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/blog'); setMobileMenuOpen(false); }}>
                <BookOpen size={18} /> <span>Guides &amp; Tips</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/about'); setMobileMenuOpen(false); }}>
                <Info size={18} /> <span>About</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/contact'); setMobileMenuOpen(false); }}>
                <Mail size={18} /> <span>Contact</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/privacy'); setMobileMenuOpen(false); }}>
                <Lock size={18} /> <span>Privacy Policy</span>
              </button>
              <button type="button" className="ow-drawer-item" onClick={() => { navigate('/terms'); setMobileMenuOpen(false); }}>
                <FileText size={18} /> <span>Terms of Service</span>
              </button>
            </div>
          </aside>
        </>,
        document.body
      )}

      <style>{`
        .ow-site-header {
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 100;
          padding-top: var(--safe-top);
        }

        .ow-site-header::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: -1px;
          height: 2px;
          background: linear-gradient(90deg, #3B82F6 0%, #2563EB 46%, #EA580C 100%);
          opacity: 0.72;
          pointer-events: none;
        }

        [data-theme='dark'] .ow-site-header {
          background: rgba(9, 15, 29, 0.92);
        }

        .ow-header-container {
          max-width: 100%;
          margin: 0 auto;
          padding: 0 max(1.25rem, var(--safe-right)) 0 max(1.25rem, var(--safe-left));
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          height: var(--header-height);
        }

        .ow-header-left {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          min-width: 0;
        }

        .ow-logo-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .ow-logo-mark {
          flex-shrink: 0;
          display: block;
        }

        .ow-logo-text {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.03em;
          line-height: 1;
        }

        .ow-logo-blue {
          color: var(--brand-blue-hover);
        }

        [data-theme='dark'] .ow-logo-blue {
          color: #60A5FA;
        }

        .ow-logo-orange {
          color: var(--brand-orange-hover);
        }

        [data-theme='dark'] .ow-logo-orange {
          color: #FB923C;
        }

        .ow-header-right {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-shrink: 0;
        }

        .ow-online-counter {
          font-size: 0.84rem;
          font-weight: 600;
          color: var(--text-muted);
          white-space: nowrap;
          margin-right: 0.4rem;
        }

        .ow-header-icon-btn {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          background: transparent;
          border: 1px solid transparent;
          transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
          flex-shrink: 0;
        }

        .ow-header-icon-btn:hover {
          color: var(--brand-orange);
          background: var(--brand-orange-light);
          border-color: var(--brand-orange-border);
        }

        .ow-header-profile-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          color: #FFFFFF;
          font-size: 0.88rem;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ow-header-profile-btn:hover {
          filter: brightness(1.08);
        }

        .ow-mobile-only-btn {
          display: none;
        }

        .ow-mobile-menu-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          margin-left: -0.5rem;
          border-radius: var(--radius-md);
          color: var(--text-primary);
          flex-shrink: 0;
        }

        .ow-mobile-menu-btn:hover {
          background: var(--bg-surface-secondary);
        }

        /* Mobile Drawer */
        .ow-mobile-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(2, 6, 23, 0.58);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 1190;
        }

        .ow-mobile-drawer {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          width: min(86vw, 340px);
          height: 100vh;
          height: 100dvh;
          background: var(--bg-surface);
          border-right: 1px solid var(--border-color);
          box-shadow: var(--shadow-xl);
          z-index: 1200;
          transform: translateX(-105%);
          transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          padding-top: var(--safe-top);
          padding-bottom: var(--safe-bottom);
          padding-left: var(--safe-left);
          visibility: hidden;
          pointer-events: none;
        }

        .ow-mobile-drawer.open {
          transform: translateX(0);
          visibility: visible;
          pointer-events: auto;
        }

        .ow-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1rem 0.75rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
          flex-shrink: 0;
        }

        .ow-drawer-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .ow-drawer-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .ow-drawer-body {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          touch-action: pan-y;
          padding: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          -webkit-overflow-scrolling: touch;
        }

        .ow-drawer-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 0.9rem;
          min-height: 46px;
          border-radius: var(--radius-md);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-primary);
          text-align: left;
          width: 100%;
        }

        .ow-drawer-item:hover {
          background: var(--bg-surface-secondary);
          color: var(--brand-blue);
        }

        .ow-drawer-sep {
          height: 1px;
          background: var(--border-color);
          margin: 0.6rem 0.25rem;
        }

        .ow-drawer-section-label {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text-muted);
          padding: 0.25rem 0.75rem 0.45rem;
        }

        .ow-drawer-lang-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.35rem;
          padding: 0 0.25rem;
        }

        .ow-drawer-lang-btn {
          padding: 0.6rem 0.65rem;
          min-height: 44px;
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          font-size: 0.82rem;
          font-weight: 600;
          text-align: left;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ow-drawer-lang-btn:hover {
          border-color: var(--brand-orange);
          color: var(--brand-orange);
          background: var(--brand-orange-light);
        }

        /* Aligned strictly with AppNav rail breakpoint (1024px) */
        @media (max-width: 1024px) {
          .ow-mobile-menu-btn {
            display: inline-flex;
          }
          .ow-mobile-only-btn {
            display: inline-flex;
          }
          .ow-header-icon-btn {
            width: 44px;
            height: 44px;
          }
        }

        @media (max-width: 480px) {
          .ow-online-suffix {
            display: none;
          }
          .ow-logo-text {
            font-size: 1.2rem;
          }
          .ow-header-container {
            gap: 0.5rem;
            padding-left: max(0.75rem, var(--safe-left));
            padding-right: max(0.75rem, var(--safe-right));
          }
        }

        @media (max-height: 500px) and (orientation: landscape) {
          .ow-header-container {
            height: 50px;
          }
        }
      `}</style>
    </>
  );
};
