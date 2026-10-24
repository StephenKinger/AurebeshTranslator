import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset URLs also support hosting in a subdirectory (GitHub Pages).
  base: './',
  plugins: [react()],
  css: {
    postcss: {
      plugins: [{
        postcssPlugin: 'local-theme-fonts',
        AtRule: {
          import(rule) {
            // Bootswatch imports Google Fonts by default; keep the site self-contained.
            if (rule.params.includes('fonts.googleapis.com')) rule.remove();
          },
        },
      }],
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.{js,jsx}', 'api/test/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/app/**/*.{js,jsx}', 'api/src/*.js'],
      exclude: ['src/app/index.jsx'],
      thresholds: { statements: 90, branches: 80, functions: 90, lines: 90 },
    },
  },
});
