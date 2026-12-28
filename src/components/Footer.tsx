import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onOpenPage?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-columns">
          <div className="footer-col footer-brand-col">
            <Link to="/" className="footer-brand-link">
              <BrandMark size={26} />
              <span>
                <span className="footer-logo-blue">Om</span>
                <span className="footer-logo-orange">eagle</span>
              </span>
            </Link>
            <p className="footer-brand-desc">
              Free, encrypted 1-on-1 video and text chat straight from your browser. No sign-up required.
            </p>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <Link to="/">Live Match</Link>
            <Link to="/lounge">Lounge</Link>
            <Link to="/discover">Discover Interests</Link>
            <Link to="/friends">Friends</Link>
            <Link to="/history">Match History</Link>
          </div>

          <div className="footer-col">
            <h4>Safety &amp; Legal</h4>
            <Link to="/safety">Safety Center</Link>
            <Link to="/community-guidelines">Community Guidelines</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/blog">Blog &amp; Guides</Link>
          </div>

          <div className="footer-col">
            <h4>Omeagle</h4>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact Support</Link>
            <Link to="/chat/india">India Random Video Chat</Link>
            <Link to="/omegle-alternative-no-login">Omegle Alternative</Link>
          </div>
        </div>

        <details className="footer-directory">
          <summary className="footer-directory-toggle">
            <span>Browse all chat rooms, alternatives &amp; languages</span>
            <ChevronDown size={15} className="footer-dir-chevron" />
          </summary>
          <div className="footer-directory-grid">
            <div>
              <h5>Omegle Alternatives</h5>
              <Link to="/omegle-alternative-no-login">Omegle Alternative No Login</Link>
              <Link to="/ometv-alternative">Free OmeTV Alternative</Link>
              <Link to="/emerald-chat-alternative">Emerald Chat Alternative</Link>
              <Link to="/joingy-alternative">Joingy Alternative</Link>
              <Link to="/chatroulette-alternative">Chatroulette Alternative</Link>
              <Link to="/monkey-app-alternative">Monkey App Web Alternative</Link>
              <Link to="/chamet-alternative">Chamet Alternative</Link>
              <Link to="/dirtyroulette-alternative">Dirtyroulette Alternative</Link>
            </div>
            <div>
              <h5>Popular Chat Features</h5>
              <Link to="/random-video-chat-no-signup">Random Video Chat No Signup</Link>
              <Link to="/talk-to-strangers-free">Talk to Strangers Free</Link>
              <Link to="/anonymous-video-chat-no-signup">Anonymous Video Chat No Sign Up</Link>
              <Link to="/gender-filter-video-chat">Gender Filter Video Chat</Link>
              <Link to="/mobile-video-chat">Mobile Stranger Video Chat</Link>
              <Link to="/ai-video-chat">AI Video Chat Platform</Link>
              <Link to="/adult-video-chat">Adult Video Chat (18+)</Link>
              <Link to="/18-plus-video-chat-no-signup">18+ Video Chat No Signup</Link>
            </div>
            <div>
              <h5>Regional Chat Rooms</h5>
              <Link to="/chat/india">India Random Video Chat</Link>
              <Link to="/random-video-chat-delhi">Delhi NCR Cam Chat</Link>
              <Link to="/random-video-chat-mumbai">Mumbai Video Call</Link>
              <Link to="/random-video-chat-bangalore">Bangalore Strangers</Link>
              <Link to="/random-video-chat-dhaka">Dhaka Live Chat</Link>
              <Link to="/random-video-chat-karachi">Karachi Video Chat</Link>
              <Link to="/random-video-chat-kathmandu">Kathmandu Chat</Link>
              <Link to="/random-video-chat-colombo">Colombo Cam Chat</Link>
            </div>
            <div>
              <h5>Multilingual Hubs</h5>
              <Link to="/hi">हिन्दी (Hindi)</Link>
              <Link to="/bn">বাংলা (Bengali)</Link>
              <Link to="/ta">தமிழ் (Tamil)</Link>
              <Link to="/te">తెలుగు (Telugu)</Link>
              <Link to="/mr">मराठी (Marathi)</Link>
              <Link to="/gu">ગુજરાતી (Gujarati)</Link>
              <Link to="/kn">ಕನ್ನಡ (Kannada)</Link>
              <Link to="/ml">മലയാളം (Malayalam)</Link>
              <Link to="/pa">ਪੰਜਾਬੀ (Punjabi)</Link>
              <Link to="/ur">اردو (Urdu)</Link>
              <Link to="/ne">नेपाली (Nepali)</Link>
              <Link to="/si">සිංහල (Sinhala)</Link>
              <Link to="/ar">العربية (Arabic)</Link>
            </div>
          </div>
        </details>

        <div className="footer-bottom">
          <div className="footer-disclaimer">
            18+ only · By using Omeagle, you agree to our{' '}
            <Link to="/terms">Terms</Link>, <Link to="/privacy">Privacy Policy</Link>, and{' '}
            <Link to="/community-guidelines">Community Guidelines</Link>.
          </div>
          <div className="footer-developer">
            © {new Date().getFullYear()} Omeagle
          </div>
        </div>
      </div>

      <style>{`
        .site-footer {
          border-top: 1px solid var(--border-color);
          background-color: var(--bg-surface);
          padding: 2.25rem max(1.5rem, var(--safe-right)) calc(1.5rem + var(--safe-bottom)) max(1.5rem, var(--safe-left));
          margin-top: auto;
          font-size: 0.85rem;
          color: var(--text-secondary);
          width: 100%;
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }
        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .footer-columns {
          display: grid;
          grid-template-columns: minmax(220px, 1.4fr) repeat(3, minmax(0, 1fr));
          gap: 2rem;
          margin-bottom: 1.5rem;
        }
        .footer-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
          font-family: var(--font-heading);
          font-size: 1.15rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--text-primary);
          margin-bottom: 0.6rem;
        }
        .footer-logo-blue {
          color: var(--brand-blue-hover);
        }
        [data-theme='dark'] .footer-logo-blue {
          color: #60A5FA;
        }
        .footer-logo-orange {
          color: var(--brand-orange-hover);
        }
        [data-theme='dark'] .footer-logo-orange {
          color: #FB923C;
        }
        .footer-brand-desc {
          font-size: 0.84rem;
          line-height: 1.55;
          color: var(--text-muted);
          max-width: 30ch;
          margin: 0;
        }
        .footer-col h4 {
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.7rem;
        }
        .footer-col a:not(.footer-brand-link) {
          display: block;
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.82rem;
          margin-bottom: 0.45rem;
          line-height: 1.45;
          transition: color 0.15s ease;
        }
        .footer-col a:not(.footer-brand-link):hover {
          color: var(--brand-orange);
          text-decoration: underline;
        }
        .footer-directory {
          border-top: 1px solid var(--border-color);
          padding-top: 1rem;
          margin-bottom: 1.25rem;
        }
        .footer-directory-toggle {
          list-style: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-muted);
          min-height: 36px;
        }
        .footer-directory-toggle::-webkit-details-marker {
          display: none;
        }
        .footer-directory-toggle:hover {
          color: var(--brand-blue);
        }
        .footer-dir-chevron {
          transition: transform 0.18s ease;
        }
        .footer-directory[open] .footer-dir-chevron {
          transform: rotate(180deg);
        }
        .footer-directory-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.5rem;
          padding-top: 0.9rem;
        }
        .footer-directory-grid h5 {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.55rem;
        }
        .footer-directory-grid a {
          display: block;
          margin: 0 0 0.35rem 0;
          font-size: 0.8rem;
          line-height: 1.4;
          color: var(--text-muted);
          text-decoration: none;
        }
        .footer-directory-grid a:hover {
          color: var(--brand-orange);
          text-decoration: underline;
        }
        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border-color);
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .footer-disclaimer a {
          color: var(--brand-blue);
          text-decoration: none;
          font-weight: 600;
        }
        @media (max-width: 900px) {
          .footer-columns {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.5rem;
          }
          .footer-directory-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 520px) {
          .site-footer {
            padding: 1.75rem max(1rem, var(--safe-right)) calc(1.25rem + var(--safe-bottom)) max(1rem, var(--safe-left));
          }
          .footer-columns {
            grid-template-columns: 1fr 1fr;
            gap: 1.25rem;
          }
          .footer-brand-col {
            grid-column: 1 / -1;
          }
          .footer-directory-grid {
            grid-template-columns: 1fr;
          }
          .footer-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </footer>
  );
};
