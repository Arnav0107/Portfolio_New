import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { materials } from './materials';

function createGeoPillowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F2EFE8';
    ctx.fillRect(0, 0, 1024, 1024);

    // Crisp monochrome geometric diamond + stripe pattern
    ctx.strokeStyle = '#25272B';
    ctx.lineWidth = 26;

    for (let y = 0; y <= 1024; y += 256) {
      for (let x = 0; x <= 1024; x += 256) {
        ctx.beginPath();
        ctx.moveTo(x, y - 110);
        ctx.lineTo(x + 110, y);
        ctx.lineTo(x, y + 110);
        ctx.lineTo(x - 110, y);
        ctx.closePath();
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#25272B';
    ctx.fillRect(0, 488, 1024, 48);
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

const SEAT_XS = [-0.72, 0, 0.72];
const LEG_POSITIONS: Array<[number, number]> = [
  [-1.12, -0.4],
  [1.12, -0.4],
  [-1.12, 0.4],
  [1.12, 0.4],
];

export function Couch() {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const pillowTex = useMemo(() => createGeoPillowTexture(maxAnisotropy), [maxAnisotropy]);
  const geoPillowMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: pillowTex, roughness: 0.92 }),
    [pillowTex]
  );

  useEffect(() => {
    return () => {
      geoPillowMat.dispose();
      pillowTex.dispose();
    };
  }, [geoPillowMat, pillowTex]);

  // 3-seater slate sofa against left wall under curtains, centered on window (Z = +0.65)
  return (
    <group position={[-2.4, 0, 0.65]} rotation={[0, Math.PI / 2, 0]}>
      {/* Short dark wood legs */}
      {LEG_POSITIONS.map(([x, z], idx) => (
        <mesh key={`sofa-leg-${idx}`} position={[x, 0.06, z]} material={materials.couchLegs} castShadow>
          <cylinderGeometry args={[0.036, 0.026, 0.12, 32]} />
        </mesh>
      ))}

      {/* Lower base frame (darker off-white seam shadow tone) */}
      <RoundedBox
        args={[2.46, 0.24, 1.02]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.24, 0]}
        material={materials.couchOffWhiteSeam}
        castShadow
        receiveShadow
      />

      {/* Backrest structural frame */}
      <RoundedBox
        args={[2.46, 0.56, 0.24]}
        radius={0.04}
        smoothness={4}
        position={[0, 0.56, -0.39]}
        material={materials.couchOffWhiteSeam}
        castShadow
        receiveShadow
      />

      {/* 3 thick off-white seat cushions + subtle darker seam lines */}
      {SEAT_XS.map((x, idx) => (
        <RoundedBox
          key={`seat-cushion-${idx}`}
          args={[0.7, 0.17, 0.78]}
          radius={0.045}
          smoothness={4}
          position={[x, 0.44, 0.08]}
          material={materials.couchOffWhite}
          castShadow
          receiveShadow
        />
      ))}
      {([-0.36, 0.36] as const).map((x, idx) => (
        <mesh key={`seat-seam-${idx}`} position={[x, 0.445, 0.08]} material={materials.couchOffWhiteSeam}>
          <boxGeometry args={[0.022, 0.15, 0.72]} />
        </mesh>
      ))}

      {/* 3 plush off-white back cushions + subtle darker seam lines */}
      {SEAT_XS.map((x, idx) => (
        <RoundedBox
          key={`back-cushion-${idx}`}
          args={[0.69, 0.44, 0.22]}
          radius={0.045}
          smoothness={4}
          position={[x, 0.66, -0.22]}
          rotation={[-0.14, 0, 0]}
          material={materials.couchOffWhite}
          castShadow
          receiveShadow
        />
      ))}
      {([-0.355, 0.355] as const).map((x, idx) => (
        <mesh
          key={`back-seam-${idx}`}
          position={[x, 0.66, -0.22]}
          rotation={[-0.14, 0, 0]}
          material={materials.couchOffWhiteSeam}
        >
          <boxGeometry args={[0.022, 0.38, 0.2]} />
        </mesh>
      ))}

      {/* Rolled armrests (left & right) */}
      {([-1.14, 1.14] as const).map((x, idx) => (
        <group key={`armrest-${idx}`} position={[x, 0.45, 0.02]}>
          <RoundedBox
            args={[0.2, 0.34, 0.98]}
            radius={0.035}
            smoothness={4}
            material={materials.couchOffWhite}
            castShadow
            receiveShadow
          />
          <mesh
            position={[0, 0.17, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.couchOffWhite}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.105, 0.105, 0.96, 32]} />
          </mesh>
        </group>
      ))}

      {/* 2 throw pillows: one sage green, one black/white geometric */}
      <RoundedBox
        args={[0.34, 0.32, 0.11]}
        radius={0.04}
        smoothness={4}
        position={[-0.82, 0.66, -0.02]}
        rotation={[-0.22, 0.36, 0.12]}
        material={materials.couchPillowSage}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.32, 0.31, 0.11]}
        radius={0.04}
        smoothness={4}
        position={[0.78, 0.65, -0.01]}
        rotation={[-0.2, -0.4, -0.1]}
        material={geoPillowMat}
        castShadow
        receiveShadow
      />

      {/* Folded terracotta throw blanket draped over right armrest */}
      <group position={[1.14, 0.66, 0.14]}>
        <RoundedBox
          args={[0.25, 0.065, 0.48]}
          radius={0.028}
          smoothness={4}
          material={materials.couchThrow}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[0.055, 0.28, 0.46]}
          radius={0.022}
          smoothness={3}
          position={[0.11, -0.13, 0]}
          rotation={[0, 0, 0.08]}
          material={materials.couchThrow}
          castShadow
        />
      </group>
    </group>
  );
}
