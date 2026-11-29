// Boot and wiring: the router renders the page, and every control on the site —
// forms, buttons, the month switcher — is handled here by delegation, so a page
// that is re-rendered keeps working.
//
//   #/                dashboard
//   #/transactions    add, edit, delete and filter transactions
//   #/budgets         set a category's monthly budget
//   #/goals           add funds, start a new goal
//   #/bills           mark a bill paid, add a recurring bill
//
// window.__shotReady is false while a page renders and true once it is on screen.

import { render } from './router.js';
import { shotRequested, stageShot } from './shots.js';
import {
  addBill, addFunds, addGoal, addTransaction, canGoNext, canGoPrev, deleteTransaction,
  findTransaction, load, resetAll, setBudget, setCurrentMonth,
  toggleBillPaid, updateTransaction,
} from './state.js';
import { nextMonth as nextYm, prevMonth as prevYm } from './format.js';
import { ui } from './views.js';

if (shotRequested()) stageShot();
else load();

function formValues(form) {
  const out = {};
  for (const el of new FormData(form).entries()) out[el[0]] = el[1];
  return out;
}

function rerender() {
  render();
}

document.addEventListener('submit', (event) => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const v = formValues(form);
  const d = load();
  if (kind === 'add-tx') {
    addTransaction({
      date: v.date,
      description: v.description.trim(),
      category: v.category,
      dollars: Number(v.amount),
      kind: v.kind,
    });
    setCurrentMonth(v.date.slice(0, 7));
  } else if (kind === 'edit-tx') {
    updateTransaction(form.dataset.id, {
      date: v.date,
      description: v.description.trim(),
      category: v.category,
      dollars: Number(v.amount),
      kind: v.kind,
    });
    ui.editingId = null;
  } else if (kind === 'filter-tx') {
    ui.txSearch = v.q || '';
    ui.txCategory = v.category || 'All';
  } else if (kind === 'set-budget') {
    setBudget(form.dataset.category, Number(v.amount));
  } else if (kind === 'add-funds') {
    addFunds(form.dataset.id, Number(v.amount));
  } else if (kind === 'add-goal') {
    addGoal({ name: v.name.trim(), note: v.note.trim(), target: Number(v.target) });
  } else if (kind === 'add-bill') {
    addBill({ name: v.name.trim(), amount: Number(v.amount), day: Number(v.day), category: v.category });
  }
  rerender();
});

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const d = load();
  if (action === 'month-prev' && canGoPrev(d.currentMonth)) {
    setCurrentMonth(prevYm(d.currentMonth));
    rerender();
  } else if (action === 'month-next' && canGoNext(d.currentMonth)) {
    setCurrentMonth(nextYm(d.currentMonth));
    rerender();
  } else if (action === 'edit-tx') {
    ui.editingId = btn.dataset.id;
    rerender();
  } else if (action === 'cancel-edit') {
    ui.editingId = null;
    rerender();
  } else if (action === 'delete-tx') {
    const t = findTransaction(btn.dataset.id);
    if (t && window.confirm(`Delete "${t.description}" (${t.date})?`)) {
      deleteTransaction(btn.dataset.id);
      rerender();
    }
  } else if (action === 'clear-filters') {
    ui.txSearch = '';
    ui.txCategory = 'All';
    rerender();
  } else if (action === 'toggle-bill') {
    toggleBillPaid(btn.dataset.id, d.currentMonth);
    rerender();
  } else if (action === 'reset-data') {
    if (window.confirm('Reset the household books back to the November seed data?')) {
      resetAll();
      ui.editingId = null;
      ui.txSearch = '';
      ui.txCategory = 'All';
      rerender();
    }
  }
});

window.addEventListener('hashchange', render);
render();
