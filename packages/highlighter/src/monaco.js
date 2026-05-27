import { getCaptures } from './core.browser.js';

const decorationIdsByEditor = new WeakMap();

const CAPTURE_CLASS_BY_NAME = {
  keyword: 'mate-cap--keyword',
  tag: 'mate-cap--tag',
  attribute: 'mate-cap--attribute',
  string: 'mate-cap--string',
  number: 'mate-cap--number',
  variable: 'mate-cap--variable',
  property: 'mate-cap--property',
  'property-name': 'mate-cap--property',
  operator: 'mate-cap--operator',
  comment: 'mate-cap--comment',
  'constant.builtin': 'mate-cap--constant-builtin',
  'punctuation.bracket': 'mate-cap--punctuation',
};

const CAPTURE_PRIORITY = {
  keyword: 90,
  tag: 80,
  attribute: 70,
  string: 60,
  number: 50,
  variable: 45,
  property: 44,
  'property-name': 44,
  operator: 35,
  comment: 40,
  'constant.builtin': 40,
  'punctuation.bracket': 20,
};

function offsetToPosition(code, offset) {
  const lines = code.slice(0, offset).split('\n');
  const lineNumber = lines.length;
  const column = lines[lines.length - 1].length + 1;
  return { lineNumber, column };
}

function toStyleCapture(capture) {
  const className = CAPTURE_CLASS_BY_NAME[capture.name];

  if (!className) {
    return null;
  }

  return {
    ...capture,
    className,
    priority: CAPTURE_PRIORITY[capture.name] ?? 0,
    length: capture.end - capture.start,
  };
}

function selectVisibleCaptures(captures) {
  const styledCaptures = captures
    .map(toStyleCapture)
    .filter(Boolean)
    .sort((left, right) => {
      if (left.start !== right.start) return left.start - right.start;
      if (left.priority !== right.priority) return right.priority - left.priority;
      return left.length - right.length;
    });

  const selected = [];
  let lastEnd = -1;

  for (const capture of styledCaptures) {
    if (capture.start < lastEnd) {
      continue;
    }

    selected.push(capture);
    lastEnd = capture.end;
  }

  return selected;
}

export async function highlightMonacoWithCaptures(monaco, editor) {
  const code = editor.getValue();
  const captures = await getCaptures(code);
  const visibleCaptures = selectVisibleCaptures(captures);
  const previousCaptureDecorations = decorationIdsByEditor.get(editor) ?? [];

  const decorations = visibleCaptures.map((capture) => {
    const startPos = offsetToPosition(code, capture.start);
    const endPos = offsetToPosition(code, capture.end);

    if (
      startPos.lineNumber === endPos.lineNumber
      && startPos.column === endPos.column
    ) {
      return null;
    }

    return {
      range: new monaco.Range(
        startPos.lineNumber,
        startPos.column,
        endPos.lineNumber,
        endPos.column
      ),
      options: {
        inlineClassName: `mate-cap ${capture.className}`,
      }
    };
  }).filter(Boolean);

  const nextDecorationIds = editor.deltaDecorations(previousCaptureDecorations, decorations);
  decorationIdsByEditor.set(editor, nextDecorationIds);
}

export function clearMonacoCaptureHighlights(editor) {
  const previousCaptureDecorations = decorationIdsByEditor.get(editor);

  if (!previousCaptureDecorations || previousCaptureDecorations.length === 0) {
    return;
  }

  editor.deltaDecorations(previousCaptureDecorations, []);
  decorationIdsByEditor.delete(editor);
}
