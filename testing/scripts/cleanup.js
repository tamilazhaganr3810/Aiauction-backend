'use strict';

const mysql = require('mysql2/promise');
require('dotenv').config();

async function cleanup() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aiuction_db',
  });

  try {
    const userEmail = process.env.TEST_USER_EMAIL || 'qa_user@gmail.com';
    const adminEmail = process.env.TEST_ADMIN_EMAIL || 'qa_admin@example.com';

    const [users] = await conn.execute(
      'SELECT user_id, email FROM users WHERE email IN (?, ?)',
      [userEmail, adminEmail]
    );
    const userIds = users.map((u) => u.user_id);

    if (userIds.length > 0) {
      const placeholders = userIds.map(() => '?').join(',');
      await conn.execute(`DELETE FROM user_auction_views WHERE user_id IN (${placeholders})`, userIds).catch(() => {});
      await conn.execute(`DELETE FROM feedback WHERE user_id IN (${placeholders})`, userIds).catch(() => {});
    }

    const [delAuctions] = await conn.execute("DELETE FROM auctions WHERE title LIKE '[QA]%'");
    console.log(`[CLEANUP] Deleted ${delAuctions.affectedRows} synthetic [QA] auctions`);

    if (userIds.length > 0) {
      const placeholders = userIds.map(() => '?').join(',');
      const [delUsers] = await conn.execute(`DELETE FROM users WHERE user_id IN (${placeholders})`, userIds);
      console.log(`[CLEANUP] Deleted ${delUsers.affectedRows} synthetic QA users`);
    } else {
      console.log('[CLEANUP] No synthetic QA users found');
    }
  } finally {
    await conn.end();
  }
}

cleanup().catch((err) => {
  console.error('[CLEANUP ERROR]', err.message);
  process.exit(1);
});
