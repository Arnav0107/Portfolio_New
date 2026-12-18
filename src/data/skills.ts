// TODO(kanak): Replace with your real skill groups and proficiency levels (0-100).
export interface SkillItem {
  name: string;
  level: number;
}

export interface SkillGroup {
  name: string;
  items: SkillItem[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'Frontend & 3D',
    items: [
      { name: 'TypeScript', level: 92 },
      { name: 'React', level: 90 },
      { name: 'Three.js', level: 84 },
    ],
  },
  {
    name: 'Backend & Infra',
    items: [
      { name: 'Node.js', level: 86 },
      { name: 'PostgreSQL', level: 80 },
      { name: 'Docker', level: 78 },
    ],
  },
  {
    name: 'Craft & Tools',
    items: [
      { name: 'WebGL / GLSL', level: 76 },
      { name: 'Git / CI', level: 88 },
      { name: 'Figma', level: 74 },
    ],
  },
];

// Single flat list used to label bookshelf spines cleanly
export const SHELF_BOOK_SKILLS: string[] = SKILL_GROUPS.flatMap((g) =>
  g.items.map((item) => item.name)
);
