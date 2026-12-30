import { defineConfig } from 'vite';
import matePlugin from '@getmate/vite-plugin';

export default defineConfig({
  plugins: [matePlugin({ shadow: process.env.MATE_TEST_SHADOW || undefined })],
});
