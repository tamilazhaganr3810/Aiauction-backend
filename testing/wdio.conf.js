require('dotenv').config();

exports.config = {
  runner: 'local',
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
  specs: ['./tests/android/**/*.test.js'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Android Emulator',
      'appium:app': process.env.ANDROID_APK_PATH,
      'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.example.aiuction2',
      'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || '.SplashActivity',
      'appium:noReset': true,
    },
  ],
  logLevel: 'warn',
  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
  },
};
