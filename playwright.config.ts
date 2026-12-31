import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { defineConfig, devices } from "@playwright/test"

const backend = process.env.VOLTTRADE_BE ?? "../VoltTrade-BE"
// Also set for the workers, which read this file again. So only the first reader makes the folder, and deletes it.
const isFirst = !process.env.VOLTTRADE_E2E_DATA
const data = (process.env.VOLTTRADE_E2E_DATA ??= mkdtempSync(join(tmpdir(), "volttrade-browser-")))
const prices = join(data, "sample-prices.json")
if (isFirst)
  process.once("exit", () => {
    try {
      rmSync(data, { recursive: true, force: true, maxRetries: 10 })
    } catch {
      console.warn(`Could not delete ${data}`)
    }
  })

/** Runs both parts with made-up prices, a stand-in AI, and a temporary data folder. Your own data and keys are never used. */
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3100", screenshot: "only-on-failure", trace: "retain-on-failure" },
  webServer: [
    {
      name: "stand-in AI",
      command: "node e2e/stand-in-ai.mjs",
      url: "http://127.0.0.1:4010/",
      reuseExistingServer: false,
    },
    {
      name: "backend",
      command: `node tools/sample-prices.mjs "${prices}" && node tools/sample-intraday.mjs "${data}" TCS && node dist/main`,
      cwd: backend,
      url: "http://127.0.0.1:4000/api/health",
      // Never the running app: these tests write data.
      reuseExistingServer: false,
      // Every setting is given, so nothing comes from the backend's own .env file.
      env: { DATA_DIR: data, BACKUP_DIR: join(data, "backups"), START_CANDLES: prices, APP_SECRET: "0".repeat(64), ANGEL_API_KEY: "", ANGEL_CLIENT_CODE: "", ANGEL_PUBLIC_IP: "", AI_CALL_DELAY_MS: "" },
    },
    { name: "pages", command: "npm run start", url: "http://127.0.0.1:3100/login", reuseExistingServer: false },
  ],
})
