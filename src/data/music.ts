// TODO(kanak): Replace with your own audio tracks in public/audio/ and covers in public/covers/.
export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  cover: string;
  src: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'track-1',
    title: 'Evening Lamps (Placeholder)',
    artist: 'Kanak Lo-Fi',
    cover: '/covers/cover-1.svg',
    src: '/audio/track-1.wav',
  },
  {
    id: 'track-2',
    title: 'Midnight Commit (Placeholder)',
    artist: 'Kanak Synth',
    cover: '/covers/cover-2.svg',
    src: '/audio/track-2.wav',
  },
  {
    id: 'track-3',
    title: 'Warm Felt Break (Placeholder)',
    artist: 'Kanak Beats',
    cover: '/covers/cover-3.svg',
    src: '/audio/track-3.wav',
  },
];
