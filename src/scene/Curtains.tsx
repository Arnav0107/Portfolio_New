import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { palette } from '../theme/palette';
import { materials } from './materials';

const CURTAIN_WIDTH = 2.94; // 2.20 window + 0.37 (0.3m) overlap each side
const CURTAIN_HEIGHT = 2.9; // from Y = 0.12 (~0.1m above floor) to Y = 3.02
const PLEAT_CYCLES = 28; // >= 24 vertical pleats
const RING_COUNT = 26;

function createMergedPleatedCurtainsGeometry(): THREE.BufferGeometry {
  const cols = PLEAT_CYCLES * 4;
  const rows = 8;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const thickness = 0.016;

  const midCol = new THREE.Color(palette.curtains.beigeMid);
  const lightCol = new THREE.Color(palette.curtains.beigeHighlight);
  const darkCol = new THREE.Color(palette.curtains.beigeShadow);

  // Build two closed panels (left & right meeting at center Z = 0) into one merged geometry
  const panels: Array<{ zStart: number; zEnd: number; phaseOffset: number }> = [
    { zStart: -CURTAIN_WIDTH / 2, zEnd: -0.008, phaseOffset: 0 },
    { zStart: 0.008, zEnd: CURTAIN_WIDTH / 2, phaseOffset: Math.PI * 0.5 },
  ];

  let vertexOffset = 0;

  for (const panel of panels) {
    const panelCols = cols / 2;

    // Front surface and back surface for solid closed look
    for (const faceSign of [1, -1]) {
      const startV = vertexOffset;
      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        const y = v * CURTAIN_HEIGHT;
        const gather = 0.72 + 0.28 * Math.sin(v * Math.PI * 0.85);
        for (let c = 0; c <= panelCols; c++) {
          const u = c / panelCols;
          const z = THREE.MathUtils.lerp(panel.zStart, panel.zEnd, u);
          const wave = Math.sin(u * Math.PI * PLEAT_CYCLES + panel.phaseOffset);
          const pleat = wave * 0.036 * gather;
          const x = pleat + (faceSign > 0 ? thickness / 2 : -thickness / 2);
          positions.push(x, y, z);

          // Alternating light/dark beige pleat shading around #c2ab88
          const shade =
            wave >= 0
              ? midCol.clone().lerp(lightCol, wave * 0.75)
              : midCol.clone().lerp(darkCol, -wave * 0.85);
          colors.push(shade.r, shade.g, shade.b);
        }
      }

      const stride = panelCols + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < panelCols; c++) {
          const a = startV + r * stride + c;
          const b = a + 1;
          const d = a + stride;
          const e = d + 1;
          if (faceSign > 0) {
            indices.push(a, d, b, b, d, e);
          } else {
            indices.push(a, b, d, b, e, d);
          }
        }
      }

      vertexOffset += (rows + 1) * stride;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function Curtains() {
  const ringsRef = useRef<THREE.InstancedMesh>(null);
  const pleatedGeo = useMemo(() => createMergedPleatedCurtainsGeometry(), []);

  useEffect(() => {
    return () => {
      pleatedGeo.dispose();
    };
  }, [pleatedGeo]);

  useLayoutEffect(() => {
    const inst = ringsRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < RING_COUNT; i++) {
      const t = i / (RING_COUNT - 1);
      const z = THREE.MathUtils.lerp(-CURTAIN_WIDTH / 2 + 0.04, CURTAIN_WIDTH / 2 - 0.04, t);
      dummy.position.set(0, 3.045, z);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[-2.91, 0, 0.65]}>
      {/* Merged 28-pleat warm mid-beige curtain panels */}
      <mesh
        position={[0, 0.12, 0]}
        geometry={pleatedGeo}
        material={materials.curtainBeige}
        castShadow
        receiveShadow
      />

      {/* Dark curtain rod */}
      <mesh
        position={[0, 3.045, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.curtainRod}
        castShadow
      >
        <cylinderGeometry args={[0.02, 0.02, CURTAIN_WIDTH + 0.24, 32]} />
      </mesh>

      {/* Rod finials */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`finial-${side}`}
          position={[0, 3.045, side * (CURTAIN_WIDTH / 2 + 0.13)]}
          material={materials.curtainRod}
          castShadow
        >
          <sphereGeometry args={[0.036, 32, 24]} />
        </mesh>
      ))}

      {/* Curtain rings (instanced) */}
      <instancedMesh
        ref={ringsRef}
        args={[undefined, undefined, RING_COUNT]}
        material={materials.curtainRod}
      >
        <torusGeometry args={[0.03, 0.006, 16, 32]} />
      </instancedMesh>
    </group>
  );
}
