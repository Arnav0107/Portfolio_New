import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { poolEngine } from '../pool/engine';
import { poolStore, usePoolStore } from '../pool/poolStore';
import { playBallClack } from '../pool/sound';
import {
  BALL_COLORS,
  BALL_R,
  FOOT_SPOT_Z,
  HEAD_SPOT_Z,
  POOL_ENABLED,
  RACK_ORDER,
  TABLE_HEIGHT,
} from './pool/constants';

function createPoolBallTexture(
  number: number,
  colorHex: string,
  striped: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    if (number === 0) {
      ctx.fillStyle = colorHex;
      ctx.fillRect(0, 0, 512, 256);
    } else if (striped) {
      ctx.fillStyle = '#F5F2E9';
      ctx.fillRect(0, 0, 512, 256);
      ctx.fillStyle = colorHex;
      ctx.fillRect(0, 68, 512, 120);
    } else {
      ctx.fillStyle = colorHex;
      ctx.fillRect(0, 0, 512, 256);
    }

    if (number > 0) {
      [128, 384].forEach((cx) => {
        ctx.fillStyle = '#F8F6F0';
        ctx.beginPath();
        ctx.arc(cx, 128, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#18191C';
        ctx.font = 'bold 38px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(number), cx, 130);
      });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

interface PoolBallProps {
  number: number;
  initialPos: [number, number, number];
  maxAnisotropy: number;
  registerRef: (number: number, mesh: THREE.Mesh | null) => void;
}

function PoolBall({ number, initialPos, maxAnisotropy, registerRef }: PoolBallProps) {
  const ballRef = useRef<THREE.Mesh>(null);
  const spec = BALL_COLORS[number];

  const texture = useMemo(
    () => createPoolBallTexture(number, spec.color, spec.striped, maxAnisotropy),
    [number, spec.color, spec.striped, maxAnisotropy]
  );

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.16,
        metalness: 0.06,
      }),
    [texture]
  );

  useEffect(() => {
    registerRef(number, ballRef.current);
    return () => {
      registerRef(number, null);
      material.dispose();
      texture.dispose();
    };
  }, [material, number, registerRef, texture]);

  return (
    <mesh
      ref={ballRef}
      name={`ball_${number}`}
      userData={{ number }}
      position={initialPos}
      rotation={[0, -Math.PI / 2, 0]}
      material={material}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[BALL_R, 32, 24]} />
    </mesh>
  );
}

const INITIAL_ROT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));

export function PoolBalls() {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const { rerackVersion } = usePoolStore();

  const ballMeshesRef = useRef<Array<THREE.Mesh | null>>(Array(16).fill(null));
  const prevPositionsRef = useRef<Array<{ x: number; z: number }>>(
    poolEngine.balls.map((b) => ({ x: b.x, z: b.z }))
  );

  const rollAxis = useMemo(() => new THREE.Vector3(), []);
  const rollQuat = useMemo(() => new THREE.Quaternion(), []);

  const ballY = TABLE_HEIGHT + BALL_R;

  const staticLayout = useMemo(() => {
    const spacing = BALL_R * 2.001;
    const rowStepZ = spacing * Math.sin(Math.PI / 3);
    const items: Array<{ number: number; position: [number, number, number] }> = [
      { number: 0, position: [0, ballY, HEAD_SPOT_Z] },
    ];

    RACK_ORDER.forEach((row, rIdx) => {
      const z = FOOT_SPOT_Z - rIdx * rowStepZ;
      row.forEach((num, cIdx) => {
        const x = (cIdx - (row.length - 1) / 2) * spacing;
        items.push({ number: num, position: [x, ballY, z] });
      });
    });

    items.sort((a, b) => a.number - b.number);
    return items;
  }, [ballY]);

  const registerRef = useMemo(
    () => (num: number, mesh: THREE.Mesh | null) => {
      ballMeshesRef.current[num] = mesh;
    },
    []
  );

  // Reset visual orientations and previous-position cache on re-rack
  useEffect(() => {
    if (!POOL_ENABLED) return;
    poolEngine.balls.forEach((b, idx) => {
      prevPositionsRef.current[idx] = { x: b.x, z: b.z };
      const mesh = ballMeshesRef.current[b.number];
      if (mesh) {
        mesh.visible = true;
        mesh.scale.setScalar(1);
        mesh.position.set(b.x, ballY, b.z);
        mesh.quaternion.copy(INITIAL_ROT);
      }
    });
  }, [ballY, rerackVersion]);

  useFrame((_, delta) => {
    if (!POOL_ENABLED) return;

    const events = poolEngine.step(delta);
    for (let e = 0; e < events.length; e++) {
      const ev = events[e];
      if (ev.type === 'ball') {
        playBallClack(ev.speed);
      } else if (ev.type === 'cushion') {
        playBallClack(ev.speed * 0.65);
      } else if (ev.type === 'pocket') {
        playBallClack(1.6);
      }
    }

    const atRest = poolEngine.isAtRest();
    const animating = poolEngine.hasActiveAnimations();

    // Scratch handling: respawn cue ball at head spot once all balls rest
    const cueBall = poolEngine.balls[0];
    if (cueBall && cueBall.pocketed && atRest && !animating) {
      poolEngine.respawnCueBall();
      prevPositionsRef.current[0] = { x: cueBall.x, z: cueBall.z };
      const cueMesh = ballMeshesRef.current[0];
      if (cueMesh) {
        cueMesh.visible = true;
        cueMesh.scale.setScalar(1);
        cueMesh.position.set(cueBall.x, ballY, cueBall.z);
      }
    }

    poolStore.setBallsMoving(!atRest);
    if (events.some((ev) => ev.type === 'pocket')) {
      poolStore.syncPocketed(poolEngine.getPocketedNumbers());
    }

    // Update Three.js ball meshes directly via refs (no React re-render per frame)
    for (let i = 0; i < poolEngine.balls.length; i++) {
      const b = poolEngine.balls[i];
      const mesh = ballMeshesRef.current[b.number];
      if (!mesh) continue;

      if (b.pocketed) {
        if (b.pocketProgress >= 1) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
          const p = b.pocketProgress;
          const ease = p * p;
          const x = THREE.MathUtils.lerp(b.x, b.pocketX, ease);
          const z = THREE.MathUtils.lerp(b.z, b.pocketZ, ease);
          const y = ballY - ease * (BALL_R * 1.65);
          const scale = Math.max(0.05, 1 - p * 0.9);
          mesh.position.set(x, y, z);
          mesh.scale.setScalar(scale);
        }
        continue;
      }

      mesh.visible = true;
      mesh.scale.setScalar(1);
      mesh.position.set(b.x, ballY, b.z);

      const prev = prevPositionsRef.current[i];
      const dx = b.x - prev.x;
      const dz = b.z - prev.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 1e-6) {
        // Axis perpendicular to horizontal velocity (dx, 0, dz) in XZ: (dz, 0, -dx)
        rollAxis.set(dz / dist, 0, -dx / dist);
        rollQuat.setFromAxisAngle(rollAxis, dist / BALL_R);
        mesh.quaternion.premultiply(rollQuat);
        prev.x = b.x;
        prev.z = b.z;
      }
    }
  });

  return (
    <group name="pool_balls">
      {staticLayout.map((b) => (
        <PoolBall
          key={`pool-ball-${b.number}`}
          number={b.number}
          initialPos={b.position}
          maxAnisotropy={maxAnisotropy}
          registerRef={registerRef}
        />
      ))}
    </group>
  );
}
