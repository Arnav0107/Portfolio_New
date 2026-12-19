import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { Html, RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../../components/Interactive';
import { FEATURES } from '../../config/features';
import { GITHUB_USERNAME } from '../../data/github';
import fallbackData from '../../data/githubFallback.json';
import { PROFILE } from '../../data/profile';
import { palette } from '../../theme/palette';
import { useIntroLightMultiplier, useIntroMaterialMultiplier } from '../../intro/useIntroMultiplier';
import {
  getScreenWorldPoseFromMesh,
  useIsCompactViewport,
  type ScreenWorldPose,
} from '../../view/screenFocus';
import { viewStore, useViewStore } from '../../view/viewStore';
import { materials } from '../materials';

const LazyGitHubView = lazy(() =>
  import('../../github/GitHubView').then((m) => ({ default: m.GitHubView }))
);

let activeMonitorScreenMesh: THREE.Mesh | null = null;

export function getMonitorScreenFocusPose(): ScreenWorldPose | null {
  if (!activeMonitorScreenMesh) return null;
  return getScreenWorldPoseFromMesh(activeMonitorScreenMesh);
}

const HEAT_COLORS = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];

function createGitHubTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(3, 3);

    // GitHub dark background
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, 640, 360);

    // Header bar
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, 640, 36);
    ctx.fillStyle = '#30363d';
    ctx.fillRect(0, 35, 640, 1);

    ctx.fillStyle = '#f0f6fc';
    ctx.beginPath();
    ctx.arc(24, 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6edf3';
    ctx.font = '600 12px sans-serif';
    ctx.fillText(`github.com / ${GITHUB_USERNAME}`, 42, 22);

    ctx.fillStyle = '#238636';
    ctx.fillRect(536, 9, 86, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('Open Profile', 551, 21);

    // Left profile sidebar
    ctx.fillStyle = '#161b22';
    ctx.fillRect(16, 48, 152, 296);
    ctx.strokeStyle = '#30363d';
    ctx.strokeRect(16, 48, 152, 296);

    ctx.fillStyle = '#238636';
    ctx.beginPath();
    ctx.arc(62, 92, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(PROFILE.name, 28, 138);
    ctx.fillStyle = '#8b949e';
    ctx.font = '11px sans-serif';
    ctx.fillText(`@${GITHUB_USERNAME}`, 28, 154);

    ctx.fillStyle = '#30363d';
    ctx.fillRect(28, 172, 128, 1);
    ctx.fillStyle = '#c9d1d9';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`${fallbackData.user.followers} followers`, 28, 194);
    ctx.fillText(`${fallbackData.user.public_repos} public repos`, 28, 212);

    // Repo cards (2x2)
    fallbackData.repos.slice(0, 4).forEach((repo, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 184 + col * 224;
      const y = 48 + row * 84;
      ctx.fillStyle = '#161b22';
      ctx.fillRect(x, y, 214, 74);
      ctx.strokeStyle = '#30363d';
      ctx.strokeRect(x, y, 214, 74);

      ctx.fillStyle = '#58a6ff';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(repo.name, x + 12, y + 22);

      ctx.fillStyle = '#8b949e';
      ctx.font = '10px sans-serif';
      ctx.fillText(repo.language ?? 'Code', x + 12, y + 40);
      ctx.fillText(`★ ${repo.stargazers_count}   ⑂ ${repo.forks_count}`, x + 12, y + 58);
    });

    // Bottom contribution grid
    ctx.fillStyle = '#161b22';
    ctx.fillRect(184, 222, 438, 122);
    ctx.strokeStyle = '#30363d';
    ctx.strokeRect(184, 222, 438, 122);
    ctx.fillStyle = '#e6edf3';
    ctx.font = '600 10.5px sans-serif';
    ctx.fillText('Contributions', 196, 240);

    fallbackData.contributions.forEach((lvl, idx) => {
      const week = Math.floor(idx / 7);
      const day = idx % 7;
      ctx.fillStyle = HEAT_COLORS[Math.min(4, Math.max(0, lvl))];
      ctx.fillRect(198 + week * 14, 250 + day * 12, 10, 9);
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

interface MonitorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
}

export function Monitor({ position, rotation = [0, 0, 0] }: MonitorProps) {
  const { mode } = useViewStore();
  const isCompact = useIsCompactViewport();
  const screenMeshRef = useRef<THREE.Mesh>(null);
  const screenGlowLightRef = useRef<THREE.PointLight>(null);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  useEffect(() => {
    activeMonitorScreenMesh = screenMeshRef.current;
    return () => {
      activeMonitorScreenMesh = null;
    };
  }, []);
  const screenTexture = useMemo(() => createGitHubTexture(maxAnisotropy), [maxAnisotropy]);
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

  useIntroMaterialMultiplier(screenMaterial, 0.85, 'screens');
  useIntroLightMultiplier(screenGlowLightRef, 0.38, 'screens');

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
      screenTexture.dispose();
    };
  }, [screenMaterial, screenTexture]);

  return (
    <group position={position} rotation={rotation}>
      <Interactive
        disabled={mode !== 'idle' && mode !== 'seated'}
        hoverLabel={
          FEATURES.seat
            ? FEATURES.monitorFocus
              ? 'Focus GitHub monitor'
              : 'View GitHub monitor'
            : undefined
        }
        onClick={() => {
          if (FEATURES.seat) {
            if (FEATURES.monitorFocus) {
              viewStore.enterMonitorFocus();
            } else {
              viewStore.enterSeated(false);
            }
          } else {
            console.log('about');
          }
        }}
      >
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

          {/* Emissive GitHub screen (static CanvasTexture outside seat/focus; live scrollable HTML when seated/focused) */}
          <mesh ref={screenMeshRef} position={[0, 0.41, 0.002]} material={screenMaterial}>
            <planeGeometry args={[0.85, 0.47]} />
          </mesh>

          {FEATURES.github &&
            (mode === 'seated' || (mode === 'focus:monitor' && !isCompact)) && (
              <Html
                transform
                position={[0, 0.41, 0.004]}
                scale={0.85 / 28}
                occlude={false}
                zIndexRange={[10, 0]}
              >
                <Suspense fallback={null}>
                  <LazyGitHubView />
                </Suspense>
              </Html>
            )}
        </group>
      </Interactive>

      {/* Subtle screen glow onto desk */}
      <pointLight
        ref={screenGlowLightRef}
        position={[0, 0.34, 0.16]}
        intensity={0.38}
        distance={1.6}
        decay={2}
        color={palette.monitor.screenGlow}
      />
    </group>
  );
}
