import { useSyncExternalStore } from 'react';
import { FEATURES } from '../config/features';

const HINTS_SEEN_KEY = 'room-portfolio:hints-seen';

function readHintsSeen(): boolean {
  try {
    return window.localStorage.getItem(HINTS_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function saveHintsSeen() {
  try {
    window.localStorage.setItem(HINTS_SEEN_KEY, '1');
  } catch {
    // Ignore storage access errors.
  }
}

export interface HintsSnapshot {
  enabled: boolean;
  seen: boolean;
}

let state: HintsSnapshot = {
  enabled: FEATURES.hints,
  seen: readHintsSeen(),
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const hintsStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): HintsSnapshot {
    return state;
  },

  markSeen(): void {
    if (state.seen) return;
    saveHintsSeen();
    state = { ...state, seen: true };
    emit();
  },

  toggleEnabled(): void {
    if (!FEATURES.hints) return;
    state = { ...state, enabled: !state.enabled };
    emit();
  },

  setEnabled(enabled: boolean): void {
    if (!FEATURES.hints || state.enabled === enabled) return;
    state = { ...state, enabled };
    emit();
  },
};

export function useHintsStore(): HintsSnapshot {
  return useSyncExternalStore(hintsStore.subscribe, hintsStore.getSnapshot, hintsStore.getSnapshot);
}
