import { BALL_COLORS, POOL_ENABLED } from '../scene/pool/constants';
import { poolStore, usePoolStore } from './poolStore';

const OBJECT_BALL_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const GLASS_STYLE: React.CSSProperties = {
  background: 'rgba(32, 28, 25, 0.82)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 224, 184, 0.16)',
  color: '#F5EFE6',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
};

const BUTTON_STYLE: React.CSSProperties = {
  background: 'rgba(255, 240, 220, 0.1)',
  border: '1px solid rgba(255, 224, 184, 0.2)',
  color: '#F5EFE6',
  borderRadius: '8px',
  padding: '6px 12px',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

export function PoolOverlay() {
  const { mode, tableHovered, pocketed, muted } = usePoolStore();

  if (!POOL_ENABLED) return null;

  if (mode === 'idle') {
    if (!tableHovered) return null;
    return (
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          padding: '7px 14px',
          borderRadius: '999px',
          fontSize: '13px',
          fontWeight: 600,
          letterSpacing: '0.02em',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          zIndex: 20,
          ...GLASS_STYLE,
        }}
      >
        Play pool
      </div>
    );
  }

  const pocketedSet = new Set(pocketed);
  const tableCleared = pocketed.length >= 15;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '18px 22px',
        zIndex: 20,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Top control bar + pocketed-ball dots */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: '12px',
            ...GLASS_STYLE,
          }}
        >
          <button type="button" style={BUTTON_STYLE} onClick={() => poolStore.exitPlay()}>
            Exit (Esc)
          </button>
          <button type="button" style={BUTTON_STYLE} onClick={() => poolStore.rerack()}>
            Re-rack
          </button>
          <button type="button" style={BUTTON_STYLE} onClick={() => poolStore.toggleMuted()}>
            {muted ? 'Unmute' : 'Mute'}
          </button>
        </div>

        {/* Row of 15 pocketed-ball dots */}
        <div
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '9px 12px',
            borderRadius: '999px',
            ...GLASS_STYLE,
          }}
          aria-label="Pocketed balls"
        >
          {OBJECT_BALL_NUMBERS.map((num) => {
            const sunk = pocketedSet.has(num);
            const spec = BALL_COLORS[num];
            return (
              <span
                key={`dot-${num}`}
                title={`Ball ${num}`}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  display: 'inline-block',
                  opacity: sunk ? 1 : 0.22,
                  background: spec.striped
                    ? `linear-gradient(180deg, #F5F2E9 25%, ${spec.color} 25%, ${spec.color} 75%, #F5F2E9 75%)`
                    : spec.color,
                  border: sunk
                    ? '1.5px solid rgba(255, 240, 220, 0.85)'
                    : '1px solid rgba(255, 240, 220, 0.3)',
                  transform: sunk ? 'scale(1.15)' : 'scale(1)',
                  transition: 'opacity 0.2s, transform 0.2s',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom hint / Table cleared banner */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: tableCleared ? 700 : 500,
            color: tableCleared ? '#FFD9A0' : '#EAE2D5',
            ...GLASS_STYLE,
          }}
        >
          {tableCleared
            ? 'Table cleared! Click Re-rack to play again.'
            : 'Drag back from the cue ball to aim and shoot'}
        </div>
      </div>
    </div>
  );
}
