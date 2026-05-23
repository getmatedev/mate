import { Mate } from '@getmate/mate';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'node:url';

export default function matePlugin(pluginOptions = {}) {
  const projectShadowMode = normalizeShadowMode(pluginOptions.shadow);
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
      const sourceWithShadowConfig = applyProjectShadowMode(code, projectShadowMode);
      const output = compile(sourceWithShadowConfig, filename);
      const runtimeOutput = rewriteCompiledComponent(output);

      return {
        code: runtimeOutput,
        map: null,
      };
    },
  };
}

export function applyProjectShadowMode(source, shadowMode) {
  if (!shadowMode) {
    return source;
  }

  return `<!-- mate:shadow=${shadowMode} -->\n${source}`;
}

export function normalizeShadowMode(mode) {
  if (typeof mode !== 'string') {
    return 'none';
  }

  const normalizedMode = mode.trim().toLowerCase();
  if (normalizedMode === 'open' || normalizedMode === 'closed' || normalizedMode === 'none') {
    return normalizedMode;
  }

  return 'none';
}

export function rewriteCompiledComponent(code) {
  const normalizedCode = rewriteMateComponentReferences(code);
  const definePattern = /customElements\.define\('([^']+)',\s*([A-Za-z_$][\w$]*)\);?/;
  const defineMatch = normalizedCode.match(definePattern);

  if (!defineMatch) {
    return normalizedCode;
  }

  const [, rawTagName, className] = defineMatch;
  const tagName = normalizeCustomElementTag(rawTagName);
  const withoutDefine = normalizedCode.replace(definePattern, '').trimEnd();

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

function rewriteMateComponentReferences(code) {
  const componentAliasToTag = new Map();
  const namedImportPattern = /import\s+\{([^}]+)\}\s+from\s+['\"]([^'\"]+\.mate)['\"];?/g;

  const codeWithSideEffectImports = code.replace(namedImportPattern, (_, importSpec, importPath) => {
    const fileName = path.basename(importPath, '.mate');
    const tagName = normalizeCustomElementTag(fileName);
    const imports = importSpec
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);

    for (const entry of imports) {
      const aliasMatch = entry.match(/^([A-Z][A-Za-z0-9_]*)(?:\s+as\s+([A-Z][A-Za-z0-9_]*))?$/);
      if (!aliasMatch) {
        continue;
      }

      const [, originalName, aliasName] = aliasMatch;
      componentAliasToTag.set(aliasName ?? originalName, tagName);
    }

    return `import '${importPath}';`;
  });

  if (componentAliasToTag.size === 0) {
    return codeWithSideEffectImports;
  }

  let rewritten = codeWithSideEffectImports;
  for (const [aliasName, tagName] of componentAliasToTag) {
    const selfClosingTag = new RegExp(`<${aliasName}\\s*\\/>`, 'g');
    const pairedTag = new RegExp(`<${aliasName}>(.*?)<\\/${aliasName}>`, 'gs');
    rewritten = rewritten.replace(selfClosingTag, `<${tagName}></${tagName}>`);
    rewritten = rewritten.replace(pairedTag, `<${tagName}>$1</${tagName}>`);
  }

  return rewritten;
}

function normalizeCustomElementTag(tagName) {
  if (tagName.includes('-')) {
    return tagName;
  }

  return `m-${tagName}`;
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
