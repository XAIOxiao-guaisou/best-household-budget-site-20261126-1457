// The household's records: seed data, persistence, and every change the site can
// make to them. Amounts are integer cents. The site works entirely offline: the
// records live in localStorage, and the seed below is the Linden household's
// November and October 2026, as they stood on the morning of November 29th.

import { nextMonth, prevMonth } from './format.js';

const STORE_KEY = 'hearth-ledger-v1';

export const CATEGORIES = [
  { name: 'Housing', color: '#b4552d' },
  { name: 'Groceries', color: '#6b8f71' },
  { name: 'Dining Out', color: '#d9a441' },
  { name: 'Transport', color: '#5b7a99' },
  { name: 'Utilities', color: '#8a6fb8' },
  { name: 'Entertainment', color: '#c96f4a' },
  { name: 'Health', color: '#4f9d8f' },
  { name: 'Kids & School', color: '#e07856' },
  { name: 'Clothing', color: '#7a6a53' },
  { name: 'Home', color: '#a3a380' },
  { name: 'Gifts', color: '#d66a8a' },
  { name: 'Misc', color: '#9a9a8a' },
];

export const categoryColor = (name) => {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#9a9a8a';
};

let uid = 1000;
const id = () => `t${uid++}`;

// Every transaction is one row: { id, date, description, category, cents, kind }
// kind is 'expense' or 'income'; income rows carry category 'Income'.
function seed() {
  uid = 1000;
  const tx = (date, description, category, dollars, kind = 'expense') => ({
    id: id(),
    date,
    description,
    category,
    cents: Math.round(dollars * 100),
    kind,
  });
  return {
    household: {
      name: 'The Linden Household',
      members: 'Maya & Tom, with Ella (9) and Sam (6)',
      home: 'Maple Street, Portland',
    },
    currentMonth: '2026-11',
    // Months with full transaction records. The switcher only moves between these.
    months: {
      '2026-11': {
        transactions: [
          tx('2026-11-01', 'Maya — salary, Northwind Studio', 'Income', 4850, 'income'),
          tx('2026-11-01', 'Tom — salary, City Library', 'Income', 4200, 'income'),
          tx('2026-11-01', 'Mortgage — Maple Street house', 'Housing', 1850),
          tx('2026-11-02', 'Whole Foods Market', 'Groceries', 186.4),
          tx('2026-11-02', 'Shell — petrol', 'Transport', 42.1),
          tx('2026-11-03', 'Netflix', 'Entertainment', 15.49),
          tx('2026-11-03', 'Piano lessons — Ella', 'Kids & School', 120),
          tx('2026-11-04', "Trader Joe's", 'Groceries', 94.25),
          tx('2026-11-05', 'Electric bill — Portland General', 'Utilities', 132.8),
          tx('2026-11-05', 'Blue Bottle Coffee', 'Dining Out', 18.5),
          tx('2026-11-06', 'Metro card top-up', 'Transport', 34),
          tx('2026-11-07', 'Farmers market', 'Groceries', 58.3),
          tx('2026-11-08', 'Osteria Bruno — anniversary dinner', 'Dining Out', 142),
          tx('2026-11-09', 'CVS pharmacy', 'Health', 27.6),
          tx('2026-11-10', 'Internet — fibre 500', 'Utilities', 79.99),
          tx('2026-11-10', 'Car insurance — monthly', 'Transport', 148),
          tx('2026-11-11', "Kids' shoes — Ella & Sam", 'Clothing', 68),
          tx('2026-11-12', 'Whole Foods Market', 'Groceries', 172.15),
          tx('2026-11-13', 'Movie night — cinema, 4 tickets', 'Entertainment', 38),
          tx('2026-11-14', 'Freelance illustration — Maya', 'Income', 340, 'income'),
          tx('2026-11-14', 'Gas — Chevron', 'Transport', 38.75),
          tx('2026-11-15', 'Water bill', 'Utilities', 64.2),
          tx('2026-11-16', 'School lunch top-up', 'Kids & School', 45),
          tx('2026-11-17', 'Costco run', 'Groceries', 214.6),
          tx('2026-11-18', 'Dentist copay — Tom', 'Health', 85),
          tx('2026-11-18', 'School fundraiser — bake sale', 'Kids & School', 60),
          tx('2026-11-19', 'Takeout Thai — Pad See Ew x2', 'Dining Out', 46.8),
          tx('2026-11-20', 'Phone plan — 2 lines', 'Utilities', 96),
          tx('2026-11-21', 'Library book sale', 'Misc', 12),
          tx('2026-11-21', 'Holiday lights', 'Home', 42),
          tx('2026-11-22', 'Hardware store — shelf brackets', 'Home', 54.3),
          tx('2026-11-23', 'Gym membership', 'Health', 39),
          tx('2026-11-24', 'Whole Foods Market', 'Groceries', 158.9),
          tx('2026-11-25', 'Winter coats — 2', 'Clothing', 189),
          tx('2026-11-26', 'Thanksgiving groceries', 'Groceries', 96.45),
          tx('2026-11-27', 'Streaming bundle', 'Entertainment', 21.99),
          tx('2026-11-28', 'Uber — airport run', 'Transport', 22.4),
          tx('2026-11-29', 'Gift for Grandma', 'Gifts', 45),
        ],
      },
      '2026-10': {
        transactions: [
          tx('2026-10-01', 'Maya — salary, Northwind Studio', 'Income', 4850, 'income'),
          tx('2026-10-01', 'Tom — salary, City Library', 'Income', 4200, 'income'),
          tx('2026-10-01', 'Mortgage — Maple Street house', 'Housing', 1850),
          tx('2026-10-03', 'Whole Foods Market', 'Groceries', 178.2),
          tx('2026-10-05', 'Electric bill — Portland General', 'Utilities', 118.4),
          tx('2026-10-07', 'Farmers market', 'Groceries', 61.5),
          tx('2026-10-09', 'Piano lessons — Ella', 'Kids & School', 120),
          tx('2026-10-10', 'Internet — fibre 500', 'Utilities', 79.99),
          tx('2026-10-12', 'Costco run', 'Groceries', 198.75),
          tx('2026-10-14', 'Takeout sushi', 'Dining Out', 58.4),
          tx('2026-10-16', 'Gas — Chevron', 'Transport', 41.2),
          tx('2026-10-18', 'Kids’ dentist checkup', 'Health', 60),
          tx('2026-10-20', 'Phone plan — 2 lines', 'Utilities', 96),
          tx('2026-10-22', 'Pumpkin patch — family outing', 'Entertainment', 46),
          tx('2026-10-24', 'Whole Foods Market', 'Groceries', 164.9),
          tx('2026-10-27', 'Winter boots — Sam', 'Clothing', 74),
          tx('2026-10-29', 'Uber — downtown', 'Transport', 18.6),
        ],
      },
    },
    // Monthly totals for the six-month overview chart. October and November are
    // computed from the records above at run time; the earlier months are the
    // household's kept totals from its paper ledger, entered when the site was set up.
    monthlyTotals: [
      { month: '2026-06', income: 905000, spent: 441230 },
      { month: '2026-07', income: 905000, spent: 472015 },
      { month: '2026-08', income: 928000, spent: 510540 },
      { month: '2026-09', income: 905000, spent: 438890 },
    ],
    budgets: {
      Housing: 185000,
      Groceries: 95000,
      'Dining Out': 22000,
      Transport: 22000,
      Utilities: 42000,
      Entertainment: 9000,
      Health: 18000,
      'Kids & School': 24000,
      Clothing: 20000,
      Home: 12000,
      Gifts: 8000,
      Misc: 6000,
    },
    goals: [
      { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials', target: 1200000, saved: 840000, color: '#6b8f71' },
      { id: 'g2', name: 'Summer holiday in Maine', note: 'Cottage by the water, two weeks', target: 320000, saved: 185000, color: '#5b7a99' },
      { id: 'g3', name: 'E-bike for Tom', note: 'For the ride to the library', target: 140000, saved: 62000, color: '#d9a441' },
      { id: 'g4', name: 'New kitchen cabinets', note: 'The 1987 oak has earned its rest', target: 650000, saved: 120000, color: '#c96f4a' },
    ],
    bills: [
      { id: 'b1', name: 'Mortgage', amount: 185000, day: 1, category: 'Housing', paid: ['2026-10', '2026-11'] },
      { id: 'b2', name: 'Electricity', amount: 13280, day: 5, category: 'Utilities', paid: ['2026-10', '2026-11'] },
      { id: 'b3', name: 'Internet — fibre 500', amount: 7999, day: 10, category: 'Utilities', paid: ['2026-10', '2026-11'] },
      { id: 'b4', name: 'Car insurance', amount: 14800, day: 10, category: 'Transport', paid: ['2026-10', '2026-11'] },
      { id: 'b5', name: 'Water', amount: 6420, day: 15, category: 'Utilities', paid: ['2026-10', '2026-11'] },
      { id: 'b6', name: 'Phone plan — 2 lines', amount: 9600, day: 20, category: 'Utilities', paid: ['2026-10', '2026-11'] },
      { id: 'b7', name: 'Gym membership', amount: 3900, day: 23, category: 'Health', paid: ['2026-10'] },
      { id: 'b8', name: 'Netflix', amount: 1549, day: 3, category: 'Entertainment', paid: ['2026-10', '2026-11'] },
      { id: 'b9', name: 'Piano lessons — Ella', amount: 12000, day: 3, category: 'Kids & School', paid: ['2026-10', '2026-11'] },
      { id: 'b10', name: 'Streaming bundle', amount: 2199, day: 27, category: 'Entertainment', paid: ['2026-10', '2026-11'] },
    ],
  };
}

let data = null;

/** Load the records: localStorage when the household has used the site, else seed. */
export function load() {
  if (data) return data;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      data = JSON.parse(raw);
      uid = 1000 + data.months['2026-11'].transactions.length + data.months['2026-10'].transactions.length + 50;
      return data;
    }
  } catch {
    // A damaged store falls back to the seed; nothing is lost that matters.
  }
  data = seed();
  return data;
}

/** Replace the records with a fresh seed (screenshot mode, and Reset demo data). */
export function reseed() {
  data = seed();
  save();
  return data;
}

/** Write the records back to localStorage. */
export function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch {
    // Private mode or a full store: the site still works for the session.
  }
}

/** Wipe the saved records and start again from the seed. */
export function resetAll() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    // ignore
  }
  return reseed();
}

// ---- derived figures: everything the pages show is computed here, never stored ----

export function monthTx(ym) {
  const m = data.months[ym];
  return m ? [...m.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)) : [];
}

export function monthIncome(ym) {
  return monthTx(ym).filter((t) => t.kind === 'income').reduce((s, t) => s + t.cents, 0);
}

export function monthSpent(ym) {
  return monthTx(ym).filter((t) => t.kind === 'expense').reduce((s, t) => s + t.cents, 0);
}

/** Spending by category for a month, biggest first. */
export function categoryTotals(ym) {
  const totals = new Map();
  for (const t of monthTx(ym)) {
    if (t.kind !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.cents);
  }
  return [...totals.entries()]
    .map(([name, cents]) => ({ name, cents, color: categoryColor(name) }))
    .sort((a, b) => b.cents - a.cents);
}

export function budgetStatus(ym) {
  const spent = new Map(categoryTotals(ym).map((c) => [c.name, c.cents]));
  return CATEGORIES.map((c) => {
    const budget = data.budgets[c.name] ?? 0;
    const used = spent.get(c.name) ?? 0;
    return { ...c, budget, used, left: budget - used, pct: budget > 0 ? used / budget : 0 };
  }).sort((a, b) => b.used - a.used);
}

/** Bills for a month with their status: paid, due (day not yet passed), overdue. */
export function billStatus(ym, todayDay = 29) {
  return data.bills.map((b) => {
    const paid = b.paid.includes(ym);
    const status = paid ? 'paid' : b.day <= todayDay ? 'overdue' : 'due';
    return { ...b, status };
  });
}

export function goalsWithPct() {
  return data.goals.map((g) => ({ ...g, pct: g.target > 0 ? g.saved / g.target : 0 }));
}

export function monthsWithData() {
  return Object.keys(data.months).sort();
}

/** The six-month spending series for the overview chart: ledger totals for the
 *  months without records, computed sums for the months with records. */
export function sixMonthSeries() {
  const series = data.monthlyTotals.map((m) => ({ ...m }));
  for (const ym of monthsWithData()) {
    const row = { month: ym, income: monthIncome(ym), spent: monthSpent(ym) };
    const i = series.findIndex((s) => s.month === ym);
    if (i === -1) series.push(row);
    else series[i] = row;
  }
  return series.sort((a, b) => (a.month < b.month ? -1 : 1)).slice(-6);
}

export function canGoPrev(ym) {
  return monthsWithData().includes(prevMonth(ym));
}

export function canGoNext(ym) {
  return monthsWithData().includes(nextMonth(ym));
}

// ---- changes: every button and form on the site goes through one of these ----

export function addTransaction({ date, description, category, dollars, kind }) {
  const ym = date.slice(0, 7);
  if (!data.months[ym]) data.months[ym] = { transactions: [] };
  const t = {
    id: `t${Date.now()}`,
    date,
    description,
    category: kind === 'income' ? 'Income' : category,
    cents: Math.round(dollars * 100),
    kind,
  };
  data.months[ym].transactions.push(t);
  save();
  return t;
}

export function updateTransaction(id, { date, description, category, dollars, kind }) {
  for (const ym of Object.keys(data.months)) {
    const list = data.months[ym].transactions;
    const i = list.findIndex((t) => t.id === id);
    if (i === -1) continue;
    const old = list[i];
    const nextYm = date.slice(0, 7);
    const updated = {
      ...old,
      date,
      description,
      category: kind === 'income' ? 'Income' : category,
      cents: Math.round(dollars * 100),
      kind,
    };
    if (nextYm === ym) {
      list[i] = updated;
    } else {
      list.splice(i, 1);
      if (!data.months[nextYm]) data.months[nextYm] = { transactions: [] };
      data.months[nextYm].transactions.push(updated);
    }
    save();
    return updated;
  }
  return null;
}

export function deleteTransaction(id) {
  for (const ym of Object.keys(data.months)) {
    const list = data.months[ym].transactions;
    const i = list.findIndex((t) => t.id === id);
    if (i !== -1) {
      list.splice(i, 1);
      save();
      return true;
    }
  }
  return false;
}

export function findTransaction(id) {
  for (const ym of Object.keys(data.months)) {
    const found = data.months[ym].transactions.find((t) => t.id === id);
    if (found) return found;
  }
  return null;
}

export function setBudget(category, dollars) {
  data.budgets[category] = Math.round(dollars * 100);
  save();
}

export function addFunds(goalId, dollars) {
  const g = data.goals.find((x) => x.id === goalId);
  if (!g) return null;
  g.saved = Math.min(g.target, g.saved + Math.round(dollars * 100));
  save();
  return g;
}

export function addGoal({ name, note, target }) {
  const g = {
    id: `g${Date.now()}`,
    name,
    note: note || '',
    target: Math.round(target * 100),
    saved: 0,
    color: ['#6b8f71', '#5b7a99', '#d9a441', '#c96f4a'][data.goals.length % 4],
  };
  data.goals.push(g);
  save();
  return g;
}

export function toggleBillPaid(billId, ym) {
  const b = data.bills.find((x) => x.id === billId);
  if (!b) return null;
  const i = b.paid.indexOf(ym);
  if (i === -1) b.paid.push(ym);
  else b.paid.splice(i, 1);
  save();
  return b;
}

export function addBill({ name, amount, day, category }) {
  const b = {
    id: `b${Date.now()}`,
    name,
    amount: Math.round(amount * 100),
    day: Number(day),
    category,
    paid: [],
  };
  data.bills.push(b);
  save();
  return b;
}

export function setCurrentMonth(ym) {
  if (data.months[ym]) data.currentMonth = ym;
}
