import { PROFILE } from '../data/profile';

const LINK_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '11px 14px',
  borderRadius: 12,
  background: 'rgba(255, 248, 238, 0.08)',
  border: '1px solid rgba(255, 224, 186, 0.16)',
  color: '#f8f2e8',
  textDecoration: 'none',
  fontSize: 13.5,
  fontWeight: 600,
};

export function PhoneProfile() {
  return (
    <div
      style={{
        width: 320,
        height: 660,
        boxSizing: 'border-box',
        borderRadius: 28,
        background: 'linear-gradient(180deg, #1b1715 0%, #2b231e 52%, #181412 100%)',
        color: '#f8f2e8',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: '22px 18px 20px',
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'auto',
        userSelect: 'none',
        overflowY: 'auto',
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Dynamic island / status bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 11,
          opacity: 0.72,
          marginBottom: 18,
          padding: '0 4px',
        }}
      >
        <span>9:41</span>
        <div
          style={{
            width: 72,
            height: 16,
            borderRadius: 999,
            background: '#080706',
          }}
        />
        <span>5G 100%</span>
      </div>

      {/* Profile identity card */}
      <div style={{ textAlign: 'center', marginBottom: 18 }}>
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
        <div style={{ fontSize: 19, fontWeight: 700, marginTop: 10 }}>{PROFILE.name}</div>
        <div style={{ fontSize: 12.5, color: '#ffb86b', fontWeight: 600, marginTop: 3 }}>
          {PROFILE.tagline}
        </div>
        <p style={{ fontSize: 12, lineHeight: 1.5, opacity: 0.8, margin: '10px 4px 0' }}>
          {PROFILE.bio}
        </p>
      </div>

      {/* Social & resume links */}
      <div style={{ display: 'grid', gap: 9, marginTop: 4 }}>
        <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
          <span>LinkedIn</span>
          <span style={{ opacity: 0.65 }}>↗</span>
        </a>
        <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
          <span>GitHub</span>
          <span style={{ opacity: 0.65 }}>↗</span>
        </a>
        <a href={PROFILE.socials.x} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
          <span>X (Twitter)</span>
          <span style={{ opacity: 0.65 }}>↗</span>
        </a>
        <a href={PROFILE.socials.email} style={LINK_STYLE}>
          <span>Email Me</span>
          <span style={{ opacity: 0.65 }}>✉</span>
        </a>
      </div>

      <a
        href={PROFILE.resumeUrl}
        target={PROFILE.resumeUrl.startsWith('#') ? undefined : '_blank'}
        rel={PROFILE.resumeUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
        style={{
          marginTop: 'auto',
          padding: '12px 14px',
          borderRadius: 14,
          background: 'linear-gradient(135deg, #ffb86b, #e07b42)',
          color: '#1b140f',
          textAlign: 'center',
          textDecoration: 'none',
          fontWeight: 800,
          fontSize: 13.5,
        }}
      >
        Download Resume
      </a>
    </div>
  );
}
