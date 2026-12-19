export const FEATURES = {
  seat: true,
  macOS: true,
  github: true,
  music: true,
  shelfSkills: true,
  phoneProfile: true,
  monitorFocus: true,
  skillsBook: true,
  medals: true,
  posters: true,
} as const;

export type FeatureFlags = typeof FEATURES;
