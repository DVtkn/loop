import 'dotenv/config';
import fs from 'fs';
import { defineConfig, devices } from '@playwright/test';

const fallbackShell = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
const detectedExecutable =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (fs.existsSync(fallbackShell) ? fallbackShell : undefined);

export default defineConfig({
  testMatch: ['**/*.spec.ts'],
  timeout: 45 * 1000,
  expect: {
    timeout: 8000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    ...(detectedExecutable ? { launchOptions: { executablePath: detectedExecutable } } : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
