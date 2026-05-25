import { join, resolve } from "path"
import fs from "fs"

export const mateDevReload = async () => {
  return {
    name: 'mate-dev-reload',
    configureServer(server) {
      const wasmPath = resolve(__dirname, '../../packages/compiler/dev/wasm/mate.wasm');
      const projectRoot = resolve(__dirname, '..');

      fs.watchFile(wasmPath, { interval: 300 }, () => {
        console.log('[📦] mate.wasm changed – invalidating .mate modules');

        const mateFiles = findFilesRecursive(projectRoot, file => file.endsWith('.mate'));
        console.log(`[📦] Found ${mateFiles.length} .mate files`);

        for (const file of mateFiles) {
          const mods = server.moduleGraph.getModulesByFile(file);
          if (mods) {
            for (const mod of mods) {
              console.log(`[♻️] Invalidating ${mod.id}`);
              server.moduleGraph.invalidateModule(mod);
            }
          }
        }

        server.ws.send({
          type: 'full-reload',
          path: '*',
        });
      });
    },
  };
};

function findFilesRecursive(dir: string, matchFn: (file: string) => boolean, results: string[] = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      findFilesRecursive(fullPath, matchFn, results);
    } else if (matchFn(fullPath)) {
      results.push(fullPath);
    }
  }

  return results;
}
