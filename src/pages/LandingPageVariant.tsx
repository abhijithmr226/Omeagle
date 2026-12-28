import React, { useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  Video,
  MessageSquare,
  Shield,
  Zap,
  Globe,
  Lock,
  Sparkles,
  SlidersHorizontal,
  Smartphone,
  MapPin,
  Users,
  Eye,
  Check,
  ChevronDown,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  SITE_URL,
  NATIVE_UI_LABELS,
  MULTILINGUAL_LINKS,
  SEO_PAGES,
  resolveSeoPageBySlug,
  type SeoFeature,
} from '../data/seoPages';

interface LandingPageVariantProps {
  onStartChat: (mode: 'video' | 'text') => void;
  onlineCount: number;
  fixedSlug?: string;
  fixedLang?: string;
}

const FEATURE_ICONS: Record<SeoFeature['iconKey'], LucideIcon> = {
  video: Video,
  lock: Lock,
  shield: Shield,
  globe: Globe,
  zap: Zap,
  message: MessageSquare,
  sliders: SlidersHorizontal,
  smartphone: Smartphone,
  sparkles: Sparkles,
  map: MapPin,
  users: Users,
  eye: Eye,
};

const REGIONAL_HUB_PATHS = [
  { path: '/chat/india', label: 'India Hub' },
  { path: '/random-video-chat-delhi', label: 'Delhi NCR' },
  { path: '/random-video-chat-mumbai', label: 'Mumbai' },
  { path: '/random-video-chat-bangalore', label: 'Bangalore' },
  { path: '/random-video-chat-dhaka', label: 'Dhaka' },
  { path: '/random-video-chat-karachi', label: 'Karachi' },
  { path: '/random-video-chat-kathmandu', label: 'Kathmandu' },
  { path: '/random-video-chat-colombo', label: 'Colombo' },
];

export const LandingPageVariant: React.FC<LandingPageVariantProps> = ({
  onStartChat,
  onlineCount,
  fixedSlug,
  fixedLang,
}) => {
  const params = useParams<{ lang?: string; slug?: string }>();
  const location = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const effectiveLang = fixedLang || params.lang;
  const effectiveSlug = fixedSlug || params.slug || location.pathname.replace(/^\/+|\/+$/g, '');

  const page = resolveSeoPageBySlug(effectiveSlug, effectiveLang);
  const labels = NATIVE_UI_LABELS[page.lang] || NATIVE_UI_LABELS.en;
  const isRtl = page.dir === 'rtl';

  const canonicalPath = fixedSlug
    ? (fixedSlug.startsWith('/') ? fixedSlug : `/${fixedSlug}`)
    : fixedLang
    ? `/${fixedLang}`
    : location.pathname;

  const breadcrumbs = [
    { name: labels.home, url: `${SITE_URL}/` },
    { name: page.h1, url: `${SITE_URL}${canonicalPath}` },
  ];

  usePageMeta(page.title, page.metaDesc, {
    canonicalPath,
    lang: page.lang,
    dir: page.dir,
    keywords: page.keywords,
    faqs: page.faqs,
    breadcrumbs,
    includeHreflang: page.category === 'language',
  });

  const relatedPages = page.relatedPaths
    .map((p) => {
      const key = p.replace(/^\/+/, '');
      return SEO_PAGES[key];
    })
    .filter(Boolean);

  return (
    <article className={`seo-lp ${isRtl ? 'is-rtl' : ''}`} dir={page.dir} lang={page.lang}>
      {/* Breadcrumb Trail */}
      <nav className="seo-lp-crumbs" aria-label="Breadcrumb">
        <Link to="/">{labels.home}</Link>
        <span aria-hidden="true">/</span>
        <span className="seo-lp-crumb-cur">{page.targetKeyword}</span>
      </nav>

      {/* Hero Section */}
      <header className="seo-lp-hero">
        <p className="seo-lp-kicker tabular-nums">
          {onlineCount.toLocaleString()} {labels.onlineUsers} · {page.kicker}
        </p>
        <h1 className="seo-lp-h1">{page.h1}</h1>
        <p className="seo-lp-sub">{page.heroSub}</p>

        <div className="seo-lp-ctas">
          <button type="button" className="seo-lp-btn-primary" onClick={() => onStartChat('video')}>
            <Video size={18} />
            <span>{labels.startVideo}</span>
          </button>
          <button type="button" className="seo-lp-btn-secondary" onClick={() => onStartChat('text')}>
            <MessageSquare size={18} />
            <span>{labels.startText}</span>
          </button>
        </div>
      </header>

      {/* Direct Quick Answer / Overview (Featured Snippet & AI Answer Ready) */}
      <section className="seo-lp-summary" aria-label={labels.overviewTitle}>
        <h2>{labels.overviewTitle}</h2>
        <p>{page.summaryText}</p>
        {page.cityInfo && (
          <p className="seo-lp-city-meta">
            <strong>{page.cityInfo.name}</strong> · {page.cityInfo.region}, {page.cityInfo.country}
            {' · '}Languages: {page.cityInfo.localLanguages.join(', ')}
            {' · '}Popular topics: {page.cityInfo.popularTopics.map(t => `#${t}`).join(' ')}
          </p>
        )}
      </section>

      {/* 3-Step How It Works */}
      <section className="seo-lp-section">
        <h2 className="seo-lp-h2">{labels.howItWorksTitle}</h2>
        <div className="seo-lp-steps">
          {page.steps.map((step, idx) => (
            <div key={step.title} className="seo-lp-step">
              <span className="seo-lp-step-num tabular-nums">0{idx + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="seo-lp-section">
        <h2 className="seo-lp-h2">{labels.whyChoose(page.targetKeyword)}</h2>
        <div className="seo-lp-features">
          {page.features.map((feat) => {
            const Icon = FEATURE_ICONS[feat.iconKey] || Sparkles;
            return (
              <div key={feat.title} className="seo-lp-feature-card">
                <Icon size={20} className="seo-lp-feature-icon" />
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Comparison Table (Competitor Alternatives Only) */}
      {page.comparison && (
        <section className="seo-lp-section">
          <h2 className="seo-lp-h2">{labels.comparisonTitle(page.comparison.competitorName)}</h2>
          <div className="seo-lp-table-wrap">
            <table className="seo-lp-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Omeagle</th>
                  <th>{page.comparison.competitorName}</th>
                </tr>
              </thead>
              <tbody>
                {page.comparison.rows.map((row) => (
                  <tr key={row.feature}>
                    <td className="seo-lp-col-feat">{row.feature}</td>
                    <td className="seo-lp-col-win">
                      <span className="seo-lp-win-inner">
                        <Check size={15} />
                        <span>{row.omeagle}</span>
                      </span>
                    </td>
                    <td>{row.competitor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* FAQs */}
      <section className="seo-lp-section">
        <h2 className="seo-lp-h2">{labels.faqsTitle}</h2>
        <div className="seo-lp-faqs">
          {page.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="seo-lp-faq-item">
                <button
                  type="button"
                  className="seo-lp-faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={`seo-lp-chevron ${isOpen ? 'open' : ''}`} />
                </button>
                {isOpen && <p className="seo-lp-faq-a">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Internal Linking Silos (Related Pages, Regional Rooms, Languages) */}
      {relatedPages.length > 0 && (
        <section className="seo-lp-section">
          <h2 className="seo-lp-h2">{labels.relatedTitle}</h2>
          <div className="seo-lp-links-grid">
            {relatedPages.map((rel) => (
              <Link key={rel.path} to={rel.path} className="seo-lp-link-card">
                <span>{rel.targetKeyword}</span>
                <ArrowRight size={15} className="seo-lp-link-arrow" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="seo-lp-section seo-lp-silos">
        <div>
          <h3 className="seo-lp-h3">{labels.activeHubsTitle}</h3>
          <div className="seo-lp-inline-links">
            {REGIONAL_HUB_PATHS.map((r) => (
              <Link key={r.path} to={r.path} className={canonicalPath === r.path ? 'is-active' : ''}>
                {r.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="seo-lp-h3">{labels.langHubsTitle}</h3>
          <div className="seo-lp-inline-links">
            {MULTILINGUAL_LINKS.map((l) => (
              <Link key={l.path} to={l.path} className={page.lang === l.code ? 'is-active' : ''}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="seo-lp-cta-banner">
        <h2>{labels.readyTitle}</h2>
        <p>{labels.readySub}</p>
        <div className="seo-lp-ctas is-center">
          <button type="button" className="seo-lp-btn-primary" onClick={() => onStartChat('video')}>
            <Video size={18} />
            <span>{labels.startVideo}</span>
          </button>
          <button type="button" className="seo-lp-btn-secondary" onClick={() => onStartChat('text')}>
            <MessageSquare size={18} />
            <span>{labels.startText}</span>
          </button>
        </div>
      </section>

      <style>{`
        .seo-lp {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
          padding: 1.5rem 1.5rem 3.5rem;
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
          color: var(--text-primary);
        }
        .seo-lp-crumbs {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.45rem;
          font-size: 0.84rem;
          color: var(--text-muted);
        }
        .seo-lp-crumbs a {
          color: var(--brand-blue);
          text-decoration: none;
          font-weight: 600;
        }
        .seo-lp-crumbs a:hover {
          text-decoration: underline;
        }
        .seo-lp-crumb-cur {
          color: var(--text-secondary);
          font-weight: 600;
        }
        .seo-lp-hero {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid var(--border-color);
        }
        .seo-lp-kicker {
          margin: 0;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
        }
        .seo-lp-h1 {
          margin: 0;
          font-family: var(--font-heading);
          font-size: clamp(1.9rem, 4vw, 3rem);
          font-weight: 800;
          line-height: 1.12;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          text-wrap: balance;
        }
        .seo-lp-sub {
          margin: 0;
          max-width: 64ch;
          font-size: 1.05rem;
          line-height: 1.65;
          color: var(--text-secondary);
        }
        .seo-lp-ctas {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          padding-top: 0.35rem;
        }
        .seo-lp-ctas.is-center {
          justify-content: center;
        }
        .seo-lp-btn-primary,
        .seo-lp-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          min-height: 48px;
          padding: 0 1.4rem;
          border-radius: var(--radius-md);
          font-size: 0.96rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .seo-lp-btn-primary {
          background: var(--brand-blue);
          color: #FFFFFF;
        }
        .seo-lp-btn-primary:hover {
          background: var(--brand-blue-hover);
        }
        .seo-lp-btn-secondary {
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-color-input);
        }
        .seo-lp-btn-secondary:hover {
          border-color: var(--brand-orange);
          color: var(--brand-orange);
          background: var(--brand-orange-light);
        }
        .seo-lp-summary {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 1.35rem 1.5rem;
        }
        .seo-lp-summary h2 {
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 0.45rem;
        }
        .seo-lp-summary p {
          margin: 0;
          font-size: 0.95rem;
          line-height: 1.65;
          color: var(--text-secondary);
        }
        .seo-lp-city-meta {
          margin-top: 0.7rem !important;
          font-size: 0.84rem !important;
          color: var(--text-muted) !important;
        }
        .seo-lp-section {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .seo-lp-h2 {
          margin: 0;
          font-size: clamp(1.25rem, 2.2vw, 1.55rem);
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--text-primary);
        }
        .seo-lp-h3 {
          margin: 0 0 0.65rem;
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .seo-lp-steps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        .seo-lp-step {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
        }
        .seo-lp-step-num {
          display: inline-block;
          font-size: 0.82rem;
          font-weight: 800;
          color: var(--brand-blue);
          margin-bottom: 0.45rem;
        }
        .seo-lp-step h3 {
          margin: 0 0 0.35rem;
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .seo-lp-step p {
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.55;
          color: var(--text-secondary);
        }
        .seo-lp-features {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }
        .seo-lp-feature-card {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .seo-lp-feature-icon {
          color: var(--brand-blue);
          margin-bottom: 0.15rem;
        }
        .seo-lp-feature-card h3 {
          margin: 0;
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .seo-lp-feature-card p {
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.58;
          color: var(--text-secondary);
        }
        .seo-lp-table-wrap {
          overflow-x: auto;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          background: var(--bg-surface);
        }
        .seo-lp-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9rem;
          text-align: start;
        }
        .seo-lp-table th,
        .seo-lp-table td {
          padding: 0.95rem 1.15rem;
          border-bottom: 1px solid var(--border-color);
          vertical-align: top;
        }
        .seo-lp-table tr:last-child td {
          border-bottom: none;
        }
        .seo-lp-table th {
          background: var(--bg-surface-secondary);
          font-weight: 700;
          color: var(--text-primary);
        }
        .seo-lp-col-feat {
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
        }
        .seo-lp-col-win {
          color: var(--status-green);
          font-weight: 600;
        }
        .seo-lp-win-inner {
          display: inline-flex;
          align-items: flex-start;
          gap: 0.4rem;
        }
        .seo-lp-win-inner svg {
          flex-shrink: 0;
          margin-top: 2px;
        }
        .seo-lp-faqs {
          border-top: 1px solid var(--border-color);
        }
        .seo-lp-faq-item {
          border-bottom: 1px solid var(--border-color);
        }
        .seo-lp-faq-q {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 0;
          min-height: 52px;
          text-align: start;
          font-size: 0.98rem;
          font-weight: 600;
          color: var(--text-primary);
        }
        .seo-lp-chevron {
          flex-shrink: 0;
          color: var(--text-muted);
          transition: transform 0.18s ease;
        }
        .seo-lp-chevron.open {
          transform: rotate(180deg);
        }
        .seo-lp-faq-a {
          margin: 0;
          padding: 0 0 1rem;
          font-size: 0.93rem;
          line-height: 1.65;
          color: var(--text-secondary);
          max-width: 72ch;
        }
        .seo-lp-links-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 0.65rem;
        }
        .seo-lp-link-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          padding: 0.85rem 1rem;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 600;
          transition: border-color 0.15s ease, color 0.15s ease;
        }
        .seo-lp-link-card:hover {
          border-color: var(--brand-blue);
          color: var(--brand-blue);
        }
        .seo-lp-link-arrow {
          color: var(--text-muted);
          flex-shrink: 0;
        }
        .seo-lp.is-rtl .seo-lp-link-arrow {
          transform: rotate(180deg);
        }
        .seo-lp-silos {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.75rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-color);
        }
        .seo-lp-inline-links {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem 0.9rem;
        }
        .seo-lp-inline-links a {
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.86rem;
          font-weight: 500;
          line-height: 1.7;
        }
        .seo-lp-inline-links a:hover,
        .seo-lp-inline-links a.is-active {
          color: var(--brand-blue);
          font-weight: 700;
          text-decoration: underline;
        }
        .seo-lp-cta-banner {
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 2.25rem 1.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .seo-lp-cta-banner h2 {
          margin: 0;
          font-size: clamp(1.35rem, 2.5vw, 1.75rem);
          font-weight: 800;
          color: var(--text-primary);
        }
        .seo-lp-cta-banner p {
          margin: 0 auto 0.5rem;
          max-width: 52ch;
          font-size: 0.96rem;
          color: var(--text-secondary);
        }
        @media (max-width: 780px) {
          .seo-lp {
            padding: 1.15rem 1rem 2.5rem;
            gap: 2rem;
          }
          .seo-lp-steps,
          .seo-lp-features,
          .seo-lp-silos {
            grid-template-columns: 1fr;
          }
          .seo-lp-col-feat {
            white-space: normal;
          }
        }
        @media (max-width: 520px) {
          .seo-lp-ctas {
            flex-direction: column;
          }
          .seo-lp-btn-primary,
          .seo-lp-btn-secondary {
            width: 100%;
          }
        }
      `}</style>
    </article>
  );
};
