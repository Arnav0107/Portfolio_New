export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  recipientName: string;
  details?: string;
  date?: string;
  image?: string;
  url?: string;
  verifyUrl?: string;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'national-buildathon-2026',
    title: 'National Buildathon 2026',
    issuer: 'Unstop (Code Forge / Forge India)',
    recipientName: 'Arnav Bansal',
    details: 'Verified credential with QR code · Team DevGems',
    date: undefined,
    image: undefined,
    url: undefined,
    verifyUrl: undefined,
  },
  {
    id: 'ibm-ai-fundamentals',
    title: 'IBM AI Fundamentals',
    issuer: 'IBM SkillsBuild (Credly)',
    recipientName: 'Arnav Bansal',
    details: 'Credly badge credential',
    date: undefined,
    image: undefined,
    url: undefined,
    verifyUrl: undefined,
  },
  {
    id: 'google-cloud-arcade',
    title: 'Google Cloud Arcade',
    issuer: 'Google Cloud',
    recipientName: 'Arnav Bansal',
    details: 'Perfect score on lab GSP105',
    date: undefined,
    image: undefined,
    url: undefined,
    verifyUrl: undefined,
  },
  {
    id: 'google-cloud-launchpad-apac',
    title: 'Google Cloud Career Launchpad (APAC)',
    issuer: 'Google Cloud',
    recipientName: 'Arnav Bansal',
    details: 'Cloud Engineering track',
    date: undefined,
    image: undefined,
    url: undefined,
    verifyUrl: undefined,
  },
];
