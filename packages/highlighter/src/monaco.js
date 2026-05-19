import { getCaptures } from './core.browser.js';

let previousCaptureDecorations = [];

function offsetToPosition(code, offset) {
  const lines = code.slice(0, offset).split('\n');
  const lineNumber = lines.length;
  const column = lines[lines.length - 1].length + 1;
  return { lineNumber, column };
}

export async function highlightMonacoWithCaptures(monaco, editor) {
  const code = editor.getValue();
  const captures = await getCaptures(code);

  const decorations = captures.map(c => {
    const startPos = offsetToPosition(code, c.start);
    const endPos = offsetToPosition(code, c.end);

    return {
      range: new monaco.Range(
        startPos.lineNumber,
        startPos.column,
        endPos.lineNumber,
        endPos.column
      ),
      options: {
        inlineClassName: `ts-${c.name.replace(/\./g, '-')}`
      }
    };
  });

  previousCaptureDecorations = editor.deltaDecorations(previousCaptureDecorations, decorations);
}
