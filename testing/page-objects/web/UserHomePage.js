'use strict';

const { By, until } = require('selenium-webdriver');
const env = require('../../utilities/env');

class UserHomePage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${env.WEB_BASE_URL}/`);
    await this.driver.wait(until.elementLocated(By.css('body')), 8000);
  }

  async getBodyText() {
    return this.driver.findElement(By.css('body')).getText();
  }
}

module.exports = UserHomePage;
