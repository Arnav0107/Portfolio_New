import { materials } from './materials';

export function Rug() {
  return (
    <group position={[-0.25, 0, 0.65]}>
      {/* Outer round grey rug */}
      <mesh position={[0, 0.012, 0]} material={materials.rugOuter} receiveShadow>
        <cylinderGeometry args={[1.65, 1.65, 0.024, 48]} />
      </mesh>

      {/* Inner lighter circle */}
      <mesh position={[0, 0.026, 0]} material={materials.rugInner} receiveShadow>
        <cylinderGeometry args={[1.02, 1.02, 0.012, 48]} />
      </mesh>
    </group>
  );
}
