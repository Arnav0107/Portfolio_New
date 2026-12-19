import { useEffect, useState } from 'react';
import * as THREE from 'three';

export interface ScreenWorldPose {
  center: THREE.Vector3;
  normal: THREE.Vector3;
  up: THREE.Vector3;
  width: number;
  height: number;
}

export interface FocusOnQuadOptions {
  fill?: number;
  fov?: number;
  aspect: number;
}

export interface FocusCameraPose {
  position: THREE.Vector3;
  target: THREE.Vector3;
  up: THREE.Vector3;
  quaternion: THREE.Quaternion;
  distance: number;
  fov: number;
}

const _quat = new THREE.Quaternion();
const _mat = new THREE.Matrix4();
const _box = new THREE.Box3();
const _size = new THREE.Vector3();

/**
 * Extracts world-space center, forward normal (+Z), up (+Y), and real mesh
 * dimensions from a PlaneGeometry (or BoundingBox fallback) on a Three.js Mesh/Object3D.
 */
export function getScreenWorldPoseFromMesh(
  mesh: THREE.Object3D,
  openLidPivot?: THREE.Object3D | null,
  targetOpenRotX?: number
): ScreenWorldPose | null {
  let prevRotX: number | undefined;
  if (openLidPivot && typeof targetOpenRotX === 'number') {
    prevRotX = openLidPivot.rotation.x;
    openLidPivot.rotation.x = targetOpenRotX;
    openLidPivot.updateMatrixWorld(true);
  } else {
    mesh.updateMatrixWorld(true);
  }

  let width = 0;
  let height = 0;
  if (mesh instanceof THREE.Mesh && mesh.geometry instanceof THREE.PlaneGeometry) {
    width = mesh.geometry.parameters.width;
    height = mesh.geometry.parameters.height;
  } else if (mesh instanceof THREE.Mesh && mesh.geometry instanceof THREE.BoxGeometry) {
    width = mesh.geometry.parameters.width;
    height = mesh.geometry.parameters.height;
  } else if (mesh instanceof THREE.Mesh) {
    if (!mesh.geometry.boundingBox) {
      mesh.geometry.computeBoundingBox();
    }
    if (mesh.geometry.boundingBox) {
      mesh.geometry.boundingBox.getSize(_size);
      width = _size.x;
      height = _size.y;
    }
  } else {
    _box.setFromObject(mesh);
    _box.getSize(_size);
    width = _size.x;
    height = _size.y;
  }

  if (width <= 0 || height <= 0) {
    if (openLidPivot && typeof prevRotX === 'number') {
      openLidPivot.rotation.x = prevRotX;
      openLidPivot.updateMatrixWorld(true);
    }
    return null;
  }

  // Scale dimensions by world scale in case any parent group is scaled (e.g. Phone stand)
  const worldScale = new THREE.Vector3();
  mesh.getWorldScale(worldScale);
  width *= worldScale.x;
  height *= worldScale.y;

  const center = new THREE.Vector3();
  mesh.getWorldPosition(center);
  mesh.getWorldQuaternion(_quat);

  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(_quat).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(_quat).normalize();

  if (openLidPivot && typeof prevRotX === 'number') {
    openLidPivot.rotation.x = prevRotX;
    openLidPivot.updateMatrixWorld(true);
  }

  return { center, normal, up, width, height };
}

/**
 * Shared viewport-fit helper (`focusOnQuad`): places the perspective camera
 * along the target quad's normal so it fills `fill` (~92-94%) without clipping.
 */
export function focusOnQuad(
  target: THREE.Object3D | ScreenWorldPose,
  { fill = 0.94, fov = 40, aspect }: FocusOnQuadOptions
): FocusCameraPose | null {
  const pose =
    target instanceof THREE.Object3D ? getScreenWorldPoseFromMesh(target) : target;
  if (!pose) return null;

  const safeAspect = Math.max(0.35, aspect);
  const halfTan = Math.tan(THREE.MathUtils.degToRad(fov) * 0.5);
  const dHeight = pose.height / fill / (2 * halfTan);
  const dWidth = pose.width / fill / (2 * halfTan * safeAspect);
  const distance = Math.max(dHeight, dWidth);

  const position = pose.center.clone().addScaledVector(pose.normal, distance);
  const lookTarget = pose.center.clone();
  const up = pose.up.clone().normalize();

  _mat.lookAt(position, lookTarget, up);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(_mat);

  return {
    position,
    target: lookTarget,
    up,
    quaternion,
    distance,
    fov,
  };
}

// Backward-compatible alias used by earlier checkpoints
export function computeScreenFocusCameraPose(
  pose: ScreenWorldPose,
  aspect: number,
  fovDeg: number,
  fillRatio = 0.94
): FocusCameraPose {
  return focusOnQuad(pose, { aspect, fov: fovDeg, fill: fillRatio })!;
}

export function getIsCompactViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768 || window.innerHeight > window.innerWidth;
}

export function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(getIsCompactViewport);

  useEffect(() => {
    const update = () => setCompact(getIsCompactViewport());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return compact;
}
