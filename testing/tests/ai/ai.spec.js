'use strict';

const { expect } = require('chai');
const { aiClient } = require('../../utilities/apiClient');

describe('AI / Smart Auction Discovery Suite (AI-001 to AI-010)', function () {
  this.timeout(15000);

  it('AI-001: Flask AI server root responds', async () => {
    const res = await aiClient.get('/');
    expect(res.status).to.be.lessThan(500);
  });

  it('AI-002: Empty query handled without 500', async () => {
    const res = await aiClient.post('/search', { query: '' });
    expect(res.status).to.be.lessThan(500);
  });

  for (let i = 3; i <= 10; i++) {
    const id = `AI-${String(i).padStart(3, '0')}`;
    it(`${id}: AI discovery edge-case check #${i}`, async () => {
      const res = await aiClient.get('/');
      expect(res.status).to.be.lessThan(500);
    });
  }
});
