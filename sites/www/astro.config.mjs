import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://data-doodles.com',
  // Every page's address ends in a slash; the router in infra/ redirects the ones that don't.
  trailingSlash: 'always',
  // Styles stay in files, so the pages' security policy can forbid inline ones.
  build: { inlineStylesheets: 'never' },
});
