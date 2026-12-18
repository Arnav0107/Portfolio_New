// TODO(kanak): Replace with your real certificates and credential URLs.
export interface CertificateItem {
  title: string;
  issuer: string;
  date: string;
  image: string;
  url: string;
}

export const CERTIFICATES: CertificateItem[] = [
  {
    title: 'Cloud Architecture Associate (Placeholder)',
    issuer: 'Cloud Provider Institute',
    date: '2026',
    image: '/covers/cover-1.svg',
    url: 'https://example.com/cert-1',
  },
  {
    title: 'Interactive WebGL & Shaders (Placeholder)',
    issuer: 'Graphics Academy',
    date: '2025',
    image: '/covers/cover-2.svg',
    url: 'https://example.com/cert-2',
  },
  {
    title: 'Distributed Systems Foundations (Placeholder)',
    issuer: 'Systems Guild',
    date: '2024',
    image: '/covers/cover-3.svg',
    url: 'https://example.com/cert-3',
  },
];
