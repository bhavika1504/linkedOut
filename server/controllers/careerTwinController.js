import CareerTwin from '../models/CareerTwin.js';
import { isDbConnected } from '../config/db.js';
import { mockCareerTwins } from '../utils/mockStore.js';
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
  profileCompletion: 0
});

// Helper used by other controllers (jobs, applications, assessments)
export const findCareerTwinByUserId = async (userId) => {
  const uid = String(userId);
  if (isDbConnected()) {
    try {
      const twin = await CareerTwin.findOne({ userId });
      if (twin) return twin;
    } catch {
      // Fall back to mockStore if userId is a mock string id
    }
  }
  return mockCareerTwins.find((t) => String(t.userId) === uid) || null;
};

// @desc    Get current user's Career Twin (auto-initializes if missing)
// @route   GET /api/career-twin/me
export const getMyCareerTwin = async (req, res) => {
  try {
    const userId = req.user._id;

    if (isDbConnected()) {
      try {
        let twin = await CareerTwin.findOne({ userId });
        if (!twin) {
          twin = await CareerTwin.create({
            userId,
            personal: { fullName: req.user.name, email: req.user.email }
          });
        }
        twin.calculateCompletion();
        await twin.save();
        return res.json({ success: true, data: twin });
      } catch {
        // Continue to mockStore fallback for demo string IDs
      }
    }

    let twin = mockCareerTwins.find((t) => String(t.userId) === String(userId));
    if (!twin) {
      twin = buildEmptyTwin(req.user);
      mockCareerTwins.push(twin);
    }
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
    const allowedFields = ['personal', 'education', 'skills', 'projects', 'experience', 'certifications', 'preferences'];

    if (isDbConnected()) {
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
        twin.calculateCompletion();
        await twin.save();
        return res.json({ success: true, data: twin, message: 'Career Twin updated successfully' });
      } catch {
        // Fallback for mock demo user ids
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
