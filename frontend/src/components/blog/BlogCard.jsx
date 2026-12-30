import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';

export function BlogCard({ post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#0086D9]"
    >
      {/* Crisp Rectangular Image */}
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#FAF9F6]">
        <img
          src={post.coverImage || '/images/seo-workspace.jpg'}
          alt={post.coverAlt || post.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>

      {/* More Space for Text */}
      <div className="flex flex-1 flex-col pt-5">
        <p className="text-xs font-bold text-[#0086D9]">
          {post.categoryId?.name || 'SEO'}
          {post.readingTime ? `  •  ${post.readingTime}` : ''}
        </p>
        <h3 className="mt-2.5 text-xl font-extrabold leading-snug text-[#062450] transition group-hover:text-[#0086D9]">
          {post.title}
        </h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#334155]">
          {post.excerpt}
        </p>
        <div className="mt-5 flex items-center justify-between pt-3 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0086D9]" />
            {post.publishedAt
              ? new Date(post.publishedAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Recent'}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[#062450] transition group-hover:text-[#F77A09]">
            Read Article <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
