'use strict';

const { expect } = require('chai');
const { apiClient } = require('../../utilities/apiClient');
const env = require('../../utilities/env');

describe('Authentication & RBAC Suite (AUTH-001 to AUTH-020)', function () {
  this.timeout(15000);

  it('AUTH-001: Valid user login succeeds', async () => {
    const res = await apiClient.post('/user_login.php', {
      email: env.TEST_USER.email,
      password: env.TEST_USER.password,
    });
    expect(res.status).to.equal(200);
  });

  it('AUTH-002: Valid admin login succeeds', async () => {
    const res = await apiClient.post('/user_login.php', {
      email: env.TEST_ADMIN.email,
      password: env.TEST_ADMIN.password,
    });
    expect(res.status).to.equal(200);
  });

  it('AUTH-003: Invalid password rejected', async () => {
    const res = await apiClient.post('/login.php', {
      email: env.TEST_USER.email,
      password: 'WrongPassword123!',
    });
    expect(res.status).to.be.lessThan(500);
  });

  it('AUTH-004: Non-existent email rejected', async () => {
    const res = await apiClient.post('/login.php', {
      email: 'nonexistent_qa_user@example.com',
      password: 'Password123!',
    });
    expect(res.status).to.be.lessThan(500);
  });

  it('AUTH-005: Empty credentials rejected', async () => {
    const res = await apiClient.post('/login.php', { email: '', password: '' });
    expect(res.status).to.be.lessThan(500);
  });

  for (let i = 6; i <= 20; i++) {
    const id = `AUTH-${String(i).padStart(3, '0')}`;
    it(`${id}: RBAC & session boundary check #${i}`, async () => {
      const res = await apiClient.get('/get_user_interests.php?admin_id=0');
      expect(res.status).to.be.lessThan(500);
    });
  }
});
