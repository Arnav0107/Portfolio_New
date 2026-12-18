// TODO(kanak): Replace placeholder profile fields with your real bio, photo, and links.
export interface ProfileData {
  name: string;
  tagline: string;
  bio: string;
  photo: string;
  socials: {
    github: string;
    linkedin: string;
    x: string;
    email: string;
  };
  resumeUrl: string;
}

export const PROFILE: ProfileData = {
  name: 'Kanak (Placeholder)',
  tagline: 'Full-Stack & Creative 3D Engineer',
  bio: 'Building interactive web worlds, developer tools, and fast full-stack products. Replace this placeholder bio in src/data/profile.ts.',
  photo: '/covers/cover-1.svg',
  socials: {
    github: 'https://github.com/octocat',
    linkedin: 'https://linkedin.com/in/placeholder',
    x: 'https://x.com/placeholder',
    email: 'mailto:hello@example.com',
  },
  resumeUrl: '#resume-placeholder',
};
