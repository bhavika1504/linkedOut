import CareerTwin from '../models/CareerTwin.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { isDbConnected } from '../config/db.js';
import { isDemoUserId, mockCareerTwins, mockAssessmentResults } from '../utils/mockStore.js';
import { calculateProfileCompletion } from '../utils/matching.js';

const buildEmptyTwin = (user) => ({
  _id: `ct_${Date.now()}`,
  userId: user._id,
  personal: {
    fullName: user.name || '',
    headline: '',
    bio: '',
    email: user.email || '',
    phone: '',
    location: '',
    linkedIn: '',
    github: '',
    portfolio: ''
  },
  education: [],
  skills: [],
  projects: [],
  experience: [],
  certifications: [],
  preferences: {
    targetRoles: [],
    preferredLocations: [],
    jobTypes: ['Remote', 'Hybrid'],
    expectedSalary: '',
    noticePeriod: 'Immediate'
  },
  resumeSettings: {
    preferredTemplate: 'modern',
    customSummary: '',
    achievements: []
  },
  profileCompletion: 0
});

// Single source of truth: derive verified skill flags & scores from passed AssessmentResults
export const syncTwinWithAssessmentResults = async (twin) => {
  if (!twin) return null;
  const userId = twin.userId;

  let results = [];
  if (isDbConnected() && !isDemoUserId(userId)) {
    try {
      results = await AssessmentResult.find({ userId, passed: true }).lean();
    } catch (error) {
      throw error;
    }
  }
  if (!isDbConnected() || isDemoUserId(userId)) {
    results = mockAssessmentResults.filter(
      (r) => String(r.userId) === String(userId) && r.passed
    );
  }

  const bestPassedBySkill = new Map();
  for (const r of results) {
    const key = String(r.skillTag || '').trim().toLowerCase();
    if (!key) continue;
    const prev = bestPassedBySkill.get(key);
    if (!prev || (r.percentage || 0) > prev.percentage) {
      bestPassedBySkill.set(key, { skillTag: r.skillTag, percentage: r.percentage || 0 });
    }
  }

  const skills = Array.isArray(twin.skills) ? twin.skills : [];
  for (const sk of skills) {
    const key = String(sk.name || '').trim().toLowerCase();
    const verifiedRecord = bestPassedBySkill.get(key);
    if (verifiedRecord) {
      sk.verified = true;
      sk.verifiedScore = verifiedRecord.percentage;
      bestPassedBySkill.delete(key);
    } else {
      sk.verified = false;
      sk.verifiedScore = 0;
    }
  }

  // Ensure any passed assessment skill missing from CareerTwin.skills is also present
  for (const remaining of bestPassedBySkill.values()) {
    skills.push({
      _id: `sk_verified_${remaining.skillTag.toLowerCase()}`,
      name: remaining.skillTag,
      category: 'Other',
      proficiency: remaining.percentage >= 90 ? 'Expert' : 'Advanced',
      verified: true,
      verifiedScore: remaining.percentage
    });
  }

  twin.skills = skills;
  return twin;
};

// Helper used by other controllers (jobs, applications, assessments)
export const findCareerTwinByUserId = async (userId) => {
  const uid = String(userId);
  let twin = null;

  if (isDbConnected() && !isDemoUserId(userId)) {
    try {
      twin = await CareerTwin.findOne({ userId });
    } catch (error) {
      throw error;
    }
  }
  if (!twin && (!isDbConnected() || isDemoUserId(userId))) {
    twin = mockCareerTwins.find((t) => String(t.userId) === uid) || null;
  }

  if (twin) {
    await syncTwinWithAssessmentResults(twin);
  }
  return twin;
};

// @desc    Get current user's Career Twin (auto-initializes if missing)
// @route   GET /api/career-twin/me
export const getMyCareerTwin = async (req, res) => {
  try {
    const userId = req.user._id;

    if (isDbConnected() && !isDemoUserId(userId)) {
      try {
        let twin = await CareerTwin.findOne({ userId });
        if (!twin) {
          twin = await CareerTwin.create({
            userId,
            personal: { fullName: req.user.name, email: req.user.email }
          });
        }
        await syncTwinWithAssessmentResults(twin);
        twin.calculateCompletion();
        await twin.save();
        return res.json({ success: true, data: twin });
      } catch (error) {
        throw error;
      }
    }

    let twin = mockCareerTwins.find((t) => String(t.userId) === String(userId));
    if (!twin) {
      twin = buildEmptyTwin(req.user);
      mockCareerTwins.push(twin);
    }
    await syncTwinWithAssessmentResults(twin);
    twin.profileCompletion = calculateProfileCompletion(twin);
    return res.json({ success: true, data: twin });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update current user's Career Twin
// @route   PUT /api/career-twin/me
export const updateMyCareerTwin = async (req, res) => {
  try {
    const userId = req.user._id;
    const allowedFields = [
      'personal',
      'education',
      'skills',
      'projects',
      'experience',
      'certifications',
      'preferences',
      'resumeSettings'
    ];

    if (isDbConnected() && !isDemoUserId(userId)) {
      try {
        let twin = await CareerTwin.findOne({ userId });
        if (!twin) {
          twin = new CareerTwin({ userId });
        }
        for (const field of allowedFields) {
          if (req.body[field] !== undefined) {
            twin[field] = req.body[field];
          }
        }
        await syncTwinWithAssessmentResults(twin);
        twin.calculateCompletion();
        await twin.save();
        return res.json({ success: true, data: twin, message: 'Career Twin updated successfully' });
      } catch (error) {
        throw error;
      }
    }

    let twin = mockCareerTwins.find((t) => String(t.userId) === String(userId));
    if (!twin) {
      twin = buildEmptyTwin(req.user);
      mockCareerTwins.push(twin);
    }

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        twin[field] = req.body[field];
      }
    }
    await syncTwinWithAssessmentResults(twin);
    twin.profileCompletion = calculateProfileCompletion(twin);

    return res.json({ success: true, data: twin, message: 'Career Twin updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a student's Career Twin by userId (for recruiters/admins/self)
// @route   GET /api/career-twin/:userId
export const getCareerTwinByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const isSelf = String(req.user._id) === String(userId);
    if (!isSelf && !['recruiter', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this Career Twin' });
    }

    const twin = await findCareerTwinByUserId(userId);
    if (!twin) {
      return res.status(404).json({ success: false, message: 'Career Twin not found' });
    }

    return res.json({ success: true, data: twin });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
