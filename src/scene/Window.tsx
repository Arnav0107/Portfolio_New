import { ACTIVE_LIGHT_PRESET } from './Lights';
import { materials } from './materials';

const PANE_COLS = [-0.68, 0, 0.68];
const PANE_ROWS = [0.41, -0.41];

export function Window() {
  return (
    <group position={[-3.11, 1.95, 0.65]}>
      {/* Outer frame */}
      <mesh position={[0, 0.86, 0]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.08, 2.2]} />
      </mesh>
      <mesh position={[0.04, -0.86, 0]} material={materials.windowSill} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.08, 2.32]} />
      </mesh>
      <mesh position={[0, 0, -1.06]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.26, 1.64, 0.08]} />
      </mesh>
      <mesh position={[0, 0, 1.06]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.26, 1.64, 0.08]} />
      </mesh>

      {/* Mullions forming 6 panes (3 columns x 2 rows) */}
      <mesh position={[0, 0, 0]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.05, 2.04]} />
      </mesh>
      <mesh position={[0, 0, -0.34]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.08, 1.64, 0.05]} />
      </mesh>
      <mesh position={[0, 0, 0.34]} material={materials.windowFrame} castShadow receiveShadow>
        <boxGeometry args={[0.08, 1.64, 0.05]} />
      </mesh>

      {/* 6 translucent glass panes (do not block sun light shadows) */}
      {PANE_COLS.map((zOffset) =>
        PANE_ROWS.map((yOffset) => (
          <mesh
            key={`pane-${zOffset}-${yOffset}`}
            position={[0, yOffset, zOffset]}
            material={
              ACTIVE_LIGHT_PRESET === 'evening'
                ? materials.windowGlassEvening
                : materials.windowGlass
            }
          >
            <boxGeometry args={[0.02, 0.76, 0.62]} />
          </mesh>
        ))
      )}
    </group>
  );
}
