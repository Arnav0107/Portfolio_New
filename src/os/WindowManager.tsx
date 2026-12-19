import { useEffect, useRef, type ReactNode } from 'react';

export interface MacWindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
}

interface WindowFrameProps {
  win: MacWindowState;
  screenWidth: number;
  screenHeight: number;
  menuBarHeight: number;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, w: number, h: number) => void;
  children: ReactNode;
}

const MIN_W = 460;
const MIN_H = 320;

export function WindowFrame({
  win,
  screenWidth,
  screenHeight,
  menuBarHeight,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  children,
}: WindowFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    kind: 'move' | 'resize';
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);

  const measureDesktopScale = () => {
    const desktop = frameRef.current?.closest('[data-mac-desktop]') as HTMLElement | null;
    if (!desktop) return { scaleX: 1, scaleY: 1 };
    const rect = desktop.getBoundingClientRect();
    return {
      scaleX: rect.width > 10 ? rect.width / screenWidth : 1,
      scaleY: rect.height > 10 ? rect.height / screenHeight : 1,
    };
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;

      // Normalize viewport pointer delta into 1440x900 virtual canvas coordinates.
      const dx = (e.clientX - d.startClientX) / d.scaleX;
      const dy = (e.clientY - d.startClientY) / d.scaleY;

      if (d.kind === 'move') {
        const nextX = Math.max(8, Math.min(screenWidth - win.width - 8, d.origX + dx));
        const nextY = Math.max(
          menuBarHeight + 6,
          Math.min(screenHeight - 116, d.origY + dy)
        );
        onMove(win.id, nextX, nextY);
      } else {
        const maxW = screenWidth - d.origX - 10;
        const maxH = screenHeight - d.origY - 112;
        const nextW = Math.max(MIN_W, Math.min(maxW, d.origW + dx));
        const nextH = Math.max(MIN_H, Math.min(maxH, d.origH + dy));
        onResize(win.id, nextW, nextH);
      }
    };

    const onPointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [menuBarHeight, onMove, onResize, screenHeight, screenWidth, win.id, win.width]);

  if (win.minimized) return null;

  const left = win.maximized ? 16 : win.x;
  const top = win.maximized ? menuBarHeight + 10 : win.y;
  const width = win.maximized ? screenWidth - 32 : win.width;
  const height = win.maximized ? screenHeight - menuBarHeight - 124 : win.height;

  return (
    <div
      ref={frameRef}
      onPointerDown={() => onFocus(win.id)}
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height,
        zIndex: win.zIndex,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '14px',
        overflow: 'hidden',
        background: 'rgba(26, 23, 21, 0.9)',
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
        border: '1px solid rgba(255, 224, 184, 0.18)',
        boxShadow: '0 22px 54px rgba(0, 0, 0, 0.55)',
        color: '#F5EFE6',
        fontSize: '15px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        animation: 'macWinOpen 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Title bar (drag handle) */}
      <div
        onPointerDown={(e) => {
          if (win.maximized) return;
          e.stopPropagation();
          onFocus(win.id);
          const { scaleX, scaleY } = measureDesktopScale();
          dragRef.current = {
            kind: 'move',
            startClientX: e.clientX,
            startClientY: e.clientY,
            origX: win.x,
            origY: win.y,
            origW: win.width,
            origH: win.height,
            scaleX,
            scaleY,
          };
        }}
        style={{
          height: '46px',
          padding: '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(38, 33, 29, 0.85)',
          borderBottom: '1px solid rgba(255, 224, 184, 0.1)',
          cursor: win.maximized ? 'default' : 'grab',
          userSelect: 'none',
          flexShrink: 0,
        }}
      >
        {/* Traffic-light buttons */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close window"
            onClick={() => onClose(win.id)}
            style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              border: 'none',
              background: '#FF5F57',
              cursor: 'pointer',
              padding: 0,
            }}
          />
          <button
            type="button"
            aria-label="Minimize window"
            onClick={() => onMinimize(win.id)}
            style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              border: 'none',
              background: '#FEBC2E',
              cursor: 'pointer',
              padding: 0,
            }}
          />
          <button
            type="button"
            aria-label="Zoom window"
            onClick={() => onToggleMaximize(win.id)}
            style={{
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              border: 'none',
              background: '#28C840',
              cursor: 'pointer',
              padding: 0,
            }}
          />
        </div>

        <div style={{ fontSize: '15px', fontWeight: 600, color: '#EAE2D5' }}>{win.title}</div>
        <div style={{ width: '58px' }} />
      </div>

      {/* Window content */}
      <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>{children}</div>

      {/* Bottom-right resize handle */}
      {!win.maximized && (
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            onFocus(win.id);
            const { scaleX, scaleY } = measureDesktopScale();
            dragRef.current = {
              kind: 'resize',
              startClientX: e.clientX,
              startClientY: e.clientY,
              origX: win.x,
              origY: win.y,
              origW: win.width,
              origH: win.height,
              scaleX,
              scaleY,
            };
          }}
          title="Resize"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: '20px',
            height: '20px',
            cursor: 'nwse-resize',
          }}
        />
      )}
    </div>
  );
}
