import { useSyncExternalStore } from 'react';
import { poolEngine } from './engine';

export type PoolMode = 'idle' | 'play';

export interface PoolSnapshot {
  mode: PoolMode;
  tableHovered: boolean;
  pocketed: number[];
  ballsMoving: boolean;
  muted: boolean;
  rerackVersion: number;
}

let state: PoolSnapshot = {
  mode: 'idle',
  tableHovered: false,
  pocketed: [],
  ballsMoving: false,
  muted: false,
  rerackVersion: 0,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function sameNumbers(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export const poolStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): PoolSnapshot {
    return state;
  },

  enterPlay(): void {
    if (state.mode === 'play') return;
    state = { ...state, mode: 'play', tableHovered: false };
    emit();
  },

  exitPlay(): void {
    if (state.mode === 'idle') return;
    state = { ...state, mode: 'idle', tableHovered: false };
    emit();
  },

  setTableHovered(hovered: boolean): void {
    if (state.tableHovered === hovered) return;
    state = { ...state, tableHovered: hovered };
    emit();
  },

  setBallsMoving(moving: boolean): void {
    if (state.ballsMoving === moving) return;
    state = { ...state, ballsMoving: moving };
    emit();
  },

  syncPocketed(pocketed: number[]): void {
    if (sameNumbers(state.pocketed, pocketed)) return;
    state = { ...state, pocketed };
    emit();
  },

  toggleMuted(): void {
    state = { ...state, muted: !state.muted };
    emit();
  },

  rerack(): void {
    poolEngine.rerack();
    state = {
      ...state,
      pocketed: [],
      ballsMoving: false,
      rerackVersion: state.rerackVersion + 1,
    };
    emit();
  },
};

export function usePoolStore(): PoolSnapshot {
  return useSyncExternalStore(poolStore.subscribe, poolStore.getSnapshot, poolStore.getSnapshot);
}
