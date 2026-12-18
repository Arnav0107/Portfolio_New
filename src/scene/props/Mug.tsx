import { materials } from '../materials';

interface MugProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Mug({ position, rotation = [0, 0, 0] }: MugProps) {
  return (
    <group position={position} rotation={rotation}>
      {/* Mug body */}
      <mesh position={[0, 0.05, 0]} material={materials.mugCeramic} castShadow receiveShadow>
        <cylinderGeometry args={[0.046, 0.044, 0.1, 32]} />
      </mesh>

      {/* Coffee surface */}
      <mesh position={[0, 0.098, 0]} material={materials.mugCoffee}>
        <cylinderGeometry args={[0.039, 0.039, 0.004, 32]} />
      </mesh>

      {/* Curved C-handle */}
      <mesh
        position={[0.046, 0.05, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        material={materials.mugCeramic}
        castShadow
      >
        <torusGeometry args={[0.028, 0.0075, 16, 32, Math.PI]} />
      </mesh>
    </group>
  );
}
