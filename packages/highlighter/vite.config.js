import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  plugins: [
    {
      name: 'default-entrypoint',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/') {
            req.url = '/scripts/get-captures-browser.html';
          }
          next();
        });
      }
    }
  ],
  optimizeDeps: {
    exclude: ['web-tree-sitter'],
  },
});
