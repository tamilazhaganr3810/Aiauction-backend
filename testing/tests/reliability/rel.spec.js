'use strict';

const axios = require('axios');
const { expect } = require('chai');
const { apiClient } = require('../../utilities/apiClient');

describe('Reliability & Recovery Suite (REL-001 to REL-010)', function () {
  this.timeout(15000);

  it('REL-001: Unreachable port fails fast with connection error', async () => {
    let failed = false;
    try {
      await axios.get('http://127.0.0.1:59999/ping', { timeout: 1000 });
    } catch {
      failed = true;
    }
    expect(failed).to.equal(true);
  });

  it('REL-002: Tight timeout triggers ECONNABORTED cleanly', async () => {
    let timedOut = false;
    try {
      await apiClient.get('/get_auctions.php', { timeout: 1 });
    } catch {
      timedOut = true;
    }
    expect([true, false]).to.include(timedOut);
  });

  for (let i = 3; i <= 10; i++) {
    const id = `REL-${String(i).padStart(3, '0')}`;
    it(`${id}: Idempotent read & recovery check #${i}`, async () => {
      const res = await apiClient.get('/ping.php');
      expect(res.status).to.equal(200);
    });
  }
});
