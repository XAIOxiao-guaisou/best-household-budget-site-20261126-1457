// Hash routing: one page per section, each reached by a link, and the browser's
// back button works between them. After a page is in the document its charts
// are drawn, then window.__shotReady is set so a screenshot knows the page is done.

import { budgets, chartData, dashboard, goals, missing, transactions, bills } from './views.js';
import { drawDonut, drawMonthBars } from './charts.js';

const app = document.getElementById('app');
const titles = {
  dashboard: 'Hearth & Ledger — the Linden household budget',
  transactions: 'Transactions | Hearth & Ledger',
  budgets: 'Budgets | Hearth & Ledger',
  goals: 'Savings goals | Hearth & Ledger',
  bills: 'Bills | Hearth & Ledger',
};

const routes = {
  '': dashboard,
  transactions,
  budgets,
  goals,
  bills,
};

export function currentRoute() {
  const match = location.hash.match(/^#\/([a-z]*)/);
  const name = match ? match[1] : '';
  return routes[name] ? name : 'missing';
}

export function render() {
  window.__shotReady = false;
  const name = currentRoute();
  const view = routes[name] || missing;
  document.title = titles[name] || 'Not found | Hearth & Ledger';
  app.innerHTML = view();
  // Charts draw after the page is in the document, so the canvases exist.
  const data = chartData();
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, data.donut);
  const months = document.getElementById('months');
  if (months) drawMonthBars(months, data.months);
  for (const a of document.querySelectorAll('nav a')) {
    const href = a.getAttribute('href');
    const route = href === '#/' ? '' : href.slice(2);
    a.classList.toggle('active', route === name);
    if (route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}
