import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dir, '../..');

test('release preparation does not require source commits on protected main', () => {
  const config = JSON.parse(readFileSync(path.join(root, '.releaserc.json'), 'utf8'));
  const names = config.plugins.map((plugin: string | string[]) => Array.isArray(plugin) ? plugin[0] : plugin);
  assert.ok(!names.includes('@semantic-release/git'));
  assert.ok(!names.includes('@semantic-release/changelog'));
  assert.deepEqual(config.branches, ['main', { name: 'beta', prerelease: true, channel: 'beta' }]);
  const [, commands] = config.plugins.find((plugin: any) => Array.isArray(plugin) && plugin[0] === '@semantic-release/exec');
  assert.match(commands.prepareCmd, /sync-workspace-versions/);
  assert.match(commands.publishCmd, /publish-packages/);
});

test('automatic dispatch supports tested main and beta in their native contexts', () => {
  const workflow: any = Bun.YAML.parse(readFileSync(path.join(root, '.github/workflows/release.yml'), 'utf8'));
  assert.deepEqual(workflow.on.workflow_run.branches, ['main', 'beta']);
  const dispatcher = workflow.jobs['dispatch-tested-release'];
  assert.equal(dispatcher.permissions['id-token'], undefined);
  assert.equal(dispatcher.permissions.actions, 'write');
  const dispatch = dispatcher.steps.find((step: any) => step.run === 'bun scripts/release/dispatch-tested-release.ts');
  assert.equal(dispatch.env.RELEASE_BRANCH, '${{ github.event.workflow_run.head_branch }}');
  assert.equal(dispatch.env.TESTED_SHA, '${{ github.event.workflow_run.head_sha }}');
  assert.match(dispatcher.if, /head_repository.full_name == github.repository/);
  assert.match(workflow.jobs['release-preflight'].if, /refs\/heads\/main/);
  assert.match(workflow.jobs['release-preflight'].if, /refs\/heads\/beta/);
  assert.equal(workflow.on.workflow_dispatch.inputs.expected_version.type, 'string');
});
