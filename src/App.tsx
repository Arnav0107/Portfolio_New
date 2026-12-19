import { Component, useCallback, useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURES } from './config/features';
import { HotspotHintBanner, HotspotHintDots } from './hints/HotspotHints';
import { IntroOverlay } from './intro/IntroOverlay';
import { introStore, useIntroStore } from './intro/introStore';
import { DevOgCapture, IntroSceneController } from './intro/useIntroMultiplier';
import { PoolOverlay } from './pool/PoolOverlay';
import { TourOverlay } from './tour/TourOverlay';
import { MiniBar } from './ui/MiniBar';
import { CameraRig } from './view/CameraRig';
import { ViewOverlay } from './view/ViewOverlay';
import { useViewStore } from './view/viewStore';
import { Room } from './scene/Room';
import { ACTIVE_LIGHT_PRESET, LIGHT_PRESETS } from './scene/Lights';
import { POOL_ENABLED } from './scene/pool/constants';

const TARGET = new THREE.Vector3(0, 1.35, 0.55);
const CAMERA_DISTANCE = 18;
const BASE_AZIMUTH = Math.PI / 4;
const BASE_ELEVATION = Math.atan(1 / Math.SQRT2);
const BASE_POLAR = Math.PI / 2 - BASE_ELEVATION;
const MAX_AZIMUTH_DELTA = THREE.MathUtils.degToRad(50);

const INITIAL_COS = Math.cos(BASE_ELEVATION);
const INITIAL_POS: [number, number, number] = [
  TARGET.x + CAMERA_DISTANCE * INITIAL_COS * Math.sin(BASE_AZIMUTH),
  TARGET.y + CAMERA_DISTANCE * Math.sin(BASE_ELEVATION),
  TARGET.z + CAMERA_DISTANCE * INITIAL_COS * Math.cos(BASE_AZIMUTH),
];

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

interface ResetAnimState {
  elapsed: number;
  duration: number;
  startTheta: number;
  startPhi: number;
  startZoom: number;
  targetZoom: number;
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    introStore.setWebglError(error.message || 'WebGL failed to initialize.');
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function CameraController() {
  const { camera, gl, size } = useThree();
  const { mode, transitioning } = useViewStore();
  const { phase: introPhase } = useIntroStore();
  const introLocked = FEATURES.intro && introPhase !== 'done';
  const controlsRef = useRef<OrbitControlsHandle>(null);
  const resetAnimRef = useRef<ResetAnimState | null>(null);
  const defaultZoom = Math.min(size.width / 12.6, size.height / 10.6);
  const controlsLocked = mode !== 'idle' || transitioning || introLocked;
  const attachOrbit = mode !== 'seated' && !(camera instanceof THREE.PerspectiveCamera);

  useEffect(() => {
    if (mode !== 'idle' || transitioning || introLocked) return;
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    camera.zoom = defaultZoom;
    camera.updateProjectionMatrix();
    // Re-fit zoom on viewport resize while idle without fighting exit tweens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultZoom, introLocked]);

  useEffect(() => {
    const canvas = gl.domElement;
    const baseCursor = introLocked
      ? 'default'
      : mode === 'pool'
      ? 'crosshair'
      : mode === 'idle'
      ? 'grab'
      : 'default';
    document.body.style.cursor = baseCursor;
    canvas.style.cursor = baseCursor;

    const handleDoubleClick = () => {
      if (mode !== 'idle' || transitioning || introLocked) return;
      const ortho = camera as THREE.OrthographicCamera;
      const offset = camera.position.clone().sub(TARGET);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      resetAnimRef.current = {
        elapsed: 0,
        duration: 0.8,
        startTheta: spherical.theta,
        startPhi: spherical.phi,
        startZoom: ortho.zoom,
        targetZoom: defaultZoom,
      };
    };

    canvas.addEventListener('dblclick', handleDoubleClick);
    return () => {
      canvas.removeEventListener('dblclick', handleDoubleClick);
      document.body.style.cursor = 'auto';
      canvas.style.cursor = 'auto';
    };
  }, [camera, defaultZoom, gl, introLocked, mode, transitioning]);

  const handleStart = useCallback(() => {
    resetAnimRef.current = null;
    document.body.dataset.dragging = 'true';
    gl.domElement.style.cursor = 'grabbing';
    document.body.style.cursor = 'grabbing';
  }, [gl]);

  const handleEnd = useCallback(() => {
    delete document.body.dataset.dragging;
    const nextCursor = document.body.dataset.interactiveHover === 'true' ? 'pointer' : 'grab';
    gl.domElement.style.cursor = nextCursor;
    document.body.style.cursor = nextCursor;
  }, [gl]);

  useFrame((_, delta) => {
    if (mode !== 'idle' || transitioning || !(camera instanceof THREE.OrthographicCamera)) {
      resetAnimRef.current = null;
      return;
    }
    const anim = resetAnimRef.current;
    const controls = controlsRef.current;
    if (!anim || !controls) return;

    anim.elapsed += delta;
    const t = Math.min(1, anim.elapsed / anim.duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const theta = THREE.MathUtils.lerp(anim.startTheta, BASE_AZIMUTH, ease);
    const phi = THREE.MathUtils.lerp(anim.startPhi, BASE_POLAR, ease);
    const zoom = THREE.MathUtils.lerp(anim.startZoom, anim.targetZoom, ease);

    const ortho = camera as THREE.OrthographicCamera;
    const spherical = new THREE.Spherical(CAMERA_DISTANCE, phi, theta);
    camera.position.setFromSpherical(spherical).add(TARGET);
    ortho.zoom = zoom;
    ortho.updateProjectionMatrix();

    controls.target.copy(TARGET);
    controls.update();

    if (t >= 1) {
      resetAnimRef.current = null;
    }
  });

  if (!attachOrbit) {
    return null;
  }

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!controlsLocked}
      target={[TARGET.x, TARGET.y, TARGET.z]}
      enableRotate
      enableZoom
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      minAzimuthAngle={BASE_AZIMUTH - MAX_AZIMUTH_DELTA}
      maxAzimuthAngle={BASE_AZIMUTH + MAX_AZIMUTH_DELTA}
      minPolarAngle={0.7}
      maxPolarAngle={1.35}
      minZoom={defaultZoom * 0.8}
      maxZoom={defaultZoom * 3.5}
      zoomToCursor
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      onStart={handleStart}
      onEnd={handleEnd}
    />
  );
}

interface AppProps {
  onNavigate?: (path: string) => void;
}

export default function App({ onNavigate }: AppProps) {
  const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];
  const { mode } = useViewStore();
  const { webglSupported, webglError } = useIntroStore();
  const lockTouch = mode !== 'idle';

  const navigateList = useCallback(
    (path: string) => {
      if (onNavigate) {
        onNavigate(path);
        return;
      }
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    },
    [onNavigate]
  );

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        touchAction: lockTouch ? 'none' : 'auto',
        background: `linear-gradient(180deg, ${preset.backgroundTop} 0%, ${preset.backgroundBottom} 100%)`,
      }}
    >
      {webglSupported && !webglError && (
        <WebGLErrorBoundary>
          <Canvas
            orthographic
            shadows={{ type: THREE.PCFShadowMap }}
            dpr={[1, 2]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: preset.toneMappingExposure,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
            camera={{ position: INITIAL_POS, zoom: 75, near: 0.1, far: 100 }}
          >
            <CameraController />
            <CameraRig />
            <IntroSceneController target={TARGET} basePos={INITIAL_POS} />
            {import.meta.env.DEV && <DevOgCapture />}
            <Room />
            {FEATURES.hints && <HotspotHintDots />}
          </Canvas>
        </WebGLErrorBoundary>
      )}
      {POOL_ENABLED && <PoolOverlay />}
      {(FEATURES.seat || FEATURES.shelfSkills || FEATURES.phoneProfile || POOL_ENABLED) && (
        <ViewOverlay />
      )}
      {FEATURES.hints && <HotspotHintBanner />}
      {FEATURES.tour && <TourOverlay />}
      {FEATURES.miniBar && <MiniBar onNavigateList={navigateList} />}
      <IntroOverlay onNavigateList={navigateList} />
    </div>
  );
}
