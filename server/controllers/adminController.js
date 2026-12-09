import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Assessment from '../models/Assessment.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { isDbConnected } from '../config/db.js';
import {
  isDemoUserId,
  mockUsers,
  mockJobs,
  mockApplications,
  mockAssessments,
  mockAssessmentResults
} from '../utils/mockStore.js';

// @desc    Admin platform overview (users, jobs, applications, assessments)
// @route   GET /api/admin/overview
export const getAdminOverview = async (req, res) => {
  try {
    const useSeedData = !isDbConnected() || isDemoUserId(req.user._id);
    let users = [];
    let jobs = [];
    let applications = [];
    let assessments = [];
    let resultsCount = 0;

    if (!useSeedData) {
      const [dbUsers, dbJobs, dbApps, dbAssess, dbResCount] = await Promise.all([
        User.find().select('-password -resetPasswordToken -resetPasswordExpires').sort({ createdAt: -1 }).lean(),
        Job.find().sort({ createdAt: -1 }).lean(),
        Application.find().populate('userId', 'name email').populate('jobId', 'title company').sort({ appliedDate: -1 }).lean(),
        Assessment.find().select('title skillTag category difficulty').lean(),
        AssessmentResult.countDocuments()
      ]);
      if (dbUsers.length > 0 || dbJobs.length > 0) {
        users = dbUsers;
        jobs = dbJobs;
        applications = dbApps.map((a) => ({
          ...a,
          applicantName: a.userId?.name || 'Candidate',
          jobTitle: a.jobId?.title || 'Job',
          company: a.jobId?.company || ''
        }));
        assessments = dbAssess;
        resultsCount = dbResCount;
      }
    }

    if (useSeedData) {
      users = mockUsers.map(({ password, resetPasswordToken, resetPasswordExpires, ...rest }) => rest);
      jobs = mockJobs;
      applications = mockApplications.map((a) => {
        const u = mockUsers.find((usr) => String(usr._id) === String(a.userId));
        const j = a.jobDetails || mockJobs.find((jb) => String(jb._id) === String(a.jobId));
        return {
          ...a,
          applicantName: u?.name || 'Candidate',
          jobTitle: j?.title || 'Job',
          company: j?.company || ''
        };
      });
      assessments = mockAssessments.map(({ questions, ...meta }) => ({
        ...meta,
        questionCount: (questions || []).length
      }));
      resultsCount = mockAssessmentResults.length;
    }

    return res.json({
      success: true,
      data: {
        stats: {
          totalUsers: users.length,
          studentsCount: users.filter((u) => u.role === 'student').length,
          recruitersCount: users.filter((u) => u.role === 'recruiter').length,
          totalJobs: jobs.length,
          activeJobs: jobs.filter((j) => j.isActive !== false).length,
          totalApplications: applications.length,
          totalAssessments: assessments.length,
          totalAttempts: resultsCount
        },
        users,
        jobs,
        applications
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role (Admin only)
// @route   PATCH /api/admin/users/:id/role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['student', 'recruiter', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }

    if (isDbConnected()) {
      try {
        const user = await User.findByIdAndUpdate(
          id,
          { role },
          { new: true }
        ).select('-password -resetPasswordToken -resetPasswordExpires');
        if (user) {
          return res.json({ success: true, data: user, message: `Updated ${user.name} to ${role}` });
        }
      } catch {
        // Fallback
      }
    }

    const mockUser = mockUsers.find((u) => String(u._id) === String(id));
    if (!mockUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    mockUser.role = role;
    return res.json({ success: true, data: mockUser, message: `Updated ${mockUser.name} to ${role}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
