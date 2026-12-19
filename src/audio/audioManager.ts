import { useSyncExternalStore } from 'react';
import { MUSIC_TRACKS, type MusicTrack } from '../data/music';

export type RepeatMode = 'off' | 'all' | 'one';

export interface AudioState {
  trackIndex: number;
  playing: boolean;
  muted: boolean;
  trackError: string | null;
  currentTime: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  activePlaylist: string;
}

export const HAS_PLAYABLE_MUSIC = MUSIC_TRACKS.some(
  (t) => typeof t.src === 'string' && t.src.trim().length > 0
);

const DEFAULT_VOLUME = 0.4;
const VOLUME_STORAGE_KEY = 'room-portfolio:music-volume';
const MUTE_STORAGE_KEY = 'room-portfolio:audio-muted';

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(1, Math.max(0, parsed));
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return DEFAULT_VOLUME;
}

function saveStoredVolume(volume: number) {
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
  } catch {
    // Ignore storage access errors.
  }
}

function clearBlockedMuteOnStartup(): boolean {
  try {
    // Clear any stale persisted mute flag so first playback is never silently blocked
    if (window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true') {
      window.localStorage.removeItem(MUTE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors.
  }
  return false;
}

function saveStoredMuted(muted: boolean) {
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage access errors.
  }
}

type Listener = () => void;

class AudioManager {
  private state: AudioState = {
    trackIndex: 0,
    playing: false,
    muted: clearBlockedMuteOnStartup(),
    trackError: null,
    currentTime: 0,
    duration: 0,
    volume: readStoredVolume(),
    shuffle: false,
    repeat: 'all',
    activePlaylist: 'Late Night Desk',
  };

  private listeners = new Set<Listener>();
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private sourceBound = false;
  private smoothedAmp = 0;
  private fadeRafId = 0;
  private startedOnce = false;
  private unlockCleanup: (() => void) | null = null;
  private unlockArmed = false;

  private emit() {
    this.listeners.forEach((l) => l());
  }

  private setState(partial: Partial<AudioState>) {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): AudioState => this.state;

  getCurrentTrack(): MusicTrack {
    return MUSIC_TRACKS[this.state.trackIndex] ?? MUSIC_TRACKS[0];
  }

  getAudioContextState(): AudioContextState | 'uninitialized' {
    return this.audioCtx ? this.audioCtx.state : 'uninitialized';
  }

  private ensureAudioElement() {
    if (!HAS_PLAYABLE_MUSIC) return;
    if (!this.audioEl && typeof Audio !== 'undefined') {
      const el = new Audio(this.getCurrentTrack().src);
      el.preload = 'metadata';
      el.volume = this.state.volume;
      el.muted = this.state.muted;

      el.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(el.duration)) {
          this.setState({ duration: el.duration, trackError: null });
        }
      });
      el.addEventListener('timeupdate', () => {
        this.setState({
          currentTime: el.currentTime,
          duration: Number.isFinite(el.duration) ? el.duration : this.state.duration,
        });
      });
      el.addEventListener('ended', () => {
        this.handleTrackEnded();
      });
      el.addEventListener('play', () => {
        this.setState({ playing: true, trackError: null });
      });
      el.addEventListener('pause', () => {
        this.setState({ playing: false });
      });
      el.addEventListener('error', () => {
        const mediaErr = el.error;
        console.error(
          "Couldn't load track:",
          el.src,
          'error code:',
          mediaErr ? mediaErr.code : 'unknown',
          mediaErr?.message || ''
        );
        this.setState({
          playing: false,
          trackError: "Couldn't load this track",
        });
      });

      this.audioEl = el;
    }
  }

  private ensureAudioGraph() {
    this.ensureAudioElement();
    if (this.audioEl && !this.audioCtx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.78;
          if (!this.sourceBound) {
            const source = ctx.createMediaElementSource(this.audioEl);
            source.connect(analyser);
            analyser.connect(ctx.destination);
            this.sourceBound = true;
          }
          this.audioCtx = ctx;
          this.analyser = analyser;
          this.freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        } catch {
          // Fallback cleanly to direct HTMLAudioElement output if WebAudio node wiring fails.
        }
      }
    }
  }

  private handleTrackEnded() {
    if (this.state.repeat === 'one' && this.audioEl) {
      this.audioEl.currentTime = 0;
      void this.playCurrentElement();
      return;
    }
    if (
      this.state.repeat === 'off' &&
      !this.state.shuffle &&
      this.state.trackIndex >= MUSIC_TRACKS.length - 1
    ) {
      this.setState({ playing: false, currentTime: 0 });
      return;
    }
    this.next(true);
  }

  private cancelFade() {
    if (this.fadeRafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = 0;
    }
  }

  private disarmUnlockListener() {
    this.unlockArmed = false;
    if (this.unlockCleanup) {
      this.unlockCleanup();
      this.unlockCleanup = null;
    }
  }

  private async playCurrentElement(): Promise<void> {
    if (!this.audioEl) return;
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      try {
        await this.audioCtx.resume();
      } catch {
        // Continue to audioEl.play() attempt cleanly.
      }
    }
    try {
      await this.audioEl.play();
      this.startedOnce = true;
      this.setState({ playing: true, trackError: null });
    } catch (err) {
      this.setState({ playing: false });
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        console.warn('[Audio] Playback blocked by autoplay policy until next user gesture.');
        return;
      }
      console.error('[Audio] Playback failed for:', this.audioEl.src, err);
    }
  }

  /**
   * Used when the intro is disabled or skipped for returning visitors:
   * arms a one-time first pointerdown / keydown listener that unlocks AudioContext & starts track 0.
   */
  armFirstGestureUnlock() {
    if (!HAS_PLAYABLE_MUSIC || this.startedOnce || this.unlockArmed || typeof window === 'undefined') {
      return;
    }
    this.unlockArmed = true;
    const onFirstGesture = (e: Event) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest?.('[data-sound-toggle="true"]')) {
        return;
      }
      this.disarmUnlockListener();
      if (!this.state.muted && !this.state.playing) {
        void this.startFromUserGesture(0, DEFAULT_VOLUME);
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, once: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, once: true });
    this.unlockCleanup = () => {
      window.removeEventListener('pointerdown', onFirstGesture, { capture: true });
      window.removeEventListener('keydown', onFirstGesture, { capture: true });
    };
  }

  /**
   * Called directly inside a user gesture ("Click to enter", MiniBar sound toggle, or first gesture unlock):
   * resumes AudioContext, unmutes, sets default volume 0.4, and plays track cleanly awaiting NotAllowedError.
   */
  async startFromUserGesture(
    trackIndex = this.state.trackIndex,
    targetVolume = DEFAULT_VOLUME
  ): Promise<void> {
    if (!HAS_PLAYABLE_MUSIC) return;
    this.disarmUnlockListener();
    this.cancelFade();

    const clampedIdx =
      ((trackIndex % MUSIC_TRACKS.length) + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const nextVol = Math.max(0, Math.min(1, targetVolume));

    saveStoredMuted(false);
    saveStoredVolume(nextVol);
    this.setState({
      trackIndex: clampedIdx,
      muted: false,
      volume: nextVol,
      trackError: null,
    });

    this.ensureAudioGraph();
    if (!this.audioEl) return;

    this.audioEl.muted = false;
    this.audioEl.volume = nextVol;

    const targetSrc = this.getCurrentTrack().src;
    if (!this.audioEl.src.endsWith(targetSrc)) {
      this.audioEl.src = targetSrc;
      this.audioEl.currentTime = 0;
    }

    await this.playCurrentElement();
  }

  setMuted(muted: boolean) {
    this.cancelFade();
    if (muted) {
      this.disarmUnlockListener();
    }
    if (this.audioEl) {
      this.audioEl.muted = muted;
      if (!muted && this.audioEl.volume === 0) {
        this.audioEl.volume = DEFAULT_VOLUME;
        saveStoredVolume(DEFAULT_VOLUME);
        this.setState({ volume: DEFAULT_VOLUME });
      }
    }
    saveStoredMuted(muted);
    this.setState({ muted });
  }

  toggleMute() {
    this.disarmUnlockListener();
    const currentlyAudible = !this.state.muted && this.state.playing;
    if (!currentlyAudible) {
      const vol = this.state.volume > 0 ? this.state.volume : DEFAULT_VOLUME;
      void this.startFromUserGesture(this.state.trackIndex, vol);
      return;
    }
    this.setMuted(true);
  }

  play() {
    if (!HAS_PLAYABLE_MUSIC) return;
    this.disarmUnlockListener();
    this.ensureAudioGraph();
    if (!this.audioEl) return;
    const targetSrc = this.getCurrentTrack().src;
    if (!this.audioEl.src.endsWith(targetSrc)) {
      this.audioEl.src = targetSrc;
    }
    if (this.audioEl.muted) {
      this.audioEl.muted = false;
      saveStoredMuted(false);
      this.setState({ muted: false });
    }
    if (this.audioEl.volume === 0) {
      this.audioEl.volume = DEFAULT_VOLUME;
      saveStoredVolume(DEFAULT_VOLUME);
      this.setState({ volume: DEFAULT_VOLUME });
    }
    this.setState({ trackError: null });
    void this.playCurrentElement();
  }

  pause() {
    this.disarmUnlockListener();
    this.cancelFade();
    this.audioEl?.pause();
    this.setState({ playing: false });
  }

  togglePlay() {
    if (this.state.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  selectTrack(index: number, autoplay = true) {
    const clamped = ((index % MUSIC_TRACKS.length) + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    const track = MUSIC_TRACKS[clamped];
    this.setState({
      trackIndex: clamped,
      currentTime: 0,
      duration: 0,
      trackError: null,
    });
    if (autoplay) {
      this.ensureAudioGraph();
      if (this.audioEl) {
        this.audioEl.src = track.src;
        this.audioEl.currentTime = 0;
        if (this.audioEl.muted) {
          this.audioEl.muted = false;
          saveStoredMuted(false);
          this.setState({ muted: false });
        }
        if (this.audioEl.volume === 0) {
          this.audioEl.volume = DEFAULT_VOLUME;
          saveStoredVolume(DEFAULT_VOLUME);
          this.setState({ volume: DEFAULT_VOLUME });
        }
        void this.playCurrentElement();
      }
    } else if (this.audioEl) {
      this.audioEl.src = track.src;
      this.audioEl.currentTime = 0;
    }
  }

  next(autoplay = this.state.playing) {
    if (MUSIC_TRACKS.length <= 1) {
      this.selectTrack(0, autoplay);
      return;
    }
    if (this.state.shuffle) {
      let nextIdx = Math.floor(Math.random() * MUSIC_TRACKS.length);
      if (nextIdx === this.state.trackIndex) {
        nextIdx = (nextIdx + 1) % MUSIC_TRACKS.length;
      }
      this.selectTrack(nextIdx, autoplay);
      return;
    }
    this.selectTrack(this.state.trackIndex + 1, autoplay);
  }

  prev() {
    if (this.audioEl && this.audioEl.currentTime > 3) {
      this.audioEl.currentTime = 0;
      this.setState({ currentTime: 0 });
      return;
    }
    this.selectTrack(this.state.trackIndex - 1, this.state.playing);
  }

  seek(timeSec: number) {
    if (!this.audioEl) return;
    const maxTime = Number.isFinite(this.audioEl.duration)
      ? this.audioEl.duration
      : this.state.duration;
    const clamped = Math.max(0, Math.min(maxTime || 0, timeSec));
    this.audioEl.currentTime = clamped;
    this.setState({ currentTime: clamped });
  }

  setVolume(vol: number) {
    this.cancelFade();
    const clamped = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
    saveStoredVolume(clamped);
    this.setState({ volume: clamped });
  }

  toggleShuffle() {
    this.setState({ shuffle: !this.state.shuffle });
  }

  cycleRepeat() {
    const order: RepeatMode[] = ['all', 'one', 'off'];
    const next = order[(order.indexOf(this.state.repeat) + 1) % order.length];
    this.setState({ repeat: next });
  }

  setActivePlaylist(name: string) {
    this.setState({ activePlaylist: name });
  }

  /** Normalized 0..1 audio energy for speaker woofer animation; 0 while paused or muted. */
  getAmplitude(): number {
    if (!this.state.playing || this.state.muted) {
      this.smoothedAmp *= 0.8;
      return this.smoothedAmp < 0.002 ? 0 : this.smoothedAmp;
    }
    if (this.analyser && this.freqBins) {
      this.analyser.getByteFrequencyData(this.freqBins);
      const count = Math.min(10, this.freqBins.length);
      let sum = 0;
      for (let i = 0; i < count; i++) {
        sum += this.freqBins[i];
      }
      const raw = sum / (count * 255);
      this.smoothedAmp = this.smoothedAmp * 0.65 + raw * 0.35;
      return Math.min(1, this.smoothedAmp * 1.35);
    }
    return 0.25;
  }

  getEqualizerBars(count = 6): number[] {
    if (!this.state.playing || this.state.muted) {
      return Array.from({ length: count }, () => 0.14);
    }
    if (this.analyser && this.freqBins) {
      this.analyser.getByteFrequencyData(this.freqBins);
      const out: number[] = [];
      for (let i = 0; i < count; i++) {
        const idx = Math.min(this.freqBins.length - 1, i * 2 + 1);
        out.push(Math.max(0.18, this.freqBins[idx] / 255));
      }
      return out;
    }
    return Array.from({ length: count }, (_, i) => 0.35 + (i % 3) * 0.18);
  }
}

export const audioManager = new AudioManager();

export function useAudioStore(): AudioState {
  return useSyncExternalStore(audioManager.subscribe, audioManager.getSnapshot);
}
