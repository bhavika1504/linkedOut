import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, CheckCircle2, FileText } from 'lucide-react';
import { api } from '../services/api';

const TABS = [
  { id: 'personal', label: 'Personal Info' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'preferences', label: 'Preferences' }
];

export default function CareerTwinPage({ notify, navigate }) {
  const [twin, setTwin] = useState(null);
  const [tab, setTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newSkill, setNewSkill] = useState({ name: '', category: 'Languages', proficiency: 'Intermediate' });
  const [newEdu, setNewEdu] = useState({
    institution: '',
    degree: '',
    fieldOfStudy: '',
    startYear: '',
    endYear: '',
    grade: '',
    activities: ''
  });
  const [newProj, setNewProj] = useState({
    title: '',
    description: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
    startDate: '',
    endDate: ''
  });
  const [newExp, setNewExp] = useState({
    role: '',
    company: '',
    location: '',
    type: 'Internship',
    startDate: '',
    endDate: '',
    responsibilities: ''
  });
  const [newCert, setNewCert] = useState({ name: '', issuer: '', issueDate: '', credentialUrl: '' });

  useEffect(() => {
    api
      .getMyCareerTwin()
      .then((res) => setTwin(res.data))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const saveTwin = async (updated = twin) => {
    setSaving(true);
    try {
      const res = await api.updateMyCareerTwin(updated);
      setTwin(res.data);
      notify('Career Twin saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !twin) {
    return (
      <div className="section">
        <div className="container">
          <p className="muted">Loading your Career Twin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>My Career Twin</h1>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Your single source of truth for smart job matching, skill verification, and ATS resumes.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => navigate('resume-builder')}>
              <FileText size={15} /> Open ATS Resume Builder
            </button>
            <button className="btn btn-primary" disabled={saving} onClick={() => saveTwin(twin)}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Profile Completion Card */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
            <strong>Profile Completion Score</strong>
            <span className="badge badge-indigo">{twin.profileCompletion || 0}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${twin.profileCompletion || 0}%` }} />
          </div>
          <p className="muted" style={{ fontSize: '0.78rem', marginTop: '0.45rem' }}>
            Personal Info (+20) · Education (+20) · 3+ Skills (+20) · 1+ Project (+20) · Experience (+10) · Target Roles (+10)
          </p>
        </div>

        <div className="card">
          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`tab-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'personal' && (
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className="input"
                  value={twin.personal?.fullName || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, fullName: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Professional Headline</label>
                <input
                  className="input"
                  value={twin.personal?.headline || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, headline: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="input"
                  value={twin.personal?.email || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, email: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="input"
                  value={twin.personal?.phone || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, phone: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  className="input"
                  value={twin.personal?.location || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, location: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input
                  className="input"
                  value={twin.personal?.github || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, github: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">LinkedIn URL</label>
                <input
                  className="input"
                  value={twin.personal?.linkedIn || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, linkedIn: e.target.value } })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Portfolio URL</label>
                <input
                  className="input"
                  value={twin.personal?.portfolio || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, portfolio: e.target.value } })}
                />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Professional Bio</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={twin.personal?.bio || ''}
                  onChange={(e) => setTwin({ ...twin, personal: { ...twin.personal, bio: e.target.value } })}
                />
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div>
              <div className="flex-row" style={{ marginBottom: '1rem' }}>
                {(twin.skills || []).map((sk, idx) => (
                  <span
                    key={idx}
                    className={`badge ${sk.verified ? 'badge-emerald' : 'badge-slate'}`}
                    style={{ padding: '0.4rem 0.7rem', fontSize: '0.82rem' }}
                  >
                    {sk.verified && <CheckCircle2 size={13} />}
                    {sk.name} ({sk.proficiency})
                    {sk.verified ? ` · ${sk.verifiedScore}%` : ''}
                    <button
                      type="button"
                      onClick={() =>
                        setTwin({ ...twin, skills: twin.skills.filter((_, i) => i !== idx) })
                      }
                      style={{
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        marginLeft: '0.3rem',
                        color: 'inherit'
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="grid-4" style={{ alignItems: 'end' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Skill Name</label>
                  <input
                    className="input"
                    placeholder="e.g. TypeScript"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Category</label>
                  <select
                    className="select"
                    value={newSkill.category}
                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  >
                    {['Languages', 'Frameworks', 'Databases', 'Tools', 'Soft Skills', 'Other'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Proficiency</label>
                  <select
                    className="select"
                    value={newSkill.proficiency}
                    onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
                  >
                    {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!newSkill.name.trim()) return;
                    setTwin({
                      ...twin,
                      skills: [...(twin.skills || []), { ...newSkill, verified: false, verifiedScore: 0 }]
                    });
                    setNewSkill({ name: '', category: 'Languages', proficiency: 'Intermediate' });
                  }}
                >
                  <Plus size={15} /> Add Skill
                </button>
              </div>
            </div>
          )}

          {tab === 'education' && (
            <div>
              {(twin.education || []).map((edu, idx) => (
                <div key={idx} className="card flex-between" style={{ marginBottom: '0.75rem', padding: '0.9rem' }}>
                  <div>
                    <strong>
                      {edu.degree} — {edu.fieldOfStudy}
                    </strong>
                    <div className="muted" style={{ fontSize: '0.84rem' }}>
                      {edu.institution} · {edu.startYear}–{edu.endYear} · {edu.grade}
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setTwin({ ...twin, education: twin.education.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <div className="grid-3" style={{ marginTop: '1rem' }}>
                <input
                  className="input"
                  placeholder="Institution"
                  value={newEdu.institution}
                  onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Degree (e.g. B.Tech)"
                  value={newEdu.degree}
                  onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Field of Study"
                  value={newEdu.fieldOfStudy}
                  onChange={(e) => setNewEdu({ ...newEdu, fieldOfStudy: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Start Year"
                  value={newEdu.startYear}
                  onChange={(e) => setNewEdu({ ...newEdu, startYear: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="End Year"
                  value={newEdu.endYear}
                  onChange={(e) => setNewEdu({ ...newEdu, endYear: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Grade (e.g. 8.8 CGPA)"
                  value={newEdu.grade}
                  onChange={(e) => setNewEdu({ ...newEdu, grade: e.target.value })}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.75rem' }}
                onClick={() => {
                  if (!newEdu.institution.trim()) return;
                  setTwin({ ...twin, education: [...(twin.education || []), newEdu] });
                  setNewEdu({
                    institution: '',
                    degree: '',
                    fieldOfStudy: '',
                    startYear: '',
                    endYear: '',
                    grade: '',
                    activities: ''
                  });
                }}
              >
                <Plus size={14} /> Add Education
              </button>
            </div>
          )}

          {tab === 'projects' && (
            <div>
              {(twin.projects || []).map((p, idx) => (
                <div key={idx} className="card flex-between" style={{ marginBottom: '0.75rem', padding: '0.9rem' }}>
                  <div>
                    <strong>{p.title}</strong>
                    <p className="muted" style={{ fontSize: '0.84rem' }}>
                      {p.description}
                    </p>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setTwin({ ...twin, projects: twin.projects.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <div className="grid-2" style={{ marginTop: '1rem' }}>
                <input
                  className="input"
                  placeholder="Project Title"
                  value={newProj.title}
                  onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Technologies (comma separated)"
                  value={newProj.technologies}
                  onChange={(e) => setNewProj({ ...newProj, technologies: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Start Date (e.g. Jan 2025)"
                  value={newProj.startDate}
                  onChange={(e) => setNewProj({ ...newProj, startDate: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="End Date (e.g. May 2025)"
                  value={newProj.endDate}
                  onChange={(e) => setNewProj({ ...newProj, endDate: e.target.value })}
                />
                <textarea
                  className="textarea"
                  style={{ gridColumn: '1 / -1' }}
                  placeholder="Project description"
                  value={newProj.description}
                  onChange={(e) => setNewProj({ ...newProj, description: e.target.value })}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.75rem' }}
                onClick={() => {
                  if (!newProj.title.trim()) return;
                  setTwin({
                    ...twin,
                    projects: [
                      ...(twin.projects || []),
                      {
                        ...newProj,
                        technologies: newProj.technologies
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                        highlights: []
                      }
                    ]
                  });
                  setNewProj({
                    title: '',
                    description: '',
                    technologies: '',
                    liveUrl: '',
                    githubUrl: '',
                    startDate: '',
                    endDate: ''
                  });
                }}
              >
                <Plus size={14} /> Add Project
              </button>
            </div>
          )}

          {tab === 'experience' && (
            <div>
              {(twin.experience || []).map((exp, idx) => (
                <div key={idx} className="card flex-between" style={{ marginBottom: '0.75rem', padding: '0.9rem' }}>
                  <div>
                    <strong>
                      {exp.role} @ {exp.company}
                    </strong>
                    <div className="muted" style={{ fontSize: '0.82rem' }}>
                      {exp.type} · {exp.startDate} – {exp.endDate || 'Present'}
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setTwin({ ...twin, experience: twin.experience.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <div className="grid-3" style={{ marginTop: '1rem' }}>
                <input
                  className="input"
                  placeholder="Role (e.g. SDE Intern)"
                  value={newExp.role}
                  onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Company"
                  value={newExp.company}
                  onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                />
                <select
                  className="select"
                  value={newExp.type}
                  onChange={(e) => setNewExp({ ...newExp, type: e.target.value })}
                >
                  {['Internship', 'Full-time', 'Part-time', 'Freelance'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Start Date"
                  value={newExp.startDate}
                  onChange={(e) => setNewExp({ ...newExp, startDate: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="End Date"
                  value={newExp.endDate}
                  onChange={(e) => setNewExp({ ...newExp, endDate: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Location"
                  value={newExp.location}
                  onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                />
                <textarea
                  className="textarea"
                  style={{ gridColumn: '1 / -1' }}
                  placeholder="Responsibilities (one per line)"
                  value={newExp.responsibilities}
                  onChange={(e) => setNewExp({ ...newExp, responsibilities: e.target.value })}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.75rem' }}
                onClick={() => {
                  if (!newExp.role.trim() || !newExp.company.trim()) return;
                  setTwin({
                    ...twin,
                    experience: [
                      ...(twin.experience || []),
                      {
                        ...newExp,
                        isCurrent: !newExp.endDate,
                        responsibilities: newExp.responsibilities
                          .split('\n')
                          .map((r) => r.trim())
                          .filter(Boolean)
                      }
                    ]
                  });
                  setNewExp({
                    role: '',
                    company: '',
                    location: '',
                    type: 'Internship',
                    startDate: '',
                    endDate: '',
                    responsibilities: ''
                  });
                }}
              >
                <Plus size={14} /> Add Experience
              </button>
            </div>
          )}

          {tab === 'certifications' && (
            <div>
              {(twin.certifications || []).map((c, idx) => (
                <div key={idx} className="card flex-between" style={{ marginBottom: '0.75rem', padding: '0.9rem' }}>
                  <div>
                    <strong>{c.name}</strong>
                    <div className="muted" style={{ fontSize: '0.82rem' }}>
                      {c.issuer} · {c.issueDate}
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setTwin({ ...twin, certifications: twin.certifications.filter((_, i) => i !== idx) })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <div className="grid-4" style={{ marginTop: '1rem' }}>
                <input
                  className="input"
                  placeholder="Certificate Name"
                  value={newCert.name}
                  onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Issuer"
                  value={newCert.issuer}
                  onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Year"
                  value={newCert.issueDate}
                  onChange={(e) => setNewCert({ ...newCert, issueDate: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (!newCert.name.trim()) return;
                    setTwin({ ...twin, certifications: [...(twin.certifications || []), newCert] });
                    setNewCert({ name: '', issuer: '', issueDate: '', credentialUrl: '' });
                  }}
                >
                  <Plus size={14} /> Add Cert
                </button>
              </div>
            </div>
          )}

          {tab === 'preferences' && (
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Target Roles (comma separated)</label>
                <input
                  className="input"
                  value={(twin.preferences?.targetRoles || []).join(', ')}
                  onChange={(e) =>
                    setTwin({
                      ...twin,
                      preferences: {
                        ...twin.preferences,
                        targetRoles: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      }
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Locations (comma separated)</label>
                <input
                  className="input"
                  value={(twin.preferences?.preferredLocations || []).join(', ')}
                  onChange={(e) =>
                    setTwin({
                      ...twin,
                      preferences: {
                        ...twin.preferences,
                        preferredLocations: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      }
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Expected Salary</label>
                <input
                  className="input"
                  value={twin.preferences?.expectedSalary || ''}
                  onChange={(e) =>
                    setTwin({
                      ...twin,
                      preferences: { ...twin.preferences, expectedSalary: e.target.value }
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Notice Period</label>
                <input
                  className="input"
                  value={twin.preferences?.noticePeriod || ''}
                  onChange={(e) =>
                    setTwin({
                      ...twin,
                      preferences: { ...twin.preferences, noticePeriod: e.target.value }
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
