import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  Loader2,
  Eye,
  Upload,
  Sparkles,
  Briefcase,
  FileText,
  CreditCard,
  Users,
  Phone,
  MapPin,
  ArrowRight,
  Image as ImageIcon,
} from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';

const PAGE_ORDER = ['home', 'services', 'locations', 'about', 'blog', 'pricing', 'contact'];
const PAGE_PATHS = {
  home: '/',
  services: '/services',
  locations: '/locations',
  about: '/about',
  blog: '/blog',
  pricing: '/pricing',
  contact: '/contact',
};

function getSection(sections, key, fallback = {}) {
  const found = (sections || []).find((s) => (s.key || s.type) === key);
  return found?.data || fallback;
}

function setSection(sections, key, type, order, data) {
  const list = [...(sections || [])];
  const idx = list.findIndex((s) => (s.key || s.type) === key);
  if (idx >= 0) {
    list[idx] = { ...list[idx], data };
  } else {
    list.push({ key, type, order, enabled: true, data });
  }
  return list;
}

function Field({ label, value, onChange, multiline = false, rows = 2, placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold text-[#062450]">{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value || ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field"
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field"
        />
      )}
    </div>
  );
}

function ImageUploadField({ label, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const uploaded = await adminApi.uploadMedia(file, label);
      onChange(uploaded.url);
    } catch (error) {
      setErr(getApiError(error, 'Upload failed'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-[#062450]">{label}</label>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover object-top" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#94A3B8]">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="btn-secondary cursor-pointer py-2 text-xs">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? 'Uploading...' : 'Change Image'}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
          </label>
          {err && <p className="text-[11px] text-red-600">{err}</p>}
        </div>
      </div>
    </div>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div className="border-b border-[#E2E8F0] pb-3">
        <h2 className="text-base font-extrabold text-[#062450]">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-[#64748B]">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export default function PagesManager() {
  const [pages, setPages] = useState([]);
  const [services, setServices] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [sections, setSections] = useState([]);
  const [seo, setSeo] = useState({ metaTitle: '', metaDescription: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      adminApi.listPages().catch(() => []),
      adminApi.list('services').catch(() => []),
      adminApi.list('locations').catch(() => []),
    ])
      .then(([pagesRes, servicesRes, locationsRes]) => {
        const sorted = [...(pagesRes || [])].sort((a, b) => {
          const ai = PAGE_ORDER.indexOf(a.slug);
          const bi = PAGE_ORDER.indexOf(b.slug);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });
        setPages(sorted);
        setServices(servicesRes || []);
        setLocations(locationsRes || []);
        if (sorted[0]) {
          setSelectedId(sorted[0]._id);
          setSections(sorted[0].sections || []);
          setSeo(sorted[0].seo || { metaTitle: '', metaDescription: '' });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const currentPage = pages.find((p) => p._id === selectedId);
  const slug = currentPage?.slug || '';

  const handleSelect = (id) => {
    const p = pages.find((x) => x._id === id);
    if (!p) return;
    setSelectedId(id);
    setSections(p.sections || []);
    setSeo(p.seo || { metaTitle: '', metaDescription: '' });
    setMessage('');
    setError('');
  };

  const patchSection = (key, type, order, patch) => {
    setSections((prev) => {
      const existing = getSection(prev, key, {});
      return setSection(prev, key, type, order, { ...existing, ...patch });
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await adminApi.updatePage(selectedId, { sections, seo });
      setPages((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      setSections(updated.sections || []);
      setMessage(`${currentPage?.title || 'Page'} saved successfully! Refresh the website to see your update.`);
    } catch (err) {
      setError(getApiError(err, 'Failed to save changes.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">Loading website content...</div>;
  }

  // ---------- HOME SECTIONS ----------
  const homeHero = getSection(sections, 'hero', {});
  const proofStats = getSection(sections, 'proofStats', { items: [] });
  const statItems = proofStats.items?.length
    ? proofStats.items
    : [
        { value: '120+', label: 'Clients Acquired' },
        { value: '450+', label: 'SEO Audits Delivered' },
        { value: '4', label: 'Core Growth Pillars' },
        { value: '92%', label: 'Client Retention' },
      ];
  const servicesHeader = getSection(sections, 'servicesHeader', {});
  const howWeWork = getSection(sections, 'howWeWork', { steps: [] });
  const workSteps = howWeWork.steps?.length
    ? howWeWork.steps
    : [
        { title: 'Discover', description: '' },
        { title: 'Plan', description: '' },
        { title: 'Execute', description: '' },
        { title: 'Improve', description: '' },
      ];
  const reviewsHeader = getSection(sections, 'reviewsHeader', {});
  const homeCta = getSection(sections, 'finalCta', {});

  // ---------- SERVICES ----------
  const svcHero = getSection(sections, 'hero', {});
  const svcCta = getSection(sections, 'cta', {});

  // ---------- LOCATIONS ----------
  const locHero = getSection(sections, 'hero', {});
  const locFaqHeader = getSection(sections, 'faqHeader', {});
  const locCta = getSection(sections, 'cta', {});

  // ---------- ABOUT ----------
  const aboutHero = getSection(sections, 'hero', {});
  const aboutStory = getSection(sections, 'story', {});
  const aboutTeamHeader = getSection(sections, 'teamHeader', {});

  // ---------- BLOG ----------
  const blogHero = getSection(sections, 'hero', {});

  // ---------- PRICING ----------
  const priceHero = getSection(sections, 'hero', {});
  const plansHeader = getSection(sections, 'plansHeader', {});
  const compareHeader = getSection(sections, 'compareHeader', {});
  const roadmap = getSection(sections, 'roadmap', { steps: [] });
  const roadmapSteps = roadmap.steps?.length
    ? roadmap.steps
    : [
        { title: 'Audit and Foundation', desc: '', deliverables: '' },
        { title: 'On-Page and Content', desc: '', deliverables: '' },
        { title: 'Authority and Momentum', desc: '', deliverables: '' },
      ];
  const faqHeader = getSection(sections, 'faqHeader', {});
  const priceCta = getSection(sections, 'cta', {});

  // ---------- CONTACT ----------
  const contactHero = getSection(sections, 'hero', {});
  const followUp = getSection(sections, 'followUp', { steps: [] });
  const followSteps = followUp.steps?.length
    ? followUp.steps
    : [
        { timing: 'Same Day', title: 'Manual Website Review', desc: '', points: '' },
        { timing: '24 to 48 Hours', title: 'Clear Written Findings', desc: '', points: '' },
        { timing: 'Optional Call', title: 'Focused Strategy Walkthrough', desc: '', points: '' },
      ];
  const mapHeader = getSection(sections, 'mapHeader', {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">Website Content</h1>
          <p className="text-sm text-[#64748B]">
            Edit headings, text, buttons, and photos visually for every page on your website.
          </p>
        </div>
        {currentPage && (
          <a
            href={PAGE_PATHS[slug] || '/'}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            <Eye className="h-4 w-4" /> Preview {currentPage.title}
          </a>
        )}
      </div>

      {/* Page Tabs */}
      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p._id}
            type="button"
            onClick={() => handleSelect(p._id)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              selectedId === p._id
                ? 'bg-[#062450] text-white'
                : 'border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0086D9] hover:text-[#0086D9]'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* ================= HOME ================= */}
        {slug === 'home' && (
          <>
            <SectionCard title="Hero Section" description="Main headline, tagline, buttons, and collage photos at the top of your homepage.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Headline Line 1" value={homeHero.headingLine1} onChange={(v) => patchSection('hero', 'hero', 1, { headingLine1: v })} />
                <Field label="Headline Line 2" value={homeHero.headingLine2} onChange={(v) => patchSection('hero', 'hero', 1, { headingLine2: v })} />
                <Field label="Highlight Word (Sky Blue)" value={homeHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Tagline / Description" multiline rows={3} value={homeHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Primary Button Text" value={homeHero.primaryLabel} onChange={(v) => patchSection('hero', 'hero', 1, { primaryLabel: v })} />
                <Field label="Secondary Button Text" value={homeHero.secondaryLabel} onChange={(v) => patchSection('hero', 'hero', 1, { secondaryLabel: v })} />
              </div>
              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <ImageUploadField label="Top Left Photo" value={homeHero.imageTop} onChange={(v) => patchSection('hero', 'hero', 1, { imageTop: v })} />
                <ImageUploadField label="Bottom Left Photo" value={homeHero.imageBottom} onChange={(v) => patchSection('hero', 'hero', 1, { imageBottom: v })} />
                <ImageUploadField label="Right Tall Photo" value={homeHero.imageTall} onChange={(v) => patchSection('hero', 'hero', 1, { imageTall: v })} />
              </div>
            </SectionCard>

            <SectionCard title="Proof Stats Bar" description="Four verified agency numbers shown right below the hero.">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statItems.slice(0, 4).map((st, idx) => (
                  <div key={idx} className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0086D9]">Stat {idx + 1}</p>
                    <Field
                      label="Number"
                      value={st.value}
                      onChange={(v) => {
                        const next = [...statItems];
                        next[idx] = { ...next[idx], value: v };
                        patchSection('proofStats', 'proofStats', 2, { items: next });
                      }}
                    />
                    <Field
                      label="Label"
                      value={st.label}
                      onChange={(v) => {
                        const next = [...statItems];
                        next[idx] = { ...next[idx], label: v };
                        patchSection('proofStats', 'proofStats', 2, { items: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Services Section Heading" description="Heading above the 6 service cards on the homepage.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading" value={servicesHeader.heading} onChange={(v) => patchSection('servicesHeader', 'servicesHeader', 3, { heading: v })} />
                <Field label="Highlight Word (Sky Blue)" value={servicesHeader.headingHighlight} onChange={(v) => patchSection('servicesHeader', 'servicesHeader', 3, { headingHighlight: v })} />
              </div>
              <Field label="Subtitle" value={servicesHeader.subtitle} onChange={(v) => patchSection('servicesHeader', 'servicesHeader', 3, { subtitle: v })} />
              <Link to="/admin/services" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] hover:text-[#F77A09]">
                Edit individual service cards in Services Manager <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionCard>

            <SectionCard title="How Do We Work (4 Steps)" description="Process section shown below Why Choose Us.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={howWeWork.eyebrow} onChange={(v) => patchSection('howWeWork', 'howWeWork', 4, { eyebrow: v })} />
                <Field label="Heading Part 1" value={howWeWork.headingLine1} onChange={(v) => patchSection('howWeWork', 'howWeWork', 4, { headingLine1: v })} />
                <Field label="Highlight Part 2" value={howWeWork.headingLine2} onChange={(v) => patchSection('howWeWork', 'howWeWork', 4, { headingLine2: v })} />
              </div>
              <Field label="Subtitle" value={howWeWork.subtitle} onChange={(v) => patchSection('howWeWork', 'howWeWork', 4, { subtitle: v })} />
              <div className="grid gap-4 md:grid-cols-2">
                {workSteps.slice(0, 4).map((st, idx) => (
                  <div key={idx} className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <p className="text-xs font-extrabold text-[#F77A09]">0{idx + 1}</p>
                    <Field
                      label="Step Title"
                      value={st.title}
                      onChange={(v) => {
                        const next = [...workSteps];
                        next[idx] = { ...next[idx], title: v };
                        patchSection('howWeWork', 'howWeWork', 4, { steps: next });
                      }}
                    />
                    <Field
                      label="Description"
                      multiline
                      rows={2}
                      value={st.description}
                      onChange={(v) => {
                        const next = [...workSteps];
                        next[idx] = { ...next[idx], description: v };
                        patchSection('howWeWork', 'howWeWork', 4, { steps: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Client Reviews Heading" description="Heading above the testimonials section.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={reviewsHeader.eyebrow} onChange={(v) => patchSection('reviewsHeader', 'reviewsHeader', 5, { eyebrow: v })} />
                <Field label="Heading" value={reviewsHeader.heading} onChange={(v) => patchSection('reviewsHeader', 'reviewsHeader', 5, { heading: v })} />
                <Field label="Subtitle" value={reviewsHeader.subtitle} onChange={(v) => patchSection('reviewsHeader', 'reviewsHeader', 5, { subtitle: v })} />
              </div>
              <Link to="/admin/testimonials" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] hover:text-[#F77A09]">
                Add or edit client reviews in Testimonials <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionCard>

            <SectionCard title="Bottom Call-to-Action Banner" description="Navy CTA card right above the footer.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading" value={homeCta.heading} onChange={(v) => patchSection('finalCta', 'cta', 6, { heading: v })} />
                <Field label="Highlight Word (Orange)" value={homeCta.headingHighlight} onChange={(v) => patchSection('finalCta', 'cta', 6, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={homeCta.description} onChange={(v) => patchSection('finalCta', 'cta', 6, { description: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Primary Button Label" value={homeCta.primaryLabel} onChange={(v) => patchSection('finalCta', 'cta', 6, { primaryLabel: v })} />
                <Field label="Secondary Button Label" value={homeCta.secondaryLabel} onChange={(v) => patchSection('finalCta', 'cta', 6, { secondaryLabel: v })} />
              </div>
              <ImageUploadField label="Banner Image" value={homeCta.imageUrl} onChange={(v) => patchSection('finalCta', 'cta', 6, { imageUrl: v })} />
            </SectionCard>
          </>
        )}

        {/* ================= SERVICES ================= */}
        {slug === 'services' && (
          <>
            <SectionCard title="Services Page Hero" description="Top centered heading and buttons on /services.">
              <Field label="Orange Label" value={svcHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={svcHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={svcHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={svcHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Primary Button Label" value={svcHero.primaryLabel} onChange={(v) => patchSection('hero', 'hero', 1, { primaryLabel: v })} />
                <Field label="Secondary Button Label" value={svcHero.secondaryLabel} onChange={(v) => patchSection('hero', 'hero', 1, { secondaryLabel: v })} />
              </div>
            </SectionCard>

            <SectionCard title="Each Service Section (All Services)" description="Every service shown on /services and /locations/:serviceSlug is managed visually here.">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((svc) => (
                  <div key={svc._id} className="flex flex-col rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <img
                      src={svc.imageUrl || '/images/seo-workspace.jpg'}
                      alt={svc.title}
                      className="aspect-[16/9] w-full rounded-lg border border-[#E2E8F0] object-cover"
                    />
                    <h3 className="mt-3 text-sm font-extrabold text-[#062450]">{svc.title}</h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs text-[#64748B]">{svc.shortDescription}</p>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <Link to="/admin/services" className="btn-navy text-xs">
                  <Briefcase className="h-4 w-4" /> Edit Each Service (Text, Features & Photos)
                </Link>
              </div>
            </SectionCard>

            <SectionCard title="Bottom Services CTA" description="Compact navy box at the end of /services.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading" value={svcCta.heading} onChange={(v) => patchSection('cta', 'cta', 2, { heading: v })} />
                <Field label="Highlight Word (Orange)" value={svcCta.headingHighlight} onChange={(v) => patchSection('cta', 'cta', 2, { headingHighlight: v })} />
              </div>
              <Field label="Description" value={svcCta.description} onChange={(v) => patchSection('cta', 'cta', 2, { description: v })} />
              <Field label="Button Label" value={svcCta.buttonLabel} onChange={(v) => patchSection('cta', 'cta', 2, { buttonLabel: v })} />
            </SectionCard>
          </>
        )}

        {/* ================= LOCATIONS ================= */}
        {slug === 'locations' && (
          <>
            <SectionCard title="Locations Page Hero" description="Top centered heading shown on /locations.">
              <Field label="Orange Label" value={locHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={locHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={locHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={locHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
            </SectionCard>

            <SectionCard title="City Locations (All Cards)" description="Preview of all locations displayed when a visitor clicks a service. Add, edit, or reorder cities in Locations.">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {locations.map((loc) => (
                  <div key={loc._id} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FAF9F6]">
                    <img
                      src={loc.imageUrl || '/images/local-seo-map.jpg'}
                      alt={loc.name}
                      className="aspect-[16/10] w-full border-b border-[#E2E8F0] object-cover"
                    />
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm font-extrabold text-[#062450]">{loc.name}</span>
                      <span className="text-xs font-medium text-[#64748B]">{loc.state}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/admin/locations" className="btn-navy text-xs">
                  <MapPin className="h-4 w-4" /> Add / Edit City Locations
                </Link>
                <Link to="/admin/location-pages" className="btn-primary text-xs">
                  Edit Each Service × Location Detail Page
                </Link>
                <Link to="/admin/services" className="btn-secondary text-xs">
                  <Briefcase className="h-4 w-4" /> Edit Service Cards
                </Link>
              </div>
            </SectionCard>

            <SectionCard title="Locations FAQ Heading" description="Heading above FAQs added for the Locations page.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Orange Label" value={locFaqHeader.eyebrow} onChange={(v) => patchSection('faqHeader', 'faqHeader', 2, { eyebrow: v })} />
                <Field label="Description" value={locFaqHeader.description} onChange={(v) => patchSection('faqHeader', 'faqHeader', 2, { description: v })} />
              </div>
              <Link to="/admin/faqs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] hover:text-[#F77A09]">
                Manage Locations FAQs <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionCard>

            <SectionCard title="Bottom Locations CTA" description="Compact navy box at the bottom of /locations.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading" value={locCta.heading} onChange={(v) => patchSection('cta', 'cta', 3, { heading: v })} />
                <Field label="Highlight Word (Orange)" value={locCta.headingHighlight} onChange={(v) => patchSection('cta', 'cta', 3, { headingHighlight: v })} />
              </div>
              <Field label="Description" value={locCta.description} onChange={(v) => patchSection('cta', 'cta', 3, { description: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Button Label" value={locCta.buttonLabel} onChange={(v) => patchSection('cta', 'cta', 3, { buttonLabel: v })} />
                <Field label="Button Link" value={locCta.buttonLink} onChange={(v) => patchSection('cta', 'cta', 3, { buttonLink: v })} />
              </div>
            </SectionCard>
          </>
        )}

        {/* ================= ABOUT US ================= */}
        {slug === 'about' && (
          <>
            <SectionCard title="About Us Hero" description="Top white hero section on /about.">
              <Field label="Orange Label" value={aboutHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={aboutHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={aboutHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={aboutHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
              <Field label="Button Label" value={aboutHero.ctaLabel} onChange={(v) => patchSection('hero', 'hero', 1, { ctaLabel: v })} />
              <ImageUploadField label="Hero Photo" value={aboutHero.imageUrl} onChange={(v) => patchSection('hero', 'hero', 1, { imageUrl: v })} />
            </SectionCard>

            <SectionCard title="Our Story, Mission & Vision" description="Editorial story section displayed openly without boxes.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={aboutStory.eyebrow} onChange={(v) => patchSection('story', 'story', 2, { eyebrow: v })} />
                <Field label="Heading Part 1" value={aboutStory.heading} onChange={(v) => patchSection('story', 'story', 2, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={aboutStory.headingHighlight} onChange={(v) => patchSection('story', 'story', 2, { headingHighlight: v })} />
              </div>
              <Field label="Lead Statement" multiline rows={2} value={aboutStory.leadStatement} onChange={(v) => patchSection('story', 'story', 2, { leadStatement: v })} />
              <ImageUploadField label="Story Workspace Photo" value={aboutStory.imageUrl} onChange={(v) => patchSection('story', 'story', 2, { imageUrl: v })} />
              <Field label="Story Paragraph 1" multiline rows={3} value={aboutStory.paragraph1} onChange={(v) => patchSection('story', 'story', 2, { paragraph1: v })} />
              <Field label="Story Paragraph 2" multiline rows={3} value={aboutStory.paragraph2} onChange={(v) => patchSection('story', 'story', 2, { paragraph2: v })} />
              <Field label="Story Paragraph 3" multiline rows={3} value={aboutStory.paragraph3} onChange={(v) => patchSection('story', 'story', 2, { paragraph3: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Our Mission" multiline rows={3} value={aboutStory.mission} onChange={(v) => patchSection('story', 'story', 2, { mission: v })} />
                <Field label="Our Vision" multiline rows={3} value={aboutStory.vision} onChange={(v) => patchSection('story', 'story', 2, { vision: v })} />
              </div>
            </SectionCard>

            <SectionCard title="Team Section Heading" description="Heading above your team profiles.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={aboutTeamHeader.eyebrow} onChange={(v) => patchSection('teamHeader', 'teamHeader', 3, { eyebrow: v })} />
                <Field label="Heading" value={aboutTeamHeader.heading} onChange={(v) => patchSection('teamHeader', 'teamHeader', 3, { heading: v })} />
                <Field label="Highlight Word (Orange)" value={aboutTeamHeader.headingHighlight} onChange={(v) => patchSection('teamHeader', 'teamHeader', 3, { headingHighlight: v })} />
              </div>
              <Link to="/admin/team" className="btn-navy text-xs">
                <Users className="h-4 w-4" /> Edit Team Members (Names, Roles, Photos & Bios)
              </Link>
            </SectionCard>
          </>
        )}

        {/* ================= BLOG ================= */}
        {slug === 'blog' && (
          <>
            <SectionCard title="Blog Page Hero" description="Top centered heading shown above all 5 topic tabs.">
              <Field label="Orange Label" value={blogHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={blogHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={blogHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={blogHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
            </SectionCard>

            <SectionCard title="Manage Articles & Categories" description="Write full multi-paragraph blog posts and manage the 5 visible topic categories.">
              <div className="flex flex-wrap gap-3">
                <Link to="/admin/posts" className="btn-navy text-xs">
                  <FileText className="h-4 w-4" /> Manage Blog Posts
                </Link>
                <Link to="/admin/categories" className="btn-secondary text-xs">
                  Manage Blog Categories
                </Link>
              </div>
            </SectionCard>
          </>
        )}

        {/* ================= PRICING ================= */}
        {slug === 'pricing' && (
          <>
            <SectionCard title="Pricing Hero" description="Top white heading area on /pricing.">
              <Field label="Orange Label" value={priceHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={priceHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={priceHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={priceHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
              <div className="pt-2">
                <Link to="/admin/pricing" className="btn-navy text-xs">
                  <CreditCard className="h-4 w-4" /> Edit Plan Prices & Features
                </Link>
              </div>
            </SectionCard>

            <SectionCard title="Section Headings" description="Headings for Packages and Compare Plans.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Packages Heading" value={plansHeader.heading} onChange={(v) => patchSection('plansHeader', 'plansHeader', 2, { heading: v })} />
                <Field label="Packages Highlight (Orange)" value={plansHeader.headingHighlight} onChange={(v) => patchSection('plansHeader', 'plansHeader', 2, { headingHighlight: v })} />
                <Field label="Compare Orange Label" value={compareHeader.eyebrow} onChange={(v) => patchSection('compareHeader', 'compareHeader', 3, { eyebrow: v })} />
                <Field label="Compare Heading" value={compareHeader.heading} onChange={(v) => patchSection('compareHeader', 'compareHeader', 3, { heading: v })} />
                <Field label="Compare Highlight (Sky Blue)" value={compareHeader.headingHighlight} onChange={(v) => patchSection('compareHeader', 'compareHeader', 3, { headingHighlight: v })} />
                <Field label="Compare Description" value={compareHeader.description} onChange={(v) => patchSection('compareHeader', 'compareHeader', 3, { description: v })} />
              </div>
            </SectionCard>

            <SectionCard title="Your First 90 Days Section" description="Edit the 3 rollout phases shown below the comparison table.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={roadmap.eyebrow} onChange={(v) => patchSection('roadmap', 'roadmap', 4, { eyebrow: v })} />
                <Field label="Heading" value={roadmap.heading} onChange={(v) => patchSection('roadmap', 'roadmap', 4, { heading: v })} />
                <Field label="Highlight Word" value={roadmap.headingHighlight} onChange={(v) => patchSection('roadmap', 'roadmap', 4, { headingHighlight: v })} />
              </div>
              <Field label="Subtitle" value={roadmap.description} onChange={(v) => patchSection('roadmap', 'roadmap', 4, { description: v })} />
              <div className="grid gap-4 lg:grid-cols-3">
                {roadmapSteps.slice(0, 3).map((st, idx) => (
                  <div key={idx} className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <p className="text-sm font-extrabold text-[#0086D9]">0{idx + 1}</p>
                    <Field
                      label="Phase Title"
                      value={st.title}
                      onChange={(v) => {
                        const next = [...roadmapSteps];
                        next[idx] = { ...next[idx], title: v };
                        patchSection('roadmap', 'roadmap', 4, { steps: next });
                      }}
                    />
                    <Field
                      label="Description"
                      multiline
                      rows={2}
                      value={st.desc}
                      onChange={(v) => {
                        const next = [...roadmapSteps];
                        next[idx] = { ...next[idx], desc: v };
                        patchSection('roadmap', 'roadmap', 4, { steps: next });
                      }}
                    />
                    <Field
                      label="Deliverables (one per line)"
                      multiline
                      rows={3}
                      value={st.deliverables}
                      onChange={(v) => {
                        const next = [...roadmapSteps];
                        next[idx] = { ...next[idx], deliverables: v };
                        patchSection('roadmap', 'roadmap', 4, { steps: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Pricing FAQ & Bottom CTA" description="Top label above the FAQ list and the custom quote rectangle CTA.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="FAQ Orange Label" value={faqHeader.eyebrow} onChange={(v) => patchSection('faqHeader', 'faqHeader', 5, { eyebrow: v })} />
                <Field label="FAQ Description" value={faqHeader.description} onChange={(v) => patchSection('faqHeader', 'faqHeader', 5, { description: v })} />
                <Field label="CTA Heading" value={priceCta.heading} onChange={(v) => patchSection('cta', 'cta', 6, { heading: v })} />
                <Field label="CTA Highlight Word (Orange)" value={priceCta.headingHighlight} onChange={(v) => patchSection('cta', 'cta', 6, { headingHighlight: v })} />
                <Field label="CTA Description" value={priceCta.description} onChange={(v) => patchSection('cta', 'cta', 6, { description: v })} />
                <Field label="CTA Button Label" value={priceCta.buttonLabel} onChange={(v) => patchSection('cta', 'cta', 6, { buttonLabel: v })} />
              </div>
              <Link to="/admin/faqs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] hover:text-[#F77A09]">
                Edit Pricing FAQ questions & answers <ArrowRight className="h-4 w-4" />
              </Link>
            </SectionCard>
          </>
        )}

        {/* ================= CONTACT US ================= */}
        {slug === 'contact' && (
          <>
            <SectionCard title="Contact Page Hero & Form Heading" description="Left heading text and form card title on /contact.">
              <Field label="Orange Label" value={contactHero.eyebrow} onChange={(v) => patchSection('hero', 'hero', 1, { eyebrow: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading Part 1" value={contactHero.heading} onChange={(v) => patchSection('hero', 'hero', 1, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={contactHero.headingHighlight} onChange={(v) => patchSection('hero', 'hero', 1, { headingHighlight: v })} />
              </div>
              <Field label="Description" multiline rows={2} value={contactHero.description} onChange={(v) => patchSection('hero', 'hero', 1, { description: v })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Form Heading" value={contactHero.formHeading} onChange={(v) => patchSection('hero', 'hero', 1, { formHeading: v })} />
                <Field label="Form Subtitle" value={contactHero.formSubtitle} onChange={(v) => patchSection('hero', 'hero', 1, { formSubtitle: v })} />
              </div>
              <Link to="/admin/settings" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0086D9] hover:text-[#F77A09]">
                <Phone className="h-4 w-4" /> Edit phone numbers, email & office address in Site Settings
              </Link>
            </SectionCard>

            <SectionCard title="Follow-Up Process (3 Steps)" description="Explains what happens after a visitor submits their enquiry.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={followUp.eyebrow} onChange={(v) => patchSection('followUp', 'followUp', 2, { eyebrow: v })} />
                <Field label="Heading Part 1" value={followUp.heading} onChange={(v) => patchSection('followUp', 'followUp', 2, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={followUp.headingHighlight} onChange={(v) => patchSection('followUp', 'followUp', 2, { headingHighlight: v })} />
              </div>
              <Field label="Subtitle" value={followUp.description} onChange={(v) => patchSection('followUp', 'followUp', 2, { description: v })} />
              <div className="grid gap-4 lg:grid-cols-3">
                {followSteps.slice(0, 3).map((st, idx) => (
                  <div key={idx} className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-4">
                    <p className="text-sm font-extrabold text-[#F77A09]">0{idx + 1}</p>
                    <Field
                      label="Timing Label"
                      value={st.timing}
                      onChange={(v) => {
                        const next = [...followSteps];
                        next[idx] = { ...next[idx], timing: v };
                        patchSection('followUp', 'followUp', 2, { steps: next });
                      }}
                    />
                    <Field
                      label="Title"
                      value={st.title}
                      onChange={(v) => {
                        const next = [...followSteps];
                        next[idx] = { ...next[idx], title: v };
                        patchSection('followUp', 'followUp', 2, { steps: next });
                      }}
                    />
                    <Field
                      label="Description"
                      multiline
                      rows={2}
                      value={st.desc}
                      onChange={(v) => {
                        const next = [...followSteps];
                        next[idx] = { ...next[idx], desc: v };
                        patchSection('followUp', 'followUp', 2, { steps: next });
                      }}
                    />
                    <Field
                      label="Points (one per line)"
                      multiline
                      rows={3}
                      value={st.points}
                      onChange={(v) => {
                        const next = [...followSteps];
                        next[idx] = { ...next[idx], points: v };
                        patchSection('followUp', 'followUp', 2, { steps: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Google Maps Location Heading" description="Heading above the embedded map (update the office address inside Site Settings).">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Orange Label" value={mapHeader.eyebrow} onChange={(v) => patchSection('mapHeader', 'mapHeader', 3, { eyebrow: v })} />
                <Field label="Heading Part 1" value={mapHeader.heading} onChange={(v) => patchSection('mapHeader', 'mapHeader', 3, { heading: v })} />
                <Field label="Highlight Part 2 (Sky Blue)" value={mapHeader.headingHighlight} onChange={(v) => patchSection('mapHeader', 'mapHeader', 3, { headingHighlight: v })} />
              </div>
            </SectionCard>
          </>
        )}

        {/* SEO Metadata (Friendly Visual Fields, No Code) */}
        <SectionCard title="Search Engine Preview (SEO)" description="Controls how this page appears in Google search results.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Page Title" value={seo.metaTitle} onChange={(v) => setSeo({ ...seo, metaTitle: v })} />
            <Field label="Short Description" value={seo.metaDescription} onChange={(v) => setSeo({ ...seo, metaDescription: v })} />
          </div>
        </SectionCard>

        {/* Sticky Save Bar */}
        <div className="sticky bottom-4 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#F77A09] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#DF6C06] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : `Save ${currentPage?.title || 'Page'} Changes`}
          </button>
        </div>
      </form>
    </div>
  );
}
