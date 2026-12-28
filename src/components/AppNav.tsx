import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Video, Users, Compass, Clock, Heart, Shield, User } from 'lucide-react';
import type { ChatMode, UserProfile } from '../types/chat';

interface AppNavProps {
  currentMode: ChatMode;
  onSelectMode: (mode: ChatMode) => void;
  profile: UserProfile;
  onOpenProfile: () => void;
  friendsCount: number;
  historyCount: number;
  hideOnMobile?: boolean;
}

const NAV_ITEMS = [
  { key: 'live', path: '/', label: 'Live', icon: Video },
  { key: 'lounge', path: '/lounge', label: 'Lounge', icon: Users },
  { key: 'discover', path: '/discover', label: 'Discover', icon: Compass },
  { key: 'history', path: '/history', label: 'History', icon: Clock },
  { key: 'friends', path: '/friends', label: 'Friends', icon: Heart },
] as const;

export const AppNav: React.FC<AppNavProps> = ({
  currentMode,
  onSelectMode,
  profile,
  onOpenProfile,
  friendsCount,
  historyCount,
  hideOnMobile = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isRouteActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/video' || location.pathname === '/text';
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleNavClick = (path: string) => {
    if (path === '/') {
      onSelectMode(currentMode === 'video' ? 'video' : 'landing');
      navigate('/');
      return;
    }
    navigate(path);
  };

  const initial = (profile.displayName.trim()[0] || 'G').toUpperCase();

  return (
    <>
      {/* Desktop left rail */}
      <aside className="ow-rail-nav" aria-label="App navigation">
        <div className="ow-rail-items">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.path);
            const badge =
              item.key === 'friends' && friendsCount > 0
                ? friendsCount
                : item.key === 'history' && historyCount > 0
                ? historyCount
                : 0;

            return (
              <button
                key={item.key}
                type="button"
                className={`ow-rail-btn ${active ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.path)}
                aria-current={active ? 'page' : undefined}
              >
                <span className="ow-rail-icon-wrap">
                  <Icon size={21} />
                  {badge > 0 && item.key === 'friends' && (
                    <span className="ow-rail-badge tabular-nums">{badge > 99 ? '99+' : badge}</span>
                  )}
                </span>
                <span className="ow-rail-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="ow-rail-footer">
          <Link
            to="/safety"
            className={`ow-rail-btn ${location.pathname === '/safety' ? 'is-active' : ''}`}
            title="Safety Center"
          >
            <Shield size={20} />
            <span className="ow-rail-label">Safety</span>
          </Link>

          <button
            type="button"
            className="ow-rail-btn ow-rail-profile"
            onClick={onOpenProfile}
            title={`Edit profile (${profile.displayName})`}
          >
            <span className="ow-rail-avatar" style={{ backgroundColor: profile.avatarColor }}>
              {initial || <User size={16} />}
            </span>
            <span className="ow-rail-label">Profile</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet bottom tab bar */}
      {!hideOnMobile && (
        <nav className="ow-bottom-tabs" aria-label="Bottom navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.path);
            return (
              <button
                key={item.key}
                type="button"
                className={`ow-bottom-tab ${active ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.path)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <style>{`
        .ow-rail-nav {
          position: fixed;
          top: var(--header-height, 60px);
          left: 0;
          bottom: 0;
          width: 78px;
          background: var(--bg-surface);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 0.75rem 0.45rem;
          z-index: 80;
        }

        .ow-rail-items,
        .ow-rail-footer {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .ow-rail-btn {
          width: 100%;
          min-height: 58px;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          color: var(--text-secondary);
          text-decoration: none;
          transition: background-color 0.15s ease, color 0.15s ease;
          padding: 0.35rem 0.15rem;
        }

        .ow-rail-btn:hover {
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
        }

        .ow-rail-btn.is-active {
          position: relative;
          background: var(--brand-blue-light);
          color: var(--brand-blue);
        }

        .ow-rail-btn.is-active::before {
          content: '';
          position: absolute;
          left: -0.45rem;
          top: 10px;
          bottom: 10px;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: var(--brand-duo-gradient);
        }

        .ow-rail-icon-wrap {
          position: relative;
          display: inline-flex;
        }

        .ow-rail-badge {
          position: absolute;
          top: -6px;
          right: -10px;
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--brand-orange);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .ow-rail-label {
          font-size: 0.69rem;
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: -0.01em;
        }

        .ow-rail-avatar {
          width: 28px;
          height: 28px;
          border-radius: 10px;
          color: #FFFFFF;
          font-size: 0.8rem;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .ow-bottom-tabs {
          display: none;
        }

        @media (max-width: 1024px) {
          .ow-rail-nav {
            display: none;
          }

          .ow-bottom-tabs {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: calc(60px + env(safe-area-inset-bottom, 0px));
            padding-bottom: env(safe-area-inset-bottom, 0px);
            padding-left: env(safe-area-inset-left, 0px);
            padding-right: env(safe-area-inset-right, 0px);
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border-top: 1px solid var(--border-color);
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            z-index: 120;
          }

          [data-theme='dark'] .ow-bottom-tabs {
            background: rgba(11, 17, 32, 0.96);
          }

          .ow-bottom-tab {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.18rem;
            color: var(--text-muted);
            font-size: 0.68rem;
            font-weight: 700;
            min-height: 44px;
            -webkit-tap-highlight-color: transparent;
          }

          .ow-bottom-tab.is-active {
            color: var(--brand-blue);
            position: relative;
          }

          .ow-bottom-tab.is-active::before {
            content: '';
            position: absolute;
            top: 0;
            left: 24%;
            right: 24%;
            height: 2.5px;
            border-radius: 0 0 3px 3px;
            background: var(--brand-duo-gradient);
          }
        }
      `}</style>
    </>
  );
};
