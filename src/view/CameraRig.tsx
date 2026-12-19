import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getLaptopScreenFocusPose } from '../scene/Laptop';
import { getMedalsFocusPose } from '../scene/Medals';
import { getSkillsBookFocusPose } from '../scene/SkillsBook';
import { materials } from '../scene/materials';
import { getMonitorScreenFocusPose } from '../scene/props/Monitor';
import { getQuotePoseByIndex } from '../scene/props/Paintings';
import { getPhoneScreenFocusPose } from '../scene/props/SideTableProps';
import {
  POOL_ENABLED,
  POOL_TABLE_POS,
  TABLE_HEIGHT,
  UNITS_PER_METRE,
} from '../scene/pool/constants';
import { focusOnQuad, type FocusCameraPose, type ScreenWorldPose } from './screenFocus';
import { viewStore, useViewStore, type ViewMode } from './viewStore';

interface OrthoPose {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  zoom: number;
}

interface SeatPose {
  eye: THREE.Vector3;
  target: THREE.Vector3;
  chairSeatPos: THREE.Vector3;
  laptopScreenPos: THREE.Vector3;
  monitorScreenPos: THREE.Vector3;
}

interface OrbitControlsLike {
  target: THREE.Vector3;
  enabled: boolean;
  update: () => void;
  dispose?: () => void;
}

type PerspFocusMode =
  | 'focus:laptop'
  | 'focus:monitor'
  | 'focus:phone'
  | 'focus:skillsBook'
  | 'focus:medals'
  | 'focus:quotes';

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
      kind: 'enterQuadFromOrtho';
      elapsed: number;
      from: OrthoPose;
      toFocusPose: FocusCameraPose;
      targetMode: PerspFocusMode;
      swapped: boolean;
    }
  | {
      kind: 'exitSeated';
      elapsed: number;
      to: OrthoPose;
      swapped: boolean;
    }
  | {
      kind: 'perspFocus';
      elapsed: number;
      duration: number;
      fromPos: THREE.Vector3;
      fromQuat: THREE.Quaternion;
      fromUp: THREE.Vector3;
      fromFov: number;
      fromNear: number;
      toPos: THREE.Vector3;
      toQuat: THREE.Quaternion;
      toUp: THREE.Vector3;
      toFov: number;
      toNear: number;
      openAchievementsOnEnd?: boolean;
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

const SHELF_FOCUS_TARGET = new THREE.Vector3(-2.34, 1.42, -2.56);
const SHELF_FOCUS_POS = new THREE.Vector3(1.2, 3.6, 1.4);

const SEAT_EYE_HEIGHT_M = 0.75;
const SEAT_BACK_NUDGE_M = 0.1;
const SEAT_FOV = 47;
const SEAT_NEAR = 0.05;
const FOCUS_FOV = 40;
const FOCUS_NEAR = 0.02;
const FOCUS_TWEEN_DURATION = 0.85;
const QUOTE_SLIDE_DURATION = 0.6;
const MAX_DOWNWARD_PITCH_DEG = 15;

function isPerspFocusMode(mode: ViewMode): mode is PerspFocusMode {
  return (
    mode === 'focus:laptop' ||
    mode === 'focus:monitor' ||
    mode === 'focus:phone' ||
    mode === 'focus:skillsBook' ||
    mode === 'focus:medals' ||
    mode === 'focus:quotes'
  );
}

function getQuadPoseForMode(
  mode: PerspFocusMode,
  activeQuoteIndex: number
): { pose: ScreenWorldPose | null; fill: number; fov: number } {
  switch (mode) {
    case 'focus:laptop':
      return { pose: getLaptopScreenFocusPose(), fill: 0.94, fov: FOCUS_FOV };
    case 'focus:monitor':
      return { pose: getMonitorScreenFocusPose(), fill: 0.94, fov: FOCUS_FOV };
    case 'focus:phone':
      return { pose: getPhoneScreenFocusPose(), fill: 0.92, fov: FOCUS_FOV };
    case 'focus:skillsBook':
      return { pose: getSkillsBookFocusPose(), fill: 0.9, fov: FOCUS_FOV };
    case 'focus:medals':
      return { pose: getMedalsFocusPose(), fill: 0.86, fov: FOCUS_FOV };
    case 'focus:quotes':
      return {
        pose: getQuotePoseByIndex(activeQuoteIndex),
        fill: 0.7,
        fov: FOCUS_FOV,
      };
  }
}

function findSeatAndScreenMeshes(scene: THREE.Scene): {
  chairSeatMesh: THREE.Mesh | null;
  laptopScreenMesh: THREE.Mesh | null;
  monitorScreenMesh: THREE.Mesh | null;
} {
  let chairSeatMesh: THREE.Mesh | null = null;
  let laptopScreenMesh: THREE.Mesh | null = null;
  let monitorScreenMesh: THREE.Mesh | null = null;
  const sizeVec = new THREE.Vector3();

  scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;

    if (obj.geometry instanceof THREE.PlaneGeometry) {
      const { width, height } = obj.geometry.parameters;
      if (!laptopScreenMesh && Math.abs(width - 0.58) < 0.005 && Math.abs(height - 0.362) < 0.005) {
        laptopScreenMesh = obj;
        return;
      }
      if (!monitorScreenMesh && Math.abs(width - 0.85) < 0.005 && Math.abs(height - 0.47) < 0.005) {
        monitorScreenMesh = obj;
        return;
      }
    }

    if (!chairSeatMesh && obj.material === materials.chairV2Mesh) {
      if (!obj.geometry.boundingBox) {
        obj.geometry.computeBoundingBox();
      }
      if (obj.geometry.boundingBox) {
        obj.geometry.boundingBox.getSize(sizeVec);
        if (sizeVec.x > 0.38 && sizeVec.x < 0.52 && sizeVec.z > 0.35 && sizeVec.z < 0.5 && sizeVec.y < 0.12) {
          chairSeatMesh = obj;
        }
      }
    }
  });

  return { chairSeatMesh, laptopScreenMesh, monitorScreenMesh };
}

function computeSeatPoseFromWorld(scene: THREE.Scene): SeatPose {
  scene.updateMatrixWorld(true);
  const { chairSeatMesh, laptopScreenMesh, monitorScreenMesh } = findSeatAndScreenMeshes(scene);

  const chairSeatPos = new THREE.Vector3(0.55, 0.482, -1.27);
  const laptopScreenPos = new THREE.Vector3(0.47, 0.96, -2.31);
  const monitorScreenPos = new THREE.Vector3(1.64, 1.33, -2.52);

  if (chairSeatMesh) chairSeatMesh.getWorldPosition(chairSeatPos);
  if (laptopScreenMesh) laptopScreenMesh.getWorldPosition(laptopScreenPos);
  if (monitorScreenMesh) monitorScreenMesh.getWorldPosition(monitorScreenPos);

  const target = laptopScreenPos.clone().add(monitorScreenPos).multiplyScalar(0.5);

  const chairToDeskHoriz = new THREE.Vector3(
    target.x - chairSeatPos.x,
    0,
    target.z - chairSeatPos.z
  );
  if (chairToDeskHoriz.lengthSq() < 1e-6) {
    chairToDeskHoriz.set(0, 0, -1);
  } else {
    chairToDeskHoriz.normalize();
  }

  const eye = chairSeatPos
    .clone()
    .add(new THREE.Vector3(0, SEAT_EYE_HEIGHT_M * UNITS_PER_METRE, 0))
    .addScaledVector(chairToDeskHoriz, -SEAT_BACK_NUDGE_M * UNITS_PER_METRE);

  const horizDist = Math.hypot(target.x - eye.x, target.z - eye.z);
  const maxDrop = horizDist * Math.tan(THREE.MathUtils.degToRad(MAX_DOWNWARD_PITCH_DEG));
  if (eye.y - target.y > maxDrop) {
    target.y = eye.y - maxDrop;
  }

  return { eye, target, chairSeatPos, laptopScreenPos, monitorScreenPos };
}

function applyPerspectiveSeatPose(
  persp: THREE.PerspectiveCamera,
  pose: SeatPose,
  aspect: number,
  setCamera: (camera: THREE.PerspectiveCamera) => void
): void {
  persp.fov = SEAT_FOV;
  persp.near = SEAT_NEAR;
  persp.far = 60;
  persp.aspect = aspect;

  setCamera(persp);
  persp.up.set(0, 1, 0);
  persp.position.copy(pose.eye);
  persp.lookAt(pose.target);
  persp.updateProjectionMatrix();
  persp.updateMatrixWorld(true);

  const forward = new THREE.Vector3();
  persp.getWorldDirection(forward);
  const dirToTarget = pose.target.clone().sub(pose.eye).normalize();
  const dirChairToDesk = new THREE.Vector3(
    pose.target.x - pose.chairSeatPos.x,
    0,
    pose.target.z - pose.chairSeatPos.z
  ).normalize();

  if (import.meta.env.DEV) {
    console.assert(
      forward.dot(dirToTarget) > 0.99,
      `[SeatCamera] Expected dot(forward, target-eye) > 0.99`
    );
    console.assert(
      forward.dot(dirChairToDesk) > 0.8,
      `[SeatCamera] Expected dot(forward, chair->desk) > 0.8`
    );
  }
}

export function CameraRig() {
  const { camera, controls, scene, size, set } = useThree();
  const { mode, activeQuoteIndex } = useViewStore();

  const orthoCamRef = useRef<THREE.OrthographicCamera | null>(null);
  const perspCamRef = useRef<THREE.PerspectiveCamera | null>(null);
  const savedPoseRef = useRef<OrthoPose | null>(null);
  const lastIdleTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.35, 0.55));
  const seatPoseRef = useRef<SeatPose | null>(null);
  const prevModeRef = useRef<ViewMode>('idle');
  const prevQuoteIdxRef = useRef<number>(activeQuoteIndex);
  const transitionRef = useRef<ActiveTransition | null>(null);

  const [debugVisible, setDebugVisible] = useState(false);
  const [debugPose, setDebugPose] = useState<SeatPose | null>(null);

  useEffect(() => {
    if (!orthoCamRef.current && camera instanceof THREE.OrthographicCamera) {
      orthoCamRef.current = camera;
    }
    if (!perspCamRef.current) {
      perspCamRef.current = new THREE.PerspectiveCamera(
        SEAT_FOV,
        size.width / Math.max(1, size.height),
        SEAT_NEAR,
        60
      );
    }
  }, [camera, size.height, size.width]);

  // Recompute focusOnQuad distance on resize while in any quad focus mode
  useEffect(() => {
    const p = perspCamRef.current;
    if (!p) return;
    const aspect = size.width / Math.max(1, size.height);
    p.aspect = aspect;

    if (isPerspFocusMode(mode)) {
      const { pose, fill, fov } = getQuadPoseForMode(mode, activeQuoteIndex);
      if (pose) {
        const focusPose = focusOnQuad(pose, { fill, fov, aspect });
        if (focusPose) {
          const trans = transitionRef.current;
          if (trans && (trans.kind === 'perspFocus' || trans.kind === 'enterQuadFromOrtho')) {
            if (trans.kind === 'perspFocus') {
              trans.toPos.copy(focusPose.position);
              trans.toQuat.copy(focusPose.quaternion);
              trans.toUp.copy(focusPose.up);
              trans.toFov = focusPose.fov;
            } else {
              trans.toFocusPose = focusPose;
            }
          } else if (!trans && camera === p) {
            p.near = FOCUS_NEAR;
            p.far = 60;
            p.fov = focusPose.fov;
            p.up.copy(focusPose.up);
            p.position.copy(focusPose.position);
            p.quaternion.copy(focusPose.quaternion);
            p.updateProjectionMatrix();
            p.updateMatrixWorld(true);
            return;
          }
        }
      }
    }

    p.updateProjectionMatrix();
  }, [activeQuoteIndex, camera, mode, size.height, size.width]);

  // Escape chain: overlay page -> focus view -> previous mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const snap = viewStore.getSnapshot();
        if (snap.tourActive || snap.achievementsOpen || snap.mode !== 'idle') {
          viewStore.exitMode();
        }
      } else if (import.meta.env.DEV && (e.key === 'v' || e.key === 'V')) {
        setDebugVisible((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const quoteChangedInQuotes =
      mode === 'focus:quotes' &&
      prevModeRef.current === 'focus:quotes' &&
      activeQuoteIndex !== prevQuoteIdxRef.current;

    if (mode === prevModeRef.current && !quoteChangedInQuotes) return;
    const prevMode = prevModeRef.current;
    prevModeRef.current = mode;
    prevQuoteIdxRef.current = activeQuoteIndex;

    const ortho = orthoCamRef.current;
    const persp = perspCamRef.current;
    const orbit = controls as unknown as OrbitControlsLike | null;
    if (!ortho || !persp) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const aspect = size.width / Math.max(1, size.height);

    if (mode === 'pool' && POOL_ENABLED) {
      const currentTarget = orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone();
      if (prevMode === 'idle') {
        savedPoseRef.current = {
          pos: ortho.position.clone(),
          target: currentTarget,
          zoom: ortho.zoom,
        };
      }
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
          from: { pos: ortho.position.clone(), target: currentTarget, zoom: ortho.zoom },
          to: targetPose,
          toMode: 'pool',
        };
      }
      return;
    }

    if (mode === 'seated') {
      if (isPerspFocusMode(prevMode)) {
        const seatPose = seatPoseRef.current ?? computeSeatPoseFromWorld(scene);
        seatPoseRef.current = seatPose;
        const scratch = new THREE.PerspectiveCamera(SEAT_FOV, aspect, SEAT_NEAR, 60);
        scratch.up.set(0, 1, 0);
        scratch.position.copy(seatPose.eye);
        scratch.lookAt(seatPose.target);

        if (reducedMotion) {
          persp.near = SEAT_NEAR;
          persp.far = 60;
          persp.fov = SEAT_FOV;
          persp.up.set(0, 1, 0);
          persp.position.copy(seatPose.eye);
          persp.quaternion.copy(scratch.quaternion);
          persp.updateProjectionMatrix();
          persp.updateMatrixWorld(true);
          set({ camera: persp });
        } else {
          viewStore.setTransitioning(true);
          transitionRef.current = {
            kind: 'perspFocus',
            elapsed: 0,
            duration: 0.8,
            fromPos: persp.position.clone(),
            fromQuat: persp.quaternion.clone(),
            fromUp: persp.up.clone(),
            fromFov: persp.fov,
            fromNear: persp.near,
            toPos: seatPose.eye.clone(),
            toQuat: scratch.quaternion.clone(),
            toUp: new THREE.Vector3(0, 1, 0),
            toFov: SEAT_FOV,
            toNear: SEAT_NEAR,
          };
        }
        return;
      }

      const currentTarget = orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone();
      if (prevMode === 'idle') {
        savedPoseRef.current = {
          pos: ortho.position.clone(),
          target: currentTarget,
          zoom: ortho.zoom,
        };
      }
      if (orbit) orbit.enabled = false;

      const initialPose = computeSeatPoseFromWorld(scene);
      seatPoseRef.current = initialPose;
      if (import.meta.env.DEV) setDebugPose(initialPose);

      if (reducedMotion) {
        applyPerspectiveSeatPose(persp, initialPose, aspect, (cam) => set({ camera: cam }));
        viewStore.setFadeOpacity(0);
        viewStore.setTransitioning(false);
        viewStore.consumeAutoOpenLaptop();
        viewStore.consumePendingFocus();
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'enterSeated',
          elapsed: 0,
          from: { pos: ortho.position.clone(), target: currentTarget, zoom: ortho.zoom },
          approachPos: ortho.position.clone().lerp(initialPose.eye, 0.35),
          approachTarget: initialPose.target.clone(),
          approachZoom: Math.min(size.width / 5.2, size.height / 4.4),
          swapped: false,
        };
      }
      return;
    }

    if (mode === 'focus:bookshelf') {
      const shelfPose: OrthoPose = {
        pos: SHELF_FOCUS_POS.clone(),
        target: SHELF_FOCUS_TARGET.clone(),
        zoom: Math.min(size.width / 4.6, size.height / 3.5),
      };

      // Returning from any perspective focus mode (SkillsBook, Monitor, Phone, etc.) to shelf overview (ortho)
      if (prevMode === 'focus:skillsBook' || camera instanceof THREE.PerspectiveCamera) {
        if (reducedMotion) {
          set({ camera: ortho });
          ortho.position.copy(shelfPose.pos);
          ortho.lookAt(shelfPose.target);
          ortho.zoom = shelfPose.zoom;
          ortho.updateProjectionMatrix();
          viewStore.setFadeOpacity(0);
          viewStore.setTransitioning(false);
        } else {
          viewStore.setTransitioning(true);
          transitionRef.current = {
            kind: 'exitSeated',
            elapsed: 0,
            to: shelfPose,
            swapped: false,
          };
        }
        return;
      }

      const currentTarget = orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone();
      if (prevMode === 'idle') {
        savedPoseRef.current = {
          pos: ortho.position.clone(),
          target: currentTarget,
          zoom: ortho.zoom,
        };
      }

      if (reducedMotion) {
        ortho.position.copy(shelfPose.pos);
        ortho.lookAt(shelfPose.target);
        ortho.zoom = shelfPose.zoom;
        ortho.updateProjectionMatrix();
        if (orbit?.target) orbit.target.copy(shelfPose.target);
      } else {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'ortho',
          elapsed: 0,
          duration: 0.8,
          from: { pos: ortho.position.clone(), target: currentTarget, zoom: ortho.zoom },
          to: shelfPose,
          toMode: mode,
        };
      }
      return;
    }

    // Unified quad focus via focusOnQuad (laptop, monitor, phone, skillsBook, medals, quotes)
    if (isPerspFocusMode(mode)) {
      const { pose, fill, fov } = getQuadPoseForMode(mode, activeQuoteIndex);
      if (!pose) return;
      const focusPose = focusOnQuad(pose, { fill, fov, aspect });
      if (!focusPose) return;

      const cameFromOrtho = !(camera instanceof THREE.PerspectiveCamera);
      if (cameFromOrtho) {
        if (prevMode === 'idle') {
          const currentTarget = orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone();
          savedPoseRef.current = {
            pos: ortho.position.clone(),
            target: currentTarget,
            zoom: ortho.zoom,
          };
        }
        if (orbit) orbit.enabled = false;
      }

      if (reducedMotion) {
        persp.near = FOCUS_NEAR;
        persp.far = 60;
        persp.fov = focusPose.fov;
        persp.aspect = aspect;
        set({ camera: persp });
        persp.up.copy(focusPose.up);
        persp.position.copy(focusPose.position);
        persp.quaternion.copy(focusPose.quaternion);
        persp.updateProjectionMatrix();
        persp.updateMatrixWorld(true);
        viewStore.setFadeOpacity(0);
        if (mode === 'focus:medals' && !viewStore.getSnapshot().tourActive) {
          viewStore.openAchievementsPage();
        }
        return;
      }

      if (cameFromOrtho) {
        viewStore.setTransitioning(true);
        transitionRef.current = {
          kind: 'enterQuadFromOrtho',
          elapsed: 0,
          from: {
            pos: ortho.position.clone(),
            target: orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone(),
            zoom: ortho.zoom,
          },
          toFocusPose: focusPose,
          targetMode: mode,
          swapped: false,
        };
      } else {
        set({ camera: persp });
        viewStore.setTransitioning(true);
        const duration =
          mode === 'focus:quotes' && prevMode === 'focus:quotes'
            ? QUOTE_SLIDE_DURATION
            : FOCUS_TWEEN_DURATION;
        transitionRef.current = {
          kind: 'perspFocus',
          elapsed: 0,
          duration,
          fromPos: persp.position.clone(),
          fromQuat: persp.quaternion.clone(),
          fromUp: persp.up.clone(),
          fromFov: persp.fov,
          fromNear: persp.near,
          toPos: focusPose.position,
          toQuat: focusPose.quaternion,
          toUp: focusPose.up,
          toFov: focusPose.fov,
          toNear: FOCUS_NEAR,
          openAchievementsOnEnd: mode === 'focus:medals' && !viewStore.getSnapshot().tourActive,
        };
      }
      return;
    }

    // Exiting back to idle
    const restore = savedPoseRef.current;
    if (!restore) return;

    if (prevMode === 'seated' || isPerspFocusMode(prevMode)) {
      seatPoseRef.current = null;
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

    const fromTarget = orbit?.target ? orbit.target.clone() : lastIdleTargetRef.current.clone();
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
        from: { pos: ortho.position.clone(), target: fromTarget, zoom: ortho.zoom },
        to: restore,
        toMode: 'idle',
      };
    }
  }, [activeQuoteIndex, camera, controls, mode, scene, set, size.height, size.width]);

  useFrame((_, delta) => {
    const orbit = controls as unknown as OrbitControlsLike | null;
    if (mode === 'idle' && orbit?.target) {
      lastIdleTargetRef.current.copy(orbit.target);
    }

    const trans = transitionRef.current;
    const ortho = orthoCamRef.current;
    const persp = perspCamRef.current;
    if (!trans || !ortho || !persp) return;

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
        if (trans.toMode === 'idle') orbit.update();
      }

      if (t >= 1) {
        transitionRef.current = null;
        viewStore.setTransitioning(false);
      }
      return;
    }

    if (trans.kind === 'enterSeated') {
      const moveT = Math.min(1, trans.elapsed / 0.45);
      const ease = moveT < 0.5 ? 4 * moveT * moveT * moveT : 1 - Math.pow(-2 * moveT + 2, 3) / 2;

      if (!trans.swapped) {
        ortho.position.copy(trans.from.pos).lerp(trans.approachPos, ease);
        const look = trans.from.target.clone().lerp(trans.approachTarget, ease);
        ortho.lookAt(look);
        ortho.zoom = THREE.MathUtils.lerp(trans.from.zoom, trans.approachZoom, ease);
        ortho.updateProjectionMatrix();

        viewStore.setFadeOpacity(THREE.MathUtils.clamp((trans.elapsed - 0.2) / 0.25, 0, 1));

        if (trans.elapsed >= 0.45) {
          trans.swapped = true;
          const swapPose = computeSeatPoseFromWorld(scene);
          seatPoseRef.current = swapPose;
          if (import.meta.env.DEV) setDebugPose(swapPose);
          applyPerspectiveSeatPose(
            persp,
            swapPose,
            size.width / Math.max(1, size.height),
            (cam) => set({ camera: cam })
          );
          viewStore.setFadeOpacity(1);
        }
      } else {
        viewStore.setFadeOpacity(1 - THREE.MathUtils.clamp((trans.elapsed - 0.45) / 0.25, 0, 1));
        if (trans.elapsed >= 0.7) {
          viewStore.setFadeOpacity(0);
          transitionRef.current = null;
          viewStore.setTransitioning(false);
          viewStore.consumeAutoOpenLaptop();
          viewStore.consumePendingFocus();
        }
      }
      return;
    }

    if (trans.kind === 'enterQuadFromOrtho') {
      // Smooth 0.35s ortho nudge + fade -> swap to persp pulled back 35% -> ease smoothly to quad
      const p = trans.toFocusPose;
      if (!trans.swapped) {
        const moveT = Math.min(1, trans.elapsed / 0.3);
        const ease = moveT < 0.5 ? 4 * moveT * moveT * moveT : 1 - Math.pow(-2 * moveT + 2, 3) / 2;
        ortho.position.copy(trans.from.pos).lerp(p.position, ease * 0.25);
        ortho.lookAt(trans.from.target.clone().lerp(p.target, ease * 0.45));
        ortho.zoom = THREE.MathUtils.lerp(trans.from.zoom, trans.from.zoom * 1.35, ease);
        ortho.updateProjectionMatrix();

        viewStore.setFadeOpacity(THREE.MathUtils.clamp((trans.elapsed - 0.08) / 0.22, 0, 1));

        if (trans.elapsed >= 0.3) {
          trans.swapped = true;
          const pulledBackPos = p.position.clone().lerp(trans.from.pos, 0.06);
          persp.near = FOCUS_NEAR;
          persp.far = 60;
          persp.fov = p.fov + 8;
          persp.aspect = size.width / Math.max(1, size.height);
          persp.up.copy(p.up);
          persp.position.copy(pulledBackPos);
          persp.lookAt(p.target);
          persp.updateProjectionMatrix();
          persp.updateMatrixWorld(true);
          set({ camera: persp });
          viewStore.setFadeOpacity(1);
        }
      } else {
        const zoomT = Math.min(1, (trans.elapsed - 0.3) / 0.55);
        const ease = zoomT < 0.5 ? 4 * zoomT * zoomT * zoomT : 1 - Math.pow(-2 * zoomT + 2, 3) / 2;
        const startPos = p.position.clone().lerp(trans.from.pos, 0.06);

        persp.position.copy(startPos).lerp(p.position, ease);
        persp.quaternion.slerp(p.quaternion, Math.min(1, ease * 1.2 + 0.1));
        persp.up.copy(p.up);
        persp.fov = THREE.MathUtils.lerp(p.fov + 8, p.fov, ease);
        persp.near = FOCUS_NEAR;
        persp.updateProjectionMatrix();
        persp.updateMatrixWorld(true);

        viewStore.setFadeOpacity(1 - THREE.MathUtils.clamp((trans.elapsed - 0.3) / 0.22, 0, 1));

        if (zoomT >= 1) {
          persp.position.copy(p.position);
          persp.quaternion.copy(p.quaternion);
          persp.up.copy(p.up);
          persp.fov = p.fov;
          persp.near = FOCUS_NEAR;
          persp.updateProjectionMatrix();
          persp.updateMatrixWorld(true);
          viewStore.setFadeOpacity(0);
          transitionRef.current = null;
          viewStore.setTransitioning(false);
          if (trans.targetMode === 'focus:medals' && !viewStore.getSnapshot().tourActive) {
            viewStore.openAchievementsPage();
          }
        }
      }
      return;
    }

    if (trans.kind === 'perspFocus') {
      const t = Math.min(1, trans.elapsed / trans.duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      persp.position.copy(trans.fromPos).lerp(trans.toPos, ease);
      persp.quaternion.copy(trans.fromQuat).slerp(trans.toQuat, ease);
      persp.up.copy(trans.fromUp).lerp(trans.toUp, ease).normalize();
      persp.fov = THREE.MathUtils.lerp(trans.fromFov, trans.toFov, ease);
      persp.near = THREE.MathUtils.lerp(trans.fromNear, trans.toNear, ease);
      persp.updateProjectionMatrix();
      persp.updateMatrixWorld(true);

      if (t >= 1) {
        persp.position.copy(trans.toPos);
        persp.quaternion.copy(trans.toQuat);
        persp.up.copy(trans.toUp);
        persp.fov = trans.toFov;
        persp.near = trans.toNear;
        persp.updateProjectionMatrix();
        persp.updateMatrixWorld(true);
        transitionRef.current = null;
        viewStore.setTransitioning(false);
        if (trans.openAchievementsOnEnd) {
          viewStore.openAchievementsPage();
        }
      }
      return;
    }

    if (trans.kind === 'exitSeated') {
      if (!trans.swapped) {
        viewStore.setFadeOpacity(THREE.MathUtils.clamp(trans.elapsed / 0.25, 0, 1));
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

        viewStore.setFadeOpacity(1 - THREE.MathUtils.clamp((trans.elapsed - 0.25) / 0.25, 0, 1));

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

  const debugLine = useMemo(() => {
    if (!import.meta.env.DEV || !debugVisible || !debugPose) return null;
    const geom = new THREE.BufferGeometry().setFromPoints([debugPose.eye, debugPose.target]);
    const mat = new THREE.LineBasicMaterial({ color: '#ffaa44' });
    return new THREE.Line(geom, mat);
  }, [debugPose, debugVisible]);

  useEffect(() => {
    return () => {
      if (debugLine) {
        debugLine.geometry.dispose();
        (debugLine.material as THREE.Material).dispose();
      }
    };
  }, [debugLine]);

  if (import.meta.env.DEV && debugVisible && debugPose) {
    return (
      <group>
        <axesHelper position={debugPose.eye} args={[0.25]} />
        <axesHelper position={debugPose.target} args={[0.25]} />
        {debugLine && <primitive object={debugLine} />}
      </group>
    );
  }

  return null;
}
