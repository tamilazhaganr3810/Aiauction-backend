'use strict';

const fs = require('fs');
const axios = require('axios');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkHttp(name, url) {
  try {
    const res = await axios.get(url, { timeout: 5000, validateStatus: () => true });
    console.log(`[PASS] ${name}: ${url} -> HTTP ${res.status}`);
    return true;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${url} -> ${err.message}`);
    return false;
  }
}

async function checkDb() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'aiuction_db',
      connectTimeout: 5000,
    });
    const [rows] = await conn.query('SELECT 1 AS ok');
    console.log(`[PASS] MySQL (${process.env.DB_NAME || 'aiuction_db'}): connected (ok=${rows[0].ok})`);
    return true;
  } catch (err) {
    console.error(`[FAIL] MySQL: ${err.message}`);
    return false;
  } finally {
    if (conn) await conn.end();
  }
}

function checkApk() {
  const apkPath = process.env.ANDROID_APK_PATH;
  if (apkPath && fs.existsSync(apkPath)) {
    console.log(`[PASS] Android APK found: ${apkPath}`);
    return true;
  }
  console.warn(`[WARN] Android APK not found at: ${apkPath || '(unset)'}`);
  return false;
}

async function main() {
  console.log('=== AI Auction QA Preflight Check ===');
  const apiBase = (process.env.API_BASE_URL || 'http://localhost/Aiuction/api').replace(/\/+$/, '');
  const webBase = (process.env.WEB_BASE_URL || 'http://localhost:5174').replace(/\/+$/, '');
  const aiBase = (process.env.AI_BASE_URL || 'http://127.0.0.1:5000').replace(/\/+$/, '');

  const apiOk = await checkHttp('PHP API', `${apiBase}/ping.php`);
  const webOk = await checkHttp('Web App', webBase);
  await checkHttp('AI Flask (optional)', aiBase);
  const dbOk = await checkDb();
  checkApk();

  if (!apiOk || !webOk || !dbOk) {
    console.error('Preflight failed: one or more required services are unreachable.');
    process.exit(1);
  }
  console.log('=== Preflight passed ===');
}

main();
