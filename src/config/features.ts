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
  intro: true,
  hints: true,
  tour: true,
  miniBar: true,
  listView: true,
} as const;

export type FeatureFlags = typeof FEATURES;
