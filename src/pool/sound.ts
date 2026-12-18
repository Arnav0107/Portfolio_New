import { poolStore } from './poolStore';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastClackTime = 0;

export function initPoolAudio(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  if (!audioCtx) {
    audioCtx = new AudioCtx();
    // Create short 30ms white noise buffer for transient click
    const len = Math.floor(audioCtx.sampleRate * 0.03);
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
}

export function playBallClack(impactSpeed: number): void {
  if (poolStore.getSnapshot().muted) return;
  if (!audioCtx || audioCtx.state !== 'running') return;

  const now = audioCtx.currentTime;
  if (now - lastClackTime < 0.015) return;
  lastClackTime = now;

  const strength = Math.min(1, Math.max(0.05, impactSpeed / 4.2));
  const volume = strength * 0.16;

  // Crisp phenolic resonance tone
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1650 + strength * 350, now);
  osc.frequency.exponentialRampToValueAtTime(480, now + 0.032);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.038);

  // Subtle transient click
  if (noiseBuffer) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 2.0;

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(volume * 0.7, now);
    nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(now);
  }
}
