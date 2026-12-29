import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { detectChanges, checkDocumentationDiff } from './detect-changes';

test('real git comparisons handle PR divergence, renames, deletions, and missing history', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-ci-scope-'));
  const env = { ...process.env, GIT_AUTHOR_NAME: 'CI fixture', GIT_AUTHOR_EMAIL: 'ci@example.invalid', GIT_COMMITTER_NAME: 'CI fixture', GIT_COMMITTER_EMAIL: 'ci@example.invalid', GIT_CONFIG_GLOBAL: path.join(root, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1' };
  writeFileSync(env.GIT_CONFIG_GLOBAL, '');
  const git = (...args: string[]) => {
    const result = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const commit = (message: string) => { git('add', '.'); git('commit', '-m', message); return git('rev-parse', 'HEAD'); };
  try {
    git('init', '--initial-branch=main');
    mkdirSync(path.join(root, 'docs'));
    writeFileSync(path.join(root, 'runtime.ts'), 'export const value = 1;\n');
    const initial = commit('chore: baseline');
    git('checkout', '-b', 'feature');
    writeFileSync(path.join(root, 'docs/guide.md'), '# Guide\n');
    const docs = commit('docs: guide');
    const push = detectChanges('push', { before: initial, after: docs }, root, docs);
    assert.equal(push.fullValidation, false);
    checkDocumentationDiff(push, root);
    assert.equal(detectChanges('push', { before: initial, after: docs }, root, initial).fullValidation, true);
    const eventPath = path.join(root, '.git/ci-event.json');
    const outputPath = path.join(root, '.git/ci-output');
    writeFileSync(eventPath, JSON.stringify({ before: initial, after: docs }));
    const lightweight = spawnSync(process.execPath, [path.join(import.meta.dir, 'detect-changes.ts')], {
      cwd: root, env: { ...env, GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: docs, GITHUB_OUTPUT: outputPath }, encoding: 'utf8',
    });
    assert.equal(lightweight.status, 0, lightweight.stderr);
    assert.equal(readFileSync(outputPath, 'utf8'), 'full_validation=false\n');

    git('checkout', 'main');
    writeFileSync(path.join(root, 'new-runtime.ts'), 'export const value = 2;\n');
    const advancedBase = commit('feat: unrelated base change');
    git('checkout', 'feature');
    git('merge', '--no-edit', 'main');
    const merged = git('rev-parse', 'HEAD');
    const pr = detectChanges('pull_request', { pull_request: { base: { sha: advancedBase }, head: { sha: docs } } }, root, merged);
    assert.equal(pr.fullValidation, false, 'base-only product changes are not PR changes');
    assert.equal(pr.base, initial);

    git('mv', 'runtime.ts', 'docs/moved.md');
    const renamed = commit('docs: move source');
    assert.equal(detectChanges('push', { before: merged, after: renamed }, root, renamed).fullValidation, true, 'the old source path must be inspected');
    git('rm', 'docs/guide.md');
    const deleted = commit('docs: remove guide');
    assert.equal(detectChanges('push', { before: renamed, after: deleted }, root, deleted).fullValidation, false);
    assert.equal(detectChanges('push', { before: 'c'.repeat(40), after: deleted }, root, deleted).fullValidation, true);
    assert.equal(detectChanges('workflow_dispatch', {}, root, deleted).fullValidation, true);

    writeFileSync(path.join(root, 'docs/bad.md'), 'trailing space   \n');
    const whitespace = commit('docs: whitespace');
    const invalidDocs = detectChanges('push', { before: deleted, after: whitespace }, root, whitespace);
    assert.equal(invalidDocs.fullValidation, false);
    assert.throws(() => checkDocumentationDiff(invalidDocs, root), /whitespace/i);
    writeFileSync(eventPath, JSON.stringify({ before: deleted, after: whitespace }));
    const rejected = spawnSync(process.execPath, [path.join(import.meta.dir, 'detect-changes.ts')], {
      cwd: root, env: { ...env, GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: whitespace, GITHUB_OUTPUT: outputPath }, encoding: 'utf8',
    });
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, /whitespace/);

    const output = path.join(root, 'output');
    const event = path.join(root, 'event.json');
    writeFileSync(event, '{broken json');
    const result = spawnSync(process.execPath, [path.join(import.meta.dir, 'detect-changes.ts')], { cwd: root, env: { ...env, GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: event, GITHUB_SHA: whitespace, GITHUB_OUTPUT: output }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(readFileSync(output, 'utf8'), /^full_validation=true\n$/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
