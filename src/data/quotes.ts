export interface QuotePosterItem {
  id: string;
  headline: string;
  caption: string;
  imageSrc?: string;
  accent?: 'terracotta' | 'sage';
}

export const FEATURED_QUOTE: QuotePosterItem = {
  id: 'poster-featured',
  headline: 'If you can see it in your mind, you can hold it in your hand',
  caption: 'VISION  •  EXECUTION',
  imageSrc: '/posters/poster-featured.jpg',
};

export const GRID_QUOTES: QuotePosterItem[] = [
  {
    id: 'poster-1',
    headline: 'Little steps build big dreams.',
    caption: 'PROGRESS IS STILL PROGRESS',
    imageSrc: '/posters/poster-1.jpg',
  },
  {
    id: 'poster-2',
    headline: 'Discipline',
    caption: "TODAY'S DISCIPLINE, TOMORROW'S FREEDOM",
    imageSrc: '/posters/poster-2.jpg',
  },
  {
    id: 'poster-3',
    headline: "I CAN'T GIVE UP",
    caption: 'STAY THE COURSE',
    imageSrc: '/posters/poster-3.jpg',
  },
  {
    id: 'poster-4',
    headline: "You don't need more time, you need more focus",
    caption: 'DEEP WORK',
    imageSrc: '/posters/poster-4.jpg',
  },
  {
    id: 'poster-5',
    headline: 'I can do this all day',
    caption: 'ENDURANCE',
    imageSrc: '/posters/poster-5.jpg',
  },
  {
    id: 'poster-6',
    headline: 'Break it, fix it, ship it.',
    caption: 'ARNAV BANSAL  •  README',
    accent: 'terracotta',
  },
];

export function getAllQuotePosters(): QuotePosterItem[] {
  return [FEATURED_QUOTE, ...GRID_QUOTES.slice(0, 6)];
}
