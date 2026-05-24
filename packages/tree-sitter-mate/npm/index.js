const wasmUrl = new URL('./tree-sitter-mate.wasm', import.meta.url);

export function getWasmUrl() {
  return wasmUrl;
}

export async function fetchWasmModule(fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch implementation is required to load tree-sitter-mate.wasm');
  }

  const response = await fetchImpl(wasmUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch tree-sitter-mate.wasm: ${response.status} ${response.statusText}`);
  }

  const bytes = await response.arrayBuffer();
  return WebAssembly.compile(bytes);
}
