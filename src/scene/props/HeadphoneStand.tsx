import { RoundedBox } from '@react-three/drei';
import { materials } from '../materials';

interface HeadphoneStandProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function HeadphoneStand({ position, rotation = [0, 0, 0] }: HeadphoneStandProps) {
  return (
    <group position={position} rotation={rotation}>
      {/* Weighted round wood base */}
      <mesh position={[0, 0.012, 0]} material={materials.headphoneWood} castShadow receiveShadow>
        <cylinderGeometry args={[0.085, 0.092, 0.024, 32]} />
      </mesh>

      {/* Vertical metal pole */}
      <mesh position={[0, 0.16, -0.01]} material={materials.headphoneMetal} castShadow>
        <cylinderGeometry args={[0.009, 0.009, 0.28, 32]} />
      </mesh>

      {/* Curved hanger saddle top */}
      <RoundedBox
        args={[0.048, 0.024, 0.08]}
        radius={0.01}
        smoothness={3}
        position={[0, 0.305, -0.01]}
        material={materials.headphoneWood}
        castShadow
      />

      {/* Over-ear headphones hanging on the saddle */}
      <group position={[0, 0.235, 0.005]}>
        {/* Headband arc */}
        <mesh material={materials.headphoneShell} castShadow>
          <torusGeometry args={[0.084, 0.011, 16, 32, Math.PI]} />
        </mesh>

        {/* Left & right ear cups + soft cushions */}
        {([-1, 1] as const).map((side) => (
          <group key={`earcup-${side}`} position={[side * 0.084, -0.036, 0]}>
            <mesh
              position={[side * 0.01, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.headphoneShell}
              castShadow
            >
              <cylinderGeometry args={[0.042, 0.04, 0.026, 32]} />
            </mesh>
            <mesh
              position={[-side * 0.006, 0, 0]}
              rotation={[0, Math.PI / 2, 0]}
              material={materials.headphoneCushion}
              castShadow
            >
              <torusGeometry args={[0.034, 0.011, 16, 32]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
