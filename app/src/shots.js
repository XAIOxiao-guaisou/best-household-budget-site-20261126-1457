// Screenshot scenes behind ?shot=dashboard|transactions|budgets|goals|bills.
// A shot always starts from a fresh seed (never from whatever is in localStorage),
// so the same shot always shows the same frame. The route is set by the shot name,
// and the router's render sets window.__shotReady once the page is drawn.

import { load, reseed, setCurrentMonth } from './state.js';

const SHOT_ROUTES = {
  dashboard: '',
  transactions: 'transactions',
  budgets: 'budgets',
  goals: 'goals',
  bills: 'bills',
};

/** True when the page was opened for a screenshot (?shot=...). */
export function shotRequested() {
  return new URLSearchParams(location.search).has('shot');
}

/** Prepare the deterministic state for the requested shot and return its route. */
export function stageShot() {
  const params = new URLSearchParams(location.search);
  const name = params.get('shot') || 'dashboard';
  reseed();
  load();
  setCurrentMonth('2026-11');
  const route = SHOT_ROUTES[name] ?? '';
  if (route) location.hash = `#/${route}`;
  else location.hash = '#/';
  return route;
}
