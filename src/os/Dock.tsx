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
      if (PROFILE.socials.github) {
        window.open(PROFILE.socials.github, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    if (item.id === 'mail') {
      if (PROFILE.socials.email) {
        window.open(PROFILE.socials.email, '_self');
      }
      return;
    }
    onOpenApp(item.id);
  };

  const visibleItems = DOCK_ITEMS.filter((item) => {
    if (item.id === 'github') return Boolean(PROFILE.socials.github);
    if (item.id === 'mail') return Boolean(PROFILE.socials.email);
    return true;
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '15px',
        padding: '12px 20px',
        borderRadius: '26px',
        background: 'rgba(28, 24, 21, 0.76)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 224, 184, 0.16)',
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
        zIndex: 60,
      }}
    >
      {visibleItems.map((item, idx) => {
        const dist = hoveredIdx === null ? 99 : Math.abs(hoveredIdx - idx);
        const scale = dist === 0 ? 1.3 : dist === 1 ? 1.14 : 1;
        const lift = dist === 0 ? -12 : dist === 1 ? -5 : 0;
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
              width: '68px',
              height: '68px',
              borderRadius: '18px',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              background: item.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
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
                  bottom: '-8px',
                  width: '6px',
                  height: '6px',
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
              height: '50px',
              background: 'rgba(255, 224, 184, 0.2)',
              margin: '0 4px',
            }}
          />
          {minimizedIds.map((winId) => (
            <button
              key={`min-${winId}`}
              type="button"
              title={`Restore ${winId}`}
              onClick={() => onRestoreMinimized(winId)}
              style={{
                width: '58px',
                height: '58px',
                borderRadius: '15px',
                border: '1px solid rgba(255, 224, 184, 0.25)',
                background: 'rgba(255, 240, 220, 0.12)',
                color: '#F5EFE6',
                fontSize: '13px',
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
