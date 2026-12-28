import React from 'react';
import { Video, MessageSquare, X, Check } from 'lucide-react';
import type { IncomingInvite } from '../types/chat';

interface InviteToastProps {
  invite: IncomingInvite | null;
  onAccept: (invite: IncomingInvite) => void;
  onDecline: (invite: IncomingInvite) => void;
}

export const InviteToast: React.FC<InviteToastProps> = ({ invite, onAccept, onDecline }) => {
  if (!invite) return null;

  const initial = (invite.fromName[0] || 'G').toUpperCase();

  return (
    <div className="ow-invite-toast" role="alert" aria-live="assertive">
      <div className="ow-invite-avatar" style={{ backgroundColor: invite.fromAvatarColor || '#2563EB' }}>
        {initial}
      </div>
      <div className="ow-invite-body">
        <strong>{invite.fromName}</strong>
        <span>
          {invite.mode === 'video' ? 'Invited you to a Video Chat' : 'Invited you to a Text Chat'}
          {invite.fromCountry ? ` · ${invite.fromCountry}` : ''}
        </span>
      </div>
      <div className="ow-invite-actions">
        <button
          type="button"
          className="ow-invite-btn ow-invite-accept"
          onClick={() => onAccept(invite)}
          aria-label="Accept invite"
        >
          {invite.mode === 'video' ? <Video size={16} /> : <MessageSquare size={16} />}
          <Check size={14} />
        </button>
        <button
          type="button"
          className="ow-invite-btn ow-invite-decline"
          onClick={() => onDecline(invite)}
          aria-label="Decline invite"
        >
          <X size={16} />
        </button>
      </div>

      <style>{`
        .ow-invite-toast {
          position: fixed;
          top: calc(var(--header-height, 60px) + 12px);
          right: 16px;
          z-index: 260;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.8rem 0.9rem;
          width: min(360px, calc(100vw - 24px));
          background: var(--bg-surface);
          border: 1px solid var(--brand-blue);
          border-radius: 14px;
          box-shadow: var(--shadow-xl);
        }
        .ow-invite-avatar {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          color: #FFFFFF;
          font-weight: 800;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ow-invite-body {
          flex: 1;
          min-width: 0;
        }
        .ow-invite-body strong {
          display: block;
          font-size: 0.9rem;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ow-invite-body span {
          display: block;
          font-size: 0.78rem;
          color: var(--text-secondary);
        }
        .ow-invite-actions {
          display: flex;
          gap: 0.4rem;
          flex-shrink: 0;
        }
        .ow-invite-btn {
          height: 38px;
          padding: 0 0.7rem;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          gap: 0.2rem;
          font-weight: 700;
        }
        .ow-invite-accept {
          background: var(--status-green);
          color: #FFFFFF;
        }
        .ow-invite-decline {
          background: var(--bg-surface-secondary);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
        }
        @media (max-width: 640px) {
          .ow-invite-toast {
            left: 12px;
            right: 12px;
            width: auto;
          }
        }
      `}</style>
    </div>
  );
};
