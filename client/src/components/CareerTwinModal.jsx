import React from 'react';
import { X, CheckCircle2, ExternalLink } from 'lucide-react';

export default function CareerTwinModal({ applicant, twin, onClose }) {
  if (!twin) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex-between" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
              {twin.personal?.fullName || applicant?.name || 'Candidate Career Twin'}
            </h2>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              {twin.personal?.headline}
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="flex-row" style={{ marginBottom: '1rem', fontSize: '0.82rem' }}>
          {twin.personal?.email && <span className="badge badge-slate">{twin.personal.email}</span>}
          {twin.personal?.location && <span className="badge badge-slate">{twin.personal.location}</span>}
          <span className="badge badge-indigo">Profile Completeness: {twin.profileCompletion || 0}%</span>
          {twin.personal?.github && (
            <a className="badge badge-sky" href={twin.personal.github} target="_blank" rel="noreferrer">
              GitHub <ExternalLink size={11} />
            </a>
          )}
          {twin.personal?.linkedIn && (
            <a className="badge badge-sky" href={twin.personal.linkedIn} target="_blank" rel="noreferrer">
              LinkedIn <ExternalLink size={11} />
            </a>
          )}
        </div>

        {twin.personal?.bio && (
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>{twin.personal.bio}</p>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.45rem' }}>Skills & Verifications</h3>
          <div className="flex-row">
            {(twin.skills || []).map((sk, idx) => (
              <span key={idx} className={`badge ${sk.verified ? 'badge-emerald' : 'badge-slate'}`}>
                {sk.verified && <CheckCircle2 size={12} />}
                {sk.name} · {sk.proficiency}
                {sk.verified ? ` (${sk.verifiedScore}%)` : ''}
              </span>
            ))}
          </div>
        </div>

        {twin.education?.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.45rem' }}>Education</h3>
            {twin.education.map((edu, idx) => (
              <div key={idx} style={{ marginBottom: '0.45rem', fontSize: '0.86rem' }}>
                <strong>{edu.degree}</strong> — {edu.fieldOfStudy} · {edu.institution} ({edu.startYear}–{edu.endYear}) ·{' '}
                <span className="badge badge-indigo">{edu.grade}</span>
              </div>
            ))}
          </div>
        )}

        {twin.experience?.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.45rem' }}>Experience</h3>
            {twin.experience.map((exp, idx) => (
              <div key={idx} className="card" style={{ padding: '0.75rem', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.88rem' }}>
                  {exp.role} @ {exp.company}
                </strong>
                <div className="muted" style={{ fontSize: '0.78rem', marginBottom: '0.3rem' }}>
                  {exp.type} · {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                </div>
                <ul style={{ paddingLeft: '1.1rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  {(exp.responsibilities || []).map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {twin.projects?.length > 0 && (
          <div>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.45rem' }}>Projects</h3>
            {twin.projects.map((p, idx) => (
              <div key={idx} className="card" style={{ padding: '0.75rem', marginBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.88rem' }}>{p.title}</strong>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', margin: '0.2rem 0 0.35rem' }}>
                  {p.description}
                </p>
                <div className="flex-row">
                  {(p.technologies || []).map((t) => (
                    <span key={t} className="badge badge-slate">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
