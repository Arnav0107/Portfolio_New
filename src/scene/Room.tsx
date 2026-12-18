import { Environment, Lightformer } from '@react-three/drei';
import { Chair } from './Chair';
import { Desk } from './Desk';
import { Hutch } from './Hutch';
import { Laptop } from './Laptop';
import { ACTIVE_LIGHT_PRESET, LIGHT_PRESETS, Lights } from './Lights';
import { Plant } from './Plant';
import { Rug } from './Rug';
import { Shelf } from './Shelf';
import { Window } from './Window';
import { materials } from './materials';
import { Paintings } from './props/Paintings';
import { WallClock } from './props/WallClock';

function PendantLamp() {
  return (
    <group position={[1.28, 0, -0.92]}>
      {/* Hanging cord */}
      <mesh position={[0, 3.32, 0]} material={materials.lampBrass}>
        <cylinderGeometry args={[0.016, 0.016, 1.15, 32]} />
      </mesh>
      {/* Brass socket housing */}
      <mesh position={[0, 2.71, 0]} material={materials.lampBrass} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 32]} />
      </mesh>
      {/* Warm off-white shade with brass trim collar */}
      <mesh position={[0, 2.55, 0]} material={materials.lampShadeLight} castShadow>
        <cylinderGeometry args={[0.075, 0.31, 0.24, 32]} />
      </mesh>
      <mesh position={[0, 2.66, 0]} material={materials.lampBrass}>
        <cylinderGeometry args={[0.078, 0.088, 0.03, 32]} />
      </mesh>
      {/* Emissive inner bulb */}
      <mesh position={[0, 2.45, 0]} material={materials.lampBulb}>
        <sphereGeometry args={[0.068, 32, 24]} />
      </mesh>
    </group>
  );
}

export function Room() {
  const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];

  return (
    <group>
      <Lights />

      {/* Offline apartment-style IBL environment for metallic materials */}
      <Environment resolution={128} frames={1} environmentIntensity={preset.environmentIntensity}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFD6A3"
          position={[-6, 4, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#FFF2DC"
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#C9D8EB"
          position={[6, 3, 5]}
          rotation={[0, -Math.PI * 0.75, 0]}
          scale={[6, 4, 1]}
        />
      </Environment>

      {/* Wooden base slab */}
      <mesh position={[-0.11, -0.19, -0.11]} material={materials.baseSlab} receiveShadow>
        <boxGeometry args={[6.52, 0.34, 6.52]} />
      </mesh>

      {/* Interior wooden floor */}
      <mesh
        position={[0, -0.01, 0]}
        material={ACTIVE_LIGHT_PRESET === 'evening' ? materials.floorHoney : materials.floor}
        receiveShadow
      >
        <boxGeometry args={[6.0, 0.02, 6.0]} />
      </mesh>

      {/* Back wall (Z = -3.11) */}
      <mesh position={[-0.11, 1.8, -3.11]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[6.22, 3.6, 0.22]} />
      </mesh>

      {/* Left wall around window cutout (X = -3.11) */}
      <mesh position={[-3.11, 0.525, 0]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.05, 6.0]} />
      </mesh>
      <mesh position={[-3.11, 3.225, 0]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.75, 6.0]} />
      </mesh>
      <mesh position={[-3.11, 1.95, -1.725]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.8, 2.55]} />
      </mesh>
      <mesh position={[-3.11, 1.95, 2.375]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.8, 1.25]} />
      </mesh>

      {/* Wood frame trim along top and open edges of the two walls */}
      <mesh position={[-0.11, 3.64, -3.11]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[6.28, 0.08, 0.28]} />
      </mesh>
      <mesh position={[-3.11, 3.64, 0.035]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.08, 6.01]} />
      </mesh>
      <mesh position={[-3.11, 1.82, 3.03]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.26, 3.64, 0.06]} />
      </mesh>
      <mesh position={[3.03, 1.82, -3.11]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.06, 3.64, 0.26]} />
      </mesh>

      {/* Interior baseboards */}
      <mesh position={[0, 0.07, -2.98]} material={materials.baseboard} receiveShadow>
        <boxGeometry args={[6.0, 0.14, 0.04]} />
      </mesh>
      <mesh position={[-2.98, 0.07, 0.02]} material={materials.baseboard} receiveShadow>
        <boxGeometry args={[0.04, 0.14, 5.96]} />
      </mesh>

      {/* Scene objects */}
      <Window />
      <Hutch />
      <Paintings />
      <WallClock position={[2.48, 2.42, -2.98]} />
      <Shelf />
      <Desk />
      <Laptop />
      <Chair />
      <Rug />
      <PendantLamp />

      {/* Procedural plants (dieffenbachia, snake, desk plant + hanging pothos near window) */}
      <Plant position={[-2.35, 0, 2.25]} scale={1.15} variant="dieffenbachia" pot="cream" seed={12} />
      <Plant position={[2.42, 0, 2.15]} scale={0.9} variant="snake" pot="white" seed={24} />
      <Plant position={[2.52, 0.92, -0.65]} scale={0.45} variant="desk" pot="terracotta" seed={36} />
      <Plant
        position={[-2.62, 2.48, 1.55]}
        scale={0.55}
        variant="pothos"
        pot="woven"
        seed={48}
        hanging
      />
    </group>
  );
}
