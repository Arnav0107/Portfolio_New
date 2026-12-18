import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { materials } from '../materials';

interface ConsoleProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Console({ position, rotation = [0, 0, 0] }: ConsoleProps) {
  const lightRef = useRef<THREE.PointLight>(null);

  const rgbMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#66d9ff',
        emissive: '#66d9ff',
        emissiveIntensity: 1.5,
        roughness: 0.25,
      }),
    []
  );

  useEffect(() => {
    return () => {
      rgbMaterial.dispose();
    };
  }, [rgbMaterial]);

  useFrame((state) => {
    const hue = (state.clock.elapsedTime * 0.1) % 1;
    rgbMaterial.color.setHSL(hue, 0.85, 0.62);
    rgbMaterial.emissive.setHSL(hue, 0.85, 0.58);
    if (lightRef.current) {
      lightRef.current.color.setHSL(hue, 0.85, 0.65);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Console base plate */}
      <RoundedBox
        args={[0.11, 0.014, 0.25]}
        radius={0.005}
        smoothness={2}
        position={[0, 0.007, 0]}
        material={materials.consoleBlack}
        castShadow
      />

      {/* Slim vertical two-tone tower */}
      <RoundedBox
        args={[0.052, 0.34, 0.22]}
        radius={0.01}
        smoothness={3}
        position={[0, 0.184, 0]}
        material={materials.consoleBlack}
        castShadow
        receiveShadow
      />

      {/* Left & right white outer fins */}
      <RoundedBox
        args={[0.016, 0.355, 0.236]}
        radius={0.006}
        smoothness={3}
        position={[-0.033, 0.19, 0]}
        material={materials.consoleWhite}
        castShadow
        receiveShadow
      />
      <RoundedBox
        args={[0.016, 0.355, 0.236]}
        radius={0.006}
        smoothness={3}
        position={[0.033, 0.19, 0]}
        material={materials.consoleWhite}
        castShadow
        receiveShadow
      />

      {/* Disc-slot line */}
      <mesh position={[0.025, 0.19, 0.111]} material={materials.consoleBlack}>
        <boxGeometry args={[0.006, 0.14, 0.004]} />
      </mesh>

      {/* Cycling RGB edge light strip */}
      <mesh position={[0, 0.2, 0.112]} material={rgbMaterial}>
        <boxGeometry args={[0.01, 0.29, 0.004]} />
      </mesh>

      {/* Soft RGB shelf tint PointLight */}
      <pointLight
        ref={lightRef}
        position={[0.04, 0.2, 0.2]}
        intensity={0.45}
        distance={1.4}
        decay={2}
      />

      {/* Controller lying in front/beside the tower */}
      <group position={[0.14, 0.016, 0.07]} rotation={[0, -0.32, 0]}>
        <RoundedBox
          args={[0.11, 0.022, 0.068]}
          radius={0.009}
          smoothness={3}
          material={materials.consoleWhite}
          castShadow
          receiveShadow
        />
        {/* Grips */}
        <mesh
          position={[-0.048, -0.004, 0.024]}
          rotation={[0.4, 0, 0.25]}
          material={materials.consoleWhite}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.011, 0.056, 32]} />
        </mesh>
        <mesh
          position={[0.048, -0.004, 0.024]}
          rotation={[0.4, 0, -0.25]}
          material={materials.consoleWhite}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.011, 0.056, 32]} />
        </mesh>
        {/* Two thumbsticks */}
        <mesh position={[-0.02, 0.014, 0.01]} material={materials.controllerPad}>
          <cylinderGeometry args={[0.009, 0.009, 0.008, 32]} />
        </mesh>
        <mesh position={[0.02, 0.014, 0.01]} material={materials.controllerPad}>
          <cylinderGeometry args={[0.009, 0.009, 0.008, 32]} />
        </mesh>
        {/* 4 colored buttons */}
        <mesh position={[0.036, 0.013, -0.002]} material={materials.controllerBtnA}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.044, 0.013, -0.01]} material={materials.controllerBtnB}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.028, 0.013, -0.01]} material={materials.controllerBtnX}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
        <mesh position={[0.036, 0.013, -0.018]} material={materials.controllerBtnY}>
          <cylinderGeometry args={[0.004, 0.004, 0.005, 32]} />
        </mesh>
      </group>
    </group>
  );
}
