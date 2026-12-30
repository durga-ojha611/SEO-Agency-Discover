import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';

const EMPTY_FORM = {
  heroTitle: '',
  heroHighlight: '',
  heroDescription: '',
  overviewEyebrow: '',
  overviewHeading: '',
  overviewParagraph1: '',
  overviewParagraph2: '',
  imageUrl: '',
  features: '',
  highlights: '',
  challenges: '',
  deliverables: '',
  ctaHeading: '',
  ctaDescription: '',
  seo: { metaTitle: '', metaDescription: '' },
};

function toForm(doc) {
  if (!doc) return { ...EMPTY_FORM, seo: { metaTitle: '', metaDescription: '' } };
  return {
    heroTitle: doc.heroTitle || '',
    heroHighlight: doc.heroHighlight || '',
    heroDescription: doc.heroDescription || '',
    overviewEyebrow: doc.overviewEyebrow || '',
    overviewHeading: doc.overviewHeading || '',
    overviewParagraph1: doc.overviewParagraph1 || '',
    overviewParagraph2: doc.overviewParagraph2 || '',
    imageUrl: doc.imageUrl || '',
    features: Array.isArray(doc.features) ? doc.features.join('\n') : '',
    highlights: Array.isArray(doc.highlights) ? doc.highlights.join('\n') : '',
    challenges: Array.isArray(doc.challenges) ? doc.challenges.join('\n') : '',
    deliverables: Array.isArray(doc.deliverables) ? doc.deliverables.join('\n') : '',
    ctaHeading: doc.ctaHeading || '',
    ctaDescription: doc.ctaDescription || '',
    seo: {
      metaTitle: doc.seo?.metaTitle || '',
      metaDescription: doc.seo?.metaDescription || '',
    },
  };
}

function Field({ label, hint, value, onChange, multiline = false, rows = 2, placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold text-[#062450]">{label}</label>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field"
        />
      ) : (
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="input-field"
        />
      )}
      {hint && <p className="mt-1 text-[11px] text-[#64748B]">{hint}</p>}
    </div>
  );
}

export default function LocationPagesManager() {
  const [services, setServices] = useState([]);
  const [locations, setLocations] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [serviceSlug, setServiceSlug] = useState('');
  const [locationSlug, setLocationSlug] = useState('');
  const [form, setForm] = useState(() => toForm(null));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [svcs, locs, pages] = await Promise.all([
        adminApi.list('services').catch(() => []),
        adminApi.list('locations').catch(() => []),
        adminApi.listLocationServicePages().catch(() => []),
      ]);
      setServices(svcs || []);
      setLocations(locs || []);
      setOverrides(pages || []);
      if (svcs?.length && !serviceSlug) setServiceSlug(svcs[0].slug);
      if (locs?.length && !locationSlug) setLocationSlug(locs[0].slug);
    } catch (err) {
      setError(getApiError(err, 'Failed to load location pages.'));
    } finally {
      setLoading(false);
    }
  }, [serviceSlug, locationSlug]);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const overrideMap = useMemo(() => {
    const map = new Map();
    overrides.forEach((doc) => {
      map.set(`${doc.serviceSlug}::${doc.locationSlug}`, doc);
    });
    return map;
  }, [overrides]);

  const currentService = services.find((s) => s.slug === serviceSlug);
  const currentLocation = locations.find((l) => l.slug === locationSlug);
  const currentKey = `${serviceSlug}::${locationSlug}`;
  const currentOverride = overrideMap.get(currentKey) || null;

  useEffect(() => {
    setForm(toForm(currentOverride));
    setMessage('');
    setError('');
  }, [currentKey, currentOverride]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const media = await adminApi.uploadMedia(file, `${currentService?.title || ''} in ${currentLocation?.name || ''}`);
      setForm((prev) => ({ ...prev, imageUrl: media.url }));
    } catch (err) {
      setError(getApiError(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!serviceSlug || !locationSlug) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const saved = await adminApi.saveLocationServicePage(serviceSlug, locationSlug, form);
      setOverrides((prev) => {
        const idx = prev.findIndex((p) => p.serviceSlug === serviceSlug && p.locationSlug === locationSlug);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [...prev, saved];
      });
      setMessage(`Saved custom content for ${currentService?.title} in ${currentLocation?.name}!`);
    } catch (err) {
      setError(getApiError(err, 'Could not save page changes.'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!currentOverride) return;
    if (!window.confirm(`Reset "${currentService?.title} in ${currentLocation?.name}" back to default service & location text?`)) {
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await adminApi.resetLocationServicePage(serviceSlug, locationSlug);
      setOverrides((prev) =>
        prev.filter((p) => !(p.serviceSlug === serviceSlug && p.locationSlug === locationSlug))
      );
      setForm(toForm(null));
      setMessage('Reset to default content.');
    } catch (err) {
      setError(getApiError(err, 'Failed to reset page.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-sm text-[#64748B]">Loading location service pages...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">Location Service Pages</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Customize the exact content shown on each Service × Location detail page (e.g. Local SEO &amp; Google Business in Hyderabad). Blank fields automatically use the default Service or Location text.
          </p>
        </div>
        {serviceSlug && locationSlug && (
          <a
            href={`/locations/${serviceSlug}/${locationSlug}`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-xs"
          >
            View Live Page <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {/* Selector Bar */}
      <div className="grid gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#062450]">Select Service</label>
          <select
            value={serviceSlug}
            onChange={(e) => setServiceSlug(e.target.value)}
            className="input-field"
          >
            {services.map((s) => (
              <option key={s._id} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#062450]">Select Location</label>
          <select
            value={locationSlug}
            onChange={(e) => setLocationSlug(e.target.value)}
            className="input-field"
          >
            {locations.map((l) => (
              <option key={l._id} value={l.slug}>
                {l.name} ({l.state || 'India'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 pb-1">
          {currentOverride ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Customized
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-[#F4F7FB] px-3 py-1.5 text-xs font-bold text-[#64748B]">
              Using Default
            </span>
          )}
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Visual Editor Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero Section */}
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-extrabold text-[#062450]">Hero Section</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              URL: <span className="font-mono text-[#0086D9]">/locations/{serviceSlug}/{locationSlug}</span>
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Heading Part 1 (Navy)"
              value={form.heroTitle}
              placeholder={`${currentService?.title || 'Service'} in`}
              onChange={(v) => setForm((p) => ({ ...p, heroTitle: v }))}
            />
            <Field
              label="Highlight Part 2 (Sky Blue)"
              value={form.heroHighlight}
              placeholder={currentLocation?.name || 'Location'}
              onChange={(v) => setForm((p) => ({ ...p, heroHighlight: v }))}
            />
          </div>
          <Field
            label="Hero Subtitle"
            multiline
            rows={2}
            value={form.heroDescription}
            placeholder={currentLocation?.shortDescription || currentService?.shortDescription || ''}
            onChange={(v) => setForm((p) => ({ ...p, heroDescription: v }))}
          />
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#062450]">Detail Image (optional override)</label>
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] p-3">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
                {form.imageUrl || currentService?.imageUrl ? (
                  <img
                    src={form.imageUrl || currentService?.imageUrl}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#94A3B8]">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploading ? 'Uploading...' : 'Upload Custom Image'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                </label>
                {form.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Use Service Default
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Overview Section */}
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-extrabold text-[#062450]">Service Overview Section</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">Main text block next to the image on the detail page.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Orange Label"
              value={form.overviewEyebrow}
              placeholder="Service Overview"
              onChange={(v) => setForm((p) => ({ ...p, overviewEyebrow: v }))}
            />
            <Field
              label="Overview Heading"
              value={form.overviewHeading}
              placeholder={`Growing Your Business With ${currentService?.title || 'Service'} in ${currentLocation?.name || 'Location'}`}
              onChange={(v) => setForm((p) => ({ ...p, overviewHeading: v }))}
            />
          </div>
          <Field
            label="Overview Paragraph 1"
            multiline
            rows={3}
            value={form.overviewParagraph1}
            placeholder={currentService?.description || currentService?.shortDescription || ''}
            onChange={(v) => setForm((p) => ({ ...p, overviewParagraph1: v }))}
          />
          <Field
            label="Overview Paragraph 2"
            multiline
            rows={3}
            value={form.overviewParagraph2}
            placeholder={currentLocation?.description || ''}
            onChange={(v) => setForm((p) => ({ ...p, overviewParagraph2: v }))}
          />
        </div>

        {/* Lists Section */}
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="text-base font-extrabold text-[#062450]">Bullet Lists (One Item Per Line)</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">Leave any box blank to keep the default bullets from Services / Locations.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Field
              label="What's Included (Core Features)"
              multiline
              rows={5}
              value={form.features}
              placeholder={(currentService?.features || []).join('\n')}
              onChange={(v) => setForm((p) => ({ ...p, features: v }))}
            />
            <Field
              label={`Why Choose Us in ${currentLocation?.name || 'Location'}`}
              multiline
              rows={5}
              value={form.highlights}
              placeholder={(currentLocation?.highlights || []).join('\n')}
              onChange={(v) => setForm((p) => ({ ...p, highlights: v }))}
            />
            <Field
              label={`Common Challenges in ${currentLocation?.name || 'Location'}`}
              multiline
              rows={4}
              value={form.challenges}
              placeholder={(currentService?.challenges || []).join('\n')}
              onChange={(v) => setForm((p) => ({ ...p, challenges: v }))}
            />
            <Field
              label="Key Deliverables"
              multiline
              rows={4}
              value={form.deliverables}
              placeholder={(currentService?.deliverables || []).join('\n')}
              onChange={(v) => setForm((p) => ({ ...p, deliverables: v }))}
            />
          </div>
        </div>

        {/* CTA + SEO */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="border-b border-[#E2E8F0] pb-3 text-base font-extrabold text-[#062450]">
              Bottom CTA Banner
            </h2>
            <Field
              label="CTA Heading"
              value={form.ctaHeading}
              placeholder={`Ready to grow in ${currentLocation?.name || 'Location'}?`}
              onChange={(v) => setForm((p) => ({ ...p, ctaHeading: v }))}
            />
            <Field
              label="CTA Description"
              multiline
              rows={2}
              value={form.ctaDescription}
              placeholder={`Request a tailored ${(currentService?.title || 'service').toLowerCase()} plan for your business goals and budget.`}
              onChange={(v) => setForm((p) => ({ ...p, ctaDescription: v }))}
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="border-b border-[#E2E8F0] pb-3 text-base font-extrabold text-[#062450]">
              SEO Settings
            </h2>
            <Field
              label="Meta Title"
              value={form.seo.metaTitle}
              placeholder={`${currentService?.title || 'Service'} in ${currentLocation?.name || 'Location'} | SEO Agency Discover`}
              onChange={(v) => setForm((p) => ({ ...p, seo: { ...p.seo, metaTitle: v } }))}
            />
            <Field
              label="Meta Description"
              multiline
              rows={2}
              value={form.seo.metaDescription}
              placeholder={currentLocation?.seo?.metaDescription || ''}
              onChange={(v) => setForm((p) => ({ ...p, seo: { ...p.seo, metaDescription: v } }))}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary px-7 py-3">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Page Content'}
          </button>
          {currentOverride && (
            <button type="button" onClick={handleReset} disabled={saving} className="btn-secondary px-5 py-3 text-xs">
              <RotateCcw className="h-4 w-4" /> Reset to Default
            </button>
          )}
        </div>
      </form>

      {/* Quick Matrix of All Customized Pages */}
      {overrides.length > 0 && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="text-base font-extrabold text-[#062450]">Customized Pages ({overrides.length})</h2>
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {overrides.map((doc) => {
              const svc = services.find((s) => s.slug === doc.serviceSlug);
              const loc = locations.find((l) => l.slug === doc.locationSlug);
              return (
                <div key={doc._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-bold text-[#062450]">
                      {svc?.title || doc.serviceSlug} in {loc?.name || doc.locationSlug}
                    </p>
                    <p className="text-xs text-[#64748B]">/locations/{doc.serviceSlug}/{doc.locationSlug}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setServiceSlug(doc.serviceSlug);
                        setLocationSlug(doc.locationSlug);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-xs font-bold text-[#0086D9] hover:text-[#F77A09]"
                    >
                      Edit
                    </button>
                    <a
                      href={`/locations/${doc.serviceSlug}/${doc.locationSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#062450]"
                    >
                      Open <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
