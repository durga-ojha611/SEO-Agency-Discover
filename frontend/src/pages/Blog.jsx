import { useCallback, useEffect, useMemo, useState } from 'react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { BlogCard } from '../components/blog/BlogCard';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pageData, setPageData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadBlog = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getCategories().catch(() => []),
      publicApi.getPosts({ limit: 50 }).catch(() => ({ data: [] })),
      publicApi.getPage('blog').catch(() => null),
    ])
      .then(([cats, res, pg]) => {
        setCategories((cats || []).slice(0, 5));
        setPosts(res?.data || []);
        setPageData(pg);
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadBlog(true);
  }, [loadBlog]);

  useLiveSync(['pages', 'posts', 'categories'], () => loadBlog(false));

  const hero = (pageData?.sections || []).find((s) => (s.key || s.type) === 'hero')?.data || {};

  const allowedCategorySlugs = useMemo(
    () => new Set(categories.map((c) => c.slug)),
    [categories]
  );

  const visiblePosts = useMemo(() => {
    if (selectedCategory === 'all') {
      return posts.filter((p) => allowedCategorySlugs.has(p.categoryId?.slug));
    }
    return posts.filter((p) => p.categoryId?.slug === selectedCategory);
  }, [posts, selectedCategory, allowedCategorySlugs]);

  const recentPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0))
      .slice(0, 3);
  }, [posts]);

  return (
    <>
      <SEOHead
        title={pageData?.seo?.metaTitle || 'Our Blogs | SEO Insights & Practical Guides'}
        description={pageData?.seo?.metaDescription || hero.description || 'In-depth articles across technical SEO, local search, content strategy, e-commerce SEO, and organic growth.'}
      />

      {/* Centered Clean White Hero */}
      <section className="bg-white pb-8 pt-8 sm:pb-10 sm:pt-12 lg:pb-12 lg:pt-14">
        <div className="container-site max-w-4xl text-center">
          <p className="text-base font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
            {hero.eyebrow || 'Our Blogs'}
          </p>
          <h1 className="mt-2.5 text-4xl font-extrabold leading-[1.12] tracking-normal text-[#062450] sm:text-5xl lg:text-[64px]">
            {hero.heading || 'SEO Growth'}{' '}
            <span className="text-[#0086D9]">{hero.headingHighlight || 'Guides'}</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
            {hero.description || 'Practical SEO tips to help you rank higher and get more leads.'}
          </p>
        </div>
      </section>

      {/* Single Section With 5 Categories & Blog Cards */}
      <section className="bg-[#FAF9F6] py-16 lg:py-20">
        <div className="container-site">
          {/* 5 Category Tabs */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2 sm:mb-12 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-4 py-2 text-xs font-bold transition sm:px-5 sm:py-2.5 sm:text-sm ${
                selectedCategory === 'all'
                  ? 'bg-[#062450] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0086D9] hover:text-[#0086D9]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition sm:px-5 sm:py-2.5 sm:text-sm ${
                  selectedCategory === cat.slug
                    ? 'bg-[#062450] text-white'
                    : 'border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0086D9] hover:text-[#0086D9]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingState label="Loading articles..." />
          ) : visiblePosts.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-14 text-center">
              <p className="text-lg font-bold text-[#062450]">No articles found in this topic.</p>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Blog FAQs */}
      <PageFaqSection
        page="blog"
        eyebrow="Blog FAQ"
        description="Quick answers about our SEO guides, how often we publish, and how to put these strategies into action."
        bgClass="bg-white"
      />

      {/* Recent Blogs */}
      {recentPosts.length > 0 && (
        <section className="bg-[#FAF9F6] py-16 lg:py-20">
          <div className="container-site">
            <h2 className="mb-10 text-3xl font-extrabold leading-[1.2] tracking-normal text-[#062450] sm:text-4xl lg:text-5xl">
              Recent <span className="text-[#0086D9]">Blogs</span>
            </h2>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
