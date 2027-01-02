import {
  Page,
  Service,
  Post,
  Category,
  PricingPlan,
  CaseStudy,
  Testimonial,
  TeamMember,
  Location,
  LocationServicePage,
  FAQ,
  SiteSettings,
  Lead,
} from '../models/index.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { leadCreateSchema } from '../validators/schemas.js';
import { sendLeadNotification } from '../services/mailer.js';
import mongoose from 'mongoose';

export const getPageBySlug = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug, status: 'published' }).lean();
  if (!page) throw new AppError('Page not found', 404);
  res.json({ success: true, data: page });
});

export const getServices = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (req.query.featured === 'true') filter.featured = true;
  const limit = req.query.limit ? Math.min(Number(req.query.limit), 50) : 50;
  const services = await Service.find(filter).sort({ order: 1, createdAt: 1 }).limit(limit).lean();
  res.json({ success: true, data: services });
});

export const getServiceBySlug = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug, status: 'published' }).lean();
  if (!service) throw new AppError('Service not found', 404);
  const [faqs, related] = await Promise.all([
    FAQ.find({ active: true, $or: [{ serviceId: service._id }, { page: 'services' }] })
      .sort({ order: 1 })
      .limit(8)
      .lean(),
    Service.find({ status: 'published', _id: { $ne: service._id } })
      .sort({ order: 1 })
      .limit(3)
      .lean(),
  ]);
  res.json({ success: true, data: { ...service, faqs, relatedServices: related } });
});

export const getPosts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 30);
  const filter = { status: 'published' };

  if (req.query.category && req.query.category !== 'all') {
    const cat = await Category.findOne({ slug: req.query.category }).lean();
    if (cat) filter.categoryId = cat._id;
    else return res.json({ success: true, data: [], pagination: { page, limit, total: 0, pages: 0 } });
  }

  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.popular === 'true') filter.popular = true;

  if (req.query.search) {
    const q = String(req.query.search).trim().slice(0, 100);
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { excerpt: { $regex: safe, $options: 'i' } },
      ];
    }
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('categoryId', 'name slug')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-content')
      .lean(),
    Post.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: posts,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

export const getPostBySlug = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published' })
    .populate('categoryId', 'name slug')
    .lean();
  if (!post) throw new AppError('Article not found', 404);

  const [relatedPosts, relatedServices] = await Promise.all([
    Post.find({
      status: 'published',
      _id: { $ne: post._id },
      ...(post.categoryId ? { categoryId: post.categoryId._id } : {}),
    })
      .populate('categoryId', 'name slug')
      .sort({ publishedAt: -1 })
      .limit(3)
      .select('-content')
      .lean(),
    Service.find({ status: 'published' }).sort({ order: 1 }).limit(3).lean(),
  ]);

  res.json({ success: true, data: { ...post, relatedPosts, relatedServices } });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ status: 'active' }).sort({ name: 1 }).lean();
  res.json({ success: true, data: categories });
});

export const getPricingPlans = asyncHandler(async (_req, res) => {
  const plans = await PricingPlan.find({ status: 'active' }).sort({ order: 1 }).lean();
  res.json({ success: true, data: plans });
});

export const getCaseStudies = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (req.query.featured === 'true') filter.featured = true;
  const studies = await CaseStudy.find(filter).sort({ featured: -1, createdAt: -1 }).lean();
  res.json({ success: true, data: studies });
});

export const getCaseStudyBySlug = asyncHandler(async (req, res) => {
  const study = await CaseStudy.findOne({ slug: req.params.slug, status: 'published' }).lean();
  if (!study) throw new AppError('Case study not found', 404);
  res.json({ success: true, data: study });
});

export const getTestimonials = asyncHandler(async (_req, res) => {
  const items = await Testimonial.find({ approved: true }).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const getTeam = asyncHandler(async (_req, res) => {
  const members = await TeamMember.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: members });
});

export const getLocations = asyncHandler(async (_req, res) => {
  const locations = await Location.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: locations });
});

export const getLocationBySlug = asyncHandler(async (req, res) => {
  const location = await Location.findOne({ slug: req.params.slug, active: true }).lean();
  if (!location) throw new AppError('Location not found', 404);
  res.json({ success: true, data: location });
});

export const getLocationServicePage = asyncHandler(async (req, res) => {
  const serviceSlug = String(req.params.serviceSlug || '').toLowerCase().trim();
  const locationSlug = String(req.params.locationSlug || '').toLowerCase().trim();
  const page = await LocationServicePage.findOne({ serviceSlug, locationSlug }).lean();
  res.json({ success: true, data: page || null });
});

export const getFaqs = asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (req.query.page && req.query.page !== 'all') {
    filter.page = { $in: [req.query.page, 'all'] };
  }
  const faqs = await FAQ.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  res.json({ success: true, data: faqs });
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  let settings = await SiteSettings.findOne({ key: 'global' }).lean();
  if (!settings) {
    settings = await SiteSettings.create({ key: 'global' });
    settings = settings.toObject();
  }
  const services = await Service.find({ status: 'published' })
    .sort({ order: 1 })
    .select('title slug icon shortDescription')
    .lean();
  res.json({ success: true, data: { ...settings, services } });
});

export const submitLead = asyncHandler(async (req, res) => {
  const parsed = leadCreateSchema.parse(req.body);

  // Deduplicate accidental double-submissions within 30 seconds
  const recentDuplicate = await Lead.findOne({
    email: parsed.email.toLowerCase(),
    type: parsed.type,
    createdAt: { $gte: new Date(Date.now() - 30 * 1000) },
  }).lean();

  if (recentDuplicate) {
    return res.status(200).json({
      success: true,
      duplicate: true,
      message: 'Your enquiry has already been received. Our team will reach out shortly.',
    });
  }

  let serviceId = null;
  let serviceName = parsed.serviceName || '';
  if (parsed.serviceId && mongoose.isValidObjectId(parsed.serviceId)) {
    const svc = await Service.findById(parsed.serviceId).select('title').lean();
    if (svc) {
      serviceId = svc._id;
      serviceName = svc.title;
    }
  }

  let planId = null;
  let planName = parsed.planName || '';
  if (parsed.planId && mongoose.isValidObjectId(parsed.planId)) {
    const plan = await PricingPlan.findById(parsed.planId).select('name').lean();
    if (plan) {
      planId = plan._id;
      planName = plan.name;
    }
  } else if (parsed.planName) {
    const plan = await PricingPlan.findOne({ slug: parsed.planName.toLowerCase() }).select('name').lean();
    if (plan) {
      planId = plan._id;
      planName = plan.name;
    }
  }

  const lead = await Lead.create({
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    website: parsed.website,
    serviceId,
    serviceName,
    planId,
    planName,
    budget: parsed.budget,
    message: parsed.message,
    type: parsed.type,
    source: parsed.source,
    consent: parsed.consent,
    status: 'new',
  });

  // Save before sending notification (never block success on SMTP)
  sendLeadNotification(lead).catch(() => {});

  res.status(201).json({
    success: true,
    message:
      parsed.type === 'seo_audit'
        ? 'Thank you! Your free SEO audit request has been received. Our team will review your website and follow up within 1–2 business days.'
        : 'Thank you for reaching out! Your enquiry has been saved and our team will respond shortly.',
    data: { id: lead._id },
  });
});
