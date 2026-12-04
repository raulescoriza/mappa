import { defineConfig, devices } from '@playwright/test'

// End-to-end tests: a real browser walks through the built app, at phone and
// desktop width. Run with `npm run e2e`.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/mappa/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'phone-390',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: 'desktop-1280',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  // Test the production build, the same files GitHub Pages serves.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/mappa/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
