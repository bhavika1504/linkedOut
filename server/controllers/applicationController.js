import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { mockApplications, mockJobs, mockUsers } from '../utils/mockStore.js';
import { calculateMatchScore } from '../utils/matching.js';
import { findCareerTwinByUserId } from './careerTwinController.js';

const VALID_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected'
];

// @desc    Student applies for a Job Listing
// @route   POST /api/applications
export const applyToJob = async (req, res) => {
  try {
    const { jobId, notes } = req.body;
    const userId = req.user._id;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'jobId is required' });
    }

    const twin = await findCareerTwinByUserId(userId);

    if (isDbConnected()) {
      try {
        const job = await Job.findById(jobId);
        if (job) {
          if (!job.isActive) {
            return res.status(400).json({ success: false, message: 'This job listing is no longer accepting applications' });
          }

          const existing = await Application.findOne({ userId, jobId });
          if (existing) {
            return res.status(409).json({ success: false, message: 'You have already applied to this job' });
          }

          const matchScore = calculateMatchScore(twin, job);
          const application = await Application.create({
            userId,
            jobId,
            status: 'Applied',
            matchScore,
            notes: notes || 'Applied with LinkedOut ATS Resume',
            timeline: [
              {
                status: 'Applied',
                date: new Date(),
                notes: notes || 'Application submitted with ATS Resume'
              }
            ]
          });

          job.applicantsCount = (job.applicantsCount || 0) + 1;
          await job.save();

          return res.status(201).json({
            success: true,
            data: { ...application.toObject(), jobDetails: job },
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
      return res.status(400).json({ success: false, message: 'This job listing is no longer accepting applications' });
    }

    const alreadyApplied = mockApplications.some(
      (a) => String(a.userId) === String(userId) && String(a.jobId) === String(jobId)
    );
    if (alreadyApplied) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job' });
    }

    const matchScore = calculateMatchScore(twin, job);
    const now = new Date();
    const newApplication = {
      _id: `app_${Date.now()}`,
      userId,
      jobId,
      jobDetails: job,
      status: 'Applied',
      matchScore,
      notes: notes || 'Applied with LinkedOut ATS Resume',
      appliedDate: now,
      timeline: [
        {
          status: 'Applied',
          date: now,
          notes: notes || 'Application submitted with ATS Resume'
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

// @desc    Get current student's applications
// @route   GET /api/applications/me
export const getMyApplications = async (req, res) => {
  try {
    const userId = req.user._id;

    if (isDbConnected()) {
      try {
        const apps = await Application.find({ userId })
          .populate('jobId')
          .sort({ appliedDate: -1 })
          .lean();
        if (apps.length > 0) {
          const formatted = apps.map((a) => ({
            ...a,
            jobDetails: a.jobId,
            jobId: a.jobId?._id || a.jobId
          }));
          return res.json({ success: true, data: formatted });
        }
      } catch {
        // Fallback for mock string user ids
      }
    }

    const apps = mockApplications
      .filter((a) => String(a.userId) === String(userId))
      .map((a) => ({
        ...a,
        jobDetails: a.jobDetails || mockJobs.find((j) => String(j._id) === String(a.jobId)) || null
      }))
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

    if (isDbConnected()) {
      try {
        const apps = await Application.find({ jobId })
          .populate('userId', 'name email avatar role')
          .sort({ matchScore: -1 })
          .lean();
        if (apps.length > 0) {
          const enriched = await Promise.all(
            apps.map(async (app) => {
              const uid = app.userId?._id || app.userId;
              const twin = await findCareerTwinByUserId(uid);
              return {
                ...app,
                applicant: app.userId,
                careerTwin: twin
              };
            })
          );
          return res.json({ success: true, data: enriched });
        }
      } catch {
        // Fallback to mockStore
      }
    }

    const apps = mockApplications
      .filter((a) => String(a.jobId) === String(jobId))
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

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
        return {
          ...app,
          applicant: user
            ? { _id: user._id, name: user.name, email: user.email, avatar: user.avatar || '' }
            : { _id: app.userId, name: twin?.personal?.fullName || 'Candidate', email: twin?.personal?.email || '' },
          careerTwin: twin
        };
      })
    );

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

    if (isDbConnected()) {
      try {
        const application = await Application.findById(id);
        if (application) {
          application.status = status;
          if (notes !== undefined) application.notes = notes;
          if (interviewDate) application.interviewDate = new Date(interviewDate);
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
    if (interviewDate) application.interviewDate = new Date(interviewDate);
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

// @desc    Withdraw a pending ('Applied') application (CareerHub parity)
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
            return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application' });
          }
          if (application.status !== 'Applied') {
            return res.status(400).json({ success: false, message: 'Only applications in "Applied" status can be withdrawn' });
          }
          await Job.findByIdAndUpdate(application.jobId, { $inc: { applicantsCount: -1 } });
          await application.deleteOne();
          return res.json({ success: true, message: 'Application withdrawn successfully' });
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
      return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application' });
    }
    if (application.status !== 'Applied') {
      return res.status(400).json({ success: false, message: 'Only applications in "Applied" status can be withdrawn' });
    }

    const job = mockJobs.find((j) => String(j._id) === String(application.jobId));
    if (job && job.applicantsCount > 0) {
      job.applicantsCount -= 1;
    }

    mockApplications.splice(idx, 1);
    return res.json({ success: true, message: 'Application withdrawn successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
