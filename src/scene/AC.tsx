import { useLayoutEffect, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { materials } from './materials';

const VENT_COUNT = 8;

export function AC() {
  const ventsRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const inst = ventsRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < VENT_COUNT; i++) {
      const y = 0.06 + (i / (VENT_COUNT - 1)) * 0.06;
      dummy.position.set(0.015, y, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  // ~0.9 m wide (1.10), 0.3 m high (0.37), 0.2 m deep (0.25) above curtain rod on left wall
  return (
    <group position={[-2.87, 3.3, 0.65]}>
      {/* Rounded white main unit */}
      <RoundedBox
        args={[0.25, 0.36, 1.1]}
        radius={0.03}
        smoothness={4}
        material={materials.acBody}
        castShadow
        receiveShadow
      />

      {/* Top intake vent lines */}
      <instancedMesh
        ref={ventsRef}
        args={[undefined, undefined, VENT_COUNT]}
        material={materials.acVent}
      >
        <boxGeometry args={[0.14, 0.005, 0.96]} />
      </instancedMesh>

      {/* Dark recessed bottom air outlet + slightly open louver flap */}
      <mesh position={[0.075, -0.145, 0]} material={materials.acDisplay}>
        <boxGeometry args={[0.08, 0.035, 0.96]} />
      </mesh>
      <RoundedBox
        args={[0.055, 0.014, 0.96]}
        radius={0.004}
        smoothness={2}
        position={[0.115, -0.16, 0]}
        rotation={[0, 0, -0.45]}
        material={materials.acBody}
        castShadow
      />

      {/* Small digital display panel & green standby LED (no branding) */}
      <RoundedBox
        args={[0.012, 0.055, 0.11]}
        radius={0.004}
        smoothness={2}
        position={[0.123, -0.02, 0.36]}
        material={materials.acDisplay}
      />
      <mesh position={[0.128, -0.02, 0.45]} material={materials.acLedGreen}>
        <sphereGeometry args={[0.008, 32, 24]} />
      </mesh>

      {/* Thin white refrigerant/drain pipe running from side into left wall */}
      <mesh
        position={[-0.04, -0.12, -0.58]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.acPipe}
        castShadow
      >
        <cylinderGeometry args={[0.016, 0.016, 0.12, 32]} />
      </mesh>
      <mesh position={[-0.04, -0.22, -0.63]} material={materials.acPipe} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.22, 32]} />
      </mesh>
      <mesh
        position={[-0.09, -0.32, -0.63]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.acPipe}
        castShadow
      >
        <cylinderGeometry args={[0.016, 0.016, 0.12, 32]} />
      </mesh>
    </group>
  );
}
