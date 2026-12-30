import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Eye, Target } from 'lucide-react';
import { publicApi } from '../services/api';
import { SEOHead } from '../components/common/SEOHead';
import { LoadingState } from '../components/common/LoadingState';
import { WhyChooseUsSection } from '../components/common/WhyChooseUsSection';
import { PageFaqSection } from '../components/common/PageFaqSection';
import { useLiveSync } from '../hooks/useLiveSync';

export default function About() {
  const [page, setPage] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAbout = useCallback((showLoader = false) => {
    if (showLoader) setLoading(true);
    return Promise.all([
      publicApi.getPage('about').catch(() => null),
      publicApi.getTeam().catch(() => []),
    ])
      .then(([pg, members]) => {
        setPage(pg);
        setTeam(members);
      })
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadAbout(true);
  }, [loadAbout]);

  useLiveSync(['pages', 'team'], () => loadAbout(false));

  if (loading) return <LoadingState label="Loading about page..." />;

  const sections = {};
  (page?.sections || []).forEach((s) => {
    sections[s.key || s.type] = s.data;
  });

  const hero = sections.hero || {
    eyebrow: 'About Us',
    description:
      'We partner with businesses to build honest, sustainable organic visibility grounded in technical clarity and useful content.',
    imageUrl: '/images/agency-team.jpg',
  };

  const story = sections.story || {
    mission:
      'To make sustainable organic growth accessible, practical, and transparent for ambitious businesses.',
    vision:
      'To be a trusted long-term search partner recognized for technical rigor and honest communication.',
  };

  const teamHeader = sections.teamHeader || {};

  return (
    <>
      <SEOHead
        title={page?.seo?.metaTitle || 'About Us | SEO Agency Discover'}
        description={page?.seo?.metaDescription || hero.description}
      />

      {/* Hero Section (White Background, No Slash, Two-Color Heading) */}
      <section className="bg-white py-14 lg:py-20">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
              {hero.eyebrow || 'About Us'}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[58px]">
              {hero.heading || 'Meet the People Behind'}{' '}
              <span className="text-[#0086D9]">{hero.headingHighlight || 'Your Search Strategy.'}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
              {hero.description}
            </p>
            <div className="mt-8">
              <a
                href="#team"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] sm:text-base"
              >
                {hero.ctaLabel || 'Meet Our Team'} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[26px] border border-[#E6E4DE] bg-[#FAF9F6] p-1.5">
              <img
                src={hero.imageUrl || '/images/agency-team.jpg'}
                alt="SEO Agency Discover team collaborating"
                className="aspect-[4/3] w-full rounded-[20px] object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Story (Editorial Showcase, Box-Free Mission & Vision) */}
      <section className="bg-[#FAF9F6] py-20 lg:py-28">
        <div className="container-site">
          {/* Top Row: Big Two-Color Heading + Lead Statement */}
          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
                {story.eyebrow || 'Our Story'}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[#062450] sm:text-5xl lg:text-[60px]">
                {story.heading || 'Built on Clarity,'}{' '}
                <span className="text-[#0086D9]">{story.headingHighlight || 'Not Hype.'}</span>
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-xl font-bold leading-snug tracking-[-0.015em] text-[#062450] sm:text-2xl">
                {story.leadStatement || 'Too many businesses pay for monthly retainers without ever knowing what actually changed on their website.'}
              </p>
            </div>
          </div>

          {/* Middle Row: Editorial Visual + Story Narrative */}
          <div className="mt-14 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[24px] border border-[#E2E8F0] bg-white p-1.5">
                <img
                  src={story.imageUrl || '/images/seo-workspace.jpg'}
                  alt="SEO strategy workspace and growth planning"
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-[18px] object-cover"
                />
              </div>
            </div>
            <div className="space-y-5 text-base leading-[1.85] text-[#334155] sm:text-[17px] lg:col-span-7">
              <p>
                {story.paragraph1 || story.body ||
                  'We started with a simple belief: businesses deserve straightforward SEO advice without vague promises or confusing jargon. Every recommendation we make is tied to real customer intent and practical business goals.'}
              </p>
              <p>
                {story.paragraph2 ||
                  'Over time, we built a tighter way of working. Instead of separating strategy, content, paid ads, and web development into disconnected teams, we align every channel under one clear roadmap so each improvement compounds.'}
              </p>
              <p>
                {story.paragraph3 ||
                  'Today, we partner with small businesses, growing brands, and e-commerce stores that value honest feedback, steady execution, and reporting they can understand at a glance.'}
              </p>
            </div>
          </div>

          {/* Bottom Row: Open Box-Free Mission & Vision */}
          <div className="mt-16 grid gap-10 border-t border-[#E2E8F0] pt-12 sm:grid-cols-2 lg:gap-16">
            <div>
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E3F3FD] text-[#0086D9]">
                  <Target className="h-5 w-5" />
                </span>
                <h3 className="text-2xl font-extrabold text-[#062450] sm:text-3xl">
                  Our <span className="text-[#0086D9]">Mission</span>
                </h3>
              </div>
              <p className="mt-4 text-base leading-[1.8] text-[#334155] sm:text-[17px]">
                {story.mission}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF1E4] text-[#F77A09]">
                  <Eye className="h-5 w-5" />
                </span>
                <h3 className="text-2xl font-extrabold text-[#062450] sm:text-3xl">
                  Our <span className="text-[#F77A09]">Vision</span>
                </h3>
              </div>
              <p className="mt-4 text-base leading-[1.8] text-[#334155] sm:text-[17px]">
                {story.vision}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Team */}
      <section id="team" className="scroll-mt-24 bg-white py-20 lg:py-24">
        <div className="container-site">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-lg font-extrabold tracking-wide text-[#F77A09] sm:text-xl">
              {teamHeader.eyebrow || 'Our People'}
            </p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-[-0.025em] text-[#062450] sm:text-5xl">
              {teamHeader.heading || 'Meet Our'}{' '}
              <span className="text-[#F77A09]">{teamHeader.headingHighlight || 'Team'}</span>
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:gap-7">
            {team.map((member) => (
              <div
                key={member._id}
                className="flex flex-col gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:flex-row sm:items-start sm:gap-6 sm:p-7"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#E6E4DE] bg-[#FAF9F6] sm:h-28 sm:w-28">
                  <img
                    src={member.imageUrl || '/images/agency-team.jpg'}
                    alt={member.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-extrabold leading-tight text-[#062450] sm:text-[22px]">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-sm font-bold text-[#0086D9]">{member.role}</p>
                  {member.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-[#334155] sm:text-[15px]">
                      {member.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <WhyChooseUsSection bgClass="bg-[#FAF9F6]" />

      {/* About FAQs (editable in Admin Panel) */}
      <PageFaqSection
        page="about"
        eyebrow="About FAQ"
        description="Answers about our team, how we collaborate, and what makes our approach straightforward."
        bgClass="bg-white"
      />
    </>
  );
}
