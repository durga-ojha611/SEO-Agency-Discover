import { Router } from 'express';
import { Service, Post, CaseStudy } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/admin',
      `Sitemap: ${env.siteUrl.replace(/\/$/, '')}/sitemap.xml`,
    ].join('\n')
  );
});

router.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const base = env.siteUrl.replace(/\/$/, '');
    const [services, posts, studies] = await Promise.all([
      Service.find({ status: 'published' }).select('slug updatedAt').lean(),
      Post.find({ status: 'published' }).select('slug updatedAt').lean(),
      CaseStudy.find({ status: 'published' }).select('slug updatedAt').lean(),
    ]);

    const staticRoutes = ['', '/services', '/locations', '/about', '/blog', '/pricing', '/contact'];
    const urls = [
      ...staticRoutes.map((p) => ({ loc: `${base}${p || '/'}`, lastmod: new Date().toISOString().split('T')[0] })),
      ...services.map((s) => ({ loc: `${base}/locations/${s.slug}`, lastmod: new Date(s.updatedAt).toISOString().split('T')[0] })),
      ...posts.map((p) => ({ loc: `${base}/blog/${p.slug}`, lastmod: new Date(p.updatedAt).toISOString().split('T')[0] })),
      ...studies.map((c) => ({ loc: `${base}/case-studies/${c.slug}`, lastmod: new Date(c.updatedAt).toISOString().split('T')[0] })),
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`),
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  })
);

export default router;
