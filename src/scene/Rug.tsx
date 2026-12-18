import { materials } from './materials';

export function Rug() {
  return (
    <group position={[0.55, 0, -1.25]}>
      {/* Resized round chair-mat under the desk chair */}
      <mesh position={[0, 0.012, 0]} material={materials.rugOuter} receiveShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.024, 48]} />
      </mesh>

      {/* Inner lighter circle */}
      <mesh position={[0, 0.026, 0]} material={materials.rugInner} receiveShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.012, 48]} />
      </mesh>
    </group>
  );
}
