import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { mockApplications, mockJobs, mockUsers } from '../utils/mockStore.js';
import { calculateMatchBreakdown } from '../utils/matching.js';
import { findCareerTwinByUserId } from './careerTwinController.js';

const VALID_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected'
];

const buildResumeSnapshot = (twin, rawResume = {}) => {
  const template = ['modern', 'professional', 'creative'].includes(rawResume.template)
    ? rawResume.template
    : twin?.resumeSettings?.preferredTemplate || 'modern';
  const verifiedCount = (twin?.skills || []).filter((s) => s.verified).length;
  const templateLabel = template.charAt(0).toUpperCase() + template.slice(1);
  return {
    template,
    title: rawResume.title || `${templateLabel} ATS Resume`,
    fullName: twin?.personal?.fullName || '',
    headline: twin?.personal?.headline || '',
    summary: rawResume.summary ?? twin?.resumeSettings?.customSummary ?? twin?.personal?.bio ?? '',
    achievements: Array.isArray(rawResume.achievements)
      ? rawResume.achievements
      : twin?.resumeSettings?.achievements || [],
    verifiedSkillsCount: verifiedCount,
    attachedAt: new Date()
  };
};

// @desc    Student applies for a Job Listing
// @route   POST /api/applications
export const applyToJob = async (req, res) => {
  try {
    const { jobId, notes, resumeSnapshot: rawResume } = req.body;
    const userId = req.user._id;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'jobId is required' });
    }

    const twin = await findCareerTwinByUserId(userId);
    const snapshot = buildResumeSnapshot(twin, rawResume);

    if (isDbConnected()) {
      try {
        const job = await Job.findById(jobId);
        if (job) {
          if (!job.isActive) {
            return res.status(400).json({
              success: false,
              message: 'This job listing is no longer accepting applications'
            });
          }

          const existing = await Application.findOne({ userId, jobId });
          if (existing) {
            return res.status(409).json({ success: false, message: 'You have already applied to this job' });
          }

          const breakdown = calculateMatchBreakdown(twin, job);
          const application = await Application.create({
            userId,
            jobId,
            status: 'Applied',
            matchScore: breakdown.score,
            notes: notes || `Applied with ${snapshot.title}`,
            resumeSnapshot: snapshot,
            timeline: [
              {
                status: 'Applied',
                date: new Date(),
                notes: notes || `Submitted with ${snapshot.title}`
              }
            ]
          });

          job.applicantsCount = (job.applicantsCount || 0) + 1;
          await job.save();

          return res.status(201).json({
            success: true,
            data: {
              ...application.toObject(),
              jobDetails: job,
              matchBreakdown: breakdown
            },
            message: 'Application submitted successfully'
          });
        }
      } catch {
        // Fallback for mock string IDs
      }
    }

    const job = mockJobs.find((j) => String(j._id) === String(jobId));
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }
    if (job.isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'This job listing is no longer accepting applications'
      });
    }

    const alreadyApplied = mockApplications.some(
      (a) => String(a.userId) === String(userId) && String(a.jobId) === String(jobId)
    );
    if (alreadyApplied) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job' });
    }

    const breakdown = calculateMatchBreakdown(twin, job);
    const now = new Date();
    const newApplication = {
      _id: `app_${Date.now()}`,
      userId,
      jobId,
      jobDetails: job,
      status: 'Applied',
      matchScore: breakdown.score,
      matchBreakdown: breakdown,
      notes: notes || `Applied with ${snapshot.title}`,
      resumeSnapshot: snapshot,
      appliedDate: now,
      timeline: [
        {
          status: 'Applied',
          date: now,
          notes: notes || `Submitted with ${snapshot.title}`
        }
      ]
    };

    mockApplications.unshift(newApplication);
    job.applicantsCount = (job.applicantsCount || 0) + 1;

    return res.status(201).json({
      success: true,
      data: newApplication,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current student's applications with synced live Match Score
// @route   GET /api/applications/me
export const getMyApplications = async (req, res) => {
  try {
    const userId = req.user._id;
    const twin = await findCareerTwinByUserId(userId);

    if (isDbConnected()) {
      try {
        const apps = await Application.find({ userId })
          .populate('jobId')
          .sort({ appliedDate: -1 })
          .lean();
        if (apps.length > 0) {
          const formatted = apps.map((a) => {
            const job = a.jobId;
            const breakdown = job ? calculateMatchBreakdown(twin, job) : null;
            return {
              ...a,
              jobDetails: job,
              jobId: job?._id || a.jobId,
              matchScore: breakdown ? breakdown.score : a.matchScore,
              matchBreakdown: breakdown
            };
          });
          return res.json({ success: true, data: formatted });
        }
      } catch {
        // Fallback for mock string user ids
      }
    }

    const apps = mockApplications
      .filter((a) => String(a.userId) === String(userId))
      .map((a) => {
        const job = a.jobDetails || mockJobs.find((j) => String(j._id) === String(a.jobId)) || null;
        const breakdown = job ? calculateMatchBreakdown(twin, job) : null;
        return {
          ...a,
          jobDetails: job,
          matchScore: breakdown ? breakdown.score : a.matchScore,
          matchBreakdown: breakdown
        };
      })
      .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));

    return res.json({ success: true, data: apps });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all applicants for a specific job (Recruiter / Admin)
// @route   GET /api/applications/job/:jobId
export const getJobApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;
    let job = null;
    if (isDbConnected()) {
      try {
        job = await Job.findById(jobId).lean();
      } catch {
        // ignore
      }
    }
    if (!job) {
      job = mockJobs.find((j) => String(j._id) === String(jobId)) || null;
    }

    if (isDbConnected()) {
      try {
        const apps = await Application.find({ jobId })
          .populate('userId', 'name email avatar role')
          .lean();
        if (apps.length > 0) {
          const enriched = await Promise.all(
            apps.map(async (app) => {
              const uid = app.userId?._id || app.userId;
              const twin = await findCareerTwinByUserId(uid);
              const breakdown = job ? calculateMatchBreakdown(twin, job) : null;
              return {
                ...app,
                matchScore: breakdown ? breakdown.score : app.matchScore,
                matchBreakdown: breakdown,
                applicant: app.userId,
                careerTwin: twin
              };
            })
          );
          enriched.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
          return res.json({ success: true, data: enriched });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const apps = mockApplications.filter((a) => String(a.jobId) === String(jobId));
    const enriched = await Promise.all(
      apps.map(async (app) => {
        let user = mockUsers.find((u) => String(u._id) === String(app.userId));
        if (!user && isDbConnected()) {
          try {
            user = await User.findById(app.userId).select('name email avatar role').lean();
          } catch {
            // ignore
          }
        }
        const twin = await findCareerTwinByUserId(app.userId);
        const breakdown = job ? calculateMatchBreakdown(twin, job) : null;
        return {
          ...app,
          matchScore: breakdown ? breakdown.score : app.matchScore,
          matchBreakdown: breakdown,
          applicant: user
            ? { _id: user._id, name: user.name, email: user.email, avatar: user.avatar || '' }
            : {
                _id: app.userId,
                name: twin?.personal?.fullName || 'Candidate',
                email: twin?.personal?.email || ''
              },
          careerTwin: twin
        };
      })
    );

    enriched.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    return res.json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Application status along the Application Lifecycle
// @route   PATCH /api/applications/:id/status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, interviewDate } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`
      });
    }

    const parsedInterviewDate =
      interviewDate === null || interviewDate === ''
        ? null
        : interviewDate
          ? new Date(interviewDate)
          : undefined;

    if (parsedInterviewDate instanceof Date && Number.isNaN(parsedInterviewDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid interview date/time format' });
    }

    if (isDbConnected()) {
      try {
        const application = await Application.findById(id);
        if (application) {
          application.status = status;
          if (notes !== undefined) application.notes = notes;
          if (parsedInterviewDate !== undefined) {
            application.interviewDate = parsedInterviewDate;
          }
          application.timeline.push({
            status,
            date: new Date(),
            notes: notes || `Status updated to ${status}`
          });
          await application.save();
          return res.json({ success: true, data: application, message: `Application moved to ${status}` });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const application = mockApplications.find((a) => String(a._id) === String(id));
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = status;
    if (notes !== undefined) application.notes = notes;
    if (parsedInterviewDate !== undefined) {
      application.interviewDate = parsedInterviewDate;
    }
    application.timeline = application.timeline || [];
    application.timeline.push({
      status,
      date: new Date(),
      notes: notes || `Status updated to ${status}`
    });

    return res.json({ success: true, data: application, message: `Application moved to ${status}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Withdraw a pending ('Applied') application and return snapshot for Undo
// @route   DELETE /api/applications/:id
export const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (isDbConnected()) {
      try {
        const application = await Application.findById(id);
        if (application) {
          if (String(application.userId) !== String(userId)) {
            return res.status(403).json({
              success: false,
              message: 'Not authorized to withdraw this application'
            });
          }
          if (application.status !== 'Applied') {
            return res.status(400).json({
              success: false,
              message: 'Only applications in "Applied" status can be withdrawn'
            });
          }
          const snapshot = application.toObject();
          await Job.findByIdAndUpdate(application.jobId, { $inc: { applicantsCount: -1 } });
          await application.deleteOne();
          return res.json({
            success: true,
            data: snapshot,
            message: 'Application withdrawn successfully'
          });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const idx = mockApplications.findIndex((a) => String(a._id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = mockApplications[idx];
    if (String(application.userId) !== String(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application'
      });
    }
    if (application.status !== 'Applied') {
      return res.status(400).json({
        success: false,
        message: 'Only applications in "Applied" status can be withdrawn'
      });
    }

    const job = mockJobs.find((j) => String(j._id) === String(application.jobId));
    if (job && job.applicantsCount > 0) {
      job.applicantsCount -= 1;
    }

    const [removed] = mockApplications.splice(idx, 1);
    return res.json({
      success: true,
      data: removed,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Restore a just-withdrawn application (Undo withdrawal)
// @route   POST /api/applications/restore
export const restoreApplication = async (req, res) => {
  try {
    const userId = req.user._id;
    const { application: snapshot } = req.body;

    if (!snapshot || !snapshot.jobId) {
      return res.status(400).json({ success: false, message: 'Application snapshot is required to restore' });
    }

    if (isDbConnected()) {
      try {
        const job = await Job.findById(snapshot.jobId);
        if (job) {
          const exists = await Application.findOne({ userId, jobId: snapshot.jobId });
          if (exists) {
            return res.json({ success: true, data: exists, message: 'Application already exists' });
          }
          const restored = await Application.create({
            userId,
            jobId: snapshot.jobId,
            status: snapshot.status || 'Applied',
            matchScore: snapshot.matchScore || 0,
            notes: snapshot.notes || '',
            resumeSnapshot: snapshot.resumeSnapshot,
            appliedDate: snapshot.appliedDate ? new Date(snapshot.appliedDate) : new Date(),
            timeline: snapshot.timeline || [{ status: 'Applied', date: new Date(), notes: 'Restored' }]
          });
          job.applicantsCount = (job.applicantsCount || 0) + 1;
          await job.save();
          return res.status(201).json({
            success: true,
            data: { ...restored.toObject(), jobDetails: job },
            message: 'Application restored'
          });
        }
      } catch {
        // Fallback
      }
    }

    const job = mockJobs.find((j) => String(j._id) === String(snapshot.jobId));
    const already = mockApplications.find(
      (a) => String(a.userId) === String(userId) && String(a.jobId) === String(snapshot.jobId)
    );
    if (already) {
      return res.json({ success: true, data: already, message: 'Application restored' });
    }

    const restoredMock = {
      ...snapshot,
      _id: snapshot._id || `app_${Date.now()}`,
      userId,
      jobDetails: job || snapshot.jobDetails,
      appliedDate: snapshot.appliedDate || new Date()
    };
    mockApplications.unshift(restoredMock);
    if (job) job.applicantsCount = (job.applicantsCount || 0) + 1;

    return res.status(201).json({ success: true, data: restoredMock, message: 'Application restored' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
