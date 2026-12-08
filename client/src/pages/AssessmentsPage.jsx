import React, { useEffect, useState } from 'react';
import { Award, Clock, CheckCircle2, Play, Search, Trophy } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QuizRunnerModal from '../components/QuizRunnerModal';

export default function AssessmentsPage({ notify, navigate }) {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: 'All', difficulty: 'All' });

  const loadAssessments = async () => {
    setLoading(true);
    try {
      const res = await api.getAssessments(filters);
      setAssessments(res.data || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, [filters.category, filters.difficulty, user]);

  const handleStart = (id) => {
    if (!user) {
      notify('Please sign in as a Student to take skill assessments.', 'info');
      navigate('auth');
      return;
    }
    setActiveQuizId(id);
  };

  return (
    <div className="section">
      <div className="container">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Skill Assessments</h1>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Pass timed assessments (70%+) to verify skills on your Career Twin and climb the Global Leaderboard.
            </p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('leaderboard')}>
            <Trophy size={15} /> Global Leaderboard
          </button>
        </div>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="grid-4" style={{ alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Search Skill or Topic</label>
              <input
                className="input"
                placeholder="JavaScript, React, Python..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Category</label>
              <select
                className="select"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="All">All Categories</option>
                <option value="Languages">Languages</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Full Stack">Full Stack</option>
                <option value="Database">Database</option>
                <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Difficulty</label>
              <select
                className="select"
                value={filters.difficulty}
                onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <button type="button" className="btn btn-primary" onClick={loadAssessments}>
              <Search size={15} /> Filter
            </button>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading skill assessments...</p>
        ) : (
          <div className="grid-3">
            {assessments.map((a) => (
              <div
                key={a._id}
                className="card card-hover"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '1.75rem' }}>{a.icon || '🧠'}</span>
                    {a.userPassed ? (
                      <span className="badge badge-emerald">
                        <CheckCircle2 size={12} /> Verified ({a.userBestPercentage}%)
                      </span>
                    ) : (
                      <span className="badge badge-indigo">{a.difficulty}</span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem' }}>{a.title}</h3>
                  <p className="muted" style={{ fontSize: '0.84rem', marginBottom: '0.85rem' }}>
                    {a.description}
                  </p>
                </div>

                <div>
                  <div className="flex-row muted" style={{ fontSize: '0.8rem', marginBottom: '0.9rem' }}>
                    <span className="badge badge-slate">{a.skillTag}</span>
                    <span className="flex-row">
                      <Clock size={13} /> {a.timeLimitMinutes} min
                    </span>
                    <span>· {a.questionCount} Qs</span>
                  </div>

                  <button
                    className={`btn ${a.userPassed ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ width: '100%' }}
                    onClick={() => handleStart(a._id)}
                  >
                    <Play size={14} /> {a.userPassed ? 'Retake Assessment' : 'Start Assessment'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <QuizRunnerModal
        assessmentId={activeQuizId}
        onClose={() => setActiveQuizId(null)}
        onCompleted={() => loadAssessments()}
        notify={notify}
      />
    </div>
  );
}
