export const POOL_ENABLED = true;

export const UNITS_PER_METRE = 1.23;

// 6 ft pool table real dimensions converted to scene units
export const PLAYFIELD_LENGTH = 1.83 * UNITS_PER_METRE; // ~2.251 (along Z)
export const PLAYFIELD_WIDTH = 0.91 * UNITS_PER_METRE; // ~1.119 (along X)
export const TABLE_HEIGHT = 0.8 * UNITS_PER_METRE; // ~0.984

export const HALF_W = PLAYFIELD_WIDTH / 2;
export const HALF_L = PLAYFIELD_LENGTH / 2;

export const RAIL_WIDTH = 0.145;
export const RAIL_HEIGHT = 0.065;
export const FRAME_THICKNESS = 0.16;

export const TABLE_OUTER_WIDTH = PLAYFIELD_WIDTH + RAIL_WIDTH * 2;
export const TABLE_OUTER_LENGTH = PLAYFIELD_LENGTH + RAIL_WIDTH * 2;

// Ball radius: 0.02858 m * 1.3 visibility factor -> scene units
export const BALL_R = 0.02858 * 1.3 * UNITS_PER_METRE; // ~0.0457

// Corner pockets slightly larger than side pockets
export const CORNER_POCKET_R = BALL_R * 1.85; // ~0.0845
export const SIDE_POCKET_R = BALL_R * 1.55; // ~0.0708
export const POCKET_RADIUS = CORNER_POCKET_R; // backward-compatible alias

export interface PocketSpec {
  id: number;
  x: number;
  z: number;
  radius: number;
  isCorner: boolean;
}

export const POCKETS: PocketSpec[] = [
  { id: 0, x: -(HALF_W + 0.015), z: -(HALF_L + 0.015), radius: CORNER_POCKET_R, isCorner: true },
  { id: 1, x: HALF_W + 0.015, z: -(HALF_L + 0.015), radius: CORNER_POCKET_R, isCorner: true },
  { id: 2, x: -(HALF_W + 0.025), z: 0, radius: SIDE_POCKET_R, isCorner: false },
  { id: 3, x: HALF_W + 0.025, z: 0, radius: SIDE_POCKET_R, isCorner: false },
  { id: 4, x: -(HALF_W + 0.015), z: HALF_L + 0.015, radius: CORNER_POCKET_R, isCorner: true },
  { id: 5, x: HALF_W + 0.015, z: HALF_L + 0.015, radius: CORNER_POCKET_R, isCorner: true },
];

export interface CushionSegment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

export interface JawCollider {
  x: number;
  z: number;
  radius: number;
}

const CORNER_MOUTH = CORNER_POCKET_R * 1.18;
const SIDE_MOUTH = SIDE_POCKET_R * 1.15;
export const JAW_RADIUS = 0.016;

// 6 cushion segments ending cleanly at the pocket mouths
export const CUSHION_SEGMENTS: CushionSegment[] = [
  // Top & bottom short rails
  { ax: -HALF_W + CORNER_MOUTH, az: -HALF_L, bx: HALF_W - CORNER_MOUTH, bz: -HALF_L },
  { ax: -HALF_W + CORNER_MOUTH, az: HALF_L, bx: HALF_W - CORNER_MOUTH, bz: HALF_L },
  // Left upper & lower rails
  { ax: -HALF_W, az: -HALF_L + CORNER_MOUTH, bx: -HALF_W, bz: -SIDE_MOUTH },
  { ax: -HALF_W, az: SIDE_MOUTH, bx: -HALF_W, bz: HALF_L - CORNER_MOUTH },
  // Right upper & lower rails
  { ax: HALF_W, az: -HALF_L + CORNER_MOUTH, bx: HALF_W, bz: -SIDE_MOUTH },
  { ax: HALF_W, az: SIDE_MOUTH, bx: HALF_W, bz: HALF_L - CORNER_MOUTH },
];

// Circular jaw-tip colliders recessed slightly into the rail face for C1-smooth mouth transitions
export const JAW_COLLIDERS: JawCollider[] = [
  // Top rail ends
  { x: -HALF_W + CORNER_MOUTH, z: -(HALF_L + JAW_RADIUS), radius: JAW_RADIUS },
  { x: HALF_W - CORNER_MOUTH, z: -(HALF_L + JAW_RADIUS), radius: JAW_RADIUS },
  // Bottom rail ends
  { x: -HALF_W + CORNER_MOUTH, z: HALF_L + JAW_RADIUS, radius: JAW_RADIUS },
  { x: HALF_W - CORNER_MOUTH, z: HALF_L + JAW_RADIUS, radius: JAW_RADIUS },
  // Left upper rail ends
  { x: -(HALF_W + JAW_RADIUS), z: -HALF_L + CORNER_MOUTH, radius: JAW_RADIUS },
  { x: -(HALF_W + JAW_RADIUS), z: -SIDE_MOUTH, radius: JAW_RADIUS },
  // Left lower rail ends
  { x: -(HALF_W + JAW_RADIUS), z: SIDE_MOUTH, radius: JAW_RADIUS },
  { x: -(HALF_W + JAW_RADIUS), z: HALF_L - CORNER_MOUTH, radius: JAW_RADIUS },
  // Right upper rail ends
  { x: HALF_W + JAW_RADIUS, z: -HALF_L + CORNER_MOUTH, radius: JAW_RADIUS },
  { x: HALF_W + JAW_RADIUS, z: -SIDE_MOUTH, radius: JAW_RADIUS },
  // Right lower rail ends
  { x: HALF_W + JAW_RADIUS, z: SIDE_MOUTH, radius: JAW_RADIUS },
  { x: HALF_W + JAW_RADIUS, z: HALF_L - CORNER_MOUTH, radius: JAW_RADIUS },
];

// 2D Physics tuning constants (full-power shot travels ~3 table lengths)
export const SUBSTEP_DT = 1 / 240;
export const RESTITUTION_BALL = 0.96;
export const RESTITUTION_CUSHION = 0.78;
export const TANGENTIAL_DAMPING = 0.98;
export const FRICTION_DECEL = 0.44;
export const EXP_DRAG = 0.22;
export const REST_SPEED = 0.018;
export const MAX_SHOT_SPEED = 5.6;
export const POCKET_ANIM_DURATION = 0.2;

export const FOOT_SPOT_Z = -PLAYFIELD_LENGTH * 0.25;
export const HEAD_SPOT_Z = PLAYFIELD_LENGTH * 0.25;

export interface BallDef {
  number: number;
  color: string;
  striped: boolean;
}

export const BALL_COLORS: Record<number, { color: string; striped: boolean }> = {
  0: { color: '#F6F3EA', striped: false },
  1: { color: '#F0C536', striped: false },
  2: { color: '#2B64BE', striped: false },
  3: { color: '#C9342D', striped: false },
  4: { color: '#653598', striped: false },
  5: { color: '#E26B2A', striped: false },
  6: { color: '#227A48', striped: false },
  7: { color: '#78242A', striped: false },
  8: { color: '#1B1C20', striped: false },
  9: { color: '#F0C536', striped: true },
  10: { color: '#2B64BE', striped: true },
  11: { color: '#C9342D', striped: true },
  12: { color: '#653598', striped: true },
  13: { color: '#E26B2A', striped: true },
  14: { color: '#227A48', striped: true },
  15: { color: '#78242A', striped: true },
};

// Standard 5-row 8-ball triangle rack order (apex = 1, center = 8, rear corners = solid/stripe)
export const RACK_ORDER: number[][] = [
  [1],
  [9, 2],
  [3, 8, 10],
  [11, 4, 14, 5],
  [6, 12, 7, 13, 15],
];

export const POOL_TABLE_POS: [number, number, number] = [0.02, 0, 1.65];
