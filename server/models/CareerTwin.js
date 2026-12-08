import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema({
  institution: { type: String, default: '' },
  degree: { type: String, default: '' },
  fieldOfStudy: { type: String, default: '' },
  startYear: { type: String, default: '' },
  endYear: { type: String, default: '' },
  grade: { type: String, default: '' },
  activities: { type: String, default: '' }
});

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Languages', 'Frameworks', 'Databases', 'Tools', 'Soft Skills', 'Other'],
    default: 'Languages'
  },
  proficiency: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Intermediate'
  },
  verified: { type: Boolean, default: false },
  verifiedScore: { type: Number, default: 0 }
});

const projectSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  technologies: [{ type: String }],
  liveUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
  highlights: [{ type: String }],
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' }
});

const experienceSchema = new mongoose.Schema({
  role: { type: String, default: '' },
  company: { type: String, default: '' },
  location: { type: String, default: '' },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Internship', 'Freelance'], default: 'Internship' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  isCurrent: { type: Boolean, default: false },
  responsibilities: [{ type: String }]
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  issuer: { type: String, default: '' },
  issueDate: { type: String, default: '' },
  credentialUrl: { type: String, default: '' }
});

const careerTwinSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    personal: {
      fullName: { type: String, default: '' },
      headline: { type: String, default: '' },
      bio: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedIn: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' }
    },
    education: [educationSchema],
    skills: [skillSchema],
    projects: [projectSchema],
    experience: [experienceSchema],
    certifications: [certificationSchema],
    preferences: {
      targetRoles: [{ type: String }],
      preferredLocations: [{ type: String }],
      jobTypes: [{ type: String, enum: ['Remote', 'Hybrid', 'On-site'] }],
      expectedSalary: { type: String, default: '' },
      noticePeriod: { type: String, default: 'Immediate' }
    },
    resumeSettings: {
      preferredTemplate: {
        type: String,
        enum: ['modern', 'professional', 'creative'],
        default: 'modern'
      },
      customSummary: { type: String, default: '' },
      achievements: [{ type: String }]
    },
    profileCompletion: {
      type: Number,
      default: 20
    }
  },
  {
    timestamps: true
  }
);

// Calculate profile completion score
careerTwinSchema.methods.calculateCompletion = function () {
  let score = 0;
  if (this.personal?.fullName && this.personal?.headline && this.personal?.bio) score += 20;
  if (this.education && this.education.length > 0) score += 20;
  if (this.skills && this.skills.length >= 3) score += 20;
  if (this.projects && this.projects.length >= 1) score += 20;
  if (this.experience && this.experience.length >= 1) score += 10;
  if (this.preferences?.targetRoles?.length > 0) score += 10;
  this.profileCompletion = Math.min(100, score);
  return this.profileCompletion;
};

const CareerTwin = mongoose.models.CareerTwin || mongoose.model('CareerTwin', careerTwinSchema);
export default CareerTwin;
