'use strict';

const { expect } = require('chai');
const { apiClient } = require('../../utilities/apiClient');

describe('Validation & Boundary Suite (VAL-001 to VAL-030)', function () {
  this.timeout(15000);

  const cases = [
    { id: 'VAL-001', url: '/login.php', data: { email: '', password: '' }, desc: 'empty login' },
    { id: 'VAL-002', url: '/login.php', data: { email: null, password: null }, desc: 'null login' },
    { id: 'VAL-003', url: '/login.php', data: { email: '   ', password: '   ' }, desc: 'whitespace login' },
    { id: 'VAL-004', url: '/login.php', data: { email: 'not-an-email', password: '123' }, desc: 'invalid email format' },
    { id: 'VAL-005', url: '/register.php', data: { name: '', email: '', password: '' }, desc: 'empty register' },
    { id: 'VAL-006', url: '/register.php', data: { name: 'தமிழ்', email: 'tamil@example.com', password: '123' }, desc: 'Tamil Unicode name' },
    { id: 'VAL-007', url: '/register.php', data: { name: 'A'.repeat(300), email: 'long@example.com', password: '123' }, desc: 'oversized name 300 chars' },
    { id: 'VAL-008', url: '/add_auction.php', data: { title: '', price: '-100' }, desc: 'negative price' },
    { id: 'VAL-009', url: '/add_auction.php', data: { title: 'Test', price: '0' }, desc: 'zero price' },
    { id: 'VAL-010', url: '/add_auction.php', data: { title: 'Test', price: 'abc' }, desc: 'non-numeric price' },
    { id: 'VAL-011', url: '/add_auction.php', data: { title: 'Test', start_date: 'invalid-date' }, desc: 'invalid date' },
    { id: 'VAL-012', url: '/add_auction.php', data: { title: 'தமிழ் கார்', category: 'Car', price: '50000' }, desc: 'Tamil Unicode title' },
  ];

  cases.forEach((tc) => {
    it(`${tc.id}: ${tc.desc}`, async () => {
      const res = await apiClient.post(tc.url, tc.data);
      expect(res.status).to.be.lessThan(500);
    });
  });

  for (let i = 13; i <= 30; i++) {
    const id = `VAL-${String(i).padStart(3, '0')}`;
    it(`${id}: boundary input check #${i}`, async () => {
      const res = await apiClient.get(`/get_auctions.php?search=${encodeURIComponent('X'.repeat(i * 5))}`);
      expect(res.status).to.be.lessThan(500);
    });
  }
});
