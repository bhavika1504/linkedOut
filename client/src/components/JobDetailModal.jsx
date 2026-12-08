import React, { useState } from 'react';
import { X, MapPin, Briefcase, Clock, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function JobDetailModal({ job, onClose, onApply }) {
  const { user } = useAuth();
  const [notes, setNotes] = useState('Applied with LinkedOut ATS Resume');
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;

  const handleApply = async () => {
    setSubmitting(true);
    try {
      await onApply(job._id, notes);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex-between" style={{ marginBottom: '1rem' }}>
          <div className="flex-row" style={{ gap: '0.85rem' }}>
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
              {job.logo || '💼'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{job.title}</h2>
              <p className="muted" style={{ fontSize: '0.9rem' }}>
                {job.company} · {job.salaryRange}
              </p>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="flex-row" style={{ marginBottom: '1.1rem' }}>
          <span className="badge badge-slate">
            <MapPin size={12} /> {job.location}
          </span>
          <span className="badge badge-indigo">
            <Briefcase size={12} /> {job.type} · {job.employmentType}
          </span>
          <span className="badge badge-sky">
            <Clock size={12} /> {job.experienceLevel}
          </span>
          {job.matchScore !== null && job.matchScore !== undefined && (
            <span className={`badge ${job.matchScore >= 75 ? 'badge-emerald' : 'badge-amber'}`}>
              <Sparkles size={12} /> {job.matchScore}% Career Twin Match
            </span>
          )}
        </div>

        {job.eligibility && !job.eligibility.eligible && (
          <div
            style={{
              background: 'var(--amber-soft)',
              border: '1px solid #fde68a',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              fontSize: '0.85rem',
              color: '#92400e'
            }}
          >
            <div className="flex-row" style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
              <AlertTriangle size={15} /> Eligibility Note
            </div>
            <ul style={{ paddingLeft: '1.1rem' }}>
              {job.eligibility.reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.35rem' }}>About the Role</h3>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>{job.description}</p>
        </div>

        {job.responsibilities?.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.35rem' }}>Responsibilities</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              {job.responsibilities.map((r, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: '1rem' }}>
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>Required Skills</h4>
            <div className="flex-row">
              {(job.requiredSkills || []).map((skill) => (
                <span key={skill} className="badge badge-indigo">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>Preferred Skills</h4>
            <div className="flex-row">
              {(job.preferredSkills || []).length > 0 ? (
                job.preferredSkills.map((skill) => (
                  <span key={skill} className="badge badge-slate">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="muted" style={{ fontSize: '0.82rem' }}>
                  None specified
                </span>
              )}
            </div>
          </div>
        </div>

        {job.eligibilityCriteria && (
          <div
            style={{
              background: 'var(--surface-muted)',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              marginBottom: '1.15rem',
              fontSize: '0.82rem',
              color: 'var(--ink-muted)'
            }}
          >
            <strong>Eligibility Criteria:</strong> Min CGPA {job.eligibilityCriteria.minCgpa || 'N/A'} · Branches:{' '}
            {(job.eligibilityCriteria.allowedBranches || []).join(', ')} · Batches:{' '}
            {(job.eligibilityCriteria.graduationYears || []).join(', ')}
          </div>
        )}

        {user?.role === 'student' && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            {job.hasApplied ? (
              <div className="badge badge-emerald" style={{ padding: '0.55rem 0.9rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} /> You have already applied to this position
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Application Note / Resume Reference</label>
                  <input
                    className="input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add a brief note for the recruiter..."
                  />
                </div>
                <div className="flex-between">
                  <span className="muted" style={{ fontSize: '0.8rem' }}>
                    Your Career Twin profile & verified skills will be shared with {job.company}.
                  </span>
                  <button className="btn btn-primary" disabled={submitting} onClick={handleApply}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
