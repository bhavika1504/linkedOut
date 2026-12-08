import './setupEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProfileCompletion,
  calculateMatchBreakdown,
  calculateMatchScore,
  checkEligibility
} from '../utils/matching.js';

describe('matching utilities', () => {
  it('returns 0 completion when twin is null or empty', () => {
    assert.equal(calculateProfileCompletion(null), 0);
    assert.equal(calculateProfileCompletion({}), 0);
  });

  it('calculates weighted completion across all 6 rubric sections', () => {
    const partial = {
      personal: { fullName: 'Aarav', headline: 'Dev', bio: 'Bio' },
      education: [{ institution: 'IIT' }],
      skills: [{ name: 'JS' }, { name: 'React' }]
    };
    assert.equal(calculateProfileCompletion(partial), 40);

    const full = {
      personal: { fullName: 'Aarav', headline: 'Dev', bio: 'Bio' },
      education: [{ institution: 'IIT' }],
      skills: [{ name: 'JS' }, { name: 'React' }, { name: 'Node' }],
      projects: [{ title: 'App' }],
      experience: [{ role: 'Intern' }],
      preferences: { targetRoles: ['SDE'] }
    };
    assert.equal(calculateProfileCompletion(full), 100);
  });

  it('returns 0 match breakdown when twin or job is missing', () => {
    const res = calculateMatchBreakdown(null, { requiredSkills: ['React'] });
    assert.equal(res.score, 0);
    assert.deepEqual(res.missingRequired, ['React']);
  });

  it('handles jobs with no required or preferred skills', () => {
    const res = calculateMatchBreakdown({ skills: [] }, { requiredSkills: [], preferredSkills: [] });
    assert.equal(res.score, 100);
  });

  it('weights verified skills, project technologies, and preferred skills consistently', () => {
    const twin = {
      skills: [
        { name: 'React', verified: true },
        { name: 'Node.js', verified: false }
      ],
      projects: [{ technologies: ['TypeScript'] }]
    };
    const job = {
      requiredSkills: ['React', 'Node.js', 'Docker'],
      preferredSkills: ['TypeScript', 'AWS']
    };
    const breakdown = calculateMatchBreakdown(twin, job);
    assert.deepEqual(breakdown.matchedRequired, ['React', 'Node.js']);
    assert.deepEqual(breakdown.missingRequired, ['Docker']);
    assert.deepEqual(breakdown.matchedPreferred, ['TypeScript']);
    assert.deepEqual(breakdown.missingPreferred, ['AWS']);
    assert.deepEqual(breakdown.verifiedMatches, ['React']);
    assert.equal(calculateMatchScore(twin, job), breakdown.score);
    assert.ok(breakdown.score > 50);
  });

  it('returns eligible when criteria or twin is absent', () => {
    assert.deepEqual(checkEligibility(null, null), { eligible: true, reasons: [] });
  });

  it('checks CGPA (including percentage conversion), branch aliases, and graduation years', () => {
    const twin = {
      education: [
        { fieldOfStudy: 'Computer Science & Engineering', grade: '8.5 CGPA', endYear: '2026' },
        { fieldOfStudy: 'Science', grade: '92%', endYear: '2022' }
      ]
    };
    const eligibleJob = {
      eligibilityCriteria: {
        minCgpa: 7.5,
        allowedBranches: ['CSE', 'IT'],
        graduationYears: ['2026']
      }
    };
    assert.equal(checkEligibility(twin, eligibleJob).eligible, true);

    const strictJob = {
      eligibilityCriteria: {
        minCgpa: 9.5,
        allowedBranches: ['Mechanical'],
        graduationYears: ['2024']
      }
    };
    const failed = checkEligibility(twin, strictJob);
    assert.equal(failed.eligible, false);
    assert.equal(failed.reasons.length, 3);
  });

  it('allows Any Graduate / All Engineering Branches wildcards', () => {
    const twin = { education: [{ fieldOfStudy: 'Biotech', grade: '7.0', endYear: '2025' }] };
    const job = {
      eligibilityCriteria: { minCgpa: 6.5, allowedBranches: ['Any Graduate'], graduationYears: ['2025'] }
    };
    assert.equal(checkEligibility(twin, job).eligible, true);
  });
});
