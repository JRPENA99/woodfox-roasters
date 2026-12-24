// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // The live address. GitHub Pages redirects the version without "www" here.
  site: 'https://www.woodfoxcoffee.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Old addresses that still work.
  redirects: { '/shop': '/coffee/', '/sourcing': '/why-woodfox/' },
  // Keeps Vite from resolving symlinked/redirected folders to a different path,
  // which silently drops CSS from the build. Harmless everywhere else.
  vite: { resolve: { preserveSymlinks: true } },
});
