import './setupEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';

describe('Jobs & Application Lifecycle API', () => {
  it('supports job search, filtering, categories, companies, and recruiter CRUD', async () => {
    const stuDemo = await request(app).post('/api/auth/demo').send({ role: 'student' });
    const stuToken = stuDemo.body.data.token;
    const recDemo = await request(app).post('/api/auth/demo').send({ role: 'recruiter' });
    const recToken = recDemo.body.data.token;

    const list = await request(app)
      .get('/api/jobs?search=React&type=Hybrid&postedDate=this_month')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(list.status, 200);
    assert.ok(list.body.data.length > 0);
    assert.ok(list.body.data[0].matchBreakdown);

    const cats = await request(app).get('/api/jobs/categories');
    assert.equal(cats.status, 200);
    assert.ok(cats.body.data.length > 0);

    const comps = await request(app).get('/api/jobs/companies');
    assert.equal(comps.status, 200);
    assert.ok(comps.body.data.length > 0);

    const stuPost = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ title: 'Blocked' });
    assert.equal(stuPost.status, 403);

    const badJob = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recToken}`)
      .send({ title: 'Incomplete' });
    assert.equal(badJob.status, 400);

    const created = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recToken}`)
      .send({
        title: 'QA Automation Engineer',
        company: 'FinPulse',
        location: 'Remote',
        type: 'Remote',
        experienceLevel: '1-3 Years',
        requiredSkills: ['JavaScript', 'React'],
        preferredSkills: ['Docker'],
        description: 'Build automated tests',
        eligibilityCriteria: {
          minCgpa: 7.0,
          allowedBranches: ['CSE', 'IT'],
          graduationYears: ['2026']
        }
      });
    assert.equal(created.status, 201);
    const jobId = created.body.data._id;

    const detail = await request(app)
      .get(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.eligibility.eligible, true);

    const updated = await request(app)
      .put(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${recToken}`)
      .send({ salaryRange: '₹14,00,000 / yr' });
    assert.equal(updated.status, 200);

    const closed = await request(app)
      .patch(`/api/jobs/${jobId}/toggle`)
      .set('Authorization', `Bearer ${recToken}`);
    assert.equal(closed.body.data.isActive, false);

    const applyClosed = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ jobId });
    assert.equal(applyClosed.status, 400);

    await request(app)
      .patch(`/api/jobs/${jobId}/toggle`)
      .set('Authorization', `Bearer ${recToken}`);

    const applied = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({
        jobId,
        notes: 'Attached Modern Resume',
        resumeSnapshot: { template: 'modern', title: 'Modern ATS Resume' }
      });
    assert.equal(applied.status, 201);
    const appId = applied.body.data._id;

    const dupApply = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ jobId });
    assert.equal(dupApply.status, 409);

    const withdrawn = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(withdrawn.status, 200);
    assert.equal(withdrawn.body.data._id, appId);

    const restored = await request(app)
      .post('/api/applications/restore')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ application: withdrawn.body.data });
    assert.equal(restored.status, 201);

    const badStatus = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${recToken}`)
      .send({ status: 'UnknownStage' });
    assert.equal(badStatus.status, 400);

    const badDate = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${recToken}`)
      .send({ status: 'Interview Scheduled', interviewDate: 'not-a-date' });
    assert.equal(badDate.status, 400);

    const scheduled = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${recToken}`)
      .send({
        status: 'Interview Scheduled',
        notes: 'Technical Interview',
        interviewDate: '2026-12-20T11:00:00.000Z'
      });
    assert.equal(scheduled.status, 200);
    assert.equal(scheduled.body.data.status, 'Interview Scheduled');

    const cannotWithdraw = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(cannotWithdraw.status, 400);

    const applicants = await request(app)
      .get(`/api/applications/job/${jobId}`)
      .set('Authorization', `Bearer ${recToken}`);
    assert.equal(applicants.status, 200);
    assert.equal(applicants.body.data.some((a) => a._id === appId), true);

    const myApps = await request(app)
      .get('/api/applications/me')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(myApps.status, 200);
  });
});
