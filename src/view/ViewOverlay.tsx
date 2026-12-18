import { viewStore, useViewStore } from './viewStore';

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
  border: '1px solid rgba(255, 224, 184, 0.22)',
  color: '#F5EFE6',
  borderRadius: '8px',
  padding: '7px 14px',
  fontSize: '13px',
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

export function ViewOverlay() {
  const { mode, fadeOpacity, hoverLabel, laptopOpen } = useViewStore();

  return (
    <>
      {/* 250ms fade-to-black veil for seated camera transitions */}
      {fadeOpacity > 0.005 && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: '#110f0e',
            opacity: fadeOpacity,
            pointerEvents: 'none',
            zIndex: 40,
          }}
        />
      )}

      {/* Idle hover label pill */}
      {mode === 'idle' && hoverLabel && (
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
          {hoverLabel}
        </div>
      )}

      {/* Seated mode top control bar */}
      {mode === 'seated' && (
        <div
          style={{
            position: 'fixed',
            top: '18px',
            left: '22px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: '12px',
            zIndex: 25,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            ...GLASS_STYLE,
          }}
        >
          <button
            type="button"
            style={BUTTON_STYLE}
            onClick={() => viewStore.exitMode()}
          >
            Stand up (Esc)
          </button>
          <button
            type="button"
            style={BUTTON_STYLE}
            onClick={() => viewStore.toggleLaptopOpen()}
          >
            {laptopOpen ? 'Close MacBook' : 'Open MacBook'}
          </button>
        </div>
      )}

      {/* Generic focus mode exit bar (extended with Skills panel in Checkpoint G) */}
      {(mode === 'focus:bookshelf' || mode === 'focus:phone') && (
        <div
          style={{
            position: 'fixed',
            top: '18px',
            left: '22px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 10px',
            borderRadius: '12px',
            zIndex: 25,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            ...GLASS_STYLE,
          }}
        >
          <button
            type="button"
            style={BUTTON_STYLE}
            onClick={() => viewStore.exitMode()}
          >
            Back (Esc)
          </button>
        </div>
      )}
    </>
  );
}
