import React, { useEffect, useState } from 'react';
import { Search, Sparkles, Award, FileText, Briefcase, ArrowRight, Layers, MapPin } from 'lucide-react';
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
      {/* Hero Section inspired by CareerHub */}
      <section className="hero">
        <div className="container hero-inner">
          <span
            className="badge"
            style={{
              background: 'rgba(255,255,255,0.16)',
              color: '#fff',
              marginBottom: '1rem',
              fontSize: '0.8rem'
            }}
          >
            <Sparkles size={13} /> Career Twin · Smart Job Matching · Verified Skill Badges
          </span>
          <h1>
            Build Your <span className="hero-highlight">Career Twin</span> &amp; Land Verified Opportunities
          </h1>
          <p>
            Create a living professional profile, generate ATS-ready resumes in 3 templates, pass timed skill
            assessments to rank on the global leaderboard, and match directly with hiring recruiters.
          </p>

          <form className="hero-search" onSubmit={handleHeroSubmit}>
            <input
              type="text"
              placeholder="Search roles, skills (e.g. React, Node.js, Python), or companies..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-lg">
              <Search size={17} /> Find Jobs
            </button>
          </form>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>How LinkedOut Works</h2>
              <p className="muted" style={{ fontSize: '0.9rem' }}>
                From skill verification to offer letter in three focused steps.
              </p>
            </div>
          </div>

          <div className="grid-3">
            <div className="card card-hover" onClick={() => navigate('career-twin')} style={{ cursor: 'pointer' }}>
              <div className="badge badge-indigo" style={{ marginBottom: '0.75rem' }}>
                <FileText size={14} /> Step 1 · Career Twin &amp; ATS Resume
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Craft Your Living Profile
              </h3>
              <p className="muted" style={{ fontSize: '0.87rem' }}>
                Populate your Education, Skills, Projects, and Experience once — then export Modern, Professional, or
                Creative ATS resumes as PDF.
              </p>
            </div>

            <div className="card card-hover" onClick={() => navigate('assessments')} style={{ cursor: 'pointer' }}>
              <div className="badge badge-emerald" style={{ marginBottom: '0.75rem' }}>
                <Award size={14} /> Step 2 · Skill Assessments
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Verify Skills &amp; Climb Ranks
              </h3>
              <p className="muted" style={{ fontSize: '0.87rem' }}>
                Pass timed technical quizzes (70%+) to unlock Verified badges on your Career Twin and earn points on the
                Global Leaderboard.
              </p>
            </div>

            <div className="card card-hover" onClick={() => navigate('jobs')} style={{ cursor: 'pointer' }}>
              <div className="badge badge-sky" style={{ marginBottom: '0.75rem' }}>
                <Briefcase size={14} /> Step 3 · Smart Matching
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                Apply &amp; Track Lifecycle
              </h3>
              <p className="muted" style={{ fontSize: '0.87rem' }}>
                See instant Match Scores and eligibility checks for every role, apply with one click, and follow your
                real-time Application Timeline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid (CareerHub parity) */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '1.15rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Explore by Domain</h2>
              <p className="muted" style={{ fontSize: '0.88rem' }}>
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
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      display: 'grid',
                      placeItems: 'center'
                    }}
                  >
                    <Layers size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{cat.name}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      {cat.count} open {cat.count === 1 ? 'role' : 'roles'}
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} color="var(--ink-subtle)" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: '1.15rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Featured Openings</h2>
              <p className="muted" style={{ fontSize: '0.88rem' }}>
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
                  <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '1.6rem' }}>{job.logo || '💼'}</span>
                    <span className="badge badge-indigo">{job.type}</span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem' }}>{job.title}</h3>
                  <p className="muted" style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                    {job.company}
                  </p>
                  <div className="flex-row" style={{ marginBottom: '0.85rem' }}>
                    {(job.requiredSkills || []).slice(0, 3).map((sk) => (
                      <span key={sk} className="badge badge-slate">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex-between" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.65rem', fontSize: '0.8rem' }}>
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
