import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PrivacyPage } from '../components/Pages/PrivacyPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

export const Privacy: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/privacy'];
  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/privacy',
    keywords: meta.keywords,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Privacy Policy', url: `${SITE_URL}/privacy` },
    ],
  });
  return <PrivacyPage onBack={() => navigate(-1)} />;
};
