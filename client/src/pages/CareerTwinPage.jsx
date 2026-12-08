import React, { useEffect, useMemo, useState } from 'react';
import { Save, Plus, Trash2, Edit3, CheckCircle2, FileText, RotateCcw, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';

const TABS = [
  { id: 'personal', label: 'Personal Info' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'preferences', label: 'Preferences' }
];

const EMPTY_EDU = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startYear: '',
  endYear: '',
  grade: '',
  activities: ''
};
const EMPTY_PROJ = {
  title: '',
  description: '',
  technologies: '',
  liveUrl: '',
  githubUrl: '',
  highlights: '',
  startDate: '',
  endDate: ''
};
const EMPTY_EXP = {
  role: '',
  company: '',
  location: '',
  type: 'Internship',
  startDate: '',
  endDate: '',
  responsibilities: ''
};
const EMPTY_CERT = { name: '', issuer: '', issueDate: '', credentialUrl: '' };

const computeLiveCompletion = (twin) => {
  if (!twin) return 0;
  let score = 0;
  if (twin.personal?.fullName && twin.personal?.headline && twin.personal?.bio) score += 20;
  if (Array.isArray(twin.education) && twin.education.length > 0) score += 20;
  if (Array.isArray(twin.skills) && twin.skills.length >= 3) score += 20;
  if (Array.isArray(twin.projects) && twin.projects.length >= 1) score += 20;
  if (Array.isArray(twin.experience) && twin.experience.length >= 1) score += 10;
  if (Array.isArray(twin.preferences?.targetRoles) && twin.preferences.targetRoles.length > 0) score += 10;
  return Math.min(100, score);
};

export default function CareerTwinPage({ notify, navigate, onDirtyChange }) {
  const [savedTwin, setSavedTwin] = useState(null);
  const [twin, setTwin] = useState(null);
  const [tab, setTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const [newSkill, setNewSkill] = useState({ name: '', category: 'Languages', proficiency: 'Intermediate' });
  const [eduForm, setEduForm] = useState(EMPTY_EDU);
  const [editingEduIdx, setEditingEduIdx] = useState(null);

  const [projForm, setProjForm] = useState(EMPTY_PROJ);
  const [editingProjIdx, setEditingProjIdx] = useState(null);

  const [expForm, setExpForm] = useState(EMPTY_EXP);
  const [editingExpIdx, setEditingExpIdx] = useState(null);

  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [editingCertIdx, setEditingCertIdx] = useState(null);

  useEffect(() => {
    api
      .getMyCareerTwin()
      .then((res) => {
        setSavedTwin(res.data);
        setTwin(structuredClone(res.data));
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const isDirty = useMemo(() => {
    if (!savedTwin || !twin) return false;
    return JSON.stringify(savedTwin) !== JSON.stringify(twin);
  }, [savedTwin, twin]);

  useEffect(() => {
    if (onDirtyChange) onDirtyChange(isDirty);
  }, [isDirty]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (onDirtyChange) onDirtyChange(false);
    };
  }, [isDirty]);

  const validateBeforeSave = () => {
    if (!twin?.personal?.fullName?.trim()) {
      setTab('personal');
      return 'Full Name is required in Personal Info.';
    }
    if (!twin?.personal?.email?.trim() || !twin.personal.email.includes('@')) {
      setTab('personal');
      return 'A valid Email Address is required in Personal Info.';
    }
    return '';
  };

  const saveTwin = async () => {
    const errMsg = validateBeforeSave();
    if (errMsg) {
      setValidationError(errMsg);
      notify(errMsg, 'error');
      return;
    }
    setValidationError('');
    setSaving(true);
    try {
      const res = await api.updateMyCareerTwin(twin);
      setSavedTwin(res.data);
      setTwin(structuredClone(res.data));
      notify('Career Twin saved successfully!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setTwin(structuredClone(savedTwin));
    setValidationError('');
    setEditingEduIdx(null);
    setEduForm(EMPTY_EDU);
    setEditingProjIdx(null);
    setProjForm(EMPTY_PROJ);
    setEditingExpIdx(null);
    setExpForm(EMPTY_EXP);
    setEditingCertIdx(null);
    setCertForm(EMPTY_CERT);
    setConfirmDiscard(false);
    notify('Unsaved changes discarded.', 'info');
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

  const liveCompletion = computeLiveCompletion(twin);

  // Education Add/Update
  const saveEducationItem = () => {
    if (!eduForm.institution.trim() || !eduForm.degree.trim()) {
      setValidationError('Institution and Degree are required to save an education entry.');
      return;
    }
    setValidationError('');
    const list = [...(twin.education || [])];
    if (editingEduIdx !== null) {
      list[editingEduIdx] = { ...list[editingEduIdx], ...eduForm };
    } else {
      list.push({ ...eduForm });
    }
    setTwin({ ...twin, education: list });
    setEduForm(EMPTY_EDU);
    setEditingEduIdx(null);
  };

  // Project Add/Update
  const saveProjectItem = () => {
    if (!projForm.title.trim()) {
      setValidationError('Project Title is required.');
      return;
    }
    setValidationError('');
    const parsedProj = {
      ...projForm,
      technologies: String(projForm.technologies || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: String(projForm.highlights || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    };
    const list = [...(twin.projects || [])];
    if (editingProjIdx !== null) {
      list[editingProjIdx] = { ...list[editingProjIdx], ...parsedProj };
    } else {
      list.push(parsedProj);
    }
    setTwin({ ...twin, projects: list });
    setProjForm(EMPTY_PROJ);
    setEditingProjIdx(null);
  };

  // Experience Add/Update
  const saveExperienceItem = () => {
    if (!expForm.role.trim() || !expForm.company.trim()) {
      setValidationError('Role and Company are required to save an experience entry.');
      return;
    }
    setValidationError('');
    const parsedExp = {
      ...expForm,
      isCurrent: !expForm.endDate?.trim(),
      responsibilities: String(expForm.responsibilities || '')
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean)
    };
    const list = [...(twin.experience || [])];
    if (editingExpIdx !== null) {
      list[editingExpIdx] = { ...list[editingExpIdx], ...parsedExp };
    } else {
      list.push(parsedExp);
    }
    setTwin({ ...twin, experience: list });
    setExpForm(EMPTY_EXP);
    setEditingExpIdx(null);
  };

  // Certification Add/Update
  const saveCertificationItem = () => {
    if (!certForm.name.trim()) {
      setValidationError('Certificate Name is required.');
      return;
    }
    setValidationError('');
    const list = [...(twin.certifications || [])];
    if (editingCertIdx !== null) {
      list[editingCertIdx] = { ...list[editingCertIdx], ...certForm };
    } else {
      list.push({ ...certForm });
    }
    setTwin({ ...twin, certifications: list });
    setCertForm(EMPTY_CERT);
    setEditingCertIdx(null);
  };

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.15rem' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>My Career Twin</h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Keep your profile up to date for Smart Matching, Eligibility Checks, and ATS Resumes.
            </p>
          </div>
          <div className="flex-row">
            <button className="btn btn-secondary" onClick={() => navigate('resume-builder')}>
              <FileText size={15} /> ATS Resume Builder
            </button>
            {isDirty && (
              <button className="btn btn-secondary" onClick={() => setConfirmDiscard(true)}>
                <RotateCcw size={15} /> Cancel
              </button>
            )}
            <button className="btn btn-primary" disabled={saving || !isDirty} onClick={saveTwin}>
              <Save size={15} /> {saving ? 'Saving...' : isDirty ? 'Save Changes' : 'Saved'}
            </button>
          </div>
        </div>

        {isDirty && (
          <div
            className="card flex-between"
            style={{
              marginBottom: '1rem',
              padding: '0.7rem 1rem',
              borderColor: '#fde68a',
              background: 'var(--amber-soft)',
              color: 'var(--amber)'
            }}
          >
            <span className="flex-row" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              <AlertCircle size={16} /> You have unsaved changes. Click &quot;Save Changes&quot; to persist them.
            </span>
            <div className="flex-row">
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmDiscard(true)}>
                Discard
              </button>
              <button className="btn btn-primary btn-sm" disabled={saving} onClick={saveTwin}>
                Save Now
              </button>
            </div>
          </div>
        )}

        {validationError && (
          <div
            className="card"
            style={{
              marginBottom: '1rem',
              padding: '0.7rem 1rem',
              borderColor: '#fecdd3',
              background: 'var(--rose-soft)',
              color: 'var(--rose)',
              fontSize: '0.85rem'
            }}
          >
            {validationError}
          </div>
        )}

        {/* Profile Completion */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div className="flex-between" style={{ marginBottom: '0.45rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>Profile Completion Score</strong>
            <span className="badge badge-indigo">{liveCompletion}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${liveCompletion}%` }} />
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
                onClick={() => {
                  setTab(t.id);
                  setValidationError('');
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'personal' && (
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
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
                <label className="form-label">Email *</label>
                <input
                  className="input"
                  type="email"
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
                    {edu.activities && (
                      <div className="muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                        {edu.activities}
                      </div>
                    )}
                  </div>
                  <div className="flex-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingEduIdx(idx);
                        setEduForm({ ...EMPTY_EDU, ...edu });
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (editingEduIdx === idx) {
                          setEditingEduIdx(null);
                          setEduForm(EMPTY_EDU);
                        }
                        setTwin({ ...twin, education: twin.education.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="card" style={{ background: 'var(--surface-muted)', marginTop: '1rem' }}>
                <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '0.75rem' }}>
                  {editingEduIdx !== null ? 'Edit Education Entry' : 'Add Education Entry'}
                </strong>
                <div className="grid-3">
                  <input
                    className="input"
                    placeholder="Institution *"
                    value={eduForm.institution}
                    onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Degree * (e.g. B.Tech)"
                    value={eduForm.degree}
                    onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Field of Study (e.g. CSE)"
                    value={eduForm.fieldOfStudy}
                    onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Start Year"
                    value={eduForm.startYear}
                    onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="End Year (e.g. 2026)"
                    value={eduForm.endYear}
                    onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Grade (e.g. 8.8 CGPA)"
                    value={eduForm.grade}
                    onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })}
                  />
                  <input
                    className="input"
                    style={{ gridColumn: '1 / -1' }}
                    placeholder="Activities / Societies (optional)"
                    value={eduForm.activities}
                    onChange={(e) => setEduForm({ ...eduForm, activities: e.target.value })}
                  />
                </div>
                <div className="flex-row" style={{ marginTop: '0.75rem' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveEducationItem}>
                    <Plus size={14} /> {editingEduIdx !== null ? 'Update Education' : 'Add Education'}
                  </button>
                  {editingEduIdx !== null && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingEduIdx(null);
                        setEduForm(EMPTY_EDU);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div>
              <p className="muted" style={{ fontSize: '0.82rem', marginBottom: '0.85rem' }}>
                Verified badge scores are synced automatically from your passed Skill Assessments.
              </p>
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
                      onClick={() => setTwin({ ...twin, skills: twin.skills.filter((_, i) => i !== idx) })}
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
                    const trimmed = newSkill.name.trim();
                    if (!trimmed) return;
                    const exists = (twin.skills || []).some(
                      (s) => s.name.toLowerCase() === trimmed.toLowerCase()
                    );
                    if (exists) {
                      notify(`${trimmed} is already listed on your Career Twin.`, 'info');
                      return;
                    }
                    setTwin({
                      ...twin,
                      skills: [...(twin.skills || []), { ...newSkill, name: trimmed, verified: false, verifiedScore: 0 }]
                    });
                    setNewSkill({ name: '', category: 'Languages', proficiency: 'Intermediate' });
                  }}
                >
                  <Plus size={15} /> Add Skill
                </button>
              </div>
            </div>
          )}

          {tab === 'projects' && (
            <div>
              {(twin.projects || []).map((p, idx) => (
                <div key={idx} className="card flex-between" style={{ marginBottom: '0.75rem', padding: '0.9rem' }}>
                  <div>
                    <strong>{p.title}</strong>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      {(p.technologies || []).join(', ')} {p.startDate ? `· ${p.startDate}–${p.endDate || 'Present'}` : ''}
                    </div>
                    <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.2rem' }}>
                      {p.description}
                    </p>
                  </div>
                  <div className="flex-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingProjIdx(idx);
                        setProjForm({
                          ...EMPTY_PROJ,
                          ...p,
                          technologies: (p.technologies || []).join(', '),
                          highlights: (p.highlights || []).join('\n')
                        });
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (editingProjIdx === idx) {
                          setEditingProjIdx(null);
                          setProjForm(EMPTY_PROJ);
                        }
                        setTwin({ ...twin, projects: twin.projects.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="card" style={{ background: 'var(--surface-muted)', marginTop: '1rem' }}>
                <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '0.75rem' }}>
                  {editingProjIdx !== null ? 'Edit Project Entry' : 'Add Project Entry'}
                </strong>
                <div className="grid-2">
                  <input
                    className="input"
                    placeholder="Project Title *"
                    value={projForm.title}
                    onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Technologies (comma separated)"
                    value={projForm.technologies}
                    onChange={(e) => setProjForm({ ...projForm, technologies: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Start Date (e.g. Jan 2025)"
                    value={projForm.startDate}
                    onChange={(e) => setProjForm({ ...projForm, startDate: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="End Date (e.g. May 2025)"
                    value={projForm.endDate}
                    onChange={(e) => setProjForm({ ...projForm, endDate: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Live URL (optional)"
                    value={projForm.liveUrl}
                    onChange={(e) => setProjForm({ ...projForm, liveUrl: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="GitHub URL (optional)"
                    value={projForm.githubUrl}
                    onChange={(e) => setProjForm({ ...projForm, githubUrl: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    style={{ gridColumn: '1 / -1' }}
                    rows={2}
                    placeholder="Project description"
                    value={projForm.description}
                    onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    style={{ gridColumn: '1 / -1' }}
                    rows={2}
                    placeholder="Key highlights / metrics (one per line)"
                    value={projForm.highlights}
                    onChange={(e) => setProjForm({ ...projForm, highlights: e.target.value })}
                  />
                </div>
                <div className="flex-row" style={{ marginTop: '0.75rem' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveProjectItem}>
                    <Plus size={14} /> {editingProjIdx !== null ? 'Update Project' : 'Add Project'}
                  </button>
                  {editingProjIdx !== null && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingProjIdx(null);
                        setProjForm(EMPTY_PROJ);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </div>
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
                  <div className="flex-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingExpIdx(idx);
                        setExpForm({
                          ...EMPTY_EXP,
                          ...exp,
                          responsibilities: (exp.responsibilities || []).join('\n')
                        });
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (editingExpIdx === idx) {
                          setEditingExpIdx(null);
                          setExpForm(EMPTY_EXP);
                        }
                        setTwin({ ...twin, experience: twin.experience.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="card" style={{ background: 'var(--surface-muted)', marginTop: '1rem' }}>
                <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '0.75rem' }}>
                  {editingExpIdx !== null ? 'Edit Experience Entry' : 'Add Experience Entry'}
                </strong>
                <div className="grid-3">
                  <input
                    className="input"
                    placeholder="Role * (e.g. SDE Intern)"
                    value={expForm.role}
                    onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Company *"
                    value={expForm.company}
                    onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                  />
                  <select
                    className="select"
                    value={expForm.type}
                    onChange={(e) => setExpForm({ ...expForm, type: e.target.value })}
                  >
                    {['Internship', 'Full-time', 'Part-time', 'Freelance'].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <input
                    className="input"
                    placeholder="Start Date"
                    value={expForm.startDate}
                    onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="End Date (leave blank if current)"
                    value={expForm.endDate}
                    onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Location"
                    value={expForm.location}
                    onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                  />
                  <textarea
                    className="textarea"
                    style={{ gridColumn: '1 / -1' }}
                    rows={2}
                    placeholder="Responsibilities (one per line)"
                    value={expForm.responsibilities}
                    onChange={(e) => setExpForm({ ...expForm, responsibilities: e.target.value })}
                  />
                </div>
                <div className="flex-row" style={{ marginTop: '0.75rem' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveExperienceItem}>
                    <Plus size={14} /> {editingExpIdx !== null ? 'Update Experience' : 'Add Experience'}
                  </button>
                  {editingExpIdx !== null && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingExpIdx(null);
                        setExpForm(EMPTY_EXP);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </div>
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
                  <div className="flex-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingCertIdx(idx);
                        setCertForm({ ...EMPTY_CERT, ...c });
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (editingCertIdx === idx) {
                          setEditingCertIdx(null);
                          setCertForm(EMPTY_CERT);
                        }
                        setTwin({ ...twin, certifications: twin.certifications.filter((_, i) => i !== idx) });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="grid-4" style={{ marginTop: '1rem' }}>
                <input
                  className="input"
                  placeholder="Certificate Name *"
                  value={certForm.name}
                  onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Issuer"
                  value={certForm.issuer}
                  onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Issue Year"
                  value={certForm.issueDate}
                  onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                />
                <div className="flex-row">
                  <button type="button" className="btn btn-primary btn-sm" onClick={saveCertificationItem}>
                    <Plus size={14} /> {editingCertIdx !== null ? 'Update' : 'Add'}
                  </button>
                  {editingCertIdx !== null && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingCertIdx(null);
                        setCertForm(EMPTY_CERT);
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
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

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard Unsaved Changes?"
        message="All edits you made since your last save will be lost. Are you sure you want to revert your Career Twin?"
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        onConfirm={handleDiscard}
        onCancel={() => setConfirmDiscard(false)}
      />
    </div>
  );
}
