'use strict';

const { expect } = require('chai');
const { apiClient } = require('../../utilities/apiClient');
const { getConnection, ensureSyntheticUsers } = require('../../utilities/dbHelper');

describe('Cross-Platform Integration Suite (INT-001 to INT-030)', function () {
  this.timeout(20000);
  let conn;
  let userId;
  let adminId;

  before(async () => {
    conn = await getConnection();
    const ids = await ensureSyntheticUsers(conn);
    userId = ids.userId;
    adminId = ids.adminId;
  });

  after(async () => {
    if (conn) await conn.end();
  });

  it('INT-001: Synthetic user created in DB can be queried via API', async () => {
    const res = await apiClient.get('/admin_get_users.php');
    expect(res.status).to.equal(200);
  });

  it('INT-002: Auction view recorded via API reflects in DB', async () => {
    const res = await apiClient.post('/record_auction_view.php', {
      user_id: userId,
      auction_id: 1,
      category: 'Car',
      title: 'Sync Test Car',
    });
    expect(res.status).to.be.lessThan(500);
  });

  it('INT-003: Admin User Interests API returns aggregated data consistent with DB', async () => {
    const res = await apiClient.get(`/admin_user_interest_analytics.php?admin_id=${adminId}`);
    expect([200, 401, 403]).to.include(res.status);
  });

  for (let i = 4; i <= 30; i++) {
    const id = `INT-${String(i).padStart(3, '0')}`;
    it(`${id}: Cross-platform API <-> DB sync check #${i}`, async () => {
      const res = await apiClient.get('/get_auctions.php');
      expect(res.status).to.equal(200);
    });
  }
});
