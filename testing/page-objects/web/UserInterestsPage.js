'use strict';

const { By, until } = require('selenium-webdriver');
const env = require('../../utilities/env');

class UserInterestsPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${env.WEB_BASE_URL}/admin/user-interests`);
    await this.driver.wait(until.elementLocated(By.css('body')), 8000);
  }

  async search(query) {
    const input = await this.driver.findElement(By.css('input[placeholder*="Search"]'));
    await input.clear();
    await input.sendKeys(query);
  }

  async getBodyText() {
    return this.driver.findElement(By.css('body')).getText();
  }
}

module.exports = UserInterestsPage;
