import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { useIntroLightMultiplier } from '../intro/useIntroMultiplier';
import { palette } from '../theme/palette';
import { StackedBooks } from './Books';
import { Plant } from './Plant';
import { materials } from './materials';

const DIVIDER_XS = [-0.58, -0.193, 0.193, 0.58];
const OPEN_CUBBY_XS = [-0.386, 0, 0.386];

function CeramicJar({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.06, 0]} material={materials.hutchJar} castShadow receiveShadow>
        <cylinderGeometry args={[0.044, 0.048, 0.12, 32]} />
      </mesh>
      <mesh position={[0, 0.126, 0]} material={materials.hutchWood} castShadow>
        <cylinderGeometry args={[0.046, 0.046, 0.014, 32]} />
      </mesh>
      <mesh position={[0, 0.14, 0]} material={materials.hutchWood}>
        <sphereGeometry args={[0.011, 32, 24]} />
      </mesh>
    </group>
  );
}

function CubbyVase({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]} material={materials.vase} castShadow receiveShadow>
        <cylinderGeometry args={[0.04, 0.056, 0.14, 32]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={materials.vase} castShadow>
        <cylinderGeometry args={[0.024, 0.036, 0.045, 32]} />
      </mesh>
    </group>
  );
}

function CubbyPrint({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[-0.1, -0.14, 0]}>
      <RoundedBox
        args={[0.14, 0.18, 0.016]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.09, 0]}
        material={materials.pictureFrame}
        castShadow
      />
      <mesh position={[0, 0.09, 0.009]} material={materials.pictureMat}>
        <planeGeometry args={[0.11, 0.15]} />
      </mesh>
      <mesh position={[0, 0.09, 0.01]} material={materials.pictureArt}>
        <planeGeometry args={[0.075, 0.105]} />
      </mesh>
    </group>
  );
}

export function Hutch() {
  const hutchLightRef = useRef<THREE.PointLight>(null);
  useIntroLightMultiplier(hutchLightRef, 0.45, 'leds');

  return (
    <group position={[-0.52, 2.98, -2.76]}>
      {/* Top & bottom wood boards */}
      <RoundedBox
        args={[1.96, 0.032, 0.48]}
        radius={0.008}
        smoothness={3}
        position={[0, 0.294, 0]}
        material={materials.hutchWood}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[1.96, 0.032, 0.48]}
        radius={0.008}
        smoothness={3}
        position={[0, -0.294, 0]}
        material={materials.hutchWood}
        castShadow
        receiveShadow
      />

      {/* Back panel */}
      <RoundedBox
        args={[1.92, 0.56, 0.026]}
        radius={0.006}
        smoothness={2}
        position={[0, 0, -0.227]}
        material={materials.hutchWood}
        castShadow
        receiveShadow
      />

      {/* Outer left & right panels */}
      <RoundedBox
        args={[0.032, 0.56, 0.46]}
        radius={0.008}
        smoothness={3}
        position={[-0.964, 0, 0.005]}
        material={materials.hutchWood}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.032, 0.56, 0.46]}
        radius={0.008}
        smoothness={3}
        position={[0.964, 0, 0.005]}
        material={materials.hutchWood}
        castShadow
        receiveShadow
      />

      {/* 4 vertical dividers creating 5 bays */}
      {DIVIDER_XS.map((x, idx) => (
        <RoundedBox
          key={`hutch-div-${idx}`}
          args={[0.024, 0.56, 0.45]}
          radius={0.006}
          smoothness={2}
          position={[x, 0, 0.005]}
          material={materials.hutchWood}
          castShadow
          receiveShadow
        />
      ))}

      {/* 2 closed doors (left & right outer bays) with slim handles */}
      {([-1, 1] as const).map((side) => (
        <group key={`hutch-door-${side}`} position={[side * 0.77, 0, 0.225]}>
          <RoundedBox
            args={[0.35, 0.55, 0.022]}
            radius={0.006}
            smoothness={3}
            material={materials.hutchDoor}
            castShadow
            receiveShadow
          />
          <RoundedBox
            args={[0.012, 0.13, 0.016]}
            radius={0.004}
            smoothness={2}
            position={[side * -0.13, -0.04, 0.016]}
            material={materials.hutchHandle}
            castShadow
          />
        </group>
      ))}

      {/* Warm LED strip under each of the 3 open cubbies */}
      {OPEN_CUBBY_XS.map((x, idx) => (
        <RoundedBox
          key={`hutch-led-${idx}`}
          args={[0.32, 0.007, 0.02]}
          radius={0.003}
          smoothness={2}
          position={[x, 0.273, 0.12]}
          material={materials.shelfLedStrip}
        />
      ))}

      {/* Practical warm 2700K glow inside open cubbies (no shadows) */}
      <pointLight
        ref={hutchLightRef}
        position={[0, 0.14, 0.34]}
        intensity={0.45}
        distance={2.2}
        decay={2}
        color={palette.evening.warm2700K}
      />

      {/* Cubby 1: Vase + 2 stacked horizontal books */}
      <CubbyVase position={[-0.47, -0.278, 0.04]} />
      <StackedBooks position={[-0.31, -0.278, 0.05]} count={2} seed={310} />

      {/* Cubby 2: Small plant + ceramic jar */}
      <Plant position={[-0.08, -0.278, 0.05]} scale={0.28} variant="desk" pot="white" seed={320} />
      <CeramicJar position={[0.09, -0.278, 0.04]} />

      {/* Cubby 3: Small framed print + ceramic jar */}
      <CubbyPrint position={[0.3, -0.278, 0.02]} />
      <CeramicJar position={[0.48, -0.278, 0.06]} scale={0.82} />
    </group>
  );
}
