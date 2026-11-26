# STOCKIQ — Your Personal AI Investment Analyst

STOCKIQ is a working AI stock-research and portfolio app: live market data, rule-based scoring, AI-written reports, a screenshot reader, a portfolio tracker, a portfolio advisor, a stock screener, side-by-side comparisons, watchlists with price alerts, and an AI chat that knows your saved portfolio.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage) · Finnhub · Twelve Data · Financial Modeling Prep (optional) · Anthropic Claude API

---

## 1. Setup guide (about 15 minutes)

### Step 1 — Install
Requires **Node.js 18.18+** (Node 20 LTS recommended).

```bash
cd stockiq
npm install
cp .env.example .env.local
```

### Step 2 — Supabase (database, login, screenshot storage), free
1. Create a project at **https://supabase.com/dashboard**.
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and click **Run**. This creates every table, the row-level-security policies (each user can only see their own data), the sign-up trigger, and a private `screenshots` storage bucket.
3. Open **Project Settings → API** and copy these into `.env.local`:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Open **Authentication → URL Configuration** and set **Site URL** to `http://localhost:3000` (use your production URL when you deploy). Add `http://localhost:3000/auth/callback` to **Redirect URLs**.
   - Optional, for local testing: under **Authentication → Providers → Email**, turn off "Confirm email" so you can sign in without the confirmation email.

### Step 3 — Anthropic API key (all AI features), paid per use
1. Go to **https://console.anthropic.com**, then **Settings → API Keys → Create Key**.
2. Put it in `ANTHROPIC_API_KEY`.
3. Optional: `ANTHROPIC_MODEL` picks the model (default `claude-sonnet-5-5`). It must accept images, because the Screenshot Scanner sends images.

### Step 4 — Finnhub (quotes, search, fundamentals, news, earnings, analyst ratings), free
1. Sign up at **https://finnhub.io/register**.
2. Copy the API key from the dashboard into `FINNHUB_API_KEY`.
   Free plan: 60 calls/minute.

### Step 5 — Twelve Data (price history → charts, RSI, MACD, moving averages, support/resistance), free
1. Sign up at **https://twelvedata.com/pricing** (the Basic plan is free).
2. Copy the key from **Dashboard → API Keys** into `TWELVE_DATA_API_KEY`.
   Free plan: 8 calls/minute, 800/day. STOCKIQ caches price history for an hour.

### Step 6 — Financial Modeling Prep (optional)
This key adds forward P/E, PEG, institutional ownership, and a live screener that widens "Find My Next Investment".
1. Sign up at **https://site.financialmodelingprep.com/developer/docs**.
2. Put the key in `FMP_API_KEY`. Some endpoints are paid-only. When the key can't use one, that field shows **Unavailable** and nothing is estimated.

### Step 7 — Run
```bash
npm run dev
```
Open http://localhost:3000 and create an account. If a required key is missing, the app sends you to `/setup`, which lists what's set and what's missing.

### Deploy to Vercel
1. Push the project to GitHub and import it at https://vercel.com/new.
2. Add the same environment variables under **Project → Settings → Environment Variables**.
3. Set Supabase **Site URL** and **Redirect URLs** to your Vercel domain (`https://your-app.vercel.app/auth/callback`).

---

## 2. What each page does

| Page | What it does |
|---|---|
| **Dashboard** | Portfolio value, amount invested, P/L ($ and %), today's change, cash, number of holdings, diversification score, best and worst performers. Market overview for the S&P 500, NASDAQ 100, Dow and Russell 2000 (via the SPY/QQQ/DIA/IWM ETFs), a sector heat map, a sentiment gauge, and market news. Refreshes every 60 seconds. |
| **AI Stock Analyst** | Search by ticker or company name. Shows the live quote, a price chart with the 50- and 200-day averages and support/resistance lines, all fundamentals (growth, margins, debt, cash flow, P/E, forward P/E, PEG, P/S, yield, ROE), technicals (RSI, MACD, SMAs, volume, momentum, volatility), analyst ratings, earnings date, peers and news. **Run full AI analysis** produces the BUY CANDIDATE / HOLD / WATCH / SELL / REDUCE / INSUFFICIENT DATA report with all 7 sections. |
| **Screenshot Scanner** | Upload, drop or paste a PNG or JPG. The AI reads the ticker, price, timeframe, indicators, visible chart patterns and portfolio info, gives a confidence level for each, and lists what it couldn't read or what's missing. It then pulls live data and writes a combined analysis. |
| **My Portfolio** | A transaction ledger: buys (fractional shares allowed), sells, dividends, deposits and withdrawals, all editable and deletable. Calculates average cost basis, unrealized and realized P/L, return %, stock and sector allocation, and concentration (top holding, top 3, HHI). Lets you set a manual price for when live data isn't available (it's labeled "Manual"). Also stores your risk tolerance and investment timeline. |
| **Portfolio Advisor** | Reviews the whole portfolio: concentration, sector overlap, **actual 6-month return correlations** between holdings, weighted beta, cash, risk tolerance and timeline. Every recommendation comes with its reasoning. |
| **Find My Next Investment** | Filters by sector or theme (Technology, AI, Semiconductors, Healthcare, Aerospace, Energy, Consumer, Financials, ETFs) and size (small, mid, large). Takes the amount you're considering, your timeline, risk tolerance and preferred industries. Scans live fundamentals and returns the top 10 research candidates, each scored on 7 factors including fit with your portfolio. The scan sample rotates daily, and no more than 3 mega-caps can make the top 10, so it isn't just a list of the most popular stocks. |
| **Compare** | Up to 5 stocks side by side: scores, financial health, valuation, growth, profitability, technicals, risk and a performance chart, plus an AI explanation of the differences. |
| **Watchlist** | Multiple watchlists showing live price, daily change, market cap, next earnings, latest headline, the last AI assessment, and above/below price alerts (checked every 60 seconds while the app is open). |
| **AI Chat** | Chat history is saved. Every answer can use your saved portfolio, plus live data for any ticker you mention (e.g. "Should I buy more MU?", "Compare MU and NVDA"). |
| **Settings** | Profile, password, and deletion of your chat history, AI reports or uploaded screenshots. |

---

## 3. How accuracy and honesty are enforced

- **No made-up data.** If a provider doesn't return a value, the UI shows *Unavailable* and the AI gets the literal word `UNAVAILABLE`. Nothing is filled in.
- **Freshness comes from timestamps.** Quote badges (Real-time / Delayed / Last close) are worked out from the provider's own last-trade time and US market hours. Every data block shows its source and time.
- **Scores are deterministic.** The overall, fundamental, technical, growth, valuation and risk scores come from published rules (see `lib/scoring.ts`, also shown under each report), not from the AI. The AI explains the scores but can't change them. With too little data, the result is **INSUFFICIENT DATA** and the overall score is withheld.
- **Data and AI are labeled separately.** Sections carry a **DATA** or **AI INTERPRETATION** tag.
- **Monitoring levels are grounded.** AI-suggested price levels are dropped unless they match a level computed from real price data (support/resistance, 50/200-day averages, 52-week high/low).
- **The screenshot reader is honest about limits.** Each extracted field has a confidence level, and anything unreadable is listed as such.
- **Guardrails apply to every AI call** (`lib/ai.ts`): no guaranteed returns, no predictions stated as fact, never investing money you can't afford to lose, no single-indicator conclusions, plain-language explanations.
- **No trading.** STOCKIQ never connects to a brokerage and never places trades.

## 4. Security

- All API keys stay on the server (`lib/market/*`, `lib/ai.ts` import `server-only`). The browser only calls STOCKIQ's own `/api/*` routes, and those require a signed-in user.
- Supabase row-level security restricts every table and the screenshot bucket to the owner (`auth.uid()`).
- Uploads are checked for type (PNG/JPG/WEBP) and size (8 MB max) and stored in a private bucket under your user ID.
- `.env.local` is in `.gitignore`. Never commit it.

## 5. Known limits of free data plans

- **Index levels:** free plans don't license index values, so the S&P 500, NASDAQ, Dow and Russell are shown through their tracking ETFs and labeled that way.
- **Rate limits:** Twelve Data's free plan allows 8 requests a minute. Comparing 5 stocks, or running the advisor on a large portfolio, can hit that limit. The affected sections show *Unavailable*; wait a minute and retry. Results are cached (quotes 15 s, fundamentals 6 h, price history 1 h).
- **Exchanges:** search and data focus on US-listed securities.
- **Market sentiment** is STOCKIQ's own measure of today's index moves and sector breadth, not a third-party index or a forecast.

## 6. Project structure

```
app/
  (app)/            signed-in pages (dashboard, analyst, scanner, portfolio, advisor, discover, compare, watchlist, chat, settings)
  api/              server routes: market, search, quotes, stock/[symbol], analyze, screenshot, advisor, discover, compare, chat, portfolio, watchlist
  login/ signup/ setup/ auth/callback/
components/         UI kit, charts, stock report views, shell/navigation
lib/
  market/           Finnhub, Twelve Data, FMP clients + aggregator + market hours
  indicators.ts     SMA, EMA, RSI, MACD, support/resistance, volatility, correlation
  scoring.ts        rule-based scores and assessment
  portfolio.ts      ledger math (average cost, realized/unrealized P/L, allocation, concentration)
  analysis.ts       AI stock report
  discover.ts       research-candidate ranking
  ai.ts             Claude client + guardrails
supabase/schema.sql database, RLS policies, storage bucket
```

---

*STOCKIQ is an educational research tool, not a registered investment adviser. Nothing in it is personalized financial advice. Investing involves risk, including loss of principal.*
