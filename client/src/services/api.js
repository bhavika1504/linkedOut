const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '')}${rawApiUrl.replace(/\/+$/, '').endsWith('/api') ? '' : '/api'}`
  : '/api';

const getToken = () => localStorage.getItem('linkedout_token');

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (payload) =>
    request('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: (role) => request('/auth/demo', { method: 'POST', body: JSON.stringify({ role }) }),
  getMe: () => request('/auth/me'),

  // Career Twin
  getMyCareerTwin: () => request('/career-twin/me'),
  updateMyCareerTwin: (payload) =>
    request('/career-twin/me', { method: 'PUT', body: JSON.stringify(payload) }),
  getCareerTwinByUserId: (userId) => request(`/career-twin/${userId}`),
  generateResumeSummary: () => request('/ai/resume-summary', { method: 'POST' }),

  // Jobs, Categories & Companies
  getJobs: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
    ).toString();
    return request(`/jobs${qs ? `?${qs}` : ''}`);
  },
  getJobById: (id) => request(`/jobs/${id}`),
  getJobCategories: () => request('/jobs/categories'),
  getCompanies: () => request('/jobs/companies'),
  getMyPostedJobs: () => request('/jobs/recruiter/mine'),
  createJob: (payload) => request('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) => request(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleJobStatus: (id) => request(`/jobs/${id}/toggle`, { method: 'PATCH' }),

  // Applications
  applyToJob: (payload) => request('/applications', { method: 'POST', body: JSON.stringify(payload) }),
  getMyApplications: () => request('/applications/me'),
  getJobApplicants: (jobId) => request(`/applications/job/${jobId}`),
  updateApplicationStatus: (id, payload) =>
    request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  withdrawApplication: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
  restoreApplication: (application) =>
    request('/applications/restore', { method: 'POST', body: JSON.stringify({ application }) }),

  // Skill Assessments & Global Ranking
  getAssessments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
    ).toString();
    return request(`/assessments${qs ? `?${qs}` : ''}`);
  },
  getAssessmentQuiz: (id) => request(`/assessments/${id}`),
  submitAssessment: (id, payload) =>
    request(`/assessments/${id}/submit`, { method: 'POST', body: JSON.stringify(payload) }),
  getMyAssessmentResults: () => request('/assessments/results/me'),
  getLeaderboard: () => request('/assessments/leaderboard'),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
  updateUserRole: (id, role) =>
    request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })
};
