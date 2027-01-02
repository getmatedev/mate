import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const graphSources = [
  ["import Card from './not-resolved.mate'",
    "const untouched = (() => { throw new Error('must not execute') })()",
    "let { имя = '👋', children } = props()",
    '{#snippet row(value)}<p>{value} {имя}</p>{/snippet}',
    '<Card>{@render row(имя)}{@render children?.()}</Card>'].join('\r\n'),
  '<p />',
  'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>',
  '{#snippet broken()}', '<p>\0</p>', '',
];

const digest = source => `sha256:${createHash('sha256').update(source).digest('hex')}`;

// Shared black-box probe for fresh workspace binaries and exact public releases.
export function verifyGraphChecks({ command, args = [], root, env = process.env, graphSource, checkSource }) {
  const directory = mkdtempSync(path.join(root, 'component graph-'));
  const input = path.join(directory, 'café with spaces.mate');
  const output = input.replace(/\.mate$/, '.js');
  const invoke = (file = input, flags = ['--graph', '--json']) => spawnSync(command,
    [...args, file, ...flags], { cwd: root, env, encoding: 'utf8', timeout: 30000 });
  const reportFor = (result, status) => {
    assert.equal(result.status, status, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    const report = JSON.parse(result.stdout);
    assert.equal(report.schemaVersion, 1);
    assert.equal(report.kind, 'graph');
    assert.equal(report.ok, status === 0);
    return report;
  };
  try {
    writeFileSync(output, 'keep generated output');
    writeFileSync(path.join(directory, 'mate.config.mjs'), "throw new Error('must not load config')");
    const reports = graphSources.map((source, index) => {
      writeFileSync(input, source);
      const report = reportFor(invoke(), index < 2 ? 0 : 1);
      assert.deepEqual(report.source, { file: input, hash: digest(source) });
      assert.equal(readFileSync(input, 'utf8'), source);
      if (graphSource) assert.deepEqual(report, graphSource(source, input));
      if (checkSource) assert.deepEqual(report.diagnostics, checkSource(source, input).diagnostics);
      assert.deepEqual(reportFor(invoke(input, ['--graph']), index < 2 ? 0 : 1), report);
      if (report.ok) {
        assert.deepEqual(report.diagnostics, []);
        const { nodes, edges } = report.graph;
        const byId = new Map(nodes.map(node => [node.id, node]));
        assert.equal(byId.size, nodes.length);
        for (const node of nodes) {
          assert.equal(typeof node.id, 'string');
          assert.equal(typeof node.name, 'string');
          assert.ok(['declaration', 'reference', 'renderCall', 'componentUse'].includes(node.kind));
          assert.ok(node.range.start.line <= node.range.end.line);
        }
        for (const edge of edges) {
          assert.ok(['references', 'renderTarget', 'componentImport'].includes(edge.kind));
          assert.ok(byId.has(edge.from));
          assert.equal(byId.get(edge.to)?.kind, 'declaration');
          assert.equal(byId.get(edge.from).name, byId.get(edge.to).name);
          assert.equal(byId.get(edge.from).kind,
            { references: 'reference', renderTarget: 'renderCall', componentImport: 'componentUse' }[edge.kind]);
        }
        assert.equal(report.graph.hash, digest(`mate.component-graph.v1\0${report.source.hash}\0${JSON.stringify({ nodes, edges })}`));
      } else assert.equal(report.graph, null);
      return report;
    });
    const graph = reports[0].graph;
    assert.deepEqual([...new Set(graph.edges.map(edge => edge.kind))].sort(), ['componentImport', 'references', 'renderTarget']);
    const card = graph.nodes.find(node => node.kind === 'declaration' && node.name === 'Card');
    assert.equal(card.importSource, './not-resolved.mate');
    assert.equal(graph.nodes.find(node => node.kind === 'renderCall' && node.name === 'children').optional, true);
    assert.deepEqual(reports[1].graph.nodes, []);
    assert.deepEqual(reports[1].graph.edges, []);
    const range = { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } };
    assert.equal(reports[2].diagnostics[0].code, 'MATE_PROP_READONLY');
    assert.deepEqual(reports[2].diagnostics[0].range, range);
    assert.equal(reports[4].diagnostics[0].code, 'MATE_SOURCE_NUL');

    const bytes = path.join(directory, 'bytes.mate');
    writeFileSync(bytes, Buffer.from([0xff]));
    for (const file of [directory, bytes, path.join(directory, 'missing.mate')]) {
      const failed = reportFor(invoke(file), 2);
      assert.deepEqual(failed.source, { file, hash: null });
      assert.equal(failed.graph, null);
      assert.equal(failed.diagnostics[0].code, 'MATE_IO_READ');
      assert.equal(failed.diagnostics[0].range, null);
    }
    for (const flags of [['--check'], ['--manifest'], ['--exclude', 'src'], ['--output', output]]) {
      const failed = invoke(input, ['--graph', ...flags]);
      assert.equal(failed.status, 2);
      assert.equal(failed.stdout, '');
      assert.notEqual(failed.stderr, '');
    }
    writeFileSync(input, `${graphSources[0]}\n`);
    const changed = reportFor(invoke(), 0);
    assert.notEqual(changed.source.hash, reports[0].source.hash);
    assert.notEqual(changed.graph.hash, graph.hash);
    assert.equal(readFileSync(input, 'utf8'), `${graphSources[0]}\n`);
    assert.equal(readFileSync(output, 'utf8'), 'keep generated output');
    assert.equal(existsSync(path.join(directory, 'not-resolved.mate')), false);
    if (graphSource) {
      assert.deepEqual(graphSource(graphSources[0]).graph, graph);
      assert.deepEqual(graphSource(graphSources[0], '').graph, graph);
      assert.equal(graphSource('<p />', 'bad\0file').diagnostics[0].code, 'MATE_INPUT_FILE');
      assert.throws(() => graphSource(null), TypeError);
      assert.throws(() => graphSource('<p />', {}), TypeError);
      assert.equal(graphSource('<p />').ok, true);
    }
    return { status: 'passed', sourceHash: reports[0].source.hash, graphHash: graph.hash,
      nodes: graph.nodes.length, edges: graph.edges.length, utf16Range: range,
      exits: [0, 1, 2], checkerParity: checkSource ? 'passed' : 'not requested',
      apiParity: graphSource ? 'passed' : 'not requested', noWrites: true };
  } finally {
    rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
