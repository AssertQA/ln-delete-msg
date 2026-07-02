const { defineConfig } = require("cypress");

module.exports = defineConfig({
  allowCypressEnv: false,
  numTestsKeptInMemory: 0,

  e2e: {
    baseUrl: 'https://www.linkedin.com',
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
