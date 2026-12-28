import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gamepad2,
  Music,
  Plane,
  Languages,
  Film,
  Code2,
  Trophy,
  Dumbbell,
  Moon,
  GraduationCap,
  Video,
  MessageSquare,
  Globe,
} from 'lucide-react';
import { realtime } from '../services/realtime';

interface DiscoverPageProps {
  onStartWithInterest: (interest: string, mode: 'video' | 'text') => void;
}

const DISCOVER_TOPICS = [
  { tag: 'gaming', label: 'Gaming', desc: 'FPS, RPG, console & mobile squads', icon: Gamepad2, accent: '#7C3AED' },
  { tag: 'music', label: 'Music', desc: 'Playlists, artists, instruments & jam sessions', icon: Music, accent: '#DB2777' },
  { tag: 'travel', label: 'Travel', desc: 'Cities, stories & bucket-list swaps', icon: Plane, accent: '#0891B2' },
  { tag: 'languages', label: 'Language Exchange', desc: 'Practice English, Hindi, Arabic & more', icon: Languages, accent: '#059669' },
  { tag: 'movies', label: 'Movies & Anime', desc: 'Recommendations, theories & watch talks', icon: Film, accent: '#EA580C' },
  { tag: 'coding', label: 'Coding & Tech', desc: 'Developers, gadgets, startups & builds', icon: Code2, accent: '#2563EB' },
  { tag: 'cricket', label: 'Cricket & Sports', desc: 'Live match reactions & sports banter', icon: Trophy, accent: '#D97706' },
  { tag: 'fitness', label: 'Fitness', desc: 'Workouts, routines & motivation', icon: Dumbbell, accent: '#DC2626' },
  { tag: 'chill', label: 'Late Night Talks', desc: 'Relaxed conversations & new friends', icon: Moon, accent: '#4F46E5' },
  { tag: 'study', label: 'Study & Career', desc: 'Exams, college life & career tips', icon: GraduationCap, accent: '#0D9488' },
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

export const Discover: React.FC<DiscoverPageProps> = ({ onStartWithInterest }) => {
  const [interestCounts, setInterestCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    return realtime.subscribeLounge((snapshot) => {
      setInterestCounts(snapshot.interestCounts);
    });
  }, []);

  return (
    <div className="ow-hub-page">
      <div className="ow-hub-header">
        <div>
          <h1 className="ow-hub-title">Discover</h1>
          <p className="ow-hub-sub">
            Pick a topic or regional community to match with people who share your vibe.
          </p>
        </div>
      </div>

      <div className="ow-discover-grid">
        {DISCOVER_TOPICS.map((topic) => {
          const Icon = topic.icon;
          const liveCount = interestCounts[topic.tag] || 0;
          return (
            <article key={topic.tag} className="ow-topic-card">
              <div className="ow-topic-head">
                <span className="ow-topic-icon" style={{ backgroundColor: `${topic.accent}1A`, color: topic.accent }}>
                  <Icon size={22} />
                </span>
                {liveCount > 0 && (
                  <span className="ow-topic-live tabular-nums">{liveCount} active</span>
                )}
              </div>
              <h2>{topic.label}</h2>
              <p>{topic.desc}</p>
              <div className="ow-topic-actions">
                <button
                  type="button"
                  className="ow-card-btn primary"
                  onClick={() => onStartWithInterest(topic.tag, 'video')}
                >
                  <Video size={15} />
                  <span>Video</span>
                </button>
                <button
                  type="button"
                  className="ow-card-btn secondary"
                  onClick={() => onStartWithInterest(topic.tag, 'text')}
                >
                  <MessageSquare size={15} />
                  <span>Text</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="ow-regions-block">
        <div className="ow-regions-title">
          <Globe size={18} />
          <h2>Regional &amp; Language Hubs</h2>
        </div>
        <div className="ow-regions-grid">
          {REGIONAL_HUBS.map((hub) => (
            <Link key={hub.to} to={hub.to} className="ow-region-card">
              {hub.label}
            </Link>
          ))}
        </div>
      </section>

      <style>{`
        .ow-discover-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
          gap: 0.95rem;
          margin-bottom: 2.25rem;
        }
        .ow-topic-card {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 1.05rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          transition: border-color 0.16s ease, transform 0.16s ease;
        }
        .ow-topic-card:hover {
          border-color: var(--brand-blue);
          transform: translateY(-2px);
        }
        .ow-topic-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-bottom: 0.15rem;
        }
        .ow-topic-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .ow-topic-live {
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--status-green);
        }
        .ow-topic-card h2 {
          margin: 0;
          font-size: 1rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .ow-topic-card p {
          margin: 0 0 0.35rem;
          font-size: 0.83rem;
          color: var(--text-secondary);
          line-height: 1.45;
          flex: 1;
        }
        .ow-topic-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.45rem;
        }
        .ow-regions-block {
          padding-top: 1.25rem;
          border-top: 1px solid var(--border-color);
        }
        .ow-regions-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-primary);
          margin-bottom: 0.9rem;
        }
        .ow-regions-title h2 {
          margin: 0;
          font-size: 1.15rem;
          font-weight: 800;
        }
        .ow-regions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 0.55rem;
        }
        .ow-region-card {
          padding: 0.75rem 0.9rem;
          min-height: 44px;
          border-radius: 12px;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font-size: 0.86rem;
          font-weight: 600;
          text-decoration: none;
          display: flex;
          align-items: center;
        }
        .ow-region-card:hover {
          border-color: var(--brand-blue);
          color: var(--brand-blue);
        }
      `}</style>
    </div>
  );
};
