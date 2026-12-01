// Per-page SEO for in-app navigation (Google renders JavaScript too).
// Share previews for products/specialities/blogs are also rendered server-side by /api/seo.
import { useEffect } from 'react';

export const SITE = 'https://www.dilkhushshop.in';
export const DEFAULT_IMAGE = `${SITE}/og-image.png`;
export const DEFAULT_TITLE = 'Dilkhush — Homemade Saani & Kachariyu Online | Dhasa, Gujarat';
export const DEFAULT_DESC = 'Dilkhush Kirana Store, Dhasa (since 1999): order pure homemade saani, black & white kachariyu (કચરિયું), fresh masala, groundnut oil and more online. Free delivery across Gujarat.';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (content == null) { el?.remove(); return; }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', 'canonical'); document.head.appendChild(el); }
  el.setAttribute('href', href);
}

export function useSeo({ title, description, image, path, type = 'website', noindex = false, jsonLd } = {}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const t = title || DEFAULT_TITLE;
    const d = description || DEFAULT_DESC;
    const url = SITE + (path ?? window.location.pathname);
    const img = image || DEFAULT_IMAGE;

    document.title = t;
    setMeta('name', 'description', d);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');
    setCanonical(url);
    setMeta('property', 'og:title', t);
    setMeta('property', 'og:description', d);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', t);
    setMeta('name', 'twitter:description', d);
    setMeta('name', 'twitter:image', img);

    // page-specific structured data (replaces any from the previous page / server render)
    document.head.querySelectorAll('script[data-page-seo]').forEach(s => s.remove());
    if (ld) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.setAttribute('data-page-seo', '');
      s.textContent = ld;
      document.head.appendChild(s);
    }
  }, [title, description, image, path, type, noindex, ld]);
}

/** Drop-in component version: <Seo title="…" description="…" /> */
export function Seo(props) {
  useSeo(props);
  return null;
}

export const breadcrumb = items => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});
