import React, { useMemo, useState, useEffect } from 'react';
import {
  Users,
  Video,
  MessageSquare,
  Search,
  SlidersHorizontal,
  Edit3,
  Copy,
  Check,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import type { LoungeUser, UserProfile } from '../types/chat';
import { realtime } from '../services/realtime';

interface LoungePageProps {
  profile: UserProfile;
  onOpenProfile: () => void;
  onInvite: (user: LoungeUser, mode: 'video' | 'text') => void;
  onStartRandom: (mode: 'video' | 'text') => void;
  onAddFriend: (user: LoungeUser) => void;
  friendPublicIds: Set<string>;
}

function getFlag(code?: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

export const Lounge: React.FC<LoungePageProps> = ({
  profile,
  onOpenProfile,
  onInvite,
  onStartRandom,
  onAddFriend,
  friendPublicIds,
}) => {
  const [users, setUsers] = useState<LoungeUser[]>([]);
  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available'>('all');
  const [invitedId, setInvitedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fallbackTimer = setTimeout(() => setIsLoading(false), 650);
    const unsub = realtime.subscribeLounge((snapshot) => {
      const myPublicId = realtime.getPublicId();
      setUsers(snapshot.users.filter(u => u.publicId !== myPublicId));
      setIsLoading(false);
      clearTimeout(fallbackTimer);
    });
    return () => {
      clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

  useEffect(() => {
    return realtime.subscribeInviteStatus((status) => {
      if (status.type === 'declined' || status.type === 'unavailable') {
        setInvitedId(null);
      }
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (genderFilter && u.gender !== genderFilter) return false;
      if (availabilityFilter === 'available' && u.inRoom) return false;
      if (!q) return true;
      const inName = u.displayName.toLowerCase().includes(q);
      const inBio = u.bio.toLowerCase().includes(q);
      const inCountry = (u.country || '').toLowerCase().includes(q);
      const inTags = u.interests.some(t => t.toLowerCase().includes(q));
      return inName || inBio || inCountry || inTags;
    });
  }, [users, query, genderFilter, availabilityFilter]);

  const handleInvite = (user: LoungeUser, mode: 'video' | 'text') => {
    setInvitedId(`${user.publicId}:${mode}`);
    onInvite(user, mode);
    setTimeout(() => {
      setInvitedId(prev => (prev === `${user.publicId}:${mode}` ? null : prev));
    }, 6000);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + '/lounge');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="ow-hub-page">
      <div className="ow-hub-header">
        <div>
          <h1 className="ow-hub-title">Lounge</h1>
          <p className="ow-hub-sub">
            Browse real people online right now and send a direct video or text invite.
          </p>
        </div>

        <div className="ow-hub-header-actions">
          <button type="button" className="ow-hub-btn-secondary" onClick={onOpenProfile}>
            <Edit3 size={16} />
            <span>{profile.discoverable ? 'Edit Profile' : 'Go Visible'}</span>
          </button>
          <button type="button" className="ow-hub-btn-primary" onClick={() => onStartRandom('video')}>
            <Video size={16} />
            <span>Quick Match</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ow-hub-filters">
        <div className="ow-search-box">
          <Search size={16} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, interest, or country..."
            aria-label="Search Lounge"
          />
        </div>

        <div className="ow-filter-controls">
          <label className="ow-select-wrap">
            <SlidersHorizontal size={14} />
            <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)} aria-label="Filter by gender">
              <option value="">All genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </label>

          <select
            className="ow-select-plain"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available')}
            aria-label="Filter by availability"
          >
            <option value="all">Everyone online</option>
            <option value="available">Available now</option>
          </select>
        </div>
      </div>

      {/* Your Profile Strip */}
      <div className="ow-self-banner">
        <div className="ow-self-info">
          <div className="ow-avatar-sq" style={{ backgroundColor: profile.avatarColor }}>
            {((profile.displayName || 'G')[0] || 'G').toUpperCase()}
          </div>
          <div>
            <strong>{profile.displayName}</strong>
            <span>
              {profile.discoverable
                ? 'Visible in Lounge — others can send you chat invites'
                : 'Hidden from Lounge — switch on visibility to appear here'}
            </span>
          </div>
        </div>
        <button type="button" className="ow-link-btn" onClick={onOpenProfile}>
          Customize
        </button>
      </div>

      {/* Lounge Grid, Skeletons, or Honest Empty State */}
      {isLoading ? (
        <div className="ow-lounge-grid" aria-busy="true" aria-label="Loading Lounge">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="ow-person-card">
              <div className="ow-person-identity">
                <div className="ow-skeleton" style={{ width: 48, height: 48, borderRadius: 14 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="ow-skeleton" style={{ width: '62%', height: 14 }} />
                  <div className="ow-skeleton" style={{ width: '40%', height: 11 }} />
                </div>
              </div>
              <div className="ow-skeleton" style={{ width: '88%', height: 12 }} />
              <div className="ow-person-actions">
                <div className="ow-skeleton" style={{ height: 40, borderRadius: 10 }} />
                <div className="ow-skeleton" style={{ height: 40, borderRadius: 10 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="ow-lounge-grid">
          {filtered.map((user) => {
            const flag = getFlag(user.country);
            const isFriend = friendPublicIds.has(user.publicId);
            const videoSent = invitedId === `${user.publicId}:video`;
            const textSent = invitedId === `${user.publicId}:text`;

            return (
              <article key={user.publicId} className="ow-person-card">
                <div className="ow-person-top">
                  <div className="ow-person-identity">
                    <div className="ow-avatar-wrap">
                      <div className="ow-avatar-sq lg" style={{ backgroundColor: user.avatarColor }}>
                        {((user.displayName || 'G')[0] || 'G').toUpperCase()}
                      </div>
                      <span
                        className={`ow-presence-dot ${user.inRoom ? 'busy' : 'online'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="ow-person-meta">
                      <h3>{user.displayName}</h3>
                      <span className={`ow-availability ${user.inRoom ? 'busy' : 'ready'}`}>
                        {user.inRoom ? 'In a chat' : 'Available'}
                        {user.country ? ` · ${flag} ${user.country}` : ''}
                      </span>
                    </div>
                  </div>
                  {!isFriend && (
                    <button
                      type="button"
                      className="ow-icon-action"
                      onClick={() => onAddFriend(user)}
                      title="Save to Friends"
                      aria-label={`Save ${user.displayName} to Friends`}
                    >
                      <UserPlus size={16} />
                    </button>
                  )}
                </div>

                {user.bio && <p className="ow-person-bio">{user.bio}</p>}

                {user.interests.length > 0 && (
                  <div className="ow-tag-row">
                    {user.interests.slice(0, 4).map(tag => (
                      <span key={tag} className="ow-mini-tag">#{tag}</span>
                    ))}
                  </div>
                )}

                <div className="ow-person-actions">
                  <button
                    type="button"
                    className="ow-card-btn primary"
                    disabled={user.inRoom || videoSent}
                    onClick={() => handleInvite(user, 'video')}
                  >
                    <Video size={15} />
                    <span>{videoSent ? 'Inviting...' : 'Video'}</span>
                  </button>
                  <button
                    type="button"
                    className="ow-card-btn secondary"
                    disabled={user.inRoom || textSent}
                    onClick={() => handleInvite(user, 'text')}
                  >
                    <MessageSquare size={15} />
                    <span>{textSent ? 'Sent' : 'Text'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ow-empty-card">
          <div className="ow-empty-icon">
            <Users size={28} />
          </div>
          <h2>{users.length === 0 ? 'Waiting for more people in the Lounge' : 'No matches for this filter'}</h2>
          <p>
            {users.length === 0
              ? 'Only real online users appear here — no bots or fake profiles. Open another tab to test, share this link with friends, or jump into Quick Match.'
              : 'Try clearing your search or switching back to everyone online.'}
          </p>
          <div className="ow-empty-actions">
            <button type="button" className="ow-hub-btn-primary" onClick={handleCopyLink}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Link Copied' : 'Copy Invite Link'}</span>
            </button>
            <button type="button" className="ow-hub-btn-secondary" onClick={() => onStartRandom('video')}>
              <Sparkles size={16} />
              <span>Start Random Video</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
        .ow-hub-filters {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .ow-search-box {
          flex: 1;
          min-width: 240px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0 0.85rem;
          min-height: 44px;
          border-radius: 12px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
        }
        .ow-search-box input {
          flex: 1;
          border: none;
          background: transparent;
          color: var(--text-primary);
          font: inherit;
          font-size: 0.9rem;
          outline: none;
        }
        .ow-filter-controls {
          display: flex;
          gap: 0.5rem;
        }
        .ow-select-wrap,
        .ow-select-plain {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          min-height: 44px;
          padding: 0 0.75rem;
          border-radius: 12px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font: inherit;
          font-size: 0.86rem;
          font-weight: 600;
        }
        .ow-select-wrap select {
          border: none;
          background: transparent;
          color: inherit;
          font: inherit;
          outline: none;
        }
        .ow-self-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.85rem 1rem;
          margin-bottom: 1.25rem;
          border-radius: 14px;
          background: var(--brand-blue-light);
          border: 1px solid rgba(37, 99, 235, 0.22);
        }
        .ow-self-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 0;
        }
        .ow-self-info strong {
          display: block;
          font-size: 0.92rem;
          color: var(--text-primary);
        }
        .ow-self-info span {
          display: block;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        .ow-link-btn {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--brand-blue);
          padding: 0.45rem 0.7rem;
          border-radius: 8px;
          white-space: nowrap;
        }
        .ow-link-btn:hover {
          background: rgba(37, 99, 235, 0.1);
        }
        .ow-person-bio {
          margin: 0;
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.45;
        }
        @media (max-width: 640px) {
          .ow-filter-controls {
            width: 100%;
          }
          .ow-select-wrap,
          .ow-select-plain {
            flex: 1;
          }
          .ow-self-banner {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};
