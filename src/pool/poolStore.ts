import { viewStore, useViewStore, type ViewMode } from '../view/viewStore';

export type PoolMode = 'idle' | 'play';

export interface PoolSnapshot {
  mode: PoolMode;
  tableHovered: boolean;
  pocketed: number[];
  ballsMoving: boolean;
  muted: boolean;
  rerackVersion: number;
}

function toPoolMode(mode: ViewMode): PoolMode {
  return mode === 'pool' ? 'play' : 'idle';
}

export const poolStore = {
  subscribe: viewStore.subscribe,
  getSnapshot(): PoolSnapshot {
    const s = viewStore.getSnapshot();
    return {
      mode: toPoolMode(s.mode),
      tableHovered: s.tableHovered,
      pocketed: s.pocketed,
      ballsMoving: s.ballsMoving,
      muted: s.muted,
      rerackVersion: s.rerackVersion,
    };
  },
  enterPlay: () => viewStore.enterPool(),
  exitPlay: () => viewStore.exitMode(),
  setTableHovered: (h: boolean) => viewStore.setTableHovered(h),
  setBallsMoving: (m: boolean) => viewStore.setBallsMoving(m),
  syncPocketed: (p: number[]) => viewStore.syncPocketed(p),
  toggleMuted: () => viewStore.toggleMuted(),
  rerack: () => viewStore.rerack(),
};

export function usePoolStore(): PoolSnapshot {
  const s = useViewStore();
  return {
    mode: toPoolMode(s.mode),
    tableHovered: s.tableHovered,
    pocketed: s.pocketed,
    ballsMoving: s.ballsMoving,
    muted: s.muted,
    rerackVersion: s.rerackVersion,
  };
}
