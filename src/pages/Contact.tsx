import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ContactPage } from '../components/Pages/ContactPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { SITE_URL, STATIC_PAGE_SEO } from '../data/seoPages';

export const Contact: React.FC = () => {
  const navigate = useNavigate();
  const meta = STATIC_PAGE_SEO['/contact'];
  usePageMeta(meta.title, meta.description, {
    canonicalPath: '/contact',
    keywords: meta.keywords,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Contact Support', url: `${SITE_URL}/contact` },
    ],
  });
  return <ContactPage onBack={() => navigate(-1)} />;
};
