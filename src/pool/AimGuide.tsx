import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BALL_R, TABLE_HEIGHT } from '../scene/pool/constants';
import { poolEngine } from './engine';

export interface AimState {
  active: boolean;
  cueX: number;
  cueZ: number;
  aimX: number;
  aimZ: number;
  power: number;
  thrusting: boolean;
  thrustProgress: number;
}

const DOT_COUNT = 26;

export function AimGuide({ aimRef }: { aimRef: MutableRefObject<AimState> }) {
  const dotsRef = useRef<THREE.InstancedMesh>(null);
  const ghostRef = useRef<THREE.Mesh>(null);
  const targetLineRef = useRef<THREE.Mesh>(null);

  const dotMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f7f3e8',
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    []
  );

  const ghostMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    []
  );

  const targetTickMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffd285',
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      dotMat.dispose();
      ghostMat.dispose();
      targetTickMat.dispose();
    };
  }, [dotMat, ghostMat, targetTickMat]);

  useFrame(() => {
    const aim = aimRef.current;
    const dots = dotsRef.current;
    const ghost = ghostRef.current;
    const targetTick = targetLineRef.current;
    if (!dots || !ghost || !targetTick) return;

    const show = aim.active && !aim.thrusting && aim.power > 0.02;
    dots.visible = show;
    ghost.visible = show;
    targetTick.visible = false;

    if (!show) return;

    const preview = poolEngine.computeAimPreview(aim.cueX, aim.cueZ, aim.aimX, aim.aimZ);
    const guideY = TABLE_HEIGHT + 0.004;

    ghost.position.set(preview.hitX, guideY, preview.hitZ);

    const dist = Math.hypot(preview.hitX - aim.cueX, preview.hitZ - aim.cueZ);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < DOT_COUNT; i++) {
      const frac = (i + 1) / (DOT_COUNT + 1);
      const d = BALL_R * 1.15 + frac * Math.max(0, dist - BALL_R * 1.9);
      if (d >= dist - BALL_R * 0.9 || dist < BALL_R * 2.1) {
        dummy.scale.set(0, 0, 0);
      } else {
        dummy.position.set(aim.cueX + aim.aimX * d, guideY, aim.cueZ + aim.aimZ * d);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      dots.setMatrixAt(i, dummy.matrix);
    }
    dots.instanceMatrix.needsUpdate = true;

    if (
      preview.hitType === 'ball' &&
      preview.targetBallX !== undefined &&
      preview.targetBallZ !== undefined &&
      preview.targetDirX !== undefined &&
      preview.targetDirZ !== undefined
    ) {
      const len = 0.22;
      targetTick.visible = true;
      targetTick.position.set(
        preview.targetBallX + preview.targetDirX * (BALL_R + len * 0.5),
        guideY,
        preview.targetBallZ + preview.targetDirZ * (BALL_R + len * 0.5)
      );
      targetTick.rotation.set(
        -Math.PI / 2,
        0,
        -Math.atan2(preview.targetDirX, preview.targetDirZ)
      );
    }
  });

  return (
    <group>
      <instancedMesh ref={dotsRef} args={[undefined, undefined, DOT_COUNT]} material={dotMat}>
        <circleGeometry args={[0.0085, 16]} />
      </instancedMesh>

      <mesh ref={ghostRef} rotation={[-Math.PI / 2, 0, 0]} material={ghostMat}>
        <ringGeometry args={[BALL_R * 0.8, BALL_R, 32]} />
      </mesh>

      <mesh ref={targetLineRef} material={targetTickMat}>
        <planeGeometry args={[0.011, 0.22]} />
      </mesh>
    </group>
  );
}
