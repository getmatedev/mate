import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dir, '../..');
const workflow = (name: string): any => Bun.YAML.parse(readFileSync(path.join(root, '.github/workflows', name), 'utf8'));

test('required checks keep static names and document routing cannot hide classifier failure', () => {
  const config = workflow('tests.yml');
  for (const event of ['push', 'pull_request']) {
    assert.deepEqual(config.on[event].branches, ['main', 'beta']);
    assert.equal(config.on[event].paths, undefined);
    assert.equal(config.on[event]['paths-ignore'], undefined);
  }
  const core = config.jobs.test;
  assert.equal(config.jobs.changes.steps[0].with['fetch-depth'], 0);
  assert.equal(config.jobs.changes.outputs.full_validation, '${{ steps.scope.outputs.full_validation }}');
  assert.equal(core.name, 'Run Tree-sitter Grammar Tests');
  assert.equal(core.if, '${{ always() }}');
  assert.deepEqual(core.needs, ['changes']);
  const guard = core.steps.find((step: any) => step.run === 'bun scripts/ci/check-validation-scope.ts');
  assert.ok(guard && !guard.if);
  assert.deepEqual(guard.env, { CLASSIFICATION_RESULT: '${{ needs.changes.result }}', FULL_VALIDATION: '${{ needs.changes.outputs.full_validation }}' });
  assert.ok(core.steps.some((step: any) => step.run === 'bun run test:ci-policy' && !step.if));
  for (const [target, runner] of [['darwin-arm64', 'macos-15'], ['linux-x64-gnu', 'ubuntu-24.04'], ['win32-x64-msvc', 'windows-latest']]) {
    const job: any = Object.values(config.jobs).find((entry: any) => entry.name === `Public install (${target})`);
    assert.ok(job, `missing required check for ${target}`);
    assert.equal(job.strategy, undefined, 'required check names must exist before any matrix expansion');
    assert.deepEqual(job.needs, ['changes']);
    assert.equal(job.if, "${{ needs.changes.outputs.full_validation == 'true' }}");
    assert.equal(job['runs-on'], runner);
    assert.equal(job.steps.find((step: any) => step.run === 'bun run test:public-install').env.MATE_INSTALL_TARGET, target);
  }
  const fullSteps = core.steps.filter((step: any) => step.name && !['Checkout repository', 'Setup Bun', 'Validate classification result', 'Run CI policy tests'].includes(step.name));
  for (const step of fullSteps) assert.equal(step.if, "${{ needs.changes.outputs.full_validation == 'true' }}", step.name);
});
