import { useSyncExternalStore } from 'react';
import { FEATURES } from '../config/features';
import { getAllQuotePosters } from '../data/quotes';
import { hintsStore } from '../hints/hintsStore';
import { poolEngine } from '../pool/engine';

export type ViewMode =
  | 'idle'
  | 'pool'
  | 'seated'
  | 'focus:bookshelf'
  | 'focus:skillsBook'
  | 'focus:phone'
  | 'focus:laptop'
  | 'focus:monitor'
  | 'focus:medals'
  | 'focus:quotes';

export interface ViewSnapshot {
  mode: ViewMode;
  previousMode: ViewMode;
  fadeOpacity: number;
  transitioning: boolean;
  hoverLabel: string | null;
  laptopOpen: boolean;
  seatAutoOpenLaptop: boolean;
  pendingFocusAfterSeat: 'laptop' | 'monitor' | null;
  activeSkillGroupIndex: number;
  activeQuoteIndex: number;
  achievementsOpen: boolean;
  tourActive: boolean;
  pendingProjectId: string | null;
  pendingCertificateId: string | null;
  // Pool fields migrated cleanly into viewStore
  tableHovered: boolean;
  pocketed: number[];
  ballsMoving: boolean;
  muted: boolean;
  rerackVersion: number;
}

let state: ViewSnapshot = {
  mode: 'idle',
  previousMode: 'idle',
  fadeOpacity: 0,
  transitioning: false,
  hoverLabel: null,
  laptopOpen: false,
  seatAutoOpenLaptop: false,
  pendingFocusAfterSeat: null,
  activeSkillGroupIndex: 0,
  activeQuoteIndex: 0,
  achievementsOpen: false,
  tourActive: false,
  pendingProjectId: null,
  pendingCertificateId: null,
  tableHovered: false,
  pocketed: [],
  ballsMoving: false,
  muted: false,
  rerackVersion: 0,
};

const listeners = new Set<() => void>();
let tourEscHandler: (() => void) | null = null;

function isPerspStateMode(mode: ViewMode): boolean {
  return (
    mode === 'seated' ||
    mode === 'focus:laptop' ||
    mode === 'focus:monitor' ||
    mode === 'focus:phone' ||
    mode === 'focus:skillsBook' ||
    mode === 'focus:medals' ||
    mode === 'focus:quotes'
  );
}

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
    if (!state.tourActive) hintsStore.markSeen();
    state = {
      ...state,
      previousMode: state.mode,
      mode: 'pool',
      hoverLabel: null,
      tableHovered: false,
    };
    emit();
  },

  enterSeated(autoOpenLaptop = false): void {
    if (!FEATURES.seat || state.mode === 'seated' || state.transitioning) return;
    if (!state.tourActive) hintsStore.markSeen();
    state = {
      ...state,
      previousMode: state.mode,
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
    if (!state.tourActive) hintsStore.markSeen();
    if (isPerspStateMode(state.mode)) {
      state = {
        ...state,
        previousMode: 'seated',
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
      previousMode: 'idle',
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
    if (!state.tourActive) hintsStore.markSeen();
    if (isPerspStateMode(state.mode)) {
      state = {
        ...state,
        previousMode: 'seated',
        mode: 'focus:monitor',
        pendingFocusAfterSeat: null,
        hoverLabel: null,
        tableHovered: false,
      };
      emit();
      return;
    }
    state = {
      ...state,
      previousMode: 'idle',
      mode: 'seated',
      hoverLabel: null,
      tableHovered: false,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: 'monitor',
    };
    emit();
  },

  enterFocus(target: 'bookshelf' | 'phone' | 'medals'): void {
    const nextMode: ViewMode =
      target === 'bookshelf'
        ? 'focus:bookshelf'
        : target === 'medals'
        ? 'focus:medals'
        : 'focus:phone';
    if (state.mode === nextMode || state.transitioning) return;
    if (!state.tourActive) hintsStore.markSeen();
    state = {
      ...state,
      previousMode: state.mode === 'seated' ? 'seated' : 'idle',
      mode: nextMode,
      hoverLabel: null,
      tableHovered: false,
      pendingFocusAfterSeat: null,
      achievementsOpen: false,
    };
    emit();
  },

  enterSkillsBook(groupIndex = 0): void {
    if (!FEATURES.skillsBook || state.transitioning) return;
    if (!state.tourActive) hintsStore.markSeen();
    const prev =
      state.mode === 'focus:bookshelf'
        ? 'focus:bookshelf'
        : state.mode === 'seated'
        ? 'seated'
        : 'idle';
    state = {
      ...state,
      previousMode: state.mode === 'focus:skillsBook' ? state.previousMode : prev,
      mode: 'focus:skillsBook',
      activeSkillGroupIndex: Math.max(0, groupIndex),
      hoverLabel: null,
      tableHovered: false,
    };
    emit();
  },

  setSkillGroupIndex(groupIndex: number): void {
    state = {
      ...state,
      activeSkillGroupIndex: Math.max(0, groupIndex),
    };
    emit();
  },

  enterQuoteFocus(quoteIndex: number): void {
    if (!FEATURES.posters || state.transitioning) return;
    if (!state.tourActive) hintsStore.markSeen();
    const total = Math.max(1, getAllQuotePosters().length);
    const wrapped = ((quoteIndex % total) + total) % total;
    const prev = state.mode === 'seated' ? 'seated' : 'idle';
    state = {
      ...state,
      previousMode: state.mode === 'focus:quotes' ? state.previousMode : prev,
      mode: 'focus:quotes',
      activeQuoteIndex: wrapped,
      hoverLabel: null,
      tableHovered: false,
    };
    emit();
  },

  stepQuote(delta: number): void {
    if (state.mode !== 'focus:quotes' || state.transitioning) return;
    const total = Math.max(1, getAllQuotePosters().length);
    const nextIdx = ((state.activeQuoteIndex + delta) % total + total) % total;
    state = {
      ...state,
      activeQuoteIndex: nextIdx,
    };
    emit();
  },

  openAchievementsPage(): void {
    state = {
      ...state,
      achievementsOpen: true,
      hoverLabel: null,
    };
    emit();
  },

  closeAchievementsPage(): void {
    if (!state.achievementsOpen) return;
    state = {
      ...state,
      achievementsOpen: false,
    };
    emit();
  },

  openProjectFromOverlay(projectId: string): void {
    if (!FEATURES.seat) return;
    state = {
      ...state,
      achievementsOpen: false,
      pendingProjectId: projectId,
      pendingCertificateId: null,
      previousMode: 'seated',
      mode: 'focus:laptop',
      laptopOpen: true,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
      hoverLabel: null,
    };
    emit();
  },

  openCertificateFromOverlay(certId: string): void {
    if (!FEATURES.seat) return;
    state = {
      ...state,
      achievementsOpen: false,
      pendingCertificateId: certId,
      pendingProjectId: null,
      previousMode: 'seated',
      mode: 'focus:laptop',
      laptopOpen: true,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
      hoverLabel: null,
    };
    emit();
  },

  consumePendingOsTarget(): { projectId: string | null; certificateId: string | null } {
    const out = {
      projectId: state.pendingProjectId,
      certificateId: state.pendingCertificateId,
    };
    if (!out.projectId && !out.certificateId) return out;
    state = {
      ...state,
      pendingProjectId: null,
      pendingCertificateId: null,
    };
    emit();
    return out;
  },

  consumePendingFocus(): void {
    const next = state.pendingFocusAfterSeat;
    if (!next) return;
    state = {
      ...state,
      previousMode: 'seated',
      mode: next === 'laptop' ? 'focus:laptop' : 'focus:monitor',
      laptopOpen: next === 'laptop' ? true : state.laptopOpen,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
      hoverLabel: null,
    };
    emit();
  },

  registerTourEscHandler(fn: (() => void) | null): void {
    tourEscHandler = fn;
  },

  setTourActive(tourActive: boolean): void {
    if (state.tourActive === tourActive) return;
    state = { ...state, tourActive };
    emit();
  },

  exitToIdle(): void {
    if (state.mode === 'idle' && !state.achievementsOpen && !state.tourActive) return;
    state = {
      ...state,
      mode: 'idle',
      previousMode: 'idle',
      achievementsOpen: false,
      tourActive: false,
      laptopOpen: false,
      seatAutoOpenLaptop: false,
      pendingFocusAfterSeat: null,
      hoverLabel: null,
      tableHovered: false,
    };
    emit();
  },

  exitMode(): void {
    if (state.tourActive && tourEscHandler) {
      tourEscHandler();
      return;
    }
    if (state.transitioning) return;

    // 1. Esc chain step 1: close overlay page first (e.g., AchievementsPage over medals)
    if (state.achievementsOpen) {
      state = { ...state, achievementsOpen: false };
      emit();
      return;
    }

    if (state.mode === 'idle') return;

    // 2. Esc chain step 2: focus:skillsBook -> focus:bookshelf (or previousMode)
    if (state.mode === 'focus:skillsBook') {
      state = {
        ...state,
        mode: 'focus:bookshelf',
        hoverLabel: null,
        tableHovered: false,
      };
      emit();
      return;
    }

    // 3. focus:laptop / focus:monitor -> seated overview (keep lid open)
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

    // 4. focus:phone / focus:quotes / focus:medals / focus:bookshelf / pool / seated -> previousMode or idle
    const nextMode =
      state.mode === 'seated' || state.mode === 'pool' || state.mode === 'focus:bookshelf'
        ? 'idle'
        : state.previousMode === 'seated'
        ? 'seated'
        : 'idle';

    state = {
      ...state,
      mode: nextMode,
      previousMode: 'idle',
      hoverLabel: null,
      tableHovered: false,
      laptopOpen: nextMode === 'idle' ? false : state.laptopOpen,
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
