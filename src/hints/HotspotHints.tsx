import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURES } from '../config/features';
import { SITE } from '../data/site';
import { HOTSPOTS } from '../hotspots';
import { isPrefersReducedMotion, useIntroStore } from '../intro/introStore';
import { useViewStore } from '../view/viewStore';
import { useHintsStore } from './hintsStore';

function createRingSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);

    // Subtle warm radial glow
    const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 58);
    grad.addColorStop(0, 'rgba(255, 217, 160, 0.55)');
    grad.addColorStop(0.55, 'rgba(255, 184, 107, 0.22)');
    grad.addColorStop(1, 'rgba(255, 184, 107, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer ring
    ctx.strokeStyle = 'rgba(255, 232, 198, 0.95)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(64, 64, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Small warm inner center dot
    ctx.fillStyle = '#FFB86B';
    ctx.beginPath();
    ctx.arc(64, 64, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function HotspotHintDots() {
  const { enabled, seen } = useHintsStore();
  const { phase } = useIntroStore();
  const { mode } = useViewStore();
  const spriteRefs = useRef<Array<THREE.Sprite | null>>([]);
  const currentScaleRef = useRef(seen ? 0.11 : 0.22);

  const ringTexture = useMemo(() => createRingSpriteTexture(), []);
  const spriteMaterial = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: ringTexture,
        transparent: true,
        opacity: seen ? 0.6 : 0.92,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ringTexture]
  );

  useEffect(() => {
    return () => {
      spriteMaterial.dispose();
      ringTexture.dispose();
    };
  }, [ringTexture, spriteMaterial]);

  const visible =
    FEATURES.hints && enabled && (!FEATURES.intro || phase === 'done') && mode === 'idle';

  useFrame((state, delta) => {
    if (!visible) return;
    const reduced = isPrefersReducedMotion();
    const targetBase = seen ? 0.11 : 0.22;
    const targetOpacity = seen ? 0.58 : 0.94;
    const alpha = reduced ? 1 : 1 - Math.exp(-8 * delta);

    currentScaleRef.current = THREE.MathUtils.lerp(currentScaleRef.current, targetBase, alpha);
    spriteMaterial.opacity = THREE.MathUtils.lerp(spriteMaterial.opacity, targetOpacity, alpha);

    const t = state.clock.elapsedTime;
    HOTSPOTS.forEach((_, idx) => {
      const sprite = spriteRefs.current[idx];
      if (!sprite) return;
      const pulse = reduced || seen ? 1 : 1 + Math.sin(t * 2.8 + idx * 0.7) * 0.14;
      const s = currentScaleRef.current * pulse;
      sprite.scale.set(s, s, 1);
    });
  });

  if (!visible) return null;

  return (
    <group>
      {HOTSPOTS.map((spot, idx) => (
        <sprite
          key={spot.id}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
          position={spot.anchor}
          material={spriteMaterial}
          raycast={() => null}
        />
      ))}
    </group>
  );
}

export function HotspotHintBanner() {
  const { enabled, seen } = useHintsStore();
  const { phase } = useIntroStore();
  const { mode, hoverLabel, tourActive } = useViewStore();

  if (!FEATURES.hints || !enabled) return null;
  if (FEATURES.intro && phase !== 'done') return null;
  if (mode !== 'idle' || tourActive) return null;

  const show = !seen && !hoverLabel;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '22px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 19,
        pointerEvents: 'none',
        opacity: show ? 1 : 0,
        transition: 'opacity 0.35s ease',
        padding: '7px 15px',
        borderRadius: '999px',
        background: 'rgba(32, 28, 25, 0.82)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 224, 184, 0.18)',
        color: '#EAE1D4',
        fontSize: '13px',
        fontWeight: 600,
        letterSpacing: '0.02em',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
        whiteSpace: 'nowrap',
      }}
    >
      {SITE.hints.explorePrompt}
    </div>
  );
}
