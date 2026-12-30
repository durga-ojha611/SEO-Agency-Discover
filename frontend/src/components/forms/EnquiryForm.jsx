import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { publicApi, getApiError } from '../../services/api';
import { CustomSelect } from './CustomSelect';

const ENQUIRY_TYPE_OPTIONS = [
  { value: 'seo_audit', label: 'Free SEO Audit' },
  { value: 'consultation', label: 'SEO Consultation' },
  { value: 'custom_quote', label: 'Custom Quote' },
  { value: 'general', label: 'General Enquiry' },
];

const BUDGET_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: '10000-25000', label: '₹10,000 to ₹25,000 per month' },
  { value: '25000-50000', label: '₹25,000 to ₹50,000 per month' },
  { value: '50000+', label: '₹50,000+ per month' },
];

const schema = z
  .object({
    name: z.string().trim().min(2, 'Please enter your full name'),
    email: z.string().trim().email('Please enter a valid email address'),
    phone: z.string().trim().optional(),
    website: z.string().trim().optional(),
    serviceId: z.string().optional(),
    planName: z.string().optional(),
    budget: z.string().optional(),
    type: z.enum(['seo_audit', 'consultation', 'general', 'custom_quote']),
    message: z.string().trim().optional(),
    consent: z
      .boolean()
      .refine((v) => v === true, 'Please agree to be contacted regarding your enquiry'),
  })
  .superRefine((val, ctx) => {
    if (val.type === 'seo_audit' && !val.website) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['website'],
        message: 'Please provide your website URL for the free SEO audit',
      });
    }
    if (val.type === 'general' && (!val.message || val.message.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['message'],
        message: 'Please share a brief message about your project',
      });
    }
  });

export function EnquiryForm({
  services = [],
  plans = [],
  defaultType = 'seo_audit',
  defaultPlan = '',
  defaultService = '',
  defaultWebsite = '',
  source = 'contact',
}) {
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      website: defaultWebsite || '',
      serviceId: defaultService || '',
      planName: defaultPlan || '',
      budget: '',
      type: defaultType,
      message: '',
      consent: true,
    },
  });

  useEffect(() => {
    if (defaultType) setValue('type', defaultType);
  }, [defaultType, setValue]);

  useEffect(() => {
    if (defaultPlan) setValue('planName', defaultPlan);
  }, [defaultPlan, setValue]);

  useEffect(() => {
    if (defaultService) setValue('serviceId', defaultService);
  }, [defaultService, setValue]);

  useEffect(() => {
    if (defaultWebsite) setValue('website', defaultWebsite);
  }, [defaultWebsite, setValue]);

  const enquiryType = watch('type');

  const serviceOptions = [
    { value: '', label: 'Select a service' },
    ...services.map((s) => ({ value: s._id, label: s.title })),
  ];

  const planOptions = [
    { value: '', label: 'Not sure yet' },
    ...plans.map((p) => ({ value: p.name, label: p.name })),
  ];

  const onSubmit = async (values) => {
    if (status === 'loading') return;
    setStatus('loading');
    setFeedback('');
    try {
      const selectedService = services.find((s) => s._id === values.serviceId);
      const res = await publicApi.submitLead({
        ...values,
        serviceName: selectedService?.title || '',
        source,
      });
      setStatus('success');
      setFeedback(
        res.message ||
          'Thank you. Your request has been received and our team will follow up within 24 to 48 business hours.'
      );
      reset({
        name: '',
        email: '',
        phone: '',
        website: '',
        serviceId: '',
        planName: '',
        budget: '',
        type: defaultType,
        message: '',
        consent: true,
      });
    } catch (err) {
      setStatus('error');
      setFeedback(getApiError(err, 'Could not submit your enquiry. Please try again.'));
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-[#062450]">Request Received</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#334155]">
          {feedback}
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-6 inline-flex items-center justify-center rounded-full border border-[#062450] bg-white px-6 py-2.5 text-sm font-semibold text-[#062450] transition hover:bg-[#062450] hover:text-white"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {status === 'error' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#062450]">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Your full name"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition hover:border-[#94A3B8] focus:border-[#0086D9] focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
            {...register('name')}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#062450]">
            Email Address *
          </label>
          <input
            type="email"
            placeholder="you@company.com"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition hover:border-[#94A3B8] focus:border-[#0086D9] focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#062450]">
            Phone Number
          </label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition hover:border-[#94A3B8] focus:border-[#0086D9] focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
            {...register('phone')}
          />
        </div>
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <CustomSelect
              id="enquiry-type"
              label="Enquiry Type"
              value={field.value}
              onChange={field.onChange}
              options={ENQUIRY_TYPE_OPTIONS}
              placeholder="Select enquiry type"
              error={errors.type?.message}
            />
          )}
        />
      </div>

      <div>
        <label className="mb-2 block text-[13px] font-semibold text-[#062450]">
          Website URL {enquiryType === 'seo_audit' ? '*' : '(Optional)'}
        </label>
        <input
          type="url"
          placeholder="https://yourwebsite.com"
          className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition hover:border-[#94A3B8] focus:border-[#0086D9] focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
          {...register('website')}
        />
        {errors.website && <p className="mt-1 text-xs text-red-600">{errors.website.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          name="serviceId"
          control={control}
          render={({ field }) => (
            <CustomSelect
              id="service-needed"
              label="Service Needed"
              value={field.value}
              onChange={field.onChange}
              options={serviceOptions}
              placeholder="Select a service"
            />
          )}
        />
        <Controller
          name="planName"
          control={control}
          render={({ field }) => (
            <CustomSelect
              id="package-choice"
              label="Package (Optional)"
              value={field.value}
              onChange={field.onChange}
              options={planOptions}
              placeholder="Not sure yet"
            />
          )}
        />
      </div>

      <Controller
        name="budget"
        control={control}
        render={({ field }) => (
          <CustomSelect
            id="monthly-budget"
            label="Monthly Budget (Optional)"
            value={field.value}
            onChange={field.onChange}
            options={BUDGET_OPTIONS}
            placeholder="Prefer not to say"
          />
        )}
      />

      <div>
        <label className="mb-2 block text-[13px] font-semibold text-[#062450]">
          Project Goals & Message {enquiryType === 'general' ? '*' : ''}
        </label>
        <textarea
          rows={4}
          placeholder="Share your website goals, target locations, or key challenges..."
          className="w-full resize-none rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#062450] placeholder-[#94A3B8] transition hover:border-[#94A3B8] focus:border-[#0086D9] focus:outline-none focus:ring-2 focus:ring-[#0086D9]/15"
          {...register('message')}
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#64748B]">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#0086D9]"
          {...register('consent')}
        />
        <span>I agree to be contacted regarding this enquiry.</span>
      </label>
      {errors.consent && <p className="text-xs text-red-600">{errors.consent.message}</p>}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F77A09] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#DF6C06] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
      >
        {status === 'loading' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Request...
          </>
        ) : (
          <>
            {enquiryType === 'seo_audit' ? 'Request Free SEO Audit' : 'Send Enquiry'}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
