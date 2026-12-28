import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BlogPage } from '../components/Pages/BlogPage';
import { usePageMeta } from '../hooks/usePageMeta';
import { BLOG_SEO, SITE_URL, STATIC_PAGE_SEO, normalizePathname } from '../data/seoPages';

interface BlogProps {
  article?: string;
}

const ARTICLE_KEY_TO_PATH: Record<string, string> = {
  article1: '/blog/omeagle-free-random-video-chat',
  article2: '/blog/best-omegle-alternatives',
  article3: '/blog/safe-video-chat-guide',
  article4: '/blog/ometv-alternative',
  article5: '/blog/no-signup-video-chat',
  article6: '/blog/text-chat-with-strangers',
};

export const Blog: React.FC<BlogProps> = ({ article }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const resolvedPath = article
    ? (ARTICLE_KEY_TO_PATH[article] || `/blog/${article}`)
    : normalizePathname(location.pathname);

  const articleMeta = BLOG_SEO[resolvedPath];
  const isArticle = Boolean(articleMeta);
  const meta = isArticle ? articleMeta : STATIC_PAGE_SEO['/blog'];
  const canonicalPath = isArticle ? resolvedPath : '/blog';

  usePageMeta(meta.title, meta.description, {
    canonicalPath,
    keywords: meta.keywords,
    ogType: isArticle ? 'article' : 'website',
    breadcrumbs: isArticle
      ? [
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Blog & Guides', url: `${SITE_URL}/blog` },
          { name: meta.title.split('—')[0].split('–')[0].trim(), url: `${SITE_URL}${canonicalPath}` },
        ]
      : [
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Blog & Guides', url: `${SITE_URL}/blog` },
        ],
  });

  return (
    <BlogPage
      initialArticle={article}
      onBack={() => navigate(-1)}
    />
  );
};
