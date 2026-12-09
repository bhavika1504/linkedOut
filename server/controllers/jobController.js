import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { isDbConnected } from '../config/db.js';
import { isDemoUserId, mockJobs, mockApplications } from '../utils/mockStore.js';
import { calculateMatchBreakdown, checkEligibility } from '../utils/matching.js';
import { findCareerTwinByUserId } from './careerTwinController.js';

const CATEGORY_ICONS = {
  'Frontend Development': 'Layout',
  'Full Stack Engineering': 'Layers',
  'Backend & APIs': 'Server',
  'Data & Analytics': 'BarChart3',
  'Cloud & DevOps': 'Cloud',
  'Mobile & Systems': 'Smartphone'
};

const inferCategory = (job) => {
  if (job.category) return job.category;
  const text = `${job.title} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
  if (text.includes('full stack') || text.includes('mern')) return 'Full Stack Engineering';
  if (text.includes('frontend') || text.includes('react') || text.includes('ui')) return 'Frontend Development';
  if (text.includes('backend') || text.includes('node') || text.includes('api')) return 'Backend & APIs';
  if (text.includes('data') || text.includes('python') || text.includes('sql')) return 'Data & Analytics';
  if (text.includes('devops') || text.includes('cloud') || text.includes('docker')) return 'Cloud & DevOps';
  return 'Full Stack Engineering';
};

const parseStringList = (value) => {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  if (!value) return [];
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

const parseLineList = (value) => {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  if (!value) return [];
  return String(value)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
};

const sanitizeEligibility = (raw = {}) => ({
  minCgpa: Number.isFinite(Number(raw.minCgpa)) ? Number(raw.minCgpa) : 6.0,
  allowedBranches:
    parseStringList(raw.allowedBranches).length > 0
      ? parseStringList(raw.allowedBranches)
      : ['Any Graduate'],
  graduationYears:
    parseStringList(raw.graduationYears).length > 0
      ? parseStringList(raw.graduationYears)
      : ['2025', '2026', '2027']
});

const getPostedCutoff = (postedDateFilter) => {
  const now = new Date();
  if (postedDateFilter === 'today') return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  if (postedDateFilter === 'this_week') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (postedDateFilter === 'this_month') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return null;
};

const loadAllJobs = async (userId) => {
  if (isDbConnected() && !isDemoUserId(userId)) {
    return Job.find().sort({ createdAt: -1 }).lean();
  }
  return [...mockJobs].sort(
    (a, b) => new Date(b.postedDate || b.createdAt || 0) - new Date(a.postedDate || a.createdAt || 0)
  );
};

const loadUserAppliedJobIds = async (userId) => {
  if (!userId) return new Set();
  if (isDbConnected() && !isDemoUserId(userId)) {
    try {
      const apps = await Application.find({ userId }).select('jobId').lean();
      return new Set(apps.map((a) => String(a.jobId)));
    } catch {
      // Fallback for mock string user ids
    }
  }
  return new Set(
    mockApplications.filter((a) => String(a.userId) === String(userId)).map((a) => String(a.jobId))
  );
};

const enrichJobForStudent = (job, studentTwin, appliedIds) => {
  const breakdown = studentTwin ? calculateMatchBreakdown(studentTwin, job) : null;
  return {
    ...job,
    category: inferCategory(job),
    matchScore: breakdown ? breakdown.score : null,
    matchBreakdown: breakdown,
    eligibility: studentTwin ? checkEligibility(studentTwin, job) : null,
    hasApplied: appliedIds.has(String(job._id))
  };
};

// @desc    Get all jobs with CareerHub-style filtering + LinkedOut Smart Match Score
// @route   GET /api/jobs
export const getJobs = async (req, res) => {
  try {
    const { search, location, type, employmentType, category, postedDate, includeInactive } = req.query;
    let jobs = await loadAllJobs(req.user?._id);

    if (includeInactive !== 'true') {
      jobs = jobs.filter((j) => j.isActive !== false);
    }

    if (search) {
      const q = search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.description?.toLowerCase().includes(q) ||
          (j.requiredSkills || []).some((s) => s.toLowerCase().includes(q)) ||
          (j.preferredSkills || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    if (location) {
      const loc = location.toLowerCase();
      jobs = jobs.filter((j) => j.location?.toLowerCase().includes(loc));
    }

    if (type && type !== 'All') {
      jobs = jobs.filter((j) => j.type === type);
    }

    if (employmentType && employmentType !== 'All') {
      jobs = jobs.filter((j) => j.employmentType === employmentType);
    }

    if (category && category !== 'All') {
      jobs = jobs.filter((j) => inferCategory(j) === category);
    }

    const cutoff = getPostedCutoff(postedDate);
    if (cutoff) {
      jobs = jobs.filter((j) => new Date(j.postedDate || j.createdAt || Date.now()) >= cutoff);
    }

    let studentTwin = null;
    let appliedIds = new Set();
    if (req.user && req.user.role === 'student') {
      studentTwin = await findCareerTwinByUserId(req.user._id);
      appliedIds = await loadUserAppliedJobIds(req.user._id);
    }

    const enriched = jobs.map((job) => enrichJobForStudent(job, studentTwin, appliedIds));
    return res.json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Job Categories with active counts
// @route   GET /api/jobs/categories
export const getJobCategories = async (req, res) => {
  try {
    const jobs = (await loadAllJobs(req.user?._id)).filter((j) => j.isActive !== false);
    const counts = new Map();

    for (const job of jobs) {
      const cat = inferCategory(job);
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }

    const categories = Object.keys(CATEGORY_ICONS).map((name) => ({
      name,
      icon: CATEGORY_ICONS[name],
      count: counts.get(name) || 0
    }));

    return res.json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Companies directory aggregated from active job listings
// @route   GET /api/jobs/companies
export const getCompanies = async (req, res) => {
  try {
    const jobs = (await loadAllJobs(req.user?._id)).filter((j) => j.isActive !== false);
    const companyMap = new Map();

    for (const job of jobs) {
      const key = job.company;
      if (!companyMap.has(key)) {
        companyMap.set(key, {
          name: job.company,
          logo: job.logo || '🏢',
          locations: new Set([job.location]),
          categories: new Set([inferCategory(job)]),
          openRolesCount: 0,
          jobs: []
        });
      }
      const entry = companyMap.get(key);
      entry.locations.add(job.location);
      entry.categories.add(inferCategory(job));
      entry.openRolesCount += 1;
      entry.jobs.push({
        _id: job._id,
        title: job.title,
        location: job.location,
        type: job.type,
        employmentType: job.employmentType,
        salaryRange: job.salaryRange
      });
    }

    const companies = Array.from(companyMap.values()).map((c) => ({
      ...c,
      locations: Array.from(c.locations),
      categories: Array.from(c.categories)
    }));

    return res.json({ success: true, data: companies });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get jobs posted by current recruiter (or all for admin)
// @route   GET /api/jobs/recruiter/mine
export const getMyPostedJobs = async (req, res) => {
  try {
    let jobs = await loadAllJobs(req.user._id);
    jobs = jobs.filter(
      (j) => !j.postedBy || String(j.postedBy) === String(req.user._id) || req.user.role === 'admin'
    );

    const enriched = jobs.map((job) => {
      const liveApplicants = mockApplications.filter((a) => String(a.jobId) === String(job._id)).length;
      return {
        ...job,
        category: inferCategory(job),
        applicantsCount: Math.max(job.applicantsCount || 0, liveApplicants)
      };
    });

    return res.json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    let job = null;

    if (isDbConnected()) {
      try {
        if (!isDemoUserId(req.user?._id)) job = await Job.findById(id).lean();
      } catch {
        // Fall back to mockStore
      }
    }
    if (!job && (!isDbConnected() || isDemoUserId(req.user?._id))) {
      job = mockJobs.find((j) => String(j._id) === String(id));
    }

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }

    let studentTwin = null;
    let appliedIds = new Set();
    if (req.user && req.user.role === 'student') {
      studentTwin = await findCareerTwinByUserId(req.user._id);
      appliedIds = await loadUserAppliedJobIds(req.user._id);
    }

    return res.json({
      success: true,
      data: enrichJobForStudent(job, studentTwin, appliedIds)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new job listing
// @route   POST /api/jobs
export const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      logo,
      location,
      type,
      employmentType,
      salaryRange,
      experienceLevel,
      requiredSkills,
      preferredSkills,
      description,
      responsibilities,
      eligibilityCriteria,
      deadline,
      category
    } = req.body;

    if (!title || !company || !location || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, and description are required'
      });
    }

    const reqSkills = parseStringList(requiredSkills);
    if (reqSkills.length === 0) {
      return res.status(400).json({ success: false, message: 'Please specify at least one required skill' });
    }

    const prefSkills = parseStringList(preferredSkills);
    const respList = parseLineList(responsibilities);
    const criteria = sanitizeEligibility(eligibilityCriteria);
    const resolvedCategory = category || inferCategory({ title, requiredSkills: reqSkills });

    if (isDbConnected()) {
      try {
        const job = await Job.create({
          title: title.trim(),
          company: company.trim(),
          logo: logo || '💼',
          location: location.trim(),
          type: type || 'Remote',
          employmentType: employmentType || 'Full-time',
          salaryRange: salaryRange || '₹6,00,000 - ₹12,00,000 / yr',
          experienceLevel: experienceLevel || 'Fresher / Entry',
          requiredSkills: reqSkills,
          preferredSkills: prefSkills,
          description: description.trim(),
          responsibilities: respList,
          eligibilityCriteria: criteria,
          category: resolvedCategory,
          deadline: deadline || undefined,
          postedBy: req.user._id,
          isActive: true
        });
        return res.status(201).json({ success: true, data: job, message: 'Job listing published' });
      } catch {
        // Fallback if postedBy is a mock string id
      }
    }

    const newJob = {
      _id: `job_${Date.now()}`,
      title: title.trim(),
      company: company.trim(),
      logo: logo || '💼',
      location: location.trim(),
      type: type || 'Remote',
      employmentType: employmentType || 'Full-time',
      salaryRange: salaryRange || '₹6,00,000 - ₹12,00,000 / yr',
      experienceLevel: experienceLevel || 'Fresher / Entry',
      requiredSkills: reqSkills,
      preferredSkills: prefSkills,
      description: description.trim(),
      responsibilities: respList,
      eligibilityCriteria: criteria,
      category: resolvedCategory,
      deadline: deadline || null,
      postedBy: req.user._id,
      isActive: true,
      applicantsCount: 0,
      postedDate: new Date()
    };

    mockJobs.unshift(newJob);
    return res.status(201).json({ success: true, data: newJob, message: 'Job listing published' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a job listing
// @route   PUT /api/jobs/:id
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.requiredSkills !== undefined) {
      updates.requiredSkills = parseStringList(updates.requiredSkills);
    }
    if (updates.preferredSkills !== undefined) {
      updates.preferredSkills = parseStringList(updates.preferredSkills);
    }
    if (updates.responsibilities !== undefined) {
      updates.responsibilities = parseLineList(updates.responsibilities);
    }
    if (updates.eligibilityCriteria !== undefined) {
      updates.eligibilityCriteria = sanitizeEligibility(updates.eligibilityCriteria);
    }

    if (isDbConnected()) {
      try {
        const job = await Job.findById(id);
        if (job) {
          Object.assign(job, updates);
          await job.save();
          return res.json({ success: true, data: job, message: 'Job listing updated' });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const idx = mockJobs.findIndex((j) => String(j._id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }

    mockJobs[idx] = { ...mockJobs[idx], ...updates };
    return res.json({ success: true, data: mockJobs[idx], message: 'Job listing updated' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle job active/withdrawn status
// @route   PATCH /api/jobs/:id/toggle
export const toggleJobStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      try {
        const job = await Job.findById(id);
        if (job) {
          job.isActive = !job.isActive;
          await job.save();
          return res.json({
            success: true,
            data: job,
            message: job.isActive ? 'Job listing reopened' : 'Job listing withdrawn'
          });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const job = mockJobs.find((j) => String(j._id) === String(id));
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }

    job.isActive = job.isActive === false;
    return res.json({
      success: true,
      data: job,
      message: job.isActive ? 'Job listing reopened' : 'Job listing withdrawn'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
