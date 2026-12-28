import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TermsPage } from '../components/Pages/TermsPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

export const Terms: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/terms'];
  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/terms',
    keywords: meta.keywords,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Terms of Service', url: `${SITE_URL}/terms` },
    ],
  });
  return <TermsPage onBack={() => navigate(-1)} />;
};
