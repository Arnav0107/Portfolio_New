import { useEffect, useMemo, useRef, useState } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../components/Interactive';
import { FEATURES } from '../config/features';
import { PROFILE } from '../data/profile';
import { getScreenWorldPoseFromMesh, type ScreenWorldPose } from '../view/screenFocus';
import { viewStore, useViewStore } from '../view/viewStore';
import { materials } from './materials';

interface MedalSpec {
  id: string;
  numeral: string;
  subtitle: string;
  tooltip: string;
  ribbonHex: string;
  x: number;
}

const MEDALS: MedalSpec[] = [
  {
    id: 'medal-17',
    numeral: '17',
    subtitle: 'CLEANVERSE RWA',
    tooltip: '17th overall worldwide · Cleanverse "Trusted Assets" Hackathon (RWA track)',
    ribbonHex: '#2b4470',
    x: -0.24,
  },
  {
    id: 'medal-11',
    numeral: '11',
    subtitle: 'BUILDATHON IDEA',
    tooltip: '11th of 400+ teams · National Buildathon 2026 (Idea Submission)',
    ribbonHex: '#8a2e34',
    x: 0,
  },
  {
    id: 'medal-19',
    numeral: '19',
    subtitle: 'BUILDATHON DEV',
    tooltip: '19th rank · National Buildathon 2026 (Development Submission)',
    ribbonHex: '#22615f',
    x: 0.24,
  },
];

let activeMedalsFocusMesh: THREE.Mesh | null = null;

export function getMedalsFocusPose(): ScreenWorldPose | null {
  if (!activeMedalsFocusMesh) return null;
  return getScreenWorldPoseFromMesh(activeMedalsFocusMesh);
}

function createEngravedMedalTexture(
  numeral: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#c89b49';
    ctx.fillRect(0, 0, 512, 512);

    // Outer engraved concentric ring
    ctx.strokeStyle = '#75531e';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 214, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#edd08d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(256, 256, 192, 0, Math.PI * 2);
    ctx.stroke();

    // Engraved large rank numeral
    ctx.fillStyle = '#4e340f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 170px Georgia, "Times New Roman", serif';
    ctx.fillText(numeral, 256, 238);

    // Small engraved event label
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillStyle = '#5c3f14';
    ctx.fillText(subtitle, 256, 360);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createPlaqueTexture(name: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#c59746';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#6c4d1b';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 108);
    ctx.fillStyle = '#3b260b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${name.toUpperCase()} · HONORS`, 256, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Mounted on the left wall free spot between Shelf (Z <= -2.34) and Curtains (Z >= -0.82),
 * over open floor (X ∈ [-3.00, -1.55]): position [-2.98, 1.94, -1.58], facing +X.
 */
export function Medals() {
  const { mode } = useViewStore();
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const medalPivotRefs = useRef<Array<THREE.Group | null>>([]);
  const focusQuadRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    activeMedalsFocusMesh = focusQuadRef.current;
    return () => {
      activeMedalsFocusMesh = null;
    };
  }, []);

  const plaqueTex = useMemo(
    () => createPlaqueTexture(PROFILE.name, maxAnisotropy),
    [maxAnisotropy]
  );
  const medalTextures = useMemo(
    () =>
      MEDALS.map((m) => createEngravedMedalTexture(m.numeral, m.subtitle, maxAnisotropy)),
    [maxAnisotropy]
  );

  // One uniform brushed brass finish for all 3 medals (no podium gold/silver/bronze)
  const brassBodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c79a4b',
        metalness: 0.85,
        roughness: 0.28,
      }),
    []
  );
  const plaqueMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        metalness: 0.82,
        roughness: 0.3,
      }),
    [plaqueTex]
  );
  const medalFaceMats = useMemo(
    () =>
      medalTextures.map(
        (tex) =>
          new THREE.MeshStandardMaterial({
            map: tex,
            metalness: 0.82,
            roughness: 0.3,
          })
      ),
    [medalTextures]
  );
  const ribbonMats = useMemo(
    () =>
      MEDALS.map(
        (m) =>
          new THREE.MeshStandardMaterial({
            color: m.ribbonHex,
            roughness: 0.85,
            metalness: 0.05,
          })
      ),
    []
  );

  useEffect(() => {
    return () => {
      brassBodyMat.dispose();
      plaqueMat.dispose();
      plaqueTex.dispose();
      medalFaceMats.forEach((m) => m.dispose());
      medalTextures.forEach((t) => t.dispose());
      ribbonMats.forEach((m) => m.dispose());
    };
  }, [brassBodyMat, plaqueMat, plaqueTex, medalFaceMats, medalTextures, ribbonMats]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    MEDALS.forEach((_, idx) => {
      const piv = medalPivotRefs.current[idx];
      if (!piv) return;
      const isHovered = hoveredIdx === idx;
      const amp = isHovered ? 0.075 : 0.022;
      const freq = isHovered ? 3.2 : 1.15;
      const targetRotZ = Math.sin(t * freq + idx * 1.4) * amp;
      piv.rotation.z = THREE.MathUtils.lerp(piv.rotation.z, targetRotZ, 0.12);
    });
  });

  const activeHoverLabel =
    hoveredIdx !== null ? MEDALS[hoveredIdx].tooltip : 'View medals & achievements';

  return (
    <group position={[-2.98, 1.94, -1.58]} rotation={[0, Math.PI / 2, 0]}>
      {/* Hidden focus quad covering the rack + medals for CameraRig focusOnQuad */}
      <mesh ref={focusQuadRef} position={[0, -0.15, 0.04]} visible={false}>
        <planeGeometry args={[0.92, 0.58]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Soft local accent light so brass engravings catch highlights cleanly */}
      <pointLight
        position={[0, 0.12, 0.34]}
        intensity={0.28}
        distance={1.3}
        decay={2}
        color="#ffe2b4"
      />

      <Interactive
        disabled={!FEATURES.medals || mode === 'focus:medals'}
        hoverLabel={FEATURES.medals ? activeHoverLabel : undefined}
        hoverScale={1.015}
        onClick={() => {
          if (FEATURES.medals) {
            viewStore.enterFocus('medals');
          }
        }}
      >
        <group>
          {/* Wooden hanging bar */}
          <RoundedBox
            args={[0.78, 0.056, 0.036]}
            radius={0.008}
            smoothness={3}
            material={materials.walnutDark}
            castShadow
            receiveShadow
          />

          {/* Tiny brass name plaque */}
          <mesh position={[0, 0.003, 0.02]} material={plaqueMat}>
            <planeGeometry args={[0.21, 0.034]} />
          </mesh>

          {/* 3 brass peg hooks + swinging ribbon medals */}
          {MEDALS.map((medal, idx) => (
            <group
              key={medal.id}
              position={[medal.x, -0.018, 0.024]}
              onPointerOver={() => setHoveredIdx(idx)}
              onPointerOut={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
            >
              {/* Hook peg */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={brassBodyMat} castShadow>
                <cylinderGeometry args={[0.008, 0.008, 0.028, 32]} />
              </mesh>

              {/* Swinging ribbon + engraved brass disc */}
              <group
                ref={(el) => {
                  medalPivotRefs.current[idx] = el;
                }}
              >
                {/* Ribbon */}
                <mesh position={[0, -0.105, 0.006]} material={ribbonMats[idx]} castShadow>
                  <boxGeometry args={[0.044, 0.21, 0.006]} />
                </mesh>
                {/* Brass suspension ring */}
                <mesh position={[0, -0.212, 0.008]} material={brassBodyMat}>
                  <torusGeometry args={[0.014, 0.0035, 16, 32]} />
                </mesh>
                {/* Uniform brass medal body */}
                <mesh
                  position={[0, -0.285, 0.008]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={brassBodyMat}
                  castShadow
                  receiveShadow
                >
                  <cylinderGeometry args={[0.068, 0.068, 0.012, 32]} />
                </mesh>
                {/* Engraved front disc */}
                <mesh position={[0, -0.285, 0.015]} material={medalFaceMats[idx]}>
                  <circleGeometry args={[0.064, 32]} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </Interactive>
    </group>
  );
}
