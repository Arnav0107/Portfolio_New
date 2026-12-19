import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURES } from '../config/features';
import { useIntroStore } from '../intro/introStore';
import { palette } from '../theme/palette';
import { viewStore } from '../view/viewStore';

interface InteractiveProps {
  children: ReactNode;
  onClick?: () => void;
  hoverLabel?: string;
  disabled?: boolean;
  hoverEmissive?: string;
  hoverEmissiveIntensity?: number;
  hoverScale?: number;
}

interface MaterialPair {
  original: THREE.Material | THREE.Material[];
  highlighted: THREE.Material | THREE.Material[];
}

function createHighlightedMaterial(
  mat: THREE.Material,
  emissiveColor: THREE.Color,
  intensity: number
): THREE.Material {
  const cloned = mat.clone();
  if (
    cloned instanceof THREE.MeshStandardMaterial ||
    cloned instanceof THREE.MeshPhysicalMaterial
  ) {
    cloned.emissive = cloned.emissive.clone().lerp(emissiveColor, 0.75);
    cloned.emissiveIntensity = Math.max(cloned.emissiveIntensity, intensity);
  }
  return cloned;
}

export function Interactive({
  children,
  onClick,
  hoverLabel,
  disabled = false,
  hoverEmissive = palette.interactive.hoverEmissive,
  hoverEmissiveIntensity = 0.3,
  hoverScale = 1.035,
}: InteractiveProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const wasHoveredRef = useRef(false);
  const materialCacheRef = useRef<Map<THREE.Mesh, MaterialPair>>(new Map());
  const gl = useThree((state) => state.gl);
  const { phase: introPhase } = useIntroStore();
  const isBlocked = disabled || (FEATURES.intro && introPhase !== 'done');

  useEffect(() => {
    if (isBlocked) setHovered(false);
  }, [isBlocked]);

  useEffect(() => {
    const canvas = gl.domElement;
    if (hovered && !isBlocked) {
      wasHoveredRef.current = true;
      document.body.dataset.interactiveHover = 'true';
      if (hoverLabel) viewStore.setHoverLabel(hoverLabel);
      if (document.body.dataset.dragging !== 'true') {
        document.body.style.cursor = 'pointer';
        canvas.style.cursor = 'pointer';
      }
    } else if (wasHoveredRef.current) {
      wasHoveredRef.current = false;
      delete document.body.dataset.interactiveHover;
      if (hoverLabel) viewStore.setHoverLabel(null);
      const fallback = document.body.dataset.dragging === 'true' ? 'grabbing' : 'grab';
      document.body.style.cursor = fallback;
      canvas.style.cursor = fallback;
    }

    return () => {
      if (wasHoveredRef.current) {
        wasHoveredRef.current = false;
        delete document.body.dataset.interactiveHover;
        if (hoverLabel) viewStore.setHoverLabel(null);
        const fallback = document.body.dataset.dragging === 'true' ? 'grabbing' : 'grab';
        document.body.style.cursor = fallback;
        canvas.style.cursor = fallback;
      }
    };
  }, [isBlocked, hovered, hoverLabel, gl]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const emissiveColor = new THREE.Color(hoverEmissive);
    const cache = materialCacheRef.current;

    group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;

      let pair = cache.get(obj);
      if (!pair) {
        const original = obj.material;
        const highlighted = Array.isArray(original)
          ? original.map((m) =>
              createHighlightedMaterial(m, emissiveColor, hoverEmissiveIntensity)
            )
          : createHighlightedMaterial(original, emissiveColor, hoverEmissiveIntensity);

        pair = { original, highlighted };
        cache.set(obj, pair);
      }

      obj.material = hovered ? pair.highlighted : pair.original;
    });
  }, [hovered, hoverEmissive, hoverEmissiveIntensity]);

  useEffect(() => {
    const cache = materialCacheRef.current;
    return () => {
      cache.forEach(({ original, highlighted }, mesh) => {
        mesh.material = original;
        if (Array.isArray(highlighted)) {
          highlighted.forEach((m) => m.dispose());
        } else {
          highlighted.dispose();
        }
      });
      cache.clear();
    };
  }, []);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const target = hovered ? hoverScale : 1;
    const alpha = 1 - Math.exp(-12 * delta);
    group.scale.x = THREE.MathUtils.lerp(group.scale.x, target, alpha);
    group.scale.y = THREE.MathUtils.lerp(group.scale.y, target, alpha);
    group.scale.z = THREE.MathUtils.lerp(group.scale.z, target, alpha);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (isBlocked) return;
    e.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (isBlocked) return;
    e.stopPropagation();
    setHovered(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isBlocked) return;
    e.stopPropagation();
    if (e.delta > 4) return;
    onClick?.();
  };

  const handleDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {children}
    </group>
  );
}
