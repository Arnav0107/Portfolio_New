import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../../components/Interactive';
import { FEATURES } from '../../config/features';
import { FEATURED_QUOTE, GRID_QUOTES, type QuotePosterItem } from '../../data/quotes';
import { palette } from '../../theme/palette';
import { getScreenWorldPoseFromMesh, type ScreenWorldPose } from '../../view/screenFocus';
import { viewStore, useViewStore } from '../../view/viewStore';
import { StackedBooks } from '../Books';
import { Plant } from '../Plant';
import { materials } from '../materials';

const posterMeshByIndex = new Map<number, THREE.Mesh>();

export function getQuotePoseByIndex(index: number): ScreenWorldPose | null {
  const mesh = posterMeshByIndex.get(index);
  if (!mesh) return null;
  return getScreenWorldPoseFromMesh(mesh);
}

function applyCrispTexture(texture: THREE.CanvasTexture, maxAnisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTypographicPoster(
  ctx: CanvasRenderingContext2D,
  quote: QuotePosterItem,
  w: number,
  h: number
) {
  ctx.fillStyle = '#F7F1E6';
  ctx.fillRect(0, 0, w, h);

  const accentColor = quote.accent === 'sage' ? '#7B9982' : '#C7775B';
  const secondaryAccent = quote.accent === 'sage' ? '#D4DFD5' : '#E4D2BE';

  ctx.fillStyle = secondaryAccent;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.24, Math.min(w, h) * 0.085, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = accentColor;
  const barW = w * 0.16;
  ctx.fillRect((w - barW) / 2, h * 0.35, barW, Math.max(8, h * 0.006));

  const headlineSize = Math.round(w * 0.095);
  ctx.fillStyle = '#2E2B27';
  ctx.font = `700 ${headlineSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapTextLines(ctx, quote.headline, w * 0.78);
  const lineH = headlineSize * 1.25;
  const startY = h * 0.56 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * lineH));

  ctx.fillStyle = accentColor;
  ctx.font = `700 ${Math.round(w * 0.032)}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(quote.caption, w / 2, h * 0.85);
}

/**
 * Creates a crisp 2048px CanvasTexture for a quote poster (draws uploaded image
 * onto a 2048px canvas once loaded, or renders crisp typography from quotes.ts).
 */
function createPoster2048Texture(
  quote: QuotePosterItem,
  width: number,
  height: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawTypographicPoster(ctx, quote, width, height);
  }

  const texture = applyCrispTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);

  if (quote.imageSrc && typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c2d = canvas.getContext('2d');
      if (!c2d) return;
      // Cover-fit image cleanly onto the 2048px canvas
      const imgAspect = img.width / Math.max(1, img.height);
      const boxAspect = width / height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }
      c2d.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
      texture.needsUpdate = true;
    };
    img.src = quote.imageSrc;
  }

  return texture;
}

function createBotanicalLineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1344;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(3.2, 3.2);
    ctx.fillStyle = '#F6F2E9';
    ctx.fillRect(0, 0, 320, 420);

    ctx.strokeStyle = '#334039';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(155, 375);
    ctx.bezierCurveTo(148, 270, 178, 175, 162, 65);
    ctx.stroke();

    const pairs: Array<{ y: number; side: number; len: number; dy: number }> = [
      { y: 315, side: -1, len: 74, dy: -36 },
      { y: 278, side: 1, len: 78, dy: -40 },
      { y: 235, side: -1, len: 68, dy: -34 },
      { y: 196, side: 1, len: 66, dy: -34 },
      { y: 152, side: -1, len: 56, dy: -28 },
      { y: 118, side: 1, len: 50, dy: -26 },
    ];

    pairs.forEach(({ y, side, len, dy }) => {
      const startX = 160;
      const endX = startX + side * len;
      const endY = y + dy;
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.quadraticCurveTo(startX + side * (len * 0.55), y - 34, endX, endY);
      ctx.quadraticCurveTo(startX + side * (len * 0.45), y + 8, startX, y);
      ctx.stroke();
    });
  }

  return applyCrispTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
}

// 2x3 grid in reading order: top row left->right (1..3), bottom row left->right (4..6)
const POSTER_POSITIONS: Array<[number, number]> = [
  [-0.35, 0.22],
  [0, 0.22],
  [0.35, 0.22],
  [-0.35, -0.22],
  [0, -0.22],
  [0.35, -0.22],
];

const FEATURED_WORLD_POS: [number, number, number] = [-0.14, 1.96, -2.985];
const GRID_GROUP_POS: [number, number, number] = [1.36, 2.3, -2.985];

export function Paintings() {
  const { mode, activeQuoteIndex } = useViewStore();
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const featuredMeshRef = useRef<THREE.Mesh>(null);
  const gridMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const visibleGridQuotes = useMemo(() => GRID_QUOTES.slice(0, 6), []);

  // All posters rendered at 2048px with max anisotropy
  const featuredTex = useMemo(
    () => createPoster2048Texture(FEATURED_QUOTE, 2048, 1158, maxAnisotropy),
    [maxAnisotropy]
  );
  const gridTextures = useMemo(
    () =>
      visibleGridQuotes.map((q) => createPoster2048Texture(q, 1580, 2048, maxAnisotropy)),
    [visibleGridQuotes, maxAnisotropy]
  );
  const botanicalTex = useMemo(() => createBotanicalLineTexture(maxAnisotropy), [maxAnisotropy]);

  const featuredMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: featuredTex, roughness: 0.78 }),
    [featuredTex]
  );
  const botanicalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: botanicalTex, roughness: 0.85 }),
    [botanicalTex]
  );
  const gridMats = useMemo(
    () => gridTextures.map((tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })),
    [gridTextures]
  );

  useEffect(() => {
    posterMeshByIndex.clear();
    if (featuredMeshRef.current) {
      posterMeshByIndex.set(0, featuredMeshRef.current);
    }
    visibleGridQuotes.forEach((_, idx) => {
      const m = gridMeshRefs.current[idx];
      if (m) posterMeshByIndex.set(idx + 1, m);
    });
    return () => {
      posterMeshByIndex.clear();
      featuredMat.dispose();
      botanicalMat.dispose();
      gridMats.forEach((m) => m.dispose());
      featuredTex.dispose();
      botanicalTex.dispose();
      gridTextures.forEach((t) => t.dispose());
    };
  }, [featuredMat, botanicalMat, gridMats, featuredTex, botanicalTex, gridTextures, visibleGridQuotes]);

  // Compute local soft highlight position right in front of the focused quote poster
  const focusedLightPos = useMemo<[number, number, number] | null>(() => {
    if (mode !== 'focus:quotes') return null;
    if (activeQuoteIndex === 0) {
      return [FEATURED_WORLD_POS[0], FEATURED_WORLD_POS[1] + 0.08, FEATURED_WORLD_POS[2] + 0.44];
    }
    const slot = POSTER_POSITIONS[activeQuoteIndex - 1];
    if (!slot) return null;
    return [
      GRID_GROUP_POS[0] + slot[0],
      GRID_GROUP_POS[1] + slot[1] + 0.05,
      GRID_GROUP_POS[2] + 0.42,
    ];
  }, [activeQuoteIndex, mode]);

  return (
    <group>
      {/* Soft local highlight when reading a quote in focus:quotes */}
      {focusedLightPos && (
        <pointLight
          position={focusedLightPos}
          intensity={0.55}
          distance={1.6}
          decay={2}
          color="#ffe2ba"
        />
      )}

      {/* 1. Large landscape quote poster below overhead hutch (carousel index 0) */}
      <group position={FEATURED_WORLD_POS}>
        <Interactive
          disabled={!FEATURES.posters || mode === 'focus:quotes'}
          hoverLabel={FEATURES.posters ? 'Read quotes' : undefined}
          hoverScale={1.015}
          onClick={() => {
            if (FEATURES.posters) {
              viewStore.enterQuoteFocus(0);
            }
          }}
        >
          <group>
            <RoundedBox
              args={[1.12, 0.7, 0.028]}
              radius={0.008}
              smoothness={4}
              material={materials.paintingWoodFrame}
              castShadow
              receiveShadow
            />
            <mesh position={[0, 0, 0.015]} material={materials.paintingMatWhite}>
              <planeGeometry args={[1.02, 0.6]} />
            </mesh>
            <mesh ref={featuredMeshRef} position={[0, 0, 0.017]} material={featuredMat}>
              <planeGeometry args={[0.92, 0.52]} />
            </mesh>
          </group>
        </Interactive>

        {/* Picture light above featured quote poster */}
        <group position={[0, 0.42, 0.05]}>
          <RoundedBox
            args={[0.14, 0.032, 0.028]}
            radius={0.007}
            smoothness={3}
            position={[0, 0, -0.04]}
            material={materials.pictureLightMetal}
          />
          <mesh
            position={[0, 0, 0.04]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.pictureLightMetal}
          >
            <cylinderGeometry args={[0.009, 0.009, 0.12, 32]} />
          </mesh>
          <mesh
            position={[0, -0.01, 0.1]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.pictureLightMetal}
            castShadow
          >
            <cylinderGeometry args={[0.016, 0.016, 0.46, 32]} />
          </mesh>
          <pointLight
            position={[0, -0.14, 0.14]}
            intensity={0.42}
            distance={1.6}
            decay={2}
            color={palette.paintings.pictureGlow}
          />
        </group>
      </group>

      {/* 2. Black-frame botanical line-art print on left wall past closed curtains */}
      <group position={[-2.985, 2.08, 2.62]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox
          args={[0.68, 0.88, 0.03]}
          radius={0.008}
          smoothness={4}
          material={materials.paintingBlackFrame}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 0, 0.016]} material={materials.paintingMatWhite}>
          <planeGeometry args={[0.58, 0.78]} />
        </mesh>
        <mesh position={[0, 0, 0.018]} material={botanicalMat}>
          <planeGeometry args={[0.48, 0.66]} />
        </mesh>
      </group>

      {/* 3. 2x3 Quote poster-grid right of hutch (carousel indices 1..6) */}
      <group position={GRID_GROUP_POS}>
        {visibleGridQuotes.map((poster, idx) => {
          const slot = POSTER_POSITIONS[idx];
          if (!slot) return null;
          return (
            <group key={poster.id} position={[slot[0], slot[1], 0]}>
              <Interactive
                disabled={!FEATURES.posters || mode === 'focus:quotes'}
                hoverLabel={FEATURES.posters ? 'Read quotes' : undefined}
                hoverScale={1.03}
                onClick={() => {
                  if (FEATURES.posters) {
                    viewStore.enterQuoteFocus(idx + 1);
                  }
                }}
              >
                <group>
                  <RoundedBox
                    args={[0.31, 0.39, 0.02]}
                    radius={0.005}
                    smoothness={3}
                    material={materials.paintingWhiteFrame}
                    castShadow
                    receiveShadow
                  />
                  <mesh
                    ref={(el) => {
                      gridMeshRefs.current[idx] = el;
                    }}
                    position={[0, 0, 0.011]}
                    material={gridMats[idx]}
                  >
                    <planeGeometry args={[0.27, 0.35]} />
                  </mesh>
                </group>
              </Interactive>
            </group>
          );
        })}
      </group>

      {/* 4. Floating light-wood wall shelf clear of hutch & featured quote poster */}
      <group position={[-1.25, 1.98, -2.86]}>
        <RoundedBox
          args={[0.78, 0.038, 0.23]}
          radius={0.008}
          smoothness={3}
          material={materials.shelfLightOak}
          castShadow
          receiveShadow
        />
        <StackedBooks position={[-0.22, 0.019, 0]} count={3} seed={112} />
        <group position={[0.04, 0.019, -0.02]} rotation={[-0.1, 0.12, 0]}>
          <RoundedBox
            args={[0.14, 0.18, 0.016]}
            radius={0.005}
            smoothness={2}
            position={[0, 0.09, 0]}
            material={materials.pictureFrame}
            castShadow
          />
          <mesh position={[0, 0.09, 0.009]} material={materials.pictureMat}>
            <planeGeometry args={[0.11, 0.145]} />
          </mesh>
          <mesh position={[0, 0.09, 0.01]} material={materials.pictureArt}>
            <planeGeometry args={[0.075, 0.1]} />
          </mesh>
        </group>
        <Plant position={[0.25, 0.019, 0.01]} scale={0.26} variant="desk" pot="white" seed={145} />
      </group>
    </group>
  );
}
