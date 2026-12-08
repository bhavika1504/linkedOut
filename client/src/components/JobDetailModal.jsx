import React, { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  FileText,
  Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatConsistentDate } from '../utils/dateTime';

const TEMPLATE_OPTIONS = [
  { id: 'modern', label: 'Modern ATS Resume' },
  { id: 'professional', label: 'Professional ATS Resume' },
  { id: 'creative', label: 'Creative ATS Resume' }
];

export default function JobDetailModal({ job, onClose, onApply }) {
  const { user } = useAuth();
  const [notes, setNotes] = useState('');
  const [twin, setTwin] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [showResumePreview, setShowResumePreview] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setConfirmStep(false);
    setShowResumePreview(false);
    setNotes('');
    if (job && user?.role === 'student') {
      api
        .getMyCareerTwin()
        .then((res) => {
          setTwin(res.data);
          setSelectedTemplate(res.data?.resumeSettings?.preferredTemplate || 'modern');
        })
        .catch(() => {});
    }
  }, [job?._id, user?.role]);

  if (!job) return null;

  const selectedLabel = TEMPLATE_OPTIONS.find((t) => t.id === selectedTemplate)?.label || 'Modern ATS Resume';
  const verifiedSkills = (twin?.skills || []).filter((s) => s.verified);
  const summaryText = twin?.resumeSettings?.customSummary || twin?.personal?.bio || '';

  const handleConfirmApply = async () => {
    setSubmitting(true);
    try {
      await onApply(job._id, {
        notes: notes.trim() || `Applied with ${selectedLabel}`,
        resumeSnapshot: {
          template: selectedTemplate,
          title: selectedLabel,
          summary: summaryText,
          achievements: twin?.resumeSettings?.achievements || []
        }
      });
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
                width: 46,
                height: 46,
                borderRadius: 10,
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.4rem'
              }}
            >
              {job.logo || '💼'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{job.title}</h2>
              <p className="muted" style={{ fontSize: '0.88rem' }}>
                {job.company} · {job.salaryRange}
              </p>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="flex-row" style={{ marginBottom: '1rem' }}>
          <span className="badge badge-slate">
            <MapPin size={12} /> {job.location}
          </span>
          <span className="badge badge-indigo">
            <Briefcase size={12} /> {job.type} · {job.employmentType}
          </span>
          <span className="badge badge-sky">
            <Clock size={12} /> {job.experienceLevel}
          </span>
          {job.deadline && (
            <span className="badge badge-slate">Deadline: {formatConsistentDate(job.deadline)}</span>
          )}
          {job.matchScore !== null && job.matchScore !== undefined && (
            <span className={`badge ${job.matchScore >= 75 ? 'badge-emerald' : 'badge-amber'}`}>
              <Sparkles size={12} /> {job.matchScore}% Career Twin Match
            </span>
          )}
        </div>

        {job.matchBreakdown && (
          <div
            style={{
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '0.7rem 0.9rem',
              marginBottom: '1rem',
              fontSize: '0.82rem'
            }}
          >
            <strong>Match Breakdown:</strong> {job.matchBreakdown.summary}
            {job.matchBreakdown.missingRequired?.length > 0 && (
              <div className="muted" style={{ marginTop: '0.25rem' }}>
                Missing required: {job.matchBreakdown.missingRequired.join(', ')}
              </div>
            )}
          </div>
        )}

        {job.eligibility && !job.eligibility.eligible && (
          <div
            style={{
              background: 'var(--amber-soft)',
              border: '1px solid #fde68a',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              fontSize: '0.84rem',
              color: 'var(--amber)'
            }}
          >
            <div className="flex-row" style={{ fontWeight: 700, marginBottom: '0.2rem' }}>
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
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.3rem' }}>About the Role</h3>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>{job.description}</p>
        </div>

        {job.responsibilities?.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.3rem' }}>Responsibilities</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
              {job.responsibilities.map((r, idx) => (
                <li key={idx} style={{ marginBottom: '0.2rem' }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: '1rem' }}>
          <div>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>Required Skills</h4>
            <div className="flex-row">
              {(job.requiredSkills || []).map((skill) => (
                <span key={skill} className="badge badge-indigo">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>Preferred Skills</h4>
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
              padding: '0.7rem 0.9rem',
              marginBottom: '1.1rem',
              fontSize: '0.82rem',
              color: 'var(--ink-muted)'
            }}
          >
            <strong>Eligibility Criteria:</strong> Min CGPA {job.eligibilityCriteria.minCgpa ?? 'N/A'} · Branches:{' '}
            {(job.eligibilityCriteria.allowedBranches || []).join(', ')} · Batches:{' '}
            {(job.eligibilityCriteria.graduationYears || []).join(', ')}
          </div>
        )}

        {user?.role === 'student' && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            {job.hasApplied ? (
              <div className="badge badge-emerald" style={{ padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}>
                <CheckCircle2 size={16} /> You have already applied to this position
              </div>
            ) : !confirmStep ? (
              <>
                <div className="grid-2" style={{ alignItems: 'end', marginBottom: '0.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Select Resume to Attach</label>
                    <select
                      className="select"
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                    >
                      {TEMPLATE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowResumePreview((v) => !v)}
                  >
                    <Eye size={14} /> {showResumePreview ? 'Hide Resume Preview' : 'Preview Attached Resume'}
                  </button>
                </div>

                {showResumePreview && twin && (
                  <div
                    className="card"
                    style={{
                      background: 'var(--surface-muted)',
                      padding: '0.9rem',
                      marginBottom: '0.85rem',
                      fontSize: '0.82rem'
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: '0.35rem' }}>
                      <strong>
                        <FileText size={13} style={{ verticalAlign: 'middle' }} /> {selectedLabel} —{' '}
                        {twin.personal?.fullName}
                      </strong>
                      <span className="badge badge-emerald">{verifiedSkills.length} Verified Skills</span>
                    </div>
                    <div className="muted" style={{ marginBottom: '0.35rem' }}>
                      {twin.personal?.headline}
                    </div>
                    {summaryText && <p style={{ marginBottom: '0.4rem' }}>{summaryText}</p>}
                    <div className="muted">
                      <strong>Links:</strong>{' '}
                      {[twin.personal?.email, twin.personal?.linkedIn, twin.personal?.github, twin.personal?.portfolio]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                    <div className="muted" style={{ marginTop: '0.25rem' }}>
                      <strong>Includes:</strong> {(twin.education || []).length} education ·{' '}
                      {(twin.projects || []).length} projects · {(twin.experience || []).length} experience entries
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Application Note for Recruiter (optional)</label>
                  <input
                    className="input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={`Applying with ${selectedLabel}...`}
                  />
                </div>

                <div className="flex-between">
                  <span className="muted" style={{ fontSize: '0.8rem' }}>
                    Attaching <strong>{selectedLabel}</strong> + Career Twin ({twin?.profileCompletion || 0}% complete)
                  </span>
                  <button type="button" className="btn btn-primary" onClick={() => setConfirmStep(true)}>
                    Review &amp; Apply
                  </button>
                </div>
              </>
            ) : (
              <div
                className="card"
                style={{
                  background: 'var(--surface-muted)',
                  padding: '1rem',
                  borderColor: 'var(--primary)'
                }}
              >
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                  Confirm Job Application
                </h4>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: '0.6rem' }}>
                  You are applying to <strong>{job.title}</strong> at <strong>{job.company}</strong>.
                </p>
                <ul style={{ fontSize: '0.82rem', paddingLeft: '1.15rem', marginBottom: '0.85rem' }}>
                  <li>
                    <strong>Attached Resume:</strong> {selectedLabel} ({twin?.personal?.fullName || user.name})
                  </li>
                  <li>
                    <strong>Match Score:</strong> {job.matchScore ?? 0}% ({job.matchBreakdown?.summary || 'Computed from Career Twin'})
                  </li>
                  <li>
                    <strong>Note:</strong> {notes.trim() || `Applied with ${selectedLabel}`}
                  </li>
                </ul>
                <div className="flex-row" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => setConfirmStep(false)}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={submitting}
                    onClick={handleConfirmApply}
                  >
                    {submitting ? 'Submitting...' : 'Confirm & Submit Application'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
