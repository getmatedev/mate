import test from 'node:test';
import assert from 'node:assert/strict';
import { registerOrPatch, refreshInstances } from '../runtime.js';

class BaseComponent {
  render() {
    return 'base';
  }
}

test('refreshInstances invalidates snippet consumers after scheduling the owner', () => {
  const calls = [];
  const owner = {
    requestUpdate() { calls.push('owner'); },
    __mateRefreshSnippets() { calls.push('consumers'); },
  };
  refreshInstances('x-owner', {
    querySelectorAll(selector) { return selector === 'x-owner' ? [owner] : []; },
  });
  assert.deepEqual(calls, ['owner', 'consumers']);
});

test('registerOrPatch defines component when tag is unknown', () => {
  const calls = [];
  const api = {
    get() {
      return undefined;
    },
    define(tag, ctor) {
      calls.push({ tag, ctor });
    },
  };

  global.window = {};
  registerOrPatch('x-base', BaseComponent, api);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].tag, 'x-base');
  assert.equal(calls[0].ctor, BaseComponent);
  delete global.window;
});

test('registerOrPatch patches existing constructor without redefining', () => {
  class CurrentComponent {
    render() {
      return 'current';
    }
  }

  class NextComponent {
    static get properties() {
      return { label: { type: String } };
    }

    render() {
      return 'patched';
    }
  }

  let defineCount = 0;
  const instances = [{
    updates: 0,
    requestUpdate() {
      this.updates += 1;
    },
  }];

  const api = {
    get() {
      return CurrentComponent;
    },
    define() {
      defineCount += 1;
    },
  };

  const previousDocument = global.document;
  global.document = {
    querySelectorAll() {
      return instances;
    },
  };
  global.window = {};

  registerOrPatch('x-base', NextComponent, api);

  const patchedInstance = new CurrentComponent();
  assert.equal(patchedInstance.render(), 'patched');
  assert.deepEqual(CurrentComponent.properties, { label: { type: String } });
  assert.equal(defineCount, 0);
  assert.equal(instances[0].updates, 1);

  global.document = previousDocument;
  delete global.window;
});

test('registerOrPatch no-ops when no browser globals are available', () => {
  const api = {
    get() {
      throw new Error('should not be called');
    },
    define() {
      throw new Error('should not be called');
    },
  };

  registerOrPatch('x-base', BaseComponent, api);
});

test('registerOrPatch refreshes instances inside shadow roots', () => {
  class CurrentComponent {
    render() {
      return 'current';
    }
  }

  class NextComponent {
    render() {
      return 'next';
    }
  }

  const nestedInstance = {
    updates: 0,
    requestUpdate() {
      this.updates += 1;
    },
  };

  const shadowRoot = {
    querySelectorAll(selector) {
      if (selector === 'x-base') return [nestedInstance];
      if (selector === '*') return [];
      return [];
    },
  };

  const host = { shadowRoot };
  const previousDocument = global.document;
  global.document = {
    querySelectorAll(selector) {
      if (selector === 'x-base') return [];
      if (selector === '*') return [host];
      return [];
    },
  };
  global.window = {};

  const api = {
    get() {
      return CurrentComponent;
    },
    define() {},
  };

  registerOrPatch('x-base', NextComponent, api);

  assert.equal(nestedInstance.updates, 1);

  global.document = previousDocument;
  delete global.window;
});

test('registerOrPatch refreshes light DOM instances when host has no shadow root', () => {
  class CurrentComponent {
    render() {
      return 'current';
    }
  }

  class NextComponent {
    render() {
      return 'next';
    }
  }

  const instance = {
    updates: 0,
    requestUpdate() {
      this.updates += 1;
    },
  };

  const previousDocument = global.document;
  global.document = {
    querySelectorAll(selector) {
      if (selector === 'x-base') return [instance];
      if (selector === '*') return [{ shadowRoot: null }];
      return [];
    },
  };
  global.window = {};

  const api = {
    get() {
      return CurrentComponent;
    },
    define() {},
  };

  registerOrPatch('x-base', NextComponent, api);

  assert.equal(instance.updates, 1);

  global.document = previousDocument;
  delete global.window;
});
