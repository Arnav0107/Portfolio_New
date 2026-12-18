export interface QuoteItem {
  headline: string;
  caption: string;
  accent: 'terracotta' | 'sage';
}

export const FEATURED_QUOTE: QuoteItem = {
  headline: 'Build in public. Ship every day.',
  caption: 'FIELD NOTES  •  STUDIO LOG',
  accent: 'terracotta',
};

export const GRID_QUOTES: QuoteItem[] = [
  {
    headline: "Don't trust. Verify.",
    caption: 'ENGINEERING  •  01',
    accent: 'terracotta',
  },
  {
    headline: "gm. Let's build.",
    caption: 'MORNING RITUAL  •  02',
    accent: 'sage',
  },
  {
    headline: 'Stay curious.',
    caption: 'MINDSET  •  03',
    accent: 'terracotta',
  },
  {
    headline: 'One commit at a time.',
    caption: 'MOMENTUM  •  04',
    accent: 'sage',
  },
  {
    headline: 'Ship it.',
    caption: 'EXECUTION  •  05',
    accent: 'terracotta',
  },
  {
    headline: 'Make it work, then make it right.',
    caption: 'CRAFT  •  06',
    accent: 'sage',
  },
];
