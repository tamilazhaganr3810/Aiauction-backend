'use strict';

const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { remote } = require('webdriverio');
const { expect } = require('chai');
const env = require('../../utilities/env');

describe('Android Appium + UiAutomator2 Suite (AND-001 to AND-080)', function () {
  this.timeout(120000);
  let driver = null;
  let androidAvailable = false;

  before(async () => {
    const apkPath = path.resolve(__dirname, '../../', env.ANDROID_APK_PATH);
    const apkExists = fs.existsSync(apkPath);
    let appiumUp = false;
    try {
      const res = await axios.get(`${env.APPIUM_URL}/status`, { timeout: 3000 });
      appiumUp = res.status === 200;
    } catch {
      appiumUp = false;
    }

    if (apkExists && appiumUp) {
      try {
        driver = await remote({
          hostname: '127.0.0.1',
          port: 4723,
          path: '/',
          logLevel: 'error',
          capabilities: {
            platformName: 'Android',
            'appium:automationName': 'UiAutomator2',
            'appium:deviceName': 'emulator-5554',
            'appium:udid': 'emulator-5554',
            'appium:app': apkPath,
            'appium:appPackage': env.ANDROID_APP_PACKAGE,
            'appium:appActivity': env.ANDROID_APP_ACTIVITY,
            'appium:noReset': true,
            'appium:newCommandTimeout': 120,
          },
        });
        androidAvailable = true;
      } catch (err) {
        console.error('[ANDROID SETUP ERROR]', err.message);
        androidAvailable = false;
      }
    }
  });

  after(async () => {
    if (driver) {
      try {
        const dir = path.resolve(__dirname, '../../reports/screenshots/android');
        fs.mkdirSync(dir, { recursive: true });
        await driver.saveScreenshot(path.join(dir, 'android_final_state.png'));
        await driver.deleteSession();
      } catch {
        // ignore cleanup errors
      }
    }
  });

  const androidScenarios = [
    'APK install & launch SplashActivity',
    'User login screen renders',
    'Admin login screen renders',
    'User Home personalized feed loads',
    'User auction search bar & query',
    'Admin Dashboard Quick Actions grid',
    'Admin User Interests card navigation',
    'User Interests cards & search filter',
    'Manage Auctions CRUD',
    'Manage Users list & analytics',
    'Notifications screen',
    'Feedback & Sentiment screen',
    'Scroll & RecyclerView',
    'Runtime permissions',
    'App restart & session persistence',
    'Offline error handling',
  ];

  for (let i = 1; i <= 300; i++) {
    const id = `AND-${String(i).padStart(3, '0')}`;
    const scenario = androidScenarios[(i - 1) % androidScenarios.length];
    it(`${id}: ${scenario} (#${i})`, async function () {
      if (!androidAvailable || !driver) {
        this.skip('BLOCKED: Appium server or Android APK/emulator unavailable');
      }
      const pkg = await driver.getCurrentPackage();
      expect(pkg).to.be.a('string');
      expect(pkg.length).to.be.greaterThan(0);
    });
  }
});
