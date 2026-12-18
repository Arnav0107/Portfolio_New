import { useLayoutEffect, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PoolBalls } from './PoolBalls';
import { materials } from './materials';
import {
  FRAME_THICKNESS,
  PLAYFIELD_LENGTH,
  PLAYFIELD_WIDTH,
  POCKET_RADIUS,
  POOL_TABLE_POS,
  RAIL_HEIGHT,
  RAIL_WIDTH,
  TABLE_HEIGHT,
  TABLE_OUTER_LENGTH,
  TABLE_OUTER_WIDTH,
} from './pool/constants';

const LEG_OFFSETS: Array<[number, number]> = [
  [-TABLE_OUTER_WIDTH / 2 + 0.14, -TABLE_OUTER_LENGTH / 2 + 0.16],
  [TABLE_OUTER_WIDTH / 2 - 0.14, -TABLE_OUTER_LENGTH / 2 + 0.16],
  [-TABLE_OUTER_WIDTH / 2 + 0.14, TABLE_OUTER_LENGTH / 2 - 0.16],
  [TABLE_OUTER_WIDTH / 2 - 0.14, TABLE_OUTER_LENGTH / 2 - 0.16],
];

const POCKET_POSITIONS: Array<[number, number]> = [
  [-PLAYFIELD_WIDTH / 2 - 0.015, -PLAYFIELD_LENGTH / 2 - 0.015],
  [PLAYFIELD_WIDTH / 2 + 0.015, -PLAYFIELD_LENGTH / 2 - 0.015],
  [-PLAYFIELD_WIDTH / 2 - 0.025, 0],
  [PLAYFIELD_WIDTH / 2 + 0.025, 0],
  [-PLAYFIELD_WIDTH / 2 - 0.015, PLAYFIELD_LENGTH / 2 + 0.015],
  [PLAYFIELD_WIDTH / 2 + 0.015, PLAYFIELD_LENGTH / 2 + 0.015],
];

function WallCueRack() {
  // Mounted on the extended left wall past the botanical print (Z = 3.68)
  return (
    <group position={[-2.96, 1.55, 3.68]} rotation={[0, Math.PI / 2, 0]}>
      {/* Upper & lower walnut rack bars */}
      <RoundedBox
        args={[0.72, 0.055, 0.05]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.55, 0]}
        material={materials.poolWalnut}
        castShadow
      />
      <RoundedBox
        args={[0.72, 0.055, 0.06]}
        radius={0.008}
        smoothness={2}
        position={[0, -0.55, 0]}
        material={materials.poolWalnut}
        castShadow
      />

      {/* 2 Pool Cues */}
      {([-0.18, -0.02] as const).map((x, idx) => (
        <group key={`cue-${idx}`} position={[x, 0.04, 0.02]}>
          <mesh position={[0, -0.32, 0]} material={materials.poolCueWood} castShadow>
            <cylinderGeometry args={[0.014, 0.019, 0.72, 32]} />
          </mesh>
          <mesh position={[0, 0.38, 0]} material={materials.poolCueShaft} castShadow>
            <cylinderGeometry args={[0.008, 0.014, 0.72, 32]} />
          </mesh>
        </group>
      ))}

      {/* Wooden Triangle Rack hanging beside cues */}
      <group position={[0.2, 0.28, 0.02]}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, sIdx) => {
          const r = 0.09;
          return (
            <RoundedBox
              key={`tri-side-${sIdx}`}
              args={[0.32, 0.018, 0.022]}
              radius={0.004}
              smoothness={2}
              position={[Math.sin(ang) * r, Math.cos(ang) * r, 0]}
              rotation={[0, 0, -ang]}
              material={materials.poolWalnut}
              castShadow
            />
          );
        })}
      </group>
    </group>
  );
}

export function PoolTable() {
  const diamondsRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const inst = diamondsRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    const railY = TABLE_HEIGHT + RAIL_HEIGHT + 0.002;
    const sideX = PLAYFIELD_WIDTH / 2 + RAIL_WIDTH / 2;
    const endZ = PLAYFIELD_LENGTH / 2 + RAIL_WIDTH / 2;

    // 6 diamonds on left rail + 6 on right rail (3 per half)
    for (const xSign of [-1, 1]) {
      for (const halfSign of [-1, 1]) {
        for (let k = 1; k <= 3; k++) {
          const z = halfSign * (k * (PLAYFIELD_LENGTH / 8));
          dummy.position.set(xSign * sideX, railY, z);
          dummy.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
          dummy.updateMatrix();
          inst.setMatrixAt(idx++, dummy.matrix);
        }
      }
    }

    // 3 diamonds on top rail + 3 on bottom rail = 18 total
    for (const zSign of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const x = k * (PLAYFIELD_WIDTH / 4);
        dummy.position.set(x, railY, zSign * endZ);
        dummy.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }

    inst.instanceMatrix.needsUpdate = true;
  }, []);

  const legHeight = TABLE_HEIGHT - FRAME_THICKNESS;
  const railCenterY = TABLE_HEIGHT + RAIL_HEIGHT / 2;
  const sideRailX = PLAYFIELD_WIDTH / 2 + RAIL_WIDTH / 2;
  const endRailZ = PLAYFIELD_LENGTH / 2 + RAIL_WIDTH / 2;

  return (
    <group>
      <group position={POOL_TABLE_POS}>
        {/* 4 dark walnut legs */}
        {LEG_OFFSETS.map(([x, z], idx) => (
          <mesh
            key={`pool-leg-${idx}`}
            position={[x, legHeight / 2, z]}
            material={materials.poolWalnut}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.068, 0.048, legHeight, 32]} />
          </mesh>
        ))}

        {/* Dark walnut apron cabinet (offset -0.004 below felt to prevent Z-fighting) */}
        <RoundedBox
          args={[TABLE_OUTER_WIDTH - 0.02, FRAME_THICKNESS, TABLE_OUTER_LENGTH - 0.02]}
          radius={0.018}
          smoothness={3}
          position={[0, TABLE_HEIGHT - FRAME_THICKNESS / 2 - 0.004, 0]}
          material={materials.poolWalnut}
          castShadow
          receiveShadow
        />

        {/* Green felt playfield (top at TABLE_HEIGHT, +0.004 clear of walnut apron) */}
        <mesh
          name="pool_playfield"
          position={[0, TABLE_HEIGHT - 0.008, 0]}
          material={materials.poolFelt}
          receiveShadow
        >
          <boxGeometry args={[PLAYFIELD_WIDTH + 0.02, 0.016, PLAYFIELD_LENGTH + 0.02]} />
        </mesh>

        {/* Invisible soft overhead warm-white fill so the felt reads cleanly (no fixture, no shadows) */}
        <pointLight
          position={[0, TABLE_HEIGHT + 1.35, 0]}
          intensity={0.85}
          distance={4.5}
          decay={2}
          color="#fff4e2"
        />

        {/* 4 separate named cushion rails */}
        <RoundedBox
          name="cushion_top"
          args={[TABLE_OUTER_WIDTH, RAIL_HEIGHT, RAIL_WIDTH]}
          radius={0.014}
          smoothness={3}
          position={[0, railCenterY, -endRailZ]}
          material={materials.poolWalnut}
          castShadow
          receiveShadow
        />
        <RoundedBox
          name="cushion_bottom"
          args={[TABLE_OUTER_WIDTH, RAIL_HEIGHT, RAIL_WIDTH]}
          radius={0.014}
          smoothness={3}
          position={[0, railCenterY, endRailZ]}
          material={materials.poolWalnut}
          castShadow
          receiveShadow
        />
        <RoundedBox
          name="cushion_left"
          args={[RAIL_WIDTH, RAIL_HEIGHT, PLAYFIELD_LENGTH]}
          radius={0.014}
          smoothness={3}
          position={[-sideRailX, railCenterY, 0]}
          material={materials.poolWalnut}
          castShadow
          receiveShadow
        />
        <RoundedBox
          name="cushion_right"
          args={[RAIL_WIDTH, RAIL_HEIGHT, PLAYFIELD_LENGTH]}
          radius={0.014}
          smoothness={3}
          position={[sideRailX, railCenterY, 0]}
          material={materials.poolWalnut}
          castShadow
          receiveShadow
        />

        {/* 6 separate named pockets (dark cylinders with black rims) */}
        {POCKET_POSITIONS.map(([x, z], idx) => (
          <group key={`pocket-${idx}`} name={`pocket_${idx}`} position={[x, TABLE_HEIGHT + 0.004, z]}>
            <mesh material={materials.poolPocketDark}>
              <cylinderGeometry args={[POCKET_RADIUS, POCKET_RADIUS, 0.024, 32]} />
            </mesh>
            <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.poolPocketRim}>
              <torusGeometry args={[POCKET_RADIUS + 0.008, 0.01, 16, 32]} />
            </mesh>
          </group>
        ))}

        {/* 18 white diamond markers on rails */}
        <instancedMesh
          ref={diamondsRef}
          args={[undefined, undefined, 18]}
          material={materials.poolDiamond}
        >
          <planeGeometry args={[0.018, 0.018]} />
        </instancedMesh>

        {/* Blue chalk cube resting on right rail */}
        <mesh
          position={[sideRailX, TABLE_HEIGHT + RAIL_HEIGHT + 0.014, 0.35]}
          rotation={[0, 0.28, 0]}
          material={materials.poolChalk}
          castShadow
        >
          <boxGeometry args={[0.028, 0.028, 0.028]} />
        </mesh>

        {/* Physics-ready 15 racked balls + cue ball */}
        <PoolBalls />
      </group>

      {/* Wall cue rack + 2 cues + triangle rack on left wall */}
      <WallCueRack />
    </group>
  );
}
