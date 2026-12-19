import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import type * as THREE from 'three';
import { Interactive } from '../components/Interactive';
import { FEATURES } from '../config/features';
import { SHELF_BOOK_SKILLS } from '../data/skills';
import { useIntroLightMultiplier, useIntroMaterialMultiplier } from '../intro/useIntroMultiplier';
import { palette } from '../theme/palette';
import { viewStore, useViewStore } from '../view/viewStore';
import { BinderRow, BookRow, SkillBooksRow, StackedBooks } from './Books';
import { Plant } from './Plant';
import { SkillsBook } from './SkillsBook';
import { materials } from './materials';
import { Console } from './props/Console';

const SHELF_CENTERS_Y = [0.1, 0.695, 1.25, 1.705, 2.22];
const SHELF_THICKNESS = 0.036;
const LED_UNDERSIDE_YS = [0.674, 1.229, 1.684, 2.199, 2.836];

function Globe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.012, 0]} material={materials.walnutDark} castShadow receiveShadow>
        <cylinderGeometry args={[0.065, 0.075, 0.024, 32]} />
      </mesh>
      <mesh position={[0, 0.055, 0]} material={materials.trophyGold} castShadow>
        <cylinderGeometry args={[0.01, 0.012, 0.07, 32]} />
      </mesh>
      <group position={[0, 0.175, 0]} rotation={[0.28, 0.3, 0.2]}>
        <mesh material={materials.globeOcean} castShadow receiveShadow>
          <sphereGeometry args={[0.095, 32, 24]} />
        </mesh>
        <mesh position={[0.02, 0.025, 0.055]} material={materials.globeLand}>
          <sphereGeometry args={[0.045, 32, 24]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={materials.trophyGold}>
          <torusGeometry args={[0.11, 0.007, 16, 32, Math.PI * 1.15]} />
        </mesh>
      </group>
    </group>
  );
}

function Trophy({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RoundedBox
        args={[0.09, 0.032, 0.09]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.016, 0]}
        material={materials.walnutDark}
        castShadow
      />
      <mesh position={[0, 0.06, 0]} material={materials.trophyGold} castShadow>
        <cylinderGeometry args={[0.012, 0.02, 0.06, 32]} />
      </mesh>
      <mesh position={[0, 0.125, 0]} material={materials.trophyGold} castShadow>
        <cylinderGeometry args={[0.05, 0.022, 0.08, 32]} />
      </mesh>
    </group>
  );
}

function FramedPhoto({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[-0.1, -0.18, 0]}>
      <RoundedBox
        args={[0.22, 0.28, 0.022]}
        radius={0.008}
        smoothness={2}
        position={[0, 0.14, 0]}
        material={materials.pictureFrame}
        castShadow
        receiveShadow
      />
      <mesh position={[0, 0.14, 0.012]} material={materials.pictureMat}>
        <planeGeometry args={[0.175, 0.235]} />
      </mesh>
      <mesh position={[0, 0.14, 0.013]} material={materials.pictureArt}>
        <planeGeometry args={[0.12, 0.16]} />
      </mesh>
    </group>
  );
}

export function Shelf() {
  const { mode } = useViewStore();
  const shelfLight1Ref = useRef<THREE.PointLight>(null);
  const shelfLight2Ref = useRef<THREE.PointLight>(null);

  useIntroLightMultiplier(shelfLight1Ref, 0.45, 'leds');
  useIntroLightMultiplier(shelfLight2Ref, 0.45, 'leds');
  useIntroMaterialMultiplier(materials.shelfLedStrip, 1.35, 'leds');

  return (
    <group position={[-2.34, 0, -2.62]}>
      {/* Light oak toe-kick base plinth + frame (clickable to zoom to shelf) */}
      <Interactive
        disabled={!FEATURES.shelfSkills || mode !== 'idle'}
        hoverLabel={FEATURES.shelfSkills ? 'Browse bookshelf & Skills Book' : undefined}
        hoverEmissiveIntensity={0.08}
        onClick={() => {
          if (FEATURES.shelfSkills) {
            viewStore.enterFocus('bookshelf');
          }
        }}
      >
        <group>
          <RoundedBox
            args={[1.16, 0.08, 0.56]}
            radius={0.01}
            smoothness={3}
            position={[0, 0.04, -0.02]}
            material={materials.shelfLightOakTrim}
            castShadow
            receiveShadow
          />

          {/* Left & right light oak side panels */}
          <RoundedBox
            args={[0.045, 2.8, 0.6]}
            radius={0.01}
            smoothness={3}
            position={[-0.5775, 1.44, 0]}
            material={materials.shelfLightOak}
            castShadow
            receiveShadow
          />
          <RoundedBox
            args={[0.045, 2.8, 0.6]}
            radius={0.01}
            smoothness={3}
            position={[0.5775, 1.44, 0]}
            material={materials.shelfLightOak}
            castShadow
            receiveShadow
          />

          {/* Soft warm grey-beige back panel */}
          <RoundedBox
            args={[1.12, 2.8, 0.03]}
            radius={0.008}
            smoothness={2}
            position={[0, 1.44, -0.285]}
            material={materials.shelfWarmBeigeBack}
            castShadow
            receiveShadow
          />

          {/* Thin top cap */}
          <RoundedBox
            args={[1.24, 0.032, 0.64]}
            radius={0.01}
            smoothness={3}
            position={[0, 2.855, 0.005]}
            material={materials.shelfLightOakTrim}
            castShadow
            receiveShadow
          />
        </group>
      </Interactive>

      {/* 5 shelves of varying height */}
      {SHELF_CENTERS_Y.map((y, idx) => (
        <RoundedBox
          key={`oak-shelf-${idx}`}
          args={[1.11, SHELF_THICKNESS, 0.56]}
          radius={0.01}
          smoothness={3}
          position={[0, y, 0.01]}
          material={materials.shelfLightOak}
          castShadow
          receiveShadow
        />
      ))}

      {/* Thin warm LED strip under each shelf bay */}
      {LED_UNDERSIDE_YS.map((y, idx) => (
        <RoundedBox
          key={`shelf-led-${idx}`}
          args={[1.02, 0.007, 0.02]}
          radius={0.003}
          smoothness={2}
          position={[0, y, 0.16]}
          material={materials.shelfLedStrip}
        />
      ))}

      {/* 2 low-intensity non-shadow PointLights (one per two shelves) */}
      <pointLight
        ref={shelfLight1Ref}
        position={[0.05, 0.96, 0.55]}
        intensity={0.45}
        distance={2.6}
        decay={2}
        color={palette.bookshelf.ledStrip}
      />
      <pointLight
        ref={shelfLight2Ref}
        position={[0.05, 2.02, 0.55]}
        intensity={0.45}
        distance={2.6}
        decay={2}
        color={palette.bookshelf.ledStrip}
      />

      {/* Shelf 1 (lowest): Gaming Console + Controller, 3 colored binders, framed photo */}
      <Console position={[-0.31, 0.118, 0.04]} rotation={[0, 0.12, 0]} />
      <BinderRow position={[0.08, 0.118, 0.06]} />
      <FramedPhoto position={[0.41, 0.118, 0.08]} />

      {/* Shelf 2: full-width books + stacked horizontal books + trophy */}
      <BookRow position={[-0.51, 0.713, 0.06]} count={15} seed={202} leanLast />
      <StackedBooks position={[0.16, 0.713, 0.07]} count={3} seed={21} />
      <Trophy position={[0.42, 0.713, 0.08]} />

      {/* Shelf 3 (eye level): small plant + Hero leather-bound SKILLS book + globe + stacked books */}
      <Plant
        position={[-0.41, 1.268, 0.06]}
        scale={0.32}
        variant="desk"
        pot="white"
        seed={31}
      />
      <SkillsBook position={[-0.14, 1.268, 0.08]} />
      <Globe position={[0.14, 1.268, 0.07]} />
      <StackedBooks position={[0.39, 1.268, 0.06]} count={2} seed={33} />

      {/* Shelf 4: skill-labeled interactive books + filler books across shelf */}
      {FEATURES.shelfSkills ? (
        <>
          <SkillBooksRow
            position={[-0.51, 1.723, 0.06]}
            skills={SHELF_BOOK_SKILLS}
          />
          <BookRow position={[-0.06, 1.723, 0.06]} count={15} seed={505} leanLast />
        </>
      ) : (
        <>
          <BookRow position={[-0.51, 1.723, 0.06]} count={15} seed={404} leanLast />
          <BookRow position={[0.05, 1.723, 0.06]} count={13} seed={505} leanLast />
        </>
      )}

      {/* Shelf 5: full-width books + stacked horizontal books */}
      <BookRow position={[-0.51, 2.238, 0.06]} count={14} seed={606} leanLast />
      <StackedBooks position={[0.24, 2.238, 0.07]} count={3} seed={67} />

      {/* Top of bookshelf: trailing pothos cascading down the right/front edge */}
      <Plant
        position={[0.34, 2.871, 0.1]}
        scale={0.55}
        variant="pothos"
        pot="cream"
        seed={77}
      />
    </group>
  );
}
