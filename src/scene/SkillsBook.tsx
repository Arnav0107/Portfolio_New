import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Interactive } from '../components/Interactive';
import { FEATURES } from '../config/features';
import { SKILL_GROUPS, type SkillGroup } from '../data/skills';
import { getScreenWorldPoseFromMesh, type ScreenWorldPose } from '../view/screenFocus';
import { viewStore, useViewStore } from '../view/viewStore';
import { materials } from './materials';

const COVER_W = 0.244;
const COVER_H = 0.336;
const COVER_T = 0.012;
const PAGE_W = 0.226;
const PAGE_H = 0.314;
const TURN_DURATION = 0.8;

// Total spreads: 0 = Cover + Contents, 1..N = 1 per skill group, N+1 = Back Colophon
export const TOTAL_BOOK_SPREADS = SKILL_GROUPS.length + 2;

let activeBookFocusQuad: THREE.Mesh | null = null;
let hudCurrentSpread = 0;
let hudTurning = false;
const hudListeners = new Set<() => void>();
let hudTurnHandler: ((target: number) => void) | null = null;

function notifyBookHud(spread: number, isTurning: boolean) {
  hudCurrentSpread = spread;
  hudTurning = isTurning;
  hudListeners.forEach((l) => l());
}

export function useSkillsBookHud(): { spread: number; turning: boolean } {
  const spread = useSyncExternalStore(
    (cb) => {
      hudListeners.add(cb);
      return () => hudListeners.delete(cb);
    },
    () => hudCurrentSpread
  );
  const turning = useSyncExternalStore(
    (cb) => {
      hudListeners.add(cb);
      return () => hudListeners.delete(cb);
    },
    () => hudTurning
  );
  return { spread, turning };
}

export function turnSkillsBookTo(target: number): void {
  hudTurnHandler?.(target);
}

export function getSkillsBookFocusPose(): ScreenWorldPose | null {
  if (!activeBookFocusQuad) return null;
  return getScreenWorldPoseFromMesh(activeBookFocusQuad);
}

function createLeatherSpineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#4a2319';
    ctx.fillRect(0, 0, 512, 1536);

    // Raised gold spine ribs & borders
    ctx.fillStyle = '#d7ab5a';
    [130, 162, 1368, 1400].forEach((y) => {
      ctx.fillRect(36, y, 440, 12);
    });
    ctx.strokeStyle = '#c49645';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 464, 1488);

    // Embossed vertical "SKILLS" spine title
    ctx.save();
    ctx.translate(256, 768);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#f2cf84';
    ctx.font = 'bold 126px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S K I L L S', 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createLeatherFrontTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1408;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#51271c';
    ctx.fillRect(0, 0, 1024, 1408);

    ctx.strokeStyle = '#d7ab5a';
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, 928, 1312);
    ctx.lineWidth = 4;
    ctx.strokeRect(68, 68, 888, 1272);

    ctx.fillStyle = '#f2cf84';
    ctx.textAlign = 'center';
    ctx.font = 'bold 104px Georgia, "Times New Roman", serif';
    ctx.fillText('SKILLS', 512, 460);

    ctx.fillStyle = '#d7ab5a';
    ctx.fillRect(340, 520, 344, 6);

    ctx.font = '600 38px Georgia, serif';
    ctx.fillStyle = '#ead2a4';
    ctx.fillText('Technical Field Guide', 512, 600);

    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillStyle = '#cfa96c';
    ctx.fillText('ARNAV BANSAL', 512, 1140);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function drawPageBase(ctx: CanvasRenderingContext2D, w: number, h: number, side: 'left' | 'right', pageNum: number) {
  ctx.fillStyle = '#f6efe2';
  ctx.fillRect(0, 0, w, h);

  // Subtle gutter shading near the spine
  const grad =
    side === 'left'
      ? ctx.createLinearGradient(w - 130, 0, w, 0)
      : ctx.createLinearGradient(0, 0, 130, 0);
  if (side === 'left') {
    grad.addColorStop(0, 'rgba(70, 50, 30, 0)');
    grad.addColorStop(1, 'rgba(55, 38, 22, 0.16)');
  } else {
    grad.addColorStop(0, 'rgba(55, 38, 22, 0.16)');
    grad.addColorStop(1, 'rgba(70, 50, 30, 0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Page border & folio number
  ctx.strokeStyle = 'rgba(130, 102, 70, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, w - 112, h - 112);

  ctx.fillStyle = '#7e6a54';
  ctx.font = '600 32px Georgia, serif';
  ctx.textAlign = side === 'left' ? 'left' : 'right';
  ctx.fillText(String(pageNum), side === 'left' ? 96 : w - 96, h - 94);
}

function drawRoundedChip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  bg: string,
  border: string
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function createBookPageTexture(
  spreadIndex: number,
  side: 'left' | 'right',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1480;
  const h = 2048; // 2048px crisp page texture
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const pageNum = spreadIndex * 2 + (side === 'left' ? 1 : 2);
    drawPageBase(ctx, w, h, side, pageNum);

    if (spreadIndex === 0) {
      if (side === 'left') {
        // Cover / Title Page
        ctx.fillStyle = '#7b5232';
        ctx.font = '700 36px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PORTFOLIO ARCHIVE', w / 2, 420);

        ctx.fillStyle = '#2b2018';
        ctx.font = 'bold 110px Georgia, "Times New Roman", serif';
        ctx.fillText('Skills &', w / 2, 680);
        ctx.fillText('Stack', w / 2, 810);

        ctx.fillStyle = '#b46e38';
        ctx.fillRect(w / 2 - 140, 890, 280, 7);

        ctx.fillStyle = '#5a4738';
        ctx.font = '500 40px Georgia, serif';
        ctx.fillText('Arnav Bansal · CSE @ IIIT Nagpur', w / 2, 990);
        ctx.font = '400 34px system-ui, sans-serif';
        ctx.fillText('Click page edges or press ← / → to turn', w / 2, 1620);
      } else {
        // Interactive Table of Contents
        ctx.fillStyle = '#2b2018';
        ctx.textAlign = 'left';
        ctx.font = 'bold 74px Georgia, "Times New Roman", serif';
        ctx.fillText('Contents', 110, 220);

        ctx.fillStyle = '#b46e38';
        ctx.fillRect(110, 255, 220, 6);

        ctx.fillStyle = '#6c5847';
        ctx.font = '500 30px system-ui, sans-serif';
        ctx.fillText('Click any section to jump directly to its spread', 110, 315);

        SKILL_GROUPS.forEach((group, idx) => {
          const rowY = 410 + idx * 176;
          drawRoundedChip(
            ctx,
            110,
            rowY,
            w - 220,
            138,
            22,
            'rgba(180, 110, 56, 0.08)',
            'rgba(130, 92, 56, 0.25)'
          );
          ctx.fillStyle = '#b46e38';
          ctx.font = 'bold 38px Georgia, serif';
          ctx.textAlign = 'left';
          ctx.fillText(`0${idx + 1}`, 152, rowY + 80);

          ctx.fillStyle = '#2b2018';
          ctx.font = 'bold 44px Georgia, serif';
          ctx.fillText(group.name, 245, rowY + 68);

          ctx.fillStyle = '#6c5847';
          ctx.font = '500 28px system-ui, sans-serif';
          ctx.fillText(`${group.items.length} skills`, 245, rowY + 108);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#7b5232';
          ctx.font = '600 34px Georgia, serif';
          ctx.fillText(`p.${(idx + 1) * 2 + 1}`, w - 154, rowY + 80);
        });
      }
    } else if (spreadIndex >= 1 && spreadIndex <= SKILL_GROUPS.length) {
      const group: SkillGroup = SKILL_GROUPS[spreadIndex - 1];
      const splitIndex = Math.ceil(group.items.length / 2);
      const itemsOnPage =
        side === 'left' ? group.items.slice(0, splitIndex) : group.items.slice(splitIndex);

      if (side === 'left') {
        ctx.fillStyle = '#9a6234';
        ctx.textAlign = 'left';
        ctx.font = '700 32px system-ui, sans-serif';
        ctx.fillText(`CHAPTER 0${spreadIndex} OF 0${SKILL_GROUPS.length}`, 110, 190);

        ctx.fillStyle = '#2b2018';
        ctx.font = 'bold 78px Georgia, "Times New Roman", serif';
        ctx.fillText(group.name, 110, 290);

        ctx.fillStyle = '#b46e38';
        ctx.fillRect(110, 330, 260, 6);
      } else {
        ctx.fillStyle = '#8b735c';
        ctx.textAlign = 'right';
        ctx.font = '600 32px Georgia, serif';
        ctx.fillText(group.name, w - 110, 185);
      }

      const startY = side === 'left' ? 420 : 270;
      const rowStep = 195;

      if (itemsOnPage.length === 0) {
        ctx.fillStyle = '#7e6a54';
        ctx.font = 'italic 38px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('Notes & applied practice across projects.', w / 2, h / 2);
      } else {
        itemsOnPage.forEach((skill, idx) => {
          const y = startY + idx * rowStep;
          drawRoundedChip(
            ctx,
            110,
            y,
            w - 220,
            152,
            24,
            skill.learning ? 'rgba(62, 128, 172, 0.11)' : 'rgba(255, 255, 255, 0.62)',
            skill.learning ? 'rgba(54, 116, 158, 0.42)' : 'rgba(130, 96, 62, 0.25)'
          );

          ctx.fillStyle = '#2b2018';
          ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(skill.name, 152, y + 90, w - 480);

          if (skill.learning) {
            drawRoundedChip(
              ctx,
              w - 365,
              y + 42,
              218,
              68,
              34,
              'rgba(54, 116, 158, 0.18)',
              'rgba(54, 116, 158, 0.45)'
            );
            ctx.fillStyle = '#21597d';
            ctx.font = 'bold 31px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Learning', w - 256, y + 87);
          } else if (skill.shelf) {
            drawRoundedChip(
              ctx,
              w - 345,
              y + 42,
              198,
              68,
              34,
              'rgba(180, 110, 56, 0.14)',
              'rgba(180, 110, 56, 0.35)'
            );
            ctx.fillStyle = '#8b4e22';
            ctx.font = 'bold 29px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Core Spine', w - 246, y + 87);
          }
        });
      }
    } else {
      // Back colophon spread
      ctx.fillStyle = '#2b2018';
      ctx.textAlign = 'center';
      ctx.font = 'bold 72px Georgia, "Times New Roman", serif';
      ctx.fillText(side === 'left' ? 'End of Guide' : 'Keep Building', w / 2, 820);

      ctx.fillStyle = '#6c5847';
      ctx.font = '500 38px system-ui, sans-serif';
      ctx.fillText(
        side === 'left'
          ? 'All entries sourced from src/data/skills.ts'
          : 'Press Esc to close the book',
        w / 2,
        930
      );
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function applyPageBend(geom: THREE.PlaneGeometry, bendFactor: number) {
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // in [0, PAGE_W] after translate(PAGE_W / 2)
    const u = THREE.MathUtils.clamp(x / PAGE_W, 0, 1);
    const zBend = Math.sin(u * Math.PI) * bendFactor;
    pos.setZ(i, zBend);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
}

export function SkillsBook({ position }: { position: [number, number, number] }) {
  const { mode, activeSkillGroupIndex } = useViewStore();
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const isShelfFocused = mode === 'focus:bookshelf';
  const isBookOpen = mode === 'focus:skillsBook';

  const [spread, setSpread] = useState(0);
  const [turning, setTurning] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
    elapsed: number;
  } | null>(null);

  const bookRootRef = useRef<THREE.Group>(null);
  const leftCoverPivotRef = useRef<THREE.Group>(null);
  const rightCoverPivotRef = useRef<THREE.Group>(null);
  const turningPivotRef = useRef<THREE.Group>(null);
  const focusQuadRef = useRef<THREE.Mesh>(null);
  const dragStartXRef = useRef<number | null>(null);

  // Sync initial spread when clicking a bookshelf skill spine
  useEffect(() => {
    if (isBookOpen) {
      // activeSkillGroupIndex is 0-based for SKILL_GROUPS -> spread is 1-based, or 0 for Contents
      const targetSpread =
        activeSkillGroupIndex >= 0 && activeSkillGroupIndex < SKILL_GROUPS.length
          ? activeSkillGroupIndex + 1
          : 0;
      setSpread(targetSpread);
      setTurning(null);
    }
  }, [activeSkillGroupIndex, isBookOpen]);

  // Initialize wing fold angle once when opening so page turns never snap covers shut
  useLayoutEffect(() => {
    if (isBookOpen && leftCoverPivotRef.current && rightCoverPivotRef.current) {
      leftCoverPivotRef.current.rotation.y = 1.15;
      rightCoverPivotRef.current.rotation.y = -1.15;
    }
  }, [isBookOpen]);

  // Initialize turning leaf angle before first frame of a turn
  useLayoutEffect(() => {
    if (turning && turningPivotRef.current) {
      turningPivotRef.current.rotation.y = turning.dir === 1 ? 0 : -Math.PI;
    }
  }, [turning]);

  // Register focus quad mesh for focusOnQuad in CameraRig
  useEffect(() => {
    activeBookFocusQuad = focusQuadRef.current;
    return () => {
      activeBookFocusQuad = null;
    };
  }, []);

  // Leather cover textures (always on hero book)
  const spineTex = useMemo(() => createLeatherSpineTexture(maxAnisotropy), [maxAnisotropy]);
  const frontCoverTex = useMemo(() => createLeatherFrontTexture(maxAnisotropy), [maxAnisotropy]);

  const spineMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.54, metalness: 0.1 }),
    [spineTex]
  );
  const leatherMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4c2419', roughness: 0.56, metalness: 0.08 }),
    []
  );
  const frontCoverMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: frontCoverTex, roughness: 0.54, metalness: 0.1 }),
    [frontCoverTex]
  );
  const pageStackMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ede2cd', roughness: 0.86 }),
    []
  );

  // Turning page curved geometries (front + un-mirrored back, hinged along spine X = 0)
  const { turningFrontGeom, turningBackGeom } = useMemo(() => {
    const front = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 24, 6);
    front.translate(PAGE_W / 2, 0, 0);

    const back = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 24, 6);
    back.translate(PAGE_W / 2, 0, 0);
    // Flip UVs horizontally so BackSide reads left-to-right when rotated -PI around Y
    const uv = back.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setX(i, 1 - uv.getX(i));
    }
    uv.needsUpdate = true;
    return { turningFrontGeom: front, turningBackGeom: back };
  }, []);

  useEffect(() => {
    return () => {
      spineMat.dispose();
      leatherMat.dispose();
      frontCoverMat.dispose();
      pageStackMat.dispose();
      spineTex.dispose();
      frontCoverTex.dispose();
      turningFrontGeom.dispose();
      turningBackGeom.dispose();
    };
  }, [
    spineMat,
    leatherMat,
    frontCoverMat,
    pageStackMat,
    spineTex,
    frontCoverTex,
    turningFrontGeom,
    turningBackGeom,
  ]);

  // 2048px spread textures generated ONLY while book is open, disposed on close!
  const spreadTextures = useMemo(() => {
    if (!isBookOpen) return null;
    const list: Array<{ left: THREE.CanvasTexture; right: THREE.CanvasTexture }> = [];
    for (let s = 0; s < TOTAL_BOOK_SPREADS; s++) {
      list.push({
        left: createBookPageTexture(s, 'left', maxAnisotropy),
        right: createBookPageTexture(s, 'right', maxAnisotropy),
      });
    }
    return list;
  }, [isBookOpen, maxAnisotropy]);

  useEffect(() => {
    return () => {
      if (spreadTextures) {
        spreadTextures.forEach((pair) => {
          pair.left.dispose();
          pair.right.dispose();
        });
      }
    };
  }, [spreadTextures]);

  const turnToSpread = (target: number) => {
    const clamped = THREE.MathUtils.clamp(target, 0, TOTAL_BOOK_SPREADS - 1);
    if (turning || clamped === spread) return;
    notifyBookHud(clamped, true);
    setTurning({
      from: spread,
      to: clamped,
      dir: clamped > spread ? 1 : -1,
      elapsed: 0,
    });
  };

  useEffect(() => {
    hudTurnHandler = (target: number) => turnToSpread(target);
    notifyBookHud(spread, Boolean(turning));
    return () => {
      if (hudTurnHandler) hudTurnHandler = null;
    };
  });

  // Keyboard navigation while book is open
  useEffect(() => {
    if (!isBookOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnToSpread(spread + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnToSpread(spread - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBookOpen, spread, turning]);

  useFrame((_, delta) => {
    const root = bookRootRef.current;
    const leftPiv = leftCoverPivotRef.current;
    const rightPiv = rightCoverPivotRef.current;
    const turnPiv = turningPivotRef.current;
    const k = Math.min(1, delta * 9);

    // Always animate book root position & tilt (even when closed and wing refs are unmounted!)
    if (root) {
      const targetPos = isBookOpen
        ? new THREE.Vector3(0.02, 1.56, 0.88)
        : isShelfFocused
        ? new THREE.Vector3(position[0] + 0.04, position[1] + 0.17, position[2] + 0.28)
        : new THREE.Vector3(position[0], position[1] + COVER_H / 2, position[2]);

      const targetRotY = isBookOpen ? 0.42 : isShelfFocused ? 0.24 : 0;
      const targetRotX = isBookOpen ? -0.14 : isShelfFocused ? -0.06 : 0;

      root.position.lerp(targetPos, k);
      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, k);
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, k);
    }

    // Open wings sit flat facing the camera with a slight natural 3.5 deg book V-curve
    if (leftPiv && rightPiv) {
      leftPiv.rotation.y = THREE.MathUtils.lerp(leftPiv.rotation.y, 0.06, k);
      rightPiv.rotation.y = THREE.MathUtils.lerp(rightPiv.rotation.y, -0.06, k);
    }

    if (turning && turnPiv) {
      turning.elapsed += delta;
      const t = Math.min(1, turning.elapsed / TURN_DURATION);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const angle = turning.dir === 1 ? -Math.PI * ease : -Math.PI * (1 - ease);
      turnPiv.rotation.y = angle;
      const bend = Math.sin(ease * Math.PI) * 0.036;
      applyPageBend(turningFrontGeom, bend);
      applyPageBend(turningBackGeom, bend);

      if (t >= 1) {
        applyPageBend(turningFrontGeom, 0);
        applyPageBend(turningBackGeom, 0);
        setSpread(turning.to);
        setTurning(null);
        notifyBookHud(turning.to, false);
      }
    }
  });

  const leftSpreadIdx = turning ? (turning.dir === 1 ? turning.from : turning.to) : spread;
  const rightSpreadIdx = turning ? (turning.dir === 1 ? turning.to : turning.from) : spread;

  const leftTex = spreadTextures?.[leftSpreadIdx]?.left ?? null;
  const rightTex = spreadTextures?.[rightSpreadIdx]?.right ?? null;
  const turningFrontTex = turning
    ? spreadTextures?.[turning.dir === 1 ? turning.from : turning.to]?.right ?? null
    : null;
  const turningBackTex = turning
    ? spreadTextures?.[turning.dir === 1 ? turning.to : turning.from]?.left ?? null
    : null;

  const handleRightPageClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isBookOpen || turning) return;

    // On spread 0 (Contents), allow clicking a specific skill group row via UV.y
    if (spread === 0 && e.uv) {
      // Canvas rows sit between y = 410 and y = 410 + 8*176 out of 2048
      const canvasY = (1 - e.uv.y) * 2048;
      const rowIdx = Math.floor((canvasY - 410) / 176);
      if (rowIdx >= 0 && rowIdx < SKILL_GROUPS.length) {
        turnToSpread(rowIdx + 1);
        return;
      }
    }
    turnToSpread(spread + 1);
  };

  const handleLeftPageClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isBookOpen || turning) return;
    turnToSpread(spread - 1);
  };

  return (
    <group>
      {/* Hidden static open-book reference quad used by CameraRig focusOnQuad */}
      <mesh
        ref={focusQuadRef}
        position={[0.02, 1.56, 0.91]}
        rotation={[-0.14, 0.42, 0]}
        visible={false}
      >
        <planeGeometry args={[COVER_W * 2.04, COVER_H * 1.06]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <group
        ref={bookRootRef}
        position={[position[0], position[1] + COVER_H / 2, position[2]]}
      >
        {/* Subtle warm local highlight point light on hero book */}
        <pointLight
          position={[0.05, 0.14, 0.24]}
          intensity={isBookOpen ? 0.55 : 0.22}
          distance={1.1}
          decay={2}
          color="#ffd79d"
        />

        <Interactive
          disabled={!FEATURES.skillsBook || isBookOpen}
          hoverLabel={
            !FEATURES.skillsBook
              ? undefined
              : isShelfFocused
              ? 'Open Skills Book'
              : 'Inspect Bookshelf & Skills Book'
          }
          hoverScale={1.03}
          onClick={() => {
            if (!FEATURES.skillsBook) return;
            if (isShelfFocused) {
              viewStore.enterSkillsBook(-1); // Opens at Cover + Contents
            } else {
              viewStore.enterFocus('bookshelf');
            }
          }}
        >
          <group>
            {/* Central leather spine with embossed "SKILLS" CanvasTexture */}
            <RoundedBox
              args={[0.078, COVER_H, 0.018]}
              radius={0.004}
              smoothness={3}
              position={[0, 0, isBookOpen ? -0.018 : 0.118]}
              material={spineMat}
              castShadow
              receiveShadow
            />

            {/* Closed-state book cover + page block (fades/swaps cleanly into open wings) */}
            {!isBookOpen && (
              <group>
                {/* Left cover board */}
                <RoundedBox
                  args={[COVER_T, COVER_H, COVER_W]}
                  radius={0.003}
                  smoothness={2}
                  position={[-0.032, 0, 0]}
                  material={leatherMat}
                  castShadow
                  receiveShadow
                />
                {/* Right cover board */}
                <RoundedBox
                  args={[COVER_T, COVER_H, COVER_W]}
                  radius={0.003}
                  smoothness={2}
                  position={[0.032, 0, 0]}
                  material={frontCoverMat}
                  castShadow
                  receiveShadow
                />
                {/* Cream page-edge block */}
                <mesh position={[0, 0, -0.004]} material={pageStackMat} castShadow receiveShadow>
                  <boxGeometry args={[0.052, PAGE_H, PAGE_W]} />
                </mesh>
              </group>
            )}

            {/* Open-state 3D book: hinged hard covers, page-edge stacks, active spread & curved turning leaf */}
            {isBookOpen && (
              <group
                onPointerDown={(e) => {
                  dragStartXRef.current = e.clientX;
                }}
                onPointerUp={(e) => {
                  if (dragStartXRef.current === null) return;
                  const dx = e.clientX - dragStartXRef.current;
                  dragStartXRef.current = null;
                  if (Math.abs(dx) > 28) {
                    turnToSpread(dx < 0 ? spread + 1 : spread - 1);
                  }
                }}
              >
                {/* Left cover & page-stack wing (unfolds flat open via useLayoutEffect + useFrame) */}
                <group ref={leftCoverPivotRef} position={[-0.008, 0, 0]}>
                  <RoundedBox
                    args={[COVER_W, COVER_H, COVER_T]}
                    radius={0.004}
                    smoothness={3}
                    position={[-COVER_W / 2, 0, -0.014]}
                    material={leatherMat}
                    castShadow
                    receiveShadow
                  />
                  {/* Left page stack thickness */}
                  <mesh position={[-PAGE_W / 2 - 0.004, 0, -0.002]} material={pageStackMat} castShadow>
                    <boxGeometry args={[PAGE_W, PAGE_H, 0.014]} />
                  </mesh>
                  {/* Visible left leaf page */}
                  {leftTex && (
                    <mesh
                      position={[-PAGE_W / 2 - 0.004, 0, 0.006]}
                      onClick={handleLeftPageClick}
                    >
                      <planeGeometry args={[PAGE_W, PAGE_H]} />
                      <meshStandardMaterial map={leftTex} roughness={0.84} />
                    </mesh>
                  )}
                </group>

                {/* Right cover & page-stack wing */}
                <group ref={rightCoverPivotRef} position={[0.008, 0, 0]}>
                  <RoundedBox
                    args={[COVER_W, COVER_H, COVER_T]}
                    radius={0.004}
                    smoothness={3}
                    position={[COVER_W / 2, 0, -0.014]}
                    material={frontCoverMat}
                    castShadow
                    receiveShadow
                  />
                  {/* Right page stack thickness */}
                  <mesh position={[PAGE_W / 2 + 0.004, 0, -0.002]} material={pageStackMat} castShadow>
                    <boxGeometry args={[PAGE_W, PAGE_H, 0.014]} />
                  </mesh>
                  {/* Visible right leaf page */}
                  {rightTex && (
                    <mesh
                      position={[PAGE_W / 2 + 0.004, 0, 0.006]}
                      onClick={handleRightPageClick}
                    >
                      <planeGeometry args={[PAGE_W, PAGE_H]} />
                      <meshStandardMaterial map={rightTex} roughness={0.84} />
                    </mesh>
                  )}
                </group>

                {/* Curved turning leaf with vertex bend around spine */}
                {turning && turningFrontTex && turningBackTex && (
                  <group ref={turningPivotRef} position={[0, 0, 0.012]}>
                    <mesh geometry={turningFrontGeom}>
                      <meshStandardMaterial
                        map={turningFrontTex}
                        roughness={0.82}
                        side={THREE.FrontSide}
                      />
                    </mesh>
                    <mesh geometry={turningBackGeom}>
                      <meshStandardMaterial
                        map={turningBackTex}
                        roughness={0.82}
                        side={THREE.BackSide}
                      />
                    </mesh>
                  </group>
                )}

                {/* HUD sync button state exposed via custom DOM event? Handled cleanly in ViewOverlay via viewStore! */}
              </group>
            )}
          </group>
        </Interactive>
      </group>
    </group>
  );
}

// Keep reference to materials unused warning-free
void materials;
