import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../components/Interactive';
import { palette } from '../theme/palette';
import { materials } from './materials';

const KEY_ROWS = 4;
const KEY_COLS = 12;
const KEY_COUNT = KEY_ROWS * KEY_COLS;
const HINGE_TILT_RAD = -THREE.MathUtils.degToRad(20); // 110 deg open from closed

function createEditorScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(3, 3);

    // Editor dark background
    ctx.fillStyle = '#171B24';
    ctx.fillRect(0, 0, 512, 300);

    // Top title/tab bar
    ctx.fillStyle = '#1F2532';
    ctx.fillRect(0, 0, 512, 26);

    const windowDots = ['#F2777A', '#F9CC6C', '#89CA78'];
    windowDots.forEach((dotColor, i) => {
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(16 + i * 14, 13, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active tab highlight
    ctx.fillStyle = '#293142';
    ctx.fillRect(70, 5, 96, 21);
    ctx.fillStyle = '#7DC4E4';
    ctx.fillRect(70, 5, 96, 2);
    ctx.fillStyle = '#DCE4F0';
    ctx.font = '600 9px monospace';
    ctx.fillText('projects.tsx', 80, 18);

    // Left file sidebar
    ctx.fillStyle = '#131720';
    ctx.fillRect(0, 26, 92, 274);
    const treeWidths = [56, 44, 62, 48, 54, 40, 58, 46];
    treeWidths.forEach((w, i) => {
      ctx.fillStyle = i === 2 ? '#7DC4E4' : '#3E485C';
      ctx.fillRect(14, 44 + i * 22, w, 6);
    });

    // Code editor lines
    const codeLines: Array<{ x: number; segments: Array<[number, string]> }> = [
      { x: 112, segments: [[36, '#C695C6'], [58, '#89CA78'], [42, '#7DC4E4']] },
      { x: 124, segments: [[28, '#F99157'], [74, '#D8DEE9']] },
      { x: 124, segments: [[48, '#7DC4E4'], [54, '#F9CC6C'], [32, '#89CA78']] },
      { x: 136, segments: [[64, '#89CA78'], [46, '#C695C6']] },
      { x: 136, segments: [[84, '#D8DEE9'], [36, '#7DC4E4']] },
      { x: 124, segments: [[42, '#F2777A'], [62, '#F9CC6C']] },
      { x: 112, segments: [[32, '#C695C6'], [50, '#7DC4E4']] },
      { x: 124, segments: [[72, '#89CA78'], [44, '#F99157']] },
      { x: 136, segments: [[58, '#7DC4E4'], [68, '#D8DEE9']] },
      { x: 124, segments: [[44, '#C695C6'], [40, '#89CA78']] },
      { x: 112, segments: [[26, '#F9CC6C']] },
    ];

    codeLines.forEach((line, row) => {
      let cursorX = line.x;
      const y = 48 + row * 21;
      line.segments.forEach(([len, color]) => {
        ctx.fillStyle = color;
        ctx.fillRect(cursorX, y, len, 6);
        cursorX += len + 8;
      });
    });

    // Right mini dashboard panel
    ctx.fillStyle = '#1D222E';
    ctx.fillRect(354, 38, 144, 246);

    // Status cards
    ctx.fillStyle = '#262D3D';
    ctx.fillRect(366, 50, 120, 48);
    ctx.fillStyle = '#89CA78';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('PROJECTS', 376, 68);
    ctx.fillStyle = '#8B96AB';
    ctx.font = '9px sans-serif';
    ctx.fillText('12 deployed builds', 376, 84);

    ctx.fillStyle = '#262D3D';
    ctx.fillRect(366, 108, 120, 48);
    ctx.fillStyle = '#7DC4E4';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('STATUS: LIVE', 376, 126);
    ctx.fillStyle = '#8B96AB';
    ctx.font = '9px sans-serif';
    ctx.fillText('60 FPS WebGL', 376, 142);

    // Mini bar chart
    const bars = [
      { h: 42, c: '#7DC4E4' },
      { h: 68, c: '#89CA78' },
      { h: 52, c: '#F9CC6C' },
      { h: 82, c: '#7DC4E4' },
      { h: 60, c: '#C695C6' },
    ];
    bars.forEach((bar, i) => {
      ctx.fillStyle = bar.c;
      ctx.fillRect(372 + i * 22, 266 - bar.h, 14, bar.h);
    });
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

export function Laptop() {
  const keysRef = useRef<THREE.InstancedMesh>(null);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const screenTexture = useMemo(() => createEditorScreenTexture(maxAnisotropy), [maxAnisotropy]);
  const screenMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: screenTexture,
        emissiveMap: screenTexture,
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
        roughness: 0.25,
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

  useLayoutEffect(() => {
    const inst = keysRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let r = 0; r < KEY_ROWS; r++) {
      for (let c = 0; c < KEY_COLS; c++) {
        const x = (c - (KEY_COLS - 1) / 2) * 0.041;
        const z = -0.045 + (r - (KEY_ROWS - 1) / 2) * 0.042;
        dummy.position.set(x, 0.0255, z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[0.55, 0.932, -2.36]} rotation={[0, 0.08, 0]}>
      <Interactive onClick={() => console.log('projects')}>
        <group>
          {/* Rounded aluminum base */}
          <RoundedBox
            args={[0.64, 0.024, 0.45]}
            radius={0.01}
            smoothness={4}
            position={[0, 0.012, 0]}
            material={materials.laptopBody}
            castShadow
            receiveShadow
          />

          {/* Recessed keyboard well */}
          <mesh position={[0, 0.0225, -0.045]} material={materials.laptopKeyboardWell}>
            <boxGeometry args={[0.52, 0.004, 0.19]} />
          </mesh>

          {/* Grid of small keycap boxes */}
          <instancedMesh
            ref={keysRef}
            args={[undefined, undefined, KEY_COUNT]}
            material={materials.laptopKeycap}
            castShadow
          >
            <boxGeometry args={[0.034, 0.006, 0.034]} />
          </instancedMesh>

          {/* Rounded trackpad */}
          <RoundedBox
            args={[0.18, 0.008, 0.11]}
            radius={0.003}
            smoothness={3}
            position={[0, 0.022, 0.135]}
            material={materials.laptopKeyboard}
          />

          {/* Screen lid hinged at ~110 degrees */}
          <group position={[0, 0.024, -0.212]} rotation={[HINGE_TILT_RAD, 0, 0]}>
            {/* Aluminum lid */}
            <RoundedBox
              args={[0.64, 0.41, 0.016]}
              radius={0.006}
              smoothness={4}
              position={[0, 0.205, -0.008]}
              material={materials.laptopBody}
              castShadow
              receiveShadow
            />

            {/* Black bezel */}
            <RoundedBox
              args={[0.61, 0.38, 0.008]}
              radius={0.003}
              smoothness={3}
              position={[0, 0.205, 0.0]}
              material={materials.laptopBezel}
            />

            {/* Emissive UI screen plane */}
            <mesh position={[0, 0.205, 0.005]} material={screenMaterial}>
              <planeGeometry args={[0.56, 0.33]} />
            </mesh>
          </group>
        </group>
      </Interactive>

      {/* Subtle screen glow cast onto keyboard & desk */}
      <pointLight
        position={[0, 0.2, 0.06]}
        intensity={0.35}
        distance={1.35}
        decay={2}
        color={palette.laptop.screenGlow}
      />
    </group>
  );
}
