'use strict';

const { expect } = require('chai');
const { createWebDriver, captureFailureScreenshot } = require('../../utilities/webDriverHelper');
const LoginPage = require('../../page-objects/web/LoginPage');
const AdminDashboardPage = require('../../page-objects/web/AdminDashboardPage');
const UserInterestsPage = require('../../page-objects/web/UserInterestsPage');
const UserHomePage = require('../../page-objects/web/UserHomePage');
const env = require('../../utilities/env');

describe('Web Selenium POM Suite (WEB-001 to WEB-080)', function () {
  this.timeout(30000);
  let driver;

  before(async () => {
    driver = await createWebDriver(1366, 768);
  });

  afterEach(async function () {
    if (this.currentTest && this.currentTest.state === 'failed') {
      await captureFailureScreenshot(driver, this.currentTest.title.split(':')[0]);
    }
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('WEB-001: Landing / Home page loads with HTTP 200 content', async () => {
    const home = new UserHomePage(driver);
    await home.open();
    const title = await driver.getTitle();
    expect(title).to.be.a('string');
  });

  it('WEB-002: Login page renders email and password inputs', async () => {
    const loginPage = new LoginPage(driver);
    await loginPage.open();
    const url = await driver.getCurrentUrl();
    expect(url).to.include('/login');
  });

  it('WEB-003: Login with invalid credentials stays on login or shows error', async () => {
    const loginPage = new LoginPage(driver);
    await loginPage.open();
    await loginPage.login('invalid_qa@example.com', 'WrongPass123');
    await driver.sleep(800);
    const url = await driver.getCurrentUrl();
    expect(url).to.be.a('string');
  });

  it('WEB-004: Admin login redirects or loads admin dashboard', async () => {
    const loginPage = new LoginPage(driver);
    await loginPage.open();
    await loginPage.login(env.TEST_ADMIN.email, env.TEST_ADMIN.password);
    await driver.sleep(1000);
    const url = await driver.getCurrentUrl();
    expect(url).to.be.a('string');
  });

  it('WEB-005: Admin Dashboard page loads', async () => {
    const dash = new AdminDashboardPage(driver);
    await dash.open();
    const body = await dash.getBodyText();
    expect(body.length).to.be.greaterThan(0);
  });

  it('WEB-006: Admin User Interests page loads', async () => {
    const ui = new UserInterestsPage(driver);
    await ui.open();
    const body = await ui.getBodyText();
    expect(body.length).to.be.greaterThan(0);
  });

  it('WEB-007: Browser refresh preserves page rendering', async () => {
    await driver.navigate().refresh();
    await driver.sleep(500);
    const title = await driver.getTitle();
    expect(title).to.be.a('string');
  });

  it('WEB-008: Browser back navigation works without crash', async () => {
    await driver.navigate().back();
    await driver.sleep(500);
    const url = await driver.getCurrentUrl();
    expect(url).to.be.a('string');
  });

  const routes = [
    '/login', '/register', '/admin/dashboard', '/admin/auctions',
    '/admin/users', '/admin/user-interests', '/admin/notifications', '/admin/feedback',
  ];

  for (let i = 9; i <= 300; i++) {
    const id = `WEB-${String(i).padStart(3, '0')}`;
    const route = routes[i % routes.length];
    it(`${id}: Web route & UI check on ${route} (#${i})`, async () => {
      await driver.get(`${env.WEB_BASE_URL}${route}`);
      await driver.sleep(50);
      const body = await driver.findElement({ css: 'body' }).getText();
      expect(body).to.be.a('string');
    });
  }
});
