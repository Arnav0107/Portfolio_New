import { useLayoutEffect, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { materials } from '../materials';

const ROWS = 4;
const COLS = 14;
const KEY_COUNT = ROWS * COLS;

interface KeyboardProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Keyboard({ position, rotation = [0, 0, 0] }: KeyboardProps) {
  const keysRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const inst = keysRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * 0.029;
        const z = (r - (ROWS - 1) / 2) * 0.031;
        dummy.position.set(x, 0.017, z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox
        args={[0.44, 0.014, 0.15]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.007, 0]}
        material={materials.laptopBody}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={keysRef}
        args={[undefined, undefined, KEY_COUNT]}
        material={materials.laptopKeycap}
        castShadow
      >
        <boxGeometry args={[0.024, 0.007, 0.024]} />
      </instancedMesh>
    </group>
  );
}
