import React, { useEffect, useState } from 'react';
import { Plus, Users, Power, Edit3, Eye, X, Briefcase, Clock, FileText } from 'lucide-react';
import { api } from '../services/api';
import CareerTwinModal from '../components/CareerTwinModal';
import {
  formatConsistentDateTime,
  localInputToISOString,
  toLocalDateTimeInput
} from '../utils/dateTime';

const LIFECYCLE_STAGES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected'
];

const EMPTY_JOB = {
  title: '',
  company: 'FinPulse Technologies',
  location: 'Bangalore, India',
  type: 'Hybrid',
  employmentType: 'Full-time',
  salaryRange: '₹10,00,000 - ₹15,00,000 / yr',
  experienceLevel: 'Fresher / Entry',
  category: 'Full Stack Engineering',
  requiredSkills: 'React, Node.js, JavaScript',
  preferredSkills: 'TypeScript, MongoDB',
  description: '',
  responsibilities: '',
  minCgpa: 6.5,
  allowedBranches: 'CSE, IT, ECE, Any Graduate',
  graduationYears: '2025, 2026, 2027',
  deadline: ''
};

export default function RecruiterDashboardPage({ notify }) {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [inspectedCandidate, setInspectedCandidate] = useState(null);
  const [statusDrafts, setStatusDrafts] = useState({});

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await api.getMyPostedJobs();
      const list = res.data || [];
      setJobs(list);
      if (list.length > 0) {
        const current = selectedJob ? list.find((j) => j._id === selectedJob._id) || list[0] : list[0];
        selectJobForApplicants(current);
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const selectJobForApplicants = async (job) => {
    setSelectedJob(job);
    try {
      const res = await api.getJobApplicants(job._id);
      const list = res.data || [];
      setApplicants(list);
      const drafts = {};
      for (const a of list) {
        drafts[a._id] = {
          status: a.status,
          notes: a.notes || '',
          interviewDate: toLocalDateTimeInput(a.interviewDate)
        };
      }
      setStatusDrafts(drafts);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: jobForm.title,
        company: jobForm.company,
        location: jobForm.location,
        type: jobForm.type,
        employmentType: jobForm.employmentType,
        salaryRange: jobForm.salaryRange,
        experienceLevel: jobForm.experienceLevel,
        category: jobForm.category,
        requiredSkills: jobForm.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        preferredSkills: jobForm.preferredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: jobForm.description,
        responsibilities: jobForm.responsibilities
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        deadline: jobForm.deadline || null,
        eligibilityCriteria: {
          minCgpa: Number(jobForm.minCgpa) || 6.0,
          allowedBranches: jobForm.allowedBranches
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          graduationYears: jobForm.graduationYears
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        }
      };

      if (editingJobId) {
        await api.updateJob(editingJobId, payload);
        notify('Job listing updated!', 'success');
      } else {
        await api.createJob(payload);
        notify('New job listing published!', 'success');
      }
      setShowJobForm(false);
      setEditingJobId(null);
      setJobForm(EMPTY_JOB);
      loadJobs();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleEditClick = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      type: job.type || 'Hybrid',
      employmentType: job.employmentType || 'Full-time',
      salaryRange: job.salaryRange || '',
      experienceLevel: job.experienceLevel || 'Fresher / Entry',
      category: job.category || 'Full Stack Engineering',
      requiredSkills: (job.requiredSkills || []).join(', '),
      preferredSkills: (job.preferredSkills || []).join(', '),
      description: job.description || '',
      responsibilities: (job.responsibilities || []).join('\n'),
      minCgpa: job.eligibilityCriteria?.minCgpa ?? 6.5,
      allowedBranches: (job.eligibilityCriteria?.allowedBranches || ['Any Graduate']).join(', '),
      graduationYears: (job.eligibilityCriteria?.graduationYears || ['2025', '2026', '2027']).join(', '),
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : ''
    });
    setShowJobForm(true);
  };

  const handleToggleJob = async (jobId) => {
    try {
      const res = await api.toggleJobStatus(jobId);
      notify(res.message, 'info');
      loadJobs();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleStatusUpdate = async (appId) => {
    const draft = statusDrafts[appId];
    if (!draft) return;
    try {
      const res = await api.updateApplicationStatus(appId, {
        status: draft.status,
        notes: draft.notes,
        interviewDate: draft.interviewDate ? localInputToISOString(draft.interviewDate) : null
      });
      notify(res.message, 'success');
      if (selectedJob) selectJobForApplicants(selectedJob);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const activeJobsCount = jobs.filter((j) => j.isActive !== false).length;
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantsCount || 0), 0);

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Recruiter Hub</h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Specify eligibility requirements, review attached resumes, and manage interview schedules consistently.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingJobId(null);
              setJobForm(EMPTY_JOB);
              setShowJobForm(true);
            }}
          >
            <Plus size={16} /> Post New Job
          </button>
        </div>

        <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Total Posted Jobs</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{jobs.length}</div>
          </div>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Active Listings</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--emerald)' }}>{activeJobsCount}</div>
          </div>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Total Applicant Pool</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--primary)' }}>{totalApplicants}</div>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading recruiter workspace...</p>
        ) : (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Posted Jobs List */}
            <div className="card">
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.9rem' }}>
                <Briefcase size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Your Job Listings
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {jobs.map((job) => {
                  const isSelected = selectedJob?._id === job._id;
                  return (
                    <div
                      key={job._id}
                      className="card"
                      style={{
                        padding: '0.9rem',
                        cursor: 'pointer',
                        borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                        background: isSelected ? 'var(--primary-soft)' : '#ffffff'
                      }}
                      onClick={() => selectJobForApplicants(job)}
                    >
                      <div className="flex-between" style={{ marginBottom: '0.35rem' }}>
                        <strong style={{ fontSize: '0.95rem' }}>{job.title}</strong>
                        <span className={`badge ${job.isActive !== false ? 'badge-emerald' : 'badge-rose'}`}>
                          {job.isActive !== false ? 'Active' : 'Withdrawn'}
                        </span>
                      </div>
                      <p className="muted" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                        {job.company} · {job.location} · {job.experienceLevel} · {job.applicantsCount || 0} applicants
                      </p>
                      <p className="muted" style={{ fontSize: '0.76rem', marginBottom: '0.6rem' }}>
                        Eligibility: CGPA ≥ {job.eligibilityCriteria?.minCgpa ?? 6.0} ·{' '}
                        {(job.eligibilityCriteria?.allowedBranches || []).join(', ')}
                      </p>
                      <div className="flex-row" onClick={(e) => e.stopPropagation()}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEditClick(job)}>
                          <Edit3 size={13} /> Edit
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleToggleJob(job._id)}>
                          <Power size={13} /> {job.isActive !== false ? 'Withdraw' : 'Reopen'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Applicant Pipeline */}
            <div className="card">
              <div className="flex-between" style={{ marginBottom: '0.9rem' }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                  <Users size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Applicants {selectedJob ? `for ${selectedJob.title}` : ''}
                </h2>
                <span className="badge badge-indigo">{applicants.length} tracked</span>
              </div>

              {applicants.length === 0 ? (
                <p className="muted" style={{ fontSize: '0.86rem' }}>
                  No tracked applications yet for this listing.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {applicants.map((app) => {
                    const draft = statusDrafts[app._id] || { status: app.status, notes: '', interviewDate: '' };
                    return (
                      <div key={app._id} className="card" style={{ padding: '0.9rem' }}>
                        <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
                          <div>
                            <strong>{app.applicant?.name || 'Candidate'}</strong>
                            <div className="muted" style={{ fontSize: '0.78rem' }}>
                              {app.applicant?.email}
                            </div>
                          </div>
                          <div className="flex-row">
                            <span className="badge badge-emerald" title={app.matchBreakdown?.summary}>
                              {app.matchScore}% Match
                            </span>
                            {app.careerTwin && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  setInspectedCandidate({ applicant: app.applicant, twin: app.careerTwin })
                                }
                              >
                                <Eye size={13} /> Career Twin
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex-row" style={{ marginBottom: '0.5rem', fontSize: '0.78rem' }}>
                          {app.resumeSnapshot?.title && (
                            <span className="badge badge-slate">
                              <FileText size={11} /> {app.resumeSnapshot.title}
                            </span>
                          )}
                          {app.interviewDate && (
                            <span className="badge badge-amber">
                              <Clock size={11} /> {formatConsistentDateTime(app.interviewDate)}
                            </span>
                          )}
                        </div>

                        <div className="grid-2" style={{ gap: '0.5rem', marginTop: '0.4rem' }}>
                          <select
                            className="select"
                            value={draft.status}
                            onChange={(e) =>
                              setStatusDrafts({
                                ...statusDrafts,
                                [app._id]: { ...draft, status: e.target.value }
                              })
                            }
                          >
                            {LIFECYCLE_STAGES.map((st) => (
                              <option key={st}>{st}</option>
                            ))}
                          </select>

                          <input
                            type="datetime-local"
                            className="input"
                            value={draft.interviewDate}
                            onChange={(e) =>
                              setStatusDrafts({
                                ...statusDrafts,
                                [app._id]: { ...draft, interviewDate: e.target.value }
                              })
                            }
                          />
                        </div>

                        <div className="flex-row" style={{ marginTop: '0.5rem' }}>
                          <input
                            className="input"
                            style={{ flex: 1 }}
                            placeholder="Recruiter notes..."
                            value={draft.notes}
                            onChange={(e) =>
                              setStatusDrafts({
                                ...statusDrafts,
                                [app._id]: { ...draft, notes: e.target.value }
                              })
                            }
                          />
                          <button className="btn btn-primary btn-sm" onClick={() => handleStatusUpdate(app._id)}>
                            Update
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Post/Edit Job Modal with Complete Recruiter Requirements */}
      {showJobForm && (
        <div className="modal-backdrop" onClick={() => setShowJobForm(false)}>
          <div className="modal-panel" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {editingJobId ? 'Edit Job Listing' : 'Post a New Job'}
              </h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowJobForm(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveJob}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input
                    className="input"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    placeholder="e.g. Full Stack Developer"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input
                    className="input"
                    required
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input
                    className="input"
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary Range</label>
                  <input
                    className="input"
                    value={jobForm.salaryRange}
                    onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Work Arrangement</label>
                  <select
                    className="select"
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                  >
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>On-site</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Employment Type</label>
                  <select
                    className="select"
                    value={jobForm.employmentType}
                    onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                  >
                    <option>Full-time</option>
                    <option>Internship</option>
                    <option>Contract</option>
                    <option>Part-time</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Domain Category</label>
                  <select
                    className="select"
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                  >
                    <option>Frontend Development</option>
                    <option>Full Stack Engineering</option>
                    <option>Backend &amp; APIs</option>
                    <option>Data &amp; Analytics</option>
                    <option>Cloud &amp; DevOps</option>
                    <option>Mobile &amp; Systems</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select
                    className="select"
                    value={jobForm.experienceLevel}
                    onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })}
                  >
                    <option>Fresher / Entry</option>
                    <option>1-3 Years</option>
                    <option>3-5 Years</option>
                    <option>Senior (5+ Years)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Required Skills * (comma separated)</label>
                  <input
                    className="input"
                    required
                    value={jobForm.requiredSkills}
                    onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Preferred Skills (comma separated)</label>
                  <input
                    className="input"
                    value={jobForm.preferredSkills}
                    onChange={(e) => setJobForm({ ...jobForm, preferredSkills: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Minimum CGPA</label>
                  <input
                    className="input"
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={jobForm.minCgpa}
                    onChange={(e) => setJobForm({ ...jobForm, minCgpa: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Application Deadline</label>
                  <input
                    className="input"
                    type="date"
                    value={jobForm.deadline}
                    onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Eligible Branches (comma separated)</label>
                  <input
                    className="input"
                    value={jobForm.allowedBranches}
                    onChange={(e) => setJobForm({ ...jobForm, allowedBranches: e.target.value })}
                    placeholder="CSE, IT, ECE, Any Graduate"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Graduation Batches (comma separated)</label>
                  <input
                    className="input"
                    value={jobForm.graduationYears}
                    onChange={(e) => setJobForm({ ...jobForm, graduationYears: e.target.value })}
                    placeholder="2025, 2026, 2027"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="textarea"
                  rows={3}
                  required
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Responsibilities (one per line)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={jobForm.responsibilities}
                  onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })}
                />
              </div>

              <div style={{ textAlign: 'right' }}>
                <button type="submit" className="btn btn-primary">
                  {editingJobId ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CareerTwinModal
        applicant={inspectedCandidate?.applicant}
        twin={inspectedCandidate?.twin}
        onClose={() => setInspectedCandidate(null)}
      />
    </div>
  );
}
