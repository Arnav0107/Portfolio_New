import { PROFILE } from './profile';

function readSiteUrl(): string {
  const fromImportMeta =
    typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL
      : undefined;
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const fromProcess = proc?.env?.VITE_SITE_URL;
  return (fromImportMeta || fromProcess || 'https://arnavbansal-eight.vercel.app').replace(
    /\/+$/,
    ''
  );
}

export const SITE_URL = readSiteUrl();

export const SITE = {
  url: SITE_URL,
  title: `${PROFILE.name} | Web3 + AI builder`,
  shortName: PROFILE.name,
  description: PROFILE.tagline,
  themeColor: '#2B2724',
  backgroundColor: '#191614',
  ogImage: '/og-image.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: `Isometric 3D developer workspace portfolio of ${PROFILE.name}`,
  noscriptSummary: [
    `${PROFILE.name} — ${PROFILE.headline}.`,
    PROFILE.tagline,
    PROFILE.status,
  ],
  intro: {
    enterLabel: 'Click to enter',
    tourLabel: 'Take the tour',
    simpleLabel: 'Simple version',
    skipLabel: 'Skip',
    soundOnLabel: 'Sound: On',
    soundOffLabel: 'Sound: Off',
    loadingLabel: 'Warming up the room...',
    webglUnavailableTitle: 'Interactive 3D room is unavailable',
    webglUnavailableBody:
      'WebGL could not be initialized on this browser or device. Open the fast simple version to browse all projects, skills, and links.',
    openSimpleButton: 'Open simple version',
  },
  hints: {
    explorePrompt: 'Click objects to explore',
  },
  lowPowerBanner: {
    label: 'Switch to simple version',
    detail: 'Prefer a lightweight view?',
    dismissLabel: 'Dismiss',
  },
  tour: {
    backLabel: 'Back',
    nextLabel: 'Next',
    openLabel: 'Open it',
    exitLabel: 'Exit tour',
  },
  miniBar: {
    resumeLabel: 'Resume',
    contactLabel: 'Contact',
    copyEmailLabel: 'Copy email',
    copiedEmailLabel: 'Copied!',
    listLabel: 'Simple view',
    soundMuteLabel: 'Mute',
    soundUnmuteLabel: 'Sound',
    moreLabel: 'More',
    showHintsLabel: 'Show hints',
    hideHintsLabel: 'Hide hints',
    takeTourLabel: 'Take the tour',
    replayIntroLabel: 'Replay intro',
  },
  listPage: {
    enterRoomLabel: 'Enter the 3D room',
    skipToContentLabel: 'Skip to content',
    featuredHeading: 'Featured Projects',
    moreProjectsLabel: 'More Projects',
    aboutHeading: 'About',
    nowHeading: 'Right Now',
    skillsHeading: 'Skills',
    achievementsHeading: 'Achievements',
    openSourceHeading: 'Open Source',
    certificatesHeading: 'Certificates',
    contactHeading: 'Contact',
    learningBadge: 'Learning',
    verifiedUnstopBadge: 'Verified on Unstop',
  },
} as const;
