import React, { useMemo, useState } from 'react';
import { Clock, Video, MessageSquare, UserPlus, Trash2, Check } from 'lucide-react';
import type { MatchHistoryItem } from '../types/chat';

interface HistoryPageProps {
  history: MatchHistoryItem[];
  friendPublicIds: Set<string>;
  onAddFriend: (item: MatchHistoryItem) => void;
  onRemoveItem: (id: string) => void;
  onClearHistory: () => void;
  onStartMatch: (mode: 'video' | 'text') => void;
}

function getFlag(code?: string): string {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map(c => 0x1F1E6 - 65 + c.charCodeAt(0))
  );
}

function formatDuration(sec: number): string {
  if (!sec || sec < 1) return '<1s';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

function formatRelative(iso: string): string {
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export const History: React.FC<HistoryPageProps> = ({
  history,
  friendPublicIds,
  onAddFriend,
  onRemoveItem,
  onClearHistory,
  onStartMatch,
}) => {
  const [filter, setFilter] = useState<'all' | 'video' | 'text'>('all');

  const items = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter(item => item.mode === filter);
  }, [history, filter]);

  return (
    <div className="ow-hub-page">
      <div className="ow-hub-header">
        <div>
          <h1 className="ow-hub-title">Match History</h1>
          <p className="ow-hub-sub">
            Recent connections saved only on this device. Nothing is stored in a database.
          </p>
        </div>

        <div className="ow-hub-header-actions">
          {history.length > 0 && (
            <button type="button" className="ow-hub-btn-secondary" onClick={onClearHistory}>
              <Trash2 size={15} />
              <span>Clear All</span>
            </button>
          )}
          <button type="button" className="ow-hub-btn-primary" onClick={() => onStartMatch('video')}>
            <Video size={16} />
            <span>New Match</span>
          </button>
        </div>
      </div>

      <div className="ow-tab-strip" role="tablist" aria-label="Filter history">
        {(['all', 'video', 'text'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            className={`ow-tab-pill ${filter === tab ? 'is-active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab === 'all' ? `All (${history.length})` : tab === 'video' ? 'Video' : 'Text'}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <div className="ow-history-list">
          {items.map((item) => {
            const added = Boolean(item.partnerPublicId && friendPublicIds.has(item.partnerPublicId));
            return (
              <div key={item.id} className="ow-history-row">
                <div className="ow-avatar-sq lg" style={{ backgroundColor: item.avatarColor }}>
                  {((item.displayName || 'S')[0] || 'S').toUpperCase()}
                </div>

                <div className="ow-history-main">
                  <div className="ow-history-top">
                    <strong>{item.displayName}</strong>
                    <span className="ow-history-mode">
                      {item.mode === 'video' ? <Video size={13} /> : <MessageSquare size={13} />}
                      {item.mode === 'video' ? 'Video' : 'Text'}
                    </span>
                  </div>
                  <div className="ow-history-meta">
                    <span>{formatRelative(item.matchedAt)}</span>
                    <span>· {formatDuration(item.durationSec)}</span>
                    {item.country && <span>· {getFlag(item.country)} {item.country}</span>}
                  </div>
                  {item.interests.length > 0 && (
                    <div className="ow-tag-row" style={{ marginTop: '0.35rem' }}>
                      {item.interests.slice(0, 4).map(tag => (
                        <span key={tag} className="ow-mini-tag">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ow-history-actions">
                  <button
                    type="button"
                    className={`ow-card-btn ${added ? 'secondary' : 'primary'}`}
                    disabled={added}
                    onClick={() => onAddFriend(item)}
                  >
                    {added ? <Check size={14} /> : <UserPlus size={14} />}
                    <span>{added ? 'Saved' : 'Add'}</span>
                  </button>
                  <button
                    type="button"
                    className="ow-icon-action"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label="Remove entry"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ow-empty-card">
          <div className="ow-empty-icon">
            <Clock size={28} />
          </div>
          <h2>No matches yet</h2>
          <p>Your recent video and text chat connections will show up here automatically.</p>
          <div className="ow-empty-actions">
            <button type="button" className="ow-hub-btn-primary" onClick={() => onStartMatch('video')}>
              <Video size={16} />
              <span>Start Video Chat</span>
            </button>
            <button type="button" className="ow-hub-btn-secondary" onClick={() => onStartMatch('text')}>
              <MessageSquare size={16} />
              <span>Start Text Chat</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
        .ow-tab-strip {
          display: flex;
          gap: 0.45rem;
          margin-bottom: 1rem;
        }
        .ow-tab-pill {
          min-height: 38px;
          padding: 0 0.9rem;
          border-radius: 999px;
          border: 1px solid var(--border-color);
          background: var(--bg-surface);
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 700;
        }
        .ow-tab-pill.is-active {
          background: var(--brand-blue);
          border-color: var(--brand-blue);
          color: #FFFFFF;
        }
        .ow-history-list {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .ow-history-row {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.9rem 1rem;
          border-radius: 14px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
        }
        .ow-history-main {
          flex: 1;
          min-width: 0;
        }
        .ow-history-top {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .ow-history-top strong {
          font-size: 0.95rem;
          color: var(--text-primary);
        }
        .ow-history-mode {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--text-muted);
        }
        .ow-history-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }
        .ow-history-actions {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-shrink: 0;
        }
        .ow-history-actions .ow-card-btn {
          padding: 0 0.8rem;
          min-height: 36px;
        }
        @media (max-width: 560px) {
          .ow-history-row {
            flex-wrap: wrap;
          }
          .ow-history-actions {
            width: 100%;
          }
          .ow-history-actions .ow-card-btn {
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
};
