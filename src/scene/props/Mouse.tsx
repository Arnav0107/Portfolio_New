import { RoundedBox } from '@react-three/drei';
import { materials } from '../materials';

interface MouseProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Mouse({ position, rotation = [0, 0, 0] }: MouseProps) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox
        args={[0.072, 0.03, 0.12]}
        radius={0.014}
        smoothness={3}
        position={[0, 0.015, 0]}
        material={materials.laptopBody}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 0.03, -0.025]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.laptopKeycap}
      >
        <cylinderGeometry args={[0.007, 0.007, 0.01, 32]} />
      </mesh>
    </group>
  );
}
