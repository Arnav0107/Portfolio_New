import { useRef } from 'react';
import * as THREE from 'three';
import { useIntroLightMultiplier } from '../intro/useIntroMultiplier';
import { palette } from '../theme/palette';

export type LightPresetName = 'day' | 'evening';

export interface LightPreset {
  name: LightPresetName;
  backgroundTop: string;
  backgroundBottom: string;
  toneMappingExposure: number;
  environmentIntensity: number;
  ambient: { color: string; intensity: number };
  hemisphere: { sky: string; ground: string; intensity: number };
  warmFill: { sky: string; ground: string; intensity: number };
  sun: {
    enabled: boolean;
    color: string;
    intensity: number;
    position: [number, number, number];
    near: number;
    far: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  pendant: {
    color: string;
    intensity: number;
    distance: number;
  };
}

export const LIGHT_PRESETS: Record<LightPresetName, LightPreset> = {
  day: {
    name: 'day',
    backgroundTop: palette.background.top,
    backgroundBottom: palette.background.bottom,
    toneMappingExposure: 1.0,
    environmentIntensity: 0.42,
    ambient: { color: palette.lights.ambient, intensity: 0.62 },
    hemisphere: {
      sky: palette.lights.hemisphereSky,
      ground: palette.lights.hemisphereGround,
      intensity: 0.65,
    },
    warmFill: {
      sky: palette.lights.warmFillSky,
      ground: palette.lights.warmFillGround,
      intensity: 0.24,
    },
    sun: {
      enabled: true,
      color: palette.lights.sun,
      intensity: 2.15,
      position: [-9.5, 6.2, 1.8],
      near: 5,
      far: 16.5,
      left: -4.3,
      right: 4.3,
      top: 5.3,
      bottom: -2.8,
    },
    pendant: {
      color: palette.lights.pendant,
      intensity: 1.15,
      distance: 7.5,
    },
  },
  evening: {
    name: 'evening',
    backgroundTop: palette.evening.bgTop,
    backgroundBottom: palette.evening.bgBottom,
    toneMappingExposure: 1.1,
    environmentIntensity: 0.28,
    ambient: { color: palette.evening.ambient, intensity: 0.24 },
    hemisphere: {
      sky: palette.evening.hemiSky,
      ground: palette.evening.hemiGround,
      intensity: 0.25,
    },
    warmFill: {
      sky: palette.evening.warmSky,
      ground: palette.evening.warmGround,
      intensity: 0.14,
    },
    sun: {
      enabled: false, // Curtains closed: block window sun directional light
      color: palette.evening.sunGolden,
      intensity: 2.2,
      position: [-11.5, 4.6, 2.1],
      near: 7,
      far: 17,
      left: -4.1,
      right: 4.1,
      top: 5.0,
      bottom: -2.0,
    },
    pendant: {
      color: palette.evening.warm2700K,
      intensity: 0.8,
      distance: 6.8,
    },
  },
};

export const ACTIVE_LIGHT_PRESET: LightPresetName = 'evening';

const SHADOW_MAP_SIZE =
  typeof window !== 'undefined' && window.innerWidth < 768 ? 2048 : 4096;

export function Lights() {
  const preset = LIGHT_PRESETS[ACTIVE_LIGHT_PRESET];

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemi1Ref = useRef<THREE.HemisphereLight>(null);
  const hemi2Ref = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const led1Ref = useRef<THREE.PointLight>(null);
  const led2Ref = useRef<THREE.PointLight>(null);
  const led3Ref = useRef<THREE.PointLight>(null);
  const led4Ref = useRef<THREE.PointLight>(null);

  useIntroLightMultiplier(ambientRef, preset.ambient.intensity, 'ambient');
  useIntroLightMultiplier(hemi1Ref, preset.hemisphere.intensity, 'ambient');
  useIntroLightMultiplier(hemi2Ref, preset.warmFill.intensity, 'ambient');
  useIntroLightMultiplier(sunRef, preset.sun.intensity, 'ambient');
  useIntroLightMultiplier(led1Ref, 0.55, 'leds');
  useIntroLightMultiplier(led2Ref, 0.5, 'leds');
  useIntroLightMultiplier(led3Ref, 0.45, 'leds');
  useIntroLightMultiplier(led4Ref, 0.4, 'leds');

  return (
    <>
      <ambientLight ref={ambientRef} color={preset.ambient.color} intensity={preset.ambient.intensity} />

      <hemisphereLight
        ref={hemi1Ref}
        args={[preset.hemisphere.sky, preset.hemisphere.ground, preset.hemisphere.intensity]}
      />

      <hemisphereLight
        ref={hemi2Ref}
        args={[preset.warmFill.sky, preset.warmFill.ground, preset.warmFill.intensity]}
      />

      {/* Directional sun light (disabled when curtains close in evening preset) */}
      {preset.sun.enabled && (
        <directionalLight
          ref={sunRef}
          color={preset.sun.color}
          intensity={preset.sun.intensity}
          position={preset.sun.position}
          castShadow
          shadow-mapSize-width={SHADOW_MAP_SIZE}
          shadow-mapSize-height={SHADOW_MAP_SIZE}
          shadow-camera-near={preset.sun.near}
          shadow-camera-far={preset.sun.far}
          shadow-camera-left={preset.sun.left}
          shadow-camera-right={preset.sun.right}
          shadow-camera-top={preset.sun.top}
          shadow-camera-bottom={preset.sun.bottom}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
          shadow-radius={2.5}
        />
      )}

      {/* Low-intensity warm LED strip practical lights (no shadow casting) */}
      <pointLight
        ref={led1Ref}
        color={palette.ledWarm.strip}
        intensity={0.55}
        distance={6.0}
        decay={2}
        position={[0.2, 3.35, -2.55]}
      />
      <pointLight
        ref={led2Ref}
        color={palette.ledWarm.strip}
        intensity={0.5}
        distance={6.5}
        decay={2}
        position={[-2.55, 3.2, 0.8]}
      />
      <pointLight
        ref={led3Ref}
        color={palette.ledWarm.strip}
        intensity={0.45}
        distance={5.5}
        decay={2}
        position={[-2.2, 0.65, 2.8]}
      />
      <pointLight
        ref={led4Ref}
        color={palette.ledWarm.strip}
        intensity={0.4}
        distance={5.5}
        decay={2}
        position={[1.2, 1.85, 1.6]}
      />
    </>
  );
}
