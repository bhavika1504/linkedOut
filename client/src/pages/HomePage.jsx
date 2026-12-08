import React, { useEffect, useState } from 'react';
import { Search, Award, FileText, Briefcase, ArrowRight, Layers, MapPin } from 'lucide-react';
import { api } from '../services/api';

export default function HomePage({ navigate, onSearchJobs }) {
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);

  useEffect(() => {
    api.getJobCategories().then((res) => setCategories(res.data || [])).catch(() => {});
    api.getJobs().then((res) => setFeaturedJobs((res.data || []).slice(0, 6))).catch(() => {});
  }, []);

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    onSearchJobs({ search: query });
    navigate('jobs');
  };

  return (
    <div>
      {/* Minimal Editorial Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <span className="badge badge-indigo" style={{ marginBottom: '0.9rem' }}>
            Career Twin · Smart Job Matching · Verified Skill Badges
          </span>
          <h1>
            Build Your <span className="hero-highlight">Career Twin</span> &amp; Land Verified Opportunities
          </h1>
          <p>
            Maintain one living profile, generate ATS-ready resumes in three templates, verify your skills through
            timed quizzes, and apply with transparent job match scores.
          </p>

          <form className="hero-search" onSubmit={handleHeroSubmit}>
            <input
              type="text"
              placeholder="Search roles, skills (e.g. React, Node.js, Python), or companies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-lg">
              <Search size={16} /> Find Jobs
            </button>
          </form>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div style={{ marginBottom: '1.15rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Core Workflow</h2>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              From skill verification to interview scheduling in three structured steps.
            </p>
          </div>

          <div className="grid-3">
            <div className="card card-hover" onClick={() => navigate('career-twin')} style={{ cursor: 'pointer' }}>
              <span className="badge badge-indigo" style={{ marginBottom: '0.65rem' }}>
                <FileText size={13} /> 1. Career Twin &amp; Resumes
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Build Once, Export Anywhere
              </h3>
              <p className="muted" style={{ fontSize: '0.85rem' }}>
                Manage education, projects, experience, and links in one profile — switch between Modern, Professional,
                and Creative ATS templates without losing data.
              </p>
            </div>

            <div className="card card-hover" onClick={() => navigate('assessments')} style={{ cursor: 'pointer' }}>
              <span className="badge badge-emerald" style={{ marginBottom: '0.65rem' }}>
                <Award size={13} /> 2. Skill Verification
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Verify Skills &amp; Rank Globally
              </h3>
              <p className="muted" style={{ fontSize: '0.85rem' }}>
                Pass timed quizzes (70%+) to sync Verified badges directly to your Career Twin and compete on the Global
                Ranking Leaderboard.
              </p>
            </div>

            <div className="card card-hover" onClick={() => navigate('jobs')} style={{ cursor: 'pointer' }}>
              <span className="badge badge-sky" style={{ marginBottom: '0.65rem' }}>
                <Briefcase size={13} /> 3. Smart Matching
              </span>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Apply &amp; Track Lifecycle
              </h3>
              <p className="muted" style={{ fontSize: '0.85rem' }}>
                Review your match breakdown and eligibility, preview your attached resume before submitting, and track
                interviews in one consistent timezone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Explore by Domain</h2>
              <p className="muted" style={{ fontSize: '0.86rem' }}>
                Browse active opportunities grouped by engineering specialization.
              </p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('jobs')}>
              All Jobs <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid-3">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="card card-hover flex-between"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  onSearchJobs({ category: cat.name });
                  navigate('jobs');
                }}
              >
                <div className="flex-row">
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      background: 'var(--surface-muted)',
                      border: '1px solid var(--border)',
                      color: 'var(--primary)',
                      display: 'grid',
                      placeItems: 'center'
                    }}
                  >
                    <Layers size={16} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{cat.name}</div>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      {cat.count} open {cat.count === 1 ? 'role' : 'roles'}
                    </div>
                  </div>
                </div>
                <ArrowRight size={15} color="var(--ink-subtle)" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Featured Openings</h2>
              <p className="muted" style={{ fontSize: '0.86rem' }}>
                Fresh roles from verified recruiters looking for students and fresh graduates.
              </p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('companies')}>
              View Companies <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid-3">
            {featuredJobs.map((job) => (
              <div
                key={job._id}
                className="card card-hover"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                onClick={() => navigate('jobs')}
              >
                <div>
                  <div className="flex-between" style={{ marginBottom: '0.7rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{job.logo || '💼'}</span>
                    <span className="badge badge-indigo">{job.type}</span>
                  </div>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '0.2rem' }}>{job.title}</h3>
                  <p className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.7rem' }}>
                    {job.company}
                  </p>
                  <div className="flex-row" style={{ marginBottom: '0.8rem' }}>
                    {(job.requiredSkills || []).slice(0, 3).map((sk) => (
                      <span key={sk} className="badge badge-slate">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  className="flex-between"
                  style={{ borderTop: '1px solid var(--border)', paddingTop: '0.6rem', fontSize: '0.79rem' }}
                >
                  <span className="muted flex-row">
                    <MapPin size={13} /> {job.location}
                  </span>
                  <strong style={{ color: 'var(--primary)' }}>{job.salaryRange}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
