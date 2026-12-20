'use strict';

require('dotenv').config();

module.exports = {
  WEB_BASE_URL: (process.env.WEB_BASE_URL || 'http://localhost:5174').replace(/\/+$/, ''),
  API_BASE_URL: (process.env.API_BASE_URL || 'http://localhost/Aiuction/api').replace(/\/+$/, ''),
  AI_BASE_URL: (process.env.AI_BASE_URL || 'http://127.0.0.1:5000').replace(/\/+$/, ''),
  DB: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aiuction_db',
  },
  TEST_USER: {
    email: process.env.TEST_USER_EMAIL || 'qa_user@gmail.com',
    password: process.env.TEST_USER_PASSWORD || 'QaUser@123',
    name: 'QA Synthetic User',
  },
  TEST_ADMIN: {
    email: process.env.TEST_ADMIN_EMAIL || 'qa_admin@example.com',
    password: process.env.TEST_ADMIN_PASSWORD || 'QaAdmin@123',
    name: 'QA Synthetic Admin',
  },
  HEADLESS: process.env.HEADLESS !== 'false',
  APPIUM_URL: process.env.APPIUM_URL || 'http://127.0.0.1:4723',
  ANDROID_APK_PATH: process.env.ANDROID_APK_PATH || '',
  ANDROID_APP_PACKAGE: process.env.ANDROID_APP_PACKAGE || 'com.example.aiuction2',
  ANDROID_APP_ACTIVITY: process.env.ANDROID_APP_ACTIVITY || '.SplashActivity',
};
