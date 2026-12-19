import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { CertificateItem } from '../data/certificates';
import type { ProjectItem } from '../data/projects';
import { Dock, type DockAppId } from './Dock';
import {
  CertificatePreviewApp,
  FinderApp,
  ProjectDetailApp,
  type FinderSection,
} from './MacApps';
import { MenuBar } from './MenuBar';
import { WindowFrame, type MacWindowState } from './WindowManager';

const SCREEN_W = 1440;
const SCREEN_H = 900;
const MENU_H = 42;

const LazyMusicApp = lazy(() =>
  import('../apps/music/MusicApp').then((m) => ({ default: m.MusicApp }))
);

interface DesktopIconDef {
  id: FinderSection;
  label: string;
  glyph: string;
}

const DESKTOP_ICONS: DesktopIconDef[] = [
  { id: 'projects', label: 'Projects', glyph: '📁' },
  { id: 'certificates', label: 'Certificates', glyph: '📁' },
  { id: 'achievements', label: 'Achievements', glyph: '📁' },
  { id: 'skills', label: 'Skills', glyph: '📁' },
  { id: 'resume', label: 'Resume.pdf', glyph: '📄' },
];

type WindowPayload =
  | { kind: 'finder'; section: FinderSection }
  | { kind: 'project'; project: ProjectItem }
  | { kind: 'certificate'; cert: CertificateItem }
  | { kind: 'music' };

interface ManagedWindow {
  frame: MacWindowState;
  payload: WindowPayload;
}

export function MacDesktop() {
  const [booting, setBooting] = useState(true);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(12);
  const [windows, setWindows] = useState<ManagedWindow[]>([
    {
      frame: {
        id: 'finder-projects',
        title: 'Finder — Projects',
        x: 240,
        y: 108,
        width: 960,
        height: 600,
        zIndex: 11,
        minimized: false,
        maximized: false,
      },
      payload: { kind: 'finder', section: 'projects' },
    },
  ]);

  useEffect(() => {
    const id = window.setTimeout(() => setBooting(false), 60);
    return () => window.clearTimeout(id);
  }, []);

  const focusWindow = useCallback((id: string) => {
    setTopZ((prevZ) => {
      const nextZ = prevZ + 1;
      setWindows((prev) =>
        prev.map((w) =>
          w.frame.id === id ? { ...w, frame: { ...w.frame, zIndex: nextZ, minimized: false } } : w
        )
      );
      return nextZ;
    });
  }, []);

  const openOrFocusWindow = useCallback(
    (id: string, title: string, payload: WindowPayload, size = { w: 960, h: 600 }) => {
      setWindows((prev) => {
        const existing = prev.find((w) => w.frame.id === id);
        const nextZ = topZ + 1;
        setTopZ(nextZ);
        if (existing) {
          return prev.map((w) =>
            w.frame.id === id
              ? { ...w, frame: { ...w.frame, zIndex: nextZ, minimized: false } }
              : w
          );
        }
        const offset = ((prev.length % 5) - 1) * 28;
        const centeredX = Math.round((SCREEN_W - size.w) / 2) + offset;
        const centeredY = Math.round((SCREEN_H - size.h - 70) / 2) + Math.round(offset * 0.7);
        return [
          ...prev,
          {
            frame: {
              id,
              title,
              x: Math.max(16, Math.min(SCREEN_W - size.w - 24, centeredX)),
              y: Math.max(MENU_H + 10, Math.min(SCREEN_H - size.h - 112, centeredY)),
              width: size.w,
              height: size.h,
              zIndex: nextZ,
              minimized: false,
              maximized: false,
            },
            payload,
          },
        ];
      });
    },
    [topZ]
  );

  const handleDockApp = (id: DockAppId) => {
    if (id === 'finder') {
      openOrFocusWindow('finder-projects', 'Finder — Projects', {
        kind: 'finder',
        section: 'projects',
      });
    } else if (id === 'projects') {
      openOrFocusWindow('finder-projects', 'Finder — Projects', {
        kind: 'finder',
        section: 'projects',
      });
    } else if (id === 'music') {
      openOrFocusWindow('music-player', 'Music', { kind: 'music' }, { w: 760, h: 510 });
    }
  };

  const activeWindow = windows
    .filter((w) => !w.frame.minimized)
    .sort((a, b) => b.frame.zIndex - a.frame.zIndex)[0];

  return (
    <div
      data-mac-desktop="true"
      onPointerDown={() => setSelectedIcon(null)}
      style={{
        width: `${SCREEN_W}px`,
        height: `${SCREEN_H}px`,
        position: 'relative',
        overflow: 'hidden',
        fontSize: '15px',
        background:
          'radial-gradient(circle at 22% 24%, #44332A 0%, #27211E 48%, #151417 100%)',
        userSelect: 'none',
      }}
    >
      <style>{`
        @keyframes macWinOpen {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Subtle ambient wallpaper noise / warm glow layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 78% 72%, rgba(255, 184, 107, 0.14), transparent 52%)',
          pointerEvents: 'none',
        }}
      />

      <MenuBar activeAppName={activeWindow?.frame.title.split(' — ')[0] ?? 'Finder'} />

      {/* Desktop folder icons */}
      <div
        style={{
          position: 'absolute',
          top: `${MENU_H + 26}px`,
          right: '26px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          zIndex: 5,
        }}
      >
        {DESKTOP_ICONS.map((icon) => {
          const selected = selectedIcon === icon.id;
          return (
            <button
              key={icon.id}
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedIcon(icon.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openOrFocusWindow(`finder-${icon.id}`, `Finder — ${icon.label}`, {
                  kind: 'finder',
                  section: icon.id,
                });
              }}
              style={{
                width: '108px',
                padding: '10px 8px',
                borderRadius: '12px',
                border: selected
                  ? '1px solid rgba(255, 184, 107, 0.55)'
                  : '1px solid transparent',
                background: selected ? 'rgba(255, 184, 107, 0.18)' : 'transparent',
                color: '#F5EFE6',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '7px',
                cursor: 'pointer',
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              <span style={{ fontSize: '44px', lineHeight: 1 }}>{icon.glyph}</span>
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                }}
              >
                {icon.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Managed windows */}
      {windows.map(({ frame, payload }) => (
        <WindowFrame
          key={frame.id}
          win={frame}
          screenWidth={SCREEN_W}
          screenHeight={SCREEN_H}
          menuBarHeight={MENU_H}
          onFocus={focusWindow}
          onClose={(id) => setWindows((prev) => prev.filter((w) => w.frame.id !== id))}
          onMinimize={(id) =>
            setWindows((prev) =>
              prev.map((w) =>
                w.frame.id === id ? { ...w, frame: { ...w.frame, minimized: true } } : w
              )
            )
          }
          onToggleMaximize={(id) =>
            setWindows((prev) =>
              prev.map((w) =>
                w.frame.id === id
                  ? { ...w, frame: { ...w.frame, maximized: !w.frame.maximized } }
                  : w
              )
            )
          }
          onMove={(id, x, y) =>
            setWindows((prev) =>
              prev.map((w) => (w.frame.id === id ? { ...w, frame: { ...w.frame, x, y } } : w))
            )
          }
          onResize={(id, width, height) =>
            setWindows((prev) =>
              prev.map((w) =>
                w.frame.id === id ? { ...w, frame: { ...w.frame, width, height } } : w
              )
            )
          }
        >
          {payload.kind === 'finder' && (
            <FinderApp
              initialSection={payload.section}
              onOpenProjectDetail={(proj) =>
                openOrFocusWindow(
                  `project-${proj.id}`,
                  proj.title,
                  { kind: 'project', project: proj },
                  { w: 620, h: 520 }
                )
              }
              onOpenCertificatePreview={(cert) =>
                openOrFocusWindow(
                  `cert-${cert.title}`,
                  cert.title,
                  { kind: 'certificate', cert },
                  { w: 560, h: 460 }
                )
              }
            />
          )}
          {payload.kind === 'project' && <ProjectDetailApp project={payload.project} />}
          {payload.kind === 'certificate' && <CertificatePreviewApp cert={payload.cert} />}
          {payload.kind === 'music' && (
            <Suspense
              fallback={
                <div style={{ padding: '24px', color: '#C8BCAE', fontSize: '13px' }}>
                  Loading Music...
                </div>
              }
            >
              <LazyMusicApp />
            </Suspense>
          )}
        </WindowFrame>
      ))}

      <Dock
        openWindowIds={windows.map((w) => w.frame.id)}
        minimizedIds={windows.filter((w) => w.frame.minimized).map((w) => w.frame.id)}
        onOpenApp={handleDockApp}
        onRestoreMinimized={focusWindow}
      />

      {/* 0.8s black -> wallpaper boot fade */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: '#08090c',
          opacity: booting ? 1 : 0,
          transition: 'opacity 0.8s ease-out',
          pointerEvents: 'none',
          zIndex: 90,
        }}
      />
    </div>
  );
}

export default MacDesktop;
