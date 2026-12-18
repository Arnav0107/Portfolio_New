import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../../components/Interactive';
import { palette } from '../../theme/palette';
import { materials } from '../materials';

function createDashboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(3, 3);

    // Dark dashboard background
    ctx.fillStyle = '#141821';
    ctx.fillRect(0, 0, 640, 360);

    // Top bar
    ctx.fillStyle = '#1C2230';
    ctx.fillRect(0, 0, 640, 30);
    ['#F2777A', '#F9CC6C', '#89CA78'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(18 + i * 15, 15, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#9BA6BC';
    ctx.font = '600 11px monospace';
    ctx.fillText('portfolio / about-workspace.ts', 74, 19);

    // Left code panel
    ctx.fillStyle = '#181D28';
    ctx.fillRect(14, 42, 340, 302);
    ctx.fillStyle = '#242C3D';
    ctx.fillRect(14, 42, 340, 24);
    ctx.fillStyle = '#7DC4E4';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('SCENE_CONFIG.TS', 26, 58);

    const lines: Array<{ indent: number; segs: Array<[number, string]> }> = [
      { indent: 0, segs: [[42, '#C695C6'], [68, '#89CA78'], [46, '#7DC4E4']] },
      { indent: 14, segs: [[36, '#F99157'], [84, '#D8DEE9']] },
      { indent: 14, segs: [[54, '#7DC4E4'], [62, '#F9CC6C'], [44, '#89CA78']] },
      { indent: 28, segs: [[78, '#89CA78'], [52, '#C695C6']] },
      { indent: 28, segs: [[92, '#D8DEE9'], [40, '#7DC4E4']] },
      { indent: 14, segs: [[48, '#F2777A'], [74, '#F9CC6C']] },
      { indent: 0, segs: [[34, '#C695C6'], [62, '#7DC4E4']] },
      { indent: 14, segs: [[88, '#89CA78'], [50, '#F99157']] },
      { indent: 28, segs: [[66, '#7DC4E4'], [78, '#D8DEE9']] },
      { indent: 14, segs: [[52, '#C695C6'], [48, '#89CA78']] },
      { indent: 0, segs: [[28, '#F9CC6C']] },
    ];
    lines.forEach((line, row) => {
      let x = 28 + line.indent;
      const y = 82 + row * 22;
      line.segs.forEach(([w, color]) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, 6.5);
        x += w + 8;
      });
    });

    // Right column: Clock card
    ctx.fillStyle = '#1B212E';
    ctx.fillRect(368, 42, 256, 108);
    ctx.fillStyle = '#E6EDF7';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('17:35', 392, 100);
    ctx.fillStyle = '#7DC4E4';
    ctx.font = '600 13px sans-serif';
    ctx.fillText('BUILD PASSING  •  0 ERRORS', 392, 128);

    // Right column: Chart card
    ctx.fillStyle = '#1B212E';
    ctx.fillRect(368, 164, 256, 180);
    ctx.fillStyle = '#9BA6BC';
    ctx.font = '600 11px monospace';
    ctx.fillText('RENDER TELEMETRY', 386, 188);

    const bars = [48, 72, 58, 96, 84, 114, 92];
    bars.forEach((h, i) => {
      ctx.fillStyle = i === 5 ? '#89CA78' : '#588BB8';
      ctx.fillRect(388 + i * 31, 324 - h, 19, h);
    });

    ctx.strokeStyle = '#F9CC6C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    bars.forEach((h, i) => {
      const px = 397 + i * 31;
      const py = 314 - h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

interface MonitorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Monitor({ position, rotation = [0, 0, 0] }: MonitorProps) {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const screenTexture = useMemo(() => createDashboardTexture(maxAnisotropy), [maxAnisotropy]);
  const screenMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: screenTexture,
        emissiveMap: screenTexture,
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
        roughness: 0.24,
        metalness: 0.05,
      }),
    [screenTexture]
  );

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
      screenTexture.dispose();
    };
  }, [screenMaterial, screenTexture]);

  return (
    <group position={position} rotation={rotation}>
      <Interactive onClick={() => console.log('about')}>
        <group>
          {/* Stand base plate */}
          <RoundedBox
            args={[0.28, 0.016, 0.2]}
            radius={0.006}
            smoothness={3}
            position={[0, 0.008, 0]}
            material={materials.monitorStand}
            castShadow
            receiveShadow
          />

          {/* Rounded cylindrical stand neck + VESA collar */}
          <mesh
            position={[0, 0.145, -0.045]}
            rotation={[-0.1, 0, 0]}
            material={materials.monitorStand}
            castShadow
          >
            <cylinderGeometry args={[0.026, 0.032, 0.27, 32]} />
          </mesh>
          <mesh
            position={[0, 0.3, -0.048]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.monitorStand}
            castShadow
          >
            <cylinderGeometry args={[0.055, 0.055, 0.024, 32]} />
          </mesh>

          {/* Light grey rear shell */}
          <RoundedBox
            args={[0.91, 0.53, 0.022]}
            radius={0.01}
            smoothness={4}
            position={[0, 0.41, -0.024]}
            material={materials.monitorBackShell}
            castShadow
            receiveShadow
          />

          {/* Rear vent grille slots */}
          {[0.56, 0.535, 0.51, 0.485].map((y, idx) => (
            <mesh key={`vent-${idx}`} position={[0, y, -0.036]} material={materials.monitorVentDark}>
              <boxGeometry args={[0.38, 0.008, 0.004]} />
            </mesh>
          ))}

          {/* Rear logo disc */}
          <mesh
            position={[0, 0.42, -0.036]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.monitorLogoSilver}
          >
            <cylinderGeometry args={[0.026, 0.026, 0.004, 32]} />
          </mesh>

          {/* Thin dark front bezel */}
          <RoundedBox
            args={[0.9, 0.52, 0.012]}
            radius={0.004}
            smoothness={3}
            position={[0, 0.41, -0.005]}
            material={materials.monitorBezel}
            castShadow
          />

          {/* Emissive dashboard screen */}
          <mesh position={[0, 0.41, 0.002]} material={screenMaterial}>
            <planeGeometry args={[0.85, 0.47]} />
          </mesh>
        </group>
      </Interactive>

      {/* Subtle screen glow onto desk */}
      <pointLight
        position={[0, 0.34, 0.16]}
        intensity={0.38}
        distance={1.6}
        decay={2}
        color={palette.monitor.screenGlow}
      />
    </group>
  );
}
