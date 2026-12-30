import mongoose from 'mongoose';

const leadActivitySchema = new mongoose.Schema(
  {
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true, index: true },
    note: { type: String, default: '', trim: true },
    statusChange: {
      from: { type: String, default: '' },
      to: { type: String, default: '' },
    },
    actor: { type: String, default: 'Admin', trim: true },
  },
  { timestamps: true, collection: 'leadActivities' }
);

export const LeadActivity = mongoose.model('LeadActivity', leadActivitySchema);
