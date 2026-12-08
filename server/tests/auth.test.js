import './setupEnv.js';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../server.js';

describe('Auth & Health API', () => {
  it('returns API health and 404 for unknown API routes', async () => {
    const health = await request(app).get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);

    const missing = await request(app).get('/api/non-existent-endpoint');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
  });

  it('validates registration, prevents duplicates, and handles login', async () => {
    const missingFields = await request(app).post('/api/auth/register').send({ email: 'a@b.com' });
    assert.equal(missingFields.status, 400);

    const shortPw = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Short', email: 'short@test.dev', password: '123' });
    assert.equal(shortPw.status, 400);

    const uniqueEmail = `student_${Date.now()}@test.dev`;
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Node Student', email: uniqueEmail, password: 'secret123', role: 'student' });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.data.token);

    const dup = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dup', email: uniqueEmail, password: 'secret123' });
    assert.equal(dup.status, 400);

    const wrongPw = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'wrongpassword' });
    assert.equal(wrongPw.status, 401);

    const validLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: uniqueEmail, password: 'secret123' });
    assert.equal(validLogin.status, 200);
    assert.ok(validLogin.body.data.token);
  });

  it('supports forgot-password and reset-password flow with validation', async () => {
    const email = `recovery_${Date.now()}@test.dev`;
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Recovery User', email, password: 'oldpassword', role: 'student' });

    const missingEmail = await request(app).post('/api/auth/forgot-password').send({});
    assert.equal(missingEmail.status, 400);

    const unknownEmail = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@test.dev' });
    assert.equal(unknownEmail.status, 404);

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
    assert.equal(forgot.status, 200);
    const code = forgot.body.data.resetCode;
    assert.equal(code.length, 6);

    const badCode = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, resetCode: '000000', newPassword: 'newpassword123' });
    assert.equal(badCode.status, 400);

    const reset = await request(app)
      .post('/api/auth/reset-password')
      .send({ email, resetCode: code, newPassword: 'newpassword123' });
    assert.equal(reset.status, 200);

    const loginNew = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'newpassword123' });
    assert.equal(loginNew.status, 200);
  });

  it('protects /api/auth/me and allows demo login across roles', async () => {
    const noToken = await request(app).get('/api/auth/me');
    assert.equal(noToken.status, 401);

    const badToken = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badToken.status, 401);

    const demo = await request(app).post('/api/auth/demo').send({ role: 'student' });
    assert.equal(demo.status, 200);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${demo.body.data.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.role, 'student');
  });
});
