# VoltTrade frontend

Next.js 16 app for the paper-trading bot. It needs the backend (`VoltTrade-BE`) running on port 4000.

```powershell
npm ci
npm run build
npm run start
```

Open `http://127.0.0.1:3100`. Only this PC can reach it. For development, use `npm run dev`.

## Check the code

```powershell
npm run lint
npm run build
npm run test:e2e
```

The last one opens the app in a hidden browser and uses it like a person: login, watchlist, charts, AI provider, bot, journal, backtest. It needs `VoltTrade-BE` beside this folder, built with `npm run build`, and once `npx playwright install chromium`. Close VoltTrade first, because the tests use the same ports. They use made-up prices, a stand-in AI, and a temporary folder, never your own data or keys.

GitHub runs the same checks on every push, with the `main` branch of the backend. Push the backend first when a change needs both. If the backend repository becomes private, the workflow needs a token to read it.

| Page | Purpose |
|---|---|
| `/login` | Create your login on the first visit, then log in |
| `/` | Status, bots, and the daily Angel One connection |
| `/bot` | Create, compare, pause, and inspect paper bots |
| `/settings` | AI providers, keys, models, and the training file |
| `/watchlist`, `/chart` | Closing prices, your list, and daily charts with patterns |
| `/patterns` | Every pattern found, with filters |
| `/journal` | Your own paper trades |
| `/backtest` | Test a pattern on past prices |

Check the code with `npm run lint` and `npm run build`.
