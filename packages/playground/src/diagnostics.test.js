import test from 'node:test';
import assert from 'node:assert/strict';
import { Matec } from '@getmate/mate';
import { diagnosticMarkers, editorRange } from './diagnostics.js';

const severities = { Error: 8, Warning: 4, Info: 2, Hint: 1 };

test('real Unicode/CRLF ranges convert only their coordinate base for Monaco', async () => {
  const compiler = await Matec();
  const source = 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>';
  const report = compiler.check(source);
  assert.deepEqual(diagnosticMarkers(report.diagnostics, severities), [{
    code: 'MATE_PROP_READONLY', message: report.diagnostics[0].message,
    source: 'Mate', severity: 8,
    startLineNumber: 2, startColumn: 34, endLineNumber: 2, endColumn: 39,
  }]);
  assert.deepEqual(editorRange(report.diagnostics[0].range), {
    startLineNumber: 2, startColumn: 34, endLineNumber: 2, endColumn: 39,
  });
});

test('empty source keeps its zero-length marker; null source locations produce no marker', async () => {
  const compiler = await Matec();
  const empty = compiler.check('').diagnostics;
  const markers = diagnosticMarkers(empty, severities);
  assert.equal(markers.length, 1);
  assert.deepEqual(editorRange(empty[0].range), { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 1 });
  const operational = compiler.check('<p />', 'bad\0file').diagnostics;
  assert.equal(editorRange(operational[0].range), null);
  assert.deepEqual(diagnosticMarkers(operational, severities), []);
  assert.equal(operational[0].range, null);
});
