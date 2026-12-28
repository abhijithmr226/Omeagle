import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AboutPage } from '../components/Pages/AboutPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

export const About: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/about'];
  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/about',
    keywords: meta.keywords,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'About Us', url: `${SITE_URL}/about` },
    ],
  });
  return <AboutPage onBack={() => navigate(-1)} />;
};
