import { useRef } from 'react';
import type * as THREE from 'three';
import { useIntroLightMultiplier, useIntroMaterialMultiplier } from '../../intro/useIntroMultiplier';
import { palette } from '../../theme/palette';
import { materials } from '../materials';

interface DeskLampProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function DeskLamp({ position, rotation = [0, 0, 0] }: DeskLampProps) {
  const lightRef = useRef<THREE.PointLight>(null);
  useIntroLightMultiplier(lightRef, 0.7, 'deskLamp');
  useIntroMaterialMultiplier(materials.deskLampBulb, 1.25, 'deskLamp');

  return (
    <group position={position} rotation={rotation}>
      {/* Weighted base */}
      <mesh position={[0, 0.016, 0]} material={materials.deskLampMetal} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.11, 0.032, 32]} />
      </mesh>

      {/* Lower arm */}
      <mesh
        position={[-0.03, 0.19, -0.02]}
        rotation={[0.12, 0, 0.18]}
        material={materials.deskLampMetal}
        castShadow
      >
        <cylinderGeometry args={[0.011, 0.011, 0.34, 32]} />
      </mesh>

      {/* Brass elbow joint */}
      <mesh position={[-0.06, 0.35, -0.04]} material={materials.deskLampAccent} castShadow>
        <sphereGeometry args={[0.02, 32, 24]} />
      </mesh>

      {/* Upper arm */}
      <mesh
        position={[0.06, 0.45, 0.05]}
        rotation={[0.38, 0, -0.58]}
        material={materials.deskLampMetal}
        castShadow
      >
        <cylinderGeometry args={[0.01, 0.01, 0.3, 32]} />
      </mesh>

      {/* Conical shade + glowing bulb + warm non-shadow point light */}
      <group position={[0.18, 0.51, 0.13]} rotation={[0.35, 0, -0.3]}>
        <mesh material={materials.deskLampMetal} castShadow>
          <cylinderGeometry args={[0.035, 0.105, 0.13, 32]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={materials.deskLampBulb}>
          <sphereGeometry args={[0.032, 32, 24]} />
        </mesh>
        <pointLight
          ref={lightRef}
          position={[0, -0.1, 0]}
          intensity={0.7}
          distance={2.6}
          decay={2}
          color={palette.deskLamp.light}
        />
      </group>
    </group>
  );
}
