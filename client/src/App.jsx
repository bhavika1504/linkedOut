import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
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

function AppShell() {
  const { user, demoLogin } = useAuth();
  const [page, setPage] = useState('home');
  const [jobSearchFilters, setJobSearchFilters] = useState({});
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const navigate = (target) => {
    const studentOnly = ['student-dashboard', 'career-twin', 'resume-builder'];
    const recruiterOnly = ['recruiter-dashboard'];

    if (studentOnly.includes(target) && (!user || user.role !== 'student')) {
      notify('Sign in as a Student to access that page.', 'info');
      setPage('auth');
      return;
    }
    if (recruiterOnly.includes(target) && (!user || !['recruiter', 'admin'].includes(user.role))) {
      notify('Sign in as a Recruiter to access the Recruiter Hub.', 'info');
      setPage('auth');
      return;
    }

    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickDemo = async (role) => {
    try {
      const userData = await demoLogin(role);
      notify(`Signed in as Demo ${role === 'recruiter' ? 'Recruiter' : 'Student'}: ${userData.name}`, 'success');
      setPage(role === 'recruiter' ? 'recruiter-dashboard' : 'student-dashboard');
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
        {page === 'career-twin' && <CareerTwinPage notify={notify} navigate={navigate} />}
        {page === 'resume-builder' && <ResumeBuilderPage notify={notify} navigate={navigate} />}
        {page === 'student-dashboard' && <StudentDashboardPage navigate={navigate} notify={notify} />}
        {page === 'recruiter-dashboard' && <RecruiterDashboardPage notify={notify} />}
      </main>

      <footer className="footer">
        <div className="container flex-between">
          <span>
            <strong>LinkedOut</strong> — Career Twin · Smart Matching · Skill Verification
          </span>
          <span>React + Node.js + Express + MongoDB (with Mock Store fallback)</span>
        </div>
      </footer>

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
