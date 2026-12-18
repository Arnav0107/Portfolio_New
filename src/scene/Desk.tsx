import { RoundedBox } from '@react-three/drei';
import { OpenBook, StackedBooks } from './Books';
import { materials } from './materials';
import { Camera } from './props/Camera';
import { DeskLamp } from './props/DeskLamp';
import { Figurine } from './props/Figurine';
import { HeadphoneStand } from './props/HeadphoneStand';
import { Keyboard } from './props/Keyboard';
import { Monitor } from './props/Monitor';
import { Mouse } from './props/Mouse';
import { Mug } from './props/Mug';
import { Speaker } from './props/Speaker';

const FIVE_DRAWER_YS = [0.75, 0.606, 0.462, 0.318, 0.174];

interface CupboardUnitProps {
  position: [number, number, number];
  size: [number, number];
  facing: '+z' | '-x';
}

function CupboardUnit({ position, size, facing }: CupboardUnitProps) {
  const [width, depth] = size;
  const rotationY = facing === '-x' ? -Math.PI / 2 : 0;
  const frontW = facing === '-x' ? depth : width;
  const frontD = facing === '-x' ? width : depth;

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

      {/* 5 slightly inset drawer fronts with visible gaps and dark horizontal handle slots */}
      {FIVE_DRAWER_YS.map((y, idx) => (
        <group key={`cupboard-drawer-${idx}`} position={[0, y, frontD / 2 - 0.02]}>
          <RoundedBox
            args={[frontW - 0.075, 0.126, 0.022]}
            radius={0.008}
            smoothness={2}
            material={materials.cupboardDrawerFront}
            castShadow
            receiveShadow
          />
          <mesh position={[0, 0.034, 0.011]} material={materials.cupboardHandleSlot}>
            <boxGeometry args={[0.22, 0.016, 0.008]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PenCup({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.055, 0]} material={materials.penCup} castShadow receiveShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.11, 32]} />
      </mesh>
      <mesh position={[0, 0.109, 0]} material={materials.cupboardGapShadow}>
        <cylinderGeometry args={[0.037, 0.037, 0.004, 32]} />
      </mesh>
      <mesh
        position={[-0.012, 0.12, 0.008]}
        rotation={[0.14, 0, 0.18]}
        material={materials.pen1}
        castShadow
      >
        <cylinderGeometry args={[0.005, 0.005, 0.12, 32]} />
      </mesh>
      <mesh
        position={[0.014, 0.125, -0.006]}
        rotation={[-0.12, 0, -0.15]}
        material={materials.pen2}
        castShadow
      >
        <cylinderGeometry args={[0.005, 0.005, 0.13, 32]} />
      </mesh>
      <mesh
        position={[0.002, 0.118, 0.015]}
        rotation={[0.2, 0, -0.06]}
        material={materials.pen3}
        castShadow
      >
        <cylinderGeometry args={[0.005, 0.005, 0.115, 32]} />
      </mesh>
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

      {/* Off-white 5-drawer side cupboard under right desk front */}
      <CupboardUnit position={[2.44, 0, 1.01]} size={[0.92, 0.86]} facing="-x" />

      {/* Desk mat under laptop */}
      <RoundedBox
        args={[1.25, 0.014, 0.62]}
        radius={0.005}
        smoothness={2}
        position={[0.55, 0.927, -2.35]}
        material={materials.deskMat}
        receiveShadow
      />

      {/* Rectangular desk mat under keyboard and mouse */}
      <RoundedBox
        args={[0.74, 0.01, 0.3]}
        radius={0.004}
        smoothness={2}
        position={[1.7, 0.925, -2.14]}
        rotation={[0, -0.3, 0]}
        material={materials.deskMat}
        receiveShadow
      />

      {/* 27" Monitor (click -> "about") + Flanking Speakers + Keyboard + Mouse + HeadphoneStand */}
      <Monitor position={[1.82, 0.92, -2.56]} rotation={[0, -0.3, 0]} />
      <Speaker position={[1.24, 0.92, -2.68]} rotation={[0, -0.22, 0]} />
      <Speaker position={[2.4, 0.92, -2.36]} rotation={[0, -0.38, 0]} />
      <Keyboard position={[1.59, 0.93, -2.17]} rotation={[0, -0.3, 0]} />
      <Mouse position={[1.92, 0.93, -2.06]} rotation={[0, -0.3, 0]} />
      <HeadphoneStand position={[2.54, 0.92, -1.94]} rotation={[0, -0.5, 0]} />

      {/* Adjustable desk lamp */}
      <DeskLamp position={[-0.42, 0.92, -2.66]} rotation={[0, 0.35, 0]} />

      {/* Desk books: 2 stacks + 1 open book near laptop */}
      <StackedBooks position={[-0.95, 0.92, -2.56]} count={3} seed={88} />
      <StackedBooks position={[2.62, 0.92, -1.42]} count={4} seed={99} />
      <OpenBook position={[-0.24, 0.92, -2.18]} rotation={[0, 0.28, 0]} />

      {/* Mug & Mirrorless Camera */}
      <Mug position={[1.2, 0.92, -2.06]} rotation={[0, -0.45, 0]} />
      <Camera position={[2.28, 0.92, -0.95]} rotation={[0, -0.75, 0]} />

      {/* Dark grey storage boxes on the desk beside the lamp */}
      <group position={[-1.28, 0.92, -2.38]} rotation={[0, 0.12, 0]}>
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

      {/* Top-surface items above side drawer cupboard: pen cup + Mark V collector helmet */}
      <PenCup position={[2.22, 0.92, 1.24]} />
      <Figurine position={[2.46, 0.92, 0.86]} rotation={[0, 0.72, 0]} />
    </group>
  );
}
