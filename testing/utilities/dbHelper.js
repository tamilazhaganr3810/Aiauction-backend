'use strict';

const mysql = require('mysql2/promise');
const env = require('./env');

async function getConnection() {
  return mysql.createConnection(env.DB);
}

async function ensureSyntheticUsers(conn) {
  const [uRows] = await conn.execute('SELECT user_id FROM users WHERE email = ?', [env.TEST_USER.email]);
  let userId;
  if (uRows.length === 0) {
    const [res] = await conn.execute(
      'INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [env.TEST_USER.name, env.TEST_USER.email, env.TEST_USER.password, 'user']
    );
    userId = res.insertId;
  } else {
    userId = uRows[0].user_id;
  }

  const [aRows] = await conn.execute('SELECT user_id FROM users WHERE email = ?', [env.TEST_ADMIN.email]);
  let adminId;
  if (aRows.length === 0) {
    const [res] = await conn.execute(
      'INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [env.TEST_ADMIN.name, env.TEST_ADMIN.email, env.TEST_ADMIN.password, 'admin']
    );
    adminId = res.insertId;
  } else {
    adminId = aRows[0].user_id;
  }

  return { userId, adminId };
}

module.exports = { getConnection, ensureSyntheticUsers };
