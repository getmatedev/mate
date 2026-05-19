import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: './src/index.ts',
      name: 'playground-addon',
      formats: ['esm'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        '@storybook/react',
        '@storybook/preview-api',
        '@storybook/manager-api',
      ],
    },
    outDir: 'dist',
  },
});
