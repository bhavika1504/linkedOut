import React, { useEffect, useState } from 'react';
import { Search, MapPin, Briefcase, Sparkles, CheckCircle2, Users, Filter } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import JobDetailModal from '../components/JobDetailModal';

const PAGE_SIZE = 6;

export default function JobsPage({ initialFilters = {}, notify, navigate }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    location: initialFilters.location || '',
    category: initialFilters.category || 'All',
    type: 'All',
    employmentType: 'All',
    postedDate: ''
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: initialFilters.search ?? prev.search,
      category: initialFilters.category ?? prev.category
    }));
    setPageNum(1);
  }, [initialFilters]);

  const fetchJobs = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const res = await api.getJobs(activeFilters);
      setJobs(res.data || []);
      setPageNum(1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getJobCategories().then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    fetchJobs(filters);
  }, [filters.category, filters.type, filters.employmentType, filters.postedDate, user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(filters);
  };

  const handleApply = async (jobId, payload) => {
    if (!user) {
      notify('Please sign in as a Student to apply for jobs.', 'info');
      navigate('auth');
      return;
    }
    try {
      await api.applyToJob({ jobId, ...payload });
      notify('Application submitted! Track it in your Dashboard.', 'success');
      fetchJobs(filters);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const totalPages = Math.max(1, Math.ceil(jobs.length / PAGE_SIZE));
  const paginatedJobs = jobs.slice((pageNum - 1) * PAGE_SIZE, pageNum * PAGE_SIZE);

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Explore Job Listings</h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Consistent Match Scores and Eligibility checks powered by your Career Twin.
            </p>
          </div>
          {user?.role === 'recruiter' && (
            <button className="btn btn-primary" onClick={() => navigate('recruiter-dashboard')}>
              + Post a Job
            </button>
          )}
        </div>

        <form className="card" style={{ marginBottom: '1.5rem' }} onSubmit={handleSearchSubmit}>
          <div className="grid-4" style={{ alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Keyword or Skill</label>
              <input
                className="input"
                placeholder="React, Node.js, FinPulse..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Location</label>
              <input
                className="input"
                placeholder="Bangalore, Remote..."
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Domain Category</label>
              <select
                className="select"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-row" style={{ gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                <Search size={15} /> Search
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const reset = {
                    search: '',
                    location: '',
                    category: 'All',
                    type: 'All',
                    employmentType: 'All',
                    postedDate: ''
                  };
                  setFilters(reset);
                  fetchJobs(reset);
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div
            className="flex-row"
            style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}
          >
            <span className="muted flex-row" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              <Filter size={13} /> Filters:
            </span>
            <select
              className="select"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="All">Work Type: All</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>

            <select
              className="select"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              value={filters.employmentType}
              onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}
            >
              <option value="All">Engagement: All</option>
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Part-time">Part-time</option>
            </select>

            <select
              className="select"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              value={filters.postedDate}
              onChange={(e) => setFilters({ ...filters, postedDate: e.target.value })}
            >
              <option value="">Posted: Anytime</option>
              <option value="today">Last 24 Hours</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
            </select>
          </div>
        </form>

        {loading ? (
          <p className="muted">Loading opportunities...</p>
        ) : jobs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <h3 style={{ marginBottom: '0.4rem' }}>No matching jobs found</h3>
            <p className="muted">Try broadening your keyword, location, or category filters.</p>
          </div>
        ) : (
          <>
            <div className="grid-2">
              {paginatedJobs.map((job) => (
                <div
                  key={job._id}
                  className="card card-hover"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => setSelectedJob(job)}
                >
                  <div>
                    <div className="flex-between" style={{ marginBottom: '0.7rem' }}>
                      <div className="flex-row">
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            background: 'var(--surface-muted)',
                            border: '1px solid var(--border)',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '1.25rem'
                          }}
                        >
                          {job.logo || '💼'}
                        </div>
                        <div>
                          <h3 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{job.title}</h3>
                          <p className="muted" style={{ fontSize: '0.83rem' }}>
                            {job.company} · {job.category}
                          </p>
                        </div>
                      </div>
                      {job.matchScore !== null && job.matchScore !== undefined && (
                        <span
                          className={`badge ${job.matchScore >= 75 ? 'badge-emerald' : 'badge-amber'}`}
                          title={job.matchBreakdown?.summary}
                        >
                          <Sparkles size={12} /> {job.matchScore}% Match
                        </span>
                      )}
                    </div>

                    <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                      {job.description?.slice(0, 125)}...
                    </p>

                    <div className="flex-row" style={{ marginBottom: '0.85rem' }}>
                      {(job.requiredSkills || []).map((sk) => (
                        <span key={sk} className="badge badge-indigo">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    className="flex-between"
                    style={{ borderTop: '1px solid var(--border)', paddingTop: '0.7rem', fontSize: '0.81rem' }}
                  >
                    <div className="flex-row muted">
                      <span className="flex-row">
                        <MapPin size={13} /> {job.location}
                      </span>
                      <span>·</span>
                      <span className="flex-row">
                        <Briefcase size={13} /> {job.type}
                      </span>
                      <span>·</span>
                      <span className="flex-row">
                        <Users size={13} /> {job.applicantsCount || 0}
                      </span>
                    </div>

                    {job.hasApplied ? (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> Applied
                      </span>
                    ) : (
                      <strong style={{ color: 'var(--primary)' }}>{job.salaryRange}</strong>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pageNum === 1}
                  onClick={() => setPageNum((p) => p - 1)}
                >
                  Previous
                </button>
                <span className="muted" style={{ fontSize: '0.82rem' }}>
                  Page {pageNum} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pageNum === totalPages}
                  onClick={() => setPageNum((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <JobDetailModal job={selectedJob} onClose={() => setSelectedJob(null)} onApply={handleApply} />
    </div>
  );
}
