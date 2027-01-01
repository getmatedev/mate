import { diagnosticMarkers, editorRange } from './diagnostics.js';

// DOM/editor side effects stay at this boundary. Model disposal removes its markers.
export function createDiagnosticsView(container, monaco, editor) {
  const doc = container.ownerDocument;
  return diagnostics => {
    const model = editor.getModel();
    monaco.editor.setModelMarkers(model, 'mate-check', diagnosticMarkers(diagnostics, monaco.MarkerSeverity)
      .map(marker => ({ ...marker, modelVersionId: model.getVersionId() })));
    container.replaceChildren();
    container.hidden = diagnostics.length === 0;
    if (!diagnostics.length) return;
    const list = doc.createElement('ul');
    for (const diagnostic of diagnostics) {
      const item = doc.createElement('li');
      const range = editorRange(diagnostic.range);
      const content = doc.createElement(range ? 'button' : 'div');
      content.className = 'source-diagnostic';
      if (range) {
        content.type = 'button';
        content.addEventListener('click', () => {
          editor.setSelection(range);
          editor.revealRangeInCenter(range);
          editor.focus();
        });
      }
      const code = doc.createElement('strong');
      code.textContent = diagnostic.code;
      const message = doc.createElement('span');
      message.textContent = diagnostic.message;
      const location = doc.createElement('small');
      location.textContent = range ? `Line ${range.startLineNumber}, column ${range.startColumn}` : 'No source location';
      content.append(code, message, location);
      item.appendChild(content);
      list.appendChild(item);
    }
    container.appendChild(list);
  };
}
