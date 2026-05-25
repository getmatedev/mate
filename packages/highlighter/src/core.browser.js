import { getMateCaptures } from '@getmate/tree-sitter-mate';
import JavaScriptWasm from 'tree-sitter-javascript/tree-sitter-javascript.wasm?url';
import jsHighlights from 'tree-sitter-javascript/queries/highlights.scm?raw';

export async function getCaptures(code) {
  return getMateCaptures(code, {
    javascriptWasm: JavaScriptWasm,
    javascriptHighlightsQuery: jsHighlights,
  });
}
