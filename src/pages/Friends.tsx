import React, { useState, useEffect } from 'react';
import { Heart, Video, MessageSquare, Trash2, Edit3, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FriendEntry, LoungeUser, UserProfile } from '../types/chat';
import { realtime } from '../services/realtime';

interface FriendsPageProps {
  friends: FriendEntry[];
  profile: UserProfile;
  onOpenProfile: () => void;
  onRemoveFriend: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onInviteFriend: (publicId: string, mode: 'video' | 'text') => void;
}

function getFlag(code?: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

export const Friends: React.FC<FriendsPageProps> = ({
  friends,
  profile,
  onOpenProfile,
  onRemoveFriend,
  onUpdateNote,
  onInviteFriend,
}) => {
  const [onlineMap, setOnlineMap] = useState<Map<string, LoungeUser>>(new Map());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    return realtime.subscribeLounge((snapshot) => {
      const next = new Map<string, LoungeUser>();
      for (const u of snapshot.users) {
        next.set(u.publicId, u);
      }
      setOnlineMap(next);
    });
  }, []);

  const startEdit = (f: FriendEntry) => {
    setEditingId(f.id);
    setNoteDraft(f.note || '');
  };

  const saveEdit = (id: string) => {
    onUpdateNote(id, noteDraft);
    setEditingId(null);
  };

  return (
    <div className="ow-hub-page">
      <div className="ow-hub-header">
        <div>
          <h1 className="ow-hub-title">Friends</h1>
          <p className="ow-hub-sub">
            Saved connections from your live chats and Lounge. Stored locally on your device.
          </p>
        </div>

        <div className="ow-hub-header-actions">
          <button type="button" className="ow-hub-btn-secondary" onClick={onOpenProfile}>
            <Edit3 size={15} />
            <span>{profile.displayName}</span>
          </button>
          <Link to="/lounge" className="ow-hub-btn-primary" style={{ textDecoration: 'none' }}>
            <Users size={16} />
            <span>Open Lounge</span>
          </Link>
        </div>
      </div>

      {friends.length > 0 ? (
        <div className="ow-lounge-grid">
          {friends.map((friend) => {
            const live = friend.publicId ? onlineMap.get(friend.publicId) : undefined;
            const isOnline = Boolean(live);
            const isBusy = Boolean(live?.inRoom);

            return (
              <article key={friend.id} className="ow-person-card">
                <div className="ow-person-top">
                  <div className="ow-person-identity">
                    <div className="ow-avatar-wrap">
                      <div className="ow-avatar-sq lg" style={{ backgroundColor: friend.avatarColor }}>
                        {((friend.displayName || 'F')[0] || 'F').toUpperCase()}
                      </div>
                      <span
                        className={`ow-presence-dot ${isOnline ? (isBusy ? 'busy' : 'online') : 'offline'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="ow-person-meta">
                      <h3>{friend.displayName}</h3>
                      <span className={`ow-availability ${isOnline ? (isBusy ? 'busy' : 'ready') : 'offline'}`}>
                        {isOnline ? (isBusy ? 'In a chat' : 'Online now') : 'Offline'}
                        {friend.country ? ` · ${getFlag(friend.country)} ${friend.country}` : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ow-icon-action"
                    onClick={() => onRemoveFriend(friend.id)}
                    aria-label={`Remove ${friend.displayName}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {editingId === friend.id ? (
                  <div className="ow-note-editor">
                    <input
                      type="text"
                      maxLength={140}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add a note about how you met..."
                      autoFocus
                    />
                    <button type="button" className="ow-card-btn primary" onClick={() => saveEdit(friend.id)}>
                      Save
                    </button>
                  </div>
                ) : (
                  <button type="button" className="ow-note-display" onClick={() => startEdit(friend)}>
                    {friend.note || 'Add a personal note...'}
                  </button>
                )}

                {friend.interests.length > 0 && (
                  <div className="ow-tag-row">
                    {friend.interests.slice(0, 4).map(tag => (
                      <span key={tag} className="ow-mini-tag">#{tag}</span>
                    ))}
                  </div>
                )}

                <div className="ow-person-actions">
                  <button
                    type="button"
                    className="ow-card-btn primary"
                    disabled={!isOnline || isBusy || !friend.publicId}
                    onClick={() => friend.publicId && onInviteFriend(friend.publicId, 'video')}
                  >
                    <Video size={15} />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    className="ow-card-btn secondary"
                    disabled={!isOnline || isBusy || !friend.publicId}
                    onClick={() => friend.publicId && onInviteFriend(friend.publicId, 'text')}
                  >
                    <MessageSquare size={15} />
                    <span>Text</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="ow-empty-card">
          <div className="ow-empty-icon">
            <Heart size={28} />
          </div>
          <h2>No saved friends yet</h2>
          <p>
            Tap the add-friend button during a video chat, from Match History, or in the Lounge to keep in touch while they're online.
          </p>
          <div className="ow-empty-actions">
            <Link to="/lounge" className="ow-hub-btn-primary" style={{ textDecoration: 'none' }}>
              <Users size={16} />
              <span>Browse Lounge</span>
            </Link>
            <Link to="/" className="ow-hub-btn-secondary" style={{ textDecoration: 'none' }}>
              <Video size={16} />
              <span>Start Live Match</span>
            </Link>
          </div>
        </div>
      )}

      <style>{`
        .ow-availability.offline {
          color: var(--text-muted);
        }
        .ow-note-display {
          width: 100%;
          text-align: left;
          font-size: 0.82rem;
          color: var(--text-secondary);
          padding: 0.5rem 0.65rem;
          border-radius: 9px;
          background: var(--bg-surface-secondary);
          border: 1px dashed var(--border-color);
        }
        .ow-note-display:hover {
          border-color: var(--brand-blue);
        }
        .ow-note-editor {
          display: flex;
          gap: 0.4rem;
        }
        .ow-note-editor input {
          flex: 1;
          min-width: 0;
          padding: 0.45rem 0.65rem;
          border-radius: 9px;
          border: 1px solid var(--brand-blue);
          background: var(--bg-surface-secondary);
          color: var(--text-primary);
          font: inherit;
          font-size: 0.82rem;
          outline: none;
        }
        .ow-note-editor .ow-card-btn {
          min-height: 34px;
          padding: 0 0.75rem;
        }
      `}</style>
    </div>
  );
};
