import React, { useEffect, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import { Download, CheckCircle2, Sparkles, Edit3 } from 'lucide-react';
import { api } from '../services/api';

const TEMPLATES = [
  { id: 'modern', name: 'Modern Indigo', desc: 'Clean ATS-friendly layout with indigo section dividers' },
  { id: 'professional', name: 'Professional Classic', desc: 'Traditional serif typography preferred by enterprise ATS' },
  { id: 'creative', name: 'Creative Split', desc: 'Two-column layout with dark sidebar & high visual contrast' }
];

export default function ResumeBuilderPage({ notify, navigate }) {
  const [twin, setTwin] = useState(null);
  const [template, setTemplate] = useState('modern');
  const [customSummary, setCustomSummary] = useState('');
  const [achievementsText, setAchievementsText] = useState(
    'Winner — Smart India Hackathon 2025\nTop 5% on LinkedOut Skill Verification Leaderboard'
  );
  const [loading, setLoading] = useState(true);
  const resumeRef = useRef(null);

  useEffect(() => {
    api
      .getMyCareerTwin()
      .then((res) => {
        setTwin(res.data);
        setCustomSummary(res.data?.personal?.bio || '');
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = () => {
    if (!resumeRef.current) return;
    const filename = `${(twin?.personal?.fullName || 'linkedout_resume')
      .toLowerCase()
      .replace(/\s+/g, '_')}_${template}.pdf`;

    html2pdf()
      .set({
        margin: 0.35,
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      })
      .from(resumeRef.current)
      .save();

    notify('Generating ATS Resume PDF...', 'success');
  };

  if (loading || !twin) {
    return (
      <div className="section">
        <div className="container">
          <p className="muted">Loading Career Twin data for your resume...</p>
        </div>
      </div>
    );
  }

  const achievements = achievementsText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const personal = twin.personal || {};

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>ATS Resume Builder</h1>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              CareerHub-inspired 3-template resume maker auto-synced from your Career Twin with 1-click PDF export.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => navigate('career-twin')}>
              <Edit3 size={15} /> Edit Career Twin
            </button>
            <button className="btn btn-primary" onClick={handleDownloadPdf}>
              <Download size={15} /> Download PDF
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="grid-3" style={{ marginBottom: '1rem' }}>
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplate(tpl.id)}
                className="card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: template === tpl.id ? 'var(--primary)' : 'var(--border)',
                  background: template === tpl.id ? 'var(--primary-soft)' : '#fff'
                }}
              >
                <div className="flex-between" style={{ marginBottom: '0.25rem' }}>
                  <strong>{tpl.name}</strong>
                  {template === tpl.id && <Sparkles size={14} color="var(--primary)" />}
                </div>
                <p className="muted" style={{ fontSize: '0.78rem' }}>
                  {tpl.desc}
                </p>
              </button>
            ))}
          </div>

          <div className="grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tailored ATS Summary</label>
              <textarea
                className="textarea"
                rows={3}
                value={customSummary}
                onChange={(e) => setCustomSummary(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Highlights / Achievements (one per line)</label>
              <textarea
                className="textarea"
                rows={3}
                value={achievementsText}
                onChange={(e) => setAchievementsText(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Resume Preview */}
        <div ref={resumeRef} className={`resume-paper resume-${template}`}>
          {template === 'creative' ? (
            <div className="resume-creative-grid">
              <div className="resume-creative-sidebar">
                <h1 style={{ color: '#fff', fontSize: '1.45rem', marginBottom: '0.25rem' }}>{personal.fullName}</h1>
                <p style={{ color: '#c7d2fe', fontSize: '0.82rem', marginBottom: '1rem' }}>{personal.headline}</p>

                <h2>Contact</h2>
                <p style={{ fontSize: '0.78rem', marginBottom: '0.2rem' }}>{personal.email}</p>
                <p style={{ fontSize: '0.78rem', marginBottom: '0.2rem' }}>{personal.phone}</p>
                <p style={{ fontSize: '0.78rem', marginBottom: '0.2rem' }}>{personal.location}</p>
                {personal.github && <p style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>{personal.github}</p>}

                <h2>Verified Skills</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.4rem' }}>
                  {(twin.skills || []).map((sk, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.74rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 4,
                        background: sk.verified ? '#059669' : 'rgba(255,255,255,0.12)',
                        color: '#fff'
                      }}
                    >
                      {sk.name} {sk.verified ? '✓' : ''}
                    </span>
                  ))}
                </div>

                {twin.certifications?.length > 0 && (
                  <>
                    <h2>Certifications</h2>
                    {twin.certifications.map((c, idx) => (
                      <div key={idx} style={{ fontSize: '0.78rem', marginBottom: '0.4rem' }}>
                        <strong>{c.name}</strong>
                        <div style={{ color: '#cbd5e1' }}>
                          {c.issuer} ({c.issueDate})
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div>
                <h2>Summary</h2>
                <p>{customSummary}</p>

                {twin.experience?.length > 0 && (
                  <>
                    <h2>Experience</h2>
                    {twin.experience.map((exp, idx) => (
                      <div key={idx} style={{ marginBottom: '0.75rem' }}>
                        <div className="flex-between">
                          <strong>
                            {exp.role} · {exp.company}
                          </strong>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                          </span>
                        </div>
                        <ul style={{ paddingLeft: '1.1rem', marginTop: '0.25rem' }}>
                          {(exp.responsibilities || []).map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </>
                )}

                {twin.projects?.length > 0 && (
                  <>
                    <h2>Projects</h2>
                    {twin.projects.map((p, idx) => (
                      <div key={idx} style={{ marginBottom: '0.7rem' }}>
                        <div className="flex-between">
                          <strong>{p.title}</strong>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {p.startDate} – {p.endDate}
                          </span>
                        </div>
                        <p>{p.description}</p>
                      </div>
                    ))}
                  </>
                )}

                {twin.education?.length > 0 && (
                  <>
                    <h2>Education</h2>
                    {twin.education.map((edu, idx) => (
                      <div key={idx} style={{ marginBottom: '0.45rem' }}>
                        <strong>{edu.institution}</strong> — {edu.degree} in {edu.fieldOfStudy} ({edu.startYear}–
                        {edu.endYear}) · {edu.grade}
                      </div>
                    ))}
                  </>
                )}

                {achievements.length > 0 && (
                  <>
                    <h2>Achievements</h2>
                    <ul style={{ paddingLeft: '1.1rem' }}>
                      {achievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div style={{ textAlign: template === 'professional' ? 'center' : 'left', marginBottom: '0.85rem' }}>
                <h1>{personal.fullName}</h1>
                <p style={{ fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>{personal.headline}</p>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  {[personal.email, personal.phone, personal.location, personal.github, personal.linkedIn]
                    .filter(Boolean)
                    .join('  |  ')}
                </p>
              </div>

              <h2>Professional Summary</h2>
              <p>{customSummary}</p>

              <h2>Technical Skills</h2>
              <p>
                {(twin.skills || []).map((sk, idx) => (
                  <span key={idx}>
                    <strong>{sk.name}</strong>
                    {sk.verified ? ` [Verified ${sk.verifiedScore}%]` : ''}
                    {idx < twin.skills.length - 1 ? ' · ' : ''}
                  </span>
                ))}
              </p>

              {twin.experience?.length > 0 && (
                <>
                  <h2>Experience</h2>
                  {twin.experience.map((exp, idx) => (
                    <div key={idx} style={{ marginBottom: '0.75rem' }}>
                      <div className="flex-between">
                        <strong>
                          {exp.role} — {exp.company} ({exp.location})
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}
                        </span>
                      </div>
                      <ul style={{ paddingLeft: '1.2rem', marginTop: '0.25rem' }}>
                        {(exp.responsibilities || []).map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </>
              )}

              {twin.projects?.length > 0 && (
                <>
                  <h2>Key Projects</h2>
                  {twin.projects.map((p, idx) => (
                    <div key={idx} style={{ marginBottom: '0.7rem' }}>
                      <div className="flex-between">
                        <strong>
                          {p.title} ({(p.technologies || []).join(', ')})
                        </strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {p.startDate} – {p.endDate}
                        </span>
                      </div>
                      <p>{p.description}</p>
                      {p.highlights?.length > 0 && (
                        <ul style={{ paddingLeft: '1.2rem', marginTop: '0.2rem' }}>
                          {p.highlights.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </>
              )}

              {twin.education?.length > 0 && (
                <>
                  <h2>Education</h2>
                  {twin.education.map((edu, idx) => (
                    <div key={idx} className="flex-between" style={{ marginBottom: '0.4rem' }}>
                      <div>
                        <strong>{edu.institution}</strong> — {edu.degree} ({edu.fieldOfStudy})
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {edu.startYear}–{edu.endYear} · {edu.grade}
                      </span>
                    </div>
                  ))}
                </>
              )}

              {achievements.length > 0 && (
                <>
                  <h2>Achievements &amp; Certifications</h2>
                  <ul style={{ paddingLeft: '1.2rem' }}>
                    {achievements.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                    {(twin.certifications || []).map((c, idx) => (
                      <li key={`cert-${idx}`}>
                        {c.name} — {c.issuer} ({c.issueDate})
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
