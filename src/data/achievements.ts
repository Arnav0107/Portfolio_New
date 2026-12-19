export interface AchievementItem {
  id: string;
  title: string;
  org: string;
  kind: 'rank' | 'participation' | 'leadership' | 'in-progress';
  description: string;
  date?: string;
  projectId?: string;
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'cleanverse-rebind',
    title: '17th Overall Worldwide — Cleanverse "Trusted Assets" Hackathon (RWA Track)',
    org: 'Cleanverse',
    kind: 'rank',
    projectId: 'rebind',
    description:
      'Placed 17th overall worldwide with ReBind, on-chain recovery infrastructure for compliance-restricted real-world assets.',
  },
  {
    id: 'national-buildathon-2026',
    title: '11th (Idea) & 19th (Development) — National Buildathon 2026',
    org: 'Code Forge / Forge India via Unstop · Team DevGems (IIIT Nagpur)',
    kind: 'rank',
    description:
      'Ranked 11th out of 400+ teams in Idea Submission and 19th in Development Submission.',
  },
  {
    id: 'hackathon-selections',
    title: 'Selected & Participated Across 7 National and Campus Hackathons',
    org: 'SIH 2026 · CodeForge 2026 · HH Goa 2026 · Vikasit Nagpur · IDBI Innovate 2026 · Technex \'25 (IIT BHU) · Hack2Skill Ideathon',
    kind: 'participation',
    description:
      'Built and shipped entries across Smart India Hackathon 2026, CodeForge 2026, HH Goa 2026, Vikasit Nagpur, IDBI Innovate 2026, Technex \'25 at IIT BHU, and the Hack2Skill Ideathon.',
  },
  {
    id: 'leadership-community',
    title: 'Web3 Lead of IIIT Nagpur & Campus Systems Community',
    org: 'IIIT Nagpur · CRISPR · Tridhara',
    kind: 'leadership',
    description:
      'Serving as Web3 lead of IIIT Nagpur, organized a Web3 workshop and Tridhara, active in campus systems club CRISPR, and explored founding a student space-tech club.',
  },
  {
    id: 'upcoming-initiatives',
    title: 'Organizing "Information Asymmetry" Hackathon & Turbin3 Application',
    org: 'IIIT Nagpur · Turbin3 Solana Builder Program',
    kind: 'in-progress',
    description:
      'Currently organizing a hybrid AI + Web3 hackathon themed "Information Asymmetry" and applying to the Turbin3 Solana builder program.',
  },
];
