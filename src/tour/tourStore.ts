import { useSyncExternalStore } from 'react';
import { FEATURES } from '../config/features';
import { HOTSPOT_BY_ID, TOUR_STOP_IDS, type HotspotEntry, type HotspotId } from '../hotspots';
import { hintsStore } from '../hints/hintsStore';
import { introStore } from '../intro/introStore';
import { viewStore } from '../view/viewStore';

export interface TourSnapshot {
  active: boolean;
  stepIndex: number;
  stops: HotspotEntry[];
}

const TOUR_STOPS: HotspotEntry[] = TOUR_STOP_IDS.map((id) => HOTSPOT_BY_ID[id]);

let state: TourSnapshot = {
  active: false,
  stepIndex: 0,
  stops: TOUR_STOPS,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function goToStop(id: HotspotId) {
  switch (id) {
    case 'laptop':
      viewStore.enterLaptopFocus();
      break;
    case 'monitor':
      viewStore.enterMonitorFocus();
      break;
    case 'bookshelf':
      viewStore.enterFocus('bookshelf');
      break;
    case 'medals':
      viewStore.enterFocus('medals');
      break;
    case 'phone':
      viewStore.enterFocus('phone');
      break;
    case 'posters':
      viewStore.enterQuoteFocus(0);
      break;
    case 'chair':
      viewStore.enterSeated(false);
      break;
    case 'pool':
      viewStore.enterPool();
      break;
  }
}

export const tourStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): TourSnapshot {
    return state;
  },

  start(): void {
    if (!FEATURES.tour) return;
    const snap = viewStore.getSnapshot();
    if (snap.transitioning) return;

    state = {
      ...state,
      active: true,
      stepIndex: 0,
    };
    viewStore.setTourActive(true);
    emit();

    const firstStop = state.stops[0];
    if (firstStop) {
      goToStop(firstStop.id);
    }
  },

  next(): void {
    if (!state.active || viewStore.getSnapshot().transitioning) return;
    if (state.stepIndex >= state.stops.length - 1) {
      this.exit();
      return;
    }
    const nextIdx = state.stepIndex + 1;
    state = { ...state, stepIndex: nextIdx };
    emit();
    goToStop(state.stops[nextIdx].id);
  },

  prev(): void {
    if (!state.active || viewStore.getSnapshot().transitioning) return;
    if (state.stepIndex <= 0) return;
    const prevIdx = state.stepIndex - 1;
    state = { ...state, stepIndex: prevIdx };
    emit();
    goToStop(state.stops[prevIdx].id);
  },

  openCurrent(): void {
    if (!state.active) return;
    const current = state.stops[state.stepIndex];
    state = { ...state, active: false };
    viewStore.setTourActive(false);
    hintsStore.markSeen();
    emit();

    if (!current) return;
    if (current.id === 'medals') {
      viewStore.openAchievementsPage();
    } else if (current.id === 'bookshelf') {
      viewStore.enterSkillsBook(0);
    }
  },

  exit(): void {
    if (!state.active) return;
    state = { ...state, active: false };
    emit();
    viewStore.exitToIdle();
  },
};

introStore.registerTourLauncher(() => tourStore.start());
viewStore.registerTourEscHandler(() => tourStore.exit());

export function useTourStore(): TourSnapshot {
  return useSyncExternalStore(tourStore.subscribe, tourStore.getSnapshot, tourStore.getSnapshot);
}
