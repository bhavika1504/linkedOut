import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    status: {
      type: String,
      enum: ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
      default: 'Applied'
    },
    matchScore: {
      type: Number,
      default: 0
    },
    notes: {
      type: String,
      default: ''
    },
    interviewDate: {
      type: Date
    },
    resumeSnapshot: {
      template: { type: String, default: 'modern' },
      title: { type: String, default: 'LinkedOut ATS Resume' },
      fullName: { type: String, default: '' },
      headline: { type: String, default: '' },
      summary: { type: String, default: '' },
      achievements: [{ type: String }],
      verifiedSkillsCount: { type: Number, default: 0 },
      attachedAt: { type: Date, default: Date.now }
    },
    timeline: [
      {
        status: { type: String },
        date: { type: Date, default: Date.now },
        notes: { type: String, default: '' }
      }
    ],
    appliedDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate applications for the same job by the same user
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
export default Application;
