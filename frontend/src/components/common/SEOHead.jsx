import { useEffect } from 'react';

export function SEOHead({ title, description, canonical, ogImage, schema, noindex = false }) {
  useEffect(() => {
    if (title) document.title = title;

    const setMeta = (selector, attr, key, value) => {
      if (!value) return;
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }
    if (title) setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    if (ogImage) setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);

    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noindex ? 'noindex, nofollow' : 'index, follow'
    );

    if (canonical || typeof window !== 'undefined') {
      const href = canonical || `${window.location.origin}${window.location.pathname}`;
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    }

    const scriptId = 'jsonld-seo-schema';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (schema) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [title, description, canonical, ogImage, schema, noindex]);

  return null;
}
