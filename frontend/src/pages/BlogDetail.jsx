import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Share2 } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { BlogCard } from '../components/blog/BlogCard';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

function extractTocAndInjectIds(html) {
  if (!html || typeof DOMParser === 'undefined') return { html: html || '', toc: [] };
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const toc = [];
  doc.querySelectorAll('h2, h3').forEach((el, idx) => {
    const text = el.textContent?.trim();
    if (!text) return;
    const id =
      el.id ||
      `section-${idx}-${text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)}`;
    el.id = id;
    toc.push({ id, text, level: el.tagName.toLowerCase() });
  });
  return { html: doc.body.innerHTML, toc };
}

export default function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [morePosts, setMorePosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const loadPost = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getPost(slug).catch(() => null),
      publicApi.getPosts({ limit: 8 }).catch(() => ({ data: [] })),
    ])
      .then(([res, listRes]) => {
        setPost(res);
        const latest = (listRes?.data || [])
          .filter((item) => item.slug !== slug)
          .sort((a, b) => new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0));
        setMorePosts(latest.slice(0, 3));
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    loadPost(true);
  }, [loadPost]);

  useLiveSync(['posts'], () => loadPost(false));

  const parsed = useMemo(() => extractTocAndInjectIds(post?.content || ''), [post?.content]);

  if (loading) return <LoadingState label="Loading article..." />;
  if (!post) {
    return (
      <div className="container-site py-24 text-center">
        <h1 className="text-4xl font-extrabold text-[#062450]">Article Not Found</h1>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F77A09] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#DF6C06]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blogs
        </Link>
      </div>
    );
  }

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <SEOHead
        title={post.seo?.metaTitle || `${post.title} | SEO Agency Discover`}
        description={post.seo?.metaDescription || post.excerpt}
        ogImage={post.coverImage}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          author: { '@type': 'Organization', name: post.author || 'SEO Agency Discover' },
        }}
      />

      {/* Full-Width Article Content (Minimal Left/Right Spacing) */}
      <article className="bg-white py-12 lg:py-16">
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0086D9] transition hover:text-[#F77A09]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Blogs
          </Link>

          <p className="mt-6 text-lg font-extrabold text-[#F77A09]">
            {post.categoryId?.name || 'SEO Guide'}
          </p>
          <h1 className="mt-2.5 break-words text-3xl font-extrabold leading-[1.22] tracking-normal text-[#062450] sm:text-4xl lg:text-[48px]">
            {post.title}
          </h1>
          <p className="mt-4 break-words text-base leading-[1.7] tracking-normal text-[#475569] sm:mt-5 sm:text-xl">
            {post.excerpt}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#E2E8F0] py-4 text-sm text-[#64748B]">
            <div className="flex flex-wrap items-center gap-5">
              <span className="font-semibold text-[#062450]">
                {post.author || 'SEO Agency Discover Team'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#0086D9]" />
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Recent'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#0086D9]" />
                {post.readingTime}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 py-1.5 text-xs font-semibold text-[#062450] transition hover:border-[#0086D9] hover:text-[#0086D9]"
            >
              <Share2 className="h-3.5 w-3.5" />
              {copied ? 'Link Copied' : 'Share'}
            </button>
          </div>

          {post.coverImage && (
            <div className="mt-7 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] sm:mt-8">
              <img
                src={post.coverImage}
                alt={post.coverAlt || post.title}
                className="h-[210px] w-full object-cover sm:h-[360px] lg:h-[440px]"
              />
            </div>
          )}

          {/* Compact Full-Width Table of Contents */}
          {parsed.toc.length > 0 && (
            <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-[#FAF9F6] p-6 sm:p-7">
              <p className="text-base font-extrabold text-[#062450]">In This Article</p>
              <ul className="mt-3 grid gap-x-8 gap-y-2 text-[15px] sm:grid-cols-2">
                {parsed.toc.map((h) => (
                  <li key={h.id} className={h.level === 'h3' ? 'pl-4' : ''}>
                    <a
                      href={`#${h.id}`}
                      className="font-medium text-[#0086D9] transition hover:text-[#F77A09] hover:underline"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Full-Width In-Depth Paragraphs */}
          <div
            className="article-prose mt-10 max-w-none break-words text-[17px] leading-[1.8] tracking-normal text-[#334155] sm:text-[18px]"
            dangerouslySetInnerHTML={{ __html: parsed.html }}
          />
        </div>
      </article>

      {/* Blog FAQs */}
      <PageFaqSection
        page="blog"
        eyebrow="Blog FAQ"
        description="Quick answers about our SEO guides, how often we publish, and how to put these strategies into action."
        bgClass="bg-white"
        borderTop
        containerClassName="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10"
      />

      {/* Recent Blogs */}
      {morePosts.length > 0 && (
        <section className="bg-[#FAF9F6] py-16 lg:py-20">
          <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10">
            <h2 className="mb-10 text-3xl font-extrabold leading-[1.2] tracking-normal text-[#062450] sm:text-4xl lg:text-5xl">
              Recent <span className="text-[#0086D9]">Blogs</span>
            </h2>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {morePosts.map((item) => (
                <BlogCard key={item._id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
