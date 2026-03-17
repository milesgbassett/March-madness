import type { UserBracket, ActualResults } from '../types';

const BRACKETS_KEY = 'mm_brackets';
const RESULTS_KEY = 'mm_results';

export function loadBrackets(): UserBracket[] {
  try {
    const raw = localStorage.getItem(BRACKETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBrackets(brackets: UserBracket[]): void {
  localStorage.setItem(BRACKETS_KEY, JSON.stringify(brackets));
}

export function loadResults(): ActualResults {
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    return raw ? JSON.parse(raw) : { picks: {} };
  } catch {
    return { picks: {} };
  }
}

export function saveResults(results: ActualResults): void {
  localStorage.setItem(RESULTS_KEY, JSON.stringify(results));
}
