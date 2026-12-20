'use strict';

const axios = require('axios');
const env = require('./env');

const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 10000,
  validateStatus: () => true,
});

const aiClient = axios.create({
  baseURL: env.AI_BASE_URL,
  timeout: 10000,
  validateStatus: () => true,
});

module.exports = { apiClient, aiClient };
