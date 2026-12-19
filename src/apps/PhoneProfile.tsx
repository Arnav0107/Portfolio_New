import { PROFILE } from '../data/profile';

const LINK_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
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
          marginBottom: 16,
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
      <div style={{ textAlign: 'center', marginBottom: 14 }}>
        <img
          src={PROFILE.photo}
          alt={PROFILE.name}
          style={{
            width: 82,
            height: 82,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid rgba(255, 196, 132, 0.5)',
            background: '#2a221d',
          }}
        />
        <div style={{ fontSize: 19, fontWeight: 700, marginTop: 10 }}>{PROFILE.name}</div>
        <div style={{ fontSize: 12, color: '#ffb86b', fontWeight: 600, marginTop: 4, lineHeight: 1.35 }}>
          {PROFILE.tagline}
        </div>
        <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
          {PROFILE.location} · {PROFILE.education}
        </div>
      </div>

      {/* Two headline stats */}
      <div style={{ display: 'grid', gap: 7, marginBottom: 14 }}>
        {PROFILE.headlineStats.map((stat) => (
          <div
            key={stat}
            style={{
              padding: '8px 11px',
              borderRadius: 10,
              background: 'rgba(255, 184, 107, 0.14)',
              border: '1px solid rgba(255, 184, 107, 0.28)',
              fontSize: 11.5,
              fontWeight: 600,
              color: '#ffe1b6',
              textAlign: 'center',
            }}
          >
            {stat}
          </div>
        ))}
      </div>

      {/* Available social links (only render when defined) */}
      <div style={{ display: 'grid', gap: 8 }}>
        {PROFILE.socials.github && (
          <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
            <span>GitHub</span>
            <span style={{ opacity: 0.65 }}>↗</span>
          </a>
        )}
        {PROFILE.socials.x && (
          <a href={PROFILE.socials.x} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
            <span>X (Twitter)</span>
            <span style={{ opacity: 0.65 }}>↗</span>
          </a>
        )}
        {PROFILE.socials.linkedin && (
          <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
            <span>LinkedIn</span>
            <span style={{ opacity: 0.65 }}>↗</span>
          </a>
        )}
        {PROFILE.socials.email && (
          <a href={PROFILE.socials.email} style={LINK_STYLE}>
            <span>Email Me</span>
            <span style={{ opacity: 0.65 }}>✉</span>
          </a>
        )}
      </div>

      {PROFILE.resumeUrl && (
        <a
          href={PROFILE.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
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
      )}
    </div>
  );
}
