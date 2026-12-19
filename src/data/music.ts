export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  cover: string;
  src: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'back-in-black',
    title: 'Back In Black (Instrumental)',
    artist: 'AC/DC',
    cover: '/covers/cover-1.svg',
    src: '/audio/back-in-black.mp3',
  },
  {
    id: 'kaafi-hai-na',
    title: 'Kaafi Hai Na (Unplugged)',
    artist: 'Musafir Cafe',
    cover: '/covers/cover-2.svg',
    src: '/audio/kaafi-hai-na.mp3',
  },
  {
    id: 'lofi-relaxing',
    title: 'Lofi Relaxing',
    artist: 'Velario Music',
    cover: '/covers/cover-3.svg',
    src: '/audio/lofi-relaxing.mp3',
  },
];
