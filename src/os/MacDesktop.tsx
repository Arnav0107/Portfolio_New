import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { CertificateItem } from '../data/certificates';
import { CERTIFICATES } from '../data/certificates';
import { PROFILE } from '../data/profile';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { viewStore, useViewStore } from '../view/viewStore';
import { Dock, type DockAppId } from './Dock';
import {
  AboutMeApp,
  CertificatePreviewApp,
  FinderApp,
  OpenSourceList,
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

type DesktopIconAction =
  | { kind: 'finder'; section: FinderSection }
  | { kind: 'open-source' }
  | { kind: 'about' };

interface DesktopIconDef {
  id: string;
  label: string;
  glyph: string;
  action: DesktopIconAction;
}

const DESKTOP_ICONS: DesktopIconDef[] = [
  { id: 'projects', label: 'Projects', glyph: '📁', action: { kind: 'finder', section: 'projects' } },
  { id: 'open-source', label: 'Open Source', glyph: '🌍', action: { kind: 'open-source' } },
  { id: 'certificates', label: 'Certificates', glyph: '📁', action: { kind: 'finder', section: 'certificates' } },
  { id: 'achievements', label: 'Achievements', glyph: '📁', action: { kind: 'finder', section: 'achievements' } },
  { id: 'skills', label: 'Skills', glyph: '📁', action: { kind: 'finder', section: 'skills' } },
  { id: 'about-me', label: 'About Me.txt', glyph: '📝', action: { kind: 'about' } },
  { id: 'resume', label: 'Resume.pdf', glyph: '📄', action: { kind: 'finder', section: 'resume' } },
];

type WindowPayload =
  | { kind: 'finder'; section: FinderSection }
  | { kind: 'open-source' }
  | { kind: 'about' }
  | { kind: 'project'; project: ProjectItem }
  | { kind: 'certificate'; cert: CertificateItem }
  | { kind: 'music' };

interface ManagedWindow {
  frame: MacWindowState;
  payload: WindowPayload;
}

export function MacDesktop() {
  const { pendingProjectId, pendingCertificateId } = useViewStore();
  const [booting, setBooting] = useState(true);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [topZ, setTopZ] = useState(12);
  const [windows, setWindows] = useState<ManagedWindow[]>([
    {
      frame: {
        id: 'finder-projects',
        title: 'Finder — Projects',
        x: 190,
        y: 108,
        width: 940,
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
    (id: string, title: string, payload: WindowPayload, size = { w: 940, h: 600 }) => {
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
        const centeredX = Math.round((SCREEN_W - size.w) / 2) + offset - 40;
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

  const openProjectById = useCallback(
    (projectId: string) => {
      const proj = PROJECTS.find((p) => p.id === projectId);
      if (!proj) return;
      openOrFocusWindow(
        `project-${proj.id}`,
        proj.title,
        { kind: 'project', project: proj },
        { w: 660, h: 520 }
      );
    },
    [openOrFocusWindow]
  );

  useEffect(() => {
    if (!pendingProjectId && !pendingCertificateId) return;
    const { projectId, certificateId } = viewStore.consumePendingOsTarget();
    if (projectId) {
      openProjectById(projectId);
    }
    if (certificateId) {
      const cert = CERTIFICATES.find((c) => c.id === certificateId);
      if (cert) {
        openOrFocusWindow(
          `cert-${cert.id}`,
          cert.title,
          { kind: 'certificate', cert },
          { w: 560, h: 460 }
        );
      }
    }
  }, [openOrFocusWindow, openProjectById, pendingCertificateId, pendingProjectId]);

  const handleDesktopDoubleClick = (icon: DesktopIconDef) => {
    if (icon.action.kind === 'open-source') {
      openOrFocusWindow('open-source', 'Open Source', { kind: 'open-source' }, { w: 780, h: 560 });
    } else if (icon.action.kind === 'about') {
      openOrFocusWindow('about-me', 'About Me.txt', { kind: 'about' }, { w: 640, h: 480 });
    } else {
      openOrFocusWindow(`finder-${icon.action.section}`, `Finder — ${icon.label}`, {
        kind: 'finder',
        section: icon.action.section,
      });
    }
  };

  const handleDockApp = (id: DockAppId) => {
    if (id === 'finder' || id === 'projects') {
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

      {/* Subtle ambient wallpaper glow layer */}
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

      {/* Top-right desktop stats widget */}
      <aside
        aria-label="Highlight stats"
        style={{
          position: 'absolute',
          top: `${MENU_H + 18}px`,
          right: '24px',
          width: '286px',
          padding: '13px 15px',
          borderRadius: '14px',
          background: 'rgba(24, 20, 18, 0.72)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: '1px solid rgba(255, 224, 184, 0.18)',
          boxShadow: '0 12px 28px rgba(0, 0, 0, 0.35)',
          color: '#F5EFE6',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          zIndex: 6,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: '#FFB86B',
            marginBottom: '8px',
          }}
        >
          Highlights · {PROFILE.name}
        </div>
        <div style={{ display: 'grid', gap: '7px' }}>
          {PROFILE.headlineStats.map((stat) => (
            <div
              key={stat}
              style={{
                fontSize: '13px',
                fontWeight: 600,
                padding: '7px 10px',
                borderRadius: '8px',
                background: 'rgba(255, 184, 107, 0.12)',
                border: '1px solid rgba(255, 184, 107, 0.22)',
                color: '#F7E7CE',
              }}
            >
              {stat}
            </div>
          ))}
        </div>
      </aside>

      {/* Desktop folder icons column (below top-right stats widget, 2 neat columns if tall) */}
      <div
        style={{
          position: 'absolute',
          top: `${MENU_H + 158}px`,
          right: '24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 114px)',
          gap: '12px',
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
                handleDesktopDoubleClick(icon);
              }}
              style={{
                width: '114px',
                padding: '9px 6px',
                borderRadius: '12px',
                border: selected
                  ? '1px solid rgba(255, 184, 107, 0.55)'
                  : '1px solid transparent',
                background: selected ? 'rgba(255, 184, 107, 0.18)' : 'transparent',
                color: '#F5EFE6',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              <span style={{ fontSize: '40px', lineHeight: 1 }}>{icon.glyph}</span>
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 600,
                  textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                  textAlign: 'center',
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
                  { w: 660, h: 520 }
                )
              }
              onOpenProjectById={openProjectById}
              onOpenCertificatePreview={(cert) =>
                openOrFocusWindow(
                  `cert-${cert.id}`,
                  cert.title,
                  { kind: 'certificate', cert },
                  { w: 560, h: 460 }
                )
              }
            />
          )}
          {payload.kind === 'open-source' && (
            <div style={{ padding: '20px 24px', overflow: 'auto', height: '100%', boxSizing: 'border-box' }}>
              <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }}>
                Open Source Contributions
              </h2>
              <OpenSourceList />
            </div>
          )}
          {payload.kind === 'about' && <AboutMeApp />}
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
