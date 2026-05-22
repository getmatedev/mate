import { Mate } from '@getmate/mate';
import path from 'path';
import fs from 'fs';

export default function matePlugin() {
  const runtimeVirtualId = 'virtual:mate-runtime';
  const resolvedRuntimeVirtualId = '\0virtual:mate-runtime';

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

      return `
const RESERVED_STATIC_KEYS = new Set(['length', 'name', 'prototype']);

function patchPrototype(currentCtor, nextCtor) {
  const currentPrototype = currentCtor.prototype;
  const nextPrototype = nextCtor.prototype;
  const keys = Reflect.ownKeys(nextPrototype);

  for (const key of keys) {
    if (key === 'constructor') continue;
    const descriptor = Object.getOwnPropertyDescriptor(nextPrototype, key);
    if (!descriptor) continue;
    Object.defineProperty(currentPrototype, key, descriptor);
  }
}

function patchStatics(currentCtor, nextCtor) {
  const keys = Reflect.ownKeys(nextCtor);

  for (const key of keys) {
    if (RESERVED_STATIC_KEYS.has(String(key))) continue;
    const descriptor = Object.getOwnPropertyDescriptor(nextCtor, key);
    if (!descriptor) continue;
    Object.defineProperty(currentCtor, key, descriptor);
  }
}

function refreshInstances(tagName) {
  if (typeof document === 'undefined') return;
  const instances = document.querySelectorAll(tagName);

  for (const instance of instances) {
    if (typeof instance.requestUpdate === 'function') {
      instance.requestUpdate();
      continue;
    }

    if (typeof instance.connectedCallback === 'function') {
      instance.connectedCallback();
    }
  }
}

export function registerOrPatch(tagName, componentClass) {
  if (typeof window === 'undefined' || typeof customElements === 'undefined') {
    return;
  }

  const currentCtor = customElements.get(tagName);

  if (!currentCtor) {
    customElements.define(tagName, componentClass);
    return;
  }

  if (currentCtor === componentClass) {
    return;
  }

  patchPrototype(currentCtor, componentClass);
  patchStatics(currentCtor, componentClass);
  refreshInstances(tagName);
}

export function defineComponent(tagName, componentClass) {
  registerOrPatch(tagName, componentClass);
}
      `;
    },
    async transform(code, id) {
      if (!id.endsWith('.mate')) return;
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
export { ${className} as componentClass };

import { defineComponent } from 'virtual:mate-runtime';
defineComponent(tagName, componentClass);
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
