import type { AppState } from '../types/shiftspill';
import { SEED_STATE } from '../data/seedData';

const STORAGE_KEY = 'shiftspill_state_v1';

export function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return SEED_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SEED_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      !parsed.session ||
      !Array.isArray(parsed.employers) ||
      !Array.isArray(parsed.posts) ||
      !Array.isArray(parsed.disputes)
    ) {
      return SEED_STATE;
    }
    return {
      session: parsed.session,
      employers: parsed.employers,
      posts: parsed.posts,
      disputes: parsed.disputes,
    };
  } catch {
    return SEED_STATE;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetAppState(): AppState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return SEED_STATE;
}
