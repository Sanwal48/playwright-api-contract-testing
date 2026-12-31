import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"], ["list"]] : [["list"]],
  use: {
    baseURL: process.env.API_BASE_URL || "https://jsonplaceholder.typicode.com",
    extraHTTPHeaders: {
      Accept: "application/json",
    },
  },
});
