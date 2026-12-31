const __mateSnippetRuntime = (() => {
  const protocol = globalThis.Symbol.for('mate.snippet.v1');
  const contextKey = globalThis.Symbol.for('mate.snippet.context.v1');

  function context(host) {
    if (host[contextKey]) return host[contextKey];
    const state = {
      host,
      named: new globalThis.Map(),
      handlers: new globalThis.WeakMap(),
      consumers: new globalThis.Set(),
      sources: new globalThis.Set(),
      next: null,
      disconnected: false,
      hostConnected() {
        if (this.disconnected) host.requestUpdate();
        this.disconnected = false;
      },
      hostDisconnected() {
        this.disconnected = true;
        for (const owner of this.sources) context(owner).consumers.delete(host);
        this.sources.clear();
        this.next = null;
      },
    };
    globalThis.Object.defineProperty(host, contextKey, { value: state });
    host.addController(state);
    return state;
  }

  function create(owner, arity, render) {
    context(owner);
    return globalThis.Object.freeze({
      [protocol]: true, owner, render,
      get arity() { return typeof arity === 'function' ? arity() : arity; },
    });
  }

  function invalidate(host) {
    const state = context(host);
    for (const consumer of [...state.consumers]) {
      if (consumer.isConnected) consumer.requestUpdate();
      else state.consumers.delete(consumer);
    }
  }

  return {
    create,
    invalidate,
    named(owner, name, arity, render) {
      const cache = context(owner).named;
      if (!cache.has(name)) cache.set(name, create(owner, arity, render));
      return cache.get(name);
    },
    begin(host) {
      context(host).next = new globalThis.Set();
    },
    end(host) {
      const state = context(host);
      const next = host.isConnected && state.next ? state.next : new globalThis.Set();
      for (const owner of state.sources) {
        if (!next.has(owner)) context(owner).consumers.delete(host);
      }
      for (const owner of next) context(owner).consumers.add(host);
      state.sources = next;
      state.next = null;
    },
    invoke(consumer, value, getArguments, optional, location) {
      if (optional && value == null) return null;
      const args = getArguments();
      if (!value || value[protocol] !== true || typeof value.render !== 'function') {
        throw new globalThis.TypeError(`${location}: expected a Mate snippet value`);
      }
      const arity = value.arity;
      if (arity !== args.length) {
        throw new globalThis.TypeError(`${location}: expected ${arity} argument(s), received ${args.length}`);
      }
      if (consumer !== value.owner && consumer.isConnected) context(consumer).next?.add(value.owner);
      return value.render(consumer, ...args);
    },
    changed(host, changes) {
      // Consumer invalidation alone must not feed back into the producer graph.
      if (changes.size === 0) return;
      invalidate(host);
    },
    bind(owner, handler) {
      if (typeof handler !== 'function') return handler;
      const cache = context(owner).handlers;
      if (!cache.has(handler)) cache.set(handler, handler.bind(owner));
      return cache.get(handler);
    },
  };
})();
