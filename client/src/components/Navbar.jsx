import React from 'react';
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
  Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ page, navigate, onQuickDemo }) {
  const { user, logout } = useAuth();

  const publicLinks = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'assessments', label: 'Skill Quizzes', icon: Award },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy }
  ];

  const studentLinks = [
    { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'career-twin', label: 'Career Twin', icon: UserCircle },
    { id: 'resume-builder', label: 'Resume Builder', icon: FileText }
  ];

  const recruiterLinks = [{ id: 'recruiter-dashboard', label: 'Recruiter Hub', icon: LayoutDashboard }];

  const roleLinks = user?.role === 'student' ? studentLinks : user?.role === 'recruiter' || user?.role === 'admin' ? recruiterLinks : [];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => navigate('home')}>
          <div className="brand-mark">LO</div>
          <div>
            <span>LinkedOut</span>
            <span
              style={{
                fontSize: '0.68rem',
                marginLeft: '0.45rem',
                padding: '0.12rem 0.45rem',
                borderRadius: '999px',
                background: 'var(--primary-soft)',
                color: 'var(--primary)',
                fontWeight: 700
              }}
            >
              Career Twin
            </span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main navigation">
          {[...publicLinks, ...roleLinks].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="nav-actions">
          {!user ? (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => onQuickDemo('student')}>
                Demo Student
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => onQuickDemo('recruiter')}>
                Demo Recruiter
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('auth')}>
                <LogIn size={14} /> Sign In
              </button>
            </>
          ) : (
            <div className="flex-row">
              <span className="badge badge-indigo">
                {user.name.split(' ')[0]} · {user.role}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  logout();
                  navigate('home');
                }}
                title="Sign out"
              >
                <LogOut size={14} /> Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
