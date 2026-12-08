import React, { useEffect, useState } from 'react';
import { MapPin, ArrowRight, Building2 } from 'lucide-react';
import { api } from '../services/api';

export default function CompaniesPage({ navigate, onSearchJobs }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getCompanies()
      .then((res) => setCompanies(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Hiring Companies</h1>
          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Explore active employers on LinkedOut and view their open positions.
          </p>
        </div>

        {loading ? (
          <p className="muted">Loading companies...</p>
        ) : (
          <div className="grid-2">
            {companies.map((comp) => (
              <div key={comp.name} className="card card-hover">
                <div className="flex-between" style={{ marginBottom: '0.85rem' }}>
                  <div className="flex-row" style={{ gap: '0.8rem' }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'var(--primary-soft)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '1.5rem'
                      }}
                    >
                      {comp.logo || <Building2 size={20} />}
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{comp.name}</h2>
                      <p className="muted flex-row" style={{ fontSize: '0.82rem' }}>
                        <MapPin size={13} /> {comp.locations.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-emerald">
                    {comp.openRolesCount} Open {comp.openRolesCount === 1 ? 'Role' : 'Roles'}
                  </span>
                </div>

                <div className="flex-row" style={{ marginBottom: '0.9rem' }}>
                  {comp.categories.map((c) => (
                    <span key={c} className="badge badge-slate">
                      {c}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1rem' }}>
                  {comp.jobs.map((job) => (
                    <div
                      key={job._id}
                      className="flex-between"
                      style={{
                        background: 'var(--surface-muted)',
                        padding: '0.55rem 0.75rem',
                        borderRadius: 8,
                        fontSize: '0.84rem'
                      }}
                    >
                      <strong>{job.title}</strong>
                      <span className="muted">
                        {job.type} · {job.salaryRange}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    onSearchJobs({ search: comp.name });
                    navigate('jobs');
                  }}
                >
                  View All {comp.name} Roles <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
