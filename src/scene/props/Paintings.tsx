import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FEATURED_QUOTE, GRID_QUOTES, type QuoteItem } from '../../data/quotes';
import { palette } from '../../theme/palette';
import { StackedBooks } from '../Books';
import { Plant } from '../Plant';
import { materials } from '../materials';

function applyCrispTexture(texture: THREE.CanvasTexture, maxAnisotropy: number) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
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

function createQuotePosterTexture(
  quote: QuoteItem,
  width: number,
  height: number,
  headlineSize: number,
  captionSize: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Cream archival paper
    ctx.fillStyle = '#F7F1E6';
    ctx.fillRect(0, 0, width, height);

    const accentColor = quote.accent === 'terracotta' ? '#C7775B' : '#7B9982';
    const secondaryAccent = quote.accent === 'terracotta' ? '#E4D2BE' : '#D4DFD5';

    // Subtle geometric accent graphic behind/above text
    ctx.fillStyle = secondaryAccent;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.24, Math.min(width, height) * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    const barW = width * 0.14;
    const barH = Math.max(4, height * 0.008);
    ctx.fillRect((width - barW) / 2, height * 0.34, barW, barH);

    // Serif headline (wrapped & centered)
    ctx.fillStyle = '#2E2B27';
    ctx.font = `600 ${headlineSize}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = wrapTextLines(ctx, quote.headline, width * 0.78);
    const lineHeight = headlineSize * 1.24;
    const blockStartY = height * 0.55 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, blockStartY + idx * lineHeight);
    });

    // Small sans caption
    ctx.fillStyle = accentColor;
    ctx.font = `600 ${captionSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(quote.caption, width / 2, height * 0.84);
  }

  return applyCrispTexture(new THREE.CanvasTexture(canvas), maxAnisotropy);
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

const POSTER_POSITIONS: Array<[number, number]> = [
  [-0.35, 0.22],
  [0, 0.22],
  [0.35, 0.22],
  [-0.35, -0.22],
  [0, -0.22],
  [0.35, -0.22],
];

export function Paintings() {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const featuredTex = useMemo(
    () => createQuotePosterTexture(FEATURED_QUOTE, 1600, 1000, 112, 30, maxAnisotropy),
    [maxAnisotropy]
  );
  const botanicalTex = useMemo(() => createBotanicalLineTexture(maxAnisotropy), [maxAnisotropy]);
  const gridTextures = useMemo(
    () =>
      GRID_QUOTES.map((q) => createQuotePosterTexture(q, 1024, 1280, 96, 26, maxAnisotropy)),
    [maxAnisotropy]
  );

  const featuredMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: featuredTex, roughness: 0.84 }),
    [featuredTex]
  );
  const botanicalMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: botanicalTex, roughness: 0.85 }),
    [botanicalTex]
  );
  const gridMats = useMemo(
    () => gridTextures.map((tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86 })),
    [gridTextures]
  );

  useEffect(() => {
    return () => {
      featuredMat.dispose();
      botanicalMat.dispose();
      gridMats.forEach((m) => m.dispose());
      featuredTex.dispose();
      botanicalTex.dispose();
      gridTextures.forEach((t) => t.dispose());
    };
  }, [featuredMat, botanicalMat, gridMats, featuredTex, botanicalTex, gridTextures]);

  return (
    <group>
      {/* 1. Large landscape quote poster below overhead hutch */}
      <group position={[-0.14, 1.96, -2.985]}>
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
        <mesh position={[0, 0, 0.017]} material={featuredMat}>
          <planeGeometry args={[0.92, 0.52]} />
        </mesh>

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

      {/* 3. 2x3 Quote poster-grid (thin white frames) right of hutch */}
      <group position={[1.36, 2.3, -2.985]}>
        {POSTER_POSITIONS.map(([x, y], idx) => (
          <group key={`quote-poster-${idx}`} position={[x, y, 0]}>
            <RoundedBox
              args={[0.31, 0.39, 0.02]}
              radius={0.005}
              smoothness={3}
              material={materials.paintingWhiteFrame}
              castShadow
              receiveShadow
            />
            <mesh position={[0, 0, 0.011]} material={gridMats[idx]}>
              <planeGeometry args={[0.27, 0.35]} />
            </mesh>
          </group>
        ))}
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
