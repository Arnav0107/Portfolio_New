export const FEATURES = {
  seat: true,
  macOS: true,
  github: true,
  music: true,
  shelfSkills: true,
  phoneProfile: true,
  monitorFocus: true,
} as const;

export type FeatureFlags = typeof FEATURES;
