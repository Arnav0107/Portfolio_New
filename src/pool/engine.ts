import {
  BALL_R,
  CUSHION_SEGMENTS,
  EXP_DRAG,
  FOOT_SPOT_Z,
  FRICTION_DECEL,
  HALF_L,
  HALF_W,
  HEAD_SPOT_Z,
  JAW_COLLIDERS,
  POCKETS,
  POCKET_ANIM_DURATION,
  RACK_ORDER,
  RESTITUTION_BALL,
  RESTITUTION_CUSHION,
  REST_SPEED,
  SUBSTEP_DT,
  TANGENTIAL_DAMPING,
} from '../scene/pool/constants';

export interface PoolBallState {
  number: number; // 0 = cue ball, 1..15 = object balls
  x: number;
  z: number;
  vx: number;
  vz: number;
  pocketed: boolean;
  pocketId: number | null;
  pocketX: number;
  pocketZ: number;
  pocketProgress: number; // 0 -> 1 over ~200 ms
}

export type EngineEvent =
  | { type: 'ball'; speed: number }
  | { type: 'cushion'; speed: number }
  | { type: 'pocket'; number: number };

export interface AimPreview {
  hitX: number;
  hitZ: number;
  hitType: 'ball' | 'cushion';
  targetBallX?: number;
  targetBallZ?: number;
  targetDirX?: number;
  targetDirZ?: number;
}

const MAX_SUBSTEPS_PER_FRAME = 16;

function createInitialBalls(): PoolBallState[] {
  const balls: PoolBallState[] = [
    {
      number: 0,
      x: 0,
      z: HEAD_SPOT_Z,
      vx: 0,
      vz: 0,
      pocketed: false,
      pocketId: null,
      pocketX: 0,
      pocketZ: 0,
      pocketProgress: 0,
    },
  ];

  const spacing = BALL_R * 2.001;
  const rowStepZ = spacing * Math.sin(Math.PI / 3);

  RACK_ORDER.forEach((row, rIdx) => {
    const z = FOOT_SPOT_Z - rIdx * rowStepZ;
    row.forEach((num, cIdx) => {
      const x = (cIdx - (row.length - 1) / 2) * spacing;
      balls.push({
        number: num,
        x,
        z,
        vx: 0,
        vz: 0,
        pocketed: false,
        pocketId: null,
        pocketX: 0,
        pocketZ: 0,
        pocketProgress: 0,
      });
    });
  });

  // Sort by ball number (0..15) for stable indexing
  balls.sort((a, b) => a.number - b.number);
  return balls;
}

export class PoolEngine {
  public balls: PoolBallState[] = createInitialBalls();
  private accumulator = 0;

  public rerack(): void {
    this.balls = createInitialBalls();
    this.accumulator = 0;
  }

  public isAtRest(): boolean {
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (!b.pocketed && (b.vx !== 0 || b.vz !== 0)) {
        return false;
      }
    }
    return true;
  }

  public hasActiveAnimations(): boolean {
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.pocketed && b.pocketProgress < 1) {
        return true;
      }
    }
    return false;
  }

  public shoot(vx: number, vz: number): void {
    const cue = this.balls[0];
    if (!cue || cue.pocketed) return;
    cue.vx = vx;
    cue.vz = vz;
  }

  public respawnCueBall(): void {
    const cue = this.balls[0];
    if (!cue) return;

    // Find clear spot on or near head spot so no balls overlap at rest
    let x = 0;
    let z = HEAD_SPOT_Z;
    const minDistSq = (BALL_R * 2.08) ** 2;

    const isClear = (cx: number, cz: number): boolean => {
      if (Math.abs(cx) > HALF_W - BALL_R * 1.1 || Math.abs(cz) > HALF_L - BALL_R * 1.1) {
        return false;
      }
      for (let i = 1; i < this.balls.length; i++) {
        const ob = this.balls[i];
        if (ob.pocketed) continue;
        const dx = ob.x - cx;
        const dz = ob.z - cz;
        if (dx * dx + dz * dz < minDistSq) return false;
      }
      return true;
    };

    if (!isClear(x, z)) {
      outer: for (let step = 1; step <= 16; step++) {
        const offset = step * BALL_R * 1.1;
        for (const [ox, oz] of [
          [0, offset],
          [0, -offset],
          [offset, 0],
          [-offset, 0],
        ]) {
          if (isClear(x + ox, z + oz)) {
            x += ox;
            z += oz;
            break outer;
          }
        }
      }
    }

    cue.x = x;
    cue.z = z;
    cue.vx = 0;
    cue.vz = 0;
    cue.pocketed = false;
    cue.pocketId = null;
    cue.pocketProgress = 0;
  }

  public getPocketedNumbers(): number[] {
    const sunk: number[] = [];
    for (let i = 1; i < this.balls.length; i++) {
      if (this.balls[i].pocketed) {
        sunk.push(this.balls[i].number);
      }
    }
    return sunk;
  }

  private totalKineticEnergy(): number {
    let ke = 0;
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (!b.pocketed) {
        ke += 0.5 * (b.vx * b.vx + b.vz * b.vz);
      }
    }
    return ke;
  }

  public step(rawDt: number): EngineEvent[] {
    const events: EngineEvent[] = [];
    const dt = Math.min(rawDt, 0.05);

    // Advance pocket sink animations even when moving balls are few
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.pocketed && b.pocketProgress < 1) {
        b.pocketProgress = Math.min(1, b.pocketProgress + dt / POCKET_ANIM_DURATION);
      }
    }

    // Skip physics work completely when every ball is at rest
    if (this.isAtRest()) {
      this.accumulator = 0;
      return events;
    }

    this.accumulator += dt;
    let steps = 0;

    while (this.accumulator >= SUBSTEP_DT && steps < MAX_SUBSTEPS_PER_FRAME) {
      this.stepSubstep(SUBSTEP_DT, events);
      this.accumulator -= SUBSTEP_DT;
      steps++;
    }

    if (steps === MAX_SUBSTEPS_PER_FRAME) {
      this.accumulator = 0;
    }

    return events;
  }

  private stepSubstep(dt: number, events: EngineEvent[]): void {
    const n = this.balls.length;

    // 1. Integrate positions
    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;
      b.x += b.vx * dt;
      b.z += b.vz * dt;
    }

    // 2. Pocket capture check
    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;
      for (let p = 0; p < POCKETS.length; p++) {
        const pocket = POCKETS[p];
        const dx = b.x - pocket.x;
        const dz = b.z - pocket.z;
        if (dx * dx + dz * dz <= pocket.radius * pocket.radius) {
          b.pocketed = true;
          b.pocketId = pocket.id;
          b.pocketX = pocket.x;
          b.pocketZ = pocket.z;
          b.pocketProgress = 0;
          b.vx = 0;
          b.vz = 0;
          events.push({ type: 'pocket', number: b.number });
          break;
        }
      }
    }

    // 3. Ball-ball collisions
    const minDist = BALL_R * 2;
    const minDistSq = minDist * minDist;

    for (let i = 0; i < n; i++) {
      const a = this.balls[i];
      if (a.pocketed) continue;

      for (let j = i + 1; j < n; j++) {
        const b = this.balls[j];
        if (b.pocketed) continue;

        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const distSq = dx * dx + dz * dz;
        if (distSq >= minDistSq) continue;

        const dist = Math.sqrt(distSq);
        const nx = dist > 1e-8 ? dx / dist : 1;
        const nz = dist > 1e-8 ? dz / dist : 0;

        // Resolve overlap equally
        const overlap = minDist - dist;
        a.x -= nx * (overlap * 0.5);
        a.z -= nz * (overlap * 0.5);
        b.x += nx * (overlap * 0.5);
        b.z += nz * (overlap * 0.5);

        // Relative velocity along collision normal
        const rvx = b.vx - a.vx;
        const rvz = b.vz - a.vz;
        const vn = rvx * nx + rvz * nz;

        if (vn < 0) {
          const keBefore = import.meta.env.DEV ? this.totalKineticEnergy() : 0;
          const jImpulse = -0.5 * (1 + RESTITUTION_BALL) * vn;

          a.vx -= jImpulse * nx;
          a.vz -= jImpulse * nz;
          b.vx += jImpulse * nx;
          b.vz += jImpulse * nz;

          if (import.meta.env.DEV) {
            const keAfter = this.totalKineticEnergy();
            if (keAfter > keBefore + 1e-7) {
              console.warn('PoolEngine: KE increased after ball-ball collision', keBefore, keAfter);
            }
          }

          events.push({ type: 'ball', speed: -vn });
        }
      }
    }

    // 4. Ball-cushion segments
    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;

      for (let s = 0; s < CUSHION_SEGMENTS.length; s++) {
        const seg = CUSHION_SEGMENTS[s];
        const abx = seg.bx - seg.ax;
        const abz = seg.bz - seg.az;
        const abLenSq = abx * abx + abz * abz;
        let t = ((b.x - seg.ax) * abx + (b.z - seg.az) * abz) / abLenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;

        const cx = seg.ax + t * abx;
        const cz = seg.az + t * abz;
        const dx = b.x - cx;
        const dz = b.z - cz;
        const distSq = dx * dx + dz * dz;

        if (distSq < BALL_R * BALL_R) {
          const dist = Math.sqrt(distSq);
          // Fallback inward normal if exact center coincides
          let nx = dist > 1e-8 ? dx / dist : 0;
          let nz = dist > 1e-8 ? dz / dist : 0;
          if (dist <= 1e-8) {
            if (Math.abs(seg.az - seg.bz) < 1e-6) {
              nz = seg.az < 0 ? 1 : -1;
            } else {
              nx = seg.ax < 0 ? 1 : -1;
            }
          }

          const penetration = BALL_R - dist;
          b.x += nx * penetration;
          b.z += nz * penetration;

          const vn = b.vx * nx + b.vz * nz;
          if (vn < 0) {
            const keBefore = import.meta.env.DEV ? this.totalKineticEnergy() : 0;
            const tx = -nz;
            const tz = nx;
            const vt = b.vx * tx + b.vz * tz;

            const newVn = -RESTITUTION_CUSHION * vn;
            const newVt = TANGENTIAL_DAMPING * vt;

            b.vx = newVn * nx + newVt * tx;
            b.vz = newVn * nz + newVt * tz;

            if (import.meta.env.DEV) {
              const keAfter = this.totalKineticEnergy();
              if (keAfter > keBefore + 1e-7) {
                console.warn('PoolEngine: KE increased after cushion collision', keBefore, keAfter);
              }
            }

            events.push({ type: 'cushion', speed: -vn });
          }
        }
      }

      // 5. Jaw-tip circular colliders
      for (let j = 0; j < JAW_COLLIDERS.length; j++) {
        const jaw = JAW_COLLIDERS[j];
        const minJawDist = BALL_R + jaw.radius;
        const dx = b.x - jaw.x;
        const dz = b.z - jaw.z;
        const distSq = dx * dx + dz * dz;

        if (distSq < minJawDist * minJawDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 1e-8 ? dx / dist : 1;
          const nz = dist > 1e-8 ? dz / dist : 0;

          const penetration = minJawDist - dist;
          b.x += nx * penetration;
          b.z += nz * penetration;

          const vn = b.vx * nx + b.vz * nz;
          if (vn < 0) {
            const keBefore = import.meta.env.DEV ? this.totalKineticEnergy() : 0;
            const tx = -nz;
            const tz = nx;
            const vt = b.vx * tx + b.vz * tz;

            const newVn = -RESTITUTION_CUSHION * vn;
            const newVt = TANGENTIAL_DAMPING * vt;

            b.vx = newVn * nx + newVt * tx;
            b.vz = newVn * nz + newVt * tz;

            if (import.meta.env.DEV) {
              const keAfter = this.totalKineticEnergy();
              if (keAfter > keBefore + 1e-7) {
                console.warn('PoolEngine: KE increased after jaw collision', keBefore, keAfter);
              }
            }

            events.push({ type: 'cushion', speed: -vn });
          }
        }
      }

      // Safety clamp so no ball can ever escape the outer pocket wall bounds
      const maxOutX = HALF_W + 0.04;
      const maxOutZ = HALF_L + 0.04;
      if (b.x < -maxOutX) {
        b.x = -maxOutX;
        if (b.vx < 0) b.vx = -b.vx * RESTITUTION_CUSHION;
      } else if (b.x > maxOutX) {
        b.x = maxOutX;
        if (b.vx > 0) b.vx = -b.vx * RESTITUTION_CUSHION;
      }
      if (b.z < -maxOutZ) {
        b.z = -maxOutZ;
        if (b.vz < 0) b.vz = -b.vz * RESTITUTION_CUSHION;
      } else if (b.z > maxOutZ) {
        b.z = maxOutZ;
        if (b.vz > 0) b.vz = -b.vz * RESTITUTION_CUSHION;
      }
    }

    // 6. Rolling friction (constant deceleration + slight exponential drag + rest snap)
    const expFactor = Math.exp(-EXP_DRAG * dt);
    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;

      const speed = Math.hypot(b.vx, b.vz);
      if (speed === 0) continue;

      const afterDrag = speed * expFactor - FRICTION_DECEL * dt;
      if (afterDrag <= REST_SPEED) {
        b.vx = 0;
        b.vz = 0;
      } else {
        const scale = afterDrag / speed;
        b.vx *= scale;
        b.vz *= scale;
      }
    }
  }

  public computeAimPreview(ox: number, oz: number, dx: number, dz: number): AimPreview {
    let bestT = Infinity;
    let hitType: 'ball' | 'cushion' = 'cushion';
    let targetBallX: number | undefined;
    let targetBallZ: number | undefined;

    // 1. Check ray-circle sweep (radius 2 * BALL_R) against all active object balls
    const hitR = BALL_R * 2;
    const hitRSq = hitR * hitR;

    for (let i = 1; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;

      const fx = b.x - ox;
      const fz = b.z - oz;
      const proj = fx * dx + fz * dz;
      if (proj <= 0) continue;

      const perpSq = fx * fx + fz * fz - proj * proj;
      if (perpSq >= hitRSq) continue;

      const thc = Math.sqrt(hitRSq - perpSq);
      const t = proj - thc;
      if (t > 0 && t < bestT) {
        bestT = t;
        hitType = 'ball';
        targetBallX = b.x;
        targetBallZ = b.z;
      }
    }

    // 2. Check cushion wall intersections (playfield bounds inset by BALL_R)
    const minX = -HALF_W + BALL_R;
    const maxX = HALF_W - BALL_R;
    const minZ = -HALF_L + BALL_R;
    const maxZ = HALF_L - BALL_R;

    if (Math.abs(dx) > 1e-6) {
      const tx = dx > 0 ? (maxX - ox) / dx : (minX - ox) / dx;
      if (tx > 0 && tx < bestT) {
        bestT = tx;
        hitType = 'cushion';
        targetBallX = undefined;
        targetBallZ = undefined;
      }
    }
    if (Math.abs(dz) > 1e-6) {
      const tz = dz > 0 ? (maxZ - oz) / dz : (minZ - oz) / dz;
      if (tz > 0 && tz < bestT) {
        bestT = tz;
        hitType = 'cushion';
        targetBallX = undefined;
        targetBallZ = undefined;
      }
    }

    if (!Number.isFinite(bestT)) {
      bestT = 0.5;
    }

    const hitX = ox + dx * bestT;
    const hitZ = oz + dz * bestT;

    if (hitType === 'ball' && targetBallX !== undefined && targetBallZ !== undefined) {
      const nx = targetBallX - hitX;
      const nz = targetBallZ - hitZ;
      const len = Math.hypot(nx, nz) || 1;
      return {
        hitX,
        hitZ,
        hitType,
        targetBallX,
        targetBallZ,
        targetDirX: nx / len,
        targetDirZ: nz / len,
      };
    }

    return { hitX, hitZ, hitType };
  }
}

export const poolEngine = new PoolEngine();
