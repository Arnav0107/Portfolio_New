import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FEATURES } from '../config/features';
import { getAllQuotePosters } from '../data/quotes';
import { SKILL_GROUPS } from '../data/skills';
import {
  TOTAL_BOOK_SPREADS,
  turnSkillsBookTo,
  useSkillsBookHud,
} from '../scene/SkillsBook';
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
const LazyPhoneProfile = lazy(() =>
  import('../apps/PhoneProfile').then((m) => ({ default: m.PhoneProfile }))
);
const LazyAchievementsPage = lazy(() =>
  import('../pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage }))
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
  const {
    mode,
    fadeOpacity,
    hoverLabel,
    laptopOpen,
    achievementsOpen,
    tourActive,
    activeQuoteIndex,
    transitioning,
  } = useViewStore();
  const { spread, turning } = useSkillsBookHud();
  const isCompact = useIsCompactViewport();
  const swipeStartXRef = useRef<number | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  const quotePosters = getAllQuotePosters();
  const totalQuotes = quotePosters.length;
  const activeQuote = quotePosters[activeQuoteIndex] ?? quotePosters[0];

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ArrowLeft / ArrowRight keyboard navigation in quote carousel
  useEffect(() => {
    if (mode !== 'focus:quotes') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        viewStore.stepQuote(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        viewStore.stepQuote(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode]);

  const isAnyFocusMode =
    mode === 'focus:bookshelf' ||
    mode === 'focus:skillsBook' ||
    mode === 'focus:phone' ||
    mode === 'focus:laptop' ||
    mode === 'focus:monitor' ||
    mode === 'focus:medals' ||
    mode === 'focus:quotes';

  const showVignette =
    mode === 'focus:phone' ||
    mode === 'focus:skillsBook' ||
    mode === 'focus:medals' ||
    mode === 'focus:quotes';

  const compactOsScale = Math.min((viewport.w - 16) / 1440, (viewport.h - 72) / 900);
  const compactGhScale = Math.min((viewport.w - 16) / 1120, (viewport.h - 72) / 620);
  const compactPhoneScale = Math.min((viewport.w - 24) / 390, (viewport.h - 80) / 844);

  const spreadTitle =
    spread === 0
      ? 'Cover & Contents'
      : spread <= SKILL_GROUPS.length
      ? SKILL_GROUPS[spread - 1].name
      : 'Colophon';

  return (
    <>
      {/* Subtle radial vignette during close-up focus modes */}
      {showVignette && !achievementsOpen && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            background:
              'radial-gradient(circle at center, transparent 42%, rgba(10, 9, 8, 0.56) 100%)',
            pointerEvents: 'none',
            zIndex: 8,
          }}
        />
      )}

      {/* 250ms fade-to-black veil for camera swaps */}
      {fadeOpacity > 0.005 && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: '#110f0e',
            opacity: fadeOpacity,
            pointerEvents: 'none',
            zIndex: 55,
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
      {isAnyFocusMode && !achievementsOpen && !tourActive && (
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
          {mode === 'focus:medals' && (
            <button
              type="button"
              style={BUTTON_STYLE}
              onClick={() => viewStore.openAchievementsPage()}
            >
              Achievements Page
            </button>
          )}
          {mode === 'focus:bookshelf' && FEATURES.skillsBook && (
            <button
              type="button"
              style={BUTTON_STYLE}
              onClick={() => viewStore.enterSkillsBook(-1)}
            >
              Open Skills Book
            </button>
          )}
        </div>
      )}

      {/* Quote carousel edge arrows, swipe surface, dots & counter ("3 / 7") */}
      {mode === 'focus:quotes' && !tourActive && (
        <>
          {/* Swipe / drag layer across viewport (does not intercept edge buttons) */}
          <div
            onPointerDown={(e) => {
              swipeStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStartXRef.current === null) return;
              const dx = e.clientX - swipeStartXRef.current;
              swipeStartXRef.current = null;
              if (Math.abs(dx) > 36) {
                viewStore.stepQuote(dx < 0 ? 1 : -1);
              }
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 30,
              touchAction: 'none',
            }}
          />

          <button
            type="button"
            aria-label="Previous quote poster"
            disabled={transitioning}
            onClick={() => viewStore.stepQuote(-1)}
            style={{
              position: 'fixed',
              left: '18px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              fontSize: '22px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              zIndex: 60,
              opacity: transitioning ? 0.5 : 1,
              ...GLASS_STYLE,
            }}
          >
            ‹
          </button>

          <button
            type="button"
            aria-label="Next quote poster"
            disabled={transitioning}
            onClick={() => viewStore.stepQuote(1)}
            style={{
              position: 'fixed',
              right: '18px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              fontSize: '22px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              zIndex: 60,
              opacity: transitioning ? 0.5 : 1,
              ...GLASS_STYLE,
            }}
          >
            ›
          </button>

          <div
            style={{
              position: 'fixed',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '14px',
              zIndex: 60,
              fontFamily: 'system-ui, -apple-system, sans-serif',
              maxWidth: 'calc(100vw - 40px)',
              ...GLASS_STYLE,
            }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#F5EFE6', textAlign: 'center' }}>
              {activeQuote.headline}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {quotePosters.map((q, idx) => {
                const isCurrent = idx === activeQuoteIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Go to poster ${idx + 1} of ${totalQuotes}`}
                    disabled={transitioning}
                    onClick={() => viewStore.enterQuoteFocus(idx)}
                    style={{
                      width: isCurrent ? '20px' : '9px',
                      height: '9px',
                      borderRadius: '999px',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      background: isCurrent ? '#FFB86B' : 'rgba(255, 240, 220, 0.35)',
                      transition: 'width 0.2s ease, background 0.2s ease',
                    }}
                  />
                );
              })}
              <span
                style={{
                  marginLeft: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#FFD9A0',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {activeQuoteIndex + 1} / {totalQuotes}
              </span>
            </div>
          </div>
        </>
      )}

      {/* 3D SkillsBook HUD controls */}
      {mode === 'focus:skillsBook' && (
        <div
          style={{
            position: 'fixed',
            bottom: '22px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            borderRadius: '14px',
            zIndex: 60,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            ...GLASS_STYLE,
          }}
        >
          <button
            type="button"
            disabled={turning || spread <= 0}
            style={{ ...BUTTON_STYLE, opacity: turning || spread <= 0 ? 0.45 : 1 }}
            onClick={() => turnSkillsBookTo(spread - 1)}
          >
            ← Prev
          </button>
          <button
            type="button"
            disabled={turning || spread === 0}
            style={{ ...BUTTON_STYLE, opacity: turning || spread === 0 ? 0.55 : 1 }}
            onClick={() => turnSkillsBookTo(0)}
          >
            Contents
          </button>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              padding: '0 8px',
              color: '#FFD9A0',
              whiteSpace: 'nowrap',
            }}
          >
            {spread + 1} / {TOTAL_BOOK_SPREADS} · {spreadTitle}
          </span>
          <button
            type="button"
            disabled={turning || spread >= TOTAL_BOOK_SPREADS - 1}
            style={{
              ...BUTTON_STYLE,
              opacity: turning || spread >= TOTAL_BOOK_SPREADS - 1 ? 0.45 : 1,
            }}
            onClick={() => turnSkillsBookTo(spread + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {/* Small/portrait viewport full-screen fallback for Phone, MacBook, or Monitor */}
      {isCompact && mode === 'focus:phone' && FEATURES.phoneProfile && (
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
              width: 390,
              height: 844,
              transform: `scale(${compactPhoneScale})`,
              transformOrigin: 'center center',
            }}
          >
            <Suspense fallback={null}>
              <LazyPhoneProfile />
            </Suspense>
          </div>
        </div>
      )}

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
      {FEATURES.shelfSkills && mode === 'focus:bookshelf' && !tourActive && (
        <aside
          aria-label="Skills panel"
          style={{
            position: 'fixed',
            top: FEATURES.miniBar ? '74px' : '18px',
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
                Click the leather SKILLS book or any spine to read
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

      {/* Full-screen AchievementsPage overlay (when medal wall zoomed or opened from OS) */}
      {achievementsOpen && (
        <Suspense fallback={null}>
          <LazyAchievementsPage />
        </Suspense>
      )}
    </>
  );
}
