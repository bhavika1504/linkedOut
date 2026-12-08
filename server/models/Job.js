import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    logo: { type: String, default: '' },
    location: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote' 
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Contract', 'Part-time'],
      default: 'Full-time'
    },
    salaryRange: { type: String, default: '₹6,00,000 - ₹12,00,000 / yr' },
    experienceLevel: {
      type: String,
      enum: ['Fresher / Entry', '1-3 Years', '3-5 Years', 'Senior (5+ Years)'],
      default: 'Fresher / Entry'
    },
    requiredSkills: [{ type: String, required: true }],
    preferredSkills: [{ type: String }],
    description: { type: String, required: true },
    responsibilities: [{ type: String }],
    eligibilityCriteria: {
      minCgpa: { type: Number, default: 6.0 },
      allowedBranches: [{ type: String, default: ['Computer Science', 'IT', 'ECE', 'Any Graduate'] }],
      graduationYears: [{ type: String, default: ['2024', '2025', '2026', '2027'] }]
    },
    category: {
      type: String,
      default: 'Full Stack Engineering'
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    applicantsCount: {
      type: Number,
      default: 0
    },
    deadline: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);
export default Job;
