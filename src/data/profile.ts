export interface ProfileNowItem {
  label: string;
  text: string;
}

export interface ProfileData {
  name: string;
  tagline: string;
  headline: string;
  bio: string;
  location: string;
  education: string;
  status: string;
  photo: string;
  socials: {
    github: string;
    x?: string;
    linkedin?: string;
    email?: string;
  };
  resumeUrl?: string;
  now: ProfileNowItem[];
  headlineStats: string[];
}

export const PROFILE: ProfileData = {
  name: 'Arnav Bansal',
  tagline: 'Shipping hackathon projects, one verifiable commit at a time.',
  headline: 'CSE @ IIIT Nagpur · Web3 lead · Solana, Rust, agentic AI, MERN',
  bio: 'I am a second-year CSE student at IIIT Nagpur and Web3 lead of the college. I build full-stack applications (MERN, Next.js, FastAPI) across Web3 and agentic AI, and I am currently moving my Web3 work toward Solana. I participate actively in hackathons, contribute to open source, and solve problems daily on LeetCode and Codeforces while looking for internships at product and AI-focused companies.',
  location: 'India',
  education: 'Second-year CSE student, IIIT Nagpur',
  status: 'Looking for internships at product and AI-focused companies',
  photo: '/profile.jpg',
  socials: {
    github: 'https://github.com/Arnav0107',
    x: 'https://x.com/ArnavBansal2907',
    linkedin: 'https://www.linkedin.com/in/arnav-bansal-b42080380/',
    email: 'mailto:arnavbansal.edu@gmail.com',
  },
  resumeUrl: undefined,
  now: [
    { label: 'Building', text: 'IIIT Nagpur alumni portal with my team' },
    { label: 'Learning', text: 'Solana + Anchor, async Rust (tokio)' },
    { label: 'Contributing', text: 'OpenOrigin and OpenVerifiableLLM' },
    {
      label: 'Thinking about',
      text: 'how to make AI models and datasets provably trustworthy',
    },
  ],
  headlineStats: [
    '17th worldwide, Cleanverse RWA',
    '11th of 400+ teams, National Buildathon 2026',
  ],
};
