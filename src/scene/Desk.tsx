import { RoundedBox } from '@react-three/drei';
import { OpenBook, StackedBooks } from './Books';
import { materials } from './materials';
import { Camera } from './props/Camera';
import { DeskLamp } from './props/DeskLamp';
import { HeadphoneStand } from './props/HeadphoneStand';
import { IronManFigure } from './props/IronManFigure';
import { Keyboard } from './props/Keyboard';
import { Monitor } from './props/Monitor';
import { Mouse } from './props/Mouse';
import { Mug } from './props/Mug';
import { PROP_SCALE, SideTableProps } from './props/SideTableProps';
import { Speaker } from './props/Speaker';

const FIVE_DRAWER_YS = [0.75, 0.606, 0.462, 0.318, 0.174];
const THREE_DRAWER_YS = [0.7, 0.462, 0.224];

interface CupboardUnitProps {
  position: [number, number, number];
  size: [number, number];
  facing: '+z' | '-x';
  drawerCount?: 3 | 5;
}

function CupboardUnit({ position, size, facing, drawerCount = 5 }: CupboardUnitProps) {
  const [width, depth] = size;
  const rotationY = facing === '-x' ? -Math.PI / 2 : 0;
  const frontW = facing === '-x' ? depth : width;
  const frontD = facing === '-x' ? width : depth;
  const ys = drawerCount === 3 ? THREE_DRAWER_YS : FIVE_DRAWER_YS;
  const drawerH = drawerCount === 3 ? 0.214 : 0.126;
  const handleOffsetY = drawerCount === 3 ? 0.068 : 0.034;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Slight recessed toe-kick base */}
      <RoundedBox
        args={[frontW - 0.04, 0.06, frontD - 0.06]}
        radius={0.01}
        smoothness={2}
        position={[0, 0.03, -0.025]}
        material={materials.cupboardToeKick}
        castShadow
        receiveShadow
      />

      {/* Rounded off-white cupboard body */}
      <RoundedBox
        args={[frontW, 0.79, frontD - 0.04]}
        radius={0.015}
        smoothness={3}
        position={[0, 0.455, -0.02]}
        material={materials.cupboardBody}
        castShadow
        receiveShadow
      />

      {/* Dark recessed shadow backing so gaps between inset drawer fronts read crisply */}
      <mesh position={[0, 0.462, frontD / 2 - 0.036]} material={materials.cupboardGapShadow}>
        <boxGeometry args={[frontW - 0.06, 0.73, 0.014]} />
      </mesh>

      {/* Slightly inset drawer fronts with visible gaps and dark horizontal handle slots */}
      {ys.map((y, idx) => (
        <group key={`cupboard-drawer-${idx}`} position={[0, y, frontD / 2 - 0.02]}>
          <RoundedBox
            args={[frontW - 0.075, drawerH, 0.022]}
            radius={0.008}
            smoothness={2}
            material={materials.cupboardDrawerFront}
            castShadow
            receiveShadow
          />
          <mesh position={[0, handleOffsetY, 0.011]} material={materials.cupboardHandleSlot}>
            <boxGeometry args={[0.24, 0.016, 0.008]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Desk() {
  return (
    <group>
      {/* Back desktop slab */}
      <RoundedBox
        args={[4.51, 0.07, 1.04]}
        radius={0.015}
        smoothness={3}
        position={[0.705, 0.885, -2.44]}
        material={materials.deskTop}
        castShadow
        receiveShadow
      />

      {/* Right desktop slab (L-return) */}
      <RoundedBox
        args={[1.04, 0.07, 3.42]}
        radius={0.015}
        smoothness={3}
        position={[2.44, 0.885, -0.21]}
        material={materials.deskTop}
        castShadow
        receiveShadow
      />

      {/* Back-right corner support leg */}
      <RoundedBox
        args={[0.14, 0.85, 0.14]}
        radius={0.014}
        smoothness={2}
        position={[2.86, 0.425, -2.86]}
        material={materials.deskBody}
        castShadow
        receiveShadow
      />

      {/* Inner corner support post */}
      <RoundedBox
        args={[0.1, 0.85, 0.1]}
        radius={0.012}
        smoothness={2}
        position={[2.0, 0.425, -1.96]}
        material={materials.deskBody}
        castShadow
        receiveShadow
      />

      {/* Off-white 5-drawer cupboard under back-left desk */}
      <CupboardUnit position={[-1.03, 0, -2.44]} size={[0.9, 0.92]} facing="+z" />

      {/* Off-white 3-drawer exposed side cupboard under right desk front */}
      <CupboardUnit position={[2.44, 0, 1.01]} size={[0.92, 0.86]} facing="-x" drawerCount={3} />

      {/* Desk mat under laptop (re-oriented to face seat position cleanly) */}
      <RoundedBox
        args={[1.08, 0.014, 0.56]}
        radius={0.005}
        smoothness={2}
        position={[0.52, 0.927, -2.3]}
        rotation={[0, 0.22, 0]}
        material={materials.deskMat}
        receiveShadow
      />

      {/* Rectangular desk mat under keyboard and mouse */}
      <RoundedBox
        args={[0.74, 0.01, 0.3]}
        radius={0.004}
        smoothness={2}
        position={[1.52, 0.925, -2.09]}
        rotation={[0, -0.44, 0]}
        material={materials.deskMat}
        receiveShadow
      />

      {/* 27" Monitor + Flanking Speakers + Keyboard + Mouse + HeadphoneStand facing seat */}
      <Monitor position={[1.64, 0.92, -2.52]} rotation={[0, -0.46, 0]} />
      <Speaker position={[1.1, 0.92, -2.7]} rotation={[0, -0.34, 0]} />
      <Speaker position={[2.18, 0.92, -2.26]} rotation={[0, -0.54, 0]} />
      <Keyboard position={[1.42, 0.93, -2.14]} rotation={[0, -0.44, 0]} />
      <Mouse position={[1.74, 0.93, -1.98]} rotation={[0, -0.44, 0]} />
      <HeadphoneStand position={[2.54, 0.92, -1.94]} rotation={[0, -0.5, 0]} />

      {/* Adjustable desk lamp */}
      <DeskLamp position={[-0.42, 0.92, -2.66]} rotation={[0, 0.35, 0]} />

      {/* Desk books (scaled): back-left stack, Zone 2 right-arm stack, open book near laptop */}
      <group position={[-0.9, 0.92, -2.62]} scale={PROP_SCALE * 0.85}>
        <StackedBooks position={[0, 0, 0]} count={3} seed={88} />
      </group>
      <group position={[2.68, 0.92, -0.78]} scale={PROP_SCALE * 0.9}>
        <StackedBooks position={[0, 0, 0]} count={4} seed={99} />
      </group>
      <group position={[-0.36, 0.92, -2.12]} rotation={[0, 0.28, 0]} scale={PROP_SCALE * 0.82}>
        <OpenBook position={[0, 0, 0]} />
      </group>

      {/* Mug (back desk) & Mirrorless Camera (Zone 1 on long arm) */}
      <group position={[1.04, 0.92, -1.98]} rotation={[0, -0.45, 0]} scale={PROP_SCALE * 0.85}>
        <Mug position={[0, 0, 0]} />
      </group>
      <group position={[2.24, 0.92, -1.42]} rotation={[0, -0.65, 0]} scale={PROP_SCALE}>
        <Camera position={[0, 0, 0]} />
      </group>

      {/* Dark grey storage boxes on the desk beside the lamp */}
      <group position={[-1.3, 0.92, -2.52]} rotation={[0, 0.12, 0]}>
        <RoundedBox
          args={[0.26, 0.11, 0.22]}
          radius={0.008}
          smoothness={3}
          position={[0, 0.055, 0]}
          material={materials.deskStorageBox}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[0.275, 0.022, 0.235]}
          radius={0.006}
          smoothness={2}
          position={[0, 0.116, 0]}
          material={materials.deskStorageLid}
          castShadow
        />
        <RoundedBox
          args={[0.2, 0.085, 0.17]}
          radius={0.008}
          smoothness={3}
          position={[0.01, 0.169, -0.01]}
          rotation={[0, -0.18, 0]}
          material={materials.deskStorageBox}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[0.215, 0.018, 0.185]}
          radius={0.005}
          smoothness={2}
          position={[0.01, 0.218, -0.01]}
          rotation={[0, -0.18, 0]}
          material={materials.deskStorageLid}
          castShadow
        />
      </group>

      {/* Top-surface items on side drawer unit + floor pedal bin + Mark 85 figure on Zone 5 riser */}
      <SideTableProps />
      <group position={[2.68, 0.965, 1.08]} rotation={[0, 0.65, 0]} scale={1.08}>
        <IronManFigure position={[0, 0, 0]} />
      </group>
    </group>
  );
}
