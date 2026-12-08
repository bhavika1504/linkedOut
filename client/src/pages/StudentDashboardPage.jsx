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
  UserCircle
} from 'lucide-react';
import { api } from '../services/api';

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

  const handleWithdraw = async (appId) => {
    try {
      await api.withdrawApplication(appId);
      notify('Application withdrawn.', 'info');
      loadData();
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

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
              Welcome, {twin?.personal?.fullName || 'Student'}
            </h1>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Track your Application Lifecycle, verified skills, and profile readiness.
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
            <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.25rem 0' }}>
              {twin?.profileCompletion || 0}%
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${twin?.profileCompletion || 0}%` }} />
            </div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Verified Skills</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--emerald)' }}>
              {verifiedSkills.length}
            </div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              Out of {(twin?.skills || []).length} total skills
            </div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Applications Submitted</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.25rem 0' }}>{applications.length}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Active tracking enabled</div>
          </div>

          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Shortlisted / Interviews</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--primary)' }}>
              {activePipelineCount}
            </div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Advanced stages</div>
          </div>
        </div>

        {/* Verified Skills Quick Strip */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '0.65rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Verified Skill Badges</h2>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('assessments')}>
              <Award size={14} /> Take Skill Quiz
            </button>
          </div>
          {verifiedSkills.length === 0 ? (
            <p className="muted" style={{ fontSize: '0.86rem' }}>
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
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>My Job Applications</h2>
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
                      <div>
                        <div className="flex-row">
                          <span style={{ fontSize: '1.3rem' }}>{job.logo || '💼'}</span>
                          <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{job.title || 'Job Listing'}</h3>
                            <p className="muted" style={{ fontSize: '0.82rem' }}>
                              {job.company} · {job.location} · Applied {new Date(app.appliedDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex-row">
                        <span className="badge badge-indigo">{app.matchScore}% Match</span>
                        <span className={`badge ${STATUS_BADGE[app.status] || 'badge-slate'}`}>{app.status}</span>
                        {app.status === 'Applied' && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleWithdraw(app._id)}
                            title="Withdraw pending application"
                          >
                            <Trash2 size={13} /> Withdraw
                          </button>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setExpandedId(isExpanded ? null : app._id)}
                        >
                          Timeline {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {app.notes && (
                      <p className="muted" style={{ fontSize: '0.83rem', marginTop: '0.6rem' }}>
                        <strong>Note:</strong> {app.notes}
                      </p>
                    )}

                    {app.interviewDate && (
                      <div className="badge badge-amber" style={{ marginTop: '0.5rem' }}>
                        <Clock size={12} /> Interview Scheduled: {new Date(app.interviewDate).toLocaleString()}
                      </div>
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
                            <span className="muted">{new Date(t.date).toLocaleDateString()}</span>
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
    </div>
  );
}
