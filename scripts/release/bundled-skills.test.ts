import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertPublishedSkills } from './verify-bundled-skills.mjs';

const version = '1.2.3-beta.1';
const skills = ['language', 'diagnostics', 'graph'].map(id => ({ id, title: id, description: `${id} guidance` }));
const catalog = { schemaVersion: 1, version, development: false, skills };
const guides = skills.map(skill => ({ schemaVersion: 1, version, development: false,
  skill: { ...skill, sources: [{ path: 'vault/docs/example.md', start: '## Rules', end: '## Evidence' }], content: 'Canonical text\n' } }));

test('publication requires actual native and WASM guidance stamped with the candidate', () => {
  assert.doesNotThrow(() => assertPublishedSkills(version, catalog, structuredClone(catalog), guides, structuredClone(guides)));
  assert.throws(() => assertPublishedSkills('1.2.4', catalog, catalog, guides, guides), /version/i);
  assert.throws(() => assertPublishedSkills(version, { ...catalog, development: true }, catalog, guides, guides), /development/i);
  assert.throws(() => assertPublishedSkills(version, catalog, { ...catalog, version: '0.9.0-beta.5' }, guides, guides), /version/i);
});

test('publication rejects divergent, missing or empty guidance despite matching version labels', () => {
  const stale = structuredClone(guides);
  stale[1].skill.content = 'Old contract\n';
  assert.throws(() => assertPublishedSkills(version, catalog, catalog, guides, stale));
  assert.throws(() => assertPublishedSkills(version, catalog, catalog, guides.slice(1), guides));
  const empty = structuredClone(guides);
  empty[0].skill.content = '';
  assert.throws(() => assertPublishedSkills(version, catalog, catalog, empty, empty), /content/i);
  const wrongVersion = structuredClone(guides);
  wrongVersion[0].version = '0.1.0';
  assert.throws(() => assertPublishedSkills(version, catalog, catalog, wrongVersion, wrongVersion), /version/i);
});

test('release builders stamp preflight identity before a required native/WASM validation gate', () => {
  const workflow: any = Bun.YAML.parse(readFileSync(new URL('../../.github/workflows/release.yml', import.meta.url), 'utf8'));
  for (const [job, command] of [['build-binaries', 'cargo build --release --bin matec'],
    ['build-wasm-assets', 'bun run --filter @getmate/compiler make:wasm']]) {
    const step = workflow.jobs[job].steps.find((step: any) => step.run === command);
    assert.equal(step.env?.MATE_RELEASE_VERSION, '${{ needs.release-preflight.outputs.next_version }}');
  }
  const steps = workflow.jobs.release.steps;
  const gate = steps.findIndex((step: any) => step.run?.includes('verify-bundled-skills.mjs'));
  const publish = steps.findIndex((step: any) => step.name === 'Run semantic-release');
  assert.ok(gate > 0 && gate < publish);
  assert.equal(steps[gate].env.EXPECTED_RELEASE_VERSION, '${{ needs.release-preflight.outputs.next_version }}');
  assert.equal(steps[gate]['continue-on-error'], undefined);
});
