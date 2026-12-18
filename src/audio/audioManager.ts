import { useSyncExternalStore } from 'react';
import { MUSIC_TRACKS, type MusicTrack } from '../data/music';

export type RepeatMode = 'off' | 'all' | 'one';

export interface AudioState {
  trackIndex: number;
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  activePlaylist: string;
}

const VOLUME_STORAGE_KEY = 'room-portfolio:music-volume';

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return 0.65;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) return Math.min(1, Math.max(0, parsed));
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 0.65;
}

function saveStoredVolume(volume: number) {
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
  } catch {
    // Ignore storage access errors.
  }
}

type Listener = () => void;

class AudioManager {
  private state: AudioState = {
    trackIndex: 0,
    playing: false,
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

  private ensureAudioGraph() {
    if (!this.audioEl && typeof Audio !== 'undefined') {
      const el = new Audio(this.getCurrentTrack().src);
      el.preload = 'metadata';
      el.volume = this.state.volume;

      el.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(el.duration)) {
          this.setState({ duration: el.duration });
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
        this.setState({ playing: true });
      });
      el.addEventListener('pause', () => {
        this.setState({ playing: false });
      });

      this.audioEl = el;
    }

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
          // Audio playback still works cleanly via HTMLAudioElement if WebAudio fails.
        }
      }
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
  }

  private handleTrackEnded() {
    if (this.state.repeat === 'one' && this.audioEl) {
      this.audioEl.currentTime = 0;
      void this.audioEl.play().catch(() => {});
      return;
    }
    if (this.state.repeat === 'off' && !this.state.shuffle && this.state.trackIndex >= MUSIC_TRACKS.length - 1) {
      this.setState({ playing: false, currentTime: 0 });
      return;
    }
    this.next(true);
  }

  play() {
    this.ensureAudioGraph();
    if (!this.audioEl) return;
    const targetSrc = this.getCurrentTrack().src;
    if (!this.audioEl.src.endsWith(targetSrc)) {
      this.audioEl.src = targetSrc;
    }
    void this.audioEl.play().catch(() => {
      this.setState({ playing: false });
    });
  }

  pause() {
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
    this.setState({ trackIndex: clamped, currentTime: 0, duration: 0 });
    if (autoplay) {
      this.ensureAudioGraph();
      if (this.audioEl) {
        this.audioEl.src = track.src;
        this.audioEl.currentTime = 0;
        void this.audioEl.play().catch(() => {
          this.setState({ playing: false });
        });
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
    const maxTime = Number.isFinite(this.audioEl.duration) ? this.audioEl.duration : this.state.duration;
    const clamped = Math.max(0, Math.min(maxTime || 0, timeSec));
    this.audioEl.currentTime = clamped;
    this.setState({ currentTime: clamped });
  }

  setVolume(vol: number) {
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

  /** Normalized 0..1 audio energy for speaker woofer animation; 0 while paused. */
  getAmplitude(): number {
    if (!this.state.playing) {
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
    if (!this.state.playing) {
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
    return Array.from({ length: count }, (_, i) => 0.35 + ((i % 3) * 0.18));
  }
}

export const audioManager = new AudioManager();

export function useAudioStore(): AudioState {
  return useSyncExternalStore(audioManager.subscribe, audioManager.getSnapshot);
}
