import { Router } from 'express';
import { changeEmail, changePassword, login, logout, me } from '../controllers/authController.js';
import * as admin from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { uploadImage, uploadVideo } from '../middleware/upload.js';

const router = Router();

// Auth
router.post('/auth/login', loginLimiter, login);
router.post('/auth/logout', logout);
router.get('/auth/me', requireAdmin, me);
router.post('/auth/change-password', requireAdmin, changePassword);
router.post('/auth/change-email', requireAdmin, changeEmail);

// All routes below require authenticated admin session
router.use(requireAdmin);

router.get('/dashboard', admin.getDashboard);

// Leads
router.get('/leads', admin.listLeads);
router.get('/leads/export', admin.exportLeadsCsv);
router.get('/leads/:id', admin.getLeadDetail);
router.patch('/leads/:id', admin.updateLead);
router.post('/leads/:id/activities', admin.addLeadActivity);

// Pages
router.get('/pages', admin.listPages);
router.patch('/pages/:id', admin.updatePage);

// Services
router.get('/services', admin.listServices);
router.post('/services', admin.createService);
router.patch('/services/:id', admin.updateService);
router.delete('/services/:id', admin.deleteService);

// Posts
router.get('/posts', admin.listPosts);
router.post('/posts', admin.createPost);
router.patch('/posts/:id', admin.updatePost);
router.delete('/posts/:id', admin.deletePost);

// Categories
router.get('/categories', admin.listCategories);
router.post('/categories', admin.createCategory);
router.patch('/categories/:id', admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);

// Pricing
router.get('/pricing', admin.listPricing);
router.post('/pricing', admin.createPricing);
router.patch('/pricing/:id', admin.updatePricing);
router.delete('/pricing/:id', admin.deletePricing);

// Case Studies
router.get('/case-studies', admin.listCaseStudies);
router.post('/case-studies', admin.createCaseStudy);
router.patch('/case-studies/:id', admin.updateCaseStudy);
router.delete('/case-studies/:id', admin.deleteCaseStudy);

// Testimonials
router.get('/testimonials', admin.listTestimonials);
router.post('/testimonials', admin.createTestimonial);
router.patch('/testimonials/:id', admin.updateTestimonial);
router.delete('/testimonials/:id', admin.deleteTestimonial);

// Team
router.get('/team', admin.listTeam);
router.post('/team', admin.createTeam);
router.patch('/team/:id', admin.updateTeam);
router.delete('/team/:id', admin.deleteTeam);

// Locations
router.get('/locations', admin.listLocations);
router.post('/locations', admin.createLocation);
router.patch('/locations/:id', admin.updateLocation);
router.delete('/locations/:id', admin.deleteLocation);

// Location x Service Detail Pages (per-combination visual editor)
router.get('/location-service-pages', admin.listLocationServicePages);
router.put('/location-service-pages/:serviceSlug/:locationSlug', admin.upsertLocationServicePage);
router.delete('/location-service-pages/:serviceSlug/:locationSlug', admin.deleteLocationServicePage);

// FAQs
router.get('/faqs', admin.listFaqs);
router.post('/faqs', admin.createFaq);
router.patch('/faqs/:id', admin.updateFaq);
router.delete('/faqs/:id', admin.deleteFaq);

// Settings
router.get('/settings', admin.getSettings);
router.patch('/settings', admin.updateSettings);

// Media
router.get('/media', admin.listMedia);
router.post('/media', uploadImage.single('file'), admin.uploadMedia);
router.post('/media/video', uploadVideo.single('file'), admin.uploadVideoMedia);
router.delete('/media/:id', admin.deleteMedia);

export default router;
