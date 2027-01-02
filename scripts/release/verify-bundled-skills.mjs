import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { detectTarget } from '../../packages/mate/bin/runtime-delegate.js';

const ids = ['language', 'diagnostics', 'graph'];

export function assertPublishedSkills(version, nativeCatalog, wasmCatalog, nativeGuides, wasmGuides) {
  assert.match(version, /^\d+\.\d+\.\d+(?:-beta\.\d+)?$/, 'expected release version');
  const metadata = report => {
    assert.equal(report.schemaVersion, 1, 'guidance schema');
    assert.equal(report.version, version, 'compiled guidance version must match the release candidate');
    assert.equal(report.development, false, 'development guidance cannot be published');
  };
  for (const catalog of [nativeCatalog, wasmCatalog]) {
    metadata(catalog);
    assert.deepEqual(catalog.skills.map(skill => skill.id), ids, 'complete guidance catalog');
  }
  assert.deepEqual(nativeCatalog, wasmCatalog, 'native/WASM catalogs must match');
  for (const guides of [nativeGuides, wasmGuides]) {
    assert.equal(guides.length, ids.length, 'complete guidance documents');
    guides.forEach((guide, index) => {
      metadata(guide);
      const { id, title, description, content, sources } = guide.skill;
      assert.deepEqual({ id, title, description }, nativeCatalog.skills[index], 'guide/catalog identity');
      assert.equal(typeof content, 'string', 'guidance content');
      assert.ok(content.trim(), 'guidance content must not be empty');
      assert.ok(Array.isArray(sources) && sources.length > 0, 'canonical guidance sources');
    });
  }
  assert.deepEqual(nativeGuides, wasmGuides, 'native/WASM guidance content must match');
}

export async function verifyCompiledSkills(version) {
  const target = detectTarget(process.platform, process.arch);
  assert.ok(target, 'unsupported native guidance verification target');
  const executable = fileURLToPath(new URL(`../../packages/compiler/dist/artifacts/vendor/${target}/matec${process.platform === 'win32' ? '.exe' : ''}`, import.meta.url));
  const invoke = flags => {
    const result = spawnSync(executable, flags, { encoding: 'utf8', timeout: 30000 });
    assert.equal(result.status, 0, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    return JSON.parse(result.stdout);
  };
  const { Matec } = await import('../../packages/compiler/dist/artifacts/wasm/index.js');
  const runtime = await Matec();
  assertPublishedSkills(version, invoke(['--skills', '--json']), runtime.skills(),
    ids.map(id => invoke(['--skill', id, '--json'])), ids.map(id => runtime.skill(id)));
  console.log(`[release] Native/WASM bundled skills match ${version} (${target})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await verifyCompiledSkills(process.argv[2]);
}
