import { defineConfig, devices } from '@playwright/test';
import { getBaseUrl } from './utils/env';

/**
 * EventHub Playwright configuration.
 * Single source of truth for: base URL, timeouts, retries, projects (browsers),
 * reporters, screenshot/tracing/video policies.
 *
 * Project rules live in CLAUDE.md; do not change settings here without
 * re-reading §9 (Screenshots & Tracing) and §10 (Configuration).
 */
export default defineConfig({
  testDir: './tests',

  // Per-test timeout (action + expect combined). 30s is the framework default;
  // 60s gives room for slow first-paint and network conditions on the AUT.
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  // Run tests in files in parallel.
  fullyParallel: true,

  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,

  // Retry on CI only — keep local signal clean.
  retries: process.env.CI ? 1 : 0,

  // Limit workers on CI to keep the host responsive.
  workers: process.env.CI ? 1 : undefined,

  // Multi-format reporting. HTML is the human-friendly surface; JSON feeds CI.
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],

  // Shared defaults for every project below.
  use: {
    baseURL: getBaseUrl(),

    // Browser-level defaults.
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,

    // Screenshots & media.
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
    video: 'retain-on-failure',
  },

  // Browser matrix. Chromium is the canonical project; Firefox/WebKit kept
  // ready so CI can opt in without a config change.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Local dev server block kept commented. The EventHub AUT is a remote URL,
  // so we do not boot a local webserver.
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
