import { expect, test, type Page } from "@playwright/test"

// One visit to the app, step by step: each test goes on where the one before stopped.
test.describe.configure({ mode: "serial" })

const PASSWORD = "a long test password"
let page: Page
const crashes: string[] = []

const open = (name: string) => page.getByRole("navigation").getByRole("link", { name }).click()
const heading = (name: string | RegExp) => page.getByRole("heading", { name, level: 1 })

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage()
  page.on("pageerror", (error) => crashes.push(error.message))
})
test.afterEach(() => expect(crashes, "The page had a script error").toEqual([]))
test.afterAll(() => page.close())

test("asks a new owner to create a login", async () => {
  await page.goto("/journal")
  await expect(heading("Create your login")).toBeVisible()
  await expect(page).toHaveURL(/\/login\?next=%2Fjournal/)
  await page.getByLabel("Username").fill("tester")
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD)
  await page.getByLabel("Repeat password").fill("something else")
  await page.getByRole("button", { name: "Create login" }).click()
  await expect(page.getByText("The two passwords are different.")).toBeVisible()
  await page.getByLabel("Repeat password").fill(PASSWORD)
  await page.getByRole("button", { name: "Create login" }).click()
  await expect(heading("Journal")).toBeVisible()
})

test("shows prices and patterns on the dashboard", async () => {
  await open("Dashboard")
  await expect(heading("Dashboard")).toBeVisible()
  await expect(page.getByText("24 Dec 2026").first()).toBeVisible()
  await expect(page.getByRole("heading", { name: "Top gainers" })).toBeVisible()
  await expect(page.getByText("Looking for patterns")).toBeHidden({ timeout: 45_000 })
})

test("keeps a watchlist", async () => {
  await open("Watchlist")
  await page.getByRole("button", { name: "Nifty 50" }).click()
  await page.getByLabel("Filter stocks").fill("mahindra & mahindra")
  await page.getByRole("button", { name: "Add M&M to my list" }).click()
  await page.getByRole("button", { name: "My list (1)" }).click()
  await page.reload()
  await expect(page.getByRole("link", { name: "M&M", exact: true })).toBeVisible()
})

test("opens a chart from the search box", async () => {
  await page.getByLabel("Open a stock chart").fill("m&m")
  await page.getByLabel("Open a stock chart").press("Enter")
  await expect(heading("M&M")).toBeVisible()
  await expect(page.getByRole("img", { name: "Daily candlestick chart with volume" }).locator("canvas").first()).toBeVisible()
  await page.getByLabel("Open a stock chart").fill("no such stock")
  await page.getByLabel("Open a stock chart").press("Enter")
  await expect(page.getByText("No Nifty 50 stock matches.")).toBeVisible()
})

test("draws a pattern on its chart", async () => {
  await open("Patterns")
  await page.getByLabel("Status").selectOption("ALL")
  await page.getByLabel("Pattern", { exact: true }).selectOption("BULL_FLAG")
  await expect(page).toHaveURL(/pattern=BULL_FLAG/)
  await expect(page.getByText(/patterns?, newest first/)).toBeVisible()
  await page.getByRole("table").getByRole("link").first().click()
  await expect(page.getByText("not a chance of profit")).toBeVisible()
})

test("switches a chart to intraday candles", async () => {
  await page.goto("/chart?symbol=TCS")
  await page.getByRole("button", { name: "15 min" }).click()
  await expect(page.getByRole("img", { name: "15-minute candlestick chart with volume" }).locator("canvas").first()).toBeVisible()
  await expect(page.getByText("15 Dec 2026 to 24 Dec 2026")).toBeVisible()
  await expect(page.getByText(/Connect Angel One on the dashboard/)).toBeVisible()
  await page.getByRole("button", { name: "1 year" }).click()
  await expect(page.getByRole("img", { name: "Daily candlestick chart with volume" })).toBeVisible()
  await page.goto("/chart?symbol=ITC")
  await page.getByRole("button", { name: "5 min", exact: true }).click()
  await expect(page.getByText("No intraday prices yet")).toBeVisible()
})

test("adds an AI provider and tests it", async () => {
  await open("Settings")
  await page.getByLabel("AI provider").selectOption("Custom")
  await page.getByLabel("Name", { exact: true }).fill("Stand-in")
  await page.getByLabel("Base URL").fill("http://127.0.0.1:4010/v1")
  await page.getByLabel("API key").fill("test-key-1234")
  await page.getByRole("button", { name: "Save provider" }).click()
  await expect(page.getByText("Key ending in 1234")).toBeVisible()
  await page.getByLabel("Try a model").fill("stand-in-model")
  await page.getByRole("button", { name: "Test" }).click()
  await expect(page.getByText(/^It works\./)).toBeVisible()
  await page.getByLabel("Most calls a minute").fill("1000")
  await page.getByRole("button", { name: "Save limit" }).click()
  await expect(page.getByText("The bots wait 0.1 seconds between two calls.")).toBeVisible()
  await page.reload()
  await expect(page.getByLabel("Most calls a minute")).toHaveValue("1000")
})

test("runs an AI bot beside its rules-only twin", async () => {
  await open("Paper bot")
  await page.getByRole("button", { name: "New bot" }).click()
  await page.getByLabel("Name", { exact: true }).fill("Test bot")
  await page.getByLabel("Model", { exact: true }).fill("stand-in-model")
  await page.getByRole("button", { name: "Start bot" }).click()
  const row = (name: RegExp) => page.getByRole("row").filter({ has: page.getByRole("button", { name }) })
  await expect(row(/^Test bot$/)).toContainText("Up to date", { timeout: 45_000 })
  await expect(row(/^Rules only/)).toContainText("Up to date")
  // The details must follow the list at once, not at their next slow refresh.
  await expect(page.getByText("A made-up answer.").first()).toBeVisible({ timeout: 5_000 })
  await expect(page.getByText(/^Self-check: all \d+ trades match/)).toBeVisible()
  await page.getByRole("button", { name: /^Trades \([1-9]/ }).click()
  await expect(page.getByRole("columnheader", { name: "Exit or last" })).toBeVisible()
  await page.getByRole("button", { name: "Pause Test bot" }).click()
  await expect(row(/^Test bot$/)).toContainText("Paused")
})

test("shows the pattern an AI bot stopped at because of its limit", async () => {
  await page.getByRole("button", { name: "New bot" }).click()
  await page.getByLabel("Name", { exact: true }).fill("Limited bot")
  await page.getByLabel("Model", { exact: true }).fill("stand-in-model")
  await page.getByLabel("Most AI calls").fill("1")
  await page.getByRole("button", { name: "Start bot" }).click()
  const row = page.getByRole("row").filter({ hasText: "Not asked yet" })
  await expect(row).toContainText("Call limit")
  await expect(row).toContainText("Reached the limit of 1 AI calls")
  await open("Dashboard")
  const summary = page.getByRole("region", { name: /^Summary of/ })
  await expect(summary.getByText(/Limited bot.*Reached the limit of 1 AI calls/)).toBeVisible()
  await summary.getByRole("link", { name: "Limited bot" }).click()
  await page.getByRole("button", { name: "Allow 100 more AI calls" }).click()
  await expect(page.getByRole("row").filter({ has: page.getByRole("button", { name: /^Limited bot$/ }) })).toContainText("Up to date")
  await expect(page.getByText("Not asked yet")).toBeHidden()
  await expect(page.getByText(/ of 101 AI calls used/)).toBeVisible()
})

test("lets a chat decide for a blind bot", async () => {
  await page.getByRole("button", { name: "New bot" }).click()
  await page.getByText("Chat agent", { exact: true }).click()
  await page.getByLabel("Name", { exact: true }).fill("Blind chat")
  await expect(page.getByText(/About \d+ patterns to answer\./)).toBeVisible()
  await page.getByRole("button", { name: "Start bot" }).click()
  const row = page.getByRole("row").filter({ has: page.getByRole("button", { name: "Blind chat", exact: true }) })
  await expect(row).toContainText("Chat agent, blind")
  await expect(row).toContainText("Waiting")
  // What the MCP server does, with the login of this page.
  const [{ accountId, left, pattern }] = await (await page.request.get("/api/bot/pending?kind=blind")).json()
  await expect(page.getByText(`${left} patterns to answer in the chat`).first()).toBeVisible()
  await expect(page.getByRole("row").filter({ hasText: "Not answered yet" })).toContainText("Waiting")
  const answer = await page.request.post(`/api/bot/accounts/${accountId}/decisions`, { data: { id: pattern.id, action: "SKIP", reason: "A made-up chat answer." } })
  expect(await answer.json()).toEqual({ saved: true, left: left - 1 })
  await expect(page.getByText(`${left - 1} patterns to answer in the chat`).first()).toBeVisible({ timeout: 20_000 })
  await expect(page.getByRole("row").filter({ hasText: "A made-up chat answer." })).toContainText("Skip", { timeout: 5_000 })
})

test("starts an open chat bot only at the newest day", async () => {
  await page.getByRole("button", { name: "New bot" }).click()
  await page.getByText("Chat agent", { exact: true }).click()
  await page.getByLabel("The chat sees").selectOption("open")
  await expect(page.getByLabel("Start from")).toBeHidden()
  await expect(page.getByText(/before 09:15, or the pattern is missed/)).toBeVisible()
  await page.getByLabel("Name", { exact: true }).fill("Open chat")
  await page.getByRole("button", { name: "Start bot" }).click()
  const row = page.getByRole("row").filter({ has: page.getByRole("button", { name: "Open chat", exact: true }) })
  await expect(row).toContainText("Chat agent, open")
  await expect(page.getByText('Its MCP server must run in the mode "open".')).toBeVisible()
  await expect(page.getByText(/are practice on past prices/)).toBeHidden()
  await expect(row).toContainText("Up to date")
})

test("logs, edits, and closes a journal trade", async () => {
  await open("Journal")
  await page.getByRole("button", { name: "Log paper trade" }).click()
  await page.getByLabel("Stock", { exact: true }).selectOption("TCS")
  const entry = Number(await page.getByLabel("Entry price (₹)").inputValue())
  expect(entry).toBeGreaterThan(0)
  await page.getByLabel("Quantity").fill("10")
  await page.getByLabel("Stop (₹)").fill((entry * 1.01).toFixed(2))
  await page.getByLabel("Target (₹)").fill((entry * 1.1).toFixed(2))
  await expect(page.getByText("The stop must be below the entry, and the target above it.")).toBeVisible()
  await page.getByLabel("Stop (₹)").fill((entry * 0.95).toFixed(2))
  await expect(page.getByText(/Reward is 2\.0 times the risk/)).toBeVisible()
  await page.getByRole("button", { name: "Save paper trade" }).click()

  await page.getByRole("button", { name: "Edit TCS" }).click()
  await page.getByLabel("Stop (₹)").fill((entry * 0.97).toFixed(2))
  await page.getByRole("button", { name: "Save changes" }).click()
  await expect(page.getByText(/^stop was/)).toBeVisible()

  await page.getByRole("button", { name: "Edit TCS" }).click()
  await page.getByLabel("Add news").fill("Won a large order")
  await page.getByLabel("Link (optional)").fill("https://example.com/news")
  await page.getByRole("button", { name: "Save news" }).click()
  await expect(page.getByRole("link", { name: /Source/ })).toHaveAttribute("href", "https://example.com/news")
  await expect(page.getByLabel("Add news")).toHaveValue("")
  const exit = Number((entry * 1.05).toFixed(2))
  await page.getByLabel("Close now at (₹)").fill(String(exit))
  await page.getByRole("button", { name: "Close trade" }).click()
  await page.getByRole("button", { name: "Closed (1)" }).click()
  await expect(page.getByText("Closed by you")).toBeVisible()
  // Worked out here again: the gain on 10 shares, less 0.25% of what was paid.
  const profit = Math.round(10 * (exit - entry) - 10 * entry * 0.0025)
  await expect(page.getByRole("row").filter({ hasText: "TCS" })).toContainText(`₹${profit.toLocaleString("en-IN")}`)
})

test("runs a backtest and keeps it", async () => {
  await open("Backtest")
  await page.getByLabel("Pattern", { exact: true }).selectOption("BULL_FLAG")
  await page.getByRole("button", { name: "Run backtest" }).click()
  await expect(page.getByText("Average result per trade")).toBeVisible({ timeout: 45_000 })
  await page.reload()
  await expect(page.getByText("Average result per trade")).toBeVisible()
  await expect(page.getByRole("heading", { name: "Earlier backtests" })).toBeVisible()
})

test("takes the data to another PC and back", async () => {
  await open("Settings")
  const download = page.waitForEvent("download")
  await page.getByRole("link", { name: "Save my data" }).click()
  const file = await (await download).path()
  page.once("dialog", (dialog) => void dialog.accept())
  await page.getByLabel("Load data from another PC").setInputFiles({ name: "wrong.gz", mimeType: "application/gzip", buffer: Buffer.from("hello") })
  await expect(page.getByText("This is not a VoltTrade data file")).toBeVisible()
  page.once("dialog", (dialog) => void dialog.accept())
  await page.getByLabel("Load data from another PC").setInputFiles(file)
  await expect(page.getByText(/^Ready to load: 6 bots and 1 journal trade/)).toBeVisible()
  await page.getByRole("button", { name: "Cancel loading" }).click()
  await expect(page.getByText(/^Ready to load/)).toBeHidden()
})

test("checks Angel One and shows the result", async () => {
  // The tests have no broker, so these answers are made up.
  let state: object = { progress: null, result: null }
  await page.route("**/api/status", async (route) => {
    const response = await route.fetch()
    await route.fulfill({ json: { ...(await response.json()), broker: { configured: true, connected: true } } })
  })
  await page.route("**/api/intraday/check", async (route) => {
    if (route.request().method() === "POST") state = { progress: "1 of 7: Daily prices equal the stored ones", result: null }
    await route.fulfill({ json: state })
  })
  await page.goto("/")
  await page.getByRole("button", { name: "Check Angel One" }).click()
  await expect(page.getByText(/^1 of 7: Daily prices/)).toBeVisible()
  state = {
    progress: null,
    result: { at: "2026-12-30T13:00:00Z", checks: [
      { id: "DAILY", title: "Daily prices equal the stored ones", status: "OK", detail: "13 days of RELIANCE are the same." },
      { id: "ROWS", title: "100 days fit in one answer", status: "LOOK", detail: "500 candles. The answer was cut off." },
      { id: "HOURS", title: "Candles from 09:15 to 15:25", status: "WRONG", detail: "Other times on 2 days." },
    ] },
  }
  const result = page.getByRole("list", { name: "Result of the check" })
  await expect(result.getByRole("listitem")).toHaveCount(3)
  await expect(result.getByRole("listitem").nth(2)).toContainText("Wrong")
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  await page.getByRole("button", { name: "Copy result" }).click()
  await expect(page.getByText(/^Copied/)).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Note: 100 days fit in one answer. 500 candles.")
  await page.unrouteAll()
})

test("logs out only when the backend agrees, and logs in again", async () => {
  await page.route("**/api/auth/logout", (route) => route.abort())
  await page.getByRole("button", { name: "Log out" }).click()
  await expect(page.getByText("Could not log out. Try again.")).toBeVisible()
  await page.unroute("**/api/auth/logout")
  await page.getByRole("button", { name: "Log out" }).click()
  await expect(heading("Welcome to VoltTrade")).toBeVisible()
  await page.goto("/bot")
  await expect(heading("Welcome to VoltTrade")).toBeVisible()
  await page.getByLabel("Username").fill("tester")
  await page.getByLabel("Password", { exact: true }).fill("the wrong password")
  await page.getByRole("button", { name: "Log in" }).click()
  await expect(page.getByText("Wrong username or password")).toBeVisible()
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD)
  await page.getByRole("button", { name: "Log in" }).click()
  await expect(heading("Paper bot")).toBeVisible()
  await expect(page.getByRole("button", { name: "Test bot", exact: true })).toBeVisible()
})
