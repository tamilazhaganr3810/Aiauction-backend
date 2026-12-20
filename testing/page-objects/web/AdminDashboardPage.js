'use strict';

const { By, until } = require('selenium-webdriver');
const env = require('../../utilities/env');

class AdminDashboardPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${env.WEB_BASE_URL}/admin/dashboard`);
    await this.driver.wait(until.elementLocated(By.css('body')), 8000);
  }

  async getBodyText() {
    return this.driver.findElement(By.css('body')).getText();
  }

  async clickSidebarLink(text) {
    const link = await this.driver.findElement(By.xpath(`//a[contains(., "${text}")] | //button[contains(., "${text}")]`));
    await link.click();
  }
}

module.exports = AdminDashboardPage;
