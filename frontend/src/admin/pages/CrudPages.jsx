import { ResourceCrudPage } from '../components/ResourceCrudPage';

export function ServicesManager() {
  return (
    <ResourceCrudPage
      title="Services"
      subtitle="Create, edit, feature, and reorder SEO services shown across the website."
      resource="services"
      singular="Service"
      columns={[
        { key: 'imageUrl', label: 'Image', render: (s) => <img src={s.imageUrl || '/images/seo-workspace.jpg'} alt={s.title} className="h-11 w-16 rounded-lg border border-[#E2E8F0] object-cover" /> },
        { key: 'title', label: 'Service', render: (s) => <div><p className="font-semibold text-[#062450]">{s.title}</p><p className="text-xs text-[#64748B]">/{s.slug}</p></div> },
        { key: 'featured', label: 'Featured', render: (s) => s.featured ? <span className="rounded-full bg-[#EBF5FC] px-2 py-0.5 text-[11px] font-bold text-[#0086D9]">Yes</span> : 'No' },
        { key: 'order', label: 'Order' },
        { key: 'status', label: 'Status', render: (s) => <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold uppercase text-emerald-700">{s.status}</span> },
      ]}
      emptyItem={{ title: '', slug: '', shortDescription: '', description: '', icon: 'Search', imageUrl: '/images/seo-workspace.jpg', ctaLabel: 'Explore service', features: [], challenges: [], deliverables: [], featured: true, order: 0, status: 'published' }}
      fields={[
        { name: 'title', label: 'Service Title', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'shortDescription', label: 'Short Description (shown on card)', type: 'textarea', rows: 2, required: true },
        { name: 'description', label: 'Full Description (detail page)', type: 'textarea', rows: 4 },
        { name: 'icon', label: 'Icon Name', type: 'select', options: ['Search', 'Code2', 'FileText', 'MapPin', 'ShoppingBag', 'Link2', 'ClipboardCheck', 'BarChart3', 'Globe', 'TrendingUp', 'Megaphone', 'Target', 'Monitor'].map((v) => ({ value: v, label: v })) },
        { name: 'imageUrl', label: 'Service Card Image', type: 'image' },
        { name: 'ctaLabel', label: 'Card Link / Button Label', placeholder: 'Explore service' },
        { name: 'features', label: 'Included Features (one per line)', type: 'lines', rows: 4 },
        { name: 'challenges', label: 'Common Challenges (one per line)', type: 'lines', rows: 3 },
        { name: 'deliverables', label: 'Deliverables (one per line)', type: 'lines', rows: 3 },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'featured', label: 'Feature on Home Page', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }, { value: 'archived', label: 'Archived' }] },
      ]}
    />
  );
}

export function CategoriesManager() {
  return (
    <ResourceCrudPage
      title="Blog Categories"
      subtitle="Organize blog posts into clear SEO topics."
      resource="categories"
      singular="Category"
      columns={[
        { key: 'name', label: 'Name', render: (c) => <span className="font-semibold text-[#062450]">{c.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
      ]}
      emptyItem={{ name: '', slug: '', description: '', status: 'active' }}
      fields={[
        { name: 'name', label: 'Category Name', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
        { name: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'archived', label: 'Archived' }] },
      ]}
    />
  );
}

export function PricingManager() {
  return (
    <ResourceCrudPage
      title="Pricing Plans"
      subtitle="Edit monthly SEO packages, features, badges, and highlight state."
      resource="pricing"
      singular="Plan"
      columns={[
        { key: 'name', label: 'Plan', render: (p) => <span className="font-semibold text-[#062450]">{p.name}</span> },
        { key: 'price', label: 'Price', render: (p) => p.price != null ? `${p.currencySymbol || '₹'}${p.price.toLocaleString('en-IN')} ${p.billingPeriod}` : (p.customLabel || 'Custom') },
        { key: 'highlighted', label: 'Highlighted', render: (p) => p.highlighted ? 'Yes' : 'No' },
        { key: 'status', label: 'Status' },
      ]}
      emptyItem={{ name: '', slug: '', subtitle: '', description: '', price: 14999, currencySymbol: '₹', billingPeriod: '/ month', customLabel: 'Custom Quote', features: [], ctaLabel: 'Choose Plan', badge: '', highlighted: false, order: 0, status: 'active' }}
      fields={[
        { name: 'name', label: 'Plan Name', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'subtitle', label: 'Subtitle' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
        { name: 'price', label: 'Price (leave blank for Custom Quote)', type: 'number' },
        { name: 'currencySymbol', label: 'Currency Symbol' },
        { name: 'billingPeriod', label: 'Billing Period (e.g. / month)' },
        { name: 'customLabel', label: 'Custom Price Label (if price blank)' },
        { name: 'features', label: 'Features (one per line)', type: 'lines', rows: 5 },
        { name: 'ctaLabel', label: 'Button Label' },
        { name: 'badge', label: 'Badge (e.g. Most Popular)' },
        { name: 'order', label: 'Order', type: 'number' },
        { name: 'highlighted', label: 'Highlight with Orange Border', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }] },
      ]}
    />
  );
}

export function CaseStudiesManager() {
  return (
    <ResourceCrudPage
      title="Case Studies"
      subtitle="Select which case study is featured on the homepage and edit project details."
      resource="case-studies"
      singular="Case Study"
      columns={[
        { key: 'title', label: 'Title', render: (c) => <span className="font-semibold text-[#062450]">{c.title}</span> },
        { key: 'industry', label: 'Industry' },
        { key: 'featured', label: 'Featured', render: (c) => c.featured ? <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-[#F77A09]">Featured</span> : 'No' },
        { key: 'status', label: 'Status' },
      ]}
      emptyItem={{ title: '', slug: '', client: '', industry: 'B2B SaaS', timeframe: '6 Months', challenge: '', strategy: '', results: [], imageUrl: '/images/seo-workspace.jpg', isDemo: false, featured: false, status: 'published' }}
      fields={[
        { name: 'title', label: 'Case Study Title', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'client', label: 'Client Name', required: true },
        { name: 'industry', label: 'Industry' },
        { name: 'timeframe', label: 'Timeframe (e.g. 6 Months)' },
        { name: 'challenge', label: 'Challenge', type: 'textarea', rows: 3, required: true },
        { name: 'strategy', label: 'Strategy', type: 'textarea', rows: 3, required: true },
        { name: 'results', label: 'Verified Results (one per line)', type: 'lines', rows: 4 },
        { name: 'imageUrl', label: 'Case Study Image', type: 'image' },
        { name: 'featured', label: 'Feature on Home Page', type: 'checkbox' },
        { name: 'isDemo', label: 'Mark as Demo / Illustrative', type: 'checkbox' },
        { name: 'status', label: 'Status', type: 'select', options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }] },
      ]}
    />
  );
}

export function TestimonialsManager() {
  return (
    <ResourceCrudPage
      title="Testimonials"
      subtitle="Manage approved client quotes displayed on the website."
      resource="testimonials"
      singular="Testimonial"
      columns={[
        { key: 'imageUrl', label: 'Photo', render: (t) => t.imageUrl ? <img src={t.imageUrl} alt={t.name} className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E2E8F0]" /> : <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#062450] text-xs font-bold text-white">{(t.name || 'C').slice(0, 1)}</span> },
        { key: 'name', label: 'Client', render: (t) => <div><p className="font-semibold text-[#062450]">{t.name}</p><p className="text-xs text-[#64748B]">{t.company}</p></div> },
        { key: 'quote', label: 'Quote', render: (t) => <span className="line-clamp-1 max-w-xs text-xs">{t.quote}</span> },
        { key: 'approved', label: 'Approved', render: (t) => t.approved ? 'Yes' : 'Hidden' },
      ]}
      emptyItem={{ name: '', role: '', company: '', quote: '', imageUrl: '', rating: 5, approved: true, isDemo: false, order: 0 }}
      fields={[
        { name: 'name', label: 'Client Name', required: true },
        { name: 'role', label: 'Role / Title' },
        { name: 'company', label: 'Company', required: true },
        { name: 'imageUrl', label: 'Profile Photo', type: 'image' },
        { name: 'quote', label: 'Testimonial Quote', type: 'textarea', rows: 3, required: true },
        { name: 'rating', label: 'Rating (1–5)', type: 'number' },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'approved', label: 'Approved to Display Publicly', type: 'checkbox' },
        { name: 'isDemo', label: 'Mark as Placeholder / Demo', type: 'checkbox' },
      ]}
    />
  );
}

export function TeamManager() {
  return (
    <ResourceCrudPage
      title="Team Members"
      subtitle="Update real team member names, roles, specialties, and portraits for the About Us page."
      resource="team"
      singular="Team Member"
      columns={[
        { key: 'imageUrl', label: 'Photo', render: (m) => <img src={m.imageUrl || '/images/agency-team.jpg'} alt={m.name} className="h-10 w-10 rounded-lg border border-[#E2E8F0] object-cover object-top" /> },
        { key: 'name', label: 'Name', render: (m) => <span className="font-semibold text-[#062450]">{m.name}</span> },
        { key: 'role', label: 'Role' },
        { key: 'order', label: 'Order' },
        { key: 'active', label: 'Active', render: (m) => m.active ? 'Yes' : 'No' },
      ]}
      emptyItem={{ name: '', role: '', specialty: '', bio: '', imageUrl: '/images/agency-team.jpg', active: true, order: 0 }}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'role', label: 'Role / Title', required: true },
        { name: 'specialty', label: 'Specialty' },
        { name: 'bio', label: 'Short Bio', type: 'textarea', rows: 3 },
        { name: 'imageUrl', label: 'Portrait Photo', type: 'image' },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'active', label: 'Visible on About Page', type: 'checkbox' },
      ]}
    />
  );
}

export function LocationsManager() {
  return (
    <ResourceCrudPage
      title="Locations"
      subtitle="Add, edit, reorder, and publish service locations displayed under Locations in the navbar."
      resource="locations"
      singular="Location"
      columns={[
        {
          key: 'imageUrl',
          label: 'Photo',
          render: (l) => (
            <img
              src={l.imageUrl || '/images/local-seo-map.jpg'}
              alt={l.name}
              className="h-11 w-16 rounded-lg border border-[#E2E8F0] object-cover"
            />
          ),
        },
        {
          key: 'name',
          label: 'Location',
          render: (l) => (
            <div>
              <p className="font-semibold text-[#062450]">{l.name}</p>
              <p className="text-xs text-[#64748B]">/{l.slug}</p>
            </div>
          ),
        },
        { key: 'state', label: 'State / Region' },
        { key: 'order', label: 'Order' },
        {
          key: 'active',
          label: 'Active',
          render: (l) =>
            l.active ? (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                Active
              </span>
            ) : (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                Hidden
              </span>
            ),
        },
      ]}
      emptyItem={{
        name: '',
        slug: '',
        state: '',
        cities: '',
        shortDescription: '',
        description: '',
        imageUrl: '/images/local-seo-map.jpg',
        highlights: [],
        order: 0,
        active: true,
      }}
      fields={[
        { name: 'name', label: 'Location Name (e.g. Delhi)', required: true },
        { name: 'slug', label: 'Slug (auto if blank)' },
        { name: 'state', label: 'State / Region (e.g. Delhi / NCR)' },
        { name: 'cities', label: 'Covered Cities / Areas', placeholder: 'New Delhi, Noida, Gurugram' },
        {
          name: 'shortDescription',
          label: 'Short Description (shown on location card)',
          type: 'textarea',
          rows: 2,
          required: true,
        },
        {
          name: 'description',
          label: 'Full Description (shown on location detail page)',
          type: 'textarea',
          rows: 4,
        },
        { name: 'imageUrl', label: 'Location Card Image', type: 'image' },
        {
          name: 'highlights',
          label: 'Local Highlights (one per line)',
          type: 'lines',
          rows: 4,
        },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'active', label: 'Visible on Public Website', type: 'checkbox' },
      ]}
    />
  );
}

export function FaqsManager() {
  return (
    <ResourceCrudPage
      title="FAQs"
      subtitle="Add, edit, and manage FAQs for every page including Home, Services, Locations, About, Blog, Pricing, and Contact."
      resource="faqs"
      singular="FAQ"
      columns={[
        { key: 'question', label: 'Question', render: (f) => <span className="font-semibold text-[#062450]">{f.question}</span> },
        { key: 'page', label: 'Page', render: (f) => <span className="rounded-full bg-[#EBF5FC] px-2 py-0.5 text-[11px] font-bold uppercase text-[#0086D9]">{f.page}</span> },
        { key: 'order', label: 'Order' },
        { key: 'active', label: 'Active', render: (f) => f.active ? 'Yes' : 'No' },
      ]}
      emptyItem={{ question: '', answer: '', page: 'blog', order: 0, active: true }}
      fields={[
        { name: 'question', label: 'Question', required: true },
        { name: 'answer', label: 'Answer', type: 'textarea', rows: 4, required: true },
        {
          name: 'page',
          label: 'Page Placement',
          type: 'select',
          options: [
            { value: 'home', label: 'Home' },
            { value: 'services', label: 'Services' },
            { value: 'locations', label: 'Locations' },
            { value: 'about', label: 'About Us' },
            { value: 'blog', label: 'Blog' },
            { value: 'pricing', label: 'Pricing' },
            { value: 'contact', label: 'Contact Us' },
            { value: 'all', label: 'All Pages' },
          ],
        },
        { name: 'order', label: 'Display Order', type: 'number' },
        { name: 'active', label: 'Active', type: 'checkbox' },
      ]}
    />
  );
}
