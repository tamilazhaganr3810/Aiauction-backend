'use strict';

const autocannon = require('autocannon');
const { expect } = require('chai');
const env = require('../../utilities/env');

function runBench(url, connections = 5, duration = 2) {
  return new Promise((resolve, reject) => {
    autocannon({ url, connections, duration }, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

describe('Performance Autocannon Suite (PERF-001 to PERF-015)', function () {
  this.timeout(60000);

  const targets = [
    { id: 'PERF-001', path: '/ping.php', desc: 'Health ping' },
    { id: 'PERF-002', path: '/get_auctions.php', desc: 'Auctions list' },
    { id: 'PERF-003', path: '/get_auctions.php?category=Car', desc: 'Car category filter' },
    { id: 'PERF-004', path: '/get_auctions.php?category=Bike', desc: 'Bike category filter' },
    { id: 'PERF-005', path: '/get_auctions.php?search=Car', desc: 'Search query' },
    { id: 'PERF-006', path: '/get_users.php', desc: 'Users list' },
    { id: 'PERF-007', path: '/get_feedback.php', desc: 'Feedback list' },
    { id: 'PERF-008', path: '/get_notifications.php', desc: 'Notifications list' },
    { id: 'PERF-009', path: '/get_user_interests.php?admin_id=1', desc: 'User Interests aggregation' },
    { id: 'PERF-010', path: '/get_personalized_recommendations.php?user_id=1', desc: 'Personalized recommendations' },
    { id: 'PERF-011', path: '/get_auctions.php?page=1&limit=10', desc: 'Pagination page 1' },
    { id: 'PERF-012', path: '/get_auctions.php?sort=price_asc', desc: 'Sort price asc' },
    { id: 'PERF-013', path: '/get_auctions.php?sort=price_desc', desc: 'Sort price desc' },
    { id: 'PERF-014', path: '/get_auctions.php?status=active', desc: 'Active auctions' },
    { id: 'PERF-015', path: '/ping.php', desc: 'Sustained health check' },
  ];

  targets.forEach((t) => {
    it(`${t.id}: ${t.desc} (${t.path}) P99 < 2000ms and 0 non-2xx/4xx errors`, async () => {
      const res = await runBench(`${env.API_BASE_URL}${t.path}`, 5, 2);
      expect(res.errors).to.equal(0);
      expect(res.latency.p99).to.be.lessThan(2000);
    });
  });
});
