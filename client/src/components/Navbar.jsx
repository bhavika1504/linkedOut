import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Award,
  Trophy,
  UserCircle,
  FileText,
  LayoutDashboard,
  LogOut,
  LogIn,
  Home,
  ChevronDown,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ page, navigate, onQuickDemo }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target) => {
    setMobileOpen(false);
    navigate(target);
  };

  const isCareerToolActive = page === 'career-twin' || page === 'resume-builder';

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          {/* Left: Brand Logo */}
          <div className="brand" onClick={() => handleNav('home')}>
            <div className="brand-mark">LO</div>
            <span>LinkedOut</span>
          </div>

          {/* Center: Single Rounded Capsule of Navigation Links */}
          <nav className="nav-capsule" aria-label="Main navigation">
            <button
              className={`nav-link ${page === 'home' ? 'active' : ''}`}
              onClick={() => handleNav('home')}
            >
              <Home size={14} /> Home
            </button>
            <button
              className={`nav-link ${page === 'jobs' ? 'active' : ''}`}
              onClick={() => handleNav('jobs')}
            >
              <Briefcase size={14} /> Jobs
            </button>
            <button
              className={`nav-link ${page === 'companies' ? 'active' : ''}`}
              onClick={() => handleNav('companies')}
            >
              <Building2 size={14} /> Companies
            </button>
            <button
              className={`nav-link ${page === 'assessments' ? 'active' : ''}`}
              onClick={() => handleNav('assessments')}
            >
              <Award size={14} /> Quizzes
            </button>
            <button
              className={`nav-link ${page === 'leaderboard' ? 'active' : ''}`}
              onClick={() => handleNav('leaderboard')}
            >
              <Trophy size={14} /> Leaderboard
            </button>

            {user?.role === 'student' && (
              <>
                <button
                  className={`nav-link ${page === 'student-dashboard' ? 'active' : ''}`}
                  onClick={() => handleNav('student-dashboard')}
                >
                  <LayoutDashboard size={14} /> Dashboard
                </button>
                <div className="nav-dropdown">
                  <button
                    type="button"
                    className={`nav-link ${isCareerToolActive ? 'active' : ''}`}
                    onClick={() => handleNav('career-twin')}
                  >
                    <UserCircle size={14} /> Profile <ChevronDown size={13} />
                  </button>
                  <div className="nav-dropdown-menu" role="menu">
                    <button
                      type="button"
                      className={`nav-dropdown-item ${page === 'career-twin' ? 'active' : ''}`}
                      onClick={() => handleNav('career-twin')}
                    >
                      <UserCircle size={15} /> Career Twin Editor
                    </button>
                    <button
                      type="button"
                      className={`nav-dropdown-item ${page === 'resume-builder' ? 'active' : ''}`}
                      onClick={() => handleNav('resume-builder')}
                    >
                      <FileText size={15} /> ATS Resume Builder
                    </button>
                  </div>
                </div>
              </>
            )}

            {(user?.role === 'recruiter' || user?.role === 'admin') && (
              <button
                className={`nav-link ${page === 'recruiter-dashboard' ? 'active' : ''}`}
                onClick={() => handleNav('recruiter-dashboard')}
              >
                <LayoutDashboard size={14} /> Recruiter Hub
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                className={`nav-link ${page === 'admin-dashboard' ? 'active' : ''}`}
                onClick={() => handleNav('admin-dashboard')}
              >
                <ShieldCheck size={14} /> Admin
              </button>
            )}
          </nav>

          {/* Right: Profile / Auth Actions */}
          <div className="nav-actions">
            <div className="nav-actions-desktop flex-row">
              {!user ? (
                <>
                  <div className="nav-dropdown nav-dropdown-right">
                    <button type="button" className="nav-action-pill">
                      Demo <ChevronDown size={13} />
                    </button>
                    <div className="nav-dropdown-menu" role="menu">
                      <button
                        type="button"
                        className="nav-dropdown-item"
                        onClick={() => onQuickDemo('student')}
                      >
                        <UserCircle size={15} /> Demo Student
                      </button>
                      <button
                        type="button"
                        className="nav-dropdown-item"
                        onClick={() => onQuickDemo('recruiter')}
                      >
                        <Briefcase size={15} /> Demo Recruiter
                      </button>
                      <button
                        type="button"
                        className="nav-dropdown-item"
                        onClick={() => onQuickDemo('admin')}
                      >
                        <ShieldCheck size={15} /> Demo Admin
                      </button>
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => handleNav('auth')}>
                    <LogIn size={14} /> Sign In
                  </button>
                </>
              ) : (
                <div className="nav-dropdown nav-dropdown-right">
                  <button type="button" className="nav-action-pill">
                    <span>{user.name?.split(' ')[0]}</span>
                    <span className="badge badge-indigo" style={{ textTransform: 'capitalize' }}>
                      {user.role}
                    </span>
                    <ChevronDown size={13} />
                  </button>
                  <div className="nav-dropdown-menu" role="menu">
                    {user.role === 'student' && (
                      <>
                        <button
                          type="button"
                          className="nav-dropdown-item"
                          onClick={() => handleNav('student-dashboard')}
                        >
                          <LayoutDashboard size={15} /> Student Dashboard
                        </button>
                        <button
                          type="button"
                          className="nav-dropdown-item"
                          onClick={() => handleNav('career-twin')}
                        >
                          <UserCircle size={15} /> Career Twin
                        </button>
                        <button
                          type="button"
                          className="nav-dropdown-item"
                          onClick={() => handleNav('resume-builder')}
                        >
                          <FileText size={15} /> Resume Builder
                        </button>
                      </>
                    )}
                    {user.role === 'recruiter' && (
                      <button
                        type="button"
                        className="nav-dropdown-item"
                        onClick={() => handleNav('recruiter-dashboard')}
                      >
                        <LayoutDashboard size={15} /> Recruiter Hub
                      </button>
                    )}
                    {user.role === 'admin' && (
                      <>
                        <button
                          type="button"
                          className="nav-dropdown-item"
                          onClick={() => handleNav('admin-dashboard')}
                        >
                          <ShieldCheck size={15} /> Admin Overview
                        </button>
                        <button
                          type="button"
                          className="nav-dropdown-item"
                          onClick={() => handleNav('recruiter-dashboard')}
                        >
                          <LayoutDashboard size={15} /> Recruiter Hub
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="nav-dropdown-item"
                      style={{ color: 'var(--rose)' }}
                      onClick={() => {
                        logout();
                        handleNav('home');
                      }}
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm nav-mobile-toggle"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen && (
          <div className="nav-mobile-drawer">
            <button className={`nav-link ${page === 'home' ? 'active' : ''}`} onClick={() => handleNav('home')}>
              <Home size={15} /> Home
            </button>
            <button className={`nav-link ${page === 'jobs' ? 'active' : ''}`} onClick={() => handleNav('jobs')}>
              <Briefcase size={15} /> Jobs
            </button>
            <button className={`nav-link ${page === 'companies' ? 'active' : ''}`} onClick={() => handleNav('companies')}>
              <Building2 size={15} /> Companies
            </button>
            <button className={`nav-link ${page === 'assessments' ? 'active' : ''}`} onClick={() => handleNav('assessments')}>
              <Award size={15} /> Skill Quizzes
            </button>
            <button className={`nav-link ${page === 'leaderboard' ? 'active' : ''}`} onClick={() => handleNav('leaderboard')}>
              <Trophy size={15} /> Leaderboard
            </button>

            {user?.role === 'student' && (
              <>
                <button className={`nav-link ${page === 'student-dashboard' ? 'active' : ''}`} onClick={() => handleNav('student-dashboard')}>
                  <LayoutDashboard size={15} /> Dashboard
                </button>
                <button className={`nav-link ${page === 'career-twin' ? 'active' : ''}`} onClick={() => handleNav('career-twin')}>
                  <UserCircle size={15} /> Career Twin
                </button>
                <button className={`nav-link ${page === 'resume-builder' ? 'active' : ''}`} onClick={() => handleNav('resume-builder')}>
                  <FileText size={15} /> ATS Resume Builder
                </button>
              </>
            )}

            {(user?.role === 'recruiter' || user?.role === 'admin') && (
              <button className={`nav-link ${page === 'recruiter-dashboard' ? 'active' : ''}`} onClick={() => handleNav('recruiter-dashboard')}>
                <LayoutDashboard size={15} /> Recruiter Hub
              </button>
            )}

            {user?.role === 'admin' && (
              <button className={`nav-link ${page === 'admin-dashboard' ? 'active' : ''}`} onClick={() => handleNav('admin-dashboard')}>
                <ShieldCheck size={15} /> Admin Overview
              </button>
            )}

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.25rem' }} className="flex-row">
              {!user ? (
                <>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setMobileOpen(false); onQuickDemo('student'); }}>
                    Demo Student
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setMobileOpen(false); onQuickDemo('recruiter'); }}>
                    Demo Recruiter
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => handleNav('auth')}>
                    Sign In
                  </button>
                </>
              ) : (
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    logout();
                    handleNav('home');
                  }}
                >
                  <LogOut size={14} /> Sign Out ({user.name?.split(' ')[0]})
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
