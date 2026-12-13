const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  timeout: 60000,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    channel: process.env.HANOIPATH_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chromium'),
    viewport: { width: 390, height: 844 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
