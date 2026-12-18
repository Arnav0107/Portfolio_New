import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { palette } from '../theme/palette';
import { materials } from './materials';

export type PlantVariety = 'dieffenbachia' | 'pothos' | 'desk' | 'snake';
export type PlantPot = 'terracotta' | 'white' | 'woven' | 'cream';

interface PlantProps {
  position: [number, number, number];
  scale?: number;
  variant?: PlantVariety;
  pot?: PlantPot;
  seed?: number;
  hanging?: boolean;
}

interface LeafTransform {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
}

const MAX_SWAY_RAD = THREE.MathUtils.degToRad(1.5);
const LEAF_CURVE_SEGMENTS = 28; // >= 24 segments

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createShapeLeafGeometry(
  variety: PlantVariety,
  arch: number,
  variegated: boolean
): THREE.BufferGeometry {
  // Build pointed/heart/round leaf outline via THREE.Shape (>= 24 segments)
  const shape = new THREE.Shape();
  let rightCurve: THREE.CubicBezierCurve;

  if (variety === 'pothos') {
    shape.moveTo(0, 0.1);
    rightCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0, 0.1),
      new THREE.Vector2(0.34, -0.08),
      new THREE.Vector2(0.58, 0.36),
      new THREE.Vector2(0, 1)
    );
    shape.bezierCurveTo(0.34, -0.08, 0.58, 0.36, 0, 1);
    shape.bezierCurveTo(-0.58, 0.36, -0.34, -0.08, 0, 0.1);
  } else if (variety === 'desk') {
    shape.moveTo(0, 0);
    rightCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.56, 0.14),
      new THREE.Vector2(0.56, 0.84),
      new THREE.Vector2(0, 1)
    );
    shape.bezierCurveTo(0.56, 0.14, 0.56, 0.84, 0, 1);
    shape.bezierCurveTo(-0.56, 0.84, -0.56, 0.14, 0, 0);
  } else if (variety === 'snake') {
    shape.moveTo(0, 0);
    rightCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.24, 0.24),
      new THREE.Vector2(0.2, 0.72),
      new THREE.Vector2(0, 1)
    );
    shape.bezierCurveTo(0.24, 0.24, 0.2, 0.72, 0, 1);
    shape.bezierCurveTo(-0.2, 0.72, -0.24, 0.24, 0, 0);
  } else {
    // Dieffenbachia large broad pointed oval
    shape.moveTo(0, 0);
    rightCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.46, 0.18),
      new THREE.Vector2(0.54, 0.62),
      new THREE.Vector2(0, 1)
    );
    shape.bezierCurveTo(0.46, 0.18, 0.54, 0.62, 0, 1);
    shape.bezierCurveTo(-0.54, 0.62, -0.46, 0.18, 0, 0);
  }

  // Ensure the THREE.Shape outline has 28+ curve points and build ribbed 3D mesh with midrib & vertex colors
  const outlinePoints = rightCurve.getPoints(LEAF_CURVE_SEGMENTS);
  const rows = outlinePoints.length;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const baseColor = new THREE.Color(palette.plant.leafDark);
  const tipColor = new THREE.Color(palette.plant.leafLight);
  const midribColor = new THREE.Color(palette.plant.midribLight);
  const variegationColor = new THREE.Color(palette.plant.variegationCream);

  for (let i = 0; i < rows; i++) {
    const pt = outlinePoints[i];
    const t = i / (rows - 1);
    const zBend = -Math.pow(t, 1.65) * arch;
    const zEdge = zBend + Math.abs(pt.x) * 0.12;
    const zMid = zBend + 0.016 * Math.sin(t * Math.PI);

    // 3 vertices per station: left edge, center midrib, right edge
    positions.push(-pt.x, pt.y, zEdge);
    positions.push(0, pt.y, zMid);
    positions.push(pt.x, pt.y, zEdge);

    const bladeColor = baseColor.clone().lerp(tipColor, t);
    if (variegated && t > 0.22 && t < 0.78 && Math.sin(t * 18) > 0.15) {
      bladeColor.lerp(variegationColor, 0.55);
    }

    const midColor = midribColor.clone().lerp(variegationColor, variegated ? 0.35 : 0.1);

    colors.push(bladeColor.r, bladeColor.g, bladeColor.b);
    colors.push(midColor.r, midColor.g, midColor.b);
    colors.push(bladeColor.r, bladeColor.g, bladeColor.b);

    if (i < rows - 1) {
      const a = i * 3;
      const b = a + 1;
      const c = a + 2;
      const d = (i + 1) * 3;
      const e = d + 1;
      const f = d + 2;

      indices.push(a, b, d, b, e, d);
      indices.push(b, c, e, c, f, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const LEAF_GEOMETRIES: Record<PlantVariety, THREE.BufferGeometry> = {
  dieffenbachia: createShapeLeafGeometry('dieffenbachia', 0.26, true),
  pothos: createShapeLeafGeometry('pothos', 0.18, false),
  desk: createShapeLeafGeometry('desk', 0.16, false),
  snake: createShapeLeafGeometry('snake', 0.1, false),
};

interface BuiltPlantData {
  leaves: LeafTransform[];
  stems: Array<{ start: [number, number, number]; end: [number, number, number] }>;
  vineGeos: THREE.BufferGeometry[];
}

function buildPlantData(variant: PlantVariety, seed: number): BuiltPlantData {
  const rand = createSeededRandom(seed);
  const leaves: LeafTransform[] = [];
  const stems: Array<{ start: [number, number, number]; end: [number, number, number] }> = [];
  const vineGeos: THREE.BufferGeometry[] = [];

  if (variant === 'dieffenbachia') {
    const count = 17;
    for (let i = 0; i < count; i++) {
      const yaw = i * 2.39996 + (rand() - 0.5) * 0.22;
      const ring = i / (count - 1);
      const stemLen = 0.22 + (1 - ring) * 0.18 + rand() * 0.08;
      const spread = 0.06 + ring * 0.17;
      const endPos: [number, number, number] = [
        Math.sin(yaw) * spread,
        0.41 + stemLen,
        Math.cos(yaw) * spread,
      ];
      stems.push({ start: [0, 0.4, 0], end: endPos });

      const len = 0.34 + rand() * 0.14;
      const wid = len * (0.52 + rand() * 0.12);
      const pitch = 0.48 + ring * 0.58 + (rand() - 0.5) * 0.14;
      leaves.push({
        pos: endPos,
        rot: [pitch, yaw, (rand() - 0.5) * 0.16],
        scale: [wid, len, 1],
      });
    }
  } else if (variant === 'pothos') {
    const vineCount = 6;
    for (let v = 0; v < vineCount; v++) {
      const baseYaw = -0.45 + (v / (vineCount - 1)) * 2.5 + (rand() - 0.5) * 0.15;
      const drop = 0.58 + rand() * 0.48;
      const out = 0.22 + rand() * 0.1;

      const p0 = new THREE.Vector3(Math.sin(baseYaw) * 0.07, 0.42, Math.cos(baseYaw) * 0.07);
      const p1 = new THREE.Vector3(Math.sin(baseYaw) * 0.2, 0.47, Math.cos(baseYaw) * 0.2);
      const p2 = new THREE.Vector3(
        Math.sin(baseYaw) * (out + 0.05),
        0.24 - drop * 0.25,
        Math.cos(baseYaw) * (out + 0.05)
      );
      const p3 = new THREE.Vector3(
        Math.sin(baseYaw + 0.15) * out,
        0.34 - drop,
        Math.cos(baseYaw + 0.15) * out
      );

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      vineGeos.push(new THREE.TubeGeometry(curve, 32, 0.007, 8, false));

      const leavesPerVine = 5;
      for (let j = 0; j < leavesPerVine; j++) {
        const u = 0.18 + (j / (leavesPerVine - 1)) * 0.8;
        const pt = curve.getPoint(u);
        const sideSign = j % 2 === 0 ? 1 : -1;
        const size = 0.12 + (1 - u * 0.25) * 0.05 + rand() * 0.025;
        leaves.push({
          pos: [pt.x, pt.y, pt.z],
          rot: [1.3 + u * 0.75, baseYaw + sideSign * 0.55, sideSign * 0.35],
          scale: [size * 0.9, size, 1],
        });
      }
    }
  } else if (variant === 'snake') {
    const count = 18;
    for (let i = 0; i < count; i++) {
      const yaw = i * 2.39996 + (rand() - 0.5) * 0.2;
      const radius = 0.02 + Math.sqrt(i / count) * 0.12;
      const height = 0.44 + (1 - i / count) * 0.28 + rand() * 0.1;
      const width = 0.095 + rand() * 0.03;
      const tilt = 0.06 + (i / count) * 0.2;

      leaves.push({
        pos: [Math.sin(yaw) * radius, 0.4, Math.cos(yaw) * radius],
        rot: [tilt, yaw, (rand() - 0.5) * 0.14],
        scale: [width, height, 1],
      });
    }
  } else {
    // Small desk plant: 9 round leaves
    const count = 9;
    for (let i = 0; i < count; i++) {
      const yaw = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const ring = i < 3 ? 0.3 : 0.85;
      const stemLen = 0.06 + (1 - ring) * 0.07;
      const spread = 0.03 + ring * 0.07;
      const endPos: [number, number, number] = [
        Math.sin(yaw) * spread,
        0.41 + stemLen,
        Math.cos(yaw) * spread,
      ];
      stems.push({ start: [0, 0.4, 0], end: endPos });

      const size = 0.18 + rand() * 0.06;
      leaves.push({
        pos: endPos,
        rot: [0.45 + ring * 0.55, yaw, (rand() - 0.5) * 0.2],
        scale: [size * 0.92, size, 1],
      });
    }
  }

  return { leaves, stems, vineGeos };
}

export function Plant({
  position,
  scale = 1,
  variant = 'dieffenbachia',
  pot = 'cream',
  seed = 42,
  hanging = false,
}: PlantProps) {
  const foliageRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const stemsRef = useRef<THREE.InstancedMesh>(null);

  const { leaves, stems, vineGeos } = useMemo(() => buildPlantData(variant, seed), [variant, seed]);
  const swayPhase = useMemo(() => (seed % 23) * 0.55, [seed]);

  useEffect(() => {
    return () => {
      vineGeos.forEach((geo) => geo.dispose());
    };
  }, [vineGeos]);

  const potMaterial =
    pot === 'terracotta'
      ? materials.potTerracotta
      : pot === 'white'
        ? materials.potWhite
        : pot === 'woven'
          ? materials.potWoven
          : materials.potCream;

  useLayoutEffect(() => {
    const inst = leavesRef.current;
    if (inst) {
      const dummy = new THREE.Object3D();
      leaves.forEach((leaf, idx) => {
        dummy.position.set(...leaf.pos);
        dummy.rotation.set(leaf.rot[0], leaf.rot[1], leaf.rot[2], 'YXZ');
        dummy.scale.set(...leaf.scale);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
    }

    const stemInst = stemsRef.current;
    if (stemInst && stems.length > 0) {
      const dummy = new THREE.Object3D();
      const up = new THREE.Vector3(0, 1, 0);
      stems.forEach((stem, idx) => {
        const s = new THREE.Vector3(...stem.start);
        const e = new THREE.Vector3(...stem.end);
        const dir = e.clone().sub(s);
        const len = dir.length();
        dummy.position.copy(s).addScaledVector(dir, 0.5);
        dummy.quaternion.setFromUnitVectors(up, dir.normalize());
        dummy.scale.set(1, len, 1);
        dummy.updateMatrix();
        stemInst.setMatrixAt(idx, dummy.matrix);
      });
      stemInst.instanceMatrix.needsUpdate = true;
    }
  }, [leaves, stems]);

  useFrame((state) => {
    if (!foliageRef.current) return;
    const t = state.clock.elapsedTime;
    foliageRef.current.rotation.z = Math.sin(t * 0.85 + swayPhase) * MAX_SWAY_RAD;
    foliageRef.current.rotation.x = Math.cos(t * 0.65 + swayPhase) * (MAX_SWAY_RAD * 0.55);
  });

  return (
    <group position={position} scale={scale}>
      {/* Pot */}
      <mesh position={[0, 0.21, 0]} material={potMaterial} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.16, 0.42, 32]} />
      </mesh>

      {pot === 'woven' && (
        <mesh position={[0, 0.39, 0]} material={materials.potWovenRim} castShadow>
          <cylinderGeometry args={[0.23, 0.225, 0.055, 32]} />
        </mesh>
      )}

      {/* Hanging cords if suspended near the window */}
      {hanging && (
        <group>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
            <mesh
              key={`hang-cord-${i}`}
              position={[Math.sin(angle) * 0.11, 1.22, Math.cos(angle) * 0.11]}
              rotation={[Math.cos(angle) * 0.07, 0, -Math.sin(angle) * 0.07]}
              material={materials.potWovenRim}
            >
              <cylinderGeometry args={[0.008, 0.008, 1.65, 32]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Soil disc */}
      <mesh position={[0, 0.405, 0]} material={materials.soil} receiveShadow>
        <cylinderGeometry args={[0.195, 0.195, 0.02, 32]} />
      </mesh>

      {/* Swaying procedural leaves + stems/vines */}
      <group ref={foliageRef}>
        {stems.length > 0 && (
          <instancedMesh
            ref={stemsRef}
            args={[undefined, undefined, stems.length]}
            material={materials.leafDark}
            castShadow
          >
            <cylinderGeometry args={[0.009, 0.012, 1, 32]} />
          </instancedMesh>
        )}

        {vineGeos.map((geo, idx) => (
          <mesh key={`vine-${idx}`} geometry={geo} material={materials.leafMid} castShadow />
        ))}

        <instancedMesh
          ref={leavesRef}
          args={[LEAF_GEOMETRIES[variant], materials.proceduralLeafVertexColor, leaves.length]}
          castShadow
          receiveShadow
        />
      </group>
    </group>
  );
}
