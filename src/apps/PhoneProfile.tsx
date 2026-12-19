import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/profile';

type PhoneScreen = 'lock' | 'home' | 'profile';

interface HomeAppIcon {
  id: string;
  label: string;
  glyph: string;
  bg: string;
  href?: string;
  internal?: 'profile';
}

function formatClock(): { time: string; date: string } {
  const now = new Date();
  return {
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' }),
  };
}

const SECTION_LINK_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 13px',
  borderRadius: 12,
  background: 'rgba(255, 248, 238, 0.08)',
  border: '1px solid rgba(255, 224, 186, 0.16)',
  color: '#f8f2e8',
  textDecoration: 'none',
  fontSize: 13.5,
  fontWeight: 600,
};

export function PhoneProfile() {
  const [screen, setScreen] = useState<PhoneScreen>('lock');
  const [clock, setClock] = useState(formatClock);
  const swipeStartYRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const apps: HomeAppIcon[] = [
    {
      id: 'profile',
      label: 'Profile',
      glyph: '👤',
      bg: 'linear-gradient(135deg, #e07b42, #a84b24)',
      internal: 'profile',
    },
    ...(PROFILE.socials.github
      ? [
          {
            id: 'github',
            label: 'GitHub',
            glyph: '🐙',
            bg: 'linear-gradient(135deg, #343942, #1b1e24)',
            href: PROFILE.socials.github,
          },
        ]
      : []),
    ...(PROFILE.socials.linkedin
      ? [
          {
            id: 'linkedin',
            label: 'LinkedIn',
            glyph: 'in',
            bg: 'linear-gradient(135deg, #0a66c2, #064484)',
            href: PROFILE.socials.linkedin,
          },
        ]
      : []),
    ...(PROFILE.socials.x
      ? [
          {
            id: 'x',
            label: 'X',
            glyph: '𝕏',
            bg: 'linear-gradient(135deg, #27272a, #09090b)',
            href: PROFILE.socials.x,
          },
        ]
      : []),
    ...(PROFILE.socials.email
      ? [
          {
            id: 'mail',
            label: 'Mail',
            glyph: '✉️',
            bg: 'linear-gradient(135deg, #5294e2, #2b62a8)',
            href: PROFILE.socials.email,
          },
        ]
      : []),
    ...(PROFILE.resumeUrl
      ? [
          {
            id: 'resume',
            label: 'Resume',
            glyph: '📄',
            bg: 'linear-gradient(135deg, #3bb86e, #1d7542)',
            href: PROFILE.resumeUrl,
          },
        ]
      : []),
  ];

  const handleLockPointerDown = (e: React.PointerEvent) => {
    swipeStartYRef.current = e.clientY;
  };

  const handleLockPointerUp = (e: React.PointerEvent) => {
    if (swipeStartYRef.current === null) return;
    const dy = e.clientY - swipeStartYRef.current;
    swipeStartYRef.current = null;
    if (dy < -28) {
      setScreen('home');
    }
  };

  return (
    <div
      style={{
        width: 390,
        height: 844,
        boxSizing: 'border-box',
        borderRadius: 38,
        background:
          screen === 'lock'
            ? 'radial-gradient(circle at 25% 20%, #4b3528 0%, #241d19 52%, #13100f 100%)'
            : 'linear-gradient(180deg, #1b1715 0%, #29211c 52%, #151210 100%)',
        color: '#f8f2e8',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: '20px 22px 24px',
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto',
        userSelect: 'none',
        overflow: 'hidden',
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Dynamic Island + status bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
          opacity: 0.85,
          marginBottom: 16,
          flexShrink: 0,
        }}
      >
        <span>{clock.time}</span>
        <div
          style={{
            width: 102,
            height: 24,
            borderRadius: 999,
            background: '#070606',
          }}
        />
        <span>5G 100%</span>
      </div>

      {/* 1. LOCK SCREEN */}
      {screen === 'lock' && (
        <div
          onPointerDown={handleLockPointerDown}
          onPointerUp={handleLockPointerUp}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 28,
            paddingBottom: 10,
            touchAction: 'none',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#e6d3be' }}>{clock.date}</div>
            <div
              style={{
                fontSize: 78,
                fontWeight: 700,
                letterSpacing: '-0.03em',
                lineHeight: 1.04,
                marginTop: 4,
              }}
            >
              {clock.time}
            </div>
          </div>

          {/* Notification card */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '16px 18px',
              borderRadius: 20,
              background: 'rgba(34, 29, 26, 0.78)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 224, 184, 0.2)',
              boxShadow: '0 14px 32px rgba(0, 0, 0, 0.38)',
              color: '#f8f2e8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <img
              src={PROFILE.photo}
              alt={PROFILE.name}
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
                border: '1px solid rgba(255, 184, 107, 0.5)',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#ffb86b' }}>{PROFILE.name}</div>
              <div style={{ fontSize: 13.5, color: '#ede3d5', lineHeight: 1.35, marginTop: 2 }}>
                {PROFILE.tagline}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setScreen('home')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(248, 242, 232, 0.78)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
            }}
          >
            <span>Tap or swipe up to unlock</span>
            <span
              style={{
                width: 132,
                height: 5,
                borderRadius: 999,
                background: 'rgba(255, 248, 238, 0.65)',
              }}
            />
          </button>
        </div>
      )}

      {/* 2. HOME SCREEN */}
      {screen === 'home' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingTop: 10,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Top summary widget */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 22,
                background: 'rgba(255, 242, 224, 0.08)',
                border: '1px solid rgba(255, 224, 184, 0.16)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <img
                  src={PROFILE.photo}
                  alt={PROFILE.name}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid rgba(255, 184, 107, 0.5)',
                  }}
                />
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{PROFILE.name}</div>
                  <div style={{ fontSize: 12.5, color: '#ffb86b', fontWeight: 600 }}>
                    {PROFILE.location} · {PROFILE.education}
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                {PROFILE.headlineStats.map((stat) => (
                  <div
                    key={stat}
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      padding: '6px 10px',
                      borderRadius: 10,
                      background: 'rgba(255, 184, 107, 0.14)',
                      color: '#ffe1b6',
                    }}
                  >
                    {stat}
                  </div>
                ))}
              </div>
            </div>

            {/* App icons grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 18,
                padding: '8px 4px',
              }}
            >
              {apps.map((app) =>
                app.internal ? (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setScreen('profile')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#f8f2e8',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 18,
                        background: app.bg,
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 30,
                        fontWeight: 800,
                        boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                        border: '1px solid rgba(255,255,255,0.16)',
                      }}
                    >
                      {app.glyph}
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{app.label}</span>
                  </button>
                ) : (
                  <a
                    key={app.id}
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: '#f8f2e8',
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 18,
                        background: app.bg,
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: app.id === 'linkedin' ? 28 : 30,
                        fontWeight: 800,
                        boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                        border: '1px solid rgba(255,255,255,0.16)',
                      }}
                    >
                      {app.glyph}
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{app.label}</span>
                  </a>
                )
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setScreen('lock')}
            style={{
              alignSelf: 'center',
              background: 'rgba(255, 240, 220, 0.08)',
              border: '1px solid rgba(255, 224, 184, 0.16)',
              borderRadius: 999,
              color: '#e5dac9',
              fontSize: 12,
              fontWeight: 600,
              padding: '6px 14px',
              cursor: 'pointer',
            }}
          >
            Lock screen
          </button>
        </div>
      )}

      {/* 3. PROFILE APP VIEW */}
      {screen === 'profile' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            paddingRight: 2,
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              type="button"
              onClick={() => setScreen('home')}
              style={{
                background: 'rgba(255, 240, 220, 0.1)',
                border: '1px solid rgba(255, 224, 184, 0.2)',
                borderRadius: 10,
                color: '#ffb86b',
                fontSize: 13,
                fontWeight: 700,
                padding: '5px 11px',
                cursor: 'pointer',
              }}
            >
              ‹ Home
            </button>
            <span style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.72 }}>Profile</span>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src={PROFILE.photo}
              alt={PROFILE.name}
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255, 196, 132, 0.5)',
                background: '#2a221d',
              }}
            />
            <div style={{ fontSize: 21, fontWeight: 700, marginTop: 10 }}>{PROFILE.name}</div>
            <div style={{ fontSize: 13, color: '#ffb86b', fontWeight: 600, marginTop: 4, lineHeight: 1.35 }}>
              {PROFILE.tagline}
            </div>
            <p style={{ fontSize: 12.5, lineHeight: 1.5, opacity: 0.85, margin: '10px 0 0' }}>
              {PROFILE.bio}
            </p>
          </div>

          {/* Right now */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(255, 242, 224, 0.06)',
              border: '1px solid rgba(255, 224, 184, 0.14)',
              display: 'grid',
              gap: 6,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#ffb86b' }}>
              Right now
            </div>
            {PROFILE.now.map((item) => (
              <div key={item.label} style={{ fontSize: 12.5, lineHeight: 1.35 }}>
                <strong style={{ color: '#ffe1b6' }}>{item.label}:</strong>{' '}
                <span style={{ opacity: 0.88 }}>{item.text}</span>
              </div>
            ))}
          </div>

          {/* Headline stats */}
          <div style={{ display: 'grid', gap: 7 }}>
            {PROFILE.headlineStats.map((stat) => (
              <div
                key={stat}
                style={{
                  padding: '8px 11px',
                  borderRadius: 10,
                  background: 'rgba(255, 184, 107, 0.14)',
                  border: '1px solid rgba(255, 184, 107, 0.28)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#ffe1b6',
                  textAlign: 'center',
                }}
              >
                {stat}
              </div>
            ))}
          </div>

          {/* Social links (all open in new tab) */}
          <div style={{ display: 'grid', gap: 8 }}>
            {PROFILE.socials.github && (
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                style={SECTION_LINK_STYLE}
              >
                <span>GitHub</span>
                <span style={{ opacity: 0.65 }}>↗</span>
              </a>
            )}
            {PROFILE.socials.linkedin && (
              <a
                href={PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                style={SECTION_LINK_STYLE}
              >
                <span>LinkedIn</span>
                <span style={{ opacity: 0.65 }}>↗</span>
              </a>
            )}
            {PROFILE.socials.x && (
              <a
                href={PROFILE.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                style={SECTION_LINK_STYLE}
              >
                <span>X (Twitter)</span>
                <span style={{ opacity: 0.65 }}>↗</span>
              </a>
            )}
            {PROFILE.socials.email && (
              <a
                href={PROFILE.socials.email}
                target="_blank"
                rel="noopener noreferrer"
                style={SECTION_LINK_STYLE}
              >
                <span>Email</span>
                <span style={{ opacity: 0.65 }}>↗</span>
              </a>
            )}
            {PROFILE.resumeUrl && (
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...SECTION_LINK_STYLE,
                  background: 'linear-gradient(135deg, #ffb86b, #e07b42)',
                  color: '#1b140f',
                  border: 'none',
                  fontWeight: 800,
                }}
              >
                <span>Resume</span>
                <span>↗</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
