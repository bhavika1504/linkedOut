import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Award,
  CheckCircle2,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  UserCircle,
  Calendar
} from 'lucide-react';
import { api } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatConsistentDate, formatConsistentDateTime } from '../utils/dateTime';

const STATUS_BADGE = {
  Applied: 'badge-slate',
  'Under Review': 'badge-sky',
  Shortlisted: 'badge-indigo',
  'Interview Scheduled': 'badge-amber',
  Selected: 'badge-emerald',
  Rejected: 'badge-rose'
};

export default function StudentDashboardPage({ navigate, notify }) {
  const [twin, setTwin] = useState(null);
  const [applications, setApplications] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [confirmWithdrawApp, setConfirmWithdrawApp] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [twinRes, appRes] = await Promise.all([api.getMyCareerTwin(), api.getMyApplications()]);
      setTwin(twinRes.data);
      setApplications(appRes.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const executeWithdraw = async () => {
    if (!confirmWithdrawApp) return;
    const targetApp = confirmWithdrawApp;
    setConfirmWithdrawApp(null);

    try {
      const res = await api.withdrawApplication(targetApp._id);
      const snapshot = res.data || targetApp;
      await loadData();

      notify(`Withdrew application for ${targetApp.jobDetails?.title || 'job'}.`, 'info', {
        actionLabel: 'Undo',
        duration: 10000,
        onAction: async () => {
          try {
            await api.restoreApplication(snapshot);
            notify('Application restored!', 'success');
            loadData();
          } catch (err) {
            notify(err.message, 'error');
          }
        }
      });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="section">
        <div className="container">
          <p className="muted">Loading student dashboard...</p>
        </div>
      </div>
    );
  }

  const verifiedSkills = (twin?.skills || []).filter((s) => s.verified);
  const activePipelineCount = applications.filter((a) =>
    ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(a.status)
  ).length;

  const upcomingInterviews = applications
    .filter((a) => a.interviewDate)
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              Welcome, {twin?.personal?.fullName || 'Student'}
            </h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Track your Application Lifecycle, Upcoming Interviews, and Verified Skill scores.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => navigate('career-twin')}>
              <UserCircle size={15} /> Career Twin
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('resume-builder')}>
              <FileText size={15} /> ATS Resume
            </button>
            <button className="btn btn-primary" onClick={() => navigate('jobs')}>
              <Briefcase size={15} /> Browse Jobs
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Profile Completion</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0.25rem 0' }}>
              {twin?.profileCompletion || 0}%
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${twin?.profileCompletion || 0}%` }} />
            </div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Verified Skills</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--emerald)' }}>
              {verifiedSkills.length}
            </div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              Synced from Assessment Results
            </div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Applications Submitted</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0.25rem 0' }}>{applications.length}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Active lifecycle tracking</div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Shortlisted / Interviews</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--primary)' }}>
              {activePipelineCount}
            </div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Advanced stages</div>
          </div>
        </div>

        {/* Upcoming Interviews (Single source of truth) */}
        {upcomingInterviews.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="flex-row" style={{ marginBottom: '0.75rem' }}>
              <Calendar size={18} color="var(--primary)" />
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Upcoming Interviews</h2>
            </div>
            <div className="grid-2">
              {upcomingInterviews.map((app) => (
                <div
                  key={`iv-${app._id}`}
                  style={{
                    background: 'var(--surface-muted)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '0.75rem 0.9rem'
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{app.jobDetails?.title}</strong>
                    <span className={`badge ${STATUS_BADGE[app.status] || 'badge-slate'}`}>{app.status}</span>
                  </div>
                  <div className="muted" style={{ fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    {app.jobDetails?.company}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--amber)' }}>
                    <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {formatConsistentDateTime(app.interviewDate)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Verified Skills */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '0.65rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Verified Skill Badges</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('assessments')}>
              <Award size={14} /> Take Skill Quiz
            </button>
          </div>
          {verifiedSkills.length === 0 ? (
            <p className="muted" style={{ fontSize: '0.85rem' }}>
              No verified skills yet. Pass a timed Skill Assessment to earn your first badge!
            </p>
          ) : (
            <div className="flex-row">
              {verifiedSkills.map((sk, idx) => (
                <span key={idx} className="badge badge-emerald" style={{ padding: '0.35rem 0.7rem' }}>
                  <CheckCircle2 size={13} /> {sk.name} · {sk.verifiedScore}%
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Applications List */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>My Job Applications</h2>
          {applications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <p className="muted" style={{ marginBottom: '0.75rem' }}>
                You haven&apos;t applied to any jobs yet.
              </p>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('jobs')}>
                Explore Matching Jobs
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {applications.map((app) => {
                const job = app.jobDetails || {};
                const isExpanded = expandedId === app._id;
                return (
                  <div key={app._id} className="card" style={{ padding: '1rem' }}>
                    <div className="flex-between">
                      <div className="flex-row">
                        <span style={{ fontSize: '1.3rem' }}>{job.logo || '💼'}</span>
                        <div>
                          <h3 style={{ fontSize: '0.98rem', fontWeight: 700 }}>{job.title || 'Job Listing'}</h3>
                          <p className="muted" style={{ fontSize: '0.82rem' }}>
                            {job.company} · {job.location} · Applied {formatConsistentDate(app.appliedDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex-row">
                        <span className="badge badge-indigo" title={app.matchBreakdown?.summary}>
                          {app.matchScore}% Match
                        </span>
                        <span className={`badge ${STATUS_BADGE[app.status] || 'badge-slate'}`}>{app.status}</span>
                        {app.status === 'Applied' && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmWithdrawApp(app)}
                          >
                            <Trash2 size={13} /> Withdraw
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setExpandedId(isExpanded ? null : app._id)}
                        >
                          Timeline {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex-row" style={{ marginTop: '0.55rem', fontSize: '0.8rem' }}>
                      {app.resumeSnapshot?.title && (
                        <span className="badge badge-slate">
                          <FileText size={11} /> Attached: {app.resumeSnapshot.title}
                        </span>
                      )}
                      {app.interviewDate && (
                        <span className="badge badge-amber">
                          <Clock size={11} /> Interview: {formatConsistentDateTime(app.interviewDate)}
                        </span>
                      )}
                    </div>

                    {app.notes && (
                      <p className="muted" style={{ fontSize: '0.82rem', marginTop: '0.5rem' }}>
                        <strong>Note:</strong> {app.notes}
                      </p>
                    )}

                    {isExpanded && (
                      <div
                        style={{
                          marginTop: '0.85rem',
                          paddingTop: '0.85rem',
                          borderTop: '1px solid var(--border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.45rem'
                        }}
                      >
                        <strong style={{ fontSize: '0.82rem' }}>Application Timeline</strong>
                        {(app.timeline || []).map((t, idx) => (
                          <div key={idx} className="flex-between" style={{ fontSize: '0.8rem' }}>
                            <div>
                              <span className={`badge ${STATUS_BADGE[t.status] || 'badge-slate'}`}>{t.status}</span>{' '}
                              <span className="muted" style={{ marginLeft: '0.4rem' }}>
                                {t.notes}
                              </span>
                            </div>
                            <span className="muted">{formatConsistentDateTime(t.date)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmWithdrawApp)}
        title="Withdraw Application?"
        message={`Are you sure you want to withdraw your application for "${
          confirmWithdrawApp?.jobDetails?.title || 'this role'
        }" at ${
          confirmWithdrawApp?.jobDetails?.company || 'this company'
        }? Your submission will be removed from the recruiter's pipeline (you will have 10 seconds to Undo right after withdrawing).`}
        confirmLabel="Yes, Withdraw Application"
        cancelLabel="Keep Application"
        onConfirm={executeWithdraw}
        onCancel={() => setConfirmWithdrawApp(null)}
      />
    </div>
  );
}
