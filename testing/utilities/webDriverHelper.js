'use strict';

const fs = require('fs');
const path = require('path');
const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const env = require('./env');

async function createWebDriver(width = 1366, height = 768) {
  const options = new chrome.Options();
  if (env.HEADLESS) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    `--window-size=${width},${height}`
  );
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  await driver.manage().setTimeouts({ implicit: 5000, pageLoad: 15000 });
  return driver;
}

async function captureFailureScreenshot(driver, testId) {
  if (!driver) return;
  try {
    const dir = path.resolve(__dirname, '../reports/screenshots/web');
    fs.mkdirSync(dir, { recursive: true });
    const img = await driver.takeScreenshot();
    fs.writeFileSync(path.join(dir, `${testId.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`), img, 'base64');
  } catch {
    // ignore screenshot errors
  }
}

module.exports = { createWebDriver, captureFailureScreenshot };
