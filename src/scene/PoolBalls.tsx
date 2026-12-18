import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BALL_COLORS,
  BALL_R,
  FOOT_SPOT_Z,
  HEAD_SPOT_Z,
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
      // Crisp white number circles on opposite sides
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
  position: [number, number, number];
  maxAnisotropy: number;
}

function PoolBall({ number, position, maxAnisotropy }: PoolBallProps) {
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
    return () => {
      material.dispose();
      texture.dispose();
    };
  }, [material, texture]);

  return (
    <mesh
      ref={ballRef}
      name={`ball_${number}`}
      userData={{ number }}
      position={position}
      rotation={[0, -Math.PI / 2, 0]}
      material={material}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[BALL_R, 32, 24]} />
    </mesh>
  );
}

export function PoolBalls() {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const ballY = TABLE_HEIGHT + BALL_R;

  const rackedBalls = useMemo(() => {
    const spacing = BALL_R * 2.04;
    const rowStepZ = spacing * Math.sin(Math.PI / 3);
    const items: Array<{ number: number; position: [number, number, number] }> = [];

    RACK_ORDER.forEach((row, rIdx) => {
      const z = FOOT_SPOT_Z - rIdx * rowStepZ;
      row.forEach((num, cIdx) => {
        const x = (cIdx - (row.length - 1) / 2) * spacing;
        items.push({ number: num, position: [x, ballY, z] });
      });
    });

    return items;
  }, [ballY]);

  return (
    <group name="pool_balls">
      {/* Cue ball on head spot */}
      <PoolBall number={0} position={[0, ballY, HEAD_SPOT_Z]} maxAnisotropy={maxAnisotropy} />

      {/* 15 racked balls in triangle at foot spot */}
      {rackedBalls.map((b) => (
        <PoolBall
          key={`pool-ball-${b.number}`}
          number={b.number}
          position={b.position}
          maxAnisotropy={maxAnisotropy}
        />
      ))}
    </group>
  );
}
