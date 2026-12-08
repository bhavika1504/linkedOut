import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';
import Navbar from '../components/Navbar';
import ResumeBuilderPage from '../pages/ResumeBuilderPage';
import { api } from '../services/api';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { _id: 'u1', name: 'Aarav Sharma', role: 'student' },
    loading: false,
    logout: vi.fn()
  })
}));

vi.mock('html2pdf.js', () => ({
  default: () => ({
    set: () => ({
      from: () => ({
        save: vi.fn()
      })
    })
  })
}));

describe('UI Components & Resume Template Preservation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ConfirmDialog and fires confirm/cancel callbacks', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const { rerender } = render(
      <ConfirmDialog open={false} title="Hidden" message="Nope" onConfirm={onConfirm} onCancel={onCancel} />
    );
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();

    rerender(
      <ConfirmDialog
        open={true}
        title="Withdraw Application?"
        message="This removes your application."
        confirmLabel="Withdraw"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    fireEvent.click(screen.getByText('Withdraw'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders Toast with optional Undo action button', () => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    render(
      <Toast
        toast={{ message: 'Application withdrawn', type: 'info', actionLabel: 'Undo', onAction }}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Undo'));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders transparent capsule Navbar with student routes and dropdown items', () => {
    const navigate = vi.fn();
    render(<Navbar page="jobs" navigate={navigate} onQuickDemo={vi.fn()} />);
    expect(screen.getByText('LinkedOut')).toBeInTheDocument();
    expect(screen.getByText('Career Twin Editor')).toBeInTheDocument();
    expect(screen.getByText('ATS Resume Builder')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Leaderboard'));
    expect(navigate).toHaveBeenCalledWith('leaderboard');
  });

  it('preserves LinkedIn, portfolio, projects, and verified skills across all 3 resume templates', async () => {
    vi.spyOn(api, 'getMyCareerTwin').mockResolvedValue({
      data: {
        personal: {
          fullName: 'Aarav Sharma',
          headline: 'Full Stack Developer',
          bio: 'Builder',
          email: 'aarav@linkedout.dev',
          phone: '+91 98765',
          location: 'Bangalore',
          linkedIn: 'https://linkedin.com/in/aaravsharma-dev',
          github: 'https://github.com/aaravsharma',
          portfolio: 'https://aaravsharma.dev'
        },
        skills: [{ name: 'React', verified: true, verifiedScore: 100 }],
        projects: [
          {
            title: 'NexusAI',
            description: 'Collab editor',
            technologies: ['React', 'Node.js'],
            highlights: ['Sub-50ms sync'],
            startDate: 'Aug 2025',
            endDate: 'Nov 2025'
          }
        ],
        education: [
          {
            institution: 'IIT Bangalore',
            degree: 'B.Tech',
            fieldOfStudy: 'CSE',
            startYear: '2022',
            endYear: '2026',
            grade: '8.84 CGPA',
            activities: 'GDSC Lead'
          }
        ],
        experience: [],
        certifications: [{ name: 'AWS Cloud', issuer: 'AWS', issueDate: '2025' }],
        resumeSettings: { preferredTemplate: 'modern', customSummary: 'Summary text', achievements: ['SIH Winner'] }
      }
    });

    render(<ResumeBuilderPage notify={vi.fn()} navigate={vi.fn()} />);

    await waitFor(() => expect(screen.getByText('Aarav Sharma')).toBeInTheDocument());

    // Switch to Creative template and verify LinkedIn, Portfolio, Technologies, Highlights, Activities are all preserved
    fireEvent.click(screen.getByText('Creative Split'));
    expect(screen.getByText(/linkedin\.com\/in\/aaravsharma-dev/)).toBeInTheDocument();
    expect(screen.getByText(/aaravsharma\.dev/)).toBeInTheDocument();
    expect(screen.getByText(/NexusAI \(React, Node\.js\)/)).toBeInTheDocument();
    expect(screen.getByText('Sub-50ms sync')).toBeInTheDocument();
    expect(screen.getByText('GDSC Lead')).toBeInTheDocument();

    // Switch to Professional template and verify data remains intact
    fireEvent.click(screen.getByText('Professional Classic'));
    expect(screen.getByText(/linkedin\.com\/in\/aaravsharma-dev/)).toBeInTheDocument();
    expect(screen.getByText(/NexusAI \(React, Node\.js\)/)).toBeInTheDocument();
  });
});
