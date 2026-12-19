import type { ViewMode } from './view/viewStore';
import { POOL_TABLE_POS, TABLE_HEIGHT } from './scene/pool/constants';

export type HotspotId =
  | 'laptop'
  | 'monitor'
  | 'phone'
  | 'bookshelf'
  | 'medals'
  | 'posters'
  | 'chair'
  | 'pool';

export interface HotspotEntry {
  id: HotspotId;
  label: string;
  tourTitle?: string;
  anchor: [number, number, number];
  description: string;
  viewMode: ViewMode;
}

export const HOTSPOTS: HotspotEntry[] = [
  {
    id: 'laptop',
    label: 'MacBook Pro',
    tourTitle: 'Projects',
    anchor: [0.52, 1.04, -2.28],
    description: 'Projects, certificates, open source, skills & music in macOS view.',
    viewMode: 'focus:laptop',
  },
  {
    id: 'monitor',
    label: 'GitHub Monitor',
    tourTitle: 'GitHub',
    anchor: [1.64, 1.33, -2.44],
    description: 'Live GitHub profile, repositories & contribution grid.',
    viewMode: 'focus:monitor',
  },
  {
    id: 'bookshelf',
    label: 'Bookshelf & Skills Book',
    tourTitle: 'Skills',
    anchor: [-2.34, 1.44, -2.26],
    description: 'Grouped tech stack in the interactive 3D Skills Book.',
    viewMode: 'focus:bookshelf',
  },
  {
    id: 'medals',
    label: 'Medals Wall',
    tourTitle: 'Achievements',
    anchor: [-2.88, 1.78, -1.58],
    description: 'Hackathon rankings, leadership & verified credentials.',
    viewMode: 'focus:medals',
  },
  {
    id: 'phone',
    label: 'Phone & Contact',
    tourTitle: 'Contact',
    anchor: [2.16, 1.14, -0.82],
    description: 'Quick profile card, socials, status & direct contact links.',
    viewMode: 'focus:phone',
  },
  {
    id: 'posters',
    label: 'Quote Posters',
    tourTitle: 'Quotes',
    anchor: [-0.14, 1.96, -2.9],
    description: 'Wall quote posters in an inspectable close-up carousel.',
    viewMode: 'focus:quotes',
  },
  {
    id: 'chair',
    label: 'Desk Chair',
    anchor: [0.55, 0.9, -1.06],
    description: 'Sit at the desk to view both the MacBook and monitor side by side.',
    viewMode: 'seated',
  },
  {
    id: 'pool',
    label: 'Pool Table',
    anchor: [POOL_TABLE_POS[0], TABLE_HEIGHT + 0.14, POOL_TABLE_POS[2]],
    description: 'Play top-down 2D physics 8-ball pool on the table.',
    viewMode: 'pool',
  },
];

export const HOTSPOT_BY_ID: Record<HotspotId, HotspotEntry> = Object.fromEntries(
  HOTSPOTS.map((entry) => [entry.id, entry])
) as Record<HotspotId, HotspotEntry>;

export const TOUR_STOP_IDS: HotspotId[] = [
  'laptop',
  'monitor',
  'bookshelf',
  'medals',
  'phone',
  'posters',
];
