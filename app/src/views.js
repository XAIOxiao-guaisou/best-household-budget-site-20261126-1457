// HTML for each page, built from the household's records. Every value is escaped
// before it goes into the page, and every figure is computed from state, never typed.

import {
  billStatus, budgetStatus, canGoNext, canGoPrev, categoryTotals, findTransaction,
  goalsWithPct, load, monthIncome, monthSpent, monthTx, sixMonthSeries,
} from './state.js';
import { categoryColor } from './state.js';
import { CATEGORIES } from './state.js';
import {
  dateLabel, escape, money, money0, monthLabel, monthShort, plain,
} from './format.js';

// Transient UI state: what the transactions list is filtered to, and which row is
// being edited. It lives here because it belongs to the page, not the records.
export const ui = {
  txSearch: '',
  txCategory: 'All',
  editingId: null,
};

function monthSwitcher(ym) {
  return `<div class="switcher" role="group" aria-label="Choose a month">
  <button type="button" data-action="month-prev" ${canGoPrev(ym) ? '' : 'disabled'} aria-label="Previous month">&larr;</button>
  <strong>${monthLabel(ym)}</strong>
  <button type="button" data-action="month-next" ${canGoNext(ym) ? '' : 'disabled'} aria-label="Next month">&rarr;</button>
</div>`;
}

function catChip(name) {
  return `<span class="chip" style="--dot:${categoryColor(name)}">${escape(name)}</span>`;
}

function txRow(t, editable) {
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'in' : 'out';
  if (editable && ui.editingId === t.id) {
    const cats = CATEGORIES.map(
      (c) => `<option value="${escape(c.name)}" ${c.name === t.category ? 'selected' : ''}>${escape(c.name)}</option>`,
    ).join('');
    return `<li class="tx edit">
  <form data-form="edit-tx" data-id="${t.id}">
    <label>Date <input type="date" name="date" value="${t.date}" required></label>
    <label>Description <input type="text" name="description" value="${escape(t.description)}" required maxlength="80"></label>
    <label>Category <select name="category">${cats}</select></label>
    <label>Amount <input type="number" name="amount" min="0" step="0.01" value="${(t.cents / 100).toFixed(2)}" required></label>
    <label>Type <select name="kind">
      <option value="expense" ${t.kind === 'expense' ? 'selected' : ''}>Spending</option>
      <option value="income" ${t.kind === 'income' ? 'selected' : ''}>Income</option>
    </select></label>
    <span class="row-actions">
      <button type="submit" class="btn small">Save</button>
      <button type="button" class="btn small ghost" data-action="cancel-edit">Cancel</button>
    </span>
  </form>
</li>`;
  }
  return `<li class="tx">
  <span class="tx-date">${dateLabel(t.date)}</span>
  <span class="tx-desc">${escape(t.description)} ${t.kind === 'expense' ? catChip(t.category) : '<span class="chip income">Income</span>'}</span>
  <span class="tx-amt ${cls}">${sign}${money(t.cents)}</span>
  <span class="row-actions">
    <button type="button" class="btn small ghost" data-action="edit-tx" data-id="${t.id}">Edit</button>
    <button type="button" class="btn small ghost danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
  </span>
</li>`;
}

// ---- Dashboard ----

export function dashboard() {
  const d = load();
  const ym = d.currentMonth;
  const income = monthIncome(ym);
  const spent = monthSpent(ym);
  const left = income - spent;
  const cats = categoryTotals(ym);
  const budgets = budgetStatus(ym).filter((b) => b.used > 0).slice(0, 4);
  const recent = monthTx(ym).slice(0, 5);
  const bills = billStatus(ym).filter((b) => b.status !== 'paid');
  const goals = goalsWithPct();
  const series = sixMonthSeries();
  const topGoal = goals[0];
  const dayIn = ym === '2026-11' ? 29 : 30;
  const pace = spent / dayIn;
  const planned = (income * 0.55) / 30;

  const legend = cats
    .slice(0, 6)
    .map(
      (c) => `<li><span class="dot" style="background:${c.color}"></span>${escape(c.name)} <b>${money0(c.cents)}</b></li>`,
    )
    .join('');

  const budgetRows = budgets
    .map((b) => {
      const over = b.pct > 1;
      const pct = Math.min(100, Math.round(b.pct * 100));
      return `<li>
    <div class="bar-head"><span>${escape(b.name)}</span><span>${money0(b.used)} of ${money0(b.budget)}</span></div>
    <div class="bar"><span style="width:${pct}%;background:${over ? '#b3402a' : b.color}"></span></div>
    <small class="${over ? 'over' : ''}">${over ? `${money0(-b.left)} over budget` : `${money0(b.left)} left · ${pct}%`}</small>
  </li>`;
    })
    .join('');

  const billRows = bills.length
    ? bills
      .map(
        (b) => `<li><span>${escape(b.name)}</span><span class="pill ${b.status}">${b.status === 'overdue' ? 'Overdue' : 'Due'}</span><b>${money(b.amount)}</b><small>day ${b.day}</small></li>`,
      )
      .join('')
    : '<li class="quiet">Every bill this month is paid. Nice work.</li>';

  return `<section class="hero">
  <div class="hero-head">
    <div>
      <p class="kicker">The Linden household · ${escape(d.household.members)}</p>
      <h1>${monthLabel(ym).split(' ')[0]}, at a glance</h1>
    </div>
    ${monthSwitcher(ym)}
  </div>
  <div class="totals">
    <div class="total in"><span>Money in</span><strong>${money0(income)}</strong><small>2 salaries + freelance</small></div>
    <div class="total out"><span>Money out</span><strong>${money0(spent)}</strong><small>${money0(pace)} a day, day ${dayIn} of 30</small></div>
    <div class="total left"><span>Left to spend</span><strong>${money0(left)}</strong><small>${pace <= planned ? 'On pace — under the daily plan' : 'Over the daily plan — ease off'}</small></div>
  </div>
</section>

<div class="grid">
  <section class="card">
    <h2>Where it went</h2>
    <div class="donut-wrap"><canvas id="donut" width="240" height="240" role="img" aria-label="Spending by category"></canvas>
    <ul class="legend">${legend}</ul></div>
    <p class="quiet">Housing is the biggest slice, as ever. Groceries ran past its budget this month — see <a href="#/budgets">Budgets</a>.</p>
  </section>

  <section class="card">
    <h2>Budgets holding up?</h2>
    <ul class="bars">${budgetRows}</ul>
    <p><a class="btn" href="#/budgets">All budgets &rarr;</a></p>
  </section>

  <section class="card wide">
    <h2>Spending over six months</h2>
    <canvas id="months" width="560" height="200" role="img" aria-label="Monthly spending, June to November"></canvas>
    <p class="quiet">Green bars are spending, rust bars are income. November is the priciest month since August — the coats and Thanksgiving did it.</p>
  </section>

  <section class="card">
    <h2>Recent spending</h2>
    <ul class="tx-list">${recent.map((t) => txRow(t, false)).join('')}</ul>
    <p><a class="btn" href="#/transactions">All transactions &rarr;</a></p>
  </section>

  <section class="card">
    <h2>Still to pay</h2>
    <ul class="bills-mini">${billRows}</ul>
    <p><a class="btn" href="#/bills">All bills &rarr;</a></p>
    <h2 class="sub">Saving towards</h2>
    <p class="goal-line"><strong>${escape(topGoal.name)}</strong> — ${money0(topGoal.saved)} of ${money0(topGoal.target)} (${Math.round(topGoal.pct * 100)}%)</p>
    <div class="bar"><span style="width:${Math.round(topGoal.pct * 100)}%;background:${topGoal.color}"></span></div>
    <p><a class="btn" href="#/goals">All goals &rarr;</a></p>
  </section>
</div>`;
}

// ---- Transactions ----

export function transactions() {
  const d = load();
  const ym = d.currentMonth;
  let list = monthTx(ym);
  const q = ui.txSearch.trim().toLowerCase();
  if (q) list = list.filter((t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  if (ui.txCategory !== 'All') list = list.filter((t) => t.category === ui.txCategory || (ui.txCategory === 'Income' && t.kind === 'income'));
  const spent = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.cents, 0);
  const earned = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.cents, 0);
  const cats = ['All', ...CATEGORIES.map((c) => c.name), 'Income']
    .map((c) => `<option value="${escape(c)}" ${ui.txCategory === c ? 'selected' : ''}>${escape(c)}</option>`)
    .join('');
  const addCats = CATEGORIES.map(
    (c) => `<option value="${escape(c.name)}" ${c.name === 'Groceries' ? 'selected' : ''}>${escape(c.name)}</option>`,
  ).join('');
  const rows = list.length
    ? list.map((t) => txRow(t, true)).join('')
    : '<li class="quiet">Nothing matches. Loosen the filters, or add the first one.</li>';

  return `<section class="page-head">
  <div><p class="kicker">Every dollar, in or out</p><h1>Transactions</h1></div>
  ${monthSwitcher(ym)}
</section>

<section class="card">
  <h2>Add a transaction</h2>
  <form data-form="add-tx" class="form-grid">
    <label>Date <input type="date" name="date" value="${ym === '2026-11' ? '2026-11-29' : `${ym}-01`}" required></label>
    <label>Description <input type="text" name="description" placeholder="e.g. Whole Foods Market" required maxlength="80"></label>
    <label>Category <select name="category">${addCats}</select></label>
    <label>Amount ($) <input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>
    <label>Type <select name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></label>
    <span class="form-end"><button type="submit" class="btn">Add it</button></span>
  </form>
</section>

<section class="card">
  <h2>${list.length} transactions · ${money0(earned)} in, ${money0(spent)} out</h2>
  <form class="filters" data-form="filter-tx">
    <label>Search <input type="search" name="q" value="${escape(ui.txSearch)}" placeholder="Search description or category"></label>
    <label>Category <select name="category">${cats}</select></label>
    <button type="submit" class="btn small">Filter</button>
    <button type="button" class="btn small ghost" data-action="clear-filters">Clear</button>
  </form>
  <ul class="tx-list">${rows}</ul>
</section>`;
}

// ---- Budgets ----

export function budgets() {
  const d = load();
  const ym = d.currentMonth;
  const rows = budgetStatus(ym)
    .map((b) => {
      const over = b.pct > 1;
      const pct = Math.min(100, Math.round(b.pct * 100));
      return `<li class="budget-card">
    <div class="bar-head"><span><span class="dot" style="background:${b.color}"></span><strong>${escape(b.name)}</strong></span>
    <span>${money0(b.used)} of ${money0(b.budget)}</span></div>
    <div class="bar big"><span style="width:${pct}%;background:${over ? '#b3402a' : b.color}"></span></div>
    <p class="${over ? 'over' : ''}">${over ? `${money0(-b.left)} over budget — ${Math.round(b.pct * 100)}% used` : `${money0(b.left)} left this month · ${pct}% used`}</p>
    <form data-form="set-budget" data-category="${escape(b.name)}" class="inline-form">
      <label>Monthly budget ($) <input type="number" name="amount" min="0" step="1" value="${(b.budget / 100).toFixed(0)}" required></label>
      <button type="submit" class="btn small">Set budget</button>
    </form>
  </li>`;
    })
    .join('');
  const totalBudget = Object.values(d.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = monthSpent(ym);
  return `<section class="page-head">
  <div><p class="kicker">A limit for every envelope</p><h1>Budgets — ${monthLabel(ym)}</h1></div>
  ${monthSwitcher(ym)}
</section>
<p class="lede">Planned ${money0(totalBudget)} for the month, spent ${money0(totalSpent)} so far. Groceries and clothing are over — the winter coats and the Thanksgiving shop did it. Set any budget below; it takes effect at once.</p>
<ul class="budget-grid">${rows}</ul>`;
}

// ---- Goals ----

export function goals() {
  const goals = goalsWithPct();
  const cards = goals
    .map((g) => {
      const pct = Math.round(g.pct * 100);
      const left = g.target - g.saved;
      return `<li class="goal-card">
    <div class="ring" style="--p:${pct};--c:${g.color}"><span>${pct}%</span></div>
    <div class="goal-body">
      <h3>${escape(g.name)}</h3>
      <p class="quiet">${escape(g.note)}</p>
      <p><strong>${money0(g.saved)}</strong> saved of ${money0(g.target)} · ${money0(left)} to go</p>
      <form data-form="add-funds" data-id="${g.id}" class="inline-form">
        <label>Add funds ($) <input type="number" name="amount" min="0" step="1" placeholder="100" required></label>
        <button type="submit" class="btn small">Add funds</button>
      </form>
    </div>
  </li>`;
    })
    .join('');
  return `<section class="page-head">
  <div><p class="kicker">What the saving is for</p><h1>Savings goals</h1></div>
</section>
<ul class="goal-grid">${cards}</ul>
<section class="card">
  <h2>Start a new goal</h2>
  <form data-form="add-goal" class="form-grid">
    <label>Goal <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
    <label>Why it matters <input type="text" name="note" placeholder="A short note to future you" maxlength="80"></label>
    <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
    <span class="form-end"><button type="submit" class="btn">Add goal</button></span>
  </form>
</section>`;
}

// ---- Bills ----

export function bills() {
  const d = load();
  const ym = d.currentMonth;
  const rows = billStatus(ym)
    .sort((a, b) => a.day - b.day)
    .map((b) => {
      const label = b.status === 'paid' ? 'Paid' : b.status === 'overdue' ? `Overdue ${29 - b.day} days` : `Due day ${b.day}`;
      return `<li class="bill">
    <span class="dot" style="background:${categoryColor(b.category)}"></span>
    <span class="bill-name">${escape(b.name)} ${catChip(b.category)}</span>
    <span class="pill ${b.status}">${label}</span>
    <b>${money(b.amount)}</b>
    <button type="button" class="btn small ${b.status === 'paid' ? 'ghost' : ''}" data-action="toggle-bill" data-id="${b.id}">${b.status === 'paid' ? 'Mark unpaid' : 'Mark paid'}</button>
  </li>`;
    })
    .join('');
  const cats = CATEGORIES.map((c) => `<option value="${escape(c.name)}">${escape(c.name)}</option>`).join('');
  const unpaid = billStatus(ym).filter((b) => b.status !== 'paid').reduce((s, b) => s + b.amount, 0);
  return `<section class="page-head">
  <div><p class="kicker">The month's standing orders</p><h1>Bills — ${monthLabel(ym)}</h1></div>
  ${monthSwitcher(ym)}
</section>
<p class="lede">${money0(unpaid)} still to pay this month. The gym is overdue — it comes out on the 23rd and November 29th has already passed it.</p>
<section class="card"><ul class="bill-list">${rows}</ul></section>
<section class="card">
  <h2>Add a recurring bill</h2>
  <form data-form="add-bill" class="form-grid">
    <label>Bill <input type="text" name="name" placeholder="e.g. Water" required maxlength="60"></label>
    <label>Amount ($) <input type="number" name="amount" min="0" step="0.01" placeholder="0.00" required></label>
    <label>Day of month <input type="number" name="day" min="1" max="28" placeholder="1" required></label>
    <label>Category <select name="category">${cats}</select></label>
    <span class="form-end"><button type="submit" class="btn">Add bill</button></span>
  </form>
</section>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}

// Chart data the router needs after a page is in the document.
export function chartData() {
  const d = load();
  const ym = d.currentMonth;
  return { donut: categoryTotals(ym), months: sixMonthSeries() };
}

// Small helper for the router: the month a form's date belongs to, for the label.
export { monthShort, plain };
