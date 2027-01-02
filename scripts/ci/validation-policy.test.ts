import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requiresFullValidation, comparisonForEvent, assertClassification } from './validation-policy';

const base = 'a'.repeat(40);
const head = 'b'.repeat(40);

test('canonical guidance Markdown changes require full runtime validation', async () => {
  const { default: guides } = await import('../../packages/compiler/dev/src/skills.json');
  for (const guide of guides) {
    for (const source of guide.sources) assert.equal(requiresFullValidation([source.path]), true, source.path);
  }
  assert.equal(requiresFullValidation(['vault/docs/release/bundled-skills-validation.md']), false);
});

test('only a nonempty allowlisted Markdown change set gets lightweight validation', () => {
  assert.equal(requiresFullValidation(['README.md', 'CONTRIBUTING.md', 'docs/release notes.md', 'vault/features/010-ci-efficiency/checklist.md']), false);
  for (const file of ['package.json', 'bun.lock', '.releaserc.json', '.github/workflows/tests.yml', 'scripts/ci/detect-changes.ts', 'packages/mate/README.md', 'docs/example.mate', 'docs/runtime.js', 'src/main.rs']) {
    assert.equal(requiresFullValidation(['docs/guide.md', file]), true, file);
  }
  assert.equal(requiresFullValidation([]), true);
});

test('ambiguous paths cannot enter the lightweight path', () => {
  for (const file of ['', '../docs/a.md', './README.md', '/docs/a.md', 'docs/../src/a.md', 'docs//a.md', 'docs\\a.md', 'docs/a.md\ninjected=value', 'docs/a.md\0']) {
    assert.equal(requiresFullValidation([file]), true, JSON.stringify(file));
  }
});

test('pushes use both endpoints and PRs use a merge-base comparison', () => {
  assert.deepEqual(comparisonForEvent('push', { before: base, after: head }), { base, head, mergeBase: false });
  assert.deepEqual(comparisonForEvent('pull_request', { pull_request: { base: { sha: base }, head: { sha: head } } }), { base, head, mergeBase: true });
});

test('manual runs, initial pushes, and missing or invalid metadata require full validation', () => {
  for (const event of ['workflow_dispatch', 'workflow_run', '', 'pull_request_target']) {
    assert.equal(comparisonForEvent(event, { before: base, after: head }), null);
  }
  for (const payload of [null, {}, { before: '0'.repeat(40), after: head }, { before: '--help', after: head }, { before: base, after: `${head}\n` }, { pull_request: { base: {}, head: {} } }]) {
    assert.equal(comparisonForEvent('push', payload), null);
    assert.equal(comparisonForEvent('pull_request', payload), null);
  }
});

test('the required core gate rejects failed, skipped, or malformed classification', () => {
  assert.equal(assertClassification('success', 'false'), false);
  assert.equal(assertClassification('success', 'true'), true);
  for (const result of ['failure', 'cancelled', 'skipped', '']) {
    assert.throws(() => assertClassification(result, 'false'), /classification/i);
  }
  for (const flag of ['', 'FALSE', '1', 'true\n', 'unknown']) {
    assert.throws(() => assertClassification('success', flag), /classification/i);
  }
});
