import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import {
  AdminUser,
  SiteSettings,
  Page,
  Service,
  Category,
  Post,
  PricingPlan,
  CaseStudy,
  Testimonial,
  TeamMember,
  Location,
  FAQ,
  Lead,
  LeadActivity,
  Media,
} from '../models/index.js';

async function runSeed() {
  await connectDB();
  console.log('[Seed] Connected to MongoDB (seo_agency)');

  // 1. Admin User (uses .env ADMIN_EMAIL / ADMIN_PASSWORD)
  const adminEmail = env.adminEmail || 'admin@seopro.example';
  const adminPass = env.adminPassword || 'ChangeMeNow!2026';
  const passwordHash = await bcrypt.hash(adminPass, 10);
  await AdminUser.findOneAndUpdate(
    { email: adminEmail.toLowerCase() },
    {
      name: env.adminName || 'Site Admin',
      email: adminEmail.toLowerCase(),
      passwordHash,
      role: 'superadmin',
      active: true,
    },
    { upsert: true, new: true }
  );
  console.log(`[Seed] Admin user ready: ${adminEmail}`);

  // 2. Site Settings
  await SiteSettings.findOneAndUpdate(
    { key: 'global' },
    {
      key: 'global',
      brandName: 'SEO Agency Discover',
      tagline: 'Learn • Discover • Grow — SEO strategies for sustainable business growth.',
      logo: { url: '/images/logo.jpg', alt: 'SEO Agency Discover Logo' },
      navbar: {
        links: [
          { label: 'Home', path: '/', order: 1, isDropdown: false, enabled: true },
          { label: 'Services', path: '/services', order: 2, isDropdown: true, enabled: true },
          { label: 'About Us', path: '/about', order: 3, isDropdown: false, enabled: true },
          { label: 'Blog', path: '/blog', order: 4, isDropdown: false, enabled: true },
          { label: 'Pricing', path: '/pricing', order: 5, isDropdown: false, enabled: true },
          { label: 'Locations', path: '/locations', order: 6, isDropdown: false, enabled: true },
          { label: 'Contact Us', path: '/contact', order: 7, isDropdown: false, enabled: true },
        ],
        ctaLabel: 'Get Free SEO Audit',
        ctaLink: '/contact?type=seo_audit',
      },
      footer: {
        description: 'SEO strategies for sustainable business growth. Helping ambitious brands turn organic search into qualified enquiries.',
        quickLinks: [
          { label: 'Home', path: '/' },
          { label: 'About Us', path: '/about' },
          { label: 'Blog', path: '/blog' },
          { label: 'Pricing', path: '/pricing' },
          { label: 'Locations', path: '/locations' },
          { label: 'Contact Us', path: '/contact' },
        ],
        copyrightText: '© 2026 SEO Agency Discover. All rights reserved.',
        privacyUrl: '/privacy-policy',
        termsUrl: '/terms',
      },
      contact: {
        email: 'info@seoagencydiscover.in',
        phone: '+91 83970 43288',
        whatsapp: '918397043288',
        whatsappMessage: 'Hi SEO Agency Discover! I would like to request my free SEO audit.',
        address: 'Delhi / NCR, India',
        workingHours: 'Mon – Sat: 9:00 AM – 7:00 PM IST',
      },
      socialLinks: {
        linkedin: 'https://linkedin.com',
        twitter: 'https://x.com',
        instagram: 'https://instagram.com',
        youtube: 'https://youtube.com',
      },
      defaultSEO: {
        metaTitle: 'SEO Pro | Full-Service SEO Agency for Sustainable Growth',
        metaDescription: 'We help businesses improve search rankings, attract qualified organic traffic, and generate real enquiries with transparent SEO strategies.',
        ogImage: '/images/hero-strategist.jpg',
      },
      isDemoData: true,
    },
    { upsert: true }
  );

  // 3. Services (6 Core Services)
  const serviceSeed = [
    {
      title: 'Technical SEO',
      slug: 'technical-seo',
      shortDescription: 'Improve crawling, indexing, site speed, and technical architecture so search engines understand every key page.',
      description: 'Technical SEO forms the foundation of sustainable organic rankings. We diagnose and resolve crawl bottlenecks, indexing errors, Core Web Vitals issues, duplicate canonical signals, and internal linking gaps—collaborating smoothly with your developers.',
      icon: 'Code2',
      imageUrl: '/images/seo-workspace.jpg',
      imageAlt: 'Technical SEO workspace with analytics laptop',
      challenges: [
        'Important landing or product pages failing to get indexed in Google.',
        'Slow mobile page loads and poor Core Web Vitals hurting user experience.',
        'Broken redirects, duplicate URLs, or confusing canonical configurations.',
        'Crawl budget wasted on low-value parameter or archive pages.',
      ],
      features: [
        'Crawlability & indexability diagnostics',
        'XML sitemap & robots.txt optimization',
        'Core Web Vitals & mobile usability review',
        'Canonical tags, redirects & schema markup',
        'Internal linking structure improvements',
      ],
      deliverables: [
        'Prioritized technical audit spreadsheet',
        'Developer-ready implementation tickets',
        'Structured data (JSON-LD) templates',
        'Post-fix crawl verification report',
      ],
      processSteps: [
        { title: 'Full Site Crawl', description: 'Inspect status codes, canonicals, rendering, and page depth.' },
        { title: 'Issue Prioritization', description: 'Rank fixes by SEO impact and engineering effort.' },
        { title: 'Implementation Support', description: 'Guide or coordinate changes directly with your dev team.' },
        { title: 'Re-Crawl & Monitor', description: 'Confirm indexation improvements and track health over time.' },
      ],
      ctaLabel: 'Request Technical SEO Audit',
      featured: true,
      order: 1,
    },
    {
      title: 'Content SEO',
      slug: 'content-seo',
      shortDescription: 'Build search-intent-driven pages and practical content hubs that attract qualified visitors and convert enquiries.',
      description: 'Ranking requires more than inserting keywords. We map real buyer intent across your funnel, identify high-value content gaps, optimize metadata and headings, and refresh underperforming articles so every page serves both readers and search engines.',
      icon: 'FileText',
      imageUrl: '/images/agency-team.jpg',
      imageAlt: 'Content SEO team collaborating on keyword strategy',
      challenges: [
        'Blog traffic that fails to bring qualified product or service enquiries.',
        'Keyword cannibalization across overlapping service or article pages.',
        'Missing commercial-intent pages for high-converting searches.',
        'Older articles losing visibility due to outdated information.',
      ],
      features: [
        'Keyword research & search intent mapping',
        'Content gap & competitor topic analysis',
        'On-page titles, meta descriptions & heading hierarchy',
        'Content briefs & editorial refresh plans',
        'Internal anchor text optimization',
      ],
      deliverables: [
        'Topic & keyword map aligned to buyer stages',
        'Detailed SEO content briefs',
        'On-page optimization sheets',
        'Quarterly content refresh roadmap',
      ],
      processSteps: [
        { title: 'Intent Research', description: 'Group buyer queries into commercial, informational, and local clusters.' },
        { title: 'Gap Mapping', description: 'Identify high-priority pages to create or upgrade first.' },
        { title: 'Optimize & Publish', description: 'Refine on-page structure, copy, and internal links.' },
        { title: 'Measure & Refresh', description: 'Track clicks, engagement, and assisted enquiries.' },
      ],
      ctaLabel: 'Plan Your Content Strategy',
      featured: true,
      order: 2,
    },
    {
      title: 'Local SEO',
      slug: 'local-seo',
      shortDescription: 'Increase visibility in local map packs and city-specific searches to drive calls, visits, and local enquiries.',
      description: 'If your customers search by city, neighbourhood, or "near me", local visibility determines who wins the call. We optimize your Business Profile, build relevant local landing pages, ensure citation consistency, and help you establish trust in your service area.',
      icon: 'MapPin',
      imageUrl: '/images/local-seo-map.jpg',
      imageAlt: 'Local SEO map pin illustration showing regional visibility',
      challenges: [
        'Not appearing in the top local map results for core services.',
        'Inconsistent business name, address, or phone details across directories.',
        'Thin location pages that fail to stand out in multiple cities.',
        'Low review volume or unoptimized Google Business Profile categories.',
      ],
      features: [
        'Google Business Profile optimization',
        'Local keyword & service-area landing pages',
        'NAP consistency & citation review',
        'Review generation workflow guidance',
        'LocalBusiness schema markup',
      ],
      deliverables: [
        'Business Profile optimization checklist',
        'Local landing page structure & copy guide',
        'Citation cleanup tracker',
        'Monthly local visibility summary',
      ],
      processSteps: [
        { title: 'Profile Audit', description: 'Review categories, services, photos, and local competitors.' },
        { title: 'Local On-Page', description: 'Create clear service + location landing pages.' },
        { title: 'Citation Alignment', description: 'Standardize key directory listings across the web.' },
        { title: 'Track Map Calls', description: 'Monitor discovery queries, calls, and direction clicks.' },
      ],
      ctaLabel: 'Boost Local Visibility',
      featured: true,
      order: 3,
    },
    {
      title: 'E-commerce SEO',
      slug: 'ecommerce-seo',
      shortDescription: 'Optimize product and category architecture so high-intent shoppers discover your catalog organically.',
      description: 'Online stores face unique SEO challenges—faceted filters, thin product pages, stock changes, and deep category hierarchies. We streamline your store structure, enrich collection pages, and optimize product schema to improve organic discoverability and revenue.',
      icon: 'ShoppingBag',
      imageUrl: '/images/seo-workspace.jpg',
      imageAlt: 'E-commerce SEO analytics and catalog structure',
      challenges: [
        'Category pages buried under duplicate filter URLs.',
        'Generic manufacturer descriptions failing to rank uniquely.',
        'Missing product, price, and review structured data.',
        'Seasonal or out-of-stock products creating broken user journeys.',
      ],
      features: [
        'Category & subcategory architecture planning',
        'Faceted navigation & canonical control',
        'Product page titles, copy & image alt optimization',
        'Product & Breadcrumb structured data',
        'Internal cross-linking for hero collections',
      ],
      deliverables: [
        'Collection taxonomy & keyword map',
        'Filter/facet indexing rules',
        'Product SEO templates & schema spec',
        'Organic revenue & query tracking',
      ],
      processSteps: [
        { title: 'Store Architecture Review', description: 'Audit collections, filters, and crawl depth.' },
        { title: 'Category Optimization', description: 'Target commercial category queries cleanly.' },
        { title: 'Product Enhancements', description: 'Improve titles, structured data, and internal links.' },
        { title: 'Catalog Monitoring', description: 'Prevent crawl bloat as new SKUs launch.' },
      ],
      ctaLabel: 'Grow Organic Store Traffic',
      featured: true,
      order: 4,
    },
    {
      title: 'Off-page SEO',
      slug: 'off-page-seo',
      shortDescription: 'Strengthen domain credibility through relevant authority building, digital PR outreach, and link profile reviews.',
      description: 'High-quality websites earn trust beyond their own domain. We focus on ethical, relevance-first authority building—auditing existing backlinks, identifying genuine industry mentions, and supporting digital PR campaigns without risky link schemes.',
      icon: 'Link2',
      imageUrl: '/images/agency-team.jpg',
      imageAlt: 'SEO outreach and authority building team',
      challenges: [
        'Competitors outranking similar content due to stronger domain authority.',
        'Past low-quality links creating uncertainty about link profile health.',
        'Difficulty earning editorial mentions in trusted industry publications.',
      ],
      features: [
        'Backlink profile quality & anchor audit',
        'Competitor authority gap analysis',
        'Relevant outreach & digital PR planning',
        'Unlinked brand mention reclamation',
        'Ethical, white-hat link acquisition only',
      ],
      deliverables: [
        'Link profile health summary',
        'Target publication & outreach list',
        'Monthly earned mention & link log',
      ],
      processSteps: [
        { title: 'Link Audit', description: 'Benchmark domain authority and link quality vs. peers.' },
        { title: 'Asset Strategy', description: 'Pinpoint link-worthy guides, data, or resources.' },
        { title: 'Relevant Outreach', description: 'Connect with credible industry sites and partners.' },
        { title: 'Quality Reporting', description: 'Review every acquired placement transparently.' },
      ],
      ctaLabel: 'Review Your Authority Profile',
      featured: true,
      order: 5,
    },
    {
      title: 'SEO Audits',
      slug: 'seo-audits',
      shortDescription: 'Get a clear, prioritized breakdown of technical, on-page, and content opportunities with an actionable roadmap.',
      description: 'Not sure where to start? Our comprehensive SEO audit uncovers what is holding back your rankings and traffic—translating technical findings, content gaps, and competitive signals into a plain-English, prioritized 90-day action plan.',
      icon: 'ClipboardCheck',
      imageUrl: '/images/hero-strategist.jpg',
      imageAlt: 'SEO strategist reviewing comprehensive audit report',
      challenges: [
        'Traffic plateaued or declined without a clear explanation.',
        'Planning a website redesign or domain migration safely.',
        'Need an honest second opinion before committing to a monthly retainer.',
      ],
      features: [
        'Technical crawl & indexing check',
        'On-page & content gap assessment',
        'Competitor search visibility snapshot',
        'Prioritized 90-day action roadmap',
        'Walkthrough call with an SEO specialist',
      ],
      deliverables: [
        'Executive summary PDF deck',
        'Prioritized issue & opportunity tracker',
        'Quick-wins checklist for immediate impact',
      ],
      processSteps: [
        { title: 'Discovery & Access', description: 'Review business goals, target markets, and site setup.' },
        { title: 'Deep-Dive Audit', description: 'Inspect technical, on-page, local, and authority signals.' },
        { title: 'Roadmap Delivery', description: 'Organize recommendations by impact and effort.' },
        { title: 'Strategy Walkthrough', description: 'Discuss next steps clearly with your team.' },
      ],
      ctaLabel: 'Request Free Initial Audit',
      featured: true,
      order: 6,
    },
  ];

  const servicesMap = {};
  for (const s of serviceSeed) {
    const doc = await Service.findOneAndUpdate({ slug: s.slug }, s, { upsert: true, new: true });
    servicesMap[s.slug] = doc;
  }

  // 4. Categories
  const categorySeed = [
    { name: 'Technical SEO', slug: 'technical-seo', description: 'Crawling, indexing, speed, and architecture.' },
    { name: 'Local SEO', slug: 'local-seo', description: 'Map pack visibility and regional search.' },
    { name: 'Content SEO', slug: 'content-seo', description: 'Keyword intent, writing, and content refreshes.' },
    { name: 'E-commerce SEO', slug: 'ecommerce-seo', description: 'Product, category, and filter optimization.' },
    { name: 'SEO Strategy', slug: 'seo-strategy', description: 'Roadmaps, reporting, and organic growth.' },
    { name: 'AI Search', slug: 'ai-search', description: 'Adapting content for AI-assisted search discovery.' },
  ];
  const catMap = {};
  for (const c of categorySeed) {
    const doc = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
    catMap[c.slug] = doc;
  }

  // 5. Blog Posts
  const postsSeed = [
    {
      title: "A Beginner's Guide to Technical SEO Audits",
      slug: 'beginners-guide-technical-seo-audits',
      excerpt: 'Learn how crawling, indexing, canonical tags, and Core Web Vitals work together to help search engines discover your most important pages.',
      content: `<h2>Why Technical SEO Comes First</h2>
<p>Before publishing dozens of new blog posts, you need to ensure search engines can smoothly crawl, understand, and index the pages you already have. A clean technical foundation multiplies the return on every content effort.</p>
<h2>1. Check Crawling and Indexation</h2>
<p>Start by inspecting your XML sitemap and robots.txt file. Make sure valuable commercial pages return a 200 status code, are linked internally, and are not accidentally blocked with <code>noindex</code> directives.</p>
<ul>
<li>Verify canonical tags point to the preferred URL version.</li>
<li>Fix redirect chains and broken internal links.</li>
<li>Remove low-value auto-generated URLs from your sitemap.</li>
</ul>
<h2>2. Improve Mobile Performance & Core Web Vitals</h2>
<p>Most search visits happen on mobile devices. Compress hero images, defer non-critical scripts, and reserve layout space so pages feel fast and stable while loading.</p>
<h2>3. Strengthen Internal Linking</h2>
<p>Use descriptive anchor text to connect supporting guides back to core service or category pages. Clear site hierarchy helps both users and search crawlers navigate effortlessly.</p>`,
      coverImage: '/images/seo-workspace.jpg',
      coverAlt: 'Technical SEO audit dashboard on laptop',
      categoryId: catMap['technical-seo']._id,
      author: 'SEO Editorial Team',
      readingTime: '6 min read',
      featured: true,
      popular: true,
      publishedAt: new Date('2026-12-18'),
      status: 'published',
      seo: {
        metaTitle: "A Beginner's Guide to Technical SEO Audits | SEO Pro",
        metaDescription: 'Step-by-step guide to auditing crawling, indexing, canonicals, and site performance.',
      },
    },
    {
      title: 'How to Improve Local Search Visibility in Your City',
      slug: 'improve-local-search-visibility',
      excerpt: 'Practical steps for optimizing your Business Profile, building local service pages, and keeping directory citations consistent.',
      content: `<h2>Why Local SEO Matters for Service Businesses</h2>
<p>When customers search for a provider near them, map pack results capture immediate attention. Showing up accurately with clear service details builds instant trust.</p>
<h2>Optimize Your Business Profile</h2>
<p>Choose the most accurate primary category, write a concise business description mentioning your core services, add real workspace or project photos, and keep opening hours up to date.</p>
<h2>Build Focused Local Landing Pages</h2>
<p>Instead of copying identical text across ten city pages, tailor each page with local service context, relevant FAQs, and clear contact options.</p>
<h2>Keep NAP Details Consistent</h2>
<p>Your business name, address, and phone number should match across your website footer, Business Profile, and key local directories.</p>`,
      coverImage: '/images/local-seo-map.jpg',
      coverAlt: 'Local SEO map pin visualization',
      categoryId: catMap['local-seo']._id,
      author: 'SEO Editorial Team',
      readingTime: '5 min read',
      featured: false,
      popular: true,
      publishedAt: new Date('2026-12-14'),
      status: 'published',
      seo: {
        metaTitle: 'How to Improve Local Search Visibility | SEO Pro',
        metaDescription: 'Actionable checklist to improve Google Business Profile and local search rankings.',
      },
    },
    {
      title: 'Keyword Research for Small Businesses: Focus on Intent',
      slug: 'keyword-research-small-businesses',
      excerpt: 'Stop chasing high-volume keywords that never convert. Learn how to prioritize buyer-intent phrases that generate real enquiries.',
      content: `<h2>Search Volume Isn't Everything</h2>
<p>A broad keyword with 50,000 monthly searches often brings casual browsers. Meanwhile, a specific service phrase with 150 monthly searches can drive steady, qualified enquiries every single week.</p>
<h2>Group Queries by Search Intent</h2>
<ul>
<li><strong>Commercial / Transactional:</strong> Ready to compare providers or request a quote.</li>
<li><strong>Local:</strong> Looking for a trusted business in a specific city or area.</li>
<li><strong>Informational:</strong> Researching solutions and evaluating expertise.</li>
</ul>
<h2>Map One Core Topic Per Page</h2>
<p>Assign each primary keyword cluster to one dedicated page so your own pages don't compete against each other in search results.</p>`,
      coverImage: '/images/agency-team.jpg',
      coverAlt: 'Marketing team planning keyword research',
      categoryId: catMap['content-seo']._id,
      author: 'SEO Editorial Team',
      readingTime: '7 min read',
      featured: false,
      popular: true,
      publishedAt: new Date('2026-12-10'),
      status: 'published',
      seo: {
        metaTitle: 'Keyword Research for Small Businesses | SEO Pro',
        metaDescription: 'How to choose high-intent SEO keywords that actually drive enquiries.',
      },
    },
    {
      title: 'Structuring E-commerce Category Pages for Better Rankings',
      slug: 'ecommerce-category-pages-seo',
      excerpt: 'Prevent duplicate filter URLs and optimize collection copy so shoppers find your best-selling products directly from search.',
      content: `<h2>Why Category Pages Drive E-commerce SEO</h2>
<p>Shoppers often search broadly before choosing a specific product model. Well-structured category pages capture those commercial searches and distribute authority to individual SKUs.</p>
<h2>Control Faceted Navigation</h2>
<p>Filters for color, size, or price can create thousands of near-duplicate URLs. Use canonical tags or robots directives so search engines index only valuable combinations.</p>`,
      coverImage: '/images/seo-workspace.jpg',
      coverAlt: 'E-commerce category planning',
      categoryId: catMap['ecommerce-seo']._id,
      author: 'SEO Editorial Team',
      readingTime: '6 min read',
      featured: false,
      popular: false,
      publishedAt: new Date('2026-12-04'),
      status: 'published',
    },
    {
      title: 'Preparing Your Content for AI-Assisted Search Results',
      slug: 'preparing-content-for-ai-search',
      excerpt: 'Clear structure, original expertise, and concise answers remain the strongest foundation as search evolves toward AI summaries.',
      content: `<h2>Clarity Wins in AI-Assisted Search</h2>
<p>Modern search engines and AI answer boxes prioritize well-structured, trustworthy sources that answer specific questions directly without fluff.</p>
<h2>Practical Takeaways</h2>
<ul>
<li>Use descriptive H2 and H3 headings matching real questions.</li>
<li>Lead sections with direct answers before diving into nuance.</li>
<li>Include structured data (Organization, Service, Article, FAQ) cleanly.</li>
</ul>`,
      coverImage: '/images/hero-strategist.jpg',
      coverAlt: 'Strategist working on AI search optimization',
      categoryId: catMap['ai-search']._id,
      author: 'SEO Editorial Team',
      readingTime: '5 min read',
      featured: false,
      popular: false,
      publishedAt: new Date('2026-11-28'),
      status: 'published',
    },
  ];
  for (const p of postsSeed) {
    await Post.findOneAndUpdate({ slug: p.slug }, p, { upsert: true });
  }

  // 6. Pricing Plans
  const pricingSeed = [
    {
      name: 'Starter',
      slug: 'starter',
      subtitle: 'For small businesses building their search foundation',
      description: 'Essential technical fixes, keyword research, and core on-page optimization to start gaining organic traction.',
      price: 13999,
      currency: 'INR',
      currencySymbol: '₹',
      billingPeriod: '/ month',
      customLabel: '',
      features: [
        'Initial technical SEO audit',
        'Keyword & intent research (up to 15 pages)',
        'On-page metadata & heading optimization',
        'Google Business Profile basics',
        'Monthly progress report',
      ],
      comparison: [
        { feature: 'Technical SEO Audit', value: 'Initial' },
        { feature: 'Keyword Research & Mapping', value: 'true' },
        { feature: 'On-Page Optimization', value: 'Up to 15 pages' },
        { feature: 'Content Strategy Roadmap', value: 'false' },
        { feature: 'Local / E-commerce Focus', value: 'Basic' },
        { feature: 'Dedicated Account Lead', value: 'false' },
        { feature: 'Reporting Cadence', value: 'Monthly' },
      ],
      ctaLabel: 'Choose Starter',
      badge: '',
      highlighted: false,
      order: 1,
      status: 'active',
    },
    {
      name: 'Growth',
      slug: 'growth',
      subtitle: 'For growing brands ready to scale organic leads',
      description: 'Comprehensive ongoing SEO combining technical execution, content strategy, authority outreach, and clear reporting.',
      price: 24999,
      currency: 'INR',
      currencySymbol: '₹',
      billingPeriod: '/ month',
      customLabel: '',
      features: [
        'Everything in Starter',
        'Ongoing technical SEO support',
        'Content roadmap & monthly SEO briefs',
        'Local or category page optimization',
        'Ethical off-page authority support',
        'Monthly strategy call & KPI dashboard',
      ],
      comparison: [
        { feature: 'Technical SEO Audit', value: 'Ongoing' },
        { feature: 'Keyword Research & Mapping', value: 'true' },
        { feature: 'On-Page Optimization', value: 'Up to 40 pages' },
        { feature: 'Content Strategy Roadmap', value: 'true' },
        { feature: 'Local / E-commerce Focus', value: 'Included' },
        { feature: 'Dedicated Account Lead', value: 'true' },
        { feature: 'Reporting Cadence', value: 'Bi-weekly + Monthly' },
      ],
      ctaLabel: 'Choose Growth',
      badge: 'Most Popular',
      highlighted: true,
      order: 2,
      status: 'active',
    },
    {
      name: 'Enterprise',
      slug: 'enterprise',
      subtitle: 'Custom scope for multi-location & large websites',
      description: 'Tailored SEO architecture, multi-region campaigns, developer collaboration, and dedicated strategic leadership.',
      price: null,
      currency: 'INR',
      currencySymbol: '₹',
      billingPeriod: '',
      customLabel: 'Custom Quote',
      features: [
        'Based on website size & business goals',
        'Advanced technical & migration strategy',
        'Multi-location or large catalog SEO',
        'Custom content & digital PR workflow',
        'Dedicated SEO strategist & priority support',
      ],
      comparison: [
        { feature: 'Technical SEO Audit', value: 'Continuous' },
        { feature: 'Keyword Research & Mapping', value: 'true' },
        { feature: 'On-Page Optimization', value: 'Custom scope' },
        { feature: 'Content Strategy Roadmap', value: 'true' },
        { feature: 'Local / E-commerce Focus', value: 'Multi-site / Multi-city' },
        { feature: 'Dedicated Account Lead', value: 'true' },
        { feature: 'Reporting Cadence', value: 'Custom Executive' },
      ],
      ctaLabel: 'Request Custom Quote',
      badge: '',
      highlighted: false,
      order: 3,
      status: 'active',
    },
  ];
  for (const plan of pricingSeed) {
    await PricingPlan.findOneAndUpdate({ slug: plan.slug }, plan, { upsert: true });
  }

  // 7. Case Studies (clearly marked isDemo: true)
  const caseStudiesSeed = [
    {
      title: 'How Structured Technical & Content SEO Scales a B2B SaaS Website',
      slug: 'sample-b2b-saas-seo-blueprint',
      client: 'Sample B2B SaaS Scenario (Demo)',
      industry: 'B2B SaaS',
      timeframe: '6 Months',
      challenge: 'Core product landing pages were buried behind thin blog posts, duplicate metadata, and slow mobile load times, leading to stagnant non-branded enquiries.',
      strategy: 'Fixed crawl and canonical issues, rebuilt internal linking around high-intent solution pages, and launched a focused buyer-intent content roadmap.',
      results: [
        'Clear technical crawl health & indexation across target pages (illustrative)',
        'Improved ranking coverage for commercial-intent keyword clusters (illustrative)',
        'Structured monthly enquiry attribution replacing vanity traffic reports',
      ],
      headlineMetric: 'Demo',
      headlineMetricLabel: 'Sample Framework',
      chartData: [
        { month: 'Month 1', traffic: 100 },
        { month: 'Month 2', traffic: 118 },
        { month: 'Month 3', traffic: 142 },
        { month: 'Month 4', traffic: 175 },
        { month: 'Month 5', traffic: 215 },
        { month: 'Month 6', traffic: 260 },
      ],
      imageUrl: '/images/seo-workspace.jpg',
      imageAlt: 'Illustrative organic growth trend chart on laptop',
      isDemo: true,
      featured: true,
      status: 'published',
    },
    {
      title: 'Multi-Location Local SEO Architecture for Healthcare Clinics',
      slug: 'sample-local-healthcare-seo',
      client: 'Sample Clinic Group (Demo)',
      industry: 'Healthcare',
      timeframe: '4 Months',
      challenge: 'Patients searching by neighbourhood could not find consistent clinic addresses, hours, or specialty pages.',
      strategy: 'Built unique local landing pages, aligned Business Profile categories, and standardized directory citations across regions.',
      results: [
        'Unified NAP consistency across primary directories (illustrative)',
        'Dedicated service-area landing pages indexed cleanly (illustrative)',
        'Clear call & appointment tracking workflow established',
      ],
      headlineMetric: 'Demo',
      headlineMetricLabel: 'Sample Framework',
      chartData: [
        { month: 'Month 1', traffic: 60 },
        { month: 'Month 2', traffic: 78 },
        { month: 'Month 3', traffic: 104 },
        { month: 'Month 4', traffic: 138 },
      ],
      imageUrl: '/images/local-seo-map.jpg',
      imageAlt: 'Local SEO clinic map visibility visual',
      isDemo: true,
      featured: false,
      status: 'published',
    },
  ];
  for (const cs of caseStudiesSeed) {
    await CaseStudy.findOneAndUpdate({ slug: cs.slug }, cs, { upsert: true });
  }

  // 8. Testimonials — natural sample reviews (editable in Admin → Testimonials)
  const sampleReviews = [
    {
      name: 'Rohan Malhotra',
      role: 'Co-founder',
      company: 'FinLedger',
      imageUrl: '/images/reviewer-1.svg',
      quote: 'Before working with them, our site barely showed up for the searches our buyers actually typed. About four months in, we started getting steady demo requests every week without raising our ad spend.',
      rating: 5,
      approved: true,
      isDemo: true,
      order: 1,
    },
    {
      name: 'Ananya Nair',
      role: 'Founder',
      company: 'AuraCare Dental',
      imageUrl: '/images/reviewer-2.svg',
      quote: 'Really appreciated how straight-up they are. No confusing reports or big promises—they cleaned up our Google Business listing, fixed our service pages, and now local patients find us right away.',
      rating: 5,
      approved: true,
      isDemo: true,
      order: 2,
    },
    {
      name: 'Karan Verma',
      role: 'Store Owner',
      company: 'Veloce Home',
      imageUrl: '/images/reviewer-3.svg',
      quote: 'Our Shopify store was slow and half our collections weren’t even ranking. Their team fixed the technical mess, tuned our Shopping ads, and sales from Google finally started moving in the right direction.',
      rating: 5,
      approved: true,
      isDemo: true,
      order: 3,
    },
    {
      name: 'Priya Sharma',
      role: 'Marketing Lead',
      company: 'NorthStar Realty',
      imageUrl: '/images/reviewer-4.svg',
      quote: 'Honestly the easiest team we’ve worked with. Every Monday we know what’s going live, our site feels much faster, and our lead quality from both search and Instagram ads has improved noticeably.',
      rating: 5,
      approved: true,
      isDemo: true,
      order: 4,
    },
  ];
  await Testimonial.deleteMany({});
  await Testimonial.insertMany(sampleReviews);

  // 9. Team Members (editable placeholder roster)
  const existingTeam = await TeamMember.countDocuments();
  if (existingTeam === 0) {
    await TeamMember.insertMany([
      {
        name: 'Strategy Lead',
        role: 'Founder & SEO Lead',
        specialty: 'Search Strategy & Growth Roadmaps',
        bio: 'Update this profile in Admin → Team Members with your real team member name, photo, and bio.',
        imageUrl: '/images/hero-strategist.jpg',
        order: 1,
        active: true,
      },
      {
        name: 'Technical Specialist',
        role: 'Technical SEO Specialist',
        specialty: 'Crawling, Performance & Architecture',
        bio: 'Partners closely with developers to resolve indexing, Core Web Vitals, and structured data challenges.',
        imageUrl: '/images/seo-workspace.jpg',
        order: 2,
        active: true,
      },
      {
        name: 'Content Strategist',
        role: 'Content & On-Page Lead',
        specialty: 'Search Intent & Editorial Hubs',
        bio: 'Builds keyword maps, content briefs, and refresh workflows tied directly to buyer intent.',
        imageUrl: '/images/agency-team.jpg',
        order: 3,
        active: true,
      },
    ]);
  }

  // 10. FAQs
  const existingFaqs = await FAQ.countDocuments();
  if (existingFaqs === 0) {
    await FAQ.insertMany([
      {
        question: 'How long does SEO take to show measurable results?',
        answer: 'Technical fixes and on-page improvements can begin showing crawl and ranking movement within weeks, while compounding organic traffic and enquiry growth typically builds over 3 to 6 months depending on competition and site history.',
        page: 'home',
        order: 1,
      },
      {
        question: 'What is included in a free initial SEO audit?',
        answer: 'Our team manually reviews your website’s key technical signals, on-page structure, mobile usability, and immediate visibility opportunities—and shares practical next steps. It is not an automated instant score.',
        page: 'home',
        order: 2,
      },
      {
        question: 'Do you guarantee #1 rankings on Google?',
        answer: 'No ethical SEO agency can guarantee specific rankings because search algorithms evolve continuously. Instead, we guarantee transparent strategy, proven best practices, and honest reporting focused on qualified business growth.',
        page: 'home',
        order: 3,
      },
      {
        question: 'Can you work with our existing development team?',
        answer: 'Yes. We provide clear, developer-ready technical recommendations, collaborate directly over email or calls, and verify every deployed change with a follow-up crawl.',
        page: 'home',
        order: 4,
      },
      {
        question: 'How do you report results?',
        answer: 'You receive clear monthly reports covering search visibility, priority work completed, organic enquiry trends, and the roadmap for the next 30 days—with zero confusing jargon.',
        page: 'home',
        order: 5,
      },
      {
        question: 'Can I change my SEO plan later?',
        answer: 'Yes. You can upgrade, adjust scope, or move to a custom retainer as your website and business priorities grow.',
        page: 'pricing',
        order: 6,
      },
      {
        question: 'Is content creation included in every plan?',
        answer: 'Starter focuses on on-page optimization and keyword mapping. Growth adds a content roadmap and SEO briefs, and custom copywriting can be scoped as an add-on or inside an Enterprise plan.',
        page: 'pricing',
        order: 7,
      },
      {
        question: 'What happens after I submit the contact form?',
        answer: 'Your enquiry is saved securely for our team. For free audit requests, we review your website URL and follow up within 1–2 business days with honest observations and suggested next steps.',
        page: 'contact',
        order: 8,
      },
      {
        question: 'How often do you publish new SEO guides and articles?',
        answer: 'We regularly publish practical guides across technical SEO, local search, content strategy, e-commerce growth, and paid acquisition based on real questions from growing businesses.',
        page: 'blog',
        order: 1,
      },
      {
        question: 'Can I apply these SEO strategies to my own website?',
        answer: 'Yes. Every article is written in clear, step-by-step language so business owners and marketing teams can apply the checklists directly or use them to review their current agency work.',
        page: 'blog',
        order: 2,
      },
      {
        question: 'How long does it take to see results from technical and content SEO?',
        answer: 'Technical fixes and Google Business Profile updates often show early improvements within 4 to 8 weeks, while competitive keyword rankings and compounding organic leads typically build over 3 to 6 months.',
        page: 'blog',
        order: 3,
      },
      {
        question: 'Do your guides cover local SEO, e-commerce, and paid ads?',
        answer: 'Yes. Alongside organic SEO, our blog covers local map rankings, Shopify and e-commerce optimization, conversion improvements, and how to pair SEO with Google Ads and Meta Ads.',
        page: 'blog',
        order: 4,
      },
      {
        question: 'Can your team audit my site and implement these recommendations?',
        answer: 'Of course. Request a free SEO audit from our contact page and we will review your website, highlight priority issues, and share a clear action plan tailored to your business goals.',
        page: 'blog',
        order: 5,
      },
    ]);
  }

  // 11. Pages (CMS structured sections matching Semrush-inspired homepage wireframe)
  const pagesSeed = [
    {
      slug: 'home',
      title: 'Home',
      sections: [
        {
          key: 'hero',
          type: 'hero',
          order: 1,
          enabled: true,
          data: {
            eyebrow: 'Full-Service SEO & Organic Growth Agency',
            headingLine1: 'Get discovered.',
            headingLine2: 'Turn clicks into',
            headingHighlight: 'customers.',
            description:
              'We pair technical SEO precision, search-intent content, and conversion-focused reporting so your business wins top rankings and turns organic visitors into paying customers.',
            primaryCTA: { label: 'Get Free SEO Audit', target: '/contact?type=seo_audit' },
            secondaryCTA: { label: 'Explore Services', target: 'services' },
            showAuditInput: true,
            auditInputPlaceholder: 'Enter your website URL (e.g. yoursite.com)',
          },
        },
        {
          key: 'proofStats',
          type: 'proofStats',
          order: 2,
          enabled: true,
          data: {
            items: [
              { value: '120+', label: 'Clients Acquired' },
              { value: '450+', label: 'SEO Audits Delivered' },
              { value: '4', label: 'Core Growth Pillars' },
              { value: '92%', label: 'Client Retention' },
            ],
          },
        },
        {
          key: 'howWeDo',
          type: 'howWeDo',
          order: 2,
          enabled: true,
          data: {
            eyebrow: 'How We Execute',
            heading: 'Watch How We Turn Search Data Into Real Revenue',
            description:
              'No black-box retainers or vanity traffic reports. We audit your technical foundation, map buyer-intent demand, ship high-impact improvements alongside your team, and measure every enquiry.',
            videoUrl: '/videos/Untitled_Scene_12-29_10_33_03_20261229160635.mp4',
            videoTitle: 'Client Results & SEO Growth Walkthrough',
            videoCaption: 'Add a YouTube, Vimeo, or MP4 video URL anytime in Admin → Website Content → Home.',
            posterImageUrl: '/images/seo-workspace.jpg',
            highlights: [
              { title: 'Technical Precision', desc: 'Clean crawling, indexing, speed, and schema built for modern search.' },
              { title: 'Buyer-Intent Content', desc: 'Pages engineered to capture ready-to-buy queries, not empty clicks.' },
              { title: 'Transparent Reporting', desc: 'Clear monthly walkthroughs connecting SEO work directly to leads.' },
            ],
          },
        },
        {
          key: 'servicesHeader',
          type: 'servicesHeader',
          order: 3,
          enabled: true,
          data: {
            eyebrow: 'Our Core Services',
            heading: 'Everything You Need to Own Organic Search',
            subtitle: 'Focused SEO execution across every layer of visibility—technical health, content authority, local maps, and e-commerce scale.',
          },
        },
        {
          key: 'howWeWork',
          type: 'howWeWork',
          order: 4,
          enabled: true,
          data: {
            eyebrow: 'How Do We Work',
            headingLine1: 'Less guesswork.',
            headingLine2: 'More direction.',
            subtitle: 'A clear process to understand your business, identify opportunities and measure progress.',
            steps: [
              {
                title: 'Discover',
                description: 'Understand your website, competitors, audience and existing performance.',
              },
              {
                title: 'Plan',
                description: 'Set priorities and build a roadmap around your business goals.',
              },
              {
                title: 'Execute',
                description: 'Implement SEO, campaigns, content and website improvements.',
              },
              {
                title: 'Improve',
                description: 'Review results, report clearly and refine the next steps.',
              },
            ],
          },
        },
        {
          key: 'reviewsHeader',
          type: 'reviewsHeader',
          order: 5,
          enabled: true,
          data: {
            eyebrow: 'Client Reviews',
            heading: 'Trusted by Growing Brands That Care About Results',
            subtitle: 'What marketing leaders and founders say about working with our SEO team.',
          },
        },
        {
          key: 'finalCta',
          type: 'cta',
          order: 6,
          enabled: true,
          data: {
            heading: 'Ready to get discovered by your next best customers?',
            description: 'Request a free manual SEO audit and get a clear, prioritized action plan—with zero obligation.',
            buttonLabel: 'Get Free SEO Audit',
            buttonLink: '/contact?type=seo_audit',
          },
        },
      ],
      seo: {
        metaTitle: 'SEO Pro | Get Discovered. Turn Clicks Into Customers.',
        metaDescription: 'Data-driven SEO services that improve search visibility, attract qualified traffic, and turn clicks into customers.',
      },
      status: 'published',
    },
    {
      slug: 'about',
      title: 'About Us',
      sections: [
        {
          key: 'hero',
          type: 'hero',
          order: 1,
          enabled: true,
          data: {
            eyebrow: 'About Us',
            heading: 'Meet the People Behind Your Search Strategy.',
            description: 'We partner with businesses to build honest, sustainable organic visibility grounded in technical clarity and useful content.',
            imageUrl: '/images/agency-team.jpg',
          },
        },
        {
          key: 'story',
          type: 'story',
          order: 2,
          enabled: true,
          data: {
            heading: 'Our Story',
            body: 'We started with a simple belief: businesses deserve straightforward SEO advice without vague promises or confusing jargon. Every recommendation we make is prioritized by real business impact and backed by clear reporting.',
            mission: 'To make sustainable organic growth accessible and transparent for ambitious businesses.',
            vision: 'To be a trusted long-term search partner recognized for technical rigor, editorial quality, and honest communication.',
          },
        },
      ],
      seo: {
        metaTitle: 'About Us | SEO Pro',
        metaDescription: 'Learn about our story, mission, values, and approach to transparent SEO.',
      },
      status: 'published',
    },
    {
      slug: 'contact',
      title: 'Contact Us',
      sections: [
        {
          key: 'hero',
          type: 'hero',
          order: 1,
          enabled: true,
          data: {
            eyebrow: 'Contact Us',
            heading: "Let's Grow Your Search Visibility.",
            description: 'Tell us about your website and goals. Request a free manual SEO audit or schedule a consultation—no account required.',
          },
        },
      ],
      seo: {
        metaTitle: 'Contact Us & Free SEO Audit | SEO Pro',
        metaDescription: 'Request a free manual SEO audit or contact our team to discuss your organic growth goals.',
      },
      status: 'published',
    },
    {
      slug: 'locations',
      title: 'Locations',
      sections: [
        {
          key: 'hero',
          type: 'hero',
          order: 1,
          enabled: true,
          data: {
            eyebrow: 'Locations',
            heading: 'Our',
            headingHighlight: 'Services',
            description: 'Choose a service below to view the locations we serve.',
          },
        },
        {
          key: 'faqHeader',
          type: 'faqHeader',
          order: 2,
          enabled: true,
          data: {
            eyebrow: 'Locations FAQ',
            description: 'Answers about how we deliver our services across cities and regions in India.',
          },
        },
        {
          key: 'cta',
          type: 'cta',
          order: 3,
          enabled: true,
          data: {
            heading: "Don't see your",
            headingHighlight: 'city yet?',
            description: 'We deliver remote SEO, ads, and website projects for businesses across India.',
            buttonLabel: 'Get Free SEO Audit',
            buttonLink: '/contact?type=seo_audit',
          },
        },
      ],
      seo: {
        metaTitle: 'Our Services by Location | SEO Agency Discover',
        metaDescription: 'Select a service to explore dedicated locations across India where we deliver SEO, paid ads, website development, and e-commerce growth.',
      },
      status: 'published',
    },
    {
      slug: 'blog',
      title: 'Blog',
      sections: [
        {
          key: 'hero',
          type: 'hero',
          order: 1,
          enabled: true,
          data: {
            eyebrow: 'Our Blogs',
            heading: 'SEO Growth',
            headingHighlight: 'Guides',
            description: 'Practical SEO tips to help you rank higher and get more leads.',
          },
        },
      ],
      seo: {
        metaTitle: 'Our Blogs | SEO Growth Guides',
        metaDescription: 'Practical SEO tips and guides to help you rank higher and get more leads.',
      },
      status: 'published',
    },
  ];
  for (const pg of pagesSeed) {
    await Page.findOneAndUpdate({ slug: pg.slug }, pg, { upsert: true });
  }

  // 11b. Locations (Delhi, Hyderabad, Mumbai)
  const locationsSeed = [
    {
      name: 'Delhi',
      slug: 'delhi',
      state: 'Delhi / NCR',
      cities: 'New Delhi, Noida, Gurugram, Faridabad, Ghaziabad',
      shortDescription: 'Targeted search visibility, paid campaigns, and fast websites built for competitive businesses across Delhi & NCR.',
      description: 'Delhi and the wider NCR region are home to some of India’s most competitive service, healthcare, real estate, B2B, and e-commerce markets. We tailor every campaign around local search intent, regional keyword opportunities, and high-converting landing pages so businesses across New Delhi, Noida, and Gurugram generate qualified enquiries consistently.',
      imageUrl: '/images/location-delhi.jpg',
      highlights: [
        'Local visibility across Delhi, Noida & Gurugram',
        'High-intent regional keyword targeting',
        'Google Business Profile & map pack optimization',
        'Clear monthly reporting tied to real enquiries',
      ],
      order: 1,
      active: true,
      seo: {
        metaTitle: 'SEO & Digital Growth Services in Delhi / NCR | SEO Agency Discover',
        metaDescription: 'Grow qualified enquiries in Delhi, Noida, Gurugram, and NCR with tailored SEO, ads, and website services.',
      },
    },
    {
      name: 'Hyderabad',
      slug: 'hyderabad',
      state: 'Telangana',
      cities: 'HITEC City, Madhapur, Banjara Hills, Jubilee Hills, Secunderabad',
      shortDescription: 'Focused digital growth strategies helping Hyderabad startups, SaaS teams, clinics, and brands win qualified leads.',
      description: 'From fast-growing SaaS and IT firms in HITEC City and Madhapur to established clinics, retail stores, and service providers in Banjara Hills and Secunderabad, Hyderabad demands sharp technical execution and search-focused messaging. We help brands stand out in regional and national searches with transparent, outcome-driven campaigns.',
      imageUrl: '/images/location-hyderabad.jpg',
      highlights: [
        'Tailored for HITEC City, Madhapur & Banjara Hills',
        'Strong focus on B2B SaaS, healthcare & local brands',
        'Technical performance & conversion-focused pages',
        'Direct access to strategists and monthly reviews',
      ],
      order: 2,
      active: true,
      seo: {
        metaTitle: 'SEO & Digital Growth Services in Hyderabad | SEO Agency Discover',
        metaDescription: 'Tailored SEO, performance marketing, and website growth for businesses across Hyderabad, Telangana.',
      },
    },
    {
      name: 'Mumbai',
      slug: 'mumbai',
      state: 'Maharashtra',
      cities: 'Mumbai, Bandra, Andheri, Navi Mumbai, Thane',
      shortDescription: 'Scalable SEO, performance ads, and e-commerce growth designed for ambitious brands across Mumbai and MMR.',
      description: 'Mumbai businesses compete in fast-moving D2C, finance, real estate, hospitality, and professional service categories. We align technical SEO, targeted content, paid acquisition, and responsive web experiences so brands across Mumbai, Navi Mumbai, and Thane turn search traffic into measurable sales and enquiries.',
      imageUrl: '/images/location-mumbai.jpg',
      highlights: [
        'Coverage across Mumbai, Navi Mumbai & Thane',
        'Built for D2C e-commerce, finance & service brands',
        'Search-intent landing pages & conversion tuning',
        'Transparent monthly KPIs and action roadmaps',
      ],
      order: 3,
      active: true,
      seo: {
        metaTitle: 'SEO & Digital Growth Services in Mumbai | SEO Agency Discover',
        metaDescription: 'Reach high-intent customers across Mumbai, Navi Mumbai, and Thane with SEO, ads, and website growth.',
      },
    },
  ];
  for (const loc of locationsSeed) {
    await Location.findOneAndUpdate({ slug: loc.slug }, loc, { upsert: true, new: true });
  }

  // 12. Media records for seeded images
  const mediaSeed = [
    { url: '/images/hero-strategist.jpg', filename: 'hero-strategist.jpg', alt: 'SEO strategist working at laptop', provider: 'local' },
    { url: '/images/agency-team.jpg', filename: 'agency-team.jpg', alt: 'SEO agency team collaborating', provider: 'local' },
    { url: '/images/seo-workspace.jpg', filename: 'seo-workspace.jpg', alt: 'Minimalist SEO workspace with analytics laptop', provider: 'local' },
    { url: '/images/local-seo-map.jpg', filename: 'local-seo-map.jpg', alt: 'Local SEO map pin graphic', provider: 'local' },
  ];
  for (const m of mediaSeed) {
    await Media.findOneAndUpdate({ url: m.url }, m, { upsert: true });
  }

  // 13. Sample Leads (so Admin Dashboard immediately shows realistic workflow)
  const existingLeads = await Lead.countDocuments();
  if (existingLeads === 0) {
    const sampleLeads = await Lead.insertMany([
      {
        name: 'Sample Lead A',
        email: 'lead.a@example.com',
        phone: '+91 98765 00001',
        website: 'https://example-business-a.test',
        serviceId: servicesMap['technical-seo']._id,
        serviceName: 'Technical SEO',
        budget: '25000-50000',
        message: 'Looking for a technical crawl review before our upcoming site redesign.',
        type: 'seo_audit',
        source: 'home',
        status: 'new',
      },
      {
        name: 'Sample Lead B',
        email: 'lead.b@example.com',
        phone: '+91 98765 00002',
        website: 'https://example-business-b.test',
        serviceId: servicesMap['local-seo']._id,
        serviceName: 'Local SEO',
        budget: '10000-25000',
        message: 'Want to improve map visibility across three clinic locations.',
        type: 'seo_audit',
        source: 'services',
        status: 'contacted',
      },
      {
        name: 'Sample Lead C',
        email: 'lead.c@example.com',
        phone: '+91 98765 00003',
        website: 'https://example-store-c.test',
        serviceId: servicesMap['ecommerce-seo']._id,
        serviceName: 'E-commerce SEO',
        planName: 'Growth',
        budget: '25000-50000',
        message: 'Interested in the Growth plan for our online catalog.',
        type: 'consultation',
        source: 'pricing',
        status: 'qualified',
      },
    ]);
    await LeadActivity.create({
      leadId: sampleLeads[1]._id,
      note: 'Sent initial discovery email with audit checklist.',
      statusChange: { from: 'new', to: 'contacted' },
      actor: 'Site Admin',
    });
  }

  console.log('[Seed] All collections seeded successfully.');
  await disconnectDB();
}

runSeed().catch(async (err) => {
  console.error('[Seed Error]', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
