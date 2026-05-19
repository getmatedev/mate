const { Parser, Language, Query } = require('web-tree-sitter');
const fs = require('fs');
const path = require('path');
const kleur = require('kleur');

const loadLanguage = (file) => Language.load(require.resolve(file));

const getCaptures = async (code) => {
  await Parser.init();
  const captures = [];

  
  const Mate = await loadLanguage('@getmate/tree-sitter-mate/tree-sitter-mate.wasm');
  const JavaScript = await loadLanguage('tree-sitter-javascript/tree-sitter-javascript.wasm');
  const parser = new Parser();
  parser.setLanguage(Mate);
  const tree = parser.parse(code);
  
  const mateHighlights = fs.readFileSync(require.resolve('@getmate/tree-sitter-mate/queries/highlights.scm'), 'utf8');
  const injectionsQueryText = fs.readFileSync(require.resolve('@getmate/tree-sitter-mate/queries/injections.scm'), 'utf8');
  const jsHighlights = fs.readFileSync(
    require.resolve('tree-sitter-javascript/queries/highlights.scm'),
    'utf8'
  );

  const highlightsQuery = new Query(Mate, mateHighlights);
  const injectionsQuery = new Query(Mate, injectionsQueryText);
  const jsQuery = new Query(JavaScript, jsHighlights);

  // 1. Mate highlighting
  captures.push(
    ...highlightsQuery.captures(tree.rootNode).map(({ name, node }) => ({
      name,
      text: code.slice(node.startIndex, node.endIndex),
      start: node.startIndex,
      end: node.endIndex,
      line: node.startPosition.row + 1,
      column: node.startPosition.column + 1
    }))
  );

  // 2. Injections
  const injectionCaptures = injectionsQuery.captures(tree.rootNode);

  for (const { name, node } of injectionCaptures) {
    if (name !== 'injection.content') continue;

    // default to JavaScript
    const lang = JavaScript;
    const highlights = jsQuery;

    const subParser = new Parser();
    subParser.setLanguage(lang);

    const injectedCode = code.slice(node.startIndex, node.endIndex);
    const subTree = subParser.parse(injectedCode);

    const innerCaptures = highlights.captures(subTree.rootNode);

    for (const { name: innerName, node: innerNode } of innerCaptures) {
      captures.push({
        name: innerName,
        text: injectedCode.slice(innerNode.startIndex, innerNode.endIndex),
        start: node.startIndex + innerNode.startIndex,
        end: node.startIndex + innerNode.endIndex,
        line: innerNode.startPosition.row + 1,
        column: innerNode.startPosition.column + 1
      });
    }
  }

  return captures;
};

module.exports = {
  getCaptures,
}
