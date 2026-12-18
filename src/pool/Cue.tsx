import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BALL_R,
  MAX_SHOT_SPEED,
  POOL_TABLE_POS,
  TABLE_HEIGHT,
} from '../scene/pool/constants';
import { materials } from '../scene/materials';
import { AimGuide, type AimState } from './AimGuide';
import { poolEngine } from './engine';
import { usePoolStore } from './poolStore';
import { playBallClack } from './sound';

const MIN_DRAG = BALL_R * 0.6;
const MAX_DRAG = 0.72;
const PICKUP_RADIUS = BALL_R * 4.5;
const THRUST_DURATION = 0.08; // ~80 ms cue release thrust

export function Cue() {
  const { camera, gl } = useThree();
  const { mode, ballsMoving } = usePoolStore();
  const cueGroupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const pendingShotRef = useRef<{ vx: number; vz: number } | null>(null);

  const aimRef = useRef<AimState>({
    active: false,
    cueX: 0,
    cueZ: 0,
    aimX: 0,
    aimZ: -1,
    power: 0,
    thrusting: false,
    thrustProgress: 0,
  });

  const ferruleMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.4 }),
    []
  );

  useEffect(() => {
    return () => {
      ferruleMat.dispose();
    };
  }, [ferruleMat]);

  useEffect(() => {
    if (mode !== 'play') {
      draggingRef.current = false;
      aimRef.current.active = false;
      aimRef.current.thrusting = false;
      pendingShotRef.current = null;
      return;
    }

    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(
      new THREE.Vector3(0, 1, 0),
      -(POOL_TABLE_POS[1] + TABLE_HEIGHT + BALL_R)
    );
    const hitPoint = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    const getTablePointFromClient = (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(plane, hitPoint)) return null;
      return {
        lx: hitPoint.x - POOL_TABLE_POS[0],
        lz: hitPoint.z - POOL_TABLE_POS[2],
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const pt = getTablePointFromClient(e.clientX, e.clientY);
      if (!pt) return;

      const cueBall = poolEngine.balls[0];
      if (!cueBall || cueBall.pocketed) return;

      const dx = pt.lx - cueBall.x;
      const dz = pt.lz - cueBall.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 1e-5) {
        aimRef.current.aimX = -dx / dist;
        aimRef.current.aimZ = -dz / dist;
      }

      const rawPower = (dist - MIN_DRAG) / (MAX_DRAG - MIN_DRAG);
      aimRef.current.power = Math.max(0, Math.min(1, rawPower));
      aimRef.current.cueX = cueBall.x;
      aimRef.current.cueZ = cueBall.z;
    };

    const onPointerUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;

      const aim = aimRef.current;
      if (aim.power > 0.03) {
        const speed = aim.power * MAX_SHOT_SPEED;
        pendingShotRef.current = {
          vx: aim.aimX * speed,
          vz: aim.aimZ * speed,
        };
        aim.thrusting = true;
        aim.thrustProgress = 0;
      } else {
        aim.active = false;
        aim.power = 0;
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [camera, gl, mode]);

  const handlePlanePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (mode !== 'play') return;
    if (ballsMoving || !poolEngine.isAtRest() || aimRef.current.thrusting) return;

    const cueBall = poolEngine.balls[0];
    if (!cueBall || cueBall.pocketed) return;

    const lx = e.point.x - POOL_TABLE_POS[0];
    const lz = e.point.z - POOL_TABLE_POS[2];
    const dist = Math.hypot(lx - cueBall.x, lz - cueBall.z);
    if (dist > PICKUP_RADIUS) return;

    e.stopPropagation();
    draggingRef.current = true;
    aimRef.current = {
      active: true,
      cueX: cueBall.x,
      cueZ: cueBall.z,
      aimX: 0,
      aimZ: -1,
      power: 0,
      thrusting: false,
      thrustProgress: 0,
    };
  };

  useFrame((_, delta) => {
    const cueGroup = cueGroupRef.current;
    if (!cueGroup) return;

    const aim = aimRef.current;

    if (aim.thrusting) {
      aim.thrustProgress += delta / THRUST_DURATION;
      if (aim.thrustProgress >= 1) {
        aim.thrusting = false;
        aim.active = false;
        if (pendingShotRef.current) {
          const { vx, vz } = pendingShotRef.current;
          pendingShotRef.current = null;
          poolEngine.shoot(vx, vz);
          playBallClack(Math.hypot(vx, vz) * 0.65);
        }
      }
    }

    const showCue =
      mode === 'play' &&
      !ballsMoving &&
      poolEngine.isAtRest() &&
      (aim.active || aim.thrusting) &&
      (aim.power > 0.02 || aim.thrusting);

    cueGroup.visible = showCue;
    if (!showCue) return;

    const pullback = aim.thrusting
      ? THREE.MathUtils.lerp(BALL_R * 1.4 + aim.power * 0.52, BALL_R * 1.04, aim.thrustProgress)
      : BALL_R * 1.4 + aim.power * 0.52;

    const cueY = TABLE_HEIGHT + BALL_R + 0.015;
    cueGroup.position.set(
      aim.cueX - aim.aimX * pullback,
      cueY,
      aim.cueZ - aim.aimZ * pullback
    );
    // Point -Z along aim direction, +Z backward toward player
    cueGroup.rotation.set(0, Math.atan2(-aim.aimX, -aim.aimZ), 0);
  });

  if (mode !== 'play') return null;

  return (
    <group>
      {/* Invisible pointer hit plane covering table + drag margin */}
      <mesh
        position={[0, TABLE_HEIGHT + BALL_R, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={handlePlanePointerDown}
      >
        <planeGeometry args={[3.6, 4.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <AimGuide aimRef={aimRef} />

      {/* Pool cue stick oriented behind cue ball (+Z), tilted gently upward */}
      <group ref={cueGroupRef} visible={false}>
        <group rotation={[-0.085, 0, 0]}>
          {/* Blue chalk tip */}
          <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={materials.poolChalk}>
            <cylinderGeometry args={[0.006, 0.006, 0.008, 32]} />
          </mesh>
          {/* White ferrule */}
          <mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]} material={ferruleMat}>
            <cylinderGeometry args={[0.0062, 0.0065, 0.02, 32]} />
          </mesh>
          {/* Maple shaft */}
          <mesh
            position={[0, 0, 0.368]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.poolCueShaft}
            castShadow
          >
            <cylinderGeometry args={[0.0065, 0.011, 0.68, 32]} />
          </mesh>
          {/* Dark walnut butt */}
          <mesh
            position={[0, 0, 1.028]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.poolCueWood}
            castShadow
          >
            <cylinderGeometry args={[0.011, 0.016, 0.64, 32]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
