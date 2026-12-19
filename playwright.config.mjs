// The pages in real browsers, opened from disk as a reader opens them: npm run test:browser
import {defineConfig, devices} from "@playwright/test";
export default defineConfig({testDir: "tests", testMatch: "*.spec.mjs", fullyParallel: true, workers: 4, timeout: 45_000, expect: {timeout: 20_000},
  projects: [{name: "firefox", use: {...devices["Desktop Firefox"]}}, {name: "chromium", use: {...devices["Desktop Chrome"]}}]});
