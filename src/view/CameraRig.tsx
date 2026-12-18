import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { POOL_ENABLED, POOL_TABLE_POS, TABLE_HEIGHT } from '../scene/pool/constants';
import { viewStore, useViewStore, type ViewMode } from './viewStore';

interface OrthoPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  zoom: number;
}

interface OrbitControlsLike {
  target: THREE.Vector3;
  update: () => void;
}

type ActiveTransition =
  | {
      kind: 'ortho';
      elapsed: number;
      duration: number;
      from: OrthoPose;
      to: OrthoPose;
      toMode: ViewMode;
    }
  | {
      kind: 'enterSeated';
      elapsed: number;
      from: OrthoPose;
      approachPos: THREE.Vector3;
      approachTarget: THREE.Vector3;
      approachZoom: number;
      swapped: boolean;
    }
  | {
      kind: 'exitSeated';
      elapsed: number;
      to: OrthoPose;
      swapped: boolean;
    };

const POOL_TARGET = new THREE.Vector3(
  POOL_TABLE_POS[0],
  POOL_TABLE_POS[1] + TABLE_HEIGHT,
  POOL_TABLE_POS[2]
);
const POOL_CAM_POS = new THREE.Vector3(
  POOL_TABLE_POS[0] - 1.35,
  POOL_TABLE_POS[1] + TABLE_HEIGHT + 12.5,
  POOL_TABLE_POS[2]
);

// Seated eye height ~1.15m (1.15 * 1.23 = 1.41 units) facing midpoint of MacBook & Monitor
const SEAT_EYE_POS = new THREE.Vector3(0.92, 1.41, -1.04);
const SEAT_LOOK_TARGET = new THREE.Vector3(1.08, 1.18, -2.44);

// Focus targets for shelf skills and phone profile
const SHELF_FOCUS_TARGET = new THREE.Vector3(-2.34, 1.42, -2.56);
const SHELF_FOCUS_POS = new THREE.Vector3(1.2, 3.6, 1.4);

const PHONE_FOCUS_TARGET = new THREE.Vector3(2.16, 1.04, -0.82);
const PHONE_FOCUS_POS = new THREE.Vector3(4.6, 2.5, 1.5);

export function CameraRig() {
  const { camera, controls, size, set } = useThree();
  const { mode } = useViewStore();

  const orthoCamRef = useRef<THREE.OrthographicCamera | null>(null);
  const perspCamRef = useRef<THREE.PerspectiveCamera | null>(null);
  const savedPoseRef = useRef<OrthoPose | null>(null);
  const prevModeRef = useRef<ViewMode>('idle');
  const transitionRef = useRef<ActiveTransition | null>(null);

  // Capture initial OrthographicCamera once
  useEffect(() => {
    if (!orthoCamRef.current && camera instanceof THREE.OrthographicCamera) {
      orthoCamRef.current = camera;
    }
    if (!perspCamRef.current) {
      perspCamRef.current = new THREE.PerspectiveCamera(
        46,
        size.width / Math.max(1, size.height),
        0.05,
        45
      );
    }
  }, [camera, size.height, size.width]);

  // Keep PerspectiveCamera aspect synced on resize
  useEffect(() => {
    const p = perspCamRef.current;
    if (p) {
      p.aspect = size.width / Math.max(1, size.height);
      p.updateProjectionMatrix();
    }
  }, [size.height, size.width]);

  // Escape exits any active non-idle mode
  useEffect(() => {
    if (mode === 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        viewStore.exitMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode]);

  useEffect(() => {
    if (mode === prevModeRef.current) return;
    const prevMode = prevModeRef.current;
    prevModeRef.current = mode;

    const ortho = orthoCamRef.current;
    const persp = perspCamRef.current;
    const orbit = controls as unknown as OrbitControlsLike | null;
    if (!ortho || !persp) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (mode === 'pool' && POOL_ENABLED) {
      const currentTarget = orbit?.target ? orbit.target.clone() : new THREE.Vector3(0, 1.35, 0.55);
      savedPoseRef.current = {
        pos: ortho.position.clone(),
        target: currentTarget,
        zoom: ortho.zoom,
      };
      const playZoom = Math.min(size.width / 3.25, size.height / 2.15);
      const targetPose: OrthoPose = {
        pos: POOL_CAM_POS.clone(),
        target: POOL_TARGET.clone(),
        zoom: playZoom,
      };

      if (reducedMotion) {
        ortho.position.copy(targetPose.pos);
        ortho.lookAt(targetPose.target);
        ortho.zoom = targetPose.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) orbit.target.copy(targetPose.target);
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'ortho',
          elapsed: 0,
          duration: 0.9,
          from: {
            pos: ortho.position.clone(),
            target: currentTarget,
            zoom: ortho.zoom,
          },
          to: targetPose,
          toMode: 'pool',
        };
      }
      return;
    }

    if (mode === 'seated') {
      const currentTarget = orbit?.target ? orbit.target.clone() : new THREE.Vector3(0, 1.35, 0.55);
      savedPoseRef.current = {
        pos: ortho.position.clone(),
        target: currentTarget,
        zoom: ortho.zoom,
      };

      persp.aspect = size.width / Math.max(1, size.height);
      persp.position.copy(SEAT_EYE_POS);
      persp.lookAt(SEAT_LOOK_TARGET);
      persp.updateProjectionMatrix();

      if (reducedMotion) {
        set({ camera: persp });
        viewStore.setFadeOpacity(0);
        viewStore.setTransitioning(false);
        viewStore.consumeAutoOpenLaptop();
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'enterSeated',
          elapsed: 0,
          from: {
            pos: ortho.position.clone(),
            target: currentTarget,
            zoom: ortho.zoom,
          },
          approachPos: new THREE.Vector3(2.8, 3.1, 1.2),
          approachTarget: SEAT_LOOK_TARGET.clone(),
          approachZoom: Math.min(size.width / 5.2, size.height / 4.4),
          swapped: false,
        };
      }
      return;
    }

    if (mode === 'focus:bookshelf' || mode === 'focus:phone') {
      const currentTarget = orbit?.target ? orbit.target.clone() : new THREE.Vector3(0, 1.35, 0.55);
      savedPoseRef.current = {
        pos: ortho.position.clone(),
        target: currentTarget,
        zoom: ortho.zoom,
      };

      const isShelf = mode === 'focus:bookshelf';
      const targetPose: OrthoPose = {
        pos: (isShelf ? SHELF_FOCUS_POS : PHONE_FOCUS_POS).clone(),
        target: (isShelf ? SHELF_FOCUS_TARGET : PHONE_FOCUS_TARGET).clone(),
        zoom: isShelf
          ? Math.min(size.width / 4.6, size.height / 3.5)
          : Math.min(size.width / 1.4, size.height / 1.15),
      };

      if (reducedMotion) {
        ortho.position.copy(targetPose.pos);
        ortho.lookAt(targetPose.target);
        ortho.zoom = targetPose.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) orbit.target.copy(targetPose.target);
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'ortho',
          elapsed: 0,
          duration: 0.8,
          from: {
            pos: ortho.position.clone(),
            target: currentTarget,
            zoom: ortho.zoom,
          },
          to: targetPose,
          toMode: mode,
        };
      }
      return;
    }

    // Exiting back to idle
    const restore = savedPoseRef.current;
    if (!restore) return;

    if (prevMode === 'seated') {
      if (reducedMotion) {
        set({ camera: ortho });
        ortho.position.copy(restore.pos);
        ortho.lookAt(restore.target);
        ortho.zoom = restore.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) {
          orbit.target.copy(restore.target);
          orbit.update();
        }
        viewStore.setFadeOpacity(0);
        viewStore.setTransitioning(false);
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'exitSeated',
          elapsed: 0,
          to: restore,
          swapped: false,
        };
      }
      return;
    }

    const fromTarget = orbit?.target ? orbit.target.clone() : new THREE.Vector3(0, 1.35, 0.55);
    if (reducedMotion) {
      ortho.position.copy(restore.pos);
      ortho.lookAt(restore.target);
      ortho.zoom = restore.zoom;
      ortho.updateProjectionMatrix();
      if (orbit?.target) {
        orbit.target.copy(restore.target);
        orbit.update();
      }
    } else {
      viewStore.setTransitioning(true);
      transitionRef.current = {
        kind: 'ortho',
        elapsed: 0,
        duration: 0.85,
        from: {
          pos: ortho.position.clone(),
          target: fromTarget,
          zoom: ortho.zoom,
        },
        to: restore,
        toMode: 'idle',
      };
    }
  }, [controls, mode, set, size.height, size.width]);

  useFrame((_, delta) => {
    const trans = transitionRef.current;
    const ortho = orthoCamRef.current;
    const persp = perspCamRef.current;
    if (!trans || !ortho || !persp) return;

    const orbit = controls as unknown as OrbitControlsLike | null;
    trans.elapsed += delta;

    if (trans.kind === 'ortho') {
      const t = Math.min(1, trans.elapsed / trans.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      ortho.position.copy(trans.from.pos).lerp(trans.to.pos, ease);
      const look = trans.from.target.clone().lerp(trans.to.target, ease);
      ortho.lookAt(look);
      ortho.zoom = THREE.MathUtils.lerp(trans.from.zoom, trans.to.zoom, ease);
      ortho.updateProjectionMatrix();

      if (orbit?.target) {
        orbit.target.copy(look);
        if (trans.toMode === 'idle') {
          orbit.update();
        }
      }

      if (t >= 1) {
        transitionRef.current = null;
        viewStore.setTransitioning(false);
      }
      return;
    }

    if (trans.kind === 'enterSeated') {
      // 0..0.45s ortho tween toward chair + 0.20..0.45s fade to black -> swap -> 0.45..0.70s fade in
      const moveT = Math.min(1, trans.elapsed / 0.45);
      const ease = moveT < 0.5 ? 4 * moveT * moveT * moveT : 1 - Math.pow(-2 * moveT + 2, 3) / 2;

      if (!trans.swapped) {
        ortho.position.copy(trans.from.pos).lerp(trans.approachPos, ease);
        const look = trans.from.target.clone().lerp(trans.approachTarget, ease);
        ortho.lookAt(look);
        ortho.zoom = THREE.MathUtils.lerp(trans.from.zoom, trans.approachZoom, ease);
        ortho.updateProjectionMatrix();

        const fadeInBlack = THREE.MathUtils.clamp((trans.elapsed - 0.2) / 0.25, 0, 1);
        viewStore.setFadeOpacity(fadeInBlack);

        if (trans.elapsed >= 0.45) {
          trans.swapped = true;
          persp.position.copy(SEAT_EYE_POS);
          persp.lookAt(SEAT_LOOK_TARGET);
          persp.updateProjectionMatrix();
          set({ camera: persp });
          viewStore.setFadeOpacity(1);
        }
      } else {
        const fadeOutBlack = 1 - THREE.MathUtils.clamp((trans.elapsed - 0.45) / 0.25, 0, 1);
        viewStore.setFadeOpacity(fadeOutBlack);
        if (trans.elapsed >= 0.7) {
          viewStore.setFadeOpacity(0);
          transitionRef.current = null;
          viewStore.setTransitioning(false);
          viewStore.consumeAutoOpenLaptop();
        }
      }
      return;
    }

    if (trans.kind === 'exitSeated') {
      // 0..0.25s fade to black -> swap to ortho -> 0.25..0.75s fade in + ortho tween back
      if (!trans.swapped) {
        const fadeInBlack = THREE.MathUtils.clamp(trans.elapsed / 0.25, 0, 1);
        viewStore.setFadeOpacity(fadeInBlack);
        if (trans.elapsed >= 0.25) {
          trans.swapped = true;
          set({ camera: ortho });
          viewStore.setFadeOpacity(1);
        }
      } else {
        const backT = Math.min(1, (trans.elapsed - 0.25) / 0.5);
        const ease = backT < 0.5 ? 4 * backT * backT * backT : 1 - Math.pow(-2 * backT + 2, 3) / 2;

        ortho.position.lerp(trans.to.pos, ease);
        ortho.lookAt(trans.to.target);
        ortho.zoom = THREE.MathUtils.lerp(ortho.zoom, trans.to.zoom, ease);
        ortho.updateProjectionMatrix();
        if (orbit?.target) {
          orbit.target.copy(trans.to.target);
          orbit.update();
        }

        const fadeOutBlack = 1 - THREE.MathUtils.clamp((trans.elapsed - 0.25) / 0.25, 0, 1);
        viewStore.setFadeOpacity(fadeOutBlack);

        if (trans.elapsed >= 0.75) {
          ortho.position.copy(trans.to.pos);
          ortho.lookAt(trans.to.target);
          ortho.zoom = trans.to.zoom;
          ortho.updateProjectionMatrix();
          if (orbit?.target) {
            orbit.target.copy(trans.to.target);
            orbit.update();
          }
          viewStore.setFadeOpacity(0);
          transitionRef.current = null;
          viewStore.setTransitioning(false);
        }
      }
    }
  });

  return null;
}
