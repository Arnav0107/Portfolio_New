import { useSyncExternalStore } from 'react';
import { audioManager, HAS_PLAYABLE_MUSIC } from '../audio/audioManager';
import { FEATURES } from '../config/features';

export type IntroPhase = 'loading' | 'title' | 'playing' | 'done';

export interface IntroMultipliers {
  ambient: number;
  deskLamp: number;
  leds: number;
  screens: number;
  settled: boolean;
}

export const introMultipliers: IntroMultipliers = {
  ambient: 1,
  deskLamp: 1,
  leds: 1,
  screens: 1,
  settled: true,
};

const INTRO_SEEN_KEY = 'introSeen';
const LOADING_SLOW_MS = 10_000;
const LOADING_SAFETY_MS = 12_000;

function readIntroSeen(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function saveIntroSeen() {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Ignore storage access errors.
  }
}

function getIntroQueryOverride(): '1' | '0' | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = new URLSearchParams(window.location.search).get('intro');
    if (val === '1' || val === '0') return val;
  } catch {
    // Ignore URL errors.
  }
  return null;
}

export function isPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectWebGLSupport(): { supported: boolean; reason?: string } {
  if (typeof document === 'undefined') return { supported: true };
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    if (gl2) return { supported: true };
    const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl1) return { supported: true };
    return { supported: false, reason: 'WebGL context returned null' };
  } catch (err) {
    return {
      supported: false,
      reason: err instanceof Error ? err.message : 'WebGL initialization failed',
    };
  }
}

function setDarkIntroMultipliers() {
  introMultipliers.ambient = 0.08;
  introMultipliers.deskLamp = 0;
  introMultipliers.leds = 0;
  introMultipliers.screens = 0;
  introMultipliers.settled = false;
}

export function resetIntroMultipliersToOne() {
  introMultipliers.ambient = 1;
  introMultipliers.deskLamp = 1;
  introMultipliers.leds = 1;
  introMultipliers.screens = 1;
  introMultipliers.settled = true;
}

export interface IntroSnapshot {
  phase: IntroPhase;
  progress: number;
  assetsLoaded: boolean;
  sceneReady: boolean;
  loadingSlow: boolean;
  webglSupported: boolean;
  webglError: string | null;
  soundEnabled: boolean;
  returningFade: boolean;
  durationSec: number;
  useCameraSweep: boolean;
  pendingTourOnEnd: boolean;
  runId: number;
}

const queryOverride = getIntroQueryOverride();
const initialWebgl = detectWebGLSupport();
const introEnabled = FEATURES.intro && queryOverride !== '0';
const seenBefore = queryOverride === '1' ? false : readIntroSeen();

if (introEnabled) {
  setDarkIntroMultipliers();
} else {
  resetIntroMultipliersToOne();
  if (HAS_PLAYABLE_MUSIC) {
    audioManager.armFirstGestureUnlock();
  }
}

let state: IntroSnapshot = {
  phase: !initialWebgl.supported ? 'loading' : introEnabled ? 'loading' : 'done',
  progress: introEnabled ? 0 : 100,
  assetsLoaded: !introEnabled,
  sceneReady: !introEnabled,
  loadingSlow: false,
  webglSupported: initialWebgl.supported,
  webglError: initialWebgl.supported ? null : initialWebgl.reason ?? 'WebGL unavailable',
  soundEnabled: HAS_PLAYABLE_MUSIC && !audioManager.getSnapshot().muted,
  returningFade: seenBefore,
  durationSec: isPrefersReducedMotion() ? 0.3 : seenBefore ? 0.8 : 3.5,
  useCameraSweep: !seenBefore && !isPrefersReducedMotion(),
  pendingTourOnEnd: false,
  runId: 1,
};

const listeners = new Set<() => void>();
let slowTimer: number | null = null;
let safetyTimer: number | null = null;
let tourLaunchHandler: (() => void) | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function clearTimers() {
  if (typeof window === 'undefined') return;
  if (slowTimer !== null) {
    window.clearTimeout(slowTimer);
    slowTimer = null;
  }
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

function armLoadingTimers() {
  if (typeof window === 'undefined' || !introEnabled || !state.webglSupported) return;
  clearTimers();
  slowTimer = window.setTimeout(() => {
    if (state.phase === 'loading') {
      state = { ...state, loadingSlow: true };
      emit();
    }
  }, LOADING_SLOW_MS);

  safetyTimer = window.setTimeout(() => {
    if (state.phase === 'loading') {
      introStore.forceReadyAfterTimeout();
    }
  }, LOADING_SAFETY_MS);
}

if (state.phase === 'loading' && state.webglSupported) {
  armLoadingTimers();
}

function advanceFromLoading() {
  if (state.phase !== 'loading' || !state.webglSupported) return;
  if (!state.assetsLoaded || !state.sceneReady) return;
  clearTimers();

  const reduced = isPrefersReducedMotion();
  if (state.returningFade) {
    // Returning visitor: skip title card and run 0.8s (or 0.3s reduced motion) fade-in;
    // unlock audio cleanly on the user's first pointerdown/keydown gesture.
    if (HAS_PLAYABLE_MUSIC && state.soundEnabled) {
      audioManager.armFirstGestureUnlock();
    }
    state = {
      ...state,
      phase: 'playing',
      durationSec: reduced ? 0.3 : 0.8,
      useCameraSweep: false,
      runId: state.runId + 1,
    };
    emit();
    return;
  }

  state = { ...state, phase: 'title' };
  emit();
}

export const introStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): IntroSnapshot {
    return state;
  },

  registerTourLauncher(fn: () => void): void {
    tourLaunchHandler = fn;
  },

  setAssetProgress(progress: number, active: boolean, total: number): void {
    if (state.phase !== 'loading') return;
    const loaded = !active && (total === 0 || progress >= 99.9);
    const nextProgress = Math.max(state.progress, Math.round(loaded ? 100 : progress));
    if (nextProgress === state.progress && loaded === state.assetsLoaded) return;
    state = {
      ...state,
      progress: nextProgress,
      assetsLoaded: loaded,
    };
    emit();
    if (loaded && state.sceneReady) {
      advanceFromLoading();
    }
  },

  markSceneReady(): void {
    if (state.sceneReady) return;
    state = { ...state, sceneReady: true };
    emit();
    if (state.phase === 'loading' && state.assetsLoaded) {
      advanceFromLoading();
    }
  },

  forceReadyAfterTimeout(): void {
    if (state.phase !== 'loading') return;
    state = {
      ...state,
      progress: 100,
      assetsLoaded: true,
      sceneReady: true,
    };
    emit();
    advanceFromLoading();
  },

  setWebglError(message: string): void {
    clearTimers();
    resetIntroMultipliersToOne();
    state = {
      ...state,
      webglSupported: false,
      webglError: message,
      phase: 'done',
    };
    emit();
  },

  toggleSoundEnabled(): void {
    const nextSound = !state.soundEnabled;
    state = { ...state, soundEnabled: nextSound };
    emit();
    if (HAS_PLAYABLE_MUSIC) {
      if (nextSound) {
        audioManager.setMuted(false);
      } else {
        audioManager.pause();
        audioManager.setMuted(true);
      }
    }
  },

  enterFromTitle(options?: { startTour?: boolean }): void {
    if (state.phase !== 'title') return;
    const startTour = Boolean(options?.startTour);
    saveIntroSeen();

    if (HAS_PLAYABLE_MUSIC) {
      if (state.soundEnabled) {
        // Trigger AudioContext.resume() and audio.play() directly inside this click/Enter gesture
        void audioManager.startFromUserGesture(0, 0.4);
      } else {
        audioManager.pause();
        audioManager.setMuted(true);
      }
    }

    const reduced = isPrefersReducedMotion();
    setDarkIntroMultipliers();
    state = {
      ...state,
      phase: 'playing',
      returningFade: startTour,
      durationSec: reduced ? 0.3 : startTour ? 0.8 : 3.5,
      useCameraSweep: !reduced && !startTour,
      pendingTourOnEnd: startTour,
      runId: state.runId + 1,
    };
    emit();
  },

  completePlayback(): void {
    if (state.phase !== 'playing') return;
    resetIntroMultipliersToOne();
    saveIntroSeen();
    const shouldLaunchTour = state.pendingTourOnEnd;
    state = {
      ...state,
      phase: 'done',
      pendingTourOnEnd: false,
    };
    emit();
    if (shouldLaunchTour && tourLaunchHandler) {
      tourLaunchHandler();
    }
  },

  skip(): void {
    if (state.phase !== 'playing' && state.phase !== 'title') return;
    clearTimers();
    resetIntroMultipliersToOne();
    saveIntroSeen();
    const shouldLaunchTour = state.pendingTourOnEnd;
    state = {
      ...state,
      phase: 'done',
      pendingTourOnEnd: false,
    };
    emit();
    if (shouldLaunchTour && tourLaunchHandler) {
      tourLaunchHandler();
    }
  },

  replay(): void {
    if (!FEATURES.intro || !state.webglSupported) return;
    clearTimers();
    setDarkIntroMultipliers();
    state = {
      ...state,
      phase: 'title',
      returningFade: false,
      durationSec: isPrefersReducedMotion() ? 0.3 : 3.5,
      useCameraSweep: !isPrefersReducedMotion(),
      pendingTourOnEnd: false,
      runId: state.runId + 1,
    };
    emit();
  },
};

export function useIntroStore(): IntroSnapshot {
  return useSyncExternalStore(introStore.subscribe, introStore.getSnapshot, introStore.getSnapshot);
}
