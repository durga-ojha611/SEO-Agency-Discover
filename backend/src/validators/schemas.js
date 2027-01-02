import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const changeEmailSchema = z.object({
  newEmail: z.string().trim().toLowerCase().email('Please enter a valid new email address').max(180),
  currentPassword: z.string().min(1, 'Current password is required to change your email'),
});

export const leadCreateSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('A valid email address is required').max(180),
  phone: z.string().trim().max(40).optional().default(''),
  website: z.string().trim().max(300).optional().default(''),
  serviceId: z.string().trim().optional().nullable(),
  serviceName: z.string().trim().max(120).optional().default(''),
  planId: z.string().trim().optional().nullable(),
  planName: z.string().trim().max(120).optional().default(''),
  budget: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().max(2500).optional().default(''),
  type: z.enum(['seo_audit', 'consultation', 'general', 'custom_quote']).default('seo_audit'),
  source: z.string().trim().max(80).optional().default('contact'),
  consent: z.boolean().optional().default(true),
}).superRefine((data, ctx) => {
  if (data.type === 'seo_audit' && !data.website) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['website'],
      message: 'Website URL is required for a free SEO audit request',
    });
  }
  if (data.type === 'general' && (!data.message || data.message.length < 5)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['message'],
      message: 'Please tell us briefly about your project or question',
    });
  }
});

export const leadUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost']).optional(),
});

export const leadActivitySchema = z.object({
  note: z.string().trim().min(1, 'Note cannot be empty').max(2000),
});
