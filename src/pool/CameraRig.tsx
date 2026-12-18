import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { POOL_ENABLED, POOL_TABLE_POS, TABLE_HEIGHT } from '../scene/pool/constants';
import { poolStore, usePoolStore, type PoolMode } from './poolStore';

interface CameraPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  zoom: number;
}

interface TweenState {
  elapsed: number;
  duration: number;
  from: CameraPose;
  to: CameraPose;
  toMode: PoolMode;
}

interface OrbitControlsLike {
  target: THREE.Vector3;
  update: () => void;
}

const TWEEN_DURATION = 0.9;

const POOL_TARGET = new THREE.Vector3(
  POOL_TABLE_POS[0],
  POOL_TABLE_POS[1] + TABLE_HEIGHT,
  POOL_TABLE_POS[2]
);

// Slight -X offset keeps table's long Z axis horizontal on screen with gentle 3D depth
const POOL_CAM_POS = new THREE.Vector3(
  POOL_TABLE_POS[0] - 1.35,
  POOL_TABLE_POS[1] + TABLE_HEIGHT + 12.5,
  POOL_TABLE_POS[2]
);

export function CameraRig() {
  const { camera, controls, size } = useThree();
  const { mode } = usePoolStore();
  const prevModeRef = useRef<PoolMode>('idle');
  const savedPoseRef = useRef<CameraPose | null>(null);
  const tweenRef = useRef<TweenState | null>(null);

  useEffect(() => {
    if (!POOL_ENABLED || mode !== 'play') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        poolStore.exitPlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode]);

  useEffect(() => {
    if (!POOL_ENABLED) return;
    if (mode === prevModeRef.current) return;

    const ortho = camera as THREE.OrthographicCamera;
    const orbit = controls as unknown as OrbitControlsLike | null;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (mode === 'play') {
      const currentTarget = orbit?.target ? orbit.target.clone() : new THREE.Vector3(0, 1.35, 0.55);
      savedPoseRef.current = {
        pos: camera.position.clone(),
        target: currentTarget,
        zoom: ortho.zoom,
      };

      const playZoom = Math.min(size.width / 3.25, size.height / 2.15);
      const targetPose: CameraPose = {
        pos: POOL_CAM_POS.clone(),
        target: POOL_TARGET.clone(),
        zoom: playZoom,
      };

      if (reducedMotion) {
        camera.position.copy(targetPose.pos);
        camera.lookAt(targetPose.target);
        ortho.zoom = targetPose.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) orbit.target.copy(targetPose.target);
        tweenRef.current = null;
      } else {
        tweenRef.current = {
          elapsed: 0,
          duration: TWEEN_DURATION,
          from: {
            pos: camera.position.clone(),
            target: currentTarget,
            zoom: ortho.zoom,
          },
          to: targetPose,
          toMode: 'play',
        };
      }
    } else if (savedPoseRef.current) {
      const restore = savedPoseRef.current;
      const fromTarget = orbit?.target ? orbit.target.clone() : POOL_TARGET.clone();

      if (reducedMotion) {
        camera.position.copy(restore.pos);
        camera.lookAt(restore.target);
        ortho.zoom = restore.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) {
          orbit.target.copy(restore.target);
          orbit.update();
        }
        tweenRef.current = null;
      } else {
        tweenRef.current = {
          elapsed: 0,
          duration: TWEEN_DURATION,
          from: {
            pos: camera.position.clone(),
            target: fromTarget,
            zoom: ortho.zoom,
          },
          to: restore,
          toMode: 'idle',
        };
      }
    }

    prevModeRef.current = mode;
  }, [camera, controls, mode, size.height, size.width]);

  useFrame((_, delta) => {
    const tween = tweenRef.current;
    if (!tween) return;

    tween.elapsed += delta;
    const t = Math.min(1, tween.elapsed / tween.duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const pos = tween.from.pos.clone().lerp(tween.to.pos, ease);
    const target = tween.from.target.clone().lerp(tween.to.target, ease);
    const zoom = THREE.MathUtils.lerp(tween.from.zoom, tween.to.zoom, ease);

    const ortho = camera as THREE.OrthographicCamera;
    camera.position.copy(pos);
    camera.lookAt(target);
    ortho.zoom = zoom;
    ortho.updateProjectionMatrix();

    const orbit = controls as unknown as OrbitControlsLike | null;
    if (orbit?.target) {
      orbit.target.copy(target);
      if (tween.toMode === 'idle') {
        orbit.update();
      }
    }

    if (t >= 1) {
      tweenRef.current = null;
    }
  });

  return null;
}
