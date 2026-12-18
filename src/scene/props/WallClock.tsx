import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { materials } from '../materials';

interface WallClockProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function WallClock({ position, rotation = [0, 0, 0] }: WallClockProps) {
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);
  const lastSecRef = useRef(-1);

  useLayoutEffect(() => {
    const inst = ticksRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const r = 0.175;
      dummy.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.022);
      dummy.rotation.set(0, 0, -angle);
      dummy.scale.set(i % 3 === 0 ? 0.012 : 0.007, i % 3 === 0 ? 0.028 : 0.018, 0.004);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const now = new Date();
    const sec = now.getSeconds();
    if (sec === lastSecRef.current) return;
    lastSecRef.current = sec;

    const min = now.getMinutes();
    const hrs = now.getHours() % 12;

    if (secondRef.current) {
      secondRef.current.rotation.z = -(sec / 60) * Math.PI * 2;
    }
    if (minuteRef.current) {
      minuteRef.current.rotation.z = -((min + sec / 60) / 60) * Math.PI * 2;
    }
    if (hourRef.current) {
      hourRef.current.rotation.z = -((hrs + min / 60) / 12) * Math.PI * 2;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Thick wooden outer rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.clockRim} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 32]} />
      </mesh>

      {/* Cream clock face */}
      <mesh position={[0, 0, 0.008]} rotation={[Math.PI / 2, 0, 0]} material={materials.clockFace}>
        <cylinderGeometry args={[0.21, 0.21, 0.028, 32]} />
      </mesh>

      {/* 12 hour ticks */}
      <instancedMesh
        ref={ticksRef}
        args={[undefined, undefined, 12]}
        material={materials.clockTick}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Hour hand */}
      <group ref={hourRef} position={[0, 0, 0.025]}>
        <mesh position={[0, 0.052, 0]} material={materials.clockHandDark}>
          <boxGeometry args={[0.013, 0.104, 0.004]} />
        </mesh>
      </group>

      {/* Minute hand */}
      <group ref={minuteRef} position={[0, 0, 0.029]}>
        <mesh position={[0, 0.074, 0]} material={materials.clockHandDark}>
          <boxGeometry args={[0.009, 0.148, 0.004]} />
        </mesh>
      </group>

      {/* Second hand */}
      <group ref={secondRef} position={[0, 0, 0.033]}>
        <mesh position={[0, 0.076, 0]} material={materials.clockSecondRed}>
          <boxGeometry args={[0.004, 0.165, 0.003]} />
        </mesh>
      </group>

      {/* Center pin */}
      <mesh position={[0, 0, 0.036]} rotation={[Math.PI / 2, 0, 0]} material={materials.clockHandDark}>
        <cylinderGeometry args={[0.01, 0.01, 0.006, 32]} />
      </mesh>
    </group>
  );
}
