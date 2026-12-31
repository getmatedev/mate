const RESERVED_STATIC_KEYS = new Set(['length', 'name', 'prototype']);

export function patchPrototype(currentCtor, nextCtor) {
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

export function patchStatics(currentCtor, nextCtor) {
  const keys = Reflect.ownKeys(nextCtor);

  for (const key of keys) {
    if (RESERVED_STATIC_KEYS.has(String(key))) continue;
    const descriptor = Object.getOwnPropertyDescriptor(nextCtor, key);
    if (!descriptor) continue;
    Object.defineProperty(currentCtor, key, descriptor);
  }
}

export function refreshInstances(tagName, doc = globalThis.document) {
  if (!doc || typeof doc.querySelectorAll !== 'function') {
    return;
  }

  const visitedRoots = new Set();
  const roots = [doc];
  const instances = [];

  while (roots.length > 0) {
    const root = roots.pop();
    if (!root || visitedRoots.has(root)) {
      continue;
    }

    visitedRoots.add(root);
    const rootInstances = root.querySelectorAll(tagName);
    for (const instance of rootInstances) {
      instances.push(instance);
    }

    const hosts = root.querySelectorAll('*');
    for (const host of hosts) {
      if (host?.shadowRoot) {
        roots.push(host.shadowRoot);
      }
    }
  }

  for (const instance of instances) {
    if (typeof instance.requestUpdate === 'function') {
      instance.requestUpdate();
      if (typeof instance.__mateRefreshSnippets === 'function') {
        instance.__mateRefreshSnippets();
      }
      continue;
    }

    if (typeof instance.connectedCallback === 'function') {
      instance.connectedCallback();
    }
  }
}

export function registerOrPatch(tagName, componentClass, api = globalThis.customElements) {
  if (typeof window === 'undefined' || !api) {
    return;
  }

  const currentCtor = api.get(tagName);

  if (!currentCtor) {
    api.define(tagName, componentClass);
    return;
  }

  if (currentCtor === componentClass) {
    return;
  }

  patchPrototype(currentCtor, componentClass);
  patchStatics(currentCtor, componentClass);
  refreshInstances(tagName);
}

export function defineComponent(tagName, componentClass, api = globalThis.customElements) {
  registerOrPatch(tagName, componentClass, api);
}
