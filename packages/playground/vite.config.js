import { defineConfig } from 'vite';
import path from 'path';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

export default defineConfig({
  plugins: [
    cssInjectedByJsPlugin()
  ],
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.js'),
      name: 'Playground',
      fileName: () => `playground.js`,
      formats: ['es'],
    },
    outDir: 'dist',
    rollupOptions: {
      external: ['monaco-editor', '@getmate/mate'],
      output: {
        globals: {},
      },
    },
    emptyOutDir: true,
  },
  optimizeDeps: {
    exclude: ['web-tree-sitter', '@getmate/highlighter'],
  },
});
