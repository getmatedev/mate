import { Mate } from '@getmate/mate';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'node:url';

export default function matePlugin() {
  const runtimeVirtualId = 'virtual:mate-runtime';
  const resolvedRuntimeVirtualId = '\0virtual:mate-runtime';
  const runtimeModulePath = fileURLToPath(new URL('./runtime.js', import.meta.url));

  return {
    name: 'vite:mate',
    resolveId(id) {
      if (id === runtimeVirtualId) {
        return resolvedRuntimeVirtualId;
      }
    },
    load(id) {
      if (id !== resolvedRuntimeVirtualId) {
        return;
      }

      return `export { defineComponent, registerOrPatch } from ${JSON.stringify(runtimeModulePath)};`;
    },
    async transform(code, id) {
      if (!id.endsWith('.mate')) return;

      if (code.includes("virtual:mate-runtime")) {
        return {
          code,
          map: null,
        };
      }

      const { compile } = await Mate();

      const filename = id.split('/').pop().replace('.mate', '');
      const output = compile(code, filename);
      const runtimeOutput = rewriteCompiledComponent(output);

      return {
        code: runtimeOutput,
        map: null,
      };
    },
  };
}

export function rewriteCompiledComponent(code) {
  const definePattern = /customElements\.define\('([^']+)',\s*([A-Za-z_$][\w$]*)\);?/;
  const defineMatch = code.match(definePattern);

  if (!defineMatch) {
    return code;
  }

  const [, tagName, className] = defineMatch;
  const withoutDefine = code.replace(definePattern, '').trimEnd();

  return `${withoutDefine}

export const tagName = '${tagName}';
export const componentClass = ${className};

import { defineComponent } from 'virtual:mate-runtime';
defineComponent(tagName, ${className});

if (import.meta.hot) {
  import.meta.hot.accept((nextModule) => {
    if (!nextModule?.componentClass) {
      return;
    }

    defineComponent(tagName, nextModule.componentClass);
  });
}
`;
}

function findFilesRecursive(dir, matchFn, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findFilesRecursive(fullPath, matchFn, results);
    } else if (matchFn(fullPath)) {
      results.push(fullPath);
    }
  }

  return results;
}
