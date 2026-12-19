import { useEffect, useRef, type RefObject } from 'react';
import { useProgress } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURES } from '../config/features';
import { ACTIVE_LIGHT_PRESET, LIGHT_PRESETS } from '../scene/Lights';
import {
  introMultipliers,
  introStore,
  useIntroStore,
  type IntroMultipliers,
} from './introStore';

export type IntroLightChannel = Exclude<keyof IntroMultipliers, 'settled'>;

function smoothWindow(elapsed: number, start: number, end: number): number {
  if (elapsed <= start) return 0;
  if (elapsed >= end) return 1;
  const u = (elapsed - start) / Math.max(0.0001, end - start);
  return u * u * (3 - 2 * u);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Passively scales a Three.js Light's intensity by the active intro channel (0 -> 1).
 * Leaves the base value untouched and stops running once the intro settles at 1.
 */
export function useIntroLightMultiplier(
  lightRef: RefObject<THREE.Light | null>,
  baseIntensity: number,
  channel: IntroLightChannel
): void {
  const settledAppliedRef = useRef(true);

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;
    if (!introMultipliers.settled) {
      light.intensity = baseIntensity * introMultipliers[channel];
      settledAppliedRef.current = false;
    }
  }, [baseIntensity, channel, lightRef]);

  useFrame(() => {
    if (introMultipliers.settled && settledAppliedRef.current) return;
    const light = lightRef.current;
    if (!light) return;
    light.intensity = baseIntensity * introMultipliers[channel];
    if (introMultipliers.settled) {
      settledAppliedRef.current = true;
    } else {
      settledAppliedRef.current = false;
    }
  });
}

/**
 * Passively scales a MeshStandardMaterial's emissiveIntensity during the intro (0 -> 1).
 * Stops running completely once settled so steady-state FPS stays untouched.
 */
export function useIntroMaterialMultiplier(
  material: THREE.MeshStandardMaterial | null,
  baseEmissiveIntensity: number,
  channel: IntroLightChannel
): void {
  const settledAppliedRef = useRef(true);

  useEffect(() => {
    if (!material) return;
    if (!introMultipliers.settled) {
      material.emissiveIntensity = baseEmissiveIntensity * introMultipliers[channel];
      settledAppliedRef.current = false;
    }
  }, [baseEmissiveIntensity, channel, material]);

  useFrame(() => {
    if (introMultipliers.settled && settledAppliedRef.current) return;
    if (!material) return;
    material.emissiveIntensity = baseEmissiveIntensity * introMultipliers[channel];
    if (introMultipliers.settled) {
      settledAppliedRef.current = true;
    } else {
      settledAppliedRef.current = false;
    }
  });
}

interface IntroSceneControllerProps {
  target: THREE.Vector3;
  basePos: readonly [number, number, number];
}

export function IntroSceneController({ target, basePos }: IntroSceneControllerProps) {
  const { active, progress, total } = useProgress();
  const { gl, scene, camera, size } = useThree();
  const { phase, durationSec, useCameraSweep, runId } = useIntroStore();

  const playStateRef = useRef<{
    runId: number;
    elapsed: number;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
  }>({
    runId: -1,
    elapsed: 0,
    startPos: new THREE.Vector3(basePos[0] + 2.4, basePos[1] + 2.5, basePos[2] + 2.4),
    endPos: new THREE.Vector3(basePos[0], basePos[1], basePos[2]),
  });

  // Forward asset loading progress to introStore
  useEffect(() => {
    if (!FEATURES.intro) return;
    introStore.setAssetProgress(progress, active, total);
  }, [active, progress, total]);

  // Compile shaders + signal scene ready after first rendered frame
  useEffect(() => {
    if (!FEATURES.intro) {
      introStore.markSceneReady();
      return;
    }

    let cancelled = false;
    let rafId = 0;

    async function waitReady() {
      try {
        const renderer = gl as THREE.WebGLRenderer & {
          compileAsync?: (s: THREE.Scene, c: THREE.Camera) => Promise<void>;
        };
        if (typeof renderer.compileAsync === 'function') {
          await renderer.compileAsync(scene, camera);
        }
      } catch {
        // Non-fatal: continue to first-frame check
      }
      if (cancelled) return;
      rafId = window.requestAnimationFrame(() => {
        if (!cancelled) {
          introStore.markSceneReady();
        }
      });
    }

    void waitReady();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [camera, gl, scene]);

  // Catch WebGL context loss cleanly
  useEffect(() => {
    const canvas = gl.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      introStore.setWebglError('WebGL context was lost.');
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    return () => canvas.removeEventListener('webglcontextlost', onContextLost);
  }, [gl]);

  // Reset camera & dark environment before a full intro run starts
  useEffect(() => {
    if (!FEATURES.intro) return;
    const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];
    const defaultZoom = Math.min(size.width / 12.6, size.height / 10.6);

    if (phase === 'title' || phase === 'loading') {
      scene.environmentIntensity = preset.environmentIntensity * introMultipliers.ambient;
      if (useCameraSweep && camera instanceof THREE.OrthographicCamera) {
        const startPos = playStateRef.current.startPos;
        camera.position.copy(startPos);
        camera.zoom = defaultZoom * 0.84;
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      }
    } else if (phase === 'done') {
      scene.environmentIntensity = preset.environmentIntensity;
    }
  }, [camera, phase, runId, scene, size.height, size.width, target, useCameraSweep]);

  useFrame((_, delta) => {
    if (!FEATURES.intro || phase !== 'playing') return;

    const anim = playStateRef.current;
    const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];
    const defaultZoom = Math.min(size.width / 12.6, size.height / 10.6);

    if (anim.runId !== runId) {
      anim.runId = runId;
      anim.elapsed = 0;
      if (useCameraSweep && camera instanceof THREE.OrthographicCamera) {
        camera.position.copy(anim.startPos);
        camera.zoom = defaultZoom * 0.84;
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      }
    }

    anim.elapsed += Math.min(delta, 0.05);
    const totalDur = Math.max(0.1, durationSec);
    const t = Math.min(1, anim.elapsed / totalDur);

    if (totalDur <= 1.2) {
      // Returning fade (0.8s) or reduced motion fade (0.3s)
      const ease = easeOutCubic(t);
      introMultipliers.ambient = THREE.MathUtils.lerp(0.08, 1, ease);
      introMultipliers.deskLamp = ease;
      introMultipliers.leds = ease;
      introMultipliers.screens = ease;
      introMultipliers.settled = t >= 1;
    } else {
      // Full ~3.5s staggered evening sequence: desk lamp -> LED strips -> monitor/laptop -> full glow
      const amb = smoothWindow(anim.elapsed, 0, totalDur * 0.96);
      introMultipliers.ambient = THREE.MathUtils.lerp(0.08, 1, amb);
      introMultipliers.deskLamp = smoothWindow(anim.elapsed, 0.25, 1.1);
      introMultipliers.leds = smoothWindow(anim.elapsed, 0.95, 2.15);
      introMultipliers.screens = smoothWindow(anim.elapsed, 1.75, 2.95);
      introMultipliers.settled = t >= 1;
    }

    scene.environmentIntensity = preset.environmentIntensity * introMultipliers.ambient;

    if (useCameraSweep && camera instanceof THREE.OrthographicCamera) {
      const camEase = easeOutCubic(t);
      camera.position.copy(anim.startPos).lerp(anim.endPos, camEase);
      camera.zoom = THREE.MathUtils.lerp(defaultZoom * 0.84, defaultZoom, camEase);
      camera.lookAt(target);
      camera.updateProjectionMatrix();
    }

    if (t >= 1) {
      scene.environmentIntensity = preset.environmentIntensity;
      introStore.completePlayback();
    }
  });

  return null;
}

/**
 * DEV-ONLY helper: press `P` to render one 1200x630 clean PNG of the scene
 * without any HUD/HTML overlays and download it as `og-image.png`.
 */
export function DevOgCapture() {
  const { gl, scene, camera, size } = useThree();

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'p' && e.key !== 'P') return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      e.preventDefault();

      const targetW = 1200;
      const targetH = 630;
      const prevPixelRatio = gl.getPixelRatio();
      const prevClearAlpha = gl.getClearAlpha();

      let prevZoom: number | null = null;
      let prevLeft = 0;
      let prevRight = 0;
      let prevTop = 0;
      let prevBottom = 0;
      let prevAspect = 1;

      if (camera instanceof THREE.OrthographicCamera) {
        prevZoom = camera.zoom;
        prevLeft = camera.left;
        prevRight = camera.right;
        prevTop = camera.top;
        prevBottom = camera.bottom;
        camera.left = -targetW / 2;
        camera.right = targetW / 2;
        camera.top = targetH / 2;
        camera.bottom = -targetH / 2;
        camera.zoom = Math.min(targetW / 12.6, targetH / 10.6);
        camera.updateProjectionMatrix();
      } else if (camera instanceof THREE.PerspectiveCamera) {
        prevAspect = camera.aspect;
        camera.aspect = targetW / targetH;
        camera.updateProjectionMatrix();
      }

      gl.setPixelRatio(1);
      gl.setSize(targetW, targetH, false);
      gl.setClearAlpha(0);
      gl.render(scene, camera);

      const composite = document.createElement('canvas');
      composite.width = targetW;
      composite.height = targetH;
      const ctx = composite.getContext('2d');
      if (ctx) {
        const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];
        const grad = ctx.createLinearGradient(0, 0, 0, targetH);
        grad.addColorStop(0, preset.backgroundTop);
        grad.addColorStop(1, preset.backgroundBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(gl.domElement, 0, 0, targetW, targetH);

        const dataUrl = composite.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'og-image.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      // Restore original renderer & camera settings immediately
      if (camera instanceof THREE.OrthographicCamera && prevZoom !== null) {
        camera.left = prevLeft;
        camera.right = prevRight;
        camera.top = prevTop;
        camera.bottom = prevBottom;
        camera.zoom = prevZoom;
        camera.updateProjectionMatrix();
      } else if (camera instanceof THREE.PerspectiveCamera) {
        camera.aspect = prevAspect;
        camera.updateProjectionMatrix();
      }
      gl.setClearAlpha(prevClearAlpha);
      gl.setPixelRatio(prevPixelRatio);
      gl.setSize(size.width, size.height, false);
      gl.render(scene, camera);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [camera, gl, scene, size.height, size.width]);

  return null;
}
