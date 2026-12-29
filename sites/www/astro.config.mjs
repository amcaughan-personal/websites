import { defineConfig } from 'astro/config';

export default defineConfig({
  // The feed needs full addresses. CI sets this to wherever the site is really served.
  site: process.env.SITE_URL || 'http://localhost:4321',
  // Every page's address ends in a slash; the router in infra/ redirects the ones that don't.
  trailingSlash: 'always',
  // Styles stay in files, so the pages' security policy can forbid inline ones.
  build: { inlineStylesheets: 'never' },
});
