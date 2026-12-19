import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { PROFILE } from './src/data/profile';
import { SITE } from './src/data/site';

const hasFigurineGlb = existsSync(resolve(__dirname, 'public/models/figurine.glb'));
const hasHelmetGlb = existsSync(resolve(__dirname, 'public/models/helmet.glb'));
const hasIronManGlb = existsSync(resolve(__dirname, 'public/models/ironman.glb'));

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function seoMetaPlugin(siteUrl: string): Plugin {
  const cleanUrl = siteUrl.replace(/\/+$/, '');
  const ogImageUrl = `${cleanUrl}${SITE.ogImage}`;
  const sameAs = [PROFILE.socials.github, PROFILE.socials.x, PROFILE.socials.linkedin].filter(
    (u): u is string => Boolean(u)
  );
  const personJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    url: `${cleanUrl}/`,
    sameAs,
  });

  const noscriptHtml = `<noscript><div style="max-width:680px;margin:40px auto;padding:24px;font-family:system-ui,sans-serif;background:#1f1b18;color:#f5efe6;border-radius:12px;"><h1>${escapeHtml(
    PROFILE.name
  )}</h1><p>${escapeHtml(SITE.noscriptSummary[0])}</p><p>${escapeHtml(
    SITE.noscriptSummary[1]
  )}</p><p>${escapeHtml(
    SITE.noscriptSummary[2]
  )}</p><p><a href="/list" style="color:#ffb86b;">Open simple HTML portfolio version (/list)</a></p></div></noscript>`;

  const tags: HtmlTagDescriptor[] = [
    { tag: 'meta', attrs: { name: 'description', content: SITE.description }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'canonical', href: `${cleanUrl}/` }, injectTo: 'head' },
    { tag: 'meta', attrs: { name: 'theme-color', content: SITE.themeColor }, injectTo: 'head' },
    { tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }, injectTo: 'head' },
    {
      tag: 'link',
      attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      injectTo: 'head',
    },
    { tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:title', content: SITE.title }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:description', content: SITE.description }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:type', content: 'website' }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:url', content: `${cleanUrl}/` }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:image', content: ogImageUrl }, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: SITE.ogImageAlt }, injectTo: 'head' },
    {
      tag: 'meta',
      attrs: { property: 'og:image:width', content: String(SITE.ogImageWidth) },
      injectTo: 'head',
    },
    {
      tag: 'meta',
      attrs: { property: 'og:image:height', content: String(SITE.ogImageHeight) },
      injectTo: 'head',
    },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
    { tag: 'meta', attrs: { name: 'twitter:title', content: SITE.title }, injectTo: 'head' },
    { tag: 'meta', attrs: { name: 'twitter:description', content: SITE.description }, injectTo: 'head' },
    { tag: 'meta', attrs: { name: 'twitter:image', content: ogImageUrl }, injectTo: 'head' },
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: personJsonLd,
      injectTo: 'head',
    },
  ];

  return {
    name: 'room-portfolio-seo-meta',
    transformIndexHtml(html) {
      const updatedTitle = html.replace(
        /<title>.*?<\/title>/,
        `<title>${escapeHtml(SITE.title)}</title>`
      );
      const withNoscript = updatedTitle.replace('</body>', `  ${noscriptHtml}\n  </body>`);
      return { html: withNoscript, tags };
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = env.VITE_SITE_URL || SITE.url;

  return {
    plugins: [react(), seoMetaPlugin(siteUrl)],
    define: {
      __HAS_FIGURINE_GLB__: JSON.stringify(hasFigurineGlb),
      __HAS_HELMET_GLB__: JSON.stringify(hasHelmetGlb),
      __HAS_IRONMAN_GLB__: JSON.stringify(hasIronManGlb),
    },
  };
});
