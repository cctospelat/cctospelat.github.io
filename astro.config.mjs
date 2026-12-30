// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://cctospelat.github.io',
  // The CSS is small: inlining it saves a render-blocking request.
  build: { inlineStylesheets: 'always' },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'ca', 'en', 'fr'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Self-hosted fonts: no render-blocking request to Google Fonts at runtime.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Sofia Sans',
      cssVariable: '--font-sofia',
      weights: [400, 600, 800],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Sofia Sans Extra Condensed',
      cssVariable: '--font-sofia-condensed',
      weights: [900],
      styles: ['italic'],
      subsets: ['latin'],
      fallbacks: ['Impact', 'sans-serif'],
    },
  ],
});
