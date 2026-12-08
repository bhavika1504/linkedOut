import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, Briefcase, Power } from 'lucide-react';
import { api } from '../services/api';
import { formatConsistentDate } from '../utils/dateTime';

export default function AdminDashboardPage({ notify }) {
  const [overview, setOverview] = useState(null);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOverview();
      setOverview(res.data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await api.updateUserRole(userId, role);
      notify(res.message, 'success');
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleToggleJob = async (jobId) => {
    try {
      const res = await api.toggleJobStatus(jobId);
      notify(res.message, 'info');
      loadOverview();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading || !overview) {
    return (
      <div className="section">
        <div className="container">
          <p className="muted">Loading platform administration overview...</p>
        </div>
      </div>
    );
  }

  const { stats, users, jobs, applications } = overview;

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <div>
            <div className="flex-row" style={{ marginBottom: '0.25rem' }}>
              <ShieldCheck size={22} color="var(--primary)" />
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Admin Overview</h1>
            </div>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Manage users, moderate active job listings, and audit application activity across LinkedOut.
            </p>
          </div>
        </div>

        <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Registered Users</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{stats.totalUsers}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>
              {stats.studentsCount} students · {stats.recruitersCount} recruiters
            </div>
          </div>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Job Listings</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{stats.totalJobs}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>{stats.activeJobs} active</div>
          </div>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Applications</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{stats.totalApplications}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Tracked across all roles</div>
          </div>
          <div className="card">
            <div className="muted" style={{ fontSize: '0.8rem' }}>Skill Quiz Attempts</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{stats.totalAttempts}</div>
            <div className="muted" style={{ fontSize: '0.78rem' }}>{stats.totalAssessments} assessments</div>
          </div>
        </div>

        <div className="card">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${tab === 'users' ? 'active' : ''}`}
              onClick={() => setTab('users')}
            >
              <Users size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Users ({users.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'jobs' ? 'active' : ''}`}
              onClick={() => setTab('jobs')}
            >
              <Briefcase size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Jobs ({jobs.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'applications' ? 'active' : ''}`}
              onClick={() => setTab('applications')}
            >
              Applications ({applications.length})
            </button>
          </div>

          {tab === 'users' && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td className="muted">{u.email}</td>
                      <td>
                        <select
                          className="select"
                          style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        >
                          <option value="student">student</option>
                          <option value="recruiter">recruiter</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="muted">{formatConsistentDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'jobs' && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Applicants</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((j) => (
                    <tr key={j._id}>
                      <td><strong>{j.title}</strong></td>
                      <td className="muted">{j.company}</td>
                      <td>{j.applicantsCount || 0}</td>
                      <td>
                        <span className={`badge ${j.isActive !== false ? 'badge-emerald' : 'badge-rose'}`}>
                          {j.isActive !== false ? 'Active' : 'Withdrawn'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleToggleJob(j._id)}>
                          <Power size={13} /> {j.isActive !== false ? 'Withdraw' : 'Reopen'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'applications' && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Job</th>
                    <th>Company</th>
                    <th>Match</th>
                    <th>Status</th>
                    <th>Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a) => (
                    <tr key={a._id}>
                      <td><strong>{a.applicantName}</strong></td>
                      <td>{a.jobTitle}</td>
                      <td className="muted">{a.company}</td>
                      <td><span className="badge badge-indigo">{a.matchScore}%</span></td>
                      <td><span className="badge badge-slate">{a.status}</span></td>
                      <td className="muted">{formatConsistentDate(a.appliedDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
