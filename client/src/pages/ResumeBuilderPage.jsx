import React, { useEffect, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import { Download, Save, Sparkles, Edit3 } from 'lucide-react';
import { api } from '../services/api';

const TEMPLATES = [
  { id: 'modern', name: 'Modern Indigo', desc: 'Clean ATS-friendly layout with indigo section dividers' },
  { id: 'professional', name: 'Professional Classic', desc: 'Traditional serif typography preferred by enterprise ATS' },
  { id: 'creative', name: 'Creative Split', desc: 'Two-column layout with dark sidebar preserving all profile links' }
];

export default function ResumeBuilderPage({ notify, navigate }) {
  const [twin, setTwin] = useState(null);
  const [template, setTemplate] = useState('modern');
  const [customSummary, setCustomSummary] = useState('');
  const [achievementsText, setAchievementsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const resumeRef = useRef(null);

  useEffect(() => {
    api
      .getMyCareerTwin()
      .then((res) => {
        const data = res.data;
        setTwin(data);
        setTemplate(data?.resumeSettings?.preferredTemplate || 'modern');
        setCustomSummary(data?.resumeSettings?.customSummary || data?.personal?.bio || '');
        setAchievementsText((data?.resumeSettings?.achievements || []).join('\n'));
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const achievements = achievementsText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const handleSavePreset = async () => {
    if (!twin) return;
    setSaving(true);
    try {
      const res = await api.updateMyCareerTwin({
        resumeSettings: {
          preferredTemplate: template,
          customSummary,
          achievements
        }
      });
      setTwin(res.data);
      notify('Default ATS resume template and summary saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    try {
      const res = await api.generateResumeSummary();
      setCustomSummary(res.data.summary);
      notify('Gemini drafted a summary from your Career Twin. Review it before saving.', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setGeneratingSummary(false);
    }
  };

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

  const personal = twin.personal || {};
  const contactItems = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedIn,
    personal.github,
    personal.portfolio
  ].filter(Boolean);

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>ATS Resume Builder</h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Switch freely between templates — all Career Twin details, LinkedIn links, projects, and verified scores are preserved.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => navigate('career-twin')}>
              <Edit3 size={15} /> Edit Career Twin
            </button>
            <button className="btn btn-secondary" disabled={saving} onClick={handleSavePreset}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save as Default'}
            </button>
            <button className="btn btn-primary" onClick={handleDownloadPdf}>
              <Download size={15} /> Download PDF
            </button>
          </div>
        </div>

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
                  background: template === tpl.id ? 'var(--primary-soft)' : '#ffffff'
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
              <div className="flex-between">
                <label className="form-label">Tailored ATS Summary</label>
                <button className="btn btn-secondary" type="button" disabled={generatingSummary} onClick={handleGenerateSummary}>
                  <Sparkles size={14} /> {generatingSummary ? 'Generating...' : 'Generate with Gemini'}
                </button>
              </div>
              <textarea
                className="textarea"
                rows={3}
                value={customSummary}
                onChange={(e) => setCustomSummary(e.target.value)}
              />
              <small className="muted">Your profile details are sent to Google Gemini to draft this summary. Review it before saving.</small>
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

        {/* Resume Paper Preview */}
        <div ref={resumeRef} className={`resume-paper resume-${template}`}>
          {template === 'creative' ? (
            <div className="resume-creative-grid">
              <div className="resume-creative-sidebar">
                <h1 style={{ color: '#fff', fontSize: '1.42rem', marginBottom: '0.25rem' }}>{personal.fullName}</h1>
                <p style={{ color: '#c7d2fe', fontSize: '0.82rem', marginBottom: '1rem' }}>{personal.headline}</p>

                <h2>Contact &amp; Links</h2>
                {personal.email && <p style={{ fontSize: '0.77rem', marginBottom: '0.2rem' }}>{personal.email}</p>}
                {personal.phone && <p style={{ fontSize: '0.77rem', marginBottom: '0.2rem' }}>{personal.phone}</p>}
                {personal.location && <p style={{ fontSize: '0.77rem', marginBottom: '0.2rem' }}>{personal.location}</p>}
                {personal.linkedIn && (
                  <p style={{ fontSize: '0.74rem', marginBottom: '0.2rem', wordBreak: 'break-all' }}>
                    LinkedIn: {personal.linkedIn}
                  </p>
                )}
                {personal.github && (
                  <p style={{ fontSize: '0.74rem', marginBottom: '0.2rem', wordBreak: 'break-all' }}>
                    GitHub: {personal.github}
                  </p>
                )}
                {personal.portfolio && (
                  <p style={{ fontSize: '0.74rem', marginBottom: '0.2rem', wordBreak: 'break-all' }}>
                    Portfolio: {personal.portfolio}
                  </p>
                )}

                <h2>Skills</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.4rem' }}>
                  {(twin.skills || []).map((sk, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.73rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 4,
                        background: sk.verified ? '#059669' : 'rgba(255,255,255,0.14)',
                        color: '#fff'
                      }}
                    >
                      {sk.name}
                      {sk.verified ? ` ✓ (${sk.verifiedScore}%)` : ''}
                    </span>
                  ))}
                </div>

                {twin.certifications?.length > 0 && (
                  <>
                    <h2>Certifications</h2>
                    {twin.certifications.map((c, idx) => (
                      <div key={idx} style={{ fontSize: '0.77rem', marginBottom: '0.4rem' }}>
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
                            {exp.role} · {exp.company} {exp.location ? `(${exp.location})` : ''}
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
                      <div key={idx} style={{ marginBottom: '0.75rem' }}>
                        <div className="flex-between">
                          <strong>
                            {p.title}
                            {p.technologies?.length > 0 ? ` (${p.technologies.join(', ')})` : ''}
                          </strong>
                          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {p.startDate} – {p.endDate}
                          </span>
                        </div>
                        <p>{p.description}</p>
                        {p.highlights?.length > 0 && (
                          <ul style={{ paddingLeft: '1.1rem', marginTop: '0.2rem' }}>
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
                      <div key={idx} style={{ marginBottom: '0.45rem' }}>
                        <strong>{edu.institution}</strong> — {edu.degree} in {edu.fieldOfStudy} ({edu.startYear}–
                        {edu.endYear}) · {edu.grade}
                        {edu.activities ? <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{edu.activities}</div> : null}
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
                <p style={{ fontSize: '0.79rem', color: '#64748b', wordBreak: 'break-word' }}>
                  {contactItems.join('  |  ')}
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
                          {exp.role} — {exp.company} {exp.location ? `(${exp.location})` : ''}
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
                          {p.title}
                          {p.technologies?.length > 0 ? ` (${p.technologies.join(', ')})` : ''}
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
                    <div key={idx} style={{ marginBottom: '0.4rem' }}>
                      <div className="flex-between">
                        <div>
                          <strong>{edu.institution}</strong> — {edu.degree} ({edu.fieldOfStudy})
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          {edu.startYear}–{edu.endYear} · {edu.grade}
                        </span>
                      </div>
                      {edu.activities && (
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{edu.activities}</div>
                      )}
                    </div>
                  ))}
                </>
              )}

              {(achievements.length > 0 || twin.certifications?.length > 0) && (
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
