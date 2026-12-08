import React, { useState } from 'react';
import { UserCheck, Briefcase, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ navigate, notify }) {
  const { login, register, demoLogin } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    company: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let userData;
      if (mode === 'login') {
        userData = await login(form.email, form.password);
        notify(`Welcome back, ${userData.name}!`, 'success');
      } else {
        userData = await register(form);
        notify(`Account created! Welcome to LinkedOut, ${userData.name}.`, 'success');
      }
      navigate(userData.role === 'recruiter' ? 'recruiter-dashboard' : 'student-dashboard');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (role) => {
    setSubmitting(true);
    try {
      const userData = await demoLogin(role);
      notify(`Signed in as Demo ${role === 'recruiter' ? 'Recruiter' : 'Student'}: ${userData.name}`, 'success');
      navigate(role === 'recruiter' ? 'recruiter-dashboard' : 'student-dashboard');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              {mode === 'login' ? 'Sign in to LinkedOut' : 'Create Your LinkedOut Account'}
            </h1>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              Access your Career Twin, Skill Assessments, and Job Pipeline
            </p>
          </div>

          <div className="tabs" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">I am joining as</label>
                  <div className="grid-2" style={{ gap: '0.6rem' }}>
                    <button
                      type="button"
                      className={`btn ${form.role === 'student' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setForm({ ...form, role: 'student' })}
                    >
                      <UserCheck size={15} /> Student
                    </button>
                    <button
                      type="button"
                      className={`btn ${form.role === 'recruiter' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setForm({ ...form, role: 'recruiter' })}
                    >
                      <Briefcase size={15} /> Recruiter
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                  />
                </div>

                {form.role === 'recruiter' && (
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input
                      className="input"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="e.g. FinPulse Technologies"
                    />
                  </div>
                )}
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="input"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', marginTop: '0.4rem' }}
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid var(--border)' }}>
            <div className="flex-row muted" style={{ fontSize: '0.78rem', justifyContent: 'center', marginBottom: '0.65rem' }}>
              <Sparkles size={13} /> Instant Presentation Demo Accounts
            </div>
            <div className="grid-2" style={{ gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={submitting}
                onClick={() => handleDemo('student')}
              >
                Demo Student (Aarav)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={submitting}
                onClick={() => handleDemo('recruiter')}
              >
                Demo Recruiter (Priya)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
