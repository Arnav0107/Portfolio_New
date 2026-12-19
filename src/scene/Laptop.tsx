import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../components/Interactive';
import { FEATURES } from '../config/features';
import { useIntroMaterialMultiplier } from '../intro/useIntroMultiplier';
import {
  getScreenWorldPoseFromMesh,
  useIsCompactViewport,
  type ScreenWorldPose,
} from '../view/screenFocus';
import { viewStore, useViewStore } from '../view/viewStore';
import { materials } from './materials';

const LazyMacDesktop = lazy(() =>
  import('../os/MacDesktop').then((m) => ({ default: m.MacDesktop }))
);

let activeLaptopScreenMesh: THREE.Mesh | null = null;
let activeLaptopLidPivot: THREE.Object3D | null = null;

export function getLaptopScreenFocusPose(): ScreenWorldPose | null {
  if (!activeLaptopScreenMesh) return null;
  return getScreenWorldPoseFromMesh(activeLaptopScreenMesh, activeLaptopLidPivot, OPEN_ROT_X);
}

const KEY_ROWS = 4;
const KEY_COLS = 12;
const KEY_COUNT = KEY_ROWS * KEY_COLS;

const CLOSED_ROT_X = Math.PI / 2 - 0.03; // Closed flat over keyboard deck
const OPEN_ROT_X = -THREE.MathUtils.degToRad(15); // ~105 deg open from closed
const HINGE_DURATION = 0.9;

function easeOutBack(t: number): number {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function Laptop() {
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const lidRef = useRef<THREE.Group>(null);
  const screenMeshRef = useRef<THREE.Mesh>(null);
  const { mode, laptopOpen } = useViewStore();
  const isCompact = useIsCompactViewport();

  useEffect(() => {
    activeLaptopScreenMesh = screenMeshRef.current;
    activeLaptopLidPivot = lidRef.current;
    return () => {
      activeLaptopScreenMesh = null;
      activeLaptopLidPivot = null;
    };
  }, []);

  const animRef = useRef({
    targetOpen: laptopOpen,
    progress: laptopOpen ? 1 : 0,
    active: false,
    elapsed: 0,
    startProgress: laptopOpen ? 1 : 0,
  });

  const macShellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#D5D9DF',
        metalness: 0.9,
        roughness: 0.25,
        envMapIntensity: 1.15,
      }),
    []
  );

  const darkScreenMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0D1016',
        emissive: '#141B26',
        emissiveIntensity: 0.25,
        roughness: 0.14,
        metalness: 0.1,
      }),
    []
  );

  const speakerGrilleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3A3E45',
        roughness: 0.8,
        metalness: 0.25,
      }),
    []
  );

  useIntroMaterialMultiplier(darkScreenMat, 0.25, 'screens');

  useEffect(() => {
    return () => {
      macShellMat.dispose();
      darkScreenMat.dispose();
      speakerGrilleMat.dispose();
    };
  }, [macShellMat, darkScreenMat, speakerGrilleMat]);

  useEffect(() => {
    const anim = animRef.current;
    if (anim.targetOpen === laptopOpen) return;
    anim.targetOpen = laptopOpen;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      anim.progress = laptopOpen ? 1 : 0;
      anim.active = false;
      if (lidRef.current) {
        lidRef.current.rotation.x = laptopOpen ? OPEN_ROT_X : CLOSED_ROT_X;
      }
      return;
    }

    anim.startProgress = anim.progress;
    anim.elapsed = 0;
    anim.active = true;
  }, [laptopOpen]);

  useLayoutEffect(() => {
    const inst = keysRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let r = 0; r < KEY_ROWS; r++) {
      for (let c = 0; c < KEY_COLS; c++) {
        const x = (c - (KEY_COLS - 1) / 2) * 0.039;
        const z = -0.05 + (r - (KEY_ROWS - 1) / 2) * 0.04;
        dummy.position.set(x, 0.0235, z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    const lid = lidRef.current;
    const anim = animRef.current;
    if (!lid || !anim.active) return;

    anim.elapsed += delta;
    const t = Math.min(1, anim.elapsed / HINGE_DURATION);

    if (anim.targetOpen) {
      const eased = easeOutBack(t);
      anim.progress = THREE.MathUtils.lerp(anim.startProgress, 1, eased);
    } else {
      const eased = easeInOutCubic(t);
      anim.progress = THREE.MathUtils.lerp(anim.startProgress, 0, eased);
    }

    lid.rotation.x = THREE.MathUtils.lerp(CLOSED_ROT_X, OPEN_ROT_X, anim.progress);

    if (t >= 1) {
      anim.progress = anim.targetOpen ? 1 : 0;
      anim.active = false;
      lid.rotation.x = anim.targetOpen ? OPEN_ROT_X : CLOSED_ROT_X;
    }
  });

  const handleClick = () => {
    if (mode === 'idle' || mode === 'seated') {
      if (FEATURES.seat) {
        viewStore.enterLaptopFocus();
      } else {
        viewStore.toggleLaptopOpen();
      }
    }
  };

  return (
    <group position={[0.52, 0.932, -2.3]} rotation={[0, 0.22, 0]}>
      <Interactive
        hoverLabel={
          mode === 'idle' || mode === 'seated' ? 'Focus MacBook' : undefined
        }
        hoverScale={1.02}
        disabled={mode !== 'idle' && mode !== 'seated'}
        onClick={handleClick}
      >
        <group>
          {/* MacBook Pro silver aluminium unibody base */}
          <RoundedBox
            args={[0.64, 0.022, 0.45]}
            radius={0.01}
            smoothness={4}
            position={[0, 0.011, 0]}
            material={macShellMat}
            castShadow
            receiveShadow
          />

          {/* Recessed black keyboard well */}
          <mesh position={[0, 0.0205, -0.05]} material={materials.laptopKeyboardWell}>
            <boxGeometry args={[0.49, 0.004, 0.18]} />
          </mesh>

          {/* Black keys with visible gaps */}
          <instancedMesh
            ref={keysRef}
            args={[undefined, undefined, KEY_COUNT]}
            material={materials.laptopKeycap}
          >
            <boxGeometry args={[0.032, 0.005, 0.032]} />
          </instancedMesh>

          {/* Left & right speaker grille strips */}
          {([-0.278, 0.278] as const).map((x, idx) => (
            <mesh key={`mac-spk-${idx}`} position={[x, 0.0222, -0.05]} material={speakerGrilleMat}>
              <boxGeometry args={[0.038, 0.0015, 0.175]} />
            </mesh>
          ))}

          {/* Wide Force-Touch trackpad */}
          <RoundedBox
            args={[0.22, 0.006, 0.125]}
            radius={0.0025}
            smoothness={3}
            position={[0, 0.02, 0.128]}
            material={materials.laptopBody}
          />

          {/* Hinged MacBook Pro lid (closed by default, blank polished aluminum outer shell) */}
          <group ref={lidRef} position={[0, 0.022, -0.214]} rotation={[CLOSED_ROT_X, 0, 0]}>
            <RoundedBox
              args={[0.64, 0.41, 0.012]}
              radius={0.005}
              smoothness={4}
              position={[0, 0.205, -0.006]}
              material={macShellMat}
              castShadow
              receiveShadow
            />

            {/* Thin black display bezel */}
            <RoundedBox
              args={[0.62, 0.39, 0.005]}
              radius={0.003}
              smoothness={3}
              position={[0, 0.205, 0.001]}
              material={materials.laptopBezel}
            />

            {/* Dark screen plane */}
            <mesh ref={screenMeshRef} position={[0, 0.205, 0.004]} material={darkScreenMat}>
              <planeGeometry args={[0.58, 0.362]} />
            </mesh>

            {/* Lazy-loaded 1440x900 macOS desktop canvas mounted only when seated/focused (desktop) */}
            {FEATURES.macOS &&
              laptopOpen &&
              (mode === 'seated' || (mode === 'focus:laptop' && !isCompact)) && (
                <Html
                  transform
                  position={[0, 0.205, 0.005]}
                  scale={0.58 / 36}
                  occlude={false}
                  zIndexRange={[10, 0]}
                >
                  <Suspense fallback={null}>
                    <LazyMacDesktop />
                  </Suspense>
                </Html>
              )}

            {/* Camera notch at top center */}
            <RoundedBox
              args={[0.078, 0.018, 0.004]}
              radius={0.002}
              smoothness={2}
              position={[0, 0.382, 0.005]}
              material={materials.laptopBezel}
            />
          </group>
        </group>
      </Interactive>
    </group>
  );
}
