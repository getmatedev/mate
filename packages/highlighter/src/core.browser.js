import { Parser, Language, Query } from 'web-tree-sitter';
import MateWasm from '@getmate/tree-sitter-mate/tree-sitter-mate.wasm?url';
import JavaScriptWasm from 'tree-sitter-javascript/tree-sitter-javascript.wasm?url';
import highlights from '@getmate/tree-sitter-mate/queries/highlights.scm?raw';
import injections from '@getmate/tree-sitter-mate/queries/injections.scm?raw';
import jsHighlights from 'tree-sitter-javascript/queries/highlights.scm?raw';

export async function getCaptures(code) {
  await Parser.init();

  const Mate = await Language.load(MateWasm)
  const JavaScript = await Language.load(JavaScriptWasm)

  const parser = new Parser();
  parser.setLanguage(Mate);
  const tree = parser.parse(code);

  const highlightsQuery = new Query(Mate, highlights);
  const injectionsQuery = new Query(Mate, injections);
  const jsQuery = new Query(JavaScript, jsHighlights);

  const captures = [];

  // Mate tokens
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

  // Injections
  const injectionCaptures = injectionsQuery.captures(tree.rootNode);

  for (const { name, node } of injectionCaptures) {
    if (name !== 'injection.content') continue;

    const subParser = new Parser();
    subParser.setLanguage(JavaScript);

    const subTree = subParser.parse(code.slice(node.startIndex, node.endIndex));

    const subCaptures = jsQuery.captures(subTree.rootNode);

    for (const { name: innerName, node: innerNode } of subCaptures) {
      captures.push({
        name: innerName,
        text: code.slice(node.startIndex + innerNode.startIndex, node.startIndex + innerNode.endIndex),
        start: node.startIndex + innerNode.startIndex,
        end: node.startIndex + innerNode.endIndex,
        line: innerNode.startPosition.row + 1,
        column: innerNode.startPosition.column + 1
      });
    }
  }

  return captures;
}
