import { materials } from '../materials';

export function PendantLamp() {
  return (
    <group position={[1.28, 0, -0.92]}>
      <mesh position={[0, 3.32, 0]} material={materials.lampBrass}>
        <cylinderGeometry args={[0.016, 0.016, 1.15, 32]} />
      </mesh>
      <mesh position={[0, 2.71, 0]} material={materials.lampBrass} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 32]} />
      </mesh>
      <mesh position={[0, 2.55, 0]} material={materials.lampShadeLight} castShadow>
        <cylinderGeometry args={[0.075, 0.31, 0.24, 32]} />
      </mesh>
      <mesh position={[0, 2.66, 0]} material={materials.lampBrass}>
        <cylinderGeometry args={[0.078, 0.088, 0.03, 32]} />
      </mesh>
      <mesh position={[0, 2.45, 0]} material={materials.lampBulb}>
        <sphereGeometry args={[0.068, 32, 24]} />
      </mesh>
    </group>
  );
}
