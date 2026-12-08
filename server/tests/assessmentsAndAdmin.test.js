import './setupEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';

describe('Skill Assessments, Leaderboard & Admin API', () => {
  it('lists assessments, hides answer keys during quiz, grades, verifies skills, and updates leaderboard', async () => {
    const stuDemo = await request(app).post('/api/auth/demo').send({ role: 'student' });
    const stuToken = stuDemo.body.data.token;

    const catalog = await request(app)
      .get('/api/assessments?category=Languages&difficulty=Beginner')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(catalog.status, 200);
    assert.ok(catalog.body.data.length > 0);

    const quiz = await request(app)
      .get('/api/assessments/assess_python_01')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(quiz.status, 200);
    assert.equal(quiz.body.data.questions[0].correctIndex, undefined);

    const failRes = await request(app)
      .post('/api/assessments/assess_python_01/submit')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ answers: [0, 0, 0, 1, 0], durationSeconds: 200 });
    assert.equal(failRes.status, 201);
    assert.equal(failRes.body.data.passed, false);

    const passRes = await request(app)
      .post('/api/assessments/assess_python_01/submit')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ answers: [2, 1, 2, 0, 1], durationSeconds: 75 });
    assert.equal(passRes.status, 201);
    assert.equal(passRes.body.data.passed, true);
    assert.equal(passRes.body.data.skillVerified, true);

    const twin = await request(app)
      .get('/api/career-twin/me')
      .set('Authorization', `Bearer ${stuToken}`);
    const pySkill = twin.body.data.skills.find((s) => s.name === 'Python');
    assert.equal(pySkill?.verified, true);
    assert.equal(pySkill?.verifiedScore, 100);

    const history = await request(app)
      .get('/api/assessments/results/me')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(history.status, 200);
    assert.ok(history.body.data.length > 0);

    const lb = await request(app).get('/api/assessments/leaderboard');
    assert.equal(lb.status, 200);
    assert.equal(lb.body.data[0].rank, 1);
  });

  it('enforces admin authorization and allows user role management', async () => {
    const stuDemo = await request(app).post('/api/auth/demo').send({ role: 'student' });
    const admDemo = await request(app).post('/api/auth/demo').send({ role: 'admin' });

    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${stuDemo.body.data.token}`);
    assert.equal(forbidden.status, 403);

    const overview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${admDemo.body.data.token}`);
    assert.equal(overview.status, 200);
    assert.ok(overview.body.data.stats.totalUsers >= 4);

    const invalidRole = await request(app)
      .patch('/api/admin/users/user_demo_student_03/role')
      .set('Authorization', `Bearer ${admDemo.body.data.token}`)
      .send({ role: 'superuser' });
    assert.equal(invalidRole.status, 400);

    const roleUpdate = await request(app)
      .patch('/api/admin/users/user_demo_student_03/role')
      .set('Authorization', `Bearer ${admDemo.body.data.token}`)
      .send({ role: 'recruiter' });
    assert.equal(roleUpdate.status, 200);
    assert.equal(roleUpdate.body.data.role, 'recruiter');
  });
});
