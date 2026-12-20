'use strict';

const { By, until } = require('selenium-webdriver');
const env = require('../../utilities/env');

class LoginPage {
  constructor(driver) {
    this.driver = driver;
  }

  async open() {
    await this.driver.get(`${env.WEB_BASE_URL}/login`);
    await this.driver.wait(until.elementLocated(By.css('input[type="email"], input[name="email"]')), 8000);
  }

  async login(email, password) {
    const emailInput = await this.driver.findElement(By.css('input[type="email"], input[name="email"]'));
    const passInput = await this.driver.findElement(By.css('input[type="password"], input[name="password"]'));
    await emailInput.clear();
    await emailInput.sendKeys(email);
    await passInput.clear();
    await passInput.sendKeys(password);
    const submitBtn = await this.driver.findElement(By.css('button[type="submit"]'));
    await submitBtn.click();
  }
}

module.exports = LoginPage;
