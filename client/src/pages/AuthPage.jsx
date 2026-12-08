import React, { useEffect, useState } from 'react';
import { UserCheck, Briefcase, KeyRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const roleHome = (role) => {
  if (role === 'admin') return 'admin-dashboard';
  if (role === 'recruiter') return 'recruiter-dashboard';
  return 'student-dashboard';
};

export default function AuthPage({ navigate, notify }) {
  const { user, loading, login, register, demoLogin } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'reset'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    company: ''
  });
  const [recovery, setRecovery] = useState({
    email: '',
    resetCode: '',
    issuedCodeHint: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Redirect already authenticated users away from login/register
  useEffect(() => {
    if (!loading && user) {
      navigate(roleHome(user.role));
    }
  }, [user, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let userData;
      if (mode === 'login') {
        userData = await login(form.email, form.password);
        notify(`Welcome back, ${userData.name}!`, 'success');
      } else {
        if (form.password.length < 6) {
          notify('Password must be at least 6 characters long.', 'error');
          setSubmitting(false);
          return;
        }
        userData = await register(form);
        notify(`Account created! Welcome to LinkedOut, ${userData.name}.`, 'success');
      }
      navigate(roleHome(userData.role));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.forgotPassword({ email: recovery.email });
      setRecovery((prev) => ({
        ...prev,
        issuedCodeHint: res.data?.resetCode || ''
      }));
      setForgotStep('reset');
      notify(res.message, 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteReset = async (e) => {
    e.preventDefault();
    if (recovery.newPassword.length < 6) {
      notify('New password must be at least 6 characters long.', 'error');
      return;
    }
    if (recovery.newPassword !== recovery.confirmPassword) {
      notify('Passwords do not match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.resetPassword({
        email: recovery.email,
        resetCode: recovery.resetCode,
        newPassword: recovery.newPassword
      });
      notify(res.message, 'success');
      setForm((prev) => ({ ...prev, email: recovery.email, password: '' }));
      setRecovery({ email: '', resetCode: '', issuedCodeHint: '', newPassword: '', confirmPassword: '' });
      setForgotStep('request');
      setMode('login');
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
      notify(`Signed in as ${userData.name} (${userData.role})`, 'success');
      navigate(roleHome(userData.role));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="section">
        <div className="container" style={{ maxWidth: 460, textAlign: 'center' }}>
          <p className="muted">Checking session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 460 }}>
        <div className="card" style={{ padding: '2rem' }}>
          {mode === 'forgot' ? (
            <div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginBottom: '1rem' }}
                onClick={() => {
                  setMode('login');
                  setForgotStep('request');
                }}
              >
                <ArrowLeft size={14} /> Back to Sign In
              </button>

              <div style={{ marginBottom: '1.25rem' }}>
                <div className="flex-row" style={{ marginBottom: '0.35rem' }}>
                  <KeyRound size={20} color="var(--primary)" />
                  <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Password Recovery</h1>
                </div>
                <p className="muted" style={{ fontSize: '0.86rem' }}>
                  {forgotStep === 'request'
                    ? 'Enter your registered email to generate a 6-digit recovery code.'
                    : 'Enter the recovery code and choose your new password.'}
                </p>
              </div>

              {forgotStep === 'request' ? (
                <form onSubmit={handleRequestReset}>
                  <div className="form-group">
                    <label className="form-label">Registered Email</label>
                    <input
                      className="input"
                      type="email"
                      required
                      value={recovery.email}
                      onChange={(e) => setRecovery({ ...recovery, email: e.target.value })}
                      placeholder="aarav@linkedout.dev"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Generating...' : 'Send Recovery Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCompleteReset}>
                  {recovery.issuedCodeHint && (
                    <div
                      style={{
                        background: 'var(--primary-soft)',
                        color: 'var(--primary)',
                        padding: '0.65rem 0.85rem',
                        borderRadius: 8,
                        fontSize: '0.82rem',
                        marginBottom: '0.9rem'
                      }}
                    >
                      Recovery code generated: <strong>{recovery.issuedCodeHint}</strong> (valid 15 min)
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">6-Digit Recovery Code</label>
                    <input
                      className="input"
                      required
                      value={recovery.resetCode}
                      onChange={(e) => setRecovery({ ...recovery, resetCode: e.target.value })}
                      placeholder="Enter 6-digit code"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      className="input"
                      type="password"
                      required
                      minLength={6}
                      value={recovery.newPassword}
                      onChange={(e) => setRecovery({ ...recovery, newPassword: e.target.value })}
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      className="input"
                      type="password"
                      required
                      minLength={6}
                      value={recovery.confirmPassword}
                      onChange={(e) => setRecovery({ ...recovery, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                    {submitting ? 'Updating...' : 'Reset Password'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.3rem' }}>
                  {mode === 'login' ? 'Sign in to LinkedOut' : 'Create Your Account'}
                </h1>
                <p className="muted" style={{ fontSize: '0.86rem' }}>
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
                  Register
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Account Role</label>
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
                  <div className="flex-between">
                    <label className="form-label">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRecovery((prev) => ({ ...prev, email: form.email }));
                          setForgotStep('request');
                          setMode('forgot');
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--primary)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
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
                  style={{ width: '100%', marginTop: '0.3rem' }}
                >
                  {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div style={{ marginTop: '1.35rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <div className="muted" style={{ fontSize: '0.78rem', textAlign: 'center', marginBottom: '0.6rem' }}>
                  Quick Demo Accounts (password: <code>password123</code>)
                </div>
                <div className="grid-3" style={{ gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => handleDemo('student')}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => handleDemo('recruiter')}
                  >
                    Recruiter
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => handleDemo('admin')}
                  >
                    Admin
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
