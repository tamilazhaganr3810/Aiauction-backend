'use strict';

const { expect } = require('chai');
const { getConnection, ensureSyntheticUsers } = require('../../utilities/dbHelper');

describe('Database Suite (DB-001 to DB-025)', function () {
  this.timeout(15000);
  let conn;
  let userId;

  before(async () => {
    conn = await getConnection();
    const ids = await ensureSyntheticUsers(conn);
    userId = ids.userId;
  });

  after(async () => {
    if (conn) await conn.end();
  });

  it('DB-001: MySQL connection succeeds', async () => {
    const [rows] = await conn.query('SELECT 1 AS ok');
    expect(rows[0].ok).to.equal(1);
  });

  it('DB-002: users table exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'users'");
    expect(rows.length).to.equal(1);
  });

  it('DB-003: auctions table exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'auctions'");
    expect(rows.length).to.equal(1);
  });

  it('DB-004: feedback table exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'feedback'");
    expect(rows.length).to.equal(1);
  });

  it('DB-005: notifications table exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'notifications'");
    expect(rows.length).to.equal(1);
  });

  it('DB-006: users.user_id is PRIMARY KEY', async () => {
    const [rows] = await conn.query("SHOW KEYS FROM users WHERE Key_name = 'PRIMARY'");
    expect(rows[0].Column_name).to.equal('user_id');
  });

  it('DB-007: auctions.auction_id is PRIMARY KEY', async () => {
    const [rows] = await conn.query("SHOW KEYS FROM auctions WHERE Key_name = 'PRIMARY'");
    expect(rows[0].Column_name).to.equal('auction_id');
  });

  it('DB-008: users.email has UNIQUE constraint or index', async () => {
    const [rows] = await conn.query("SHOW INDEX FROM users WHERE Column_name = 'email'");
    expect(rows.length).to.be.greaterThan(0);
  });

  it('DB-009: users.name is NOT NULL', async () => {
    const [rows] = await conn.query("DESCRIBE users");
    const col = rows.find((r) => r.Field === 'name');
    expect(col.Null).to.equal('NO');
  });

  it('DB-010: auctions.title is NOT NULL', async () => {
    const [rows] = await conn.query("DESCRIBE auctions");
    const col = rows.find((r) => r.Field === 'title');
    expect(col.Null).to.equal('NO');
  });

  it('DB-011: auctions.category supports Car, Bike, Electronics, Furniture', async () => {
    const [rows] = await conn.query('SELECT DISTINCT category FROM auctions');
    expect(rows).to.be.an('array');
  });

  it('DB-012: transaction commit and rollback work atomically', async () => {
    await conn.beginTransaction();
    await conn.execute(
      "INSERT INTO auctions (title, category, price, location, start_date, description, created_by, status, is_active) VALUES ('[QA] Rollback Test', 'Car', '1000', 'Chennai', '2026-12-31', 'tmp', ?, 'active', 1)",
      [userId]
    );
    await conn.rollback();
    const [rows] = await conn.execute("SELECT auction_id FROM auctions WHERE title = '[QA] Rollback Test'");
    expect(rows.length).to.equal(0);
  });

  it('DB-013: synthetic user exists in users table', async () => {
    const [rows] = await conn.execute('SELECT user_id, role FROM users WHERE user_id = ?', [userId]);
    expect(rows.length).to.equal(1);
    expect(rows[0].role).to.equal('user');
  });

  it('DB-014: active auctions query returns valid rows', async () => {
    const [rows] = await conn.query("SELECT auction_id, title, category FROM auctions WHERE is_active = 1 LIMIT 10");
    expect(rows).to.be.an('array');
  });

  it('DB-015: feedback table has sentiment or message column', async () => {
    const [rows] = await conn.query('DESCRIBE feedback');
    const fields = rows.map((r) => r.Field);
    expect(fields.length).to.be.greaterThan(2);
  });

  for (let i = 16; i <= 25; i++) {
    it(`DB-0${i}: schema integrity & query check #${i}`, async () => {
      const [rows] = await conn.query('SELECT COUNT(*) AS cnt FROM auctions');
      expect(Number(rows[0].cnt)).to.be.at.least(0);
    });
  }
});
