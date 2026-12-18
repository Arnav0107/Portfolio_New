import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { RoundedBox, useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { palette } from '../../theme/palette';

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function createFigureEnvMap(gl: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#6f6356');

  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff9ee').multiplyScalar(3.0) })
  );
  overhead.position.set(0, 7, 1);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const warmStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd39e').multiplyScalar(3.2) })
  );
  warmStrip.position.set(-6, 2.5, 5);
  warmStrip.lookAt(0, 0, 0);
  envScene.add(warmStrip);

  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c7e1ff').multiplyScalar(2.6) })
  );
  coolStrip.position.set(6, 2.5, 5);
  coolStrip.lookAt(0, 0, 0);
  envScene.add(coolStrip);

  const frontBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0d8').multiplyScalar(1.9) })
  );
  frontBounce.position.set(0, 0.5, 8);
  frontBounce.lookAt(0, 0, 0);
  envScene.add(frontBounce);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();

  return renderTarget.texture;
}

function GlbIronMan() {
  const { scene } = useGLTF('/models/ironman.glb');

  const fitted = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const scale = size.y > 0 ? 0.55 / size.y : 1;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale + 0.026, -center.z * scale);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    return () => {
      fitted.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
        }
      });
    };
  }, [fitted]);

  return <primitive object={fitted} />;
}

function PrimitiveMark85Figure() {
  const gl = useThree((state) => state.gl);
  const envMap = useMemo(() => createFigureEnvMap(gl), [gl]);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.gold,
        metalness: 0.85,
        roughness: 0.3,
        envMap,
        envMapIntensity: 1.4,
      }),
    [envMap]
  );

  const redMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.red,
        metalness: 0.8,
        roughness: 0.22,
        envMap,
        envMapIntensity: 1.4,
      }),
    [envMap]
  );

  const arcMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.arcBlue,
        emissive: palette.ironMan.arcBlue,
        emissiveIntensity: 2.8,
        roughness: 0.15,
      }),
    []
  );

  const eyeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.eyeWhite,
        emissive: palette.ironMan.eyeWhite,
        emissiveIntensity: 2.6,
        roughness: 0.15,
      }),
    []
  );

  useEffect(() => {
    return () => {
      goldMat.dispose();
      redMat.dispose();
      arcMat.dispose();
      eyeMat.dispose();
      envMap.dispose();
    };
  }, [goldMat, redMat, arcMat, eyeMat, envMap]);

  // ~0.55 units tall above base (0.026 -> 0.576)
  return (
    <group position={[0, 0.026, 0]}>
      {/* Left & Right Boots + Red Lower Legs (heroic wide stance) */}
      <group position={[-0.072, 0, 0.015]} rotation={[0, 0.18, -0.14]}>
        <RoundedBox
          args={[0.048, 0.036, 0.088]}
          radius={0.012}
          smoothness={3}
          position={[0, 0.018, 0.012]}
          material={redMat}
          castShadow
        />
        <mesh position={[0, 0.095, 0]} material={redMat} castShadow>
          <cylinderGeometry args={[0.025, 0.021, 0.13, 32]} />
        </mesh>
        {/* Gold Thigh */}
        <mesh position={[0, 0.21, 0]} material={goldMat} castShadow>
          <cylinderGeometry args={[0.031, 0.025, 0.115, 32]} />
        </mesh>
      </group>

      <group position={[0.072, 0, -0.01]} rotation={[0, -0.18, 0.14]}>
        <RoundedBox
          args={[0.048, 0.036, 0.088]}
          radius={0.012}
          smoothness={3}
          position={[0, 0.018, 0.012]}
          material={redMat}
          castShadow
        />
        <mesh position={[0, 0.095, 0]} material={redMat} castShadow>
          <cylinderGeometry args={[0.025, 0.021, 0.13, 32]} />
        </mesh>
        {/* Gold Thigh */}
        <mesh position={[0, 0.21, 0]} material={goldMat} castShadow>
          <cylinderGeometry args={[0.031, 0.025, 0.115, 32]} />
        </mesh>
      </group>

      {/* Pelvis / Waist + Red Torso with Gold Side Panels (Image 1 Mark 85 colors) */}
      <RoundedBox
        args={[0.125, 0.055, 0.074]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.275, 0]}
        material={redMat}
        castShadow
      />
      <RoundedBox
        args={[0.148, 0.125, 0.086]}
        radius={0.022}
        smoothness={3}
        position={[0, 0.36, 0]}
        material={redMat}
        castShadow
      />
      {/* Gold side torso armor panels */}
      {([-1, 1] as const).map((side) => (
        <RoundedBox
          key={`torso-side-${side}`}
          args={[0.028, 0.095, 0.072]}
          radius={0.008}
          smoothness={3}
          position={[side * 0.068, 0.355, 0.006]}
          material={goldMat}
          castShadow
        />
      ))}

      {/* Glowing white-blue Arc Reactor in chest */}
      <mesh
        position={[0, 0.382, 0.044]}
        rotation={[Math.PI / 2, 0, 0]}
        material={arcMat}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.008, 32]} />
      </mesh>

      {/* Gold Collar */}
      <mesh position={[0, 0.432, 0]} material={goldMat} castShadow>
        <cylinderGeometry args={[0.038, 0.052, 0.024, 32]} />
      </mesh>

      {/* Red Helmet + Gold Faceplate + White Glowing Eye Slits */}
      <group position={[0, 0.486, 0.004]}>
        <mesh scale={[0.92, 1.12, 1.04]} material={redMat} castShadow>
          <sphereGeometry args={[0.054, 32, 24]} />
        </mesh>
        <RoundedBox
          args={[0.064, 0.074, 0.028]}
          radius={0.014}
          smoothness={3}
          position={[0, -0.004, 0.042]}
          material={goldMat}
          castShadow
        />
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`fig-eye-${side}`}
            position={[side * 0.016, 0.008, 0.056]}
            rotation={[0, side * 0.16, side * 0.14]}
            material={eyeMat}
          >
            <boxGeometry args={[0.018, 0.005, 0.004]} />
          </mesh>
        ))}
      </group>

      {/* Left Arm: Raised heroic fist (gold shoulder, red upper arm, gold forearm plate) */}
      <group position={[-0.098, 0.405, 0]} rotation={[-0.55, 0, 0.35]}>
        <mesh material={goldMat} castShadow>
          <sphereGeometry args={[0.032, 32, 24]} />
        </mesh>
        <mesh position={[-0.012, -0.045, 0]} material={redMat} castShadow>
          <cylinderGeometry args={[0.02, 0.018, 0.085, 32]} />
        </mesh>
        {/* Bent raised forearm + gold forearm plate + fist */}
        <group position={[-0.018, -0.088, 0.01]} rotation={[-1.45, 0, 0]}>
          <mesh position={[0, -0.042, 0]} material={redMat} castShadow>
            <cylinderGeometry args={[0.02, 0.017, 0.088, 32]} />
          </mesh>
          <RoundedBox
            args={[0.022, 0.072, 0.022]}
            radius={0.006}
            smoothness={2}
            position={[-0.012, -0.042, 0.012]}
            material={goldMat}
            castShadow
          />
          <mesh position={[0, -0.092, 0]} material={redMat} castShadow>
            <sphereGeometry args={[0.02, 32, 24]} />
          </mesh>
        </group>
      </group>

      {/* Right Arm: Extended outward/downward */}
      <group position={[0.098, 0.405, 0]} rotation={[-0.2, 0, -0.42]}>
        <mesh material={goldMat} castShadow>
          <sphereGeometry args={[0.032, 32, 24]} />
        </mesh>
        <mesh position={[0.01, -0.045, 0]} material={redMat} castShadow>
          <cylinderGeometry args={[0.02, 0.018, 0.085, 32]} />
        </mesh>
        <group position={[0.014, -0.088, 0.008]} rotation={[-0.35, 0, 0]}>
          <mesh position={[0, -0.042, 0]} material={redMat} castShadow>
            <cylinderGeometry args={[0.02, 0.017, 0.088, 32]} />
          </mesh>
          <RoundedBox
            args={[0.022, 0.072, 0.022]}
            radius={0.006}
            smoothness={2}
            position={[0.012, -0.042, 0.01]}
            material={goldMat}
            castShadow
          />
          <mesh position={[0, -0.092, 0]} material={redMat} castShadow>
            <sphereGeometry args={[0.02, 32, 24]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

interface IronManFigureProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function IronManFigure({ position, rotation = [0, 0, 0] }: IronManFigureProps) {
  const baseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.base,
        roughness: 0.6,
        metalness: 0.25,
      }),
    []
  );
  const plaqueMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.ironMan.gold,
        metalness: 0.85,
        roughness: 0.25,
      }),
    []
  );

  useEffect(() => {
    return () => {
      baseMat.dispose();
      plaqueMat.dispose();
    };
  }, [baseMat, plaqueMat]);

  return (
    <group position={position} rotation={rotation}>
      {/* Small round black display base + tiny gold plate */}
      <mesh position={[0, 0.013, 0]} material={baseMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.135, 0.145, 0.026, 32]} />
      </mesh>
      <RoundedBox
        args={[0.076, 0.012, 0.01]}
        radius={0.003}
        smoothness={2}
        position={[0, 0.013, 0.14]}
        material={plaqueMat}
      />

      {/* Faint cyan under-glow on the base */}
      <pointLight
        position={[0, 0.07, 0.1]}
        intensity={0.28}
        distance={0.65}
        decay={2}
        color={palette.ironMan.arcBlue}
      />

      {__HAS_IRONMAN_GLB__ ? (
        <GlbErrorBoundary fallback={<PrimitiveMark85Figure />}>
          <Suspense fallback={<PrimitiveMark85Figure />}>
            <GlbIronMan />
          </Suspense>
        </GlbErrorBoundary>
      ) : (
        <PrimitiveMark85Figure />
      )}
    </group>
  );
}
