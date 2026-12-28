import { useEffect } from 'react';
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, MULTILINGUAL_LINKS } from '../data/seoPages';

export interface PageMetaOptions {
  canonicalPath?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl';
  faqs?: Array<{ q: string; a: string }>;
  keywords?: string[];
  breadcrumbs?: Array<{ name: string; url: string }>;
  ogType?: 'website' | 'article';
  includeHreflang?: boolean;
}

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/**
 * Sets document.title, description, keywords, OpenGraph, Twitter cards, canonical,
 * html lang/dir, hreflang alternates (on multilingual/home pages), and clean JSON-LD schema.
 */
export function usePageMeta(title: string, description: string, options?: PageMetaOptions) {
  const canonicalPath = options?.canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const lang = options?.lang || 'en';
  const dir = options?.dir || (lang === 'ur' || lang === 'ar' ? 'rtl' : 'ltr');
  const ogType = options?.ogType || 'website';
  const keywordsKey = options?.keywords?.join(',') || '';
  const faqsKey = options?.faqs ? JSON.stringify(options.faqs) : '';
  const breadcrumbsKey = options?.breadcrumbs ? JSON.stringify(options.breadcrumbs) : '';
  const includeHreflang = Boolean(options?.includeHreflang);

  useEffect(() => {
    const cleanPath = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
    const fullCanonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;

    // 1. Document title, lang & dir
    document.title = title;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;

    // 2. Standard meta tags
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');
    if (keywordsKey) {
      setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywordsKey);
    }

    // 3. OpenGraph tags
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_NAME);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullCanonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', DEFAULT_OG_IMAGE);

    // 4. Twitter / X cards
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', fullCanonicalUrl);

    // 5. Canonical link
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullCanonicalUrl;

    // 6. Clean hreflang alternates only on root & language hubs (avoids broken alternate URLs)
    const createdHreflangs: HTMLLinkElement[] = [];
    if (includeHreflang) {
      const addAlt = (hreflang: string, href: string) => {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = hreflang;
        link.href = href;
        document.head.appendChild(link);
        createdHreflangs.push(link);
      };
      addAlt('x-default', `${SITE_URL}/`);
      addAlt('en', `${SITE_URL}/`);
      for (const l of MULTILINGUAL_LINKS) {
        addAlt(l.code, `${SITE_URL}${l.path}`);
      }
    }

    // 7. Honest, valid JSON-LD structured data graph (zero fabricated ratings)
    const graph: Array<Record<string, unknown>> = [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: DEFAULT_OG_IMAGE,
          caption: 'Omeagle logo mark',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: lang,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'WebApplication',
        '@id': `${fullCanonicalUrl}#app`,
        name: title,
        url: fullCanonicalUrl,
        inLanguage: lang,
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'All',
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ];

    if (faqsKey) {
      const parsedFaqs = JSON.parse(faqsKey) as Array<{ q: string; a: string }>;
      if (parsedFaqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${fullCanonicalUrl}#faq`,
          mainEntity: parsedFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        });
      }
    }

    if (breadcrumbsKey) {
      const parsedCrumbs = JSON.parse(breadcrumbsKey) as Array<{ name: string; url: string }>;
      if (parsedCrumbs.length > 0) {
        graph.push({
          '@type': 'BreadcrumbList',
          '@id': `${fullCanonicalUrl}#breadcrumbs`,
          itemListElement: parsedCrumbs.map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: b.name,
            item: b.url,
          })),
        });
      }
    }

    const oldScript = document.getElementById('dynamic-page-schema');
    if (oldScript) oldScript.remove();

    const scriptTag = document.createElement('script');
    scriptTag.type = 'application/ld+json';
    scriptTag.id = 'dynamic-page-schema';
    scriptTag.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(scriptTag);

    return () => {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      createdHreflangs.forEach((el) => el.remove());
      scriptTag.remove();
    };
  }, [title, description, canonicalPath, lang, dir, ogType, keywordsKey, faqsKey, breadcrumbsKey, includeHreflang]);
}
