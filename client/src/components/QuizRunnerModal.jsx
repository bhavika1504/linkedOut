import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Clock, CheckCircle2, XCircle, Award, X, Zap } from 'lucide-react';
import { api } from '../services/api';

export default function QuizRunnerModal({ assessmentId, onClose, onCompleted, notify }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    if (!assessmentId) return;
    setLoading(true);
    setResult(null);
    api
      .getAssessmentQuiz(assessmentId)
      .then((res) => {
        setQuiz(res.data);
        setAnswers(new Array(res.data.questions.length).fill(-1));
        setSecondsLeft((res.data.timeLimitMinutes || 10) * 60);
        startTimeRef.current = Date.now();
      })
      .catch((err) => {
        notify(err.message, 'error');
        onClose();
      })
      .finally(() => setLoading(false));
  }, [assessmentId]);

  useEffect(() => {
    if (!quiz || result) return;
    if (secondsLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, quiz, result]);

  const handleSelect = (qIdx, optIdx) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleSubmit = async (auto = false) => {
    if (submitting || result || !quiz) return;
    setSubmitting(true);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    try {
      const res = await api.submitAssessment(quiz._id, { answers, durationSeconds });
      setResult(res.data);
      if (res.data.passed) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        notify(`${res.data.skillTag} skill verified (${res.data.percentage}%)!`, 'success');
      } else {
        notify(
          auto ? 'Time expired! Assessment graded.' : `Scored ${res.data.percentage}%. Try again to earn verification.`,
          'info'
        );
      }
      if (onCompleted) onCompleted(res.data);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!assessmentId) return null;

  return (
    <div className="modal-backdrop" onClick={result ? onClose : undefined}>
      <div className="modal-panel" style={{ maxWidth: 780 }} onClick={(e) => e.stopPropagation()}>
        {loading ? (
          <p className="muted">Loading skill assessment...</p>
        ) : !quiz ? null : !result ? (
          <>
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: '0.35rem' }}>
                  {quiz.icon} {quiz.skillTag} · {quiz.difficulty}
                </span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{quiz.title}</h2>
              </div>
              <div className="flex-row">
                <span className={`badge ${secondsLeft < 60 ? 'badge-rose' : 'badge-amber'}`} style={{ fontSize: '0.88rem' }}>
                  <Clock size={14} /> {formatTimer(secondsLeft)}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={onClose}>
                  <X size={16} />
                </button>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div className="flex-between" style={{ fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                <span className="muted">
                  Answered {answers.filter((a) => a !== -1).length} of {quiz.questions.length}
                </span>
                <span className="muted">Pass threshold: {quiz.passingScorePercentage}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(answers.filter((a) => a !== -1).length / Math.max(1, quiz.questions.length)) * 100}%`
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {quiz.questions.map((q, qIdx) => (
                <div key={qIdx} className="card" style={{ padding: '1rem' }}>
                  <p style={{ fontWeight: 600, marginBottom: '0.7rem', fontSize: '0.94rem' }}>
                    {qIdx + 1}. {q.questionText}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {q.options.map((opt, optIdx) => {
                      const selected = answers[qIdx] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelect(qIdx, optIdx)}
                          style={{
                            textAlign: 'left',
                            padding: '0.6rem 0.85rem',
                            borderRadius: 8,
                            border: `1.5px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                            background: selected ? 'var(--primary-soft)' : '#fff',
                            color: 'var(--ink)',
                            fontSize: '0.875rem',
                            cursor: 'pointer',
                            fontWeight: selected ? 600 : 400
                          }}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex-between" style={{ marginTop: '1.25rem' }}>
              <span className="muted" style={{ fontSize: '0.82rem' }}>
                Passing verifies {quiz.skillTag} on your Career Twin & earns Leaderboard points.
              </span>
              <button className="btn btn-primary" disabled={submitting} onClick={() => handleSubmit(false)}>
                {submitting ? 'Grading...' : 'Submit Assessment'}
              </button>
            </div>
          </>
        ) : (
          <div>
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <div className="flex-row">
                <Award size={24} color={result.passed ? 'var(--emerald)' : 'var(--amber)'} />
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {result.passed ? 'Skill Verified!' : 'Assessment Completed'}
                  </h2>
                  <p className="muted" style={{ fontSize: '0.88rem' }}>
                    {quiz.title}
                  </p>
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div
              className="grid-3"
              style={{
                background: result.passed ? 'var(--emerald-soft)' : 'var(--amber-soft)',
                padding: '1rem',
                borderRadius: 12,
                marginBottom: '1.25rem'
              }}
            >
              <div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>Score</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                  {result.score}/{result.totalQuestions} ({result.percentage}%)
                </div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>Leaderboard Points</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                  <Zap size={16} style={{ verticalAlign: 'middle' }} /> +{result.pointsEarned} pts
                </div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>Badge Status</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  {result.skillVerified ? `✅ ${result.skillTag} Verified` : 'Not Verified Yet'}
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>Answer Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {result.breakdown.map((item, idx) => (
                <div key={idx} className="card" style={{ padding: '0.85rem' }}>
                  <div className="flex-between" style={{ marginBottom: '0.35rem' }}>
                    <strong style={{ fontSize: '0.88rem' }}>
                      {idx + 1}. {item.questionText}
                    </strong>
                    {item.isCorrect ? (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> Correct
                      </span>
                    ) : (
                      <span className="badge badge-rose">
                        <XCircle size={12} /> Incorrect
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    Your answer:{' '}
                    <strong>{item.selectedOption >= 0 ? item.options[item.selectedOption] : 'Unanswered'}</strong> ·
                    Correct answer: <strong>{item.options[item.correctIndex]}</strong>
                  </p>
                  {item.explanation && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.3rem' }}>
                      💡 {item.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'right', marginTop: '1.25rem' }}>
              <button className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
