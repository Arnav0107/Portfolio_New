import { useLayoutEffect, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { materials } from './materials';

const BASE_ANGLES = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);
const MAX_SWIVEL_RAD = THREE.MathUtils.degToRad(5);
const LATTICE_H_COUNT = 7;
const LATTICE_V_COUNT = 5;
const LATTICE_TOTAL = LATTICE_H_COUNT + LATTICE_V_COUNT;

export function Chair() {
  const swivelRef = useRef<THREE.Group>(null);
  const reclineRef = useRef<THREE.Group>(null);
  const latticeRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const inst = latticeRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    const radius = 0.628;
    let idx = 0;

    // 7 thin curved-aligned horizontal lattice bars
    for (let h = 0; h < LATTICE_H_COUNT; h++) {
      const y = -0.24 + (h / (LATTICE_H_COUNT - 1)) * 0.48;
      dummy.position.set(0, y, 0.028);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.41, 0.008, 0.006);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    }

    // 5 thin vertical lattice ribs following the backrest cylinder arc
    for (let v = 0; v < LATTICE_V_COUNT; v++) {
      const theta = -0.24 + (v / (LATTICE_V_COUNT - 1)) * 0.48;
      const x = Math.sin(theta) * radius;
      const z = Math.cos(theta) * radius - 0.6;
      dummy.position.set(x, 0, z + 0.006);
      dummy.rotation.set(0, theta, 0);
      dummy.scale.set(0.008, 0.56, 0.006);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    }

    inst.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (swivelRef.current) {
      swivelRef.current.rotation.y = Math.sin(t * 0.45) * MAX_SWIVEL_RAD;
    }
    if (reclineRef.current) {
      // Gentle idle recline between 0.3 deg and 2.7 deg
      reclineRef.current.rotation.x =
        THREE.MathUtils.degToRad(1.5) + Math.sin(t * 0.36) * THREE.MathUtils.degToRad(1.2);
    }
  });

  return (
    <group position={[0.55, 0, -1.25]} rotation={[0, -0.22, 0]}>
      {/* Chrome 5-star base with 5 dual-wheel casters */}
      <mesh position={[0, 0.085, 0]} material={materials.chairV2Chrome} castShadow receiveShadow>
        <cylinderGeometry args={[0.048, 0.052, 0.068, 32]} />
      </mesh>

      {BASE_ANGLES.map((angle, idx) => (
        <group key={`chrome-arm-${idx}`} rotation={[0, angle, 0]}>
          <RoundedBox
            args={[0.042, 0.032, 0.26]}
            radius={0.01}
            smoothness={3}
            position={[0, 0.076, 0.135]}
            material={materials.chairV2Chrome}
            castShadow
            receiveShadow
          />
          {/* Caster stem & fork */}
          <mesh position={[0, 0.048, 0.25]} material={materials.chairV2Chrome} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.044, 32]} />
          </mesh>
          {/* Dual parallel caster wheels */}
          {([-0.014, 0.014] as const).map((wx, wIdx) => (
            <mesh
              key={`wheel-${idx}-${wIdx}`}
              position={[wx, 0.028, 0.25]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.chairV2Caster}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.028, 0.028, 0.014, 32]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Swiveling upper assembly */}
      <group ref={swivelRef}>
        {/* Gas-lift column + chrome outer sleeve */}
        <mesh position={[0, 0.21, 0]} material={materials.chairV2Chrome} castShadow>
          <cylinderGeometry args={[0.028, 0.03, 0.22, 32]} />
        </mesh>
        <mesh position={[0, 0.34, 0]} material={materials.chairV2Mech} castShadow>
          <cylinderGeometry args={[0.019, 0.019, 0.14, 32]} />
        </mesh>

        {/* Under-seat tilt mechanism + tension knob + height lever */}
        <group position={[0, 0.425, 0]}>
          <RoundedBox
            args={[0.21, 0.055, 0.22]}
            radius={0.01}
            smoothness={3}
            material={materials.chairV2Mech}
            castShadow
          />
          <mesh position={[0, -0.042, -0.05]} material={materials.chairV2Mech}>
            <cylinderGeometry args={[0.026, 0.02, 0.035, 32]} />
          </mesh>
          <mesh
            position={[0.16, -0.01, 0.02]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.chairV2Mech}
          >
            <cylinderGeometry args={[0.006, 0.006, 0.13, 32]} />
          </mesh>
        </group>

        {/* Seat frame + grey mesh seat + 4D armrests + gently reclining backrest */}
        <group ref={reclineRef} position={[0, 0.45, 0]}>
          {/* Cream/white outer seat frame */}
          <RoundedBox
            args={[0.52, 0.046, 0.48]}
            radius={0.018}
            smoothness={4}
            position={[0, 0.02, -0.02]}
            material={materials.chairV2Frame}
            castShadow
            receiveShadow
          />
          {/* Grey semi-transparent mesh seat cushion */}
          <RoundedBox
            args={[0.45, 0.042, 0.41]}
            radius={0.014}
            smoothness={3}
            position={[0, 0.032, -0.02]}
            material={materials.chairV2Mesh}
            castShadow
            receiveShadow
          />

          {/* 4D armrests with soft pads */}
          {([-0.285, 0.285] as const).map((x, idx) => (
            <group key={`armrest-4d-${idx}`}>
              <RoundedBox
                args={[0.045, 0.028, 0.04]}
                radius={0.008}
                smoothness={2}
                position={[x * 0.88, 0.025, 0.02]}
                material={materials.chairV2Chrome}
              />
              <RoundedBox
                args={[0.034, 0.21, 0.042]}
                radius={0.01}
                smoothness={3}
                position={[x, 0.12, 0.02]}
                material={materials.chairV2Chrome}
                castShadow
              />
              <RoundedBox
                args={[0.082, 0.034, 0.27]}
                radius={0.012}
                smoothness={3}
                position={[x, 0.235, -0.02]}
                material={materials.chairV2Mech}
                castShadow
                receiveShadow
              />
            </group>
          ))}

          {/* Cream/white Y-spine support */}
          <RoundedBox
            args={[0.095, 0.34, 0.042]}
            radius={0.012}
            smoothness={3}
            position={[0, 0.17, 0.23]}
            rotation={[0.08, 0, 0]}
            material={materials.chairV2Frame}
            castShadow
          />

          {/* Tall curved mesh backrest + lattice + lumbar bump + adjustable headrest */}
          <group position={[0, 0.49, 0.25]} rotation={[0.08, 0, 0]}>
            {/* Grey semi-transparent curved mesh panel */}
            <mesh position={[0, 0, -0.6]} material={materials.chairV2Mesh} castShadow>
              <cylinderGeometry args={[0.62, 0.62, 0.58, 32, 1, true, -0.34, 0.68]} />
            </mesh>

            {/* Visible horizontal/vertical backrest lattice */}
            <instancedMesh
              ref={latticeRef}
              args={[undefined, undefined, LATTICE_TOTAL]}
              material={materials.chairV2Lattice}
              castShadow
            >
              <boxGeometry args={[1, 1, 1]} />
            </instancedMesh>

            {/* Cream/white outer backrest frame */}
            <RoundedBox
              args={[0.04, 0.62, 0.04]}
              radius={0.012}
              smoothness={3}
              position={[-0.215, 0, -0.018]}
              rotation={[0, 0.26, 0]}
              material={materials.chairV2Frame}
              castShadow
            />
            <RoundedBox
              args={[0.04, 0.62, 0.04]}
              radius={0.012}
              smoothness={3}
              position={[0.215, 0, -0.018]}
              rotation={[0, -0.26, 0]}
              material={materials.chairV2Frame}
              castShadow
            />
            <RoundedBox
              args={[0.45, 0.044, 0.044]}
              radius={0.012}
              smoothness={3}
              position={[0, 0.3, 0.005]}
              material={materials.chairV2Frame}
              castShadow
            />
            <RoundedBox
              args={[0.45, 0.044, 0.044]}
              radius={0.012}
              smoothness={3}
              position={[0, -0.3, 0.005]}
              material={materials.chairV2Frame}
              castShadow
            />

            {/* Lumbar support bump */}
            <RoundedBox
              args={[0.37, 0.088, 0.042]}
              radius={0.016}
              smoothness={3}
              position={[0, -0.15, 0.004]}
              material={materials.chairV2Frame}
              castShadow
            />

            {/* Adjustable headrest with its own mesh pad */}
            <group position={[0, 0.39, 0.01]}>
              {([-0.06, 0.06] as const).map((px, pIdx) => (
                <mesh key={`hr-post-${pIdx}`} position={[px, -0.03, 0]} material={materials.chairV2Chrome}>
                  <cylinderGeometry args={[0.009, 0.009, 0.12, 32]} />
                </mesh>
              ))}
              <group position={[0, 0.065, -0.018]} rotation={[0.16, 0, 0]}>
                <RoundedBox
                  args={[0.29, 0.125, 0.036]}
                  radius={0.014}
                  smoothness={3}
                  material={materials.chairV2Frame}
                  castShadow
                />
                <RoundedBox
                  args={[0.25, 0.095, 0.032]}
                  radius={0.012}
                  smoothness={3}
                  position={[0, 0, -0.01]}
                  material={materials.chairV2Mesh}
                  castShadow
                />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
