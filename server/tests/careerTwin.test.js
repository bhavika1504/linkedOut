import './setupEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';

describe('Career Twin API', () => {
  it('fetches, updates, and enforces role permissions on Career Twin endpoints', async () => {
    const stuDemo = await request(app).post('/api/auth/demo').send({ role: 'student' });
    const stuToken = stuDemo.body.data.token;

    const recDemo = await request(app).post('/api/auth/demo').send({ role: 'recruiter' });
    const recToken = recDemo.body.data.token;

    const myTwin = await request(app)
      .get('/api/career-twin/me')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(myTwin.status, 200);
    assert.ok(myTwin.body.data.profileCompletion > 0);

    const updated = await request(app)
      .put('/api/career-twin/me')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({
        resumeSettings: {
          preferredTemplate: 'creative',
          customSummary: 'Updated ATS summary',
          achievements: ['SIH Winner']
        }
      });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.resumeSettings.preferredTemplate, 'creative');

    const otherStu = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: `other_${Date.now()}@test.dev`, password: 'password123', role: 'student' });
    const forbidden = await request(app)
      .get('/api/career-twin/user_demo_student_01')
      .set('Authorization', `Bearer ${otherStu.body.data.token}`);
    assert.equal(forbidden.status, 403);

    const allowed = await request(app)
      .get('/api/career-twin/user_demo_student_01')
      .set('Authorization', `Bearer ${recToken}`);
    assert.equal(allowed.status, 200);

    const notFound = await request(app)
      .get('/api/career-twin/non_existent_user')
      .set('Authorization', `Bearer ${recToken}`);
    assert.equal(notFound.status, 404);
  });
});
