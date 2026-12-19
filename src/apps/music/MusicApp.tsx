import { useEffect, useState } from 'react';
import { audioManager, useAudioStore } from '../../audio/audioManager';
import { MUSIC_TRACKS } from '../../data/music';

const PLAYLISTS = [
  { id: 'Late Night Desk', label: 'Late Night Desk', desc: 'Warm synth & coding loops' },
  { id: 'Liked Tracks', label: 'Liked Tracks', desc: 'Favorites from the studio' },
  { id: 'Break & Rack', label: 'Break & Rack', desc: 'Billiards & chill beats' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MusicApp() {
  const audio = useAudioStore();
  const track = MUSIC_TRACKS[audio.trackIndex] ?? MUSIC_TRACKS[0];
  const [eqBars, setEqBars] = useState<number[]>(() => audioManager.getEqualizerBars(6));

  useEffect(() => {
    if (!audio.playing) {
      setEqBars(audioManager.getEqualizerBars(6));
      return;
    }
    const id = window.setInterval(() => {
      setEqBars(audioManager.getEqualizerBars(6));
    }, 90);
    return () => window.clearInterval(id);
  }, [audio.playing]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#161311',
        color: '#f4efe6',
        borderRadius: 6,
        overflow: 'hidden',
      }}
    >
      {/* Top body: library sidebar + track view */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <div
          style={{
            width: 148,
            padding: '10px 8px',
            background: '#100e0c',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ fontSize: 10, opacity: 0.5, padding: '2px 8px', fontWeight: 700, letterSpacing: '0.06em' }}>
            LIBRARY
          </div>
          {PLAYLISTS.map((pl) => {
            const active = audio.activePlaylist === pl.id;
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => audioManager.setActivePlaylist(pl.id)}
                style={{
                  textAlign: 'left',
                  padding: '6px 8px',
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  background: active ? 'rgba(29, 185, 84, 0.18)' : 'transparent',
                  color: active ? '#74e39a' : 'rgba(244,239,230,0.8)',
                  fontSize: 11.5,
                  fontWeight: active ? 700 : 500,
                }}
              >
                {pl.label}
              </button>
            );
          })}

          <div
            style={{
              marginTop: 'auto',
              padding: '8px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div style={{ fontSize: 10, opacity: 0.6, marginBottom: 6 }}>
              {audio.playing ? 'Desk Speakers Live' : 'Paused'}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 22 }}>
              {eqBars.map((val, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: `${Math.round(val * 100)}%`,
                    borderRadius: 2,
                    background: audio.playing ? '#1db954' : 'rgba(255,255,255,0.2)',
                    transition: 'height 85ms linear',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, padding: '12px 14px', overflowY: 'auto' }}>
          {/* Hero current track banner */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              padding: 10,
              borderRadius: 10,
              background: 'linear-gradient(135deg, rgba(29,185,84,0.2), rgba(255,180,107,0.08))',
              border: '1px solid rgba(255,255,255,0.08)',
              marginBottom: 12,
            }}
          >
            <img
              src={track.cover}
              alt={track.title}
              style={{
                width: 62,
                height: 62,
                borderRadius: 8,
                objectFit: 'cover',
                flexShrink: 0,
                background: '#221d1a',
              }}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#74e39a', fontWeight: 700 }}>
                {audio.activePlaylist}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {track.title}
              </div>
              <div style={{ fontSize: 12, opacity: 0.72, marginTop: 2 }}>
                {track.artist}
              </div>
            </div>
            <button
              type="button"
              onClick={() => audioManager.togglePlay()}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                border: 'none',
                background: '#1db954',
                color: '#0e1410',
                fontWeight: 800,
                fontSize: 14,
                cursor: 'pointer',
                flexShrink: 0,
              }}
              aria-label={audio.playing ? 'Pause' : 'Play'}
            >
              {audio.playing ? '❚❚' : '▶'}
            </button>
          </div>

          {/* Track list */}
          {audio.trackError && (
            <div
              role="alert"
              style={{
                padding: '7px 10px',
                borderRadius: 7,
                background: 'rgba(220, 68, 68, 0.18)',
                border: '1px solid rgba(255, 110, 110, 0.4)',
                color: '#ffb4b4',
                fontSize: 11.5,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              {audio.trackError}
            </div>
          )}
          <div style={{ fontSize: 11, opacity: 0.55, fontWeight: 700, marginBottom: 6 }}>
            TRACKS ({MUSIC_TRACKS.length})
          </div>
          <div style={{ display: 'grid', gap: 4 }}>
            {MUSIC_TRACKS.map((item, idx) => {
              const isCurrent = idx === audio.trackIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => audioManager.selectTrack(idx, true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 8px',
                    borderRadius: 7,
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    background: isCurrent ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                    color: isCurrent ? '#74e39a' : '#f4efe6',
                  }}
                >
                  <span style={{ width: 16, fontSize: 11, opacity: 0.7, textAlign: 'center' }}>
                    {isCurrent && audio.playing ? '♫' : idx + 1}
                  </span>
                  <img
                    src={item.cover}
                    alt=""
                    style={{ width: 30, height: 30, borderRadius: 5, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 10.5, opacity: 0.68 }}>{item.artist}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Now-Playing transport bar */}
      <div
        style={{
          padding: '8px 12px',
          background: '#1c1816',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'grid',
          gridTemplateColumns: '1fr auto 120px',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {track.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
            <span style={{ fontSize: 10, opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(audio.currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={audio.duration || 1}
              step={0.05}
              value={Math.min(audio.currentTime, audio.duration || 1)}
              onChange={(e) => audioManager.seek(Number(e.target.value))}
              aria-label="Seek track"
              style={{ flex: 1, accentColor: '#1db954', cursor: 'pointer', height: 4 }}
            />
            <span style={{ fontSize: 10, opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(audio.duration)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={() => audioManager.toggleShuffle()}
            title="Shuffle"
            style={{
              border: 'none',
              background: 'transparent',
              color: audio.shuffle ? '#1db954' : 'rgba(244,239,230,0.6)',
              cursor: 'pointer',
              fontSize: 12,
              padding: '4px',
            }}
          >
            ⇄
          </button>
          <button
            type="button"
            onClick={() => audioManager.prev()}
            aria-label="Previous track"
            style={{
              border: 'none',
              background: 'transparent',
              color: '#f4efe6',
              cursor: 'pointer',
              fontSize: 13,
              padding: '4px',
            }}
          >
            ⏮
          </button>
          <button
            type="button"
            onClick={() => audioManager.togglePlay()}
            aria-label={audio.playing ? 'Pause' : 'Play'}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: 'none',
              background: '#f4efe6',
              color: '#161311',
              fontWeight: 700,
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {audio.playing ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            onClick={() => audioManager.next(true)}
            aria-label="Next track"
            style={{
              border: 'none',
              background: 'transparent',
              color: '#f4efe6',
              cursor: 'pointer',
              fontSize: 13,
              padding: '4px',
            }}
          >
            ⏭
          </button>
          <button
            type="button"
            onClick={() => audioManager.cycleRepeat()}
            title={`Repeat: ${audio.repeat}`}
            style={{
              border: 'none',
              background: 'transparent',
              color: audio.repeat === 'off' ? 'rgba(244,239,230,0.5)' : '#1db954',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 700,
              padding: '4px',
            }}
          >
            {audio.repeat === 'one' ? '↻1' : '↻'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 11, opacity: 0.7 }}>{audio.volume === 0 ? '🔇' : '🔊'}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={audio.volume}
            onChange={(e) => audioManager.setVolume(Number(e.target.value))}
            aria-label="Volume"
            style={{ width: '100%', accentColor: '#1db954', cursor: 'pointer', height: 4 }}
          />
        </div>
      </div>
    </div>
  );
}
