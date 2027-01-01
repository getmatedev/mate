// Compiler coordinates and JavaScript strings already use UTF-16. Only the
// coordinate base changes for Monaco; do not widen empty ranges or count bytes.
export function editorRange(range) {
  if (!range) return null;
  return {
    startLineNumber: range.start.line + 1,
    startColumn: range.start.character + 1,
    endLineNumber: range.end.line + 1,
    endColumn: range.end.character + 1,
  };
}

export function diagnosticMarkers(diagnostics, severities) {
  return diagnostics.filter(item => item.range).map(item => ({
    ...editorRange(item.range),
    code: item.code,
    message: item.message,
    source: 'Mate',
    severity: item.severity === 'warning' ? severities.Warning
      : item.severity === 'info' ? severities.Info
      : item.severity === 'hint' ? severities.Hint : severities.Error,
  }));
}
