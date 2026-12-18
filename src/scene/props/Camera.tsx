import { RoundedBox } from '@react-three/drei';
import { materials } from '../materials';

interface CameraProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Camera({ position, rotation = [0, 0, 0] }: CameraProps) {
  return (
    <group position={position} rotation={rotation}>
      {/* Camera body */}
      <RoundedBox
        args={[0.16, 0.095, 0.065]}
        radius={0.012}
        smoothness={3}
        position={[0, 0.0475, 0]}
        material={materials.cameraBody}
        castShadow
        receiveShadow
      />

      {/* Top viewfinder hump */}
      <RoundedBox
        args={[0.065, 0.025, 0.052]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.102, 0]}
        material={materials.cameraGrip}
        castShadow
      />

      {/* Lens barrel */}
      <mesh
        position={[0.01, 0.048, 0.055]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.cameraLens}
        castShadow
      >
        <cylinderGeometry args={[0.036, 0.038, 0.052, 32]} />
      </mesh>

      {/* Lens glass disc */}
      <mesh
        position={[0.01, 0.048, 0.082]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.cameraGlass}
      >
        <cylinderGeometry args={[0.028, 0.028, 0.004, 32]} />
      </mesh>

      {/* Top control dial */}
      <mesh position={[-0.048, 0.1, 0]} material={materials.cameraDial} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.012, 32]} />
      </mesh>
    </group>
  );
}
