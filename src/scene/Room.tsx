import { Environment, Lightformer } from '@react-three/drei';
import { Interactive } from '../components/Interactive';
import { FEATURES } from '../config/features';
import { useIntroMaterialMultiplier } from '../intro/useIntroMultiplier';
import { useViewStore, viewStore } from '../view/viewStore';
import { AC } from './AC';
import { Chair } from './Chair';
import { Couch } from './Couch';
import { Curtains } from './Curtains';
import { Desk } from './Desk';
import { Hutch } from './Hutch';
import { Laptop } from './Laptop';
import { Lights } from './Lights';
import { ACTIVE_LIGHT_PRESET, LIGHT_PRESETS } from './Lights';
import { Medals } from './Medals';
import { Plant } from './Plant';
import { PoolTable } from './PoolTable';
import { Rug } from './Rug';
import { Shelf } from './Shelf';
import { Window } from './Window';
import { materials } from './materials';
import { Paintings } from './props/Paintings';
import { WallClock } from './props/WallClock';

export function Room() {
  const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];
  const { mode } = useViewStore();
  const isSeated = mode === 'seated';

  useIntroMaterialMultiplier(materials.ledWarmStrip, 1.5, 'leds');
  useIntroMaterialMultiplier(materials.windowGlassEvening, 0.28, 'ambient');

  // Room enlarged +25% on +Z (X: [-3.00..+3.00], Z: [-3.00..+4.50]) for couch & 6ft pool table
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

      {/* Wooden base slab (6.52 x 8.02, centered at [-0.11, -0.19, 0.64]) */}
      <mesh position={[-0.11, -0.19, 0.64]} material={materials.baseSlab} receiveShadow>
        <boxGeometry args={[6.52, 0.34, 8.02]} />
      </mesh>

      {/* Interior wooden floor (6.0 x 7.5, Z from -3.00 to +4.50) */}
      <mesh
        position={[0, -0.01, 0.75]}
        material={ACTIVE_LIGHT_PRESET === 'evening' ? materials.floorHoney : materials.floor}
        receiveShadow
      >
        <boxGeometry args={[6.0, 0.02, 7.5]} />
      </mesh>

      {/* Back wall (Z = -3.11) */}
      <mesh position={[-0.11, 1.8, -3.11]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[6.22, 3.6, 0.22]} />
      </mesh>

      {/* Left wall around window cutout (X = -3.11, extended to Z = +4.50) */}
      <mesh position={[-3.11, 0.525, 0.75]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.05, 7.5]} />
      </mesh>
      <mesh position={[-3.11, 3.225, 0.75]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.75, 7.5]} />
      </mesh>
      <mesh position={[-3.11, 1.95, -1.725]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.8, 2.55]} />
      </mesh>
      <mesh position={[-3.11, 1.95, 3.125]} material={materials.wall} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.8, 2.75]} />
      </mesh>

      {/* Wood frame trim along top and open edges of the two walls */}
      <mesh position={[-0.11, 3.64, -3.11]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[6.28, 0.08, 0.28]} />
      </mesh>
      <mesh position={[-3.11, 3.64, 0.785]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.08, 7.51]} />
      </mesh>
      <mesh position={[-3.11, 1.82, 4.53]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.26, 3.64, 0.06]} />
      </mesh>
      <mesh position={[3.03, 1.82, -3.11]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[0.06, 3.64, 0.26]} />
      </mesh>

      {/* Interior baseboards */}
      <mesh position={[0, 0.07, -2.98]} material={materials.baseboard} receiveShadow>
        <boxGeometry args={[6.0, 0.14, 0.04]} />
      </mesh>
      <mesh position={[-2.98, 0.07, 0.77]} material={materials.baseboard} receiveShadow>
        <boxGeometry args={[0.04, 0.14, 7.46]} />
      </mesh>

      {/* Warm LED strips (#ffb86b) along wall top edges and baseboards */}
      <mesh position={[0, 3.585, -2.992]} material={materials.ledWarmStrip}>
        <boxGeometry args={[5.96, 0.016, 0.016]} />
      </mesh>
      <mesh position={[-2.992, 3.585, 0.75]} material={materials.ledWarmStrip}>
        <boxGeometry args={[0.016, 0.016, 7.46]} />
      </mesh>
      <mesh position={[0, 0.148, -2.982]} material={materials.ledWarmStrip}>
        <boxGeometry args={[5.96, 0.012, 0.014]} />
      </mesh>
      <mesh position={[-2.982, 0.148, 0.75]} material={materials.ledWarmStrip}>
        <boxGeometry args={[0.014, 0.012, 7.46]} />
      </mesh>

      {/* Scene objects (PendantLamp unmounted) */}
      <Window />
      <Curtains />
      <AC />
      <Hutch />
      <Paintings />
      <Medals />
      <WallClock position={[2.48, 2.42, -2.98]} />
      <Shelf />
      <Desk />
      <Laptop />
      {/* Hide chair meshes while seated so nothing blocks the desk view */}
      <group visible={!isSeated}>
        {FEATURES.seat ? (
          <Interactive
            hoverLabel="Sit down"
            hoverScale={1.015}
            hoverEmissiveIntensity={0.18}
            disabled={mode !== 'idle'}
            onClick={() => viewStore.enterSeated(false)}
          >
            <Chair />
          </Interactive>
        ) : (
          <Chair />
        )}
      </group>
      <Rug />
      <Couch />
      <PoolTable />

      {/* Plants (terracotta desk plant removed; floor plants & hanging pothos preserved) */}
      <Plant position={[-2.38, 0, 2.68]} scale={1.15} variant="dieffenbachia" pot="cream" seed={12} />
      <Plant position={[2.42, 0, 2.25]} scale={0.9} variant="snake" pot="white" seed={24} />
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
