import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, CheckCircle2, Ban, Flag } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

const GUIDELINES_FAQS = [
  {
    q: 'What is the minimum age to use Omeagle?',
    a: 'Omeagle is strictly for adults aged 18 and older. Anyone under 18 is not permitted on the platform.',
  },
  {
    q: 'What should I do if someone breaks the Community Guidelines?',
    a: 'Use the Report button immediately to disconnect and flag the violation, or tap Next to leave the conversation right away.',
  },
  {
    q: 'Can I keep video blurred until I feel comfortable?',
    a: 'Yes. Toggle MatchBlur on in the lobby or inside a video call to keep incoming video blurred until you tap to reveal.',
  },
];

export const CommunityGuidelines: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/community-guidelines'];

  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/community-guidelines',
    keywords: meta.keywords,
    faqs: GUIDELINES_FAQS,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Safety Center', url: `${SITE_URL}/safety` },
      { name: 'Community Guidelines', url: `${SITE_URL}/community-guidelines` },
    ],
  });

  return (
    <article className="page-container">
      <button type="button" className="page-back" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back
      </button>

      <h1>Community Guidelines</h1>
      <p>
        These rules apply to every video chat, text chat, Lounge profile, and direct invite on Omeagle.
        Our goal is simple: keep 1-on-1 conversations respectful, safe, and free for adults 18+.
      </p>

      <h2><CheckCircle2 size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Expected Conduct</h2>
      <ul>
        <li><strong>Treat others with respect</strong> — Be polite and remember there is a real person on the other side of the screen.</li>
        <li><strong>18+ adults only</strong> — Only use Omeagle if you are at least 18 years old.</li>
        <li><strong>Respect boundaries</strong> — If someone wants to end a chat, accept it gracefully and move on.</li>
        <li><strong>Use MatchBlur when helpful</strong> — Keep video blurred until you are comfortable revealing the stream.</li>
      </ul>

      <h2><Ban size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Strictly Prohibited</h2>
      <ul>
        <li>Sexually explicit content, nudity, or unsolicited suggestive behavior.</li>
        <li>Any participation by minors or content involving minors.</li>
        <li>Harassment, hate speech, threats, blackmail, or targeted abuse.</li>
        <li>Sharing someone else’s personal information, phone number, address, or private images.</li>
        <li>Automated bots, fake camera loops, spam links, scams, or commercial solicitation.</li>
        <li>Recording or redistributing another user’s video without their explicit consent.</li>
      </ul>

      <h2><Flag size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Reporting &amp; Enforcement</h2>
      <p>
        During any active video or text conversation, click the <strong>Report</strong> button to immediately disconnect and submit a report category (explicit content, harassment, spam, underage, or other).
      </p>
      <p>
        Want more practical advice for anonymous chatting? Visit the{' '}
        <Link to="/safety">Safety Center</Link>, read our{' '}
        <Link to="/privacy">Privacy Policy</Link>, or review the{' '}
        <Link to="/terms">Terms of Service</Link>.
      </p>

      <h2><Shield size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Questions</h2>
      <ul>
        {GUIDELINES_FAQS.map((f) => (
          <li key={f.q}>
            <strong>{f.q}</strong> — {f.a}
          </li>
        ))}
      </ul>
    </article>
  );
};
