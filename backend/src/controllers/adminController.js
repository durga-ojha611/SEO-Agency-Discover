import {
  Page,
  Service,
  Post,
  Category,
  PricingPlan,
  Lead,
  LeadActivity,
  CaseStudy,
  Testimonial,
  TeamMember,
  Location,
  LocationServicePage,
  FAQ,
  SiteSettings,
  Media,
} from '../models/index.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { makeSlug } from '../utils/slug.js';
import { sanitizeRichText } from '../utils/sanitize.js';
import { leadActivitySchema, leadUpdateSchema } from '../validators/schemas.js';
import { persistUploadedFile } from '../services/storage.js';
import { broadcastContentUpdate } from '../utils/liveEvents.js';

export const getDashboard = asyncHandler(async (_req, res) => {
  const [
    totalLeads,
    newLeads,
    publishedPosts,
    draftPosts,
    activeServices,
    caseStudiesCount,
    testimonialsCount,
    recentLeads,
    latestPosts,
    leadsByStatus,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'new' }),
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    Service.countDocuments({ status: 'published' }),
    CaseStudy.countDocuments({ status: 'published' }),
    Testimonial.countDocuments({ approved: true }),
    Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
    Post.find()
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 })
      .limit(3)
      .select('-content')
      .lean(),
    Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        totalLeads,
        newLeads,
        publishedPosts,
        draftPosts,
        activeServices,
        caseStudies: caseStudiesCount,
        testimonials: testimonialsCount,
      },
      recentLeads,
      latestPosts,
      leadsByStatus: leadsByStatus.map((item) => ({ status: item._id, count: item.count })),
    },
  });
});

// ---------------- LEADS ----------------
export const listLeads = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.type && req.query.type !== 'all') filter.type = req.query.type;
  if (req.query.search) {
    const q = String(req.query.search).trim().slice(0, 100);
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { website: { $regex: safe, $options: 'i' } },
        { serviceName: { $regex: safe, $options: 'i' } },
      ];
    }
  }
  const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: leads });
});

export const getLeadDetail = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id).lean();
  if (!lead) throw new AppError('Lead not found', 404);
  const activities = await LeadActivity.find({ leadId: lead._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { ...lead, activities } });
});

export const updateLead = asyncHandler(async (req, res) => {
  const parsed = leadUpdateSchema.parse(req.body);
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new AppError('Lead not found', 404);

  const prevStatus = lead.status;
  if (parsed.status && parsed.status !== prevStatus) {
    lead.status = parsed.status;
    await lead.save();
    await LeadActivity.create({
      leadId: lead._id,
      note: `Status updated from ${prevStatus.replace('_', ' ')} to ${parsed.status.replace('_', ' ')}`,
      statusChange: { from: prevStatus, to: parsed.status },
      actor: req.admin.name,
    });
  }

  const activities = await LeadActivity.find({ leadId: lead._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { ...lead.toObject(), activities } });
});

export const addLeadActivity = asyncHandler(async (req, res) => {
  const parsed = leadActivitySchema.parse(req.body);
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new AppError('Lead not found', 404);

  const activity = await LeadActivity.create({
    leadId: lead._id,
    note: parsed.note,
    actor: req.admin.name,
  });

  lead.notesCount = (lead.notesCount || 0) + 1;
  await lead.save();

  res.status(201).json({ success: true, data: activity });
});

export const exportLeadsCsv = asyncHandler(async (_req, res) => {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = ['Name', 'Email', 'Phone', 'Website', 'Service', 'Plan', 'Budget', 'Type', 'Status', 'Date', 'Message'];
  const rows = leads.map((l) =>
    [
      l.name,
      l.email,
      l.phone,
      l.website,
      l.serviceName,
      l.planName,
      l.budget,
      l.type,
      l.status,
      l.createdAt ? new Date(l.createdAt).toISOString() : '',
      l.message,
    ]
      .map(escape)
      .join(',')
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="seo-leads-export.csv"');
  res.send([headers.join(','), ...rows].join('\n'));
});

// ---------------- PAGES ----------------
export const listPages = asyncHandler(async (_req, res) => {
  const pages = await Page.find().sort({ slug: 1 }).lean();
  res.json({ success: true, data: pages });
});

export const updatePage = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) throw new AppError('Page not found', 404);

  const { title, sections, seo, status } = req.body;
  if (title !== undefined) page.title = String(title).trim();
  if (Array.isArray(sections)) {
    page.sections = sections;
    page.markModified('sections');
  }
  if (seo && typeof seo === 'object') page.seo = { ...page.seo, ...seo };
  if (status && ['draft', 'published'].includes(status)) page.status = status;

  await page.save();
  broadcastContentUpdate('pages', { slug: page.slug });
  res.json({ success: true, data: page });
});

// ---------------- SERVICES ----------------
export const listServices = asyncHandler(async (_req, res) => {
  const items = await Service.find().sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createService = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  body.slug = makeSlug(body.slug || body.title);
  if (!body.title || !body.shortDescription) {
    throw new AppError('Title and short description are required.', 400);
  }
  const item = await Service.create(body);
  broadcastContentUpdate('services', { slug: item.slug });
  res.status(201).json({ success: true, data: item });
});

export const updateService = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug) body.slug = makeSlug(body.slug);
  const item = await Service.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Service not found', 404);
  broadcastContentUpdate('services', { slug: item.slug });
  res.json({ success: true, data: item });
});

export const deleteService = asyncHandler(async (req, res) => {
  const item = await Service.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Service not found', 404);
  broadcastContentUpdate('services');
  res.json({ success: true, message: 'Service removed.' });
});

// ---------------- POSTS ----------------
export const listPosts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  const items = await Post.find(filter)
    .populate('categoryId', 'name slug')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, data: items });
});

export const createPost = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.title || !body.excerpt) {
    throw new AppError('Title and excerpt are required.', 400);
  }
  body.slug = makeSlug(body.slug || body.title);
  body.content = sanitizeRichText(body.content || '');
  if (body.categoryId === '') body.categoryId = null;
  if (body.status === 'published' && !body.publishedAt) body.publishedAt = new Date();
  const item = await Post.create(body);
  const populated = await Post.findById(item._id).populate('categoryId', 'name slug').lean();
  broadcastContentUpdate('posts', { slug: populated?.slug });
  res.status(201).json({ success: true, data: populated });
});

export const updatePost = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug) body.slug = makeSlug(body.slug);
  if (body.content !== undefined) body.content = sanitizeRichText(body.content);
  if (body.categoryId === '') body.categoryId = null;
  if (body.status === 'published' && !body.publishedAt) {
    const existing = await Post.findById(req.params.id).select('publishedAt').lean();
    if (existing && !existing.publishedAt) body.publishedAt = new Date();
  }
  const item = await Post.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  }).populate('categoryId', 'name slug');
  if (!item) throw new AppError('Post not found', 404);
  broadcastContentUpdate('posts', { slug: item.slug });
  res.json({ success: true, data: item });
});

export const deletePost = asyncHandler(async (req, res) => {
  const item = await Post.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Post not found', 404);
  broadcastContentUpdate('posts');
  res.json({ success: true, message: 'Post deleted.' });
});

// ---------------- CATEGORIES ----------------
export const listCategories = asyncHandler(async (_req, res) => {
  const items = await Category.find().sort({ name: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createCategory = asyncHandler(async (req, res) => {
  const body = { ...req.body, slug: makeSlug(req.body.slug || req.body.name) };
  const item = await Category.create(body);
  broadcastContentUpdate('categories');
  res.status(201).json({ success: true, data: item });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug || body.name) body.slug = makeSlug(body.slug || body.name);
  const item = await Category.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Category not found', 404);
  broadcastContentUpdate('categories');
  res.json({ success: true, data: item });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const item = await Category.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Category not found', 404);
  broadcastContentUpdate('categories');
  res.json({ success: true, message: 'Category deleted.' });
});

// ---------------- PRICING PLANS ----------------
export const listPricing = asyncHandler(async (_req, res) => {
  const items = await PricingPlan.find().sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createPricing = asyncHandler(async (req, res) => {
  const body = { ...req.body, slug: makeSlug(req.body.slug || req.body.name) };
  const item = await PricingPlan.create(body);
  broadcastContentUpdate('pricing');
  res.status(201).json({ success: true, data: item });
});

export const updatePricing = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug) body.slug = makeSlug(body.slug);
  const item = await PricingPlan.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Pricing plan not found', 404);
  broadcastContentUpdate('pricing');
  res.json({ success: true, data: item });
});

export const deletePricing = asyncHandler(async (req, res) => {
  const item = await PricingPlan.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Pricing plan not found', 404);
  broadcastContentUpdate('pricing');
  res.json({ success: true, message: 'Pricing plan deleted.' });
});

// ---------------- CASE STUDIES ----------------
export const listCaseStudies = asyncHandler(async (_req, res) => {
  const items = await CaseStudy.find().sort({ featured: -1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const createCaseStudy = asyncHandler(async (req, res) => {
  const body = { ...req.body, slug: makeSlug(req.body.slug || req.body.title) };
  if (body.featured) {
    await CaseStudy.updateMany({ featured: true }, { featured: false });
  }
  const item = await CaseStudy.create(body);
  broadcastContentUpdate('case-studies');
  res.status(201).json({ success: true, data: item });
});

export const updateCaseStudy = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug) body.slug = makeSlug(body.slug);
  if (body.featured) {
    await CaseStudy.updateMany({ _id: { $ne: req.params.id }, featured: true }, { featured: false });
  }
  const item = await CaseStudy.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Case study not found', 404);
  broadcastContentUpdate('case-studies');
  res.json({ success: true, data: item });
});

export const deleteCaseStudy = asyncHandler(async (req, res) => {
  const item = await CaseStudy.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Case study not found', 404);
  broadcastContentUpdate('case-studies');
  res.json({ success: true, message: 'Case study deleted.' });
});

// ---------------- TESTIMONIALS ----------------
export const listTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.create(req.body);
  broadcastContentUpdate('testimonials');
  res.status(201).json({ success: true, data: item });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Testimonial not found', 404);
  broadcastContentUpdate('testimonials');
  res.json({ success: true, data: item });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Testimonial not found', 404);
  broadcastContentUpdate('testimonials');
  res.json({ success: true, message: 'Testimonial deleted.' });
});

// ---------------- TEAM MEMBERS ----------------
export const listTeam = asyncHandler(async (_req, res) => {
  const items = await TeamMember.find().sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createTeam = asyncHandler(async (req, res) => {
  const item = await TeamMember.create(req.body);
  broadcastContentUpdate('team');
  res.status(201).json({ success: true, data: item });
});

export const updateTeam = asyncHandler(async (req, res) => {
  const item = await TeamMember.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Team member not found', 404);
  broadcastContentUpdate('team');
  res.json({ success: true, data: item });
});

export const deleteTeam = asyncHandler(async (req, res) => {
  const item = await TeamMember.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Team member not found', 404);
  broadcastContentUpdate('team');
  res.json({ success: true, message: 'Team member deleted.' });
});

// ---------------- LOCATIONS ----------------
export const listLocations = asyncHandler(async (_req, res) => {
  const items = await Location.find().sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createLocation = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.name || !body.shortDescription) {
    throw new AppError('Location name and short description are required.', 400);
  }
  body.slug = makeSlug(body.slug || body.name);
  const item = await Location.create(body);
  broadcastContentUpdate('locations', { slug: item.slug });
  res.status(201).json({ success: true, data: item });
});

export const updateLocation = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.slug) body.slug = makeSlug(body.slug);
  const item = await Location.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Location not found', 404);
  broadcastContentUpdate('locations', { slug: item.slug });
  res.json({ success: true, data: item });
});

export const deleteLocation = asyncHandler(async (req, res) => {
  const item = await Location.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Location not found', 404);
  broadcastContentUpdate('locations');
  res.json({ success: true, message: 'Location deleted.' });
});

// ---------------- LOCATION SERVICE PAGES (PER SERVICE x LOCATION) ----------------
export const listLocationServicePages = asyncHandler(async (_req, res) => {
  const items = await LocationServicePage.find().sort({ serviceSlug: 1, locationSlug: 1 }).lean();
  res.json({ success: true, data: items });
});

export const upsertLocationServicePage = asyncHandler(async (req, res) => {
  const serviceSlug = String(req.params.serviceSlug || '').toLowerCase().trim();
  const locationSlug = String(req.params.locationSlug || '').toLowerCase().trim();
  if (!serviceSlug || !locationSlug) {
    throw new AppError('Service and location slugs are required.', 400);
  }
  const [service, location] = await Promise.all([
    Service.findOne({ slug: serviceSlug }).select('_id').lean(),
    Location.findOne({ slug: locationSlug }).select('_id').lean(),
  ]);
  if (!service || !location) {
    throw new AppError('Matching service or location not found.', 404);
  }
  const body = req.body || {};
  const toList = (val) =>
    Array.isArray(val)
      ? val.map((s) => String(s).trim()).filter(Boolean)
      : typeof val === 'string'
        ? val.split('\n').map((s) => s.trim()).filter(Boolean)
        : [];

  const update = {
    serviceId: service._id,
    locationId: location._id,
    serviceSlug,
    locationSlug,
    heroTitle: String(body.heroTitle || '').trim(),
    heroHighlight: String(body.heroHighlight || '').trim(),
    heroDescription: String(body.heroDescription || '').trim(),
    overviewEyebrow: String(body.overviewEyebrow || '').trim(),
    overviewHeading: String(body.overviewHeading || '').trim(),
    overviewParagraph1: String(body.overviewParagraph1 || '').trim(),
    overviewParagraph2: String(body.overviewParagraph2 || '').trim(),
    imageUrl: String(body.imageUrl || '').trim(),
    features: toList(body.features),
    highlights: toList(body.highlights),
    challenges: toList(body.challenges),
    deliverables: toList(body.deliverables),
    ctaHeading: String(body.ctaHeading || '').trim(),
    ctaDescription: String(body.ctaDescription || '').trim(),
    seo: {
      metaTitle: String(body.seo?.metaTitle || '').trim(),
      metaDescription: String(body.seo?.metaDescription || '').trim(),
    },
  };

  const item = await LocationServicePage.findOneAndUpdate(
    { serviceSlug, locationSlug },
    { $set: update },
    { upsert: true, new: true, runValidators: true }
  );
  broadcastContentUpdate('locationServicePages', { serviceSlug, locationSlug });
  res.json({ success: true, data: item });
});

export const deleteLocationServicePage = asyncHandler(async (req, res) => {
  const serviceSlug = String(req.params.serviceSlug || '').toLowerCase().trim();
  const locationSlug = String(req.params.locationSlug || '').toLowerCase().trim();
  await LocationServicePage.findOneAndDelete({ serviceSlug, locationSlug });
  broadcastContentUpdate('locationServicePages', { serviceSlug, locationSlug });
  res.json({ success: true, message: 'Page reset to default content.' });
});

// ---------------- FAQs ----------------
export const listFaqs = asyncHandler(async (_req, res) => {
  const items = await FAQ.find().sort({ page: 1, order: 1 }).lean();
  res.json({ success: true, data: items });
});

export const createFaq = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.serviceId === '') body.serviceId = null;
  const item = await FAQ.create(body);
  broadcastContentUpdate('faqs');
  res.status(201).json({ success: true, data: item });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.serviceId === '') body.serviceId = null;
  const item = await FAQ.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('FAQ not found', 404);
  broadcastContentUpdate('faqs');
  res.json({ success: true, data: item });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  const item = await FAQ.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('FAQ not found', 404);
  broadcastContentUpdate('faqs');
  res.json({ success: true, message: 'FAQ deleted.' });
});

// ---------------- SETTINGS ----------------
export const getSettings = asyncHandler(async (_req, res) => {
  let settings = await SiteSettings.findOne({ key: 'global' }).lean();
  if (!settings) {
    settings = (await SiteSettings.create({ key: 'global' })).toObject();
  }
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const update = { ...req.body };
  delete update._id;
  delete update.key;
  const settings = await SiteSettings.findOneAndUpdate(
    { key: 'global' },
    { $set: update },
    { new: true, upsert: true, runValidators: true }
  );
  broadcastContentUpdate('settings');
  res.json({ success: true, data: settings });
});

// ---------------- MEDIA ----------------
export const listMedia = asyncHandler(async (_req, res) => {
  const items = await Media.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please attach an image file to upload.', 400);
  const stored = await persistUploadedFile(req.file, 'image');
  const media = await Media.create({
    ...stored,
    alt: req.body.alt || req.file.originalname.replace(/\.[^/.]+$/, ''),
  });
  res.status(201).json({ success: true, data: media });
});

export const uploadVideoMedia = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please attach a video file (MP4, WebM, MOV, or OGG) to upload.', 400);
  const stored = await persistUploadedFile(req.file, 'video');
  const media = await Media.create({
    ...stored,
    alt: req.body.alt || req.file.originalname.replace(/\.[^/.]+$/, ''),
  });
  res.status(201).json({ success: true, data: media });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const item = await Media.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Media item not found', 404);
  res.json({ success: true, message: 'Media record deleted.' });
});
