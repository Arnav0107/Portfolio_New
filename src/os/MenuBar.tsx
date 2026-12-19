import { useEffect, useState } from 'react';

interface MenuBarProps {
  activeAppName: string;
}

function formatClock(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MenuBar({ activeAppName }: MenuBarProps) {
  const [clock, setClock] = useState(formatClock);

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      style={{
        height: '42px',
        padding: '0 22px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(22, 19, 17, 0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 224, 184, 0.1)',
        color: '#F5EFE6',
        fontSize: '15px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        userSelect: 'none',
        zIndex: 50,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span style={{ fontWeight: 800, fontSize: '17px', color: '#FFB86B' }}></span>
        <span style={{ fontWeight: 700 }}>{activeAppName}</span>
        <span style={{ opacity: 0.75, fontSize: '14px' }}>File</span>
        <span style={{ opacity: 0.75, fontSize: '14px' }}>Edit</span>
        <span style={{ opacity: 0.75, fontSize: '14px' }}>View</span>
        <span style={{ opacity: 0.75, fontSize: '14px' }}>Window</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px' }}>
        {/* Wi-Fi icon */}
        <svg width="18" height="16" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 7c5.5-5 14.5-5 20 0" strokeLinecap="round" />
          <path d="M6 11.5c3.5-3.2 8.5-3.2 12 0" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.5" fill="currentColor" />
        </svg>

        {/* Battery icon */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ opacity: 0.85 }}>94%</span>
          <svg width="25" height="14" viewBox="0 0 28 14" fill="none">
            <rect x="1" y="1" width="22" height="12" rx="3" stroke="currentColor" strokeWidth="1.6" />
            <rect x="3.5" y="3.5" width="16" height="7" rx="1.2" fill="#89CA78" />
            <rect x="24" y="4.5" width="2.5" height="5" rx="1" fill="currentColor" />
          </svg>
        </div>

        <span style={{ fontWeight: 600 }}>{clock}</span>
      </div>
    </div>
  );
}
