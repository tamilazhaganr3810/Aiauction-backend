'use strict';

const mysql = require('mysql2/promise');
require('dotenv').config();

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aiuction_db',
  });

  try {
    const userEmail = process.env.TEST_USER_EMAIL || 'qa_user@gmail.com';
    const userPass = process.env.TEST_USER_PASSWORD || 'QaUser@123';
    const adminEmail = process.env.TEST_ADMIN_EMAIL || 'qa_admin@example.com';
    const adminPass = process.env.TEST_ADMIN_PASSWORD || 'QaAdmin@123';

    const [existingUser] = await conn.execute('SELECT user_id FROM users WHERE email = ?', [userEmail]);
    let userId;
    if (existingUser.length === 0) {
      const [res] = await conn.execute(
        'INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, 1)',
        ['QA Synthetic User', userEmail, userPass, 'user']
      );
      userId = res.insertId;
      console.log(`[SEED] Created synthetic user user_id=${userId} (${userEmail})`);
    } else {
      userId = existingUser[0].user_id;
      console.log(`[SEED] Synthetic user already exists user_id=${userId} (${userEmail})`);
    }

    const [existingAdmin] = await conn.execute('SELECT user_id FROM users WHERE email = ?', [adminEmail]);
    let adminId;
    if (existingAdmin.length === 0) {
      const [res] = await conn.execute(
        'INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, 1)',
        ['QA Synthetic Admin', adminEmail, adminPass, 'admin']
      );
      adminId = res.insertId;
      console.log(`[SEED] Created synthetic admin user_id=${adminId} (${adminEmail})`);
    } else {
      adminId = existingAdmin[0].user_id;
      console.log(`[SEED] Synthetic admin already exists user_id=${adminId} (${adminEmail})`);
    }

    const [existingAuction] = await conn.execute(
      'SELECT auction_id FROM auctions WHERE title = ?',
      ['[QA] Synthetic Test Car']
    );
    if (existingAuction.length === 0) {
      const [res] = await conn.execute(
        `INSERT INTO auctions (title, category, price, location, start_date, description, created_by, status, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          '[QA] Synthetic Test Car',
          'Car',
          '500000',
          'Chennai',
          '2026-12-31',
          'Synthetic QA test auction record',
          adminId,
          'active',
        ]
      );
      console.log(`[SEED] Created synthetic auction auction_id=${res.insertId}`);
    } else {
      console.log(`[SEED] Synthetic auction already exists auction_id=${existingAuction[0].auction_id}`);
    }
  } finally {
    await conn.end();
  }
}

seed().catch((err) => {
  console.error('[SEED ERROR]', err.message);
  process.exit(1);
});
