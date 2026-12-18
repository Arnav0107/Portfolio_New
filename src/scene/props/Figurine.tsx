import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { RoundedBox, useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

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

function createHelmetEnvMap(gl: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  // Warm mid-tone studio backdrop so metallic surfaces never reflect pure black
  envScene.background = new THREE.Color('#7a6c5e');

  // Bright overhead studio softbox
  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff9ee').multiplyScalar(3.2) })
  );
  overhead.position.set(0, 7, 1);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  // Warm key reflection strip (left-front)
  const warmStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd39e').multiplyScalar(3.4) })
  );
  warmStrip.position.set(-6, 2.5, 5);
  warmStrip.lookAt(0, 0, 0);
  envScene.add(warmStrip);

  // Cool fill reflection strip (right-front)
  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#c7e1ff').multiplyScalar(2.8) })
  );
  coolStrip.position.set(6, 2.5, 5);
  coolStrip.lookAt(0, 0, 0);
  envScene.add(coolStrip);

  // Soft front reflection bounce so flat faceplate facets catch bright gold
  const frontBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0d8').multiplyScalar(2.0) })
  );
  frontBounce.position.set(0, 0.5, 8);
  frontBounce.lookAt(0, 0, 0);
  envScene.add(frontBounce);

  // Warm floor bounce for lower cheek & chin chrome curves
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#b89a7a').multiplyScalar(1.4) })
  );
  floorBounce.position.set(0, -6, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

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

function createNoiseBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(256, 256);
    let seed = 1337;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const v = 90 + ((seed >>> 24) % 130);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createEyeGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(127, 208, 255, 0.9)');
    grad.addColorStop(0.35, 'rgba(127, 208, 255, 0.35)');
    grad.addColorStop(1, 'rgba(127, 208, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSkullLatheGeometry(): THREE.BufferGeometry {
  // Smooth rounded helmet dome sitting flush on the base (y=0 to y=0.49)
  const pts = [
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.158, 0.045),
    new THREE.Vector2(0.168, 0.115),
    new THREE.Vector2(0.172, 0.21),
    new THREE.Vector2(0.166, 0.31),
    new THREE.Vector2(0.144, 0.395),
    new THREE.Vector2(0.102, 0.452),
    new THREE.Vector2(0.052, 0.482),
    new THREE.Vector2(0.0, 0.49),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.scale(0.94, 1.0, 1.12);

  // Recess the front face core behind the faceplate so the red dome never pokes through
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const y = pos.getY(i);
    if (z > 0.095 && y < 0.43) {
      pos.setZ(i, 0.095 + (z - 0.095) * 0.44);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createFaceplateGeometry(): THREE.BufferGeometry {
  // Tapered faceplate narrowing cleanly toward the chin
  const shape = new THREE.Shape();
  shape.moveTo(-0.048, -0.105);
  shape.lineTo(0.048, -0.105);
  shape.lineTo(0.108, -0.025);
  shape.lineTo(0.124, 0.045);
  shape.lineTo(0.116, 0.112);
  shape.lineTo(0.048, 0.148);
  shape.lineTo(0, 0.132);
  shape.lineTo(-0.048, 0.148);
  shape.lineTo(-0.116, 0.112);
  shape.lineTo(-0.124, 0.045);
  shape.lineTo(-0.108, -0.025);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.058,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function createForeheadPanelGeometry(side: -1 | 1): THREE.BufferGeometry {
  // Sweeping gold forehead panel flanking the red center crown
  const shape = new THREE.Shape();
  shape.moveTo(side * 0.042, 0.0);
  shape.lineTo(side * 0.118, -0.018);
  shape.lineTo(side * 0.102, 0.072);
  shape.lineTo(side * 0.044, 0.115);
  shape.lineTo(side * 0.036, 0.048);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.computeVertexNormals();
  return geo;
}

function createCheekPlateGeometry(side: -1 | 1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.068);
  shape.lineTo(side * 0.056, -0.03);
  shape.lineTo(side * 0.062, 0.055);
  shape.lineTo(0, 0.068);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function GlbHelmet() {
  const { scene } = useGLTF('/models/helmet.glb');

  const fitted = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const scale = size.y > 0 ? 0.5 / size.y : 1;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale + 0.044, -center.z * scale);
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

function PrimitiveMarkVHelmet() {
  const gl = useThree((state) => state.gl);

  const envMap = useMemo(() => createHelmetEnvMap(gl), [gl]);
  const glowTex = useMemo(() => createEyeGlowSpriteTexture(), []);

  const skullGeo = useMemo(() => createSkullLatheGeometry(), []);
  const faceplateGeo = useMemo(() => createFaceplateGeometry(), []);
  const foreheadLeftGeo = useMemo(() => createForeheadPanelGeometry(-1), []);
  const foreheadRightGeo = useMemo(() => createForeheadPanelGeometry(1), []);
  const cheekLeftGeo = useMemo(() => createCheekPlateGeometry(-1), []);
  const cheekRightGeo = useMemo(() => createCheekPlateGeometry(1), []);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d9a520',
        metalness: 0.85,
        roughness: 0.2,
        envMap,
        envMapIntensity: 1.5,
      }),
    [envMap]
  );

  const redMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#b3161e',
        metalness: 0.7,
        roughness: 0.25,
        envMap,
        envMapIntensity: 1.5,
      }),
    [envMap]
  );

  const grooveMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e1312',
        metalness: 0.35,
        roughness: 0.65,
      }),
    []
  );

  const eyeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#9ce2ff',
        emissive: '#7fd0ff',
        emissiveIntensity: 3.0,
        roughness: 0.15,
      }),
    []
  );

  const earLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#88d6ff',
        emissive: '#58b8ff',
        emissiveIntensity: 2.6,
        roughness: 0.2,
      }),
    []
  );

  const glowSpriteMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#7fd0ff',
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [glowTex]
  );

  useEffect(() => {
    return () => {
      skullGeo.dispose();
      faceplateGeo.dispose();
      foreheadLeftGeo.dispose();
      foreheadRightGeo.dispose();
      cheekLeftGeo.dispose();
      cheekRightGeo.dispose();
      goldMat.dispose();
      redMat.dispose();
      grooveMat.dispose();
      eyeMat.dispose();
      earLedMat.dispose();
      glowSpriteMat.dispose();
      glowTex.dispose();
      envMap.dispose();
    };
  }, [
    skullGeo,
    faceplateGeo,
    foreheadLeftGeo,
    foreheadRightGeo,
    cheekLeftGeo,
    cheekRightGeo,
    goldMat,
    redMat,
    grooveMat,
    eyeMat,
    earLedMat,
    glowSpriteMat,
    glowTex,
    envMap,
  ]);

  return (
    <group position={[0, 0.044, 0]} rotation={[0, 0.08, 0]}>
      {/* Rounded red skull dome sitting flush on base (~0.49 tall) */}
      <mesh geometry={skullGeo} material={redMat} castShadow receiveShadow />

      {/* Red center crown strip + subtle dark panel-line borders */}
      <RoundedBox
        args={[0.072, 0.022, 0.21]}
        radius={0.008}
        smoothness={3}
        position={[0, 0.455, -0.02]}
        rotation={[0.24, 0, 0]}
        material={redMat}
        castShadow
      />
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`crown-seam-${side}`}
          position={[side * 0.039, 0.448, 0.005]}
          rotation={[0.32, 0, side * -0.15]}
          material={grooveMat}
        >
          <boxGeometry args={[0.005, 0.012, 0.17]} />
        </mesh>
      ))}

      {/* Sweeping GOLD forehead panels flanking the red crown */}
      <mesh
        geometry={foreheadLeftGeo}
        position={[0, 0.34, 0.132]}
        rotation={[-0.56, -0.18, 0.08]}
        material={goldMat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={foreheadRightGeo}
        position={[0, 0.34, 0.132]}
        rotation={[-0.56, 0.18, -0.08]}
        material={goldMat}
        castShadow
        receiveShadow
      />

      {/* Gold upper brow & tapered faceplate */}
      <mesh
        geometry={faceplateGeo}
        position={[0, 0.242, 0.142]}
        rotation={[-0.08, 0, 0]}
        material={goldMat}
        castShadow
        receiveShadow
      />

      {/* Pronounced forward gold brow ridge + center brow seam */}
      <RoundedBox
        args={[0.215, 0.036, 0.055]}
        radius={0.012}
        smoothness={3}
        position={[0, 0.312, 0.162]}
        rotation={[-0.14, 0, 0]}
        material={goldMat}
        castShadow
      />
      <mesh position={[0, 0.314, 0.188]} material={grooveMat}>
        <boxGeometry args={[0.006, 0.026, 0.012]} />
      </mesh>
      <mesh
        position={[0, 0.338, 0.166]}
        rotation={[-0.3, 0, 0]}
        material={grooveMat}
      >
        <boxGeometry args={[0.175, 0.005, 0.016]} />
      </mesh>

      {/* Tapered nose ridge */}
      <RoundedBox
        args={[0.026, 0.092, 0.03]}
        radius={0.009}
        smoothness={3}
        position={[0, 0.236, 0.18]}
        rotation={[-0.1, 0, 0]}
        material={goldMat}
        castShadow
      />

      {/* Sculpted gold cheek plates */}
      <mesh
        geometry={cheekLeftGeo}
        position={[-0.084, 0.195, 0.145]}
        rotation={[0.08, -0.42, 0.12]}
        material={goldMat}
        castShadow
      />
      <mesh
        geometry={cheekRightGeo}
        position={[0.084, 0.195, 0.145]}
        rotation={[0.08, 0.42, -0.12]}
        material={goldMat}
        castShadow
      />

      {/* Recessed dark eye cavity + narrow angular blue-white eye slits */}
      <mesh position={[0, 0.278, 0.172]} material={grooveMat}>
        <boxGeometry args={[0.185, 0.028, 0.02]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group
          key={`markv-eye-${side}`}
          position={[side * 0.056, 0.278, 0.182]}
          rotation={[-0.06, side * 0.22, side * 0.12]}
        >
          <mesh material={eyeMat}>
            <boxGeometry args={[0.058, 0.013, 0.012]} />
          </mesh>
          <sprite position={[0, 0, 0.016]} scale={[0.11, 0.048, 1]} material={glowSpriteMat} />
        </group>
      ))}

      {/* Mouth-slit groove + thin gold chin strip + red chin center */}
      <mesh position={[0, 0.134, 0.176]} material={grooveMat}>
        <boxGeometry args={[0.105, 0.009, 0.016]} />
      </mesh>
      <RoundedBox
        args={[0.175, 0.042, 0.068]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.104, 0.148]}
        rotation={[0.1, 0, 0]}
        material={goldMat}
        castShadow
      />
      {/* Red front chin block + panel grooves */}
      <RoundedBox
        args={[0.118, 0.052, 0.066]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.056, 0.145]}
        rotation={[0.14, 0, 0]}
        material={redMat}
        castShadow
      />
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`chin-groove-${side}`}
          position={[side * 0.028, 0.058, 0.178]}
          rotation={[0.14, 0, 0]}
          material={grooveMat}
        >
          <boxGeometry args={[0.004, 0.04, 0.008]} />
        </mesh>
      ))}

      {/* Red side ear pods with 3 small blue LEDs */}
      {([-1, 1] as const).map((side) => (
        <group key={`ear-pod-${side}`} position={[side * 0.16, 0.185, 0.0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={redMat} castShadow>
            <cylinderGeometry args={[0.056, 0.062, 0.026, 32]} />
          </mesh>
          <mesh
            position={[side * 0.012, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={grooveMat}
          >
            <cylinderGeometry args={[0.044, 0.044, 0.005, 32]} />
          </mesh>
          {[-0.022, 0, 0.022].map((dy, ledIdx) => (
            <mesh
              key={`ear-led-${side}-${ledIdx}`}
              position={[side * 0.014, dy, 0.036]}
              rotation={[0, side * 0.35, 0]}
              material={earLedMat}
            >
              <boxGeometry args={[0.006, 0.011, 0.01]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

interface FigurineProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Figurine({ position, rotation = [0, 0, 0] }: FigurineProps) {
  const bumpTex = useMemo(() => createNoiseBumpTexture(), []);
  const roughBaseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1c1d20',
        roughness: 0.92,
        metalness: 0.12,
        bumpMap: bumpTex,
        bumpScale: 0.008,
      }),
    [bumpTex]
  );

  const standTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d9a520',
        metalness: 0.85,
        roughness: 0.25,
      }),
    []
  );

  const remoteMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#24262b',
        roughness: 0.65,
        metalness: 0.15,
      }),
    []
  );

  const remoteBtnMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#7aa6d8',
        roughness: 0.4,
        metalness: 0.2,
      }),
    []
  );

  useEffect(() => {
    return () => {
      roughBaseMat.dispose();
      standTrimMat.dispose();
      remoteMat.dispose();
      remoteBtnMat.dispose();
      bumpTex.dispose();
    };
  }, [roughBaseMat, standTrimMat, remoteMat, remoteBtnMat, bumpTex]);

  return (
    <group position={position} rotation={rotation}>
      {/* Rough-textured black display block (~1.5x helmet width) */}
      <RoundedBox
        args={[0.42, 0.044, 0.42]}
        radius={0.01}
        smoothness={3}
        position={[0, 0.022, 0]}
        material={roughBaseMat}
        castShadow
        receiveShadow
      />

      {/* Tiny gold plaque */}
      <RoundedBox
        args={[0.1, 0.014, 0.01]}
        radius={0.003}
        smoothness={2}
        position={[0, 0.022, 0.212]}
        material={standTrimMat}
      />

      {/* Small black remote on the left of the display block */}
      <group position={[-0.145, 0.052, 0.12]} rotation={[0, 0.25, 0]}>
        <RoundedBox
          args={[0.044, 0.016, 0.098]}
          radius={0.005}
          smoothness={2}
          material={remoteMat}
          castShadow
        />
        <mesh position={[0, 0.009, -0.022]} material={remoteBtnMat}>
          <cylinderGeometry args={[0.004, 0.004, 0.003, 32]} />
        </mesh>
        <mesh position={[0, 0.009, 0]} material={standTrimMat}>
          <cylinderGeometry args={[0.005, 0.005, 0.003, 32]} />
        </mesh>
        <mesh position={[0, 0.009, 0.022]} material={remoteBtnMat}>
          <cylinderGeometry args={[0.004, 0.004, 0.003, 32]} />
        </mesh>
      </group>

      {/* Soft white key light aimed at the helmet (no shadow, low intensity) */}
      <pointLight
        position={[0.18, 0.48, 0.42]}
        intensity={0.75}
        distance={1.15}
        decay={2}
        color="#fff8ee"
      />

      {/* Subtle warm glow on the stand (replacing harsh white disc) */}
      <pointLight
        position={[0, 0.1, 0.12]}
        intensity={0.18}
        distance={0.65}
        decay={2}
        color="#ffd9a0"
      />

      {__HAS_HELMET_GLB__ ? (
        <GlbErrorBoundary fallback={<PrimitiveMarkVHelmet />}>
          <Suspense fallback={<PrimitiveMarkVHelmet />}>
            <GlbHelmet />
          </Suspense>
        </GlbErrorBoundary>
      ) : (
        <PrimitiveMarkVHelmet />
      )}
    </group>
  );
}
