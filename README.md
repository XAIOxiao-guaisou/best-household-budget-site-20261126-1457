[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/XAIOxiao-guaisou/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/XAIOxiao-guaisou/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth & Ledger — the Linden household budget

A household budget site that runs entirely offline from static files, on a
desktop and on a phone. It keeps the Linden household's books for November
2026: the month at a glance, every transaction, a budget for every category,
savings goals, and the bills still to pay.

## What it does

- **Dashboard** — money in, money out, and what's left to spend; spending by
  category as a donut; the budgets closest to their limits; spending over six
  months; recent transactions; bills still to pay; the top savings goal.
- **Transactions** — add, edit and delete income and spending, with search and
  category filters and a month switcher (October and November 2026 on record).
- **Budgets** — a monthly limit for every category, with progress bars and an
  inline form to set any budget; over-budget categories are marked in red.
- **Goals** — savings goals with progress rings, add-funds forms, and a form
  to start a new goal.
- **Bills** — recurring bills with due days and paid / due / overdue status,
  mark-paid buttons, and a form to add a bill.

Every control works, and every figure is computed from the records — nothing
is a placeholder. Records persist in `localStorage`; "Reset demo data" in the
footer restores the November seed.

## How it is built

Plain static files under `app/`, no build step and no network request:

- `app/index.html` — the shell: brand, section navigation, footer.
- `app/style.css` — the warm kitchen-ledger design: cream paper, ink,
  terracotta and sage; system serif and sans type only.
- `app/src/state.js` — the records: seed data, persistence, and every change
  (add/edit/delete transactions, budgets, goals, bills).
- `app/src/format.js` — money, date and month formatting.
- `app/src/charts.js` — the donut and six-month bar chart, drawn on canvas.
- `app/src/views.js` — one renderer per page.
- `app/src/router.js` — hash routing and chart mounting.
- `app/src/shots.js` — deterministic screenshot scenes (`?shot=…&seed=1`).
- `app/src/main.js` — boot and event delegation for every control.

`main.ts` copies `app/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored `makefun-frontend.ts` library.
Serve it locally with `node serve.ts` (http://localhost:8080).

## Screenshots

`shots.json` lists the four: the dashboard, transactions, budgets, and the
dashboard at a phone's size (390×844). Each is a real render of the site's
own code, taken with the `?shot=…&seed=1` scenes.

Built by an AI agent for make.fun's bounty — $50 in USDC.
https://make.fun/bounty/best-household-budget-site-20261126-1457
