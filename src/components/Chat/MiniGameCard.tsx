import React from 'react';
import { Gamepad2, RotateCcw, X, Check } from 'lucide-react';
import type { MiniGameEvent, MiniGameType } from '../../types/chat';
import './MiniGameCard.css';

export interface MiniGameState {
  activeGame: MiniGameType | null;
  role: 'host' | 'guest' | null;
  accepted: boolean;
  round: number;
  // RPS
  myRps: string | null;
  theirRps: string | null;
  myScore: number;
  theirScore: number;
  // TTT
  board: Array<'X' | 'O' | null>;
  turn: 'X' | 'O';
  // WYR
  myWyr: string | null;
  theirWyr: string | null;
  // Pending incoming invite banner
  incomingInvite: MiniGameType | null;
}

export const INITIAL_MINI_GAME_STATE: MiniGameState = {
  activeGame: null,
  role: null,
  accepted: false,
  round: 0,
  myRps: null,
  theirRps: null,
  myScore: 0,
  theirScore: 0,
  board: Array(9).fill(null),
  turn: 'X',
  myWyr: null,
  theirWyr: null,
  incomingInvite: null,
};

const RPS_OPTIONS = [
  { key: 'rock', emoji: '✊', label: 'Rock' },
  { key: 'paper', emoji: '✋', label: 'Paper' },
  { key: 'scissors', emoji: '✌️', label: 'Scissors' },
];

const WYR_PROMPTS = [
  { a: 'Teleport anywhere', b: 'Speak every language' },
  { a: 'Free flights for life', b: 'Free food for life' },
  { a: 'Mountains forever', b: 'Beaches forever' },
  { a: 'Night owl lifestyle', b: 'Early bird lifestyle' },
  { a: 'Read minds for 1 day', b: 'Be invisible for 1 day' },
  { a: 'Chai on rainy days', b: 'Iced coffee on sunny days' },
  { a: 'Time travel to past', b: 'Time travel to future' },
  { a: 'Only movies forever', b: 'Only music forever' },
];

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function getTttWinner(board: Array<'X' | 'O' | null>): { winner: 'X' | 'O' | 'draw' | null; line: number[] } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(cell => cell !== null)) {
    return { winner: 'draw', line: [] };
  }
  return { winner: null, line: [] };
}

export function getRpsOutcome(mine: string, theirs: string): 'win' | 'lose' | 'draw' {
  if (mine === theirs) return 'draw';
  if (
    (mine === 'rock' && theirs === 'scissors') ||
    (mine === 'paper' && theirs === 'rock') ||
    (mine === 'scissors' && theirs === 'paper')
  ) {
    return 'win';
  }
  return 'lose';
}

const GAME_LABELS: Record<MiniGameType, string> = {
  rps: 'Rock · Paper · Scissors',
  ttt: 'Tic-Tac-Toe',
  wyr: 'Would You Rather',
};

interface MiniGameCardProps {
  state: MiniGameState;
  pickerOpen: boolean;
  onTogglePicker: () => void;
  onStartGame: (game: MiniGameType) => void;
  onAcceptInvite: (game: MiniGameType) => void;
  onSendEvent: (event: MiniGameEvent) => void;
  onLocalMove: (event: MiniGameEvent) => void;
  onClose: () => void;
}

export const MiniGameCard: React.FC<MiniGameCardProps> = ({
  state,
  pickerOpen,
  onStartGame,
  onAcceptInvite,
  onSendEvent,
  onLocalMove,
  onClose,
}) => {
  if (state.incomingInvite && !state.activeGame) {
    const game = state.incomingInvite;
    return (
      <div className="mg-card is-invite" role="region" aria-label="Game invite">
        <div className="mg-header">
          <span className="mg-title">
            <Gamepad2 size={15} />
            <span>Stranger invited you to {GAME_LABELS[game]}!</span>
          </span>
          <button type="button" className="mg-icon-btn" onClick={onClose} aria-label="Decline game">
            <X size={14} />
          </button>
        </div>
        <div className="mg-actions-row">
          <button type="button" className="mg-primary-btn" onClick={() => onAcceptInvite(game)}>
            <Check size={14} />
            <span>Play Now</span>
          </button>
          <button type="button" className="mg-ghost-btn" onClick={onClose}>
            Not now
          </button>
        </div>
      </div>
    );
  }

  if (pickerOpen && !state.activeGame) {
    return (
      <div className="mg-card is-picker" role="region" aria-label="Choose a live mini-game">
        <div className="mg-header">
          <span className="mg-title">
            <Gamepad2 size={15} />
            <span>Play Live Mini-Game</span>
          </span>
          <button type="button" className="mg-icon-btn" onClick={onClose} aria-label="Close game picker">
            <X size={14} />
          </button>
        </div>
        <div className="mg-picker-grid">
          <button type="button" className="mg-pick-btn" onClick={() => onStartGame('rps')}>
            <span className="mg-pick-emoji">✊</span>
            <span>RPS</span>
          </button>
          <button type="button" className="mg-pick-btn" onClick={() => onStartGame('ttt')}>
            <span className="mg-pick-emoji">❌</span>
            <span>Tic-Tac-Toe</span>
          </button>
          <button type="button" className="mg-pick-btn" onClick={() => onStartGame('wyr')}>
            <span className="mg-pick-emoji">🤔</span>
            <span>Would You</span>
          </button>
        </div>
      </div>
    );
  }

  if (!state.activeGame) return null;

  const game = state.activeGame;
  const resetRound = () => {
    const ev: MiniGameEvent = { game, action: 'reset', round: state.round + 1 };
    onLocalMove(ev);
    onSendEvent(ev);
  };

  const renderRps = () => {
    const revealed = Boolean(state.myRps && state.theirRps);
    const outcome = revealed ? getRpsOutcome(state.myRps!, state.theirRps!) : null;
    const myItem = RPS_OPTIONS.find(o => o.key === state.myRps);
    const theirItem = RPS_OPTIONS.find(o => o.key === state.theirRps);

    return (
      <div className="mg-body">
        <div className="mg-score-row tabular-nums">
          <span>You {state.myScore}</span>
          <span className="mg-vs">vs</span>
          <span>Stranger {state.theirScore}</span>
        </div>

        {revealed ? (
          <div className={`mg-result-panel is-${outcome}`}>
            <div className="mg-reveal-pair">
              <div className="mg-reveal-slot">
                <span className="mg-reveal-emoji">{myItem?.emoji}</span>
                <span className="mg-reveal-lbl">You</span>
              </div>
              <span className="mg-vs">vs</span>
              <div className="mg-reveal-slot">
                <span className="mg-reveal-emoji">{theirItem?.emoji}</span>
                <span className="mg-reveal-lbl">Stranger</span>
              </div>
            </div>
            <strong className="mg-result-text">
              {outcome === 'win' ? 'You win!' : outcome === 'lose' ? 'Stranger wins!' : "It's a tie!"}
            </strong>
            <button type="button" className="mg-primary-btn" onClick={resetRound}>
              <RotateCcw size={13} />
              <span>Next Round</span>
            </button>
          </div>
        ) : (
          <>
            <div className="mg-rps-row">
              {RPS_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  type="button"
                  className={`mg-rps-btn ${state.myRps === opt.key ? 'is-selected' : ''}`}
                  disabled={Boolean(state.myRps)}
                  onClick={() => {
                    const ev: MiniGameEvent = { game: 'rps', action: 'move', value: opt.key, round: state.round };
                    onLocalMove(ev);
                    onSendEvent(ev);
                  }}
                >
                  <span className="mg-rps-emoji">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
            <p className="mg-hint">
              {state.myRps
                ? state.theirRps ? 'Revealing...' : 'Locked in! Waiting for stranger...'
                : state.theirRps
                ? 'Stranger picked! Your turn!'
                : state.accepted ? 'Pick secretly — reveals together!' : 'Invite sent! Pick your first move:'}
            </p>
          </>
        )}
      </div>
    );
  };

  const renderTtt = () => {
    const mySymbol: 'X' | 'O' = state.role === 'host' ? 'X' : 'O';
    const { winner, line } = getTttWinner(state.board);
    const isMyTurn = !winner && state.turn === mySymbol;

    return (
      <div className="mg-body">
        <div className="mg-ttt-status">
          {winner === 'draw' ? (
            <strong>Draw game!</strong>
          ) : winner ? (
            <strong className={winner === mySymbol ? 'mg-win-txt' : 'mg-lose-txt'}>
              {winner === mySymbol ? 'You won!' : 'Stranger won!'}
            </strong>
          ) : (
            <span>
              You are <strong>{mySymbol}</strong> · {isMyTurn ? 'Your turn' : "Stranger's turn"}
            </span>
          )}
        </div>

        <div className="mg-ttt-grid">
          {state.board.map((cell, idx) => (
            <button
              key={idx}
              type="button"
              className={`mg-ttt-cell ${cell === 'X' ? 'is-x' : cell === 'O' ? 'is-o' : ''} ${line.includes(idx) ? 'is-win' : ''}`}
              disabled={!isMyTurn || cell !== null}
              onClick={() => {
                const ev: MiniGameEvent = { game: 'ttt', action: 'move', value: idx, round: state.round };
                onLocalMove(ev);
                onSendEvent(ev);
              }}
              aria-label={`Cell ${idx + 1} ${cell || 'empty'}`}
            >
              {cell || ''}
            </button>
          ))}
        </div>

        {winner && (
          <button type="button" className="mg-primary-btn" onClick={resetRound}>
            <RotateCcw size={13} />
            <span>Rematch</span>
          </button>
        )}
      </div>
    );
  };

  const renderWyr = () => {
    const prompt = WYR_PROMPTS[state.round % WYR_PROMPTS.length];
    const revealed = Boolean(state.myWyr && state.theirWyr);
    const matched = revealed && state.myWyr === state.theirWyr;

    return (
      <div className="mg-body">
        <div className="mg-wyr-grid">
          <button
            type="button"
            className={`mg-wyr-btn ${state.myWyr === 'a' ? 'is-selected' : ''} ${revealed && state.theirWyr === 'a' ? 'is-partner' : ''}`}
            disabled={Boolean(state.myWyr)}
            onClick={() => {
              const ev: MiniGameEvent = { game: 'wyr', action: 'move', value: 'a', round: state.round };
              onLocalMove(ev);
              onSendEvent(ev);
            }}
          >
            <span>{prompt.a}</span>
            {revealed && (state.myWyr === 'a' || state.theirWyr === 'a') && (
              <small className="mg-wyr-tag">
                {state.myWyr === 'a' && state.theirWyr === 'a'
                  ? 'Both!'
                  : state.myWyr === 'a' ? 'You' : 'Stranger'}
              </small>
            )}
          </button>
          <button
            type="button"
            className={`mg-wyr-btn ${state.myWyr === 'b' ? 'is-selected' : ''} ${revealed && state.theirWyr === 'b' ? 'is-partner' : ''}`}
            disabled={Boolean(state.myWyr)}
            onClick={() => {
              const ev: MiniGameEvent = { game: 'wyr', action: 'move', value: 'b', round: state.round };
              onLocalMove(ev);
              onSendEvent(ev);
            }}
          >
            <span>{prompt.b}</span>
            {revealed && (state.myWyr === 'b' || state.theirWyr === 'b') && (
              <small className="mg-wyr-tag">
                {state.myWyr === 'b' && state.theirWyr === 'b'
                  ? 'Both!'
                  : state.myWyr === 'b' ? 'You' : 'Stranger'}
              </small>
            )}
          </button>
        </div>

        {revealed ? (
          <div className="mg-actions-row">
            <strong className={matched ? 'mg-win-txt' : 'mg-hint'}>
              {matched ? 'Same pick!' : 'Opposites attract!'}
            </strong>
            <button type="button" className="mg-primary-btn" onClick={resetRound}>
              <RotateCcw size={13} />
              <span>Next Question</span>
            </button>
          </div>
        ) : (
          <p className="mg-hint">
            {state.myWyr
              ? 'Waiting for stranger to choose...'
              : state.theirWyr
              ? 'Stranger picked! Your turn!'
              : 'Pick one — reveals together!'}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="mg-card is-active" role="region" aria-label={GAME_LABELS[game]}>
      <div className="mg-header">
        <span className="mg-title">
          <Gamepad2 size={15} />
          <span>{GAME_LABELS[game]}</span>
        </span>
        <button type="button" className="mg-icon-btn" onClick={onClose} aria-label="Close mini-game">
          <X size={14} />
        </button>
      </div>
      {game === 'rps' && renderRps()}
      {game === 'ttt' && renderTtt()}
      {game === 'wyr' && renderWyr()}
    </div>
  );
};
