import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import CareerTwin from '../models/CareerTwin.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import {
  mockUsers,
  mockCareerTwins,
  mockJobs,
  mockApplications,
  mockAssessments,
  mockAssessmentResults
} from '../utils/mockStore.js';

dotenv.config();

const seed = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Cannot run seed script without a live MongoDB connection.');
    process.exit(1);
  }

  try {
    console.log('🌱 Seeding LinkedOut MongoDB database...');
    await User.deleteMany({});
    await CareerTwin.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    await Assessment.deleteMany({});
    await AssessmentResult.deleteMany({});

    const userIdMap = new Map();
    for (const u of mockUsers) {
      const created = await User.create({
        name: u.name,
        email: u.email,
        password: 'password123',
        role: u.role,
        avatar: u.avatar
      });
      userIdMap.set(u._id, created._id);
    }

    for (const ct of mockCareerTwins) {
      const mappedUserId = userIdMap.get(ct.userId);
      if (mappedUserId) {
        await CareerTwin.create({
          userId: mappedUserId,
          personal: ct.personal,
          education: ct.education.map(({ _id, ...rest }) => rest),
          skills: ct.skills.map(({ _id, ...rest }) => rest),
          projects: ct.projects.map(({ _id, ...rest }) => rest),
          experience: ct.experience.map(({ _id, ...rest }) => rest),
          certifications: ct.certifications.map(({ _id, ...rest }) => rest),
          preferences: ct.preferences,
          resumeSettings: ct.resumeSettings,
          profileCompletion: ct.profileCompletion
        });
      }
    }

    const recruiterId = userIdMap.get('user_demo_recruiter_01');
    const jobIdMap = new Map();
    for (const j of mockJobs) {
      const { _id, postedDate, ...jobData } = j;
      const createdJob = await Job.create({
        ...jobData,
        postedBy: recruiterId
      });
      jobIdMap.set(_id, createdJob._id);
    }

    for (const app of mockApplications) {
      const mappedUserId = userIdMap.get(app.userId);
      const mappedJobId = jobIdMap.get(app.jobId);
      if (mappedUserId && mappedJobId) {
        await Application.create({
          userId: mappedUserId,
          jobId: mappedJobId,
          status: app.status,
          matchScore: app.matchScore,
          notes: app.notes,
          interviewDate: app.interviewDate,
          resumeSnapshot: app.resumeSnapshot,
          appliedDate: app.appliedDate,
          timeline: app.timeline
        });
      }
    }

    const assessIdMap = new Map();
    for (const a of mockAssessments) {
      const { _id, ...assessData } = a;
      const createdAssess = await Assessment.create(assessData);
      assessIdMap.set(_id, createdAssess._id);
    }

    for (const resItem of mockAssessmentResults) {
      const mappedUserId = userIdMap.get(resItem.userId);
      const mappedAssessId = assessIdMap.get(resItem.assessmentId);
      if (mappedUserId && mappedAssessId) {
        await AssessmentResult.create({
          userId: mappedUserId,
          assessmentId: mappedAssessId,
          skillTag: resItem.skillTag,
          score: resItem.score,
          totalQuestions: resItem.totalQuestions,
          percentage: resItem.percentage,
          passed: resItem.passed,
          durationSeconds: resItem.durationSeconds || 120,
          pointsEarned: resItem.pointsEarned || resItem.percentage,
          takenAt: resItem.takenAt
        });
      }
    }

    console.log('✅ Seed complete! Demo password for seeded accounts: password123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
