import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../../components/Interactive';
import { FEATURES } from '../../config/features';
import {
  getScreenWorldPoseFromMesh,
  useIsCompactViewport,
  type ScreenWorldPose,
} from '../../view/screenFocus';
import { viewStore, useViewStore } from '../../view/viewStore';
import { materials } from '../materials';

const LazyPhoneProfile = lazy(() =>
  import('../../apps/PhoneProfile').then((m) => ({ default: m.PhoneProfile }))
);

let activePhoneScreenMesh: THREE.Mesh | null = null;

export function getPhoneScreenFocusPose(): ScreenWorldPose | null {
  if (!activePhoneScreenMesh) return null;
  return getScreenWorldPoseFromMesh(activePhoneScreenMesh);
}

export const PROP_SCALE = 1.8;

function RgbMushroomLamp({ position }: { position: [number, number, number] }) {
  const lightRef = useRef<THREE.PointLight>(null);

  const shadeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffb088',
        emissive: '#ff9060',
        emissiveIntensity: 1.1,
        roughness: 0.35,
      }),
    []
  );

  useEffect(() => {
    return () => {
      shadeMat.dispose();
    };
  }, [shadeMat]);

  useFrame((state) => {
    const hue = (state.clock.elapsedTime * 0.06 + 0.08) % 1;
    shadeMat.color.setHSL(hue, 0.72, 0.7);
    shadeMat.emissive.setHSL(hue, 0.8, 0.58);
    if (lightRef.current) {
      lightRef.current.color.setHSL(hue, 0.8, 0.68);
    }
  });

  return (
    <group position={position} scale={PROP_SCALE}>
      <mesh position={[0, 0.055, 0]} material={materials.earbudsCase} castShadow>
        <cylinderGeometry args={[0.024, 0.036, 0.11, 32]} />
      </mesh>
      <mesh position={[0, 0.105, 0]} scale={[1, 0.62, 1]} material={shadeMat} castShadow>
        <sphereGeometry args={[0.085, 32, 24]} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 0.08, 0]} intensity={0.45} distance={1.15} decay={2} />
    </group>
  );
}

function DigitalDeskClock({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const gl = useThree((s) => s.gl);
  const lastMinuteRef = useRef(-1);

  const { canvas, texture, mat } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = gl.capabilities.getMaxAnisotropy();
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    const m = new THREE.MeshStandardMaterial({
      map: t,
      emissiveMap: t,
      emissive: '#ffffff',
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    return { canvas: c, texture: t, mat: m };
  }, [gl]);

  useEffect(() => {
    return () => {
      mat.dispose();
      texture.dispose();
    };
  }, [mat, texture]);

  useFrame(() => {
    const now = new Date();
    const minKey = now.getHours() * 60 + now.getMinutes();
    if (minKey === lastMinuteRef.current) return;
    lastMinuteRef.current = minKey;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    ctx.fillStyle = '#12151B';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#FFD294';
    ctx.font = 'bold 138px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${hh}:${mm}`, 256, 134);
    texture.needsUpdate = true;
  });

  return (
    <group position={position} rotation={rotation} scale={PROP_SCALE}>
      <RoundedBox
        args={[0.145, 0.072, 0.048]}
        radius={0.01}
        smoothness={3}
        position={[0, 0.036, 0]}
        material={materials.acDisplay}
        castShadow
      />
      <mesh position={[0, 0.036, 0.025]} material={mat}>
        <planeGeometry args={[0.125, 0.056]} />
      </mesh>
    </group>
  );
}

function RubiksCube({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const stickersRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const inst = stickersRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const paletteHex = ['#E0534A', '#4A90D9', '#5DB86C', '#F2D24B', '#F08E3B', '#F4F1EA'];
    let idx = 0;

    const faces: Array<{ normal: [number, number, number]; rot: [number, number, number] }> = [
      { normal: [0, 1, 0], rot: [-Math.PI / 2, 0, 0] },
      { normal: [0, 0, 1], rot: [0, 0, 0] },
      { normal: [0, 0, -1], rot: [0, Math.PI, 0] },
      { normal: [1, 0, 0], rot: [0, Math.PI / 2, 0] },
      { normal: [-1, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];

    faces.forEach((f, fIdx) => {
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          const offset = 0.0315;
          const u = c * 0.019;
          const v = r * 0.019;
          if (f.normal[1] !== 0) {
            dummy.position.set(u, offset, v);
          } else if (f.normal[2] !== 0) {
            dummy.position.set(u, v, f.normal[2] * offset);
          } else {
            dummy.position.set(f.normal[0] * offset, v, u);
          }
          dummy.rotation.set(...f.rot);
          dummy.updateMatrix();
          inst.setMatrixAt(idx, dummy.matrix);
          color.set(paletteHex[(fIdx + Math.abs(r + c)) % paletteHex.length]);
          inst.setColorAt(idx, color);
          idx++;
        }
      }
    });

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={PROP_SCALE}>
      <RoundedBox
        args={[0.062, 0.062, 0.062]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.031, 0]}
        material={materials.consoleBlack}
        castShadow
      />
      <instancedMesh
        ref={stickersRef}
        args={[undefined, undefined, 45]}
        position={[0, 0.031, 0]}
        material={materials.instancedBookBase}
      >
        <planeGeometry args={[0.0155, 0.0155]} />
      </instancedMesh>
    </group>
  );
}

function GameCasesStack({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const caseMats = [materials.gameCase1, materials.gameCase2, materials.gameCase3];
  return (
    <group position={position} rotation={rotation} scale={PROP_SCALE}>
      {caseMats.map((mat, i) => (
        <RoundedBox
          key={`game-case-${i}`}
          args={[0.125, 0.016, 0.165]}
          radius={0.003}
          smoothness={2}
          position={[i * 0.003, 0.008 + i * 0.0165, 0]}
          rotation={[0, (i - 1) * 0.09, 0]}
          material={mat}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

export function SideTableProps() {
  const { mode } = useViewStore();
  const isCompact = useIsCompactViewport();
  const phoneScreenRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    activePhoneScreenMesh = phoneScreenRef.current;
    return () => {
      activePhoneScreenMesh = null;
    };
  }, []);

  return (
    <group>
      {/* Zone 1 (Z ~ -1.42): Stack of 3 game cases (Camera sits on left side of Zone 1 in Desk.tsx) */}
      <GameCasesStack position={[2.72, 0.92, -1.42]} rotation={[0, 0.15, 0]} />

      {/* Zone 2 (Z ~ -0.82): Phone on stand (click to zoom & unlock phone UI) */}
      <group position={[2.16, 0.92, -0.82]} rotation={[0, 0.72, 0]} scale={PROP_SCALE}>
        <Interactive
          disabled={!FEATURES.phoneProfile || mode === 'focus:phone'}
          hoverLabel={FEATURES.phoneProfile ? 'Open phone' : undefined}
          onClick={() => {
            if (FEATURES.phoneProfile) {
              viewStore.enterFocus('phone');
            }
          }}
        >
          <group>
            <RoundedBox
              args={[0.068, 0.01, 0.064]}
              radius={0.003}
              smoothness={2}
              position={[0, 0.005, 0]}
              material={materials.phoneBody}
              castShadow
            />
            <RoundedBox
              args={[0.062, 0.125, 0.008]}
              radius={0.005}
              smoothness={2}
              position={[0, 0.066, -0.005]}
              rotation={[-0.28, 0, 0]}
              material={materials.phoneBody}
              castShadow
            />
            <mesh
              ref={phoneScreenRef}
              position={[0, 0.066, 0]}
              rotation={[-0.28, 0, 0]}
              material={materials.phoneScreen}
            >
              <planeGeometry args={[0.054, 0.112]} />
            </mesh>
          </group>
        </Interactive>

        {FEATURES.phoneProfile && mode === 'focus:phone' && !isCompact && (
          <Html
            transform
            position={[0, 0.066, 0.002]}
            rotation={[-0.28, 0, 0]}
            scale={0.112 / 21.1}
            occlude={false}
            zIndexRange={[10, 0]}
          >
            <Suspense fallback={null}>
              <LazyPhoneProfile />
            </Suspense>
          </Html>
        )}
      </group>

      {/* Zone 3 (Z ~ -0.14): Notebook + Pen on left, RGB Mushroom Lamp on right */}
      <group position={[2.18, 0.92, -0.14]} rotation={[0, 0.08, 0]} scale={PROP_SCALE}>
        <RoundedBox
          args={[0.15, 0.014, 0.2]}
          radius={0.004}
          smoothness={2}
          position={[0, 0.007, 0]}
          material={materials.notebookCover}
          castShadow
        />
        <RoundedBox
          args={[0.136, 0.01, 0.184]}
          radius={0.002}
          smoothness={2}
          position={[0.003, 0.009, 0]}
          material={materials.notebookPage}
        />
        <mesh
          position={[0.036, 0.02, 0.01]}
          rotation={[Math.PI / 2, 0, 0.25]}
          material={materials.pen1}
          castShadow
        >
          <cylinderGeometry args={[0.005, 0.005, 0.14, 32]} />
        </mesh>
      </group>
      <RgbMushroomLamp position={[2.72, 0.92, -0.14]} />

      {/* Zone 4 (Z ~ +0.26..+0.48): Slim energy-drink can, Game Controller, Digital Desk Clock */}
      <group position={[2.45, 0.92, 0.24]} scale={PROP_SCALE}>
        <mesh position={[0, 0.062, 0]} material={materials.canBody} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.124, 32]} />
        </mesh>
        <mesh position={[0, 0.126, 0]} material={materials.canRim}>
          <cylinderGeometry args={[0.022, 0.024, 0.005, 32]} />
        </mesh>
      </group>

      <group position={[2.16, 0.938, 0.52]} rotation={[0, 0.45, 0]} scale={PROP_SCALE}>
        <RoundedBox
          args={[0.11, 0.022, 0.068]}
          radius={0.009}
          smoothness={3}
          material={materials.consoleWhite}
          castShadow
        />
        <mesh
          position={[-0.048, -0.004, 0.024]}
          rotation={[0.4, 0, 0.25]}
          material={materials.consoleWhite}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.011, 0.056, 32]} />
        </mesh>
        <mesh
          position={[0.048, -0.004, 0.024]}
          rotation={[0.4, 0, -0.25]}
          material={materials.consoleWhite}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.011, 0.056, 32]} />
        </mesh>
        <mesh position={[-0.02, 0.014, 0.01]} material={materials.controllerPad}>
          <cylinderGeometry args={[0.009, 0.009, 0.008, 32]} />
        </mesh>
        <mesh position={[0.02, 0.014, 0.01]} material={materials.controllerPad}>
          <cylinderGeometry args={[0.009, 0.009, 0.008, 32]} />
        </mesh>
        <mesh position={[0.036, 0.013, -0.002]} material={materials.controllerBtnA}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.044, 0.013, -0.01]} material={materials.controllerBtnB}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.028, 0.013, -0.01]} material={materials.controllerBtnX}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.036, 0.013, -0.018]} material={materials.controllerBtnY}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
      </group>

      <DigitalDeskClock position={[2.72, 0.92, 0.48]} rotation={[0, 0.42, 0]} />

      {/* Zone 5 (Z ~ +0.86..+1.38, drawer-unit end): Rubik's Cube, Riser (for Figure), Coaster+Mug, Earbuds */}
      <RubiksCube position={[2.14, 0.92, 0.9]} rotation={[0, 0.42, 0]} />

      <RoundedBox
        args={[0.32, 0.045, 0.32]}
        radius={0.008}
        smoothness={3}
        position={[2.68, 0.9425, 1.08]}
        rotation={[0, 0.65, 0]}
        material={materials.sideRiser}
        castShadow
        receiveShadow
      />

      <group position={[2.14, 0.92, 1.28]} scale={PROP_SCALE}>
        <mesh position={[0, 0.004, 0]} material={materials.coasterWood} receiveShadow>
          <cylinderGeometry args={[0.052, 0.052, 0.008, 32]} />
        </mesh>
        <mesh position={[0, 0.048, 0]} material={materials.mugCeramic} castShadow>
          <cylinderGeometry args={[0.036, 0.034, 0.08, 32]} />
        </mesh>
        <mesh position={[0, 0.087, 0]} material={materials.mugCoffee}>
          <cylinderGeometry args={[0.03, 0.03, 0.003, 32]} />
        </mesh>
        <mesh
          position={[0.036, 0.048, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          material={materials.mugCeramic}
        >
          <torusGeometry args={[0.021, 0.0055, 16, 32, Math.PI]} />
        </mesh>
      </group>

      <RoundedBox
        args={[0.056, 0.024, 0.044]}
        radius={0.01}
        smoothness={3}
        position={[2.44, 0.942, 1.38]}
        rotation={[0, -0.25, 0]}
        scale={PROP_SCALE}
        material={materials.earbudsCase}
        castShadow
      />

      {/* Back-left desk corner: Sticky-note pad, Small framed photo, Concrete-pot succulent */}
      <RoundedBox
        args={[0.078, 0.014, 0.078]}
        radius={0.002}
        smoothness={2}
        position={[-0.7, 0.932, -2.1]}
        rotation={[0, 0.14, 0]}
        scale={PROP_SCALE}
        material={materials.stickyNote}
        castShadow
      />

      <group position={[-1.34, 0.92, -2.08]} rotation={[-0.1, 0.45, 0]} scale={PROP_SCALE * 0.85}>
        <RoundedBox
          args={[0.14, 0.18, 0.016]}
          radius={0.005}
          smoothness={2}
          position={[0, 0.09, 0]}
          material={materials.pictureFrame}
          castShadow
        />
        <mesh position={[0, 0.09, 0.009]} material={materials.pictureMat}>
          <planeGeometry args={[0.11, 0.145]} />
        </mesh>
        <mesh position={[0, 0.09, 0.01]} material={materials.pictureArt}>
          <planeGeometry args={[0.075, 0.1]} />
        </mesh>
      </group>

      <group position={[-1.02, 0.92, -2.1]} scale={PROP_SCALE * 0.85}>
        <mesh position={[0, 0.036, 0]} material={materials.concretePot} castShadow receiveShadow>
          <cylinderGeometry args={[0.048, 0.042, 0.072, 32]} />
        </mesh>
        <mesh position={[0, 0.071, 0]} material={materials.soil}>
          <cylinderGeometry args={[0.042, 0.042, 0.004, 32]} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={`mini-succ-${i}`}
              position={[Math.sin(ang) * 0.022, 0.088, Math.cos(ang) * 0.022]}
              rotation={[0.55, ang, 0]}
              scale={[0.85, 1.35, 0.45]}
              material={i % 2 === 0 ? materials.leafMid : materials.leafLight}
              castShadow
            >
              <sphereGeometry args={[0.018, 32, 24]} />
            </mesh>
          );
        })}
      </group>

      {/* Small round metal pedal bin on floor beside side drawer unit */}
      <group position={[2.45, 0, 1.72]}>
        <mesh position={[0, 0.16, 0]} material={materials.pedalBinBody} castShadow receiveShadow>
          <cylinderGeometry args={[0.125, 0.115, 0.32, 32]} />
        </mesh>
        <mesh position={[0, 0.326, 0]} material={materials.pedalBinLid} castShadow>
          <cylinderGeometry args={[0.128, 0.128, 0.018, 32]} />
        </mesh>
        <RoundedBox
          args={[0.056, 0.014, 0.036]}
          radius={0.004}
          smoothness={2}
          position={[0, 0.018, 0.125]}
          material={materials.pedalBinLid}
          castShadow
        />
      </group>
    </group>
  );
}
