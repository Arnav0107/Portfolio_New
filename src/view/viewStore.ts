import { useSyncExternalStore } from 'react';
import { FEATURES } from '../config/features';
import { poolEngine } from '../pool/engine';

export type ViewMode =
  | 'idle'
  | 'pool'
  | 'seated'
  | 'focus:bookshelf'
  | 'focus:phone'
  | 'focus:laptop'
  | 'focus:monitor';

export interface ViewSnapshot {
  mode: ViewMode;
  fadeOpacity: number;
  transitioning: boolean;
  hoverLabel: string | null;
  laptopOpen: boolean;
  seatAutoOpenLaptop: boolean;
  pendingFocusAfterSeat: 'laptop' | 'monitor' | null;
  // Pool fields migrated cleanly into viewStore
  tableHovered: boolean;
  pocketed: number[];
  ballsMoving: boolean;
  muted: boolean;
  rerackVersion: number;
}

let state: ViewSnapshot = {
  mode: 'idle',
  fadeOpacity: 0,
  transitioning: false,
  hoverLabel: null,
  laptopOpen: false,
  seatAutoOpenLaptop: false,
  pendingFocusAfterSeat: null,
  tableHovered: false,
  pocketed: [],
  ballsMoving: false,
  muted: false,
  rerackVersion: 0,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function sameNumbers(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export const viewStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): ViewSnapshot {
    return state;
  },

  enterPool(): void {
    if (state.mode === 'pool' || state.transitioning) return;
    state = {
      ...state,
      mode: 'pool',
      hoverLabel: null,
      tableHovered: false,
    };
    emit();
  },

  enterSeated(autoOpenLaptop = false): void {
    if (!FEATURES.seat || state.mode === 'seated' || state.transitioning) return;
    state = {
      ...state,
      mode: 'seated',
      hoverLabel: null,
      tableHovered: false,
      seatAutoOpenLaptop: autoOpenLaptop,
      pendingFocusAfterSeat: null,
    };
    emit();
  },

  enterLaptopFocus(): void {
    if (!FEATURES.seat || state.transitioning) return;
    if (state.mode === 'focus:laptop') return;
    if (state.mode === 'seated' || state.mode === 'focus:monitor') {
      state = {
        ...state,
        mode: 'focus:laptop',
        laptopOpen: true,
        seatAutoOpenLaptop: false,
        pendingFocusAfterSeat: null,
        hoverLabel: null,
        tableHovered: false,
      };
      emit();
      return;
    }
    // From idle: sit down first, then immediately flow into focus:laptop with lid opening.
    state = {
      ...state,
      mode: 'seated',
      hoverLabel: null,
      tableHovered: false,
      seatAutoOpenLaptop: true,
      pendingFocusAfterSeat: 'laptop',
    };
    emit();
  },

  enterMonitorFocus(): void {
    if (!FEATURES.seat || !FEATURES.monitorFocus || state.transitioning) return;
    if (state.mode === 'focus:monitor') return;
    if (state.mode === 'seated' || state.mode === 'focus:laptop') {
      state = {
        ...state,
        mode: 'focus:monitor',
        pendingFocusAfterSeat: null,
        hoverLabel: null,
        tableHovered: false,
      };
      emit();
      return;
    }
    // From idle: sit down first, then flow into focus:monitor.
    state = {
      ...state,
      mode: 'seated',
      hoverLabel: null,
      tableHovered: false,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: 'monitor',
    };
    emit();
  },

  enterFocus(target: 'bookshelf' | 'phone'): void {
    const nextMode: ViewMode = target === 'bookshelf' ? 'focus:bookshelf' : 'focus:phone';
    if (state.mode === nextMode || state.transitioning) return;
    state = {
      ...state,
      mode: nextMode,
      hoverLabel: null,
      tableHovered: false,
      pendingFocusAfterSeat: null,
    };
    emit();
  },

  consumePendingFocus(): void {
    const next = state.pendingFocusAfterSeat;
    if (!next) return;
    state = {
      ...state,
      mode: next === 'laptop' ? 'focus:laptop' : 'focus:monitor',
      laptopOpen: next === 'laptop' ? true : state.laptopOpen,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
      hoverLabel: null,
    };
    emit();
  },

  exitMode(): void {
    if (state.mode === 'idle' || state.transitioning) return;
    // Esc/Back from laptop or monitor focus returns to seated overview (lid stays open).
    if (state.mode === 'focus:laptop' || state.mode === 'focus:monitor') {
      state = {
        ...state,
        mode: 'seated',
        hoverLabel: null,
        tableHovered: false,
        pendingFocusAfterSeat: null,
      };
      emit();
      return;
    }
    state = {
      ...state,
      mode: 'idle',
      hoverLabel: null,
      tableHovered: false,
      laptopOpen: false,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
    };
    emit();
  },

  setFadeOpacity(fadeOpacity: number): void {
    if (Math.abs(state.fadeOpacity - fadeOpacity) < 0.002) return;
    state = { ...state, fadeOpacity };
    emit();
  },

  setTransitioning(transitioning: boolean): void {
    if (state.transitioning === transitioning) return;
    state = { ...state, transitioning };
    emit();
  },

  setHoverLabel(hoverLabel: string | null): void {
    if (state.hoverLabel === hoverLabel) return;
    state = { ...state, hoverLabel };
    emit();
  },

  setLaptopOpen(laptopOpen: boolean): void {
    if (state.laptopOpen === laptopOpen && !state.seatAutoOpenLaptop) return;
    state = { ...state, laptopOpen, seatAutoOpenLaptop: false };
    emit();
  },

  toggleLaptopOpen(): void {
    state = { ...state, laptopOpen: !state.laptopOpen, seatAutoOpenLaptop: false };
    emit();
  },

  consumeAutoOpenLaptop(): void {
    if (!state.seatAutoOpenLaptop) return;
    state = { ...state, laptopOpen: true, seatAutoOpenLaptop: false };
    emit();
  },

  setTableHovered(hovered: boolean): void {
    if (state.tableHovered === hovered) return;
    state = {
      ...state,
      tableHovered: hovered,
      hoverLabel: hovered ? 'Play pool' : state.hoverLabel === 'Play pool' ? null : state.hoverLabel,
    };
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

export function useViewStore(): ViewSnapshot {
  return useSyncExternalStore(viewStore.subscribe, viewStore.getSnapshot, viewStore.getSnapshot);
}
