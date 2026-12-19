import { useEffect, useRef, useState } from 'react';
import { audioManager, HAS_PLAYABLE_MUSIC, useAudioStore } from '../audio/audioManager';
import { FEATURES } from '../config/features';
import { PROFILE } from '../data/profile';
import { SITE } from '../data/site';
import { hintsStore, useHintsStore } from '../hints/hintsStore';
import { introStore, useIntroStore } from '../intro/introStore';
import { tourStore, useTourStore } from '../tour/tourStore';
import { useIsCompactViewport } from '../view/screenFocus';
import { useViewStore, viewStore } from '../view/viewStore';

interface MiniBarProps {
  onNavigateList: (path: string) => void;
}

export function MiniBar({ onNavigateList }: MiniBarProps) {
  const { phase: introPhase, webglSupported, webglError } = useIntroStore();
  const { mode, achievementsOpen } = useViewStore();
  const { enabled: hintsEnabled } = useHintsStore();
  const { active: tourActive } = useTourStore();
  const audio = useAudioStore();
  const isCompact = useIsCompactViewport();

  const [contactOpen, setContactOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setContactOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContactOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!FEATURES.miniBar || !webglSupported || webglError) return null;
  if (FEATURES.intro && introPhase !== 'done') return null;

  const isOverlayDimmed =
    achievementsOpen ||
    mode === 'focus:laptop' ||
    (isCompact && (mode === 'focus:monitor' || mode === 'focus:phone'));

  const emailHref = PROFILE.socials.email;
  const emailDisplay = emailHref ? emailHref.replace(/^mailto:/i, '') : undefined;

  const hasContactItems = Boolean(
    emailDisplay || PROFILE.socials.github || PROFILE.socials.linkedin || PROFILE.socials.x
  );

  const handleCopyEmail = async () => {
    if (!emailDisplay) return;
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard rejection in restricted contexts.
    }
  };

  const handleReplayIntro = () => {
    setMoreOpen(false);
    setContactOpen(false);
    if (tourActive) {
      tourStore.exit();
    } else {
      viewStore.exitToIdle();
    }
    introStore.replay();
  };

  const handleStartTour = () => {
    setMoreOpen(false);
    setContactOpen(false);
    tourStore.start();
  };

  const pillBtnStyle: React.CSSProperties = {
    minWidth: '40px',
    minHeight: '40px',
    padding: '0 11px',
    borderRadius: '10px',
    border: '1px solid rgba(255, 224, 184, 0.16)',
    background: 'rgba(255, 240, 220, 0.08)',
    color: '#F5EFE6',
    fontSize: '12.5px',
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    cursor: 'pointer',
    textDecoration: 'none',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  const isSoundOn = !audio.muted && audio.playing;

  return (
    <nav
      ref={barRef}
      aria-label="Portfolio quick bar"
      className={isOverlayDimmed ? 'minibar-root minibar-dimmed' : 'minibar-root'}
      style={{
        position: 'fixed',
        top: '18px',
        right: '20px',
        zIndex: achievementsOpen ? 46 : 62,
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px',
        borderRadius: '14px',
        background: 'rgba(30, 26, 23, 0.84)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 224, 184, 0.18)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {PROFILE.resumeUrl && (
        <a
          href={PROFILE.resumeUrl}
          download
          aria-label={SITE.miniBar.resumeLabel}
          title={SITE.miniBar.resumeLabel}
          style={pillBtnStyle}
        >
          <span aria-hidden="true">↓</span>
          <span className="minibar-label">{SITE.miniBar.resumeLabel}</span>
        </a>
      )}

      {hasContactItems && (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            aria-label={SITE.miniBar.contactLabel}
            aria-expanded={contactOpen}
            aria-haspopup="dialog"
            title={SITE.miniBar.contactLabel}
            onClick={() => {
              setContactOpen((o) => !o);
              setMoreOpen(false);
            }}
            style={pillBtnStyle}
          >
            <span aria-hidden="true">✉</span>
            <span className="minibar-label">{SITE.miniBar.contactLabel}</span>
          </button>

          {contactOpen && (
            <div
              role="dialog"
              aria-label="Contact links"
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '252px',
                padding: '12px',
                borderRadius: '14px',
                background: 'rgba(26, 22, 20, 0.96)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 224, 184, 0.22)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 70,
              }}
            >
              {emailDisplay && (
                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: '10px',
                    background: 'rgba(255, 240, 220, 0.06)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <a
                    href={emailHref}
                    style={{
                      color: '#FFD9A0',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      wordBreak: 'break-all',
                    }}
                  >
                    {emailDisplay}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    style={{
                      minHeight: '40px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 224, 184, 0.2)',
                      background: 'rgba(255, 184, 107, 0.14)',
                      color: '#F5EFE6',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copied ? SITE.miniBar.copiedEmailLabel : SITE.miniBar.copyEmailLabel}
                  </button>
                </div>
              )}

              {PROFILE.socials.linkedin && (
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    textDecoration: 'none',
                    background: 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <span>LinkedIn</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {PROFILE.socials.github && (
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    textDecoration: 'none',
                    background: 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <span>GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}

              {PROFILE.socials.x && (
                <a
                  href={PROFILE.socials.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    textDecoration: 'none',
                    background: 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <span>X</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {FEATURES.listView && (
        <a
          href="/list"
          aria-label={SITE.miniBar.listLabel}
          title={SITE.miniBar.listLabel}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigateList('/list');
            }
          }}
          style={pillBtnStyle}
        >
          <span aria-hidden="true">☰</span>
          <span className="minibar-label">{SITE.miniBar.listLabel}</span>
        </a>
      )}

      {FEATURES.music && HAS_PLAYABLE_MUSIC && (
        <button
          type="button"
          data-sound-toggle="true"
          aria-label={isSoundOn ? 'Sound on — click to turn sound off' : 'Sound off — click to turn sound on'}
          aria-pressed={isSoundOn}
          title={isSoundOn ? 'Sound on' : 'Sound off'}
          onClick={() => audioManager.toggleMute()}
          style={{
            ...pillBtnStyle,
            color: isSoundOn ? '#FFD9A0' : '#AEA496',
          }}
        >
          <span aria-hidden="true">{isSoundOn ? '♪' : '🔇'}</span>
          <span className="minibar-label">{isSoundOn ? 'Sound on' : 'Sound off'}</span>
        </button>
      )}

      {(FEATURES.hints || FEATURES.tour || FEATURES.intro) && (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            aria-label={SITE.miniBar.moreLabel}
            aria-expanded={moreOpen}
            aria-haspopup="menu"
            title={SITE.miniBar.moreLabel}
            onClick={() => {
              setMoreOpen((o) => !o);
              setContactOpen(false);
            }}
            style={pillBtnStyle}
          >
            <span aria-hidden="true">⋯</span>
            <span className="minibar-label">{SITE.miniBar.moreLabel}</span>
          </button>

          {moreOpen && (
            <div
              role="menu"
              aria-label="More options"
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '196px',
                padding: '6px',
                borderRadius: '14px',
                background: 'rgba(26, 22, 20, 0.96)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: '1px solid rgba(255, 224, 184, 0.22)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                zIndex: 70,
              }}
            >
              {FEATURES.hints && (
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={hintsEnabled}
                  onClick={() => {
                    hintsStore.toggleEnabled();
                    setMoreOpen(false);
                  }}
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <span>{hintsEnabled ? SITE.miniBar.hideHintsLabel : SITE.miniBar.showHintsLabel}</span>
                  <span aria-hidden="true" style={{ color: '#FFB86B' }}>
                    {hintsEnabled ? '●' : '○'}
                  </span>
                </button>
              )}

              {FEATURES.tour && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleStartTour}
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    fontWeight: 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {SITE.miniBar.takeTourLabel}
                </button>
              )}

              {FEATURES.intro && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleReplayIntro}
                  style={{
                    minHeight: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#F5EFE6',
                    fontSize: '13px',
                    fontWeight: 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {SITE.miniBar.replayIntroLabel}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
