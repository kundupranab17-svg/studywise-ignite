import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  timeout: 30000,
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: process.env.STUDYWISE_TEST_URL || 'http://localhost:4173', trace: 'retain-on-failure', channel: process.env.STUDYWISE_BROWSER_CHANNEL || undefined },
  webServer: process.env.STUDYWISE_TEST_URL ? undefined : { command: 'npm start', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1100 } } }, { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } }]
});
