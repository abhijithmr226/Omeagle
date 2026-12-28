import React, { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Shield, Check } from 'lucide-react';
import type { UserProfile, UserSettings } from '../../types/chat';
import { AVATAR_COLORS } from '../../hooks/useSocialState';
import { lockBodyScroll } from '../../lib/scrollLock';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  settings: UserSettings;
  onSave: (profilePatch: Partial<UserProfile>, settingsPatch: Partial<UserSettings>) => void;
}

const COUNTRIES = [
  { code: '', label: 'Worldwide / Hidden' },
  { code: 'IN', label: 'India' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'CA', label: 'Canada' },
  { code: 'AU', label: 'Australia' },
  { code: 'AE', label: 'United Arab Emirates' },
  { code: 'SA', label: 'Saudi Arabia' },
  { code: 'PK', label: 'Pakistan' },
  { code: 'BD', label: 'Bangladesh' },
  { code: 'NP', label: 'Nepal' },
  { code: 'LK', label: 'Sri Lanka' },
  { code: 'DE', label: 'Germany' },
  { code: 'FR', label: 'France' },
  { code: 'JP', label: 'Japan' },
  { code: 'BR', label: 'Brazil' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  settings,
  onSave,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [discoverable, setDiscoverable] = useState(profile.discoverable);
  const [country, setCountry] = useState(settings.country || '');
  const [gender, setGender] = useState(settings.gender || '');
  const [matchBlur, setMatchBlur] = useState(Boolean(settings.matchBlur));

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setAvatarColor(profile.avatarColor);
    setDiscoverable(profile.discoverable);
    setCountry(settings.country || '');
    setGender(settings.gender || '');
    setMatchBlur(Boolean(settings.matchBlur));
  }, [isOpen, profile, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const releaseScroll = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      releaseScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initial = (displayName.trim()[0] || 'G').toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        displayName: displayName.trim() || 'Guest',
        bio: bio.trim(),
        avatarColor,
        discoverable,
      },
      {
        country: country || undefined,
        gender: gender || undefined,
        matchBlur,
      }
    );
    onClose();
  };

  return (
    <div className="ow-modal-overlay" onClick={onClose}>
      <div
        className="ow-modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ow-modal-head">
          <h2 id="profile-modal-title">Your Lounge Profile</h2>
          <button type="button" className="ow-modal-close" onClick={onClose} aria-label="Close profile editor">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="ow-modal-form">
          <div className="ow-profile-preview-row">
            <div className="ow-profile-avatar-lg" style={{ backgroundColor: avatarColor }}>
              {initial}
            </div>
            <div className="ow-color-picker">
              {AVATAR_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`ow-color-swatch ${avatarColor === color ? 'is-selected' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setAvatarColor(color)}
                  aria-label={`Choose avatar color ${color}`}
                >
                  {avatarColor === color && <Check size={14} color="#FFFFFF" />}
                </button>
              ))}
            </div>
          </div>

          <label className="ow-field">
            <span>Display name</span>
            <input
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Aarav, Maya, Guest"
            />
          </label>

          <label className="ow-field">
            <span>Short bio</span>
            <textarea
              rows={2}
              maxLength={120}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Music, travel, late night talks..."
            />
          </label>

          <div className="ow-field-grid">
            <label className="ow-field">
              <span>Country</span>
              <select value={country} onChange={(e) => setCountry(e.target.value)}>
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </label>

            <label className="ow-field">
              <span>Gender</span>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Non-binary / Other</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            className={`ow-toggle-row ${discoverable ? 'is-on' : ''}`}
            onClick={() => setDiscoverable(prev => !prev)}
          >
            <div className="ow-toggle-info">
              {discoverable ? <Eye size={18} /> : <EyeOff size={18} />}
              <div>
                <strong>Show in Lounge</strong>
                <span>Let real online users discover you and send invites</span>
              </div>
            </div>
            <span className="ow-switch-track"><span className="ow-switch-thumb" /></span>
          </button>

          <button
            type="button"
            className={`ow-toggle-row ${matchBlur ? 'is-on' : ''}`}
            onClick={() => setMatchBlur(prev => !prev)}
          >
            <div className="ow-toggle-info">
              <Shield size={18} />
              <div>
                <strong>MatchBlur Safety Shield</strong>
                <span>Start new video matches blurred until you tap to reveal</span>
              </div>
            </div>
            <span className="ow-switch-track"><span className="ow-switch-thumb" /></span>
          </button>

          <p className="ow-modal-note">
            Saved only on your device. Nothing is stored in a database.
          </p>

          <div className="ow-modal-actions">
            <button type="button" className="ow-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="ow-btn-primary">Save Profile</button>
          </div>
        </form>
      </div>

      <style>{`
        .ow-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(2, 6, 23, 0.62);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: max(1rem, var(--safe-top)) max(1rem, var(--safe-right)) max(1rem, var(--safe-bottom)) max(1rem, var(--safe-left));
          overscroll-behavior: contain;
        }
        .ow-modal-sheet {
          width: 100%;
          max-width: 480px;
          max-height: 90dvh;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 18px;
          box-shadow: var(--shadow-xl);
          color: var(--text-primary);
        }
        .ow-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
        }
        .ow-modal-head h2 {
          font-size: 1.05rem;
          font-weight: 800;
          margin: 0;
        }
        .ow-modal-close {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }
        .ow-modal-close:hover {
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
        }
        .ow-modal-form {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .ow-profile-preview-row {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .ow-profile-avatar-lg {
          width: 60px;
          height: 60px;
          border-radius: 18px;
          color: #FFFFFF;
          font-size: 1.5rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ow-color-picker {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .ow-color-swatch {
          width: 30px;
          height: 30px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 2px solid transparent;
        }
        .ow-color-swatch.is-selected {
          border-color: var(--text-primary);
          transform: scale(1.06);
        }
        .ow-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          font-size: 0.84rem;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .ow-field input,
        .ow-field textarea,
        .ow-field select {
          width: 100%;
          padding: 0.65rem 0.8rem;
          border-radius: 10px;
          border: 1px solid var(--border-color);
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
          font: inherit;
          font-size: 0.92rem;
          font-weight: 500;
        }
        .ow-field input:focus,
        .ow-field textarea:focus,
        .ow-field select:focus {
          outline: none;
          border-color: var(--brand-blue);
        }
        .ow-field-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .ow-toggle-row {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.8rem 0.9rem;
          border-radius: 12px;
          border: 1px solid var(--border-color);
          background: var(--bg-surface-secondary);
          text-align: left;
          color: var(--text-primary);
        }
        .ow-toggle-info {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          min-width: 0;
        }
        .ow-toggle-info svg {
          margin-top: 2px;
          color: var(--brand-blue);
          flex-shrink: 0;
        }
        .ow-toggle-info strong {
          display: block;
          font-size: 0.88rem;
          font-weight: 700;
        }
        .ow-toggle-info span {
          display: block;
          font-size: 0.76rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .ow-switch-track {
          width: 40px;
          height: 22px;
          border-radius: 999px;
          background: var(--border-color);
          padding: 2px;
          display: flex;
          align-items: center;
          flex-shrink: 0;
          transition: background 0.18s ease;
        }
        .ow-toggle-row.is-on .ow-switch-track {
          background: var(--brand-blue);
        }
        .ow-switch-thumb {
          width: 18px;
          height: 18px;
          border-radius: 999px;
          background: #FFFFFF;
          transform: translateX(0);
          transition: transform 0.18s ease;
        }
        .ow-toggle-row.is-on .ow-switch-thumb {
          transform: translateX(18px);
        }
        .ow-modal-note {
          margin: 0;
          font-size: 0.78rem;
          color: var(--text-muted);
        }
        .ow-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 0.6rem;
        }
        .ow-btn-primary,
        .ow-btn-secondary {
          min-height: 42px;
          padding: 0 1.1rem;
          border-radius: 10px;
          font-size: 0.9rem;
          font-weight: 700;
        }
        .ow-btn-primary {
          background: var(--brand-blue);
          color: #FFFFFF;
        }
        .ow-btn-primary:hover {
          background: var(--brand-blue-hover);
        }
        .ow-btn-secondary {
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
        }
        @media (max-width: 520px) {
          .ow-modal-overlay {
            align-items: flex-end;
            padding: 0;
          }
          .ow-modal-sheet {
            border-radius: 20px 20px 0 0;
            max-width: 100%;
          }
          .ow-field-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};
