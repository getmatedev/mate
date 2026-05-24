import { defineConfig as defineViteConfig } from 'vite';
import matePlugin from '@getmate/vite-plugin';

export function defineConfig(userConfig = {}) {
  const plugins = userConfig.plugins ?? [];

  return defineViteConfig({
    ...userConfig,
    plugins: [matePlugin(), ...plugins],
  });
}
