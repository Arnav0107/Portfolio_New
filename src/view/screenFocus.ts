import { useEffect, useState } from 'react';
import * as THREE from 'three';

export interface ScreenWorldPose {
  center: THREE.Vector3;
  normal: THREE.Vector3;
  up: THREE.Vector3;
  width: number;
  height: number;
}

const _quat = new THREE.Quaternion();
const _mat = new THREE.Matrix4();

/**
 * Computes world-space center, forward normal (+Z), up (+Y), and exact
 * plane dimensions from a PlaneGeometry mesh. When `openLidPivot` and
 * `targetOpenRotX` are provided, evaluates the pose at the target open hinge
 * angle even while the hinge animation is still playing or closed.
 */
export function getScreenWorldPoseFromMesh(
  mesh: THREE.Mesh,
  openLidPivot?: THREE.Object3D | null,
  targetOpenRotX?: number
): ScreenWorldPose | null {
  if (!(mesh.geometry instanceof THREE.PlaneGeometry)) return null;

  let prevRotX: number | undefined;
  if (openLidPivot && typeof targetOpenRotX === 'number') {
    prevRotX = openLidPivot.rotation.x;
    openLidPivot.rotation.x = targetOpenRotX;
    openLidPivot.updateMatrixWorld(true);
  } else {
    mesh.updateMatrixWorld(true);
  }

  const center = new THREE.Vector3();
  mesh.getWorldPosition(center);
  mesh.getWorldQuaternion(_quat);

  const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(_quat).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(_quat).normalize();

  const { width, height } = mesh.geometry.parameters;

  if (openLidPivot && typeof prevRotX === 'number') {
    openLidPivot.rotation.x = prevRotX;
    openLidPivot.updateMatrixWorld(true);
  }

  return { center, normal, up, width, height };
}

/**
 * Computes the perpendicular perspective pose so a rectangular screen fills
 * `fillRatio` (~94%) of the viewport without clipping at any aspect ratio.
 */
export function computeScreenFocusCameraPose(
  pose: ScreenWorldPose,
  aspect: number,
  fovDeg: number,
  fillRatio = 0.94
): {
  position: THREE.Vector3;
  target: THREE.Vector3;
  up: THREE.Vector3;
  quaternion: THREE.Quaternion;
  distance: number;
  fov: number;
} {
  const safeAspect = Math.max(0.35, aspect);
  const halfTan = Math.tan(THREE.MathUtils.degToRad(fovDeg) * 0.5);
  const dHeight = pose.height / fillRatio / (2 * halfTan);
  const dWidth = pose.width / fillRatio / (2 * halfTan * safeAspect);
  const distance = Math.max(dHeight, dWidth);

  const position = pose.center.clone().addScaledVector(pose.normal, distance);
  const target = pose.center.clone();
  const up = pose.up.clone().normalize();

  _mat.lookAt(position, target, up);
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(_mat);

  return { position, target, up, quaternion, distance, fov: fovDeg };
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
