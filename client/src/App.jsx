import React, { useEffect, useRef, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import JobsPage from './pages/JobsPage';
import CompaniesPage from './pages/CompaniesPage';
import AssessmentsPage from './pages/AssessmentsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import CareerTwinPage from './pages/CareerTwinPage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import RecruiterDashboardPage from './pages/RecruiterDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const VALID_PAGES = new Set([
  'home',
  'auth',
  'jobs',
  'companies',
  'assessments',
  'leaderboard',
  'career-twin',
  'resume-builder',
  'student-dashboard',
  'recruiter-dashboard',
  'admin-dashboard'
]);

const getInitialPageFromHash = () => {
  const hash = window.location.hash.replace(/^#/, '').trim();
  return VALID_PAGES.has(hash) ? hash : 'home';
};

const roleDefaultPage = (role) => {
  if (role === 'admin') return 'admin-dashboard';
  if (role === 'recruiter') return 'recruiter-dashboard';
  return 'student-dashboard';
};

function AppShell() {
  const { user, loading, demoLogin } = useAuth();
  const [page, setPage] = useState(getInitialPageFromHash);
  const [jobSearchFilters, setJobSearchFilters] = useState({});
  const [toast, setToast] = useState(null);
  const [hasUnsavedProfile, setHasUnsavedProfile] = useState(false);
  const [pendingNavTarget, setPendingNavTarget] = useState(null);
  const toastTimerRef = useRef(null);

  const notify = (message, type = 'info', extra = {}) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, ...extra });
    toastTimerRef.current = setTimeout(() => setToast(null), extra.duration || 4000);
  };

  // Sync page state with URL hash across browser back/forward & refresh
  useEffect(() => {
    const onHashChange = () => setPage(getInitialPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Enforce role guards only after auth state has finished hydrating
  useEffect(() => {
    if (loading) return;
    const studentOnly = ['student-dashboard', 'career-twin', 'resume-builder'];
    const recruiterOnly = ['recruiter-dashboard'];
    const adminOnly = ['admin-dashboard'];

    if (page === 'auth' && user) {
      const dest = roleDefaultPage(user.role);
      window.location.hash = dest;
      setPage(dest);
      return;
    }

    if (studentOnly.includes(page) && (!user || user.role !== 'student')) {
      window.location.hash = 'auth';
      setPage('auth');
    } else if (recruiterOnly.includes(page) && (!user || !['recruiter', 'admin'].includes(user.role))) {
      window.location.hash = 'auth';
      setPage('auth');
    } else if (adminOnly.includes(page) && (!user || user.role !== 'admin')) {
      window.location.hash = 'auth';
      setPage('auth');
    }
  }, [loading, user, page]);

  const commitNavigation = (target) => {
    const studentOnly = ['student-dashboard', 'career-twin', 'resume-builder'];
    const recruiterOnly = ['recruiter-dashboard'];
    const adminOnly = ['admin-dashboard'];

    if (!loading) {
      if (studentOnly.includes(target) && (!user || user.role !== 'student')) {
        notify('Sign in as a Student to access that page.', 'info');
        window.location.hash = 'auth';
        setPage('auth');
        return;
      }
      if (recruiterOnly.includes(target) && (!user || !['recruiter', 'admin'].includes(user.role))) {
        notify('Sign in as a Recruiter to access the Recruiter Hub.', 'info');
        window.location.hash = 'auth';
        setPage('auth');
        return;
      }
      if (adminOnly.includes(target) && (!user || user.role !== 'admin')) {
        notify('Admin privileges required.', 'error');
        window.location.hash = 'auth';
        setPage('auth');
        return;
      }
    }

    window.location.hash = target;
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (target) => {
    if (target === page) return;
    if (page === 'career-twin' && hasUnsavedProfile) {
      setPendingNavTarget(target);
      return;
    }
    commitNavigation(target);
  };

  const handleQuickDemo = async (role) => {
    try {
      const userData = await demoLogin(role);
      notify(`Signed in as ${userData.name} (${userData.role})`, 'success');
      commitNavigation(roleDefaultPage(userData.role));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="app-shell">
      <Navbar page={page} navigate={navigate} onQuickDemo={handleQuickDemo} />

      <main className="main-content">
        {page === 'home' && <HomePage navigate={navigate} onSearchJobs={setJobSearchFilters} />}
        {page === 'auth' && <AuthPage navigate={navigate} notify={notify} />}
        {page === 'jobs' && <JobsPage initialFilters={jobSearchFilters} notify={notify} navigate={navigate} />}
        {page === 'companies' && <CompaniesPage navigate={navigate} onSearchJobs={setJobSearchFilters} />}
        {page === 'assessments' && <AssessmentsPage notify={notify} navigate={navigate} />}
        {page === 'leaderboard' && <LeaderboardPage notify={notify} />}
        {page === 'career-twin' && (
          <CareerTwinPage notify={notify} navigate={navigate} onDirtyChange={setHasUnsavedProfile} />
        )}
        {page === 'resume-builder' && <ResumeBuilderPage notify={notify} navigate={navigate} />}
        {page === 'student-dashboard' && <StudentDashboardPage navigate={navigate} notify={notify} />}
        {page === 'recruiter-dashboard' && <RecruiterDashboardPage notify={notify} />}
        {page === 'admin-dashboard' && <AdminDashboardPage notify={notify} />}
      </main>

      <footer className="footer">
        <div className="container flex-between">
          <span>
            <strong>LinkedOut</strong> — Career Twin · Smart Matching · Skill Verification
          </span>
          <span>React + Node.js + Express + MongoDB</span>
        </div>
      </footer>

      <ConfirmDialog
        open={Boolean(pendingNavTarget)}
        title="Unsaved Profile Changes"
        message="You have unsaved changes on your Career Twin profile. Leaving this page will discard them."
        confirmLabel="Leave & Discard"
        cancelLabel="Stay on Page"
        onConfirm={() => {
          const target = pendingNavTarget;
          setPendingNavTarget(null);
          setHasUnsavedProfile(false);
          commitNavigation(target);
        }}
        onCancel={() => setPendingNavTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
