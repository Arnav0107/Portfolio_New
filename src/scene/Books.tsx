import { useLayoutEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { palette } from '../theme/palette';
import { materials } from './materials';

interface BookSpec {
  width: number;
  height: number;
  depth: number;
  x: number;
  y: number;
  z: number;
  rotZ: number;
  colorHex: string;
}

interface BookRowProps {
  position: [number, number, number];
  count: number;
  seed: number;
  leanLast?: boolean;
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function BookRow({ position, count, seed, leanLast = false }: BookRowProps) {
  const instRef = useRef<THREE.InstancedMesh>(null);

  const books = useMemo<BookSpec[]>(() => {
    const rand = createSeededRandom(seed);
    const items: BookSpec[] = [];
    let cursorX = 0;

    for (let i = 0; i < count; i++) {
      const width = 0.021 + rand() * 0.02;
      const height = 0.18 + rand() * 0.1;
      const depth = 0.15 + rand() * 0.045;
      const colorHex = palette.bookshelf.books[Math.floor(rand() * palette.bookshelf.books.length)];
      const zJitter = (rand() - 0.5) * 0.016;

      const isLeaning = leanLast && i >= count - 2;
      if (isLeaning) {
        const angle = i === count - 2 ? -0.17 : -0.26;
        const absA = Math.abs(angle);
        const halfExtentX = (width / 2) * Math.cos(absA) + (height / 2) * Math.sin(absA);
        const centerY = (height / 2) * Math.cos(absA) + (width / 2) * Math.sin(absA);
        const x = cursorX + halfExtentX + 0.005;
        items.push({
          width,
          height,
          depth,
          x,
          y: centerY,
          z: zJitter,
          rotZ: angle,
          colorHex,
        });
        cursorX = x + halfExtentX + 0.003;
      } else {
        const x = cursorX + width / 2;
        items.push({
          width,
          height,
          depth,
          x,
          y: height / 2,
          z: zJitter,
          rotZ: 0,
          colorHex,
        });
        cursorX += width + 0.003;
      }
    }

    return items;
  }, [count, seed, leanLast]);

  useLayoutEffect(() => {
    const inst = instRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    books.forEach((book, idx) => {
      dummy.position.set(book.x, book.y, book.z);
      dummy.rotation.set(0, 0, book.rotZ);
      dummy.scale.set(book.width, book.height, book.depth);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      color.set(book.colorHex);
      inst.setColorAt(idx, color);
    });

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [books]);

  return (
    <group position={position}>
      <instancedMesh
        ref={instRef}
        args={[undefined, undefined, books.length]}
        material={materials.instancedBookBase}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
}

interface StackedBooksProps {
  position: [number, number, number];
  count?: 2 | 3 | 4;
  seed?: number;
}

export function StackedBooks({ position, count = 2, seed = 11 }: StackedBooksProps) {
  const stack = useMemo(() => {
    const rand = createSeededRandom(seed);
    const items: Array<{ w: number; h: number; d: number; y: number; rotY: number; matIdx: number }> =
      [];
    let cursorY = 0;

    for (let i = 0; i < count; i++) {
      const h = 0.026 + rand() * 0.01;
      const w = 0.22 - i * 0.015 + (rand() - 0.5) * 0.02;
      const d = 0.16 - i * 0.01 + (rand() - 0.5) * 0.015;
      items.push({
        w,
        h,
        d,
        y: cursorY + h / 2,
        rotY: (rand() - 0.5) * 0.18,
        matIdx: (i + seed) % materials.bookMaterials.length,
      });
      cursorY += h;
    }

    return items;
  }, [count, seed]);

  return (
    <group position={position}>
      {stack.map((book, idx) => (
        <mesh
          key={`stack-book-${seed}-${idx}`}
          position={[0, book.y, 0]}
          rotation={[0, book.rotY, 0]}
          material={materials.bookMaterials[book.matIdx]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[book.w, book.h, book.d]} />
        </mesh>
      ))}
    </group>
  );
}

export function OpenBook({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Open cover base */}
      <RoundedBox
        args={[0.28, 0.008, 0.2]}
        radius={0.003}
        smoothness={2}
        position={[0, 0.004, 0]}
        material={materials.openBookCover}
        castShadow
        receiveShadow
      />
      {/* Left open page stack */}
      <RoundedBox
        args={[0.128, 0.016, 0.184]}
        radius={0.004}
        smoothness={2}
        position={[-0.068, 0.016, 0]}
        rotation={[0, 0, 0.08]}
        material={materials.openBookPages}
        castShadow
        receiveShadow
      />
      {/* Right open page stack */}
      <RoundedBox
        args={[0.128, 0.016, 0.184]}
        radius={0.004}
        smoothness={2}
        position={[0.068, 0.016, 0]}
        rotation={[0, 0, -0.08]}
        material={materials.openBookPages}
        castShadow
        receiveShadow
      />
    </group>
  );
}

export function BinderRow({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => (
        <RoundedBox
          key={`binder-${i}`}
          args={[0.056, 0.3, 0.23]}
          radius={0.006}
          smoothness={2}
          position={[i * 0.062, 0.15, 0]}
          material={materials.binderMaterials[i]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}
