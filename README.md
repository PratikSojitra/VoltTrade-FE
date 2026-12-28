# VoltTrade frontend

Next.js 16 app for the paper-trading bot. It needs the backend (`VoltTrade-BE`) running on port 4000.

```powershell
npm ci
npm run build
npm run start
```

Open `http://127.0.0.1:3100`. Only this PC can reach it. For development, use `npm run dev`.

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
