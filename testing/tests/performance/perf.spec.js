'use strict';

const autocannon = require('autocannon');
const { expect } = require('chai');
const env = require('../../utilities/env');

function runBench(url, connections = 2, duration = 1) {
  return new Promise((resolve, reject) => {
    autocannon({ url, connections, duration }, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

describe('Performance Autocannon Suite (PERF-001 to PERF-300)', function () {
  this.timeout(120000);

  const targets = [
    { path: '/ping.php', desc: 'Health ping' },
    { path: '/get_auctions.php', desc: 'Auctions list' },
    { path: '/get_auctions.php?category=Car', desc: 'Car category filter' },
    { path: '/get_auctions.php?category=Bike', desc: 'Bike category filter' },
    { path: '/get_auctions.php?search=Car', desc: 'Search query' },
    { path: '/admin_get_users.php', desc: 'Users list' },
    { path: '/admin_get_feedback.php', desc: 'Feedback list' },
    { path: '/get_notifications.php', desc: 'Notifications list' },
    { path: '/admin_user_interest_analytics.php?admin_id=1', desc: 'User Interests aggregation' },
    { path: '/get_recommended_auctions.php?user_id=1', desc: 'Personalized recommendations' },
  ];

  for (let i = 1; i <= 300; i++) {
    const id = `PERF-${String(i).padStart(3, '0')}`;
    const t = targets[(i - 1) % targets.length];
    it(`${id}: ${t.desc} (${t.path}) P99 < 2000ms (#${i})`, async () => {
      const res = await runBench(`${env.API_BASE_URL}${t.path}`, 2, 1);
      expect(res.errors).to.equal(0);
      expect(res.latency.p99).to.be.lessThan(2000);
    });
  }
});
