import { useEffect, useRef, useState } from 'react';
import { HAS_PLAYABLE_MUSIC } from '../audio/audioManager';
import { FEATURES } from '../config/features';
import { PROFILE } from '../data/profile';
import { SITE } from '../data/site';
import { introStore, useIntroStore } from './introStore';

interface IntroOverlayProps {
  onNavigateList: (path: string) => void;
}

function isLowSpecOrSaveData(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) {
    return true;
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
    return true;
  }
  if (nav.connection?.saveData === true) {
    return true;
  }
  return false;
}

export function IntroOverlay({ onNavigateList }: IntroOverlayProps) {
  const {
    phase,
    progress,
    loadingSlow,
    webglSupported,
    webglError,
    soundEnabled,
    durationSec,
  } = useIntroStore();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [lowSpecDetected] = useState(isLowSpecOrSaveData);
  const dialogRef = useRef<HTMLDivElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);

  // Remove critical inline HTML splash cleanly once React mounts
  useEffect(() => {
    const splash = document.getElementById('initial-splash');
    if (splash) {
      splash.remove();
    }
  }, []);

  // Focus trap + Enter + Escape handling on the Title Card modal
  useEffect(() => {
    if (phase !== 'title') return;
    enterBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === 'Enter') {
        const activeEl = document.activeElement;
        const isInsideOtherControl =
          activeEl &&
          activeEl !== document.body &&
          activeEl !== enterBtnRef.current &&
          dialogRef.current?.contains(activeEl);
        if (!isInsideOtherControl) {
          e.preventDefault();
          introStore.enterFromTitle();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  // Allow Escape to skip active intro animation
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        introStore.skip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  // 1. WebGL unavailable / fatal error -> friendly fallback with link to /list
  if (!webglSupported || webglError) {
    return (
      <div
        role="alert"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'linear-gradient(180deg, #2b2724 0%, #4a443f 100%)',
          color: '#F5EFE6',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            borderRadius: '18px',
            background: 'rgba(28, 24, 21, 0.9)',
            border: '1px solid rgba(255, 224, 184, 0.2)',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: '0 0 10px', fontSize: '22px', color: '#FFB86B' }}>
            {SITE.intro.webglUnavailableTitle}
          </h1>
          <p style={{ margin: '0 0 20px', fontSize: '14.5px', lineHeight: 1.6, color: '#E2D9CC' }}>
            {SITE.intro.webglUnavailableBody}
          </p>
          {FEATURES.listView && (
            <a
              href="/list"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigateList('/list');
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '44px',
                padding: '10px 22px',
                borderRadius: '10px',
                background: '#FFB86B',
                color: '#1F1B18',
                fontWeight: 700,
                fontSize: '14px',
                textDecoration: 'none',
              }}
            >
              {SITE.intro.openSimpleButton}
            </a>
          )}
        </div>
      </div>
    );
  }

  const showSimpleBanner =
    FEATURES.listView && !bannerDismissed && (lowSpecDetected || loadingSlow);

  return (
    <>
      {/* Auto-offered dismissible banner for low-power devices, reduced data, or slow >10s load */}
      {showSimpleBanner && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '18px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 95,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '10px 14px',
            borderRadius: '999px',
            background: 'rgba(28, 24, 21, 0.92)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 224, 184, 0.22)',
            color: '#F5EFE6',
            fontSize: '13px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
            maxWidth: 'calc(100vw - 24px)',
          }}
        >
          <span style={{ opacity: 0.85 }}>{SITE.lowPowerBanner.detail}</span>
          <a
            href="/list"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateList('/list');
              }
            }}
            style={{
              color: '#FFB86B',
              fontWeight: 700,
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              whiteSpace: 'nowrap',
            }}
          >
            {SITE.lowPowerBanner.label}
          </a>
          <button
            type="button"
            aria-label={SITE.lowPowerBanner.dismissLabel}
            onClick={() => setBannerDismissed(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#CFC5B8',
              fontSize: '16px',
              lineHeight: 1,
              cursor: 'pointer',
              padding: '4px 6px',
              borderRadius: '6px',
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Loading phase overlay */}
      {FEATURES.intro && phase === 'loading' && (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            background: 'linear-gradient(180deg, #2b2724 0%, #4a443f 100%)',
            color: '#F5EFE6',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '0.02em' }}>
            {PROFILE.name}
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            style={{
              width: 'min(220px, 60vw)',
              height: '3px',
              borderRadius: '999px',
              background: 'rgba(255, 224, 184, 0.18)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.max(12, progress)}%`,
                height: '100%',
                background: '#FFB86B',
                transition: 'width 0.25s ease',
              }}
            />
          </div>
          <div style={{ fontSize: '12px', color: '#D3C9BA' }}>{SITE.intro.loadingLabel}</div>
        </div>
      )}

      {/* Accessible Title Card */}
      {FEATURES.intro && phase === 'title' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            background: 'rgba(20, 17, 15, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="intro-title-heading"
            style={{
              maxWidth: '470px',
              width: '100%',
              padding: '32px 28px',
              borderRadius: '20px',
              background: 'rgba(30, 26, 23, 0.92)',
              border: '1px solid rgba(255, 224, 184, 0.2)',
              boxShadow: '0 28px 72px rgba(0, 0, 0, 0.55)',
              color: '#F5EFE6',
              textAlign: 'center',
            }}
          >
            <h1
              id="intro-title-heading"
              style={{
                margin: '0 0 8px',
                fontSize: 'clamp(26px, 4vw, 32px)',
                fontWeight: 750,
                letterSpacing: '-0.02em',
                color: '#F8F2E8',
              }}
            >
              {PROFILE.name}
            </h1>
            <p
              style={{
                margin: '0 0 26px',
                fontSize: '15px',
                lineHeight: 1.55,
                color: '#D9CFC0',
              }}
            >
              {PROFILE.tagline}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <button
                ref={enterBtnRef}
                type="button"
                onClick={() => introStore.enterFromTitle()}
                style={{
                  minHeight: '46px',
                  minWidth: '210px',
                  padding: '12px 28px',
                  borderRadius: '999px',
                  border: 'none',
                  background: '#FFB86B',
                  color: '#1E1A17',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(255, 184, 107, 0.28)',
                }}
              >
                {SITE.intro.enterLabel}
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  marginTop: '4px',
                }}
              >
                {FEATURES.tour && (
                  <button
                    type="button"
                    onClick={() => introStore.enterFromTitle({ startTour: true })}
                    style={{
                      minHeight: '40px',
                      padding: '6px 10px',
                      background: 'transparent',
                      border: 'none',
                      color: '#FFD9A0',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    }}
                  >
                    {SITE.intro.tourLabel}
                  </button>
                )}

                {FEATURES.listView && (
                  <a
                    href="/list"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigateList('/list');
                      }
                    }}
                    style={{
                      minHeight: '40px',
                      padding: '6px 10px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      color: '#D5CBBF',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    }}
                  >
                    {SITE.intro.simpleLabel}
                  </a>
                )}
              </div>

              {FEATURES.music && HAS_PLAYABLE_MUSIC && (
                <button
                  type="button"
                  aria-pressed={soundEnabled}
                  onClick={() => introStore.toggleSoundEnabled()}
                  style={{
                    minHeight: '40px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: '1px solid rgba(255, 224, 184, 0.22)',
                    background: soundEnabled ? 'rgba(255, 184, 107, 0.14)' : 'rgba(255, 255, 255, 0.05)',
                    color: soundEnabled ? '#FFD9A0' : '#B8AEA0',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    marginTop: '4px',
                  }}
                >
                  <span aria-hidden="true">{soundEnabled ? '♪' : '✕'}</span>
                  <span>{soundEnabled ? SITE.intro.soundOnLabel : SITE.intro.soundOffLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Always-visible Skip button during cinematic playback */}
      {FEATURES.intro && phase === 'playing' && (
        <div
          style={{
            position: 'fixed',
            top: '18px',
            right: '20px',
            zIndex: 86,
            animation: durationSec <= 0.35 ? undefined : undefined,
          }}
        >
          <button
            type="button"
            aria-label="Skip opening sequence"
            onClick={() => introStore.skip()}
            style={{
              minHeight: '40px',
              padding: '8px 16px',
              borderRadius: '999px',
              background: 'rgba(30, 26, 23, 0.84)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 224, 184, 0.22)',
              color: '#F5EFE6',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            {SITE.intro.skipLabel}
          </button>
        </div>
      )}
    </>
  );
}
