import { useEffect } from 'react';
import { FEATURES } from '../config/features';
import { SITE } from '../data/site';
import { useViewStore } from '../view/viewStore';
import { tourStore, useTourStore } from './tourStore';

export function TourOverlay() {
  const { active, stepIndex, stops } = useTourStore();
  const { transitioning } = useViewStore();

  useEffect(() => {
    if (!FEATURES.tour || !active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        tourStore.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        tourStore.prev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);

  if (!FEATURES.tour || !active) return null;

  const stop = stops[stepIndex];
  if (!stop) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === stops.length - 1;

  const btnStyle: React.CSSProperties = {
    minHeight: '40px',
    padding: '7px 14px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 224, 184, 0.22)',
    background: 'rgba(255, 240, 220, 0.1)',
    color: '#F5EFE6',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  };

  return (
    <aside
      role="region"
      aria-label="Guided tour controls"
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 66,
        width: 'min(540px, calc(100vw - 24px))',
        padding: '14px 16px',
        borderRadius: '16px',
        background: 'rgba(28, 24, 21, 0.9)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1px solid rgba(255, 224, 184, 0.22)',
        color: '#F5EFE6',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFB86B' }}>
          {stop.tourTitle ?? stop.label}
        </div>
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#D6CBB8', fontVariantNumeric: 'tabular-nums' }}>
          {stepIndex + 1} / {stops.length}
        </div>
      </div>

      <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.45, color: '#EAE1D4' }}>
        {stop.description}
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap',
          paddingTop: '2px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            disabled={isFirst || transitioning}
            onClick={() => tourStore.prev()}
            style={{
              ...btnStyle,
              opacity: isFirst || transitioning ? 0.42 : 1,
              cursor: isFirst || transitioning ? 'default' : 'pointer',
            }}
          >
            {SITE.tour.backLabel}
          </button>
          <button
            type="button"
            disabled={transitioning}
            onClick={() => tourStore.next()}
            style={{
              ...btnStyle,
              opacity: transitioning ? 0.55 : 1,
              cursor: transitioning ? 'default' : 'pointer',
            }}
          >
            {isLast ? SITE.tour.exitLabel : SITE.tour.nextLabel}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => tourStore.openCurrent()}
            style={{
              ...btnStyle,
              background: '#FFB86B',
              borderColor: '#FFB86B',
              color: '#1E1A17',
              fontWeight: 700,
            }}
          >
            {SITE.tour.openLabel}
          </button>
          <button
            type="button"
            onClick={() => tourStore.exit()}
            style={btnStyle}
          >
            {SITE.tour.exitLabel}
          </button>
        </div>
      </div>
    </aside>
  );
}
