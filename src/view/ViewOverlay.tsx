import { lazy, Suspense, useEffect, useState } from 'react';
import { FEATURES } from '../config/features';
import { useIsCompactViewport } from './screenFocus';
import { viewStore, useViewStore } from './viewStore';

const LazySkillsPanel = lazy(() =>
  import('../components/SkillsPanel').then((m) => ({ default: m.SkillsPanel }))
);
const LazyMacDesktop = lazy(() =>
  import('../os/MacDesktop').then((m) => ({ default: m.MacDesktop }))
);
const LazyGitHubView = lazy(() =>
  import('../github/GitHubView').then((m) => ({ default: m.GitHubView }))
);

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
  const isCompact = useIsCompactViewport();
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isAnyFocusMode =
    mode === 'focus:bookshelf' ||
    mode === 'focus:phone' ||
    mode === 'focus:laptop' ||
    mode === 'focus:monitor';

  const compactOsScale = Math.min((viewport.w - 16) / 1440, (viewport.h - 72) / 900);
  const compactGhScale = Math.min((viewport.w - 16) / 1120, (viewport.h - 72) / 620);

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

      {/* Generic focus mode exit bar */}
      {isAnyFocusMode && (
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
            zIndex: 60,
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

      {/* Small/portrait viewport full-screen fallback for focused MacBook or GitHub monitor */}
      {isCompact && mode === 'focus:laptop' && FEATURES.macOS && laptopOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            width: '100dvw',
            height: '100dvh',
            background: '#0f0d0c',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '48px',
            boxSizing: 'border-box',
            zIndex: 45,
          }}
        >
          <div
            style={{
              width: 1440,
              height: 900,
              transform: `scale(${compactOsScale})`,
              transformOrigin: 'center center',
              borderRadius: '14px',
              overflow: 'hidden',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.7)',
            }}
          >
            <Suspense fallback={null}>
              <LazyMacDesktop />
            </Suspense>
          </div>
        </div>
      )}

      {isCompact && mode === 'focus:monitor' && FEATURES.github && FEATURES.monitorFocus && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            width: '100dvw',
            height: '100dvh',
            background: '#0d1117',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '48px',
            boxSizing: 'border-box',
            zIndex: 45,
          }}
        >
          <div
            style={{
              width: 1120,
              height: 620,
              transform: `scale(${compactGhScale})`,
              transformOrigin: 'center center',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.7)',
            }}
          >
            <Suspense fallback={null}>
              <LazyGitHubView />
            </Suspense>
          </div>
        </div>
      )}

      {/* Slide-in shelf skills panel in focus:bookshelf */}
      {FEATURES.shelfSkills && mode === 'focus:bookshelf' && (
        <aside
          aria-label="Skills panel"
          style={{
            position: 'fixed',
            top: '18px',
            right: '20px',
            bottom: '18px',
            width: 'min(360px, calc(100vw - 40px))',
            borderRadius: '16px',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            zIndex: 25,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            overflowY: 'auto',
            ...GLASS_STYLE,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#ffb86b' }}>
                Skills &amp; Stack
              </div>
              <div style={{ fontSize: '12px', opacity: 0.72 }}>
                Same dataset as macOS / Skills
              </div>
            </div>
            <button
              type="button"
              style={BUTTON_STYLE}
              onClick={() => viewStore.exitMode()}
            >
              Close
            </button>
          </div>

          <Suspense fallback={<div style={{ fontSize: '12px', opacity: 0.7 }}>Loading skills...</div>}>
            <LazySkillsPanel compact />
          </Suspense>
        </aside>
      )}
    </>
  );
}
