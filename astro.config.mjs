import { defineConfig } from 'astro/config';
import partytown from '@astrojs/partytown';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://1mku.dev',

  integrations: [
      partytown({
          config: {
              forward: ['dataLayer.push'],
          },
      }),
      sitemap({
          filter: (page) =>
              !/^\/(draft|projects)\//.test(new URL(page).pathname),
      }),
  ],

  vite: { plugins: [tailwindcss()] },
  adapter: cloudflare(),
});