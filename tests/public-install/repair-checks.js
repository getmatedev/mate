import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const repairCases = [
  { source: '<p />', status: 'notNeeded', code: null },
  { source: 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>', status: 'requiresDecision', code: 'MATE_PROP_READONLY', id: 'readonly-prop-write' },
  { source: '{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>', status: 'requiresDecision', code: 'MATE_RENDER_ARITY', id: 'snippet-arity-mismatch' },
  { source: '<!-- mate:shadow=INVALID -->\n<p />', status: 'requiresDecision', code: 'MATE_SHADOW_MODE', id: 'invalid-shadow-mode' },
  { source: '<main>{@render missing()}</main>', status: 'unsupported', code: 'MATE_RENDER_UNKNOWN' },
  { source: '', status: 'unsupported', code: 'MATE_SYNTAX_INVALID' },
  { source: '<p>\0</p>', status: 'unsupported', code: 'MATE_SOURCE_NUL' },
  { source: "import Card from './not-resolved.mate'\nconst never = (() => { throw new Error('must not execute') })()\n<Card />", status: 'notNeeded', code: null },
];

export function verifyRepairPlans({ command, args = [], root, env = process.env, runtime }) {
  const directory = mkdtempSync(path.join(root, 'repair decisions-'));
  const input = path.join(directory, 'plan café.mate');
  const output = input.replace(/\.mate$/, '.js');
  const invoke = (file = input, flags = ['--repair-plan', '--json']) => spawnSync(command,
    [...args, file, ...flags], { cwd: directory, env, encoding: 'utf8', timeout: 30000 });
  const reportFor = (result, code) => {
    assert.equal(result.status, code, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    const report = JSON.parse(result.stdout);
    assert.equal(report.schemaVersion, 1);
    return report;
  };
  try {
    writeFileSync(output, 'preserve output');
    writeFileSync(path.join(directory, 'mate.config.mjs'), "throw new Error('must not load config')");
    const reports = repairCases.map(example => {
      writeFileSync(input, example.source);
      const status = example.code ? 1 : 0;
      const report = reportFor(invoke(), status);
      const checked = reportFor(invoke(input, ['--check', '--json']), status);
      assert.deepEqual(report.diagnostics, checked.diagnostics);
      assert.equal(report.ok, checked.ok);
      assert.equal(report.status, example.status);
      assert.deepEqual(report.source, { file: input, hash: `sha256:${createHash('sha256').update(example.source).digest('hex')}` });
      assert.deepEqual(reportFor(invoke(input, ['--repair-plan']), status), report);
      if (example.code) assert.equal(report.diagnostics[0].code, example.code);
      if (example.id) {
        assert.equal(report.plans.length, 1);
        const plan = report.plans[0];
        assert.equal(plan.id, example.id);
        assert.equal(plan.diagnosticCode, example.code);
        assert.deepEqual(plan.range, report.diagnostics[0].range);
        assert.equal(plan.requiresDecision, true);
        assert.equal('edits' in plan, false);
        assert.ok(plan.alternatives.length >= 2);
        assert.ok(plan.alternatives.every(alternative => alternative.id && alternative.label && alternative.explanation && alternative.decisions.length));
      } else assert.deepEqual(report.plans, []);
      if (runtime) assert.deepEqual(report, runtime.repairPlan(example.source, input));
      assert.equal(readFileSync(input, 'utf8'), example.source);
      assert.equal(readFileSync(output, 'utf8'), 'preserve output');
      return report;
    });
    assert.deepEqual(reports[1].plans[0].facts, { kind: 'readonlyProp', name: 'value' });
    assert.deepEqual(reports[1].plans[0].range, { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } });
    assert.equal(reports[2].plans[0].facts.expectedCount, 1);
    assert.equal(reports[2].plans[0].facts.actualCount, 0);
    assert.deepEqual(reports[2].plans[0].facts.parameters, ['value']);
    assert.deepEqual(reports[3].plans[0].facts, { kind: 'shadowMode', actual: 'invalid', allowed: ['none', 'open', 'closed'] });
    const bytes = path.join(directory, 'bytes.mate');
    writeFileSync(bytes, Buffer.from([0xff]));
    for (const file of [directory, bytes, path.join(directory, 'missing.mate')]) {
      const unavailable = reportFor(invoke(file), 2);
      assert.equal(unavailable.status, 'unavailable');
      assert.equal(unavailable.source.hash, null);
      assert.equal(unavailable.diagnostics[0].code, 'MATE_IO_READ');
      assert.equal(unavailable.diagnostics[0].range, null);
      assert.deepEqual(unavailable.plans, []);
    }
    for (const flags of [['--check'], ['--graph'], ['--manifest'], ['--skills'], ['--skill', 'language'], ['--output', output], ['--exclude', 'src']]) {
      const result = invoke(input, ['--repair-plan', ...flags]);
      assert.equal(result.status, 2);
      assert.equal(result.stdout, '');
      assert.notEqual(result.stderr, '');
    }
    const fixed = 'let { value, onChange = () => {} } = props()\n<button onclick={() => onChange(value + 1)}>{value}</button>';
    writeFileSync(input, fixed);
    assert.equal(reportFor(invoke(), 0).status, 'notNeeded');
    assert.equal(readFileSync(input, 'utf8'), fixed);
    assert.equal(readFileSync(output, 'utf8'), 'preserve output');
    if (runtime) {
      assert.equal(runtime.repairPlan('<p />', 'bad\0file').status, 'unavailable');
      assert.throws(() => runtime.repairPlan(null), TypeError);
      assert.equal(runtime.repairPlan(fixed).status, 'notNeeded');
      assert.ok(runtime.skill('diagnostics').skill.content.includes('--repair-plan'));
    }
    return { status: 'passed', cases: reports.map(report => report.status),
      planIds: reports.flatMap(report => report.plans.map(plan => plan.id)),
      typedFacts: 'passed', checkParity: 'passed', apiParity: runtime ? 'passed' : 'not requested',
      exits: [0, 1, 2], noWrites: true };
  } finally {
    rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
