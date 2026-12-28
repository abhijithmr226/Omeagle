import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SafetyPage } from '../components/Pages/SafetyPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

export const Safety: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/safety'];
  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/safety',
    keywords: meta.keywords,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Safety Center', url: `${SITE_URL}/safety` },
    ],
  });
  return <SafetyPage onBack={() => navigate(-1)} />;
};
