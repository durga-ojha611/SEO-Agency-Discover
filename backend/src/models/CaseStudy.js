import mongoose from 'mongoose';

const caseStudySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    client: { type: String, required: true, trim: true },
    industry: { type: String, default: 'B2B SaaS' },
    timeframe: { type: String, default: '6 Months' },
    challenge: { type: String, required: true },
    strategy: { type: String, required: true },
    results: { type: [String], default: [] },
    headlineMetric: { type: String, default: '' },
    headlineMetricLabel: { type: String, default: '' },
    chartData: {
      type: [{ month: String, traffic: Number }],
      default: [],
    },
    imageUrl: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
    isDemo: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published' },
  },
  { timestamps: true, collection: 'caseStudies' }
);

caseStudySchema.index({ status: 1, featured: 1 });

export const CaseStudy = mongoose.model('CaseStudy', caseStudySchema);
