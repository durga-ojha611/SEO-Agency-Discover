import { Router } from 'express';
import mongoose from 'mongoose';
import {
  getPageBySlug,
  getServices,
  getServiceBySlug,
  getPosts,
  getPostBySlug,
  getCategories,
  getPricingPlans,
  getCaseStudies,
  getCaseStudyBySlug,
  getTestimonials,
  getTeam,
  getLocations,
  getLocationBySlug,
  getLocationServicePage,
  getFaqs,
  getPublicSettings,
  submitLead,
} from '../controllers/publicController.js';
import { leadLimiter } from '../middleware/rateLimiters.js';
import { sseHandler } from '../utils/liveEvents.js';

const router = Router();

// Real-time content update stream (public, read-only event names only)
router.get('/events/stream', sseHandler);

// Ensure public content fetches never return stale cached responses
router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  next();
});

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'ok' : 'degraded',
    db: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});
router.get('/pages/:slug', getPageBySlug);
router.get('/services', getServices);
router.get('/services/:slug', getServiceBySlug);
router.get('/posts', getPosts);
router.get('/posts/:slug', getPostBySlug);
router.get('/categories', getCategories);
router.get('/pricing', getPricingPlans);
router.get('/case-studies', getCaseStudies);
router.get('/case-studies/:slug', getCaseStudyBySlug);
router.get('/testimonials', getTestimonials);
router.get('/team', getTeam);
router.get('/locations', getLocations);
router.get('/locations/:slug', getLocationBySlug);
router.get('/location-service-pages/:serviceSlug/:locationSlug', getLocationServicePage);
router.get('/faqs', getFaqs);
router.get('/settings/public', getPublicSettings);
router.post('/leads', leadLimiter, submitLead);

export default router;
