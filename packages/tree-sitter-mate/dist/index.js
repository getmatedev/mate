const wasmUrl = new URL('./artifacts/tree-sitter-mate.wasm', import.meta.url);
const highlightsQueryUrl = new URL('./artifacts/queries/highlights.scm', import.meta.url);
const injectionsQueryUrl = new URL('./artifacts/queries/injections.scm', import.meta.url);

let parserInitPromise;
let mateLanguagePromise;
let parserPromise;
let highlightsQueryPromise;
let injectionsQueryPromise;
let jsLanguagePromise;
let jsHighlightsQueryTextPromise;

function normalizeWasmSource(input = wasmUrl) {
  return input;
}

async function loadTreeSitter() {
  return import('web-tree-sitter');
}

async function loadText(url) {
  if (url.protocol === 'file:' && typeof process !== 'undefined' && process.versions?.node) {
    const { readFile } = await import('node:fs/promises');
    return readFile(url, 'utf8');
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load query file: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

function isNodeRuntime() {
  return typeof process !== 'undefined' && process.versions?.node;
}

async function resolveNodeAsset(specifier) {
  if (!isNodeRuntime()) {
    throw new Error(`Cannot resolve ${specifier} outside Node runtime`);
  }

  const { createRequire } = await import('node:module');
  const { pathToFileURL } = await import('node:url');
  const require = createRequire(import.meta.url);
  return pathToFileURL(require.resolve(specifier));
}

async function loadHighlightsQuery() {
  highlightsQueryPromise ??= (async () => {
    const { Query } = await loadTreeSitter();
    const { language } = await createMateParser();
    const queryText = await loadText(highlightsQueryUrl);
    return new Query(language, queryText);
  })();

  return highlightsQueryPromise;
}

async function loadInjectionsQuery() {
  injectionsQueryPromise ??= (async () => {
    const { Query } = await loadTreeSitter();
    const { language } = await createMateParser();
    const queryText = await loadText(injectionsQueryUrl);
    return new Query(language, queryText);
  })();

  return injectionsQueryPromise;
}

async function loadJavaScriptLanguage(options = {}) {
  if (options.javascriptLanguage) {
    return options.javascriptLanguage;
  }

  if (options.javascriptWasm) {
    const { Language } = await loadTreeSitter();
    return Language.load(normalizeWasmSource(options.javascriptWasm));
  }

  jsLanguagePromise ??= (async () => {
    const { Language } = await loadTreeSitter();
    const jsWasmUrl = await resolveNodeAsset('tree-sitter-javascript/tree-sitter-javascript.wasm');
    return Language.load(jsWasmUrl);
  })();

  return jsLanguagePromise;
}

async function loadJavaScriptHighlightsQueryText(options = {}) {
  if (options.javascriptHighlightsQuery) {
    return options.javascriptHighlightsQuery;
  }

  jsHighlightsQueryTextPromise ??= (async () => {
    const jsHighlightsUrl = await resolveNodeAsset('tree-sitter-javascript/queries/highlights.scm');
    return loadText(jsHighlightsUrl);
  })();

  return jsHighlightsQueryTextPromise;
}

async function initTreeSitter() {
  const { Parser } = await loadTreeSitter();
  parserInitPromise ??= Parser.init();
  await parserInitPromise;
  return Parser;
}

async function loadMateLanguage({ wasm = wasmUrl } = {}) {
  if (wasm === wasmUrl) {
    mateLanguagePromise ??= (async () => {
      const { Language } = await loadTreeSitter();
      return Language.load(normalizeWasmSource(wasm));
    })();
    return mateLanguagePromise;
  }

  const { Language } = await loadTreeSitter();
  return Language.load(normalizeWasmSource(wasm));
}

async function createMateParser({ wasm = wasmUrl, language } = {}) {
  if (!language && wasm === wasmUrl) {
    parserPromise ??= (async () => {
      const Parser = await initTreeSitter();
      const mateLanguage = await loadMateLanguage({ wasm });
      const parser = new Parser();
      parser.setLanguage(mateLanguage);
      return { parser, language: mateLanguage };
    })();

    return parserPromise;
  }

  const Parser = await initTreeSitter();
  const mateLanguage = language ?? await loadMateLanguage({ wasm });
  const parser = new Parser();
  parser.setLanguage(mateLanguage);
  return { parser, language: mateLanguage };
}

export async function parseMate(code, options = {}) {
  const { parser } = await createMateParser();
  return parser.parse(code, options.oldTree ?? null, options.parseOptions);
}

export async function getMateCaptures(code, options = {}) {
  const tree = await parseMate(code, options);
  if (!tree) {
    return [];
  }

  const [mateHighlightsQuery, mateInjectionsQuery] = await Promise.all([
    loadHighlightsQuery(),
    loadInjectionsQuery(),
  ]);

  const captures = mateHighlightsQuery.captures(tree.rootNode).map(({ name, node }) => ({
    name,
    text: code.slice(node.startIndex, node.endIndex),
    start: node.startIndex,
    end: node.endIndex,
    line: node.startPosition.row + 1,
    column: node.startPosition.column + 1,
  }));

  const injectionCaptures = mateInjectionsQuery.captures(tree.rootNode);
  if (injectionCaptures.length === 0) {
    return captures;
  }

  const [{ Query }, Parser, jsLanguage, jsHighlightsText] = await Promise.all([
    loadTreeSitter(),
    initTreeSitter(),
    loadJavaScriptLanguage(options),
    loadJavaScriptHighlightsQueryText(options),
  ]);

  const jsHighlightsQuery = new Query(jsLanguage, jsHighlightsText);

  for (const { name, node } of injectionCaptures) {
    if (name !== 'injection.content') continue;

    const injectedCode = code.slice(node.startIndex, node.endIndex);
    const subParser = new Parser();
    subParser.setLanguage(jsLanguage);
    const subTree = subParser.parse(injectedCode);
    if (!subTree) continue;

    const subCaptures = jsHighlightsQuery.captures(subTree.rootNode);
    for (const { name: innerName, node: innerNode } of subCaptures) {
      captures.push({
        name: innerName,
        text: injectedCode.slice(innerNode.startIndex, innerNode.endIndex),
        start: node.startIndex + innerNode.startIndex,
        end: node.startIndex + innerNode.endIndex,
        line: innerNode.startPosition.row + 1,
        column: innerNode.startPosition.column + 1,
      });
    }
  }

  return captures;
}
