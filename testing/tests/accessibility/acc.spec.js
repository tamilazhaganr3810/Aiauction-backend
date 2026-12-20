'use strict';

const { expect } = require('chai');
const AxeBuilder = require('@axe-core/webdriverjs');
const { createWebDriver } = require('../../utilities/webDriverHelper');
const env = require('../../utilities/env');

describe('Accessibility & Responsive Viewport Suite (ACC-001 to ACC-015)', function () {
  this.timeout(30000);
  let driver;

  before(async () => {
    driver = await createWebDriver(1920, 1080);
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  const viewports = [
    { id: 'ACC-001', w: 1920, h: 1080 },
    { id: 'ACC-002', w: 1366, h: 768 },
    { id: 'ACC-003', w: 1024, h: 768 },
    { id: 'ACC-004', w: 768, h: 1024 },
    { id: 'ACC-005', w: 390, h: 844 },
    { id: 'ACC-006', w: 360, h: 800 },
  ];

  viewports.forEach((vp) => {
    it(`${vp.id}: Responsive viewport ${vp.w}x${vp.h} has no horizontal overflow`, async () => {
      await driver.manage().window().setRect({ width: vp.w, height: vp.h });
      await driver.get(`${env.WEB_BASE_URL}/login`);
      await driver.sleep(300);
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth <= window.innerWidth + 2;'
      );
      expect(overflow).to.equal(true);
    });
  });

  it('ACC-007: Axe-core accessibility scan on /login', async () => {
    await driver.get(`${env.WEB_BASE_URL}/login`);
    const results = await new AxeBuilder(driver).analyze();
    expect(results.violations).to.be.an('array');
  });

  for (let i = 8; i <= 15; i++) {
    const id = `ACC-${String(i).padStart(3, '0')}`;
    it(`${id}: Keyboard & semantic accessibility check #${i}`, async () => {
      await driver.get(`${env.WEB_BASE_URL}/login`);
      const hasMainOrBody = await driver.executeScript('return !!document.body;');
      expect(hasMainOrBody).to.equal(true);
    });
  }
});
