import { useState } from 'react';
import { PROFILE } from '../data/profile';

export type DockAppId = 'finder' | 'projects' | 'music' | 'github' | 'mail';

interface DockProps {
  openWindowIds: string[];
  minimizedIds: string[];
  onOpenApp: (id: DockAppId) => void;
  onRestoreMinimized: (id: string) => void;
}

interface DockItem {
  id: DockAppId;
  label: string;
  bg: string;
  glyph: string;
}

const DOCK_ITEMS: DockItem[] = [
  { id: 'finder', label: 'Finder', bg: 'linear-gradient(135deg, #4B8BE8, #2857A8)', glyph: '📁' },
  { id: 'projects', label: 'Projects', bg: 'linear-gradient(135deg, #E8944B, #B85828)', glyph: '🚀' },
  { id: 'music', label: 'Music', bg: 'linear-gradient(135deg, #3BB86E, #1D7542)', glyph: '🎵' },
  { id: 'github', label: 'GitHub', bg: 'linear-gradient(135deg, #383C45, #1D2025)', glyph: '🐙' },
  { id: 'mail', label: 'Mail', bg: 'linear-gradient(135deg, #62A4E8, #3570B8)', glyph: '✉️' },
];

export function Dock({
  openWindowIds,
  minimizedIds,
  onOpenApp,
  onRestoreMinimized,
}: DockProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const handleClick = (item: DockItem) => {
    if (item.id === 'github') {
      window.open(PROFILE.socials.github, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.id === 'mail') {
      window.open(PROFILE.socials.email, '_self');
      return;
    }
    onOpenApp(item.id);
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '14px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '12px',
        padding: '10px 16px',
        borderRadius: '22px',
        background: 'rgba(28, 24, 21, 0.72)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 224, 184, 0.16)',
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
        zIndex: 60,
      }}
    >
      {DOCK_ITEMS.map((item, idx) => {
        const dist = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
        const scale = dist === 0 ? 1.32 : dist === 1 ? 1.14 : 1;
        const lift = dist === 0 ? -10 : dist === 1 ? -4 : 0;
        const isOpen = openWindowIds.some((w) => w.startsWith(item.id));

        return (
          <button
            key={item.id}
            type="button"
            title={item.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onClick={() => handleClick(item)}
            style={{
              position: 'relative',
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              background: item.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              cursor: 'pointer',
              transform: `translateY(${lift}px) scale(${scale})`,
              transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <span>{item.glyph}</span>
            {isOpen && (
              <span
                style={{
                  position: 'absolute',
                  bottom: '-7px',
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: '#FFB86B',
                }}
              />
            )}
          </button>
        );
      })}

      {minimizedIds.length > 0 && (
        <>
          <div
            style={{
              width: '1px',
              height: '40px',
              background: 'rgba(255, 224, 184, 0.2)',
              margin: '0 2px',
            }}
          />
          {minimizedIds.map((winId) => (
            <button
              key={`min-${winId}`}
              type="button"
              title={`Restore ${winId}`}
              onClick={() => onRestoreMinimized(winId)}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                border: '1px solid rgba(255, 224, 184, 0.25)',
                background: 'rgba(255, 240, 220, 0.12)',
                color: '#F5EFE6',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {winId.slice(0, 4).toUpperCase()}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
