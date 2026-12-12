import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3107';
const useWindowsChrome = process.platform === 'win32' && !existsSync(chromium.executablePath());

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL ?? (useWindowsChrome ? 'chrome' : undefined),
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'node tests/e2e/auth-server.mjs',
      url: 'http://127.0.0.1:54329/health',
    },
    {
      command: process.env.CI
        ? 'npm run start -- --hostname 127.0.0.1 --port 3107'
        : 'npm run dev -- --hostname 127.0.0.1 --port 3107',
      url: baseURL,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54329',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'local-test-key',
      },
    },
  ],
});
