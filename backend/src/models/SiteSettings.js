import mongoose from 'mongoose';

const navItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    path: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    isDropdown: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    brandName: { type: String, default: 'SEO Pro', trim: true },
    tagline: { type: String, default: 'SEO strategies for sustainable business growth.', trim: true },
    logo: {
      url: { type: String, default: '' },
      alt: { type: String, default: 'SEO Pro Logo' },
    },
    navbar: {
      links: { type: [navItemSchema], default: [] },
      ctaLabel: { type: String, default: 'Get Free SEO Audit' },
      ctaLink: { type: String, default: '/contact?type=seo_audit' },
    },
    footer: {
      description: { type: String, default: 'Digital Marketing Agency for SEO, Google Ads, Social Media Marketing & Website Development.' },
      quickLinks: {
        type: [{ label: String, path: String }],
        default: [],
      },
      capabilities: {
        type: [{ label: String, path: String }],
        default: [],
      },
      auditCard: {
        eyebrow: { type: String, default: 'FREE CONSULTATION' },
        heading: { type: String, default: 'Claim Your 27-Point Audit.' },
        description: { type: String, default: 'Get a detailed technical teardown of your website errors within 24 hours.' },
        buttonLabel: { type: String, default: 'Get Free Audit' },
        buttonLink: { type: String, default: '/contact' },
        note: { type: String, default: 'Zero Obligation · 24h Turnaround' },
      },
      locationLine: { type: String, default: 'Delhi / NCR, India' },
      creditLabel: { type: String, default: 'The Tech Boat' },
      creditUrl: { type: String, default: 'https://thetechboat.in/' },
      copyrightText: { type: String, default: '© 2026 SEO Agency Discover. All rights reserved.' },
      privacyUrl: { type: String, default: '/contact' },
      termsUrl: { type: String, default: '/contact' },
    },
    contact: {
      email: { type: String, default: 'info@seoagencydiscover.in' },
      phone: { type: String, default: '+91 83970 43288' },
      phone2: { type: String, default: '+91 63976 88794' },
      whatsapp: { type: String, default: '918397043288' },
      whatsappMessage: { type: String, default: 'Hi! I would like to request a free 27-point SEO audit for my website.' },
      address: { type: String, default: 'Delhi / NCR, India' },
      workingHours: { type: String, default: 'Mon – Sat: 9:00 AM – 7:00 PM IST' },
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    defaultSEO: {
      metaTitle: { type: String, default: 'SEO Pro | Full-Service SEO Agency for Sustainable Growth' },
      metaDescription: {
        type: String,
        default: 'We help businesses improve search rankings, attract qualified organic traffic, and generate real enquiries.',
      },
      ogImage: { type: String, default: '/images/hero-strategist.png' },
    },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'siteSettings' }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
