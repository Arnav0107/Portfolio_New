import { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioManager } from '../../audio/audioManager';
import { FEATURES } from '../../config/features';
import { materials } from '../materials';

const wooferConeMat = materials.speakerCone.clone();
wooferConeMat.emissive = new THREE.Color('#ff9b52');
wooferConeMat.emissiveIntensity = 0;

interface SpeakerProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Speaker({ position, rotation = [0, 0, 0] }: SpeakerProps) {
  const wooferRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const woofer = wooferRef.current;
    if (!woofer) return;
    if (!FEATURES.music) {
      woofer.scale.set(1, 1, 1);
      wooferConeMat.emissiveIntensity = 0;
      return;
    }
    const amp = audioManager.getAmplitude();
    const s = 1 + amp * 0.065;
    woofer.scale.set(s, 1 + amp * 0.25, s);
    wooferConeMat.emissiveIntensity = amp * 0.4;
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Rounded speaker cabinet */}
      <RoundedBox
        args={[0.17, 0.27, 0.17]}
        radius={0.015}
        smoothness={4}
        position={[0, 0.135, 0]}
        material={materials.speakerCabinet}
        castShadow
        receiveShadow
      />

      {/* Upper tweeter surround + cone */}
      <mesh
        position={[0, 0.205, 0.086]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.speakerSurround}
      >
        <cylinderGeometry args={[0.028, 0.028, 0.006, 32]} />
      </mesh>
      <mesh
        position={[0, 0.205, 0.089]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.speakerCone}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.005, 32]} />
      </mesh>

      {/* Lower woofer surround + cone */}
      <mesh
        position={[0, 0.095, 0.086]}
        rotation={[Math.PI / 2, 0, 0]}
        material={materials.speakerSurround}
      >
        <cylinderGeometry args={[0.056, 0.056, 0.008, 32]} />
      </mesh>
      <mesh
        ref={wooferRef}
        position={[0, 0.095, 0.09]}
        rotation={[Math.PI / 2, 0, 0]}
        material={wooferConeMat}
      >
        <cylinderGeometry args={[0.044, 0.044, 0.006, 32]} />
      </mesh>

      {/* Status LED */}
      <mesh position={[0.056, 0.238, 0.087]} material={materials.speakerLed}>
        <sphereGeometry args={[0.005, 32, 24]} />
      </mesh>
    </group>
  );
}
