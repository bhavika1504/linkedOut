import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AuthPage from '../pages/AuthPage';
import JobDetailModal from '../components/JobDetailModal';
import { api } from '../services/api';

const mockAuth = {
  user: null,
  loading: false,
  login: vi.fn(),
  register: vi.fn(),
  demoLogin: vi.fn()
};

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth
}));

describe('AuthPage & JobDetailModal Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockAuth.user = null;
    mockAuth.loading = false;
    mockAuth.login.mockReset();
    mockAuth.register.mockReset();
    mockAuth.demoLogin.mockReset();
  });

  it('completes Forgot Password -> Reset Password recovery flow', async () => {
    vi.spyOn(api, 'forgotPassword').mockResolvedValue({
      success: true,
      message: 'Code sent',
      data: { resetCode: '654321' }
    });
    vi.spyOn(api, 'resetPassword').mockResolvedValue({
      success: true,
      message: 'Password updated!'
    });

    const notify = vi.fn();
    render(<AuthPage navigate={vi.fn()} notify={notify} />);

    fireEvent.click(screen.getByText('Forgot password?'));
    expect(screen.getByText('Password Recovery')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('aarav@linkedout.dev'), {
      target: { value: 'aarav@linkedout.dev' }
    });
    fireEvent.click(screen.getByText('Send Recovery Code'));

    await waitFor(() => expect(screen.getByText('654321')).toBeInTheDocument());

    fireEvent.change(screen.getByPlaceholderText('Enter 6-digit code'), {
      target: { value: '654321' }
    });
    fireEvent.change(screen.getByPlaceholderText('Minimum 6 characters'), {
      target: { value: 'newpass123' }
    });
    fireEvent.change(screen.getByPlaceholderText('Re-enter new password'), {
      target: { value: 'newpass123' }
    });
    fireEvent.click(screen.getByText('Reset Password'));

    await waitFor(() => expect(api.resetPassword).toHaveBeenCalledTimes(1));
    expect(notify).toHaveBeenCalledWith('Password updated!', 'success');
  });

  it('previews attached resume and requires confirmation before submitting job application', async () => {
    mockAuth.user = { _id: 'u1', name: 'Aarav Sharma', role: 'student' };

    vi.spyOn(api, 'getMyCareerTwin').mockResolvedValue({
      data: {
        personal: {
          fullName: 'Aarav Sharma',
          headline: 'Full Stack Dev',
          bio: 'Experienced builder',
          email: 'aarav@linkedout.dev',
          linkedIn: 'https://linkedin.com/in/aarav'
        },
        skills: [{ name: 'React', verified: true, verifiedScore: 100 }],
        education: [{ institution: 'IIT' }],
        projects: [{ title: 'NexusAI' }],
        experience: [],
        profileCompletion: 90,
        resumeSettings: { preferredTemplate: 'modern', customSummary: 'Tailored summary', achievements: [] }
      }
    });

    const onApply = vi.fn().mockResolvedValue({});
    const job = {
      _id: 'job_01',
      title: 'Frontend Engineer',
      company: 'FinPulse',
      location: 'Bangalore',
      type: 'Hybrid',
      employmentType: 'Full-time',
      salaryRange: '₹12L',
      experienceLevel: 'Fresher / Entry',
      description: 'Build UI',
      requiredSkills: ['React'],
      preferredSkills: ['TypeScript'],
      matchScore: 92,
      matchBreakdown: { summary: '1/1 required skills matched', missingRequired: [] },
      eligibility: { eligible: true, reasons: [] },
      hasApplied: false
    };

    render(<JobDetailModal job={job} onClose={vi.fn()} onApply={onApply} />);

    await waitFor(() => expect(screen.getByText('Preview Attached Resume')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Preview Attached Resume'));
    expect(screen.getByText(/Tailored summary/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Review & Apply'));
    expect(screen.getByText('Confirm Job Application')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Confirm & Submit Application'));
    await waitFor(() => expect(onApply).toHaveBeenCalledTimes(1));
  });
});
